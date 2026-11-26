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

async function topBarGeometry(mode) {
    await click(selector('headerBehavior', mode));
    await waitFor(`${frame}.document.querySelector('.ph-fe-header-position-${mode}') && ${previewFrame}.dataset.previewState === 'ready'`, 'Preview mode update failed');
    return evaluate(`(() => {
        const doc = ${frame}.document;
        const bar = doc.querySelector('#headerPreviewTopBar');
        const header = doc.querySelector('.ph-fe-header-configured');
        const headerRect = header.getBoundingClientRect();
        const barRect = bar.getBoundingClientRect();
        return {bar: [barRect.top, barRect.bottom], header: [headerRect.top, headerRect.bottom],
            overlap: headerRect.top < barRect.bottom && headerRect.bottom > barRect.top};
    })()`);
}

async function checkNewQuestions() {
    await tab('advanced');
    await click(selector('headerBehavior', 'fixed'));
    await toggle('animateScroll', true);
    await toggle('transparentStart', true);
    await click('.header-preview-options > summary');
    await toggle('headerPreviewSimulation', true);
    const fixed = await topBarGeometry('fixed');
    const sticky = await topBarGeometry('sticky');
    const stay = await topBarGeometry('stay');
    assert.equal(fixed.overlap, true);
    assert.equal(sticky.overlap, false);
    assert.equal(stay.overlap, false);
    await toggle('headerPreviewSimulation', false);
    await click('.header-preview-options > summary');
    await toggle('headerNavigationActive', false);
    await waitFor(`(() => {
        const doc = ${frame}.document;
        return ${previewFrame}.dataset.previewState === 'ready' && doc.querySelector('.ph-fe-header.bg-body-tertiary')
            && !doc.querySelector('.ph-fe-header-configured') && doc.querySelectorAll('.ph-fe-link').length > 0;
    })()`, 'Inactive custom header fallback was not rendered');
    result.questions = { topBar: { fixed, sticky, stay }, inactiveShowsBaseNavigation: true };
    await toggle('headerNavigationActive', true);
    await click(selector('headerBehavior', 'fixed'));
    await toggle('transparentStart', false);
}

async function verifyDropdownScope() {
    return evaluate(`(() => {
        const probe = document.createElement('span');
        probe.style.cssText = 'position:fixed;left:21px;top:153px;pointer-events:none';
        document.querySelector('.ph-fe-header-container').append(probe);
        const {left, top} = probe.getBoundingClientRect();
        probe.remove();
        return [left, top];
    })()`);
}

async function saveAndCompare({mode, scope, before, after, mobile = false}) {
    result.lastStep = mode + ' measuring preview';
    const prevTop = await measure(frame, 0);
    const prevScrolled = await measure(frame, 100);
    assert.equal(prevScrolled.scroll, 100);
    expectBlur(prevTop, scope, before, false);
    expectBlur(prevScrolled, scope, after, true);
    await measure(frame, 0);
    if (!mobile) {
        await evaluate(finder('#headerBlurHeading') + '.scrollIntoView({block:"start", behavior:"instant"})');
        await screenshot(mode + '-live');
        if (mode === 'fixed') {
            const style = frame + ".document.querySelector('.ph-fe-header-configured').style";
            await evaluate(style + ".setProperty('--ph-fe-header-blur-before-scroll', 'none')");
            try {
                expectBlur(await measure(frame, 0), scope, 'none', false);
                await screenshot('fixed-live-without-filter');
            } finally {
                await evaluate(style + ".removeProperty('--ph-fe-header-blur-before-scroll')");
            }
        }
    }
    result.lastStep = mode + ' saving in editor';
    checkStored(saves.length ? 'verify-last' : 'verify');
    saves.push(await evaluate('headerNavigationPayload()'));
    await writeFile(join(folder, 'header-expected-saves.json'), JSON.stringify(saves, null, 2));
    const saveStatus = await clickSave();
    const dbStatus = checkStored('verify-last');
    await activate(homeTab);
    await viewport(...prevTop.viewport);
    result.lastStep = mode + ' opening /home';
    await openHome(mode);
    result.lastStep = mode + ' measuring /home';
    const homeTop = await measure('window', 0);
    const homeScrolled = await measure('window', 100);
    const homeBelowThreshold = await measure('window', 24);
    expectBlur(homeBelowThreshold, scope, before, false);
    assert.deepEqual(homeTop, prevTop);
    assert.deepEqual(homeScrolled, prevScrolled);
    assert.deepEqual(await verifyDropdownScope(), [21, 153]);
    if (!mobile) {
        await measure('window', 0);
        await screenshot(mode + '-home-top');
        await measure('window', 100);
        await screenshot(mode + '-home-scrolled');
    }
    result.pages[mode] = { mobile, saveStatus, dbStatus, prevTop, prevScrolled, homeTop, homeScrolled, homeBelowThreshold };
    console.log(mode + ' saved and matched in Live Preview and /home');
    await activate(editorTab);
    await navigate(editor);
    await waitPreview();
    assert.deepEqual(
        await evaluate('headerNavigationPayload().config_json.effects.background_blur'),
        saves.at(-1).config_json.effects.background_blur
    );
}

try {
    await connect();
    const session = await send('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } });
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    context = editorTab = (await send('browsingContext.getTree')).contexts[0].context;
    await viewport(1780, 450);
    await login();
    await waitPreview();
    original = await evaluate('window.headerNavigationEditorOptions.config');
    result.originalRow = checkStored('verify');
    result.original = original.effects.background_blur;
    for (const phase of Object.values(result.original)) assert.deepEqual(phase, { enabled: false, intensity: 12 });
    await click('[data-preview-device="desktop"]');
    await waitFor(frame + '.innerWidth === 1440', 'Desktop frame not ready');

    await checkNewQuestions();
    await tab('layout');
    await toggle('innerBg', false);
    await tab('style');
    await input('headerBg', '#ffffff99');
    await input('scrolledBg', '#00162088');
    await previewState('fixed', 'full', 'none', 'none');
    expectBlur(await measure(frame, 100), 'full', 'none', true);
    await toggle('headerBlurAfter', true);
    await input('headerBlurAfterIntensity', 21);
    await previewState('fixed', 'full', 'none', 'blur(21px)');
    expectBlur(await measure(frame, 0), 'full', 'none', false);
    expectBlur(await measure(frame, 100), 'full', 'blur(21px)', true);
    await toggle('headerBlurAfter', false);
    await previewState('fixed', 'full', 'none', 'none');
    expectBlur(await measure(frame, 100), 'full', 'none', true);
    assert.equal(await evaluate(finder('#headerBlurAfterIntensity') + '.value'), '21');
    await toggle('headerBlurAfter', true);
    await toggle('headerBlurBefore', true);
    await input('headerBlurBeforeIntensity', 7);
    await previewState('fixed', 'full', 'blur(7px)', 'blur(21px)');
    result.liveChangesBeforeSave = true;

    homeTab = (await send('browsingContext.create', {type: 'tab', background: true})).context;
    await saveAndCompare({mode: 'fixed', scope: 'full', before: 'blur(7px)', after: 'blur(21px)'});
    await tab('advanced');
    await click(selector('headerBehavior', 'sticky'));
    await toggle('animateScroll', false);
    await tab('layout');
    await toggle('innerBg', true);
    await tab('style');
    await input('headerBlurBeforeIntensity', 10);
    await input('headerBlurAfterIntensity', 20);
    await previewState('sticky', 'inner', 'blur(10px)', 'blur(20px)');
    await saveAndCompare({mode: 'sticky', scope: 'inner', before: 'blur(10px)', after: 'blur(20px)'});

    await click('[data-preview-device="mobile"]');
    await waitFor(frame + '.innerWidth === 430', 'Mobile frame not ready');
    const mobileTop = await measure(frame, 0);
    const mobileScrolled = await measure(frame, 100);
    assert.equal(mobileScrolled.scroll, 100);
    expectBlur(mobileTop, 'inner', 'blur(10px)', false);
    expectBlur(mobileScrolled, 'inner', 'blur(20px)', true);
    await activate(homeTab);
    await viewport(...mobileTop.viewport);
    result.lastStep = 'sticky mobile /home';
    await send('emulation.setUserAgentOverride', {
        contexts: [homeTab], userAgent: 'Mozilla/5.0 (Android 15; Mobile; rv:161.0) Gecko/161.0 Firefox/161.0'
    });
    try {
        await openHome('sticky-mobile');
        assert.match(await evaluate('navigator.userAgent'), /Android.*Mobile/);
    } finally {
        await send('emulation.setUserAgentOverride', {contexts: [homeTab], userAgent: null});
    }
    assert.deepEqual(await measure('window', 0), mobileTop);
    assert.deepEqual(await measure('window', 100), mobileScrolled);
    result.mobile = {top: mobileTop, scrolled: mobileScrolled};

    await activate(editorTab);
    await tab('advanced');
    await click(selector('headerBehavior', 'stay'));
    await tab('style');
    await previewState('stay', 'inner', 'blur(10px)', 'blur(20px)');
    assert.equal(await evaluate(finder('#headerBlurAfter') + '.disabled'), true);
    assert.equal(await evaluate(finder('#headerBlurAfterIntensity') + '.disabled'), true);
    const stayScrolled = await measure(frame, 100);
    expectBlur(stayScrolled, 'inner', 'blur(10px)', false);
    result.stay = stayScrolled;
    result.passed = true;
} catch (error) {
    result.failure = error.stack;
    console.error(error.message);
    process.exitCode = 1;
} finally {
    try {
        result.restored = checkStored('restore');
        if (editorTab && original) {
            await activate(editorTab);
            await navigate(editor);
            await waitPreview();
            assert.deepEqual(await evaluate('window.headerNavigationEditorOptions.config'), original);
            result.restoredEditor = true;
        }
        if (homeTab && original) {
            await activate(homeTab);
            await viewport(1440, 308);
            await openHome('restored');
            const restored = await measure('window', 100);
            assert.equal(restored.headerBlur, 'none');
            assert.equal(restored.containerBlur, 'none');
            result.restoredHome = true;
        }
    } catch (error) {
        result.restoreFailure = error.message;
        console.error(error.message);
        process.exitCode = 1;
    }
    await writeFile(join(output, 'results.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify({
        browser: result.browser, passed: result.passed, pages: Object.keys(result.pages),
        mobile: Boolean(result.mobile), stay: Boolean(result.stay), questions: result.questions,
        restored: result.restored, restoredEditor: result.restoredEditor, restoredHome: result.restoredHome,
        error: result.failure?.split('\n')[0]
    }, null, 2));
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


