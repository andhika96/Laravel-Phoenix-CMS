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
const browser = spawn(executable, ['-headless', '-no-remote', '-profile', profile, '--remote-debugging-port', '0', '-url', new URL('/home', editor).href], {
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

const site = new URL('/home', editor).href;

const stats = () => evaluate(`(() => {
    const trace = window.wheelAudit;
    return { ...trace, current: [...document.querySelectorAll('.splide__pagination__page')].findIndex(el => el.classList.contains('is-active')),
        trackHeight: document.querySelector('.splide__track').getBoundingClientRect().height, scroll: scrollY };
})()`);

async function resetTrace() {
    await evaluate(`(() => {
        const trace = window.wheelAudit;
        trace.moves = trace.cancel = trace.end = 0;
        trace.events = [];
    })()`);
}

async function wheel(deltas, duration = 16) {
    await send('input.performActions', { context, actions: [{ type: 'wheel', id: 'wheel', actions: deltas.map(deltaY => (
        { type: 'scroll', origin: 'viewport', x: 400, y: 210, deltaX: 0, deltaY, duration }
    )) }] });
}

async function stage(name, action, direction) {
    await sleep(550);
    await resetTrace();
    const before = await stats();
    await action();
    await waitFor('window.wheelAudit.end > 0', name + ' did not complete a transition');
    await sleep(130);
    const after = await stats();
    result.pages[name] = { before, after };
    assert.equal(after.moves, 1, name + ' slide moves');
    assert.equal(after.cancel, 0, name + ' interrupted transitions');
    assert.equal(after.end, 1, name + ' completed transitions');
    assert.equal(after.current, (before.current + direction + 3) % 3, name + ' destination');
    assert.equal(after.trackHeight, before.trackHeight, name + ' track height');
    assert.equal(after.scroll, 0, name + ' page movement');
}

try {
    await connect();
    const session = await send('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } });
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    context = (await send('browsingContext.getTree')).contexts[0].context;
    await viewport(1440, 380);
    await navigate(site);
    await waitFor('document.querySelector(".splide__pagination__page.is-active") !== null', 'Slider did not initialize');
    await send('session.subscribe', { events: ['log.entryAdded'], contexts: [context] });
    await evaluate(`(() => {
        const root = document.querySelector('#ph-app-coverimage .splide');
        const list = root.querySelector('.splide__list');
        const pagination = root.querySelector('.splide__pagination');
        const selected = () => [...pagination.children].findIndex(item => item.querySelector('.is-active'));
        const trace = window.wheelAudit = { moves: 0, cancel: 0, end: 0, events: [] };
        let index = selected();
        new MutationObserver(() => {
            const current = selected();
            if (current >= 0 && current !== index) { index = current; trace.moves++; }
        }).observe(pagination, { subtree: true, attributes: true, attributeFilter: ['class'] });
        list.addEventListener('transitioncancel', event => {
            if (event.target === list && event.propertyName === 'transform') trace.cancel++;
        });
        list.addEventListener('transitionend', event => {
            if (event.target === list && event.propertyName === 'transform') trace.end++;
        });
        root.addEventListener('wheel', event => {
            trace.events.push({ mode: event.deltaMode, trusted: event.isTrusted, delta: event.deltaY, time: event.timeStamp });
        });
    })()`);

    const deltas = [12, 30, 48, 45, 40, 37, 31, 25, 22, 19, 16, 13, 11, 9, 7, 6, 5, 4, 3, 3, 2, 2, 1, 1, 1];
    await stage('trackpad', () => wheel(deltas), 1);
    assert.ok(result.pages.trackpad.after.events.length >= 20);
    assert.ok(result.pages.trackpad.after.events.every(event => event.trusted && event.mode === 0));
    await stage('momentumAfterTransition', () => wheel([...deltas.map(delta => -delta), ...Array(10).fill(-2)], 24), -1);
    await stage('singlePixelWheel', () => wheel([80]), 1);
    await stage('lineMouseWheel', () => evaluate(`document.elementFromPoint(400, 210).dispatchEvent(new WheelEvent('wheel', {
        deltaY: -3, deltaMode: WheelEvent.DOM_DELTA_LINE, bubbles: true, cancelable: true
    }))`), -1);
    await stage('mouseDrag', () => send('input.performActions', { context, actions: [
        { type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [
            { type: 'pointerMove', origin: 'viewport', x: 400, y: 325 }, { type: 'pointerDown', button: 0 },
            { type: 'pointerMove', origin: 'viewport', x: 400, y: 245, duration: 65 },
            { type: 'pointerMove', origin: 'viewport', x: 400, y: 100, duration: 120 }, { type: 'pointerUp', button: 0 }
        ] }
    ] }), 1);
    await stage('pagination', async () => {
        const point = await evaluate(`(() => {
            const box = document.querySelector('.splide__pagination__page').getBoundingClientRect();
            return { x: Math.round(box.left + box.width / 2), y: Math.round(box.top + box.height / 2) };
        })()`);
        await send('input.performActions', { context, actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [
            { type: 'pointerMove', origin: 'viewport', ...point }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }
        ] }] });
    }, -1);
    assert.deepEqual(result.errors, []);
    result.passed = true;
} catch (error) {
    result.failure = error.stack;
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await writeFile(join(output, 'slider-firefox.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify({ browser: result.browser, scenarios: Object.entries(result.pages).map(([name, { after }]) => ({ name,
        events: after.events.length, moves: after.moves, cancel: after.cancel, completed: after.end })), passed: result.passed, errors: result.errors }, null, 2));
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
