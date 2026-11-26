import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

assert.equal(process.env.PHOENIX_ALLOW_REAL_SAVE, '1', 'Set PHOENIX_ALLOW_REAL_SAVE=1 only after approval to save real settings.');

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
const savedPayloads = [];
const choose = (group, value) => click(`[data-control="${group}"] [data-value="${value}"]`);
const tab = name => click(`[data-inspector-tab="${name}"]`);
const set = (id, value) => evaluate(`(() => {
    const input = document.getElementById(${JSON.stringify(id)});
    if (!input || input.disabled) throw new Error('Unavailable control: ' + ${JSON.stringify(id)});
    input.value = ${JSON.stringify(String(value))};
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
})()`);

async function setChecked(id, desired) {
    const current = await evaluate(`${finder('#' + id)}.checked`);
    if (current !== desired) await click('#' + id);
}

function stored(mode) {
    const message = execFileSync('php', [join(folder, 'stored-header.php'), mode], { encoding: 'utf8' }).trim();
    const success = mode === 'backup' ? 'Saved original header row.' : 'Original row verified, including config and timestamps.';
    assert.equal(message, success, `Database ${mode}`);
}

async function save() {
    savedPayloads.push(await evaluate('headerNavigationPayload()'));
    await writeFile(join(folder, 'header-expected-saves.json'), JSON.stringify(savedPayloads, null, 2) + '\n');
    const point = await evaluate(`(() => {
        const button = ${finder('#saveHeaderNavigation')};
        if (button.disabled) throw new Error('Save is disabled');
        const box = button.getBoundingClientRect();
        return { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) };
    })()`);
    await send('input.performActions', { context, actions: [{ id: 'mouse', type: 'pointer', parameters: { pointerType: 'mouse' }, actions: [
        { type: 'pointerMove', origin: 'viewport', ...point }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 },
    ] }] });
    await waitFor(`!${finder('#saveHeaderNavigation')}.disabled && ${finder('#headerNavigationSaveStatus')}.textContent.includes('Saved to database')`, 'Save did not report success');
}

async function measure(target, selector, scrollTo = 0) {
    return evaluate(`(async () => {
        const w = ${target};
        const d = w.document;
        const header = d.querySelector('.ph-fe-header-configured');
        const section = d.querySelector(${JSON.stringify(selector)});
        const band = d.querySelector('.ph-fe-header-outer-background');
        if (!header || !section) throw new Error('No header or first section in ' + d.location.pathname);
        if (${scrollTo} && d.scrollingElement.scrollHeight - w.innerHeight < ${scrollTo}) {
            const spacer = d.createElement('div');
            spacer.style.height = '400px';
            spacer.dataset.qaScroll = 'true';
            d.body.append(spacer);
        }
        w.scrollTo({ top: ${scrollTo}, behavior: 'instant' });
        await new Promise(done => w.requestAnimationFrame(() => w.requestAnimationFrame(done)));
        await Promise.allSettled(header.getAnimations({ subtree: true }).map(animation => animation.finished));
        const css = w.getComputedStyle(header);
        const pseudo = band && w.getComputedStyle(band, '::before');
        const rect = node => {
            if (!node) return null;
            const box = node.getBoundingClientRect();
            return { top: box.top, bottom: box.bottom, width: box.width, height: box.height };
        };
        const title = [...section.querySelectorAll('.splide__slide.is-active:not(.splide__slide--clone) h2, h1, h2')].find(node => {
            if (node.closest('.splide__slide:not(.is-active)') || node.closest('.visually-hidden')) return false;
            const box = node.getBoundingClientRect();
            return box.width > 1 && box.height > 1 && w.getComputedStyle(node).visibility !== 'hidden';
        });
        const sectionRect = section.getBoundingClientRect();
        const getColor = node => w.getComputedStyle(node).backgroundColor;
        const paints = color => color !== 'transparent' && !color.endsWith(', 0)');
        const firstColor = getColor(section);
        const inside = d.elementsFromPoint(sectionRect.left + 8, Math.max(0, sectionRect.top) + 2)
            .filter(node => section.contains(node)).map(getColor).find(paints);
        const paintedColor = paints(firstColor) ? firstColor : inside || getColor(d.body);
        return {
            path: d.location.pathname, viewport: [w.innerWidth, w.innerHeight], scroll: w.scrollY,
            testSpacer: Boolean(d.querySelector('[data-qa-scroll]')), classes: [...header.classList], position: css.position,
            header: rect(header), container: rect(header.querySelector('.ph-fe-header-container')),
            band: band && { rect: rect(band), height: Number.parseFloat(pseudo.height) || 0, background: pseudo.backgroundColor, display: pseudo.display },
            section: rect(section), firstColor: paintedColor, title: rect(title),
        };
    })()`);
}

function verifyLayout(name, scenario, pair) {
    const { top, after } = pair;
    assert.ok(top.classes.includes('ph-fe-header-placement-' + scenario.placement), name + ' placement class');
    assert.ok(top.section.height > 1, name + ' first section is visible');
    if (scenario.placement === 'above') {
        assert.ok(top.band && top.band.height > 0 && top.band.display !== 'none', name + ' above band visible');
        assert.ok(top.section.top >= top.band.rect.top - 1, name + ' section follows header band');
        const color = scenario.outer === 'custom' ? 'rgb(57, 44, 89)' : top.firstColor;
        assert.equal(top.band.background, color, name + ' outer background');
        assert.ok(after.band.rect.bottom < 0, name + ' above background scrolls out');
    } else {
        assert.ok(!top.band || top.band.height <= 1 || top.band.display === 'none', name + ' overlay band hidden');
        assert.ok(top.section.top < top.header.bottom - 1, name + ' first section begins behind header');
        if (top.title) assert.ok(top.title.top >= top.header.bottom - 1, name + ' title clears overlay header');
    }
    assert.ok(after.scroll >= 200, name + ' scroll target applied');
    if (scenario.behavior === 'sticky') {
        assert.equal(after.position, 'sticky', name + ' sticky position');
        assert.ok(Math.abs(after.header.top - 12) <= 1, name + ' sticky offset is 12px');
    } else {
        assert.ok(after.header.bottom < 0, name + ' stay scrolls off-screen');
    }
}

function recordCheck(name, check) {
    try { check(); }
    catch (error) {
        if (error.code !== 'ERR_ASSERTION') throw error;
        result.differences.push({ name, reason: error.message });
    }
}

let editorContext;
let databaseVerified = false;
try {
    await connect();
    const { capabilities } = await send('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } });
    result.browser = `${capabilities.browserName} ${capabilities.browserVersion}`;
    const { contexts } = await send('browsingContext.getTree');
    context = editorContext = contexts[0].context;
    await login();
    await viewport(1780, 540);
    await waitPreview();
    try { await readFile(join(folder, 'header-setting-before.json')); }
    catch (error) { if (error.code === 'ENOENT') stored('backup'); else throw error; }
    stored('verify');
    databaseVerified = true;
    const originalConfig = await evaluate('window.headerNavigationEditorOptions.config');
    const publicContext = (await send('browsingContext.create', { type: 'tab', background: true })).context;

    const scenarios = [
        { behavior: 'sticky', placement: 'above', outer: 'match' },
        { behavior: 'stay', placement: 'above', outer: 'custom' },
        { behavior: 'sticky', placement: 'overlay', outer: 'custom' },
        { behavior: 'stay', placement: 'overlay', outer: 'custom' },
    ].filter(({ behavior, placement }) => !process.env.PHOENIX_PLACEMENT_SCENARIO || process.env.PHOENIX_PLACEMENT_SCENARIO === `${behavior}-${placement}`);
    assert.ok(scenarios.length, 'No matching placement scenario');
    await tab('advanced');
    await setChecked('headerNavigationActive', true);
    for (const scenario of scenarios) {
        const { behavior, placement, outer } = scenario;
        const name = `${behavior}-${placement}`;
        context = editorContext;
        await tab('advanced');
        await choose('headerBehavior', behavior);
        await choose('headerPlacement', placement);
        if (behavior === 'sticky') await set('stickyOffsetTop', 12);
        await tab('layout');
        await setChecked('innerBg', true);
        if (placement === 'above') {
            await choose('outerBackgroundMode', outer);
            if (outer === 'custom') await set('outerBackgroundColor', '#392c59');
        }
        const draft = await evaluate('headerNavigationPayload().config_json');
        assert.equal(draft.behavior.placement, placement, name + ' UI placement payload');
        assert.equal(draft.layout.outer_background.mode, outer, name + ' UI outer mode or retained value');
        if (outer === 'custom') assert.equal(draft.layout.outer_background.color, '#392c59');

        const entry = result.pages[name] = { scenario, preview: {}, public: {} };
        for (const [choice, selector] of [['hero', '.header-preview-hero'], ['page', '.header-preview-journal-section']]) {
            await set('headerPreviewFirstSection', choice);
            await waitPreview();
            await waitFor(`${preview}.document.querySelector('.ph-fe-header-position-${behavior}.ph-fe-header-placement-${placement}')`, name + ' draft header placement');
            entry.preview[choice] = { top: await measure(preview, selector), after: await measure(preview, selector, 220) };
            recordCheck(`${name} preview ${choice}`, () => verifyLayout(`${name} preview ${choice}`, scenario, entry.preview[choice]));
        }
        await save();
        context = publicContext;
        await viewport(...entry.preview.hero.top.viewport);
        for (const [path, selector] of [['/home', '[data-frontend-header-hero]'], ['/article', '#ph-app-article-frontend']]) {
            await navigate(new URL(path, editor).href);
            entry.public[path] = { top: await measure('window', selector), after: await measure('window', selector, 220) };
            recordCheck(`${name} ${path}`, () => verifyLayout(`${name} ${path}`, scenario, entry.public[path]));
            const draftPage = entry.preview[path === '/home' ? 'hero' : 'page'];
            recordCheck(`${name} ${path} parity`, () => {
                assert.ok(Math.abs(draftPage.after.header.top - entry.public[path].after.header.top) <= 1, `${name} ${path} scroll parity`);
            });
        }
    }
    context = editorContext;
    await tab('advanced');
    await choose('headerBehavior', 'fixed');
    assert.equal(await evaluate(`${finder('#headerPlacementControl')}.getClientRects().length`), 0, 'Fixed has no new placement controls');
    await waitPreview();
    await waitFor(`${preview}.document.querySelector('.ph-fe-header-position-fixed')`, 'Fixed preview draft');
    const fixed = await measure(preview, '.header-preview-journal-section', 220);
    assert.equal(fixed.position, 'fixed');
    assert.ok(Math.abs(fixed.header.top) <= 1, 'Fixed top anchor unchanged');
    result.fixedBaseline = fixed;

    stored('restore');
    result.dbRestored = true;
    await navigate(editor);
    await waitPreview();
    assert.deepEqual(await evaluate('window.headerNavigationEditorOptions.config'), originalConfig, 'Restored configuration visible in CMS');
    result.restoredEditor = true;
    assert.deepEqual(result.differences, [], 'Layout and parity assertions');
    result.passed = true;
} catch (error) {
    result.failure = error.stack;
    process.exitCode = 1;
} finally {
    if (databaseVerified && !result.dbRestored) {
        try {
            stored('restore');
            result.dbRestored = true;
        } catch (error) {
            result.restoreFailure = error.message;
            process.exitCode = 1;
        }
    }
    await writeFile(join(output, 'results.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify({ browser: result.browser, scenarios: Object.keys(result.pages), passed: result.passed, saved: savedPayloads.length,
        restored: result.dbRestored, restoredEditor: result.restoredEditor, failure: result.failure?.split('\n')[0], restoreFailure: result.restoreFailure,
        differences: result.differences }));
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
