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
const sides = ['Top', 'Right', 'Bottom', 'Left'];
const initialMargin = sides.map(() => '1rem');
const zeroMargin = sides.map(() => '0px');
const scrollAt = 100;
const candidates = [];
let originalEditor;
let editorTab;
let homeTab;

function checkStored(mode) {
    const message = execFileSync('php', [join(folder, 'stored-header.php'), mode], { encoding: 'utf8' }).trim();
    assert.equal(message, mode === 'verify-last' ? 'Audit save verified.' : 'Original row verified, including config and timestamps.');
    return message;
}

const set = (id, value) => evaluate(`(() => {
    const input = document.getElementById(${JSON.stringify(id)});
    if (input.disabled) throw new Error('Control is disabled: ' + input.id);
    input.value = ${JSON.stringify(String(value))};
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
})()`);

async function toggle(id, value) {
    const control = finder('#' + id);
    if (await evaluate(control + '.checked') !== value) await click('#' + id);
    assert.equal(await evaluate(control + '.checked'), value, id);
}

async function setMargins(prefix) {
    if (await evaluate(finder('#' + prefix + 'Linked') + '.getAttribute("aria-pressed")') === 'true') {
        await click('#' + prefix + 'Linked');
    }
    await set(prefix + 'Unit', 'rem');
    for (const side of sides) await set(prefix + side, 1);
}

async function waitMargins(mode, after) {
    await waitFor(`(() => {
        const iframe = ${previewFrame};
        const w = iframe.contentWindow;
        const header = w.document.querySelector('.ph-fe-header-position-${mode}');
        if (iframe.dataset.previewState !== 'ready' || !header) return false;
        const css = w.getComputedStyle(header);
        return ['top', 'right', 'bottom', 'left'].every(side =>
            css.getPropertyValue('--ph-fe-container-margin-after-scroll-' + side).trim() === '${after}');
    })()`, mode + ' preview did not render the expected margin');
}

async function measure(target, y = 0) {
    return evaluate(`(async () => {
        const w = ${target};
        const doc = w.document;
        const header = doc.querySelector('.ph-fe-header-configured');
        const container = header.querySelector('.ph-fe-header-container');
        const link = [...header.querySelectorAll('.ph-fe-link')].find(link => link.textContent.trim() === 'File Manager');
        const hero = doc.querySelector('[data-frontend-header-hero]') || doc.querySelector('.header-preview-hero');
        const cover = doc.querySelector('#ph-app-coverimage');
        const scroller = doc.scrollingElement;
        w.scrollTo({ top: ${y}, behavior: 'instant' });
        await new Promise(finish => w.requestAnimationFrame(() => w.requestAnimationFrame(finish)));
        await Promise.allSettled(header.getAnimations({ subtree: true }).map(animation => animation.finished));
        const css = w.getComputedStyle(header);
        const boxCss = w.getComputedStyle(container);
        const heroRect = hero.getBoundingClientRect();
        const headerRect = header.getBoundingClientRect();
        const rect = container.getBoundingClientRect();
        const layers = doc.elementsFromPoint(2, Math.max(2, Math.min(w.innerHeight - 2, rect.top + 4)));
        return {
            viewport: [w.innerWidth, w.innerHeight], clientWidth: scroller.clientWidth,
            scroll: w.scrollY, maxScroll: scroller.scrollHeight - scroller.clientHeight,
            position: css.position, after: header.classList.contains('is-after-scroll'),
            headerTop: headerRect.top, boxTop: rect.top, boxBottom: rect.bottom, boxHeight: rect.height,
            insetLeft: rect.left - headerRect.left, insetRight: headerRect.right - rect.right, width: rect.width,
            margins: ['top', 'right', 'bottom', 'left'].map(side => css.getPropertyValue('--ph-fe-container-margin-' + side).trim()),
            verticalMargins: [boxCss.marginTop, boxCss.marginBottom],
            colors: [w.getComputedStyle(link).color, boxCss.backgroundColor],
            heroTop: heroRect.top, heroPageTop: heroRect.top + w.scrollY, heroHeight: heroRect.height, hasSlider: Boolean(cover),
            heroBehindHeader: Boolean(cover && layers.some(element => hero.contains(element))),
            bodyBackgroundImage: w.getComputedStyle(doc.body).backgroundImage
        };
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
    const status = finder('#headerNavigationSaveStatus');
    await waitFor(status + '.matches(".is-success, .is-failed")', 'Save changes did not return a status');
    const message = await evaluate(status + '.textContent.trim()');
    assert.equal(message, 'Saved to database');
    return message;
}

async function openHome(label) {
    await navigate(new URL('/home?header-audit=' + label + '-' + Date.now(), editor).href);
    assert.equal(await evaluate('location.pathname'), '/home');
    await evaluate('document.fonts.ready.then(() => true)');
    await waitFor('document.querySelector("#ph-app-coverimage")?.getBoundingClientRect().height > 0', 'The homepage slider did not load');
}

async function screenshot(name) {
    try {
        const { data } = await send('browsingContext.captureScreenshot', { context, origin: 'viewport' });
        await writeFile(join(output, name + '.png'), Buffer.from(data, 'base64'));
    } catch (error) {
        (result.screenshotErrors ??= []).push(name + ': ' + error.message);
    }
}

function headerState({ viewport, position, after, headerTop, boxTop, boxBottom, boxHeight, insetLeft, insetRight, margins, verticalMargins, colors }) {
    return { viewport, position, after, headerTop, boxTop, boxBottom, boxHeight, insetLeft, insetRight, margins, verticalMargins, colors };
}

function checkMode(mode, states) {
    const { previewTop, previewOffScrolled, previewOnScrolled, previewTopAfterSave, previewScrolledAfterSave, homeTop, homeScrolled } = states;
    const pinned = mode !== 'stay';
    const checkpoint = (label, check) => {
        try {
            check();
        } catch (error) {
            result.differences.push(`${mode} ${label}: ${error.message}`);
        }
    };
    checkpoint('header parity from top', () => {
        assert.deepEqual(headerState(previewTop), headerState(previewTopAfterSave));
        assert.deepEqual(headerState(homeTop), headerState(previewTopAfterSave));
    });
    checkpoint('header parity after scroll', () => {
        assert.deepEqual(headerState(previewOffScrolled), headerState(previewScrolledAfterSave));
        assert.deepEqual(headerState(homeScrolled), headerState(previewScrolledAfterSave));
    });
    checkpoint('mode, initial margin and real scroll', () => {
        assert.equal(homeTop.position, mode === 'stay' ? 'relative' : mode);
        assert.deepEqual([homeTop.scroll, homeScrolled.scroll], [0, scrollAt]);
        assert.equal(previewScrolledAfterSave.scroll, scrollAt);
        assert.deepEqual(homeTop.margins, initialMargin);
        assert.deepEqual(homeTop.verticalMargins, ['16px', '16px']);
        assert.equal(homeTop.boxTop, 16);
        assert.equal(homeTop.after, false);
    });
    checkpoint('margin after scroll', () => {
        assert.deepEqual(homeScrolled.margins, pinned ? zeroMargin : initialMargin);
        assert.deepEqual(homeScrolled.verticalMargins, pinned ? ['0px', '0px'] : ['16px', '16px']);
        assert.equal(homeScrolled.after, pinned);
        assert.equal(homeScrolled.boxTop, pinned ? 0 : homeTop.boxTop - homeScrolled.scroll);
        if (pinned) {
            assert.equal(previewOnScrolled.scroll, scrollAt);
            assert.deepEqual(previewOnScrolled.margins, initialMargin);
            assert.deepEqual(previewOnScrolled.verticalMargins, ['16px', '16px']);
            assert.deepEqual(previewOffScrolled.margins, zeroMargin);
            assert.equal(previewOffScrolled.scroll, previewOnScrolled.scroll);
        } else {
            assert.ok(homeScrolled.boxBottom <= 0, 'Stay header should have scrolled off screen');
        }
    });
    checkpoint('header relative to hero', () => {
        assert.equal(homeTop.hasSlider, true);
        if (mode === 'fixed') {
            assert.deepEqual([homeTop.heroPageTop, homeScrolled.heroPageTop], [0, 0]);
            assert.equal(homeTop.heroBehindHeader, true);
            assert.match(previewTop.bodyBackgroundImage, /trees-on-forest-at-daytime/);
        } else {
            assert.ok(homeTop.heroPageTop > homeTop.boxBottom && previewTop.heroPageTop > previewTop.boxBottom);
            assert.equal(homeTop.heroBehindHeader, false);
            assert.equal(homeTop.heroPageTop, previewTop.heroPageTop);
        }
    });
}

try {
    await connect();
    const session = await send('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } });
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    const { contexts } = await send('browsingContext.getTree');
    context = editorTab = contexts[0].context;
    await viewport(1780, 450);
    await login();
    await waitPreview();
    await click('[data-preview-device="desktop"]');
    await waitFor(frame + '.innerWidth === 1440', 'Desktop frame width did not reach 1440px');
    result.originalRow = checkStored('verify');
    originalEditor = await evaluate('({config: window.headerNavigationEditorOptions.config, active: document.getElementById("headerNavigationActive").checked})');
    result.originalMode = originalEditor.config.behavior.position;
    result.originalPreview = await measure(frame);
    const initialViewport = result.originalPreview.viewport;
    context = homeTab = (await send('browsingContext.create', { type: 'tab', background: true })).context;
    await viewport(...initialViewport);
    await openHome('before');
    result.originalHome = await measure('window');
    assert.ok(result.originalHome.maxScroll >= scrollAt, 'Use a smaller viewport to scroll the actual homepage');
    assert.equal(result.originalHome.viewport[0], 1440);
    context = editorTab;

    for (const mode of ['fixed', 'sticky', 'stay']) {
        const pinned = mode !== 'stay';
        await click('[data-inspector-tab="advanced"]');
        await toggle('headerNavigationActive', true);
        await click(`[data-control="headerBehavior"] [data-value="${mode}"]`);
        if (pinned) {
            await toggle('animateScroll', true);
            await toggle('transparentStart', false);
            if (mode === 'sticky') await set('stickyOffsetTop', 0);
            await toggle('marginAfterScrollEnabled', true);
            await setMargins('containerMarginAfterScroll');
        } else {
            assert.equal(await evaluate(finder('#marginAfterScrollEnabled') + '.disabled'), true);
        }
        await click('[data-inspector-tab="layout"]');
        await setMargins('containerMargin');
        await waitMargins(mode, pinned ? '1rem' : '0px');
        const previewOnScrolled = pinned ? await measure(frame, scrollAt) : null;
        if (pinned) {
            await click('[data-inspector-tab="advanced"]');
            await toggle('marginAfterScrollEnabled', false);
            await waitMargins(mode, '0px');
        }
        const previewOffScrolled = await measure(frame, scrollAt);
        const previewTop = await measure(frame);
        await screenshot(mode + '-live-top');
        checkStored(candidates.length ? 'verify-last' : 'verify');
        const payload = await evaluate('headerNavigationPayload()');
        assert.ok(payload.is_active);
        assert.equal(payload.config_json.behavior.position, mode);
        assert.equal(payload.config_json.sizing.container_margin_after_scroll, null);
        candidates.push(payload);
        await writeFile(join(folder, 'header-expected-saves.json'), JSON.stringify(candidates, null, 2));
        const saveStatus = await clickSave();
        const stored = checkStored('verify-last');
        await waitPreview();
        const previewTopAfterSave = await measure(frame);
        const previewScrolledAfterSave = await measure(frame, scrollAt);
        await screenshot(mode + '-live-scrolled');
        context = homeTab;
        await viewport(...previewTop.viewport);
        await openHome(mode);
        const homeTop = await measure('window');
        await screenshot(mode + '-home-top');
        const homeScrolled = await measure('window', scrollAt);
        await screenshot(mode + '-home-scrolled');
        const states = { saveStatus, stored, previewTop, previewOffScrolled, previewOnScrolled, previewTopAfterSave, previewScrolledAfterSave, homeTop, homeScrolled };
        result.pages[mode] = states;
        checkMode(mode, states);
        console.log(mode + ' saved and measured in Live Preview and /home');
        context = editorTab;
        await measure(frame);
    }
    assert.equal(result.differences.length, 0, result.differences.join('\n'));
    result.passed = true;
} catch (error) {
    result.failure = error.stack;
    console.error(error.message);
    process.exitCode = 1;
} finally {
    try {
        result.restored = checkStored('restore');
        if (editorTab && originalEditor) {
            context = editorTab;
            await navigate(editor);
            await waitPreview();
            assert.deepEqual(await evaluate('({config: window.headerNavigationEditorOptions.config, active: document.getElementById("headerNavigationActive").checked})'), originalEditor);
            result.restoredEditor = true;
        }
        if (homeTab && result.originalHome) {
            context = homeTab;
            await viewport(...result.originalHome.viewport);
            await openHome('restored');
            assert.deepEqual(headerState(await measure('window')), headerState(result.originalHome));
            result.restoredHome = true;
        }
    } catch (error) {
        result.restoreFailure = error.message;
        console.error(error.message);
        process.exitCode = 1;
    }
    await writeFile(join(output, 'results.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify({ browser: result.browser, modes: Object.keys(result.pages), passed: result.passed, restored: result.restored, restoredEditor: result.restoredEditor, restoredHome: result.restoredHome, failure: result.failure?.split('\n')[0] }, null, 2));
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

