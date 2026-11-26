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
const qaSaves = [];
let originalConfig;
let publicTab;
let editorTab;

function checkStored(mode) {
    const message = execFileSync('php', [join(folder, 'stored-header.php'), mode], { encoding: 'utf8' }).trim();
    assert.equal(message, 'Original row verified, including config and timestamps.');
    return message;
}

const visible = selector => finder(selector) + '?.getClientRects().length > 0';
const set = (id, value) => evaluate(`(() => {
    const input = document.getElementById(${JSON.stringify(id)});
    if (input.disabled) throw new Error('Control is disabled: ' + input.id);
    input.value = ${JSON.stringify(String(value))};
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
})()`);

async function toggle(id, value) {
    if (await evaluate(finder('#' + id) + '.checked') !== value) await click('#' + id);
}

async function box(prefix, edges) {
    if (await evaluate(finder('#' + prefix + 'Linked') + '.getAttribute("aria-pressed")') === 'true') {
        await click('#' + prefix + 'Linked');
    }
    await set(prefix + 'Unit', 'px');
    for (const [i, side] of ['Top', 'Right', 'Bottom', 'Left'].entries()) await set(prefix + side, edges[i]);
}

async function measure(target, y) {
    return evaluate(`(async () => {
        const w = ${target};
        const doc = w.document;
        const header = doc.querySelector('.ph-fe-header-configured');
        const container = header.querySelector('.ph-fe-header-container');
        const link = [...header.querySelectorAll('.ph-fe-link')].find(link => link.textContent.trim() === 'File Manager');
        const scroller = doc.scrollingElement;
        if (${y} && scroller.scrollHeight - w.innerHeight < ${y}) {
            const blank = doc.createElement('div');
            blank.style.height = 'calc(100vh + 160px)';
            blank.dataset.qaScroll = 'true';
            doc.body.append(blank);
        }
        w.scrollTo({ top: ${y}, behavior: 'instant' });
        await new Promise(finish => w.requestAnimationFrame(() => w.requestAnimationFrame(finish)));
        await Promise.allSettled(header.getAnimations({ subtree: true }).map(animation => animation.finished));
        const css = w.getComputedStyle(header);
        const boxCss = w.getComputedStyle(container);
        const rect = container.getBoundingClientRect();
        return { viewport: [w.innerWidth, w.innerHeight], scroll: w.scrollY, after: header.classList.contains('is-after-scroll'),
            mode: css.position, headerTop: header.getBoundingClientRect().top, boxTop: rect.top, width: rect.width, x: rect.left,
            variables: ['top','right','bottom','left'].map(side => css.getPropertyValue('--ph-fe-container-margin-' + side).trim()),
            margin: boxCss.marginTop, color: w.getComputedStyle(link).color, testScroll: Boolean(doc.querySelector('[data-qa-scroll]')) };
    })()`);
}

async function clickSave() {
    const rect = await evaluate(`(() => {
        const button = document.getElementById('saveHeaderNavigation');
        const box = button.getBoundingClientRect();
        if (button.disabled) throw new Error('Save is disabled');
        return { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) };
    })()`);
    await send('input.performActions', { context, actions: [{ id: 'mouse', type: 'pointer', parameters: { pointerType: 'mouse' }, actions: [
        { type: 'pointerMove', origin: 'viewport', ...rect }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }
    ] }] });
    await waitFor(`(${finder('#headerNavigationSaveStatus')}.textContent.includes('Saved to database')) && !${finder('#saveHeaderNavigation')}.disabled`, 'Save changes did not return success');
}

function comparable({ scroll, testScroll, ...state }) { return state; }

try {
    await connect();
    const session = await send('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } });
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    const { contexts } = await send('browsingContext.getTree');
    context = editorTab = contexts[0].context;
    await login();
    await viewport(1780, 480);
    await waitPreview();
    result.originalRow = checkStored('verify');
    originalConfig = await evaluate('window.headerNavigationEditorOptions.config');
    publicTab = (await send('browsingContext.create', { type: 'tab', background: true })).context;
    context = publicTab;
    await navigate(new URL('/home', editor).href);
    context = editorTab;

    for (const scenario of [
        { mode: 'fixed', start: [16, 28, 12, 36], after: [6, 12, 4, 20], offset: 0, normal: '#195f32', initial: '#ffe69a', rgb: ['rgb(255, 230, 154)', 'rgb(25, 95, 50)'] },
        { mode: 'sticky', start: [20, 30, 14, 34], after: [8, 16, 5, 22], offset: 12, normal: '#6532a9', initial: '#aae7ff', rgb: ['rgb(170, 231, 255)', 'rgb(101, 50, 169)'] },
    ]) {
        const { mode, start, after, offset, normal, initial, rgb } = scenario;
        await click('[data-preview-device="desktop"]');
        await click('[data-inspector-tab="advanced"]');
        await toggle('headerNavigationActive', true);
        await click(`[data-control="headerBehavior"] [data-value="${mode}"]`);
        await toggle('animateScroll', true);
        await toggle('transparentStart', true);
        await click('[data-control="transparentColorMode"] [data-value="custom"]');
        await set('transparentText', initial);
        if (mode === 'sticky') await set('stickyOffsetTop', offset);
        await toggle('marginAfterScrollEnabled', true);
        await box('containerMarginAfterScroll', after);
        await click('[data-inspector-tab="layout"]');
        await box('containerMargin', start);
        await click('[data-inspector-tab="style"]');
        await set('linkColor', normal);
        await waitFor(`${frame}.getComputedStyle(${frame}.document.querySelector('.ph-fe-header')).getPropertyValue('--ph-fe-link-color').trim() === ${JSON.stringify(normal)}`, 'Draft link color did not update');
        const draftTop = await measure(frame, 0);
        const draftScrolled = await measure(frame, 90);
        const payload = await evaluate('headerNavigationPayload()');
        qaSaves.push(payload);
        await writeFile(join(folder, 'header-expected-saves.json'), JSON.stringify(qaSaves, null, 2));
        await clickSave();
        const saveStatus = await evaluate(finder('#headerNavigationSaveStatus') + '.textContent.trim()');
        context = publicTab;
        await viewport(...draftTop.viewport);
        await navigate(new URL('/home?header-audit=' + mode + '-' + Date.now(), editor).href);
        const homeTop = await measure('window', 0);
        const homeScrolled = await measure('window', 90);
        result.pages[mode] = { draftTop, homeTop, draftScrolled, homeScrolled, saveStatus };
        assert.deepEqual(comparable(draftTop), comparable(homeTop), `${mode} top`);
        assert.deepEqual(comparable(draftScrolled), comparable(homeScrolled), `${mode} after scroll`);
        assert.deepEqual([homeTop.color, homeScrolled.color], rgb);
        assert.deepEqual([homeTop.variables, homeScrolled.variables], [start, after].map(edges => edges.map(edge => edge + 'px')));
        assert.equal(homeScrolled.boxTop, offset + after[0]);
        context = editorTab;
        await measure(frame, 0);
    }
    result.passed = true;
} catch (error) {
    result.failure = error.stack;
    console.error(error.message);
    process.exitCode = 1;
} finally {
    try {
        result.restored = checkStored('restore');
        if (editorTab && originalConfig) {
            context = editorTab;
            await navigate(editor);
            await waitPreview();
            assert.deepEqual(await evaluate('window.headerNavigationEditorOptions.config'), originalConfig);
            result.restoredEditor = true;
        }
    } catch (error) {
        result.restoreFailure = error.message;
        console.error(error.message);
        process.exitCode = 1;
    }
    await writeFile(join(output, 'header-firefox.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify({ browser: result.browser, modes: Object.keys(result.pages), passed: result.passed, restored: result.restored, restoredEditor: result.restoredEditor, failure: result.failure?.split('\n')[0] }, null, 2));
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
