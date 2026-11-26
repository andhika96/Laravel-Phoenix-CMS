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


const preview = previewFrame + '.contentWindow';
const control = name => finder('#' + name);

async function chooseMode(mode) {
    await click('[data-inspector-tab="advanced"]');
    await click(`[data-control="headerBehavior"] [data-value="${mode}"]`);
    await waitFor(`${previewFrame}.dataset.previewState === 'ready' && ${preview}.document.querySelector('.ph-fe-header-position-${mode}')`, 'Preview did not render ' + mode);
}

async function toggle(id, checked) {
    if (await evaluate(control(id) + '.checked') !== checked) await click('#' + id);
    assert.equal(await evaluate(control(id) + '.checked'), checked);
}

async function openOptions() {
    if (!await evaluate(finder('.header-preview-options') + '.open')) await click(options);
}

async function scrollTo(y) {
    await evaluate(preview + `.scrollTo({top:${y}, behavior:'instant'})`);
    await waitFor(preview + `.scrollY === ${y}`, 'The preview could not scroll to ' + y);
}

async function observe() {
    return evaluate(`(async () => {
        const w = ${preview};
        await new Promise(done => w.requestAnimationFrame(() => w.requestAnimationFrame(done)));
        const doc = w.document;
        const header = doc.querySelector('.ph-fe-header');
        const bar = doc.getElementById('headerPreviewTopBar');
        const bounds = element => {
            if (!element) return null;
            const {top, bottom} = element.getBoundingClientRect();
            return [top, bottom];
        };
        return {
            viewport: [w.innerWidth, w.innerHeight],
            scroll: w.scrollY,
            position: w.getComputedStyle(header).position,
            transparent: header.classList.contains('ph-fe-header-transparent-start'),
            header: bounds(header),
            bar: bounds(bar),
            logo: bounds(header.querySelector('.ph-fe-brand')),
            menu: bounds(header.querySelector('.ph-fe-link')),
            simulatedBars: doc.querySelectorAll('#headerPreviewTopBar').length,
            condition: document.getElementById('headerPreviewCondition').value
        };
    })()`);
}

function assertClear(state, top) {
    assert.equal(state.header[0], top);
    if (state.bar && state.bar[1] > 0) {
        assert.ok(state.header[0] >= state.bar[1], 'The top bar overlaps the header');
        assert.ok(state.logo[0] >= state.bar[1], 'The top bar overlaps the logo');
        if (state.menu[1] > state.menu[0]) assert.ok(state.menu[0] >= state.bar[1], 'The top bar overlaps the menu');
    }
}

async function screenshot(name) {
    const {data} = await send('browsingContext.captureScreenshot', {context, origin:'viewport'});
    await writeFile(join(output, name + '.png'), Buffer.from(data, 'base64'));
}

async function runChecks() {
    await click('[data-inspector-tab="advanced"]');
    await toggle('headerNavigationActive', true);
    await chooseMode('fixed');
    await toggle('animateScroll', true);
    await toggle('transparentStart', true);
    await waitFor(`${previewFrame}.dataset.previewState === 'ready' && ${preview}.document.querySelector('.ph-fe-header-transparent-start')`, 'Transparent Fixed preview did not render');
    const fixture = await evaluate('headerNavigationPayload()');
    await openOptions();
    await toggle('headerPreviewSimulation', true);
    assert.deepEqual(await evaluate('headerNavigationPayload()'), fixture);
    const fixed = result.pages.fixed = {top:await observe()};
    assert.equal(fixed.top.position, 'fixed');
    assert.equal(fixed.top.transparent, true);
    assert.deepEqual(fixed.top.bar, [0,80]);
    assertClear(fixed.top, 80);
    if (run !== 'before-fix') await screenshot('fixed-page-top');

    await scrollTo(40);
    fixed.partial = await observe();
    assert.deepEqual(fixed.partial.bar, [-40,40]);
    assertClear(fixed.partial, 40);

    // The preview swaps its rendered styles as settings change while the bar stays in view.
    await click('[data-inspector-tab="layout"]');
    await toggle('innerBg', !await evaluate(control('innerBg') + '.checked'));
    const surface = await evaluate(control('innerBg') + '.checked') ? 'inner' : 'full';
    await waitFor(`${previewFrame}.dataset.previewState === 'ready' && ${preview}.document.querySelector('.ph-fe-header-${surface}-bg')`, 'The draft did not rerender');
    fixed.afterDraft = await observe();
    assert.equal(fixed.afterDraft.simulatedBars, 1);
    assert.equal(fixed.afterDraft.scroll, 40);
    assertClear(fixed.afterDraft, 40);

    await scrollTo(84);
    fixed.after = await observe();
    assertClear(fixed.after, 0);
    assert.equal(fixed.after.condition, '50');

    await openOptions();
    await click('#resetPreview');
    fixed.reset = await observe();
    assert.equal(fixed.reset.scroll, 0);
    assertClear(fixed.reset, 80);
    await evaluate(control('headerPreviewCondition') + ".value = '50'");
    await evaluate(control('headerPreviewCondition') + ".dispatchEvent(new Event('change', {bubbles:true}))");
    fixed.menuScroll = await observe();
    assert.ok(fixed.menuScroll.scroll >= 80);
    assertClear(fixed.menuScroll, 0);
    await click('#resetPreview');

    await chooseMode('sticky');
    await evaluate(`(() => {
        const offset = document.getElementById('stickyOffsetTop');
        offset.value = '12';
        offset.dispatchEvent(new Event('input', {bubbles:true}));
    })()`);
    await waitFor(`${previewFrame}.dataset.previewState === 'ready' && ${preview}.getComputedStyle(${preview}.document.querySelector('.ph-fe-header-position-sticky')).top === '12px'`, 'Sticky offset did not render');
    const sticky = result.pages.sticky = {top:await observe()};
    assert.equal(sticky.top.position, 'sticky');
    assertClear(sticky.top, 80);
    await scrollTo(40);
    sticky.partial = await observe();
    assertClear(sticky.partial, 40);
    await scrollTo(104);
    sticky.after = await observe();
    assertClear(sticky.after, 12);

    await scrollTo(0);
    await chooseMode('stay');
    const stay = result.pages.stay = {top:await observe()};
    assert.equal(stay.top.position, 'relative');
    assertClear(stay.top, 80);
    await scrollTo(40);
    stay.partial = await observe();
    assertClear(stay.partial, 40);
    await scrollTo(240);
    stay.after = await observe();
    assert.equal(stay.after.header[0], -160);
    assert.ok(stay.after.header[1] < 0);

    await chooseMode('fixed');
    await openOptions();
    await toggle('headerPreviewSimulation', false);
    const disabled = result.pages.withSimulationOff = await observe();
    assert.equal(disabled.bar, null);
    assert.equal(disabled.scroll, 0);
    assert.equal(disabled.header[0], 0);
    await scrollTo(40);
    assert.equal((await observe()).header[0], 0);

    await click('[data-preview-device="mobile"]');
    await waitFor(preview + '.innerWidth === 430', 'Mobile preview did not resize');
    await openOptions();
    await toggle('headerPreviewSimulation', true);
    const mobile = result.pages.mobileFixed = {top:await observe()};
    assert.equal(mobile.top.simulatedBars, 1);
    assertClear(mobile.top, 80);
    await scrollTo(40);
    mobile.partial = await observe();
    assertClear(mobile.partial, 40);
    await scrollTo(84);
    mobile.after = await observe();
    assertClear(mobile.after, 0);
}

try {
    await connect();
    const session = await send('session.new', {capabilities:{alwaysMatch:{acceptInsecureCerts:true}}});
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    context = (await send('browsingContext.getTree')).contexts[0].context;
    await viewport(1650, 575);
    await login();
    await waitPreview();
    await click('[data-preview-device="desktop"]');
    await waitFor(preview + '.innerWidth === 1440', 'Desktop preview did not resize');
    await runChecks();
    result.passed = true;
} catch (error) {
    result.failure = error.stack;
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await writeFile(join(output, 'results.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify({browser:result.browser, passed:result.passed, pages:Object.keys(result.pages), fixedTop:result.pages.fixed?.top, error:result.failure?.split('\n')[0]}, null, 2));
    if (socket?.readyState === WebSocket.OPEN) {
        await Promise.race([send('browser.close').catch(() => {}), sleep(2000)]);
        socket.close();
    }
    const didClose = await Promise.race([closed.then(() => true, () => false), sleep(2000, false)]);
    if (!didClose) browser.kill();
    const resolved = await realpath(profile);
    if (dirname(resolved) === await realpath(folder) && basename(resolved).startsWith('firefox-profile-')) {
        await rm(resolved, {recursive:true, maxRetries:3, retryDelay:200}).catch(() => {});
    }
}

