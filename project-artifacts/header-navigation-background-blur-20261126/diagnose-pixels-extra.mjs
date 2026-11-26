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


const frame = previewFrame + '.contentWindow';
const saves = [];
let editorTab;
let homeTab;
let original;
const selector = (name, value) => `[data-control="${name}"] [data-value="${value}"]`;
const tab = name => click(`[data-inspector-tab="${name}"]`);

async function activate(tabContext) {
    context = tabContext;
    await send('browsingContext.activate', { context });
}

function checkStored(mode) {
    const message = execFileSync('php', [join(folder, 'stored-header.php'), mode], { encoding: 'utf8' }).trim();
    assert.equal(message, mode === 'verify-last' ? 'Audit save verified.' : 'Original row verified, including config and timestamps.');
    return message;
}

async function toggle(id, checked) {
    const el = finder('#' + id);
    if (await evaluate(el + '.checked') !== checked) await click('#' + id);
    assert.equal(await evaluate(el + '.checked'), checked, id);
}

async function input(id, value) {
    await evaluate(`(() => {
        const field = document.getElementById(${JSON.stringify(id)});
        if (field.disabled) throw new Error('Control is disabled: ' + field.id);
        field.value = ${JSON.stringify(String(value))};
        field.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
}

async function previewState(mode, scope, before, after) {
    await waitFor(`(() => {
        const iframe = ${previewFrame};
        const w = iframe.contentWindow;
        const header = w.document.querySelector('.ph-fe-header-position-${mode}');
        if (iframe.dataset.previewState !== 'ready' || !header || !header.classList.contains('ph-fe-header-${scope}-bg')) {
            return false;
        }
        const css = w.getComputedStyle(header);
        return css.getPropertyValue('--ph-fe-header-blur-before-scroll').trim() === '${before}'
            && css.getPropertyValue('--ph-fe-header-blur-after-scroll').trim() === '${after}';
    })()`, 'Preview styles did not load for ' + mode + ' ' + scope + ' ' + before + ' ' + after);
}

async function measure(target, y) {
    return evaluate(`(async () => {
        const w = ${target};
        const doc = w.document;
        const header = doc.querySelector('.ph-fe-header-configured');
        const container = header.querySelector('.ph-fe-header-container');
        w.scrollTo({top: ${y}, behavior: 'instant'});
        await new Promise(finish => {
            const timeout = w.setTimeout(finish, 500);
            w.requestAnimationFrame(() => w.requestAnimationFrame(() => {
                w.clearTimeout(timeout);
                finish();
            }));
        });
        await Promise.race([
            Promise.allSettled(header.getAnimations({subtree: true}).map(animation => animation.finished)),
            new Promise(finish => w.setTimeout(finish, 450))
        ]);
        const headerCss = w.getComputedStyle(header);
        const containerCss = w.getComputedStyle(container);
        const link = header.querySelector('.ph-fe-link');
        const rect = container.getBoundingClientRect();
        return {
            viewport: [w.innerWidth, w.innerHeight],
            scroll: w.scrollY,
            isAfter: header.classList.contains('is-after-scroll'),
            animated: header.classList.contains('ph-fe-header-animated'),
            position: headerCss.position,
            headerBlur: w.getComputedStyle(header, '::before').backdropFilter,
            containerBlur: w.getComputedStyle(container, '::before').backdropFilter,
            parentBlur: [headerCss.backdropFilter, containerCss.backdropFilter],
            linkFilter: w.getComputedStyle(link).filter,
            background: [headerCss.backgroundColor, containerCss.backgroundColor],
            margins: [containerCss.marginTop, containerCss.marginBottom],
            box: [rect.top, rect.left, rect.width, rect.height]
        };
    })()`);
}

function expectBlur(state, scope, value, after) {
    assert.equal(state.isAfter, after);
    assert.equal(state.headerBlur, scope === 'full' ? value : 'none');
    assert.equal(state.containerBlur, scope === 'inner' ? value : 'none');
    assert.deepEqual(state.parentBlur, ['none', 'none']);
    assert.equal(state.linkFilter, 'none');
}


try {
    await connect();
    await send('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } });
    context = (await send('browsingContext.getTree')).contexts[0].context;
    await viewport(1780, 450);
    await login();
    await waitPreview();
    await click('[data-preview-device="desktop"]');
    await tab('advanced');
    await click(selector('headerBehavior', 'fixed'));
    await toggle('animateScroll', false);
    await tab('layout');
    await toggle('innerBg', false);
    await tab('style');
    await input('headerBg', '#ffffff99');
    await toggle('headerBlurBefore', true);
    await input('headerBlurBeforeIntensity', 32);
    await previewState('fixed', 'full', 'blur(32px)', 'none');
    assert.equal(await evaluate(frame + '.innerWidth'), 1440);
    const pseudo = '.ph-fe-header-configured::before';
    const header = '.ph-fe-header-configured';
    const container = '.ph-fe-header-container';
    await evaluate(`(() => {
        const doc = ${frame}.document;
        const pattern = doc.createElement('div');
        pattern.className = 'blurQaDom';
        pattern.style.cssText = 'display:none; position:absolute; inset:0 0 auto; height:200px; z-index:0; background:repeating-linear-gradient(90deg,#122 0px,#122 13px,#edf 13px,#edf 26px)';
        doc.body.prepend(pattern);
    })()`);
    const off = pseudo + '{backdrop-filter:none !important;}';
    const front = pseudo + '{z-index:0;} ' + container + '{z-index:1;}';
    const color = header + '{background:transparent !important;} ' + pseudo + '{background:#ffffff99;}';
    for (const [name, css] of Object.entries({
        off, current: '', front, direct: off + header + '{backdrop-filter:blur(32px) !important;}',
        'front-color': front + color,
        'back-color': color,
        backdrop: front + pseudo + '{background:rgba(0,0,0,.01); backdrop-filter:invert(1) !important;}',
                'html-off': 'html { background:#152822; }' + off,
        'html-on': 'html { background:#152822; }',
        'html-direct': 'html { background:#152822; }' + off + header + '{backdrop-filter:blur(32px) !important;}',
        'dom-off': '.blurQaDom { display:block !important; }' + off,
        'dom-on': '.blurQaDom { display:block !important; }',
        'dom-direct': '.blurQaDom { display:block !important; }' + off + header + '{backdrop-filter:blur(32px) !important;}',
        'dom-inverted': '.blurQaDom { display:block !important; }' + front + pseudo + '{backdrop-filter:invert(1) !important;}',
    })) {
        await evaluate(
            '(() => { const doc = ' + frame + '.document; let probe = doc.getElementById("blurQaStyle");' +
            'if(!probe){probe=doc.createElement("style"); probe.id="blurQaStyle"; doc.head.append(probe);}' +
            'probe.textContent=' + JSON.stringify(css) + ';})()'
        );
        await measure(frame, 0);
        const { data } = await send('browsingContext.captureScreenshot', { context, origin: 'viewport' });
        await writeFile(join(output, name + '.png'), Buffer.from(data, 'base64'));
    }
} finally {
    if (socket?.readyState === WebSocket.OPEN) {
        await Promise.race([send('browser.close').catch(() => {}), sleep(2000)]);
        socket.close();
    }
    const didClose = await Promise.race([closed.then(() => true, () => false), sleep(2000, false)]);
    if (!didClose) browser.kill();
    const resolved = await realpath(profile);
    if (dirname(resolved) === await realpath(folder) && basename(resolved).startsWith('firefox-profile-')) {
        await rm(resolved, { recursive: true, maxRetries: 3, retryDelay: 200 }).catch(() => {});
    }
}

