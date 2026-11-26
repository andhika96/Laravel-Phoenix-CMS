import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const folder = fileURLToPath(new URL('.', import.meta.url));
const run = process.argv[2] ?? 'firefox';
assert.match(run, /^[a-z0-9-]+$/);
const output = join(folder, run);
await mkdir(output, { recursive: false });
const editor = 'https://laravel-13-phoenix.aruna/awesome_admin/header-navigation';
const profile = await mkdtemp(join(folder, 'firefox-profile-'));
const executable = process.env.PHOENIX_PREVIEW_FIREFOX ?? 'C:/Program Files/Mozilla Firefox/firefox.exe';
const browser = spawn(executable, ['-headless', '-no-remote', '-profile', profile, '--remote-debugging-port', '0', '-url', editor], {
    windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' },
});
const closed = once(browser, 'exit');
const result = { run, browser: null, errors: [], pages: {}, differences: [] };
const pending = new Map();
let socket;
let context;
let nextId = 0;

function port() {
    return new Promise((resolve, reject) => {
        let log = '';
        const timeout = setTimeout(() => reject(new Error('Firefox BiDi endpoint was not ready')), 15000);
        const inspect = chunk => {
            log += String(chunk);
            const match = log.match(/WebDriver BiDi listening on ws:\/\/127\.0\.0\.1:(\d+)/);
            if (match) {
                clearTimeout(timeout);
                resolve(match[1]);
            }
        };
        browser.stdout.on('data', inspect);
        browser.stderr.on('data', inspect);
        browser.on('error', reject);
    });
}

async function connect() {
    socket = new WebSocket('ws://127.0.0.1:' + await port() + '/session');
    await once(socket, 'open');
    socket.addEventListener('message', event => {
        const message = JSON.parse(event.data);
        if (message.type === 'event') {
            if (message.method === 'log.entryAdded' && message.params.level === 'error') {
                result.errors.push(message.params.text);
            }
            return;
        }
        const callback = pending.get(message.id);
        if (!callback) return;
        pending.delete(message.id);
        clearTimeout(callback.timeout);
        if (message.type === 'error') callback.reject(new Error(callback.method + ': ' + message.error));
        else callback.resolve(message.result);
    });
}

function send(method, params = {}) {
    return new Promise((resolve, reject) => {
        const id = ++nextId;
        const timeout = setTimeout(() => {
            pending.delete(id);
            reject(new Error(method + ' timed out'));
        }, 20000);
        pending.set(id, { timeout, method, resolve, reject });
        socket.send(JSON.stringify({ id, method, params }));
    });
}

async function evaluate(expression) {
    const response = await send('script.evaluate', {
        expression: '(async () => JSON.stringify((await (' + expression + ')) ?? null))()', target: { context }, awaitPromise: true,
    });
    if (response.type !== 'success') throw new Error(response.exceptionDetails.text);
    return JSON.parse(response.result.value);
}

async function waitFor(expression, message) {
    for (let attempt = 0; attempt < 120; attempt++) {
        if (await evaluate(expression)) return;
        await sleep(70);
    }
    throw new Error(message);
}

const navigate = url => send('browsingContext.navigate', { context, url, wait: 'complete' });
const viewport = (width, height) => send('browsingContext.setViewport', { context, viewport: { width, height }, devicePixelRatio: 1 });
const finder = selector => 'document.querySelector(' + JSON.stringify(selector) + ')';
const click = selector => evaluate(finder(selector) + '.click()');
const focus = selector => evaluate(finder(selector) + '.focus()');
const options = '.header-preview-options > summary';
const previewFrame = 'document.getElementById("headerPreviewPage")';

async function key(value) {
    return send('input.performActions', {
        context, actions: [{ type: 'key', id: 'keyboard', actions: [{ type: 'keyDown', value }, { type: 'keyUp', value }] }],
    });
}

async function waitPreview() {
    await waitFor(previewFrame + '?.dataset.previewState === "ready"', 'The homepage iframe did not become ready');
    await evaluate('Promise.all([document.fonts.ready, ' + previewFrame + '.contentDocument.fonts.ready]).then(() => true)');
}

async function login() {
    await navigate(editor);
    if (await evaluate('location.pathname') !== '/auth/login') return;
    assert.ok(process.env.PHOENIX_AUDIT_EMAIL && process.env.PHOENIX_AUDIT_PASSWORD, 'The test login requires the supplied admin account');
    await evaluate(`(() => {
        const form = document.querySelector('form[action$="/auth/login"]');
        form.elements.email.value = ${JSON.stringify(process.env.PHOENIX_AUDIT_EMAIL)};
        form.elements.password.value = ${JSON.stringify(process.env.PHOENIX_AUDIT_PASSWORD)};
        form.elements.email.dispatchEvent(new Event('input', { bubbles: true }));
        form.elements.password.dispatchEvent(new Event('input', { bubbles: true }));
        setTimeout(() => form.querySelector('input[type="submit"]').click(), 25);
        return true;
    })()`);
    await waitFor('location.pathname !== "/auth/login"', 'The isolated Firefox login did not complete');
    if (await evaluate('location.href') !== editor) await navigate(editor);
}

const home = new URL('/home', editor).href;

async function measure(target, y) {
    return evaluate(`(async () => {
        const w = ${target};
        const doc = w.document;
        const header = doc.querySelector('.ph-fe-header');
        const container = header.querySelector('.ph-fe-header-container');
        const slider = doc.querySelector('#ph-app-coverimage') || doc.querySelector('.header-preview-hero');
        const root = doc.scrollingElement;
        w.scrollTo({ top: ${y}, behavior: 'instant' });
        await new Promise(done => w.requestAnimationFrame(() => w.requestAnimationFrame(done)));
        await Promise.allSettled(header.getAnimations({ subtree: true }).map(animation => animation.finished));
        const style = w.getComputedStyle(header);
        const box = w.getComputedStyle(container);
        const rect = container.getBoundingClientRect();
        const next = slider?.getBoundingClientRect();
        return {
            viewport: [w.innerWidth, w.innerHeight], rootFont: w.getComputedStyle(doc.documentElement).fontSize,
            scroll: { actual: w.scrollY, max: root.scrollHeight - w.innerHeight, after: header.classList.contains('is-after-scroll') },
            mode: style.position, stickyOffset: style.getPropertyValue('--ph-fe-sticky-offset-top').trim(),
            transparent: header.classList.contains('ph-fe-header-transparent-start'),
            top: rect.top, bottom: rect.bottom, left: rect.left, right: w.innerWidth - rect.right, width: rect.width,
            marginTop: box.marginTop, marginBottom: box.marginBottom, background: box.backgroundColor,
            naturalHeroTop: next ? next.top + w.scrollY : null, heroHeight: next?.height,
            marginTokens: ['top', 'right', 'bottom', 'left'].map(side => style.getPropertyValue('--ph-fe-container-margin-' + side).trim()),
        };
    })()`);
}

try {
    await connect();
    const session = await send('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } });
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    context = (await send('browsingContext.getTree')).contexts[0].context;
    await viewport(1440, 674);
    await navigate(home);
    result.pages.homeWide = await measure('window', 180);
    await viewport(1440, 398);
    result.pages.homeBefore = await measure('window', 0);
    result.pages.homeAfter = await measure('window', 100);

    await login();
    await viewport(1820, 540);
    await waitPreview();
    const preview = previewFrame + '.contentWindow';
    result.pages.previewBefore = await measure(preview, 0);
    result.pages.previewAfter = await measure(preview, 100);
    result.passed = true;
} catch (error) {
    result.failure = error.stack;
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await writeFile(join(output, 'results.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify(result, null, 2));
    if (socket?.readyState === WebSocket.OPEN) {
        await Promise.race([send('browser.close').catch(() => {}), sleep(1500)]);
        socket.close();
    }
    const didClose = await Promise.race([closed.then(() => true, () => false), sleep(1500, false)]);
    if (!didClose) browser.kill();
    const resolved = await realpath(profile);
    if (dirname(resolved) === await realpath(folder) && basename(resolved).startsWith('firefox-profile-')) {
        await rm(resolved, { recursive: true, maxRetries: 3, retryDelay: 200 }).catch(() => {});
    }
}
