import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, readFile, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const folder = await realpath(fileURLToPath(new URL('.', import.meta.url)));
const output = await mkdtemp(join(folder, 'run-'));
const helper = join(folder, '..', 'header-navigation-menu-integration-20261127', 'qa', 'stored-settings.php');
const site = 'https://laravel-13-phoenix.aruna';
const editorPath = '/awesome_admin/header-navigation';
const { PHOENIX_AUDIT_EMAIL: email, PHOENIX_AUDIT_PASSWORD: password, ...environment } = process.env;
const database = (...args) => execFileSync('php', [helper, ...args], { env: environment, encoding: 'utf8' }).trim();
const currentRows = () => JSON.parse(database('inspect'));
const original = currentRows();
const fingerprint = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const report = {
    site, target: 'About Us', browser: null, headed: false, viewport: [1440, 900], checks: [],
    requestStatuses: [], restoration: { beforeSha256: fingerprint(original) },
};
assert.equal(environment.PHOENIX_ALLOW_REAL_SAVE, '1', 'Scoped live Save is required');
assert.ok(original.header?.is_active && original.dropdown?.dropdown_type === 'bootstrap', 'Expected the existing active Bootstrap dropdown');
const backupRoot = await realpath(join(folder, '..', 'backups'));
const backup = await mkdtemp(join(backupRoot, 'header-navigation-menu-live-spacing-responsive-'));
const backupPath = join(backup, 'original-settings.json');
const journalPath = join(backup, 'issued-saves.json');
await writeFile(backupPath, JSON.stringify(original, null, 2) + '\n', { flag: 'wx' });
assert.deepEqual(JSON.parse(await readFile(backupPath, 'utf8')), original);
report.backup = backupPath;
let issuedSave = false;
const profile = await mkdtemp(join(output, 'firefox-qa-profile-'));
const firefox = spawn('C:/Program Files/Mozilla Firefox/firefox.exe',
    ['-headless', '-no-remote', '-profile', profile, '--remote-debugging-port', '0', '-url', 'about:blank'],
    { env: { ...environment, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' } });
const firefoxExit = once(firefox, 'exit').catch(() => []);
const pending = new Map();
let socket;
let id = 0;
let editor;

function send(method, params = {}) {
    return new Promise((resolve, reject) => {
        const command = ++id;
        const timer = setTimeout(() => {
            pending.delete(command);
            reject(new Error(method + ' timed out'));
        }, 18000);
        pending.set(command, { resolve, reject, timer, method });
        socket.send(JSON.stringify({ id: command, method, params }));
    });
}

async function connect() {
    const port = await new Promise((resolve, reject) => {
        let output = '';
        const timer = setTimeout(() => reject(new Error('Firefox BiDi did not start')), 18000);
        const inspect = chunk => {
            output = (output + String(chunk)).slice(-8192);
            const match = output.match(/WebDriver BiDi listening on ws:\/\/127\.0\.0\.1:(\d+)/);
            if (match) {
                clearTimeout(timer);
                resolve(match[1]);
            }
        };
        firefox.stdout.on('data', inspect);
        firefox.stderr.on('data', inspect);
        firefox.once('error', error => { clearTimeout(timer); reject(error); });
    });
    socket = new WebSocket('ws://127.0.0.1:' + port + '/session');
    await once(socket, 'open');
    socket.addEventListener('message', ({ data }) => {
        const message = JSON.parse(data);
        if (message.method === 'network.responseCompleted') {
            const { request, response } = message.params;
            if (request.url === site + editorPath && request.method === 'POST') {
                report.requestStatuses.push(response.status);
            }
        }
        const command = pending.get(message.id);
        if (!command) return;
        clearTimeout(command.timer);
        pending.delete(message.id);
        if (message.type === 'error') command.reject(new Error(command.method + ': ' + message.message));
        else command.resolve(message.result);
    });
    const { capabilities } = await send('session.new', {
        capabilities: { alwaysMatch: { acceptInsecureCerts: true, unhandledPromptBehavior: { beforeUnload: 'accept' } } },
    });
    report.browser = capabilities.browserName + ' ' + capabilities.browserVersion;
    assert.equal(capabilities.browserName, 'firefox');
    editor = (await send('browsingContext.getTree')).contexts[0].context;
}

const navigate = (context, path) => send('browsingContext.navigate', { context, url: site + path, wait: 'complete' });

async function dom(context, fn, ...args) {
    const reply = await send('script.callFunction', {
        target: { context }, awaitPromise: true,
        functionDeclaration: 'async (...args) => JSON.stringify((await (' + fn.toString() + ')(...args)) ?? null)',
        arguments: args.map(value => ({ type: typeof value, value })),
    });
    if (reply.type !== 'success') throw new Error(reply.exceptionDetails.text);
    return JSON.parse(reply.result.value);
}

async function until(read, label) {
    for (let attempt = 0; attempt < 80; attempt++) {
        const value = await read();
        if (value) return value;
        await wait(125);
    }
    throw new Error(label);
}

const inEditor = (fn, ...args) => dom(editor, fn, ...args);
const editorClick = selector => inEditor(query => {
    const element = document.querySelector(query);
    if (!element || element.disabled || !element.getClientRects().length) throw new Error('Control is not available: ' + query);
    element.click();
}, selector);
const setValue = (selector, value) => inEditor((query, next) => {
    const element = document.querySelector(query);
    if (!element || element.disabled) throw new Error('Field is not available: ' + query);
    element.value = next;
    if (element.value !== next) throw new Error('Unsupported value: ' + query);
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
}, selector, value);

async function enterEditor() {
    await navigate(editor, editorPath);
    const location = await inEditor(() => ({ origin: window.location.origin, path: window.location.pathname }));
    assert.equal(location.origin, site);
    if (location.path === '/auth/login') {
        assert.ok(email && password, 'Local QA login credentials were not supplied');
        await inEditor((address, passcode) => {
            const form = document.querySelector('form[action$="/auth/login"]');
            if (new URL(form.action).origin !== location.origin) throw new Error('Unexpected login origin');
            form.elements.email.value = address;
            form.elements.password.value = passcode;
            form.elements.email.dispatchEvent(new Event('input', { bubbles: true }));
            form.elements.password.dispatchEvent(new Event('input', { bubbles: true }));
            setTimeout(() => form.querySelector('[type="submit"]').click(), 30);
        }, email, password);
        await until(() => inEditor(() => location.pathname !== '/auth/login'), 'Firefox login did not complete');
        await navigate(editor, editorPath);
    }
}

async function setupMenu() {
    await until(() => inEditor(() => document.querySelector('#headerPreviewPage')?.dataset.previewState === 'ready'),
        'Header Navigation Live Preview did not load');
    await editorClick('[data-inspector-tab="menu"]');
    await until(() => inEditor(code => {
        const parent = document.querySelector('#menuParent');
        return parent && !parent.disabled && [...parent.options].some(option => option.value === code);
    }, original.parent), 'About Us option did not load');
    await setValue('#menuParent', original.parent);
    assert.equal(await inEditor(() => document.querySelector('[name="menu-dropdown-type"]:checked')?.value), 'bootstrap');
}

async function screenshot(context, name, rectangle) {
    const clip = rectangle ? { clip: { type: 'box', ...rectangle } } : {};
    const snapshot = await send('browsingContext.captureScreenshot', { context, origin: 'viewport', ...clip });
    await writeFile(join(output, name), Buffer.from(snapshot.data, 'base64'), { flag: 'wx' });
    return name;
}

const box = group => '[data-menu-spacing="' + group + '"]';
const sideInput = (group, side) => box(group) + ' [data-menu-spacing-side="' + side + '"]';
const model = () => inEditor(() => document.querySelector('[name="menu-bootstrap-model"]:checked')?.value);

async function click(context, selector, scroll = true) {
    const point = await dom(context, (query, shouldScroll) => {
        const element = document.querySelector(query);
        if (!element || element.disabled) throw new Error('Control unavailable: ' + query);
        if (shouldScroll) element.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        const bounds = element.getBoundingClientRect();
        const x = Math.floor(bounds.left + bounds.width / 2);
        const y = Math.floor(bounds.top + bounds.height / 2);
        if (!element.contains(document.elementFromPoint(x, y))) throw new Error('Control is obscured: ' + query);
        return { x, y };
    }, selector, scroll);
    await send('input.performActions', { context, actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [
        { type: 'pointerMove', origin: 'viewport', ...point }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 },
    ] }] });
}

async function enterNumber(group, side, value) {
    const selector = sideInput(group, side);
    await click(editor, selector);
    assert.ok(await inEditor(query => document.activeElement?.matches(query), selector), selector + ' did not receive focus');
    const tap = value => [{ type: 'keyDown', value }, { type: 'keyUp', value }];
    const control = '\uE009';
    await send('input.performActions', { context: editor, actions: [{ type: 'key', id: 'keyboard', actions: [
        { type: 'keyDown', value: control }, ...tap('a'), { type: 'keyUp', value: control },
        ...[...String(value)].flatMap(tap), ...tap('\uE004'),
    ] }] });
}

function groupState(group) {
    return inEditor(selector => {
        const element = document.querySelector(selector);
        const fields = [...element.querySelectorAll('[data-menu-spacing-side]')];
        return {
            mode: element.dataset.menuSpacingLinkMode,
            checked: element.querySelector('[data-menu-spacing-link-option][aria-checked="true"]')?.dataset.menuSpacingLinkOption,
            status: element.querySelector('[data-menu-spacing-link-status]').textContent.trim(),
            unit: element.querySelector('[data-menu-spacing-unit]').value,
            values: Object.fromEntries(fields.map(input => [input.dataset.menuSpacingSide, input.value])),
        };
    }, box(group));
}

const pairs = {
    panel_padding: [9, 13], panel_margin: [8, 10], item_padding: [16, 24],
    item_margin: [4, 7], divider_margin: [5, 11],
};
const expected = Object.fromEntries(Object.entries(pairs).map(([group, [vertical, horizontal]]) =>
    [group, { top: vertical, right: horizontal, bottom: vertical, left: horizontal }]));
const modes = Object.fromEntries(Object.keys(pairs).map(group => [group, 'pairs']));
const toBootstrap = rows => JSON.parse(rows.dropdown.config_json).bootstrap;
let lastStored = original;
const saves = [];

function strings(spacing) {
    return Object.fromEntries(Object.entries(spacing).map(([side, value]) => [side, String(value)]));
}

async function editPairs() {
    await setupMenu();
    if (await model() !== 'divided') await click(editor, 'label:has([data-menu-field="bootstrap_model"][value="divided"])');
    assert.equal(await model(), 'divided');
    await openSpacing();
    for (const [group, [vertical, horizontal]] of Object.entries(pairs)) {
        const before = await groupState(group);
        assert.equal(before.unit, 'px', group);
        await pickMode(group, 'pairs');
        assert.equal((await groupState(group)).mode, 'pairs');
        assert.deepEqual((await groupState(group)).values, before.values, 'Changing mode should preserve the current values');
        await enterNumber(group, 'top', vertical);
        assert.deepEqual((await groupState(group)).values, { ...before.values, top: String(vertical), bottom: String(vertical) }, group);
        await enterNumber(group, 'right', horizontal);
        assert.deepEqual((await groupState(group)).values, strings(expected[group]), group);
    }
    return await checkModes(modes);
}

async function openSpacing() {
    if (!await inEditor(() => document.querySelector('#menuBootstrapSpacing').open)) {
        await click(editor, '#menuBootstrapSpacing > summary');
    }
}

async function pickMode(group, mode) {
    await inEditor(selector => document.querySelector(selector).scrollIntoView({ block: 'center', behavior: 'instant' }), box(group));
    await click(editor, box(group) + ' [data-menu-spacing-link]');
    await click(editor, box(group) + ' [data-menu-spacing-link-option="' + mode + '"]', false);
}

async function checkModes(modes) {
    const controls = {};
    for (const [group, mode] of Object.entries(modes)) {
        const state = await groupState(group);
        assert.equal(state.mode, mode, group + ' link mode');
        assert.equal(state.checked, mode, group + ' checked option');
        controls[group] = state;
    }
    return controls;
}

async function saveSettings(modes, wantedModel, spacing) {
    await inEditor(path => {
        const fetchFromEditor = window.fetch;
        window.phoenixSave = null;
        window.fetch = function (resource, options) {
            const url = new URL(typeof resource === 'string' ? resource : resource.url, location.href);
            if (url.origin !== location.origin || url.pathname !== path || options?.method !== 'POST') {
                return fetchFromEditor.call(window, resource, options);
            }
            window.fetch = fetchFromEditor;
            if (!(options.body instanceof FormData) || [...options.body.keys()].join(',') !== 'payload') {
                throw new Error('Expected a dropdown payload without file changes');
            }
            const payload = JSON.parse(options.body.get('payload'));
            return new Promise((resolve, reject) => {
                window.phoenixSave = { payload, resume: () => fetchFromEditor.call(window, resource, options).then(resolve, reject) };
            });
        };
    }, editorPath);
    await click(editor, '#saveHeaderNavigation');
    const payload = await until(() => inEditor(() => window.phoenixSave?.payload), 'Save did not dispatch the settings request');
    assert.equal(Boolean(payload.is_active), Boolean(original.header.is_active));
    assert.deepEqual(payload.dropdown_changes.map(change => change.parent_code), [original.parent]);
    const [change] = payload.dropdown_changes;
    assert.equal(change.dropdown_type, 'bootstrap');
    assert.equal(change.config_json.bootstrap.model, wantedModel);
    assert.deepEqual(change.config_json.bootstrap.spacing_link_modes, modes);
    assert.deepEqual(change.config_json.bootstrap.spacing, spacing);
    assert.deepEqual(currentRows(), lastStored, 'Stored rows changed outside the controlled Save');
    saves.push(payload);
    const nextJournal = journalPath + '.next';
    await writeFile(nextJournal, JSON.stringify(saves, null, 2) + '\n', { flag: 'wx' });
    await rename(nextJournal, journalPath);
    issuedSave = true;
    await inEditor(() => { window.phoenixSave.resume(); });
    const status = await until(() => inEditor(() => {
        const element = document.querySelector('#headerNavigationSaveStatus');
        if (element?.classList.contains('is-failed')) throw new Error(element.textContent.trim());
        return element?.classList.contains('is-success') && element.textContent.trim();
    }), 'The CMS did not confirm Save');
    await until(() => report.requestStatuses.length === saves.length, 'Save HTTP status missing');
    assert.equal(report.requestStatuses.at(-1), 200);
    lastStored = currentRows();
    assert.equal(lastStored.menuFingerprint, original.menuFingerprint);
    assert.equal(lastStored.dropdown.id, original.dropdown.id);
    const stored = toBootstrap(lastStored);
    assert.deepEqual(stored.spacing_link_modes, Object.fromEntries(Object.entries(modes).filter(([, mode]) => mode !== 'all')));
    assert.deepEqual(stored.spacing ?? {}, spacing);
    assert.equal(stored.model, wantedModel);
    return { status, httpStatus: 200, modes: stored.spacing_link_modes, spacing: stored.spacing };
}

async function reloadEditor() {
    await send('browsingContext.reload', { context: editor, wait: 'complete' });
    await setupMenu();
    await openSpacing();
}

async function check(name, operation) {
    try {
        const detail = await operation();
        report.checks.push({ name, passed: true, detail });
        console.log(name + ': passed');
        return detail;
    } catch (error) {
        report.checks.push({ name, passed: false, error: error.message });
        throw error;
    }
}
async function verifyPage(frontend, path, device) {
    const navigation = await navigate(frontend, path);
    assert.equal(new URL(navigation.url).pathname, path);
    const parent = '[data-frontend-menu-parent="' + original.parent + '"]';
    await click(frontend, '[aria-controls="frontendHeaderMenu"]');
    await until(() => dom(frontend, () => {
        const toggle = document.querySelector('[aria-controls="frontendHeaderMenu"]');
        const collapse = document.querySelector('#frontendHeaderMenu');
        return toggle?.getAttribute('aria-expanded') === 'true' && collapse?.classList.contains('show');
    }), 'Collapsed navigation did not open on ' + path);
    await click(frontend, parent + ' > [data-bs-toggle="dropdown"]');
    const state = await until(() => dom(frontend, selector => {
        const menu = document.querySelector(selector + ' > .ph-fe-bootstrap-dropdown.show');
        if (!menu?.getBoundingClientRect().height || getComputedStyle(menu).visibility !== 'visible') return false;
        const sides = ['top', 'right', 'bottom', 'left'];
        const read = (style, property) => Object.fromEntries(sides.map(side => [side, Number.parseFloat(style.getPropertyValue(property + '-' + side))]));
        const panel = getComputedStyle(menu);
        const items = [...menu.querySelectorAll(':scope > li')];
        const vars = {};
        const menuVars = ['panel-padding', 'panel-margin', 'item-padding', 'item-margin', 'divider-margin'];
        for (const group of menuVars) vars[group.replace('-', '_')] = read(panel, '--ph-fe-bootstrap-' + group);
        const rows = items.map(item => ({ padding: read(getComputedStyle(item.querySelector('a')), 'padding'), margin: read(getComputedStyle(item), 'margin') }));
        const dividers = items.slice(1).map(item => {
            const style = getComputedStyle(item, '::before');
            return { margin: read(style, 'margin'), border: style.borderTopWidth };
        });
        const gap = Number.parseFloat(panel.getPropertyValue('--ph-fe-dropdown-margin'));
        const arrow = menu.classList.contains('ph-fe-dropdown-has-arrow')
            ? Math.max(0, Number.parseFloat(panel.getPropertyValue('--ph-fe-dropdown-arrow-size')) * Math.SQRT1_2
                - Number.parseFloat(panel.getPropertyValue('--ph-fe-dropdown-panel-border-width')))
            : 0;
        return {
            path: location.pathname, model: menu.dataset.dropdownModel,
            viewport: [window.innerWidth, window.innerHeight],
            hamburgerExpanded: document.querySelector('[aria-controls="frontendHeaderMenu"]').getAttribute('aria-expanded'),
            dropdownExpanded: document.querySelector(selector + ' > [data-bs-toggle="dropdown"]').getAttribute('aria-expanded'),
            position: panel.position,
            horizontalBounds: [menu.getBoundingClientRect().left, menu.getBoundingClientRect().right],
            panel: { padding: read(panel, 'padding'), margin: read(panel, 'margin'), gap, arrow }, rows, dividers, vars,
        };
    }, parent), 'The public About Us dropdown did not open on ' + path);
    assert.equal(state.model, 'divided');
    assert.deepEqual(state.viewport, [device.width, device.height], 'Public viewport must match the editor preset');
    assert.equal(state.hamburgerExpanded, 'true');
    assert.equal(state.dropdownExpanded, 'true');
    assert.equal(state.position, 'relative', 'Responsive dropdown should expand inside the navigation');
    assert.ok(state.horizontalBounds[0] >= -1 && state.horizontalBounds[1] <= state.viewport[0] + 1,
        'The open dropdown must fit the responsive viewport');
    assert.deepEqual(state.vars, expected);
    assert.deepEqual(state.panel.padding, expected.panel_padding);
    const { margin, gap, arrow } = state.panel;
    assert.ok(Math.abs(margin.top - gap - arrow - expected.panel_margin.top) < 0.05, 'Panel top margin must add to its existing gap');
    for (const side of ['right', 'bottom', 'left']) assert.equal(margin[side], expected.panel_margin[side]);
    assert.equal(state.rows.length, original.submenuCount);
    for (const row of state.rows) {
        assert.deepEqual(row.padding, expected.item_padding);
        assert.deepEqual(row.margin, expected.item_margin);
    }
    assert.equal(state.dividers.length, original.submenuCount - 1);
    for (const divider of state.dividers) {
        assert.deepEqual(divider.margin, expected.divider_margin);
        assert.ok(Number.parseFloat(divider.border) > 0, 'Divided separator must render a border');
    }
    return { ...state, device: device.name, screenshot: await screenshot(frontend, device.name + '-' + path.slice(1) + '.png') };
}

try {
    console.log('Verified backup: ' + backupPath);
    await connect();
    await send('session.subscribe', { events: ['network.responseCompleted'] });
    await send('browsingContext.setViewport', { context: editor, viewport: { width: 1440, height: 900 }, devicePixelRatio: 1 });
    await send('browsingContext.activate', { context: editor });
    await enterEditor();
    const assetFile = 'awesome-admin-header-navigation-menu.js';
    const servedAsset = await inEditor(async name => {
        const url = [...document.scripts].find(script => script.src && new URL(script.src).pathname.endsWith('/' + name))?.src;
        if (!url) throw new Error('Menu asset was not loaded');
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) throw new Error('Menu asset could not be read');
        return response.text();
    }, assetFile);
    const diskAsset = (await readFile(join(folder, '..', '..', 'public', 'assets', 'js', assetFile), 'utf8')).replace(/^\uFEFF/, '');
    assert.equal(fingerprint(servedAsset), fingerprint(diskAsset));
    report.assetSha256 = createHash('sha256').update(servedAsset).digest('hex');

    const presets = [];
    for (const [name, targetWidth] of [['tablet', 820], ['mobile', 430]]) {
        await click(editor, '[data-preview-device="' + name + '"]');
        const dimensions = await until(() => inEditor((device, expectedWidth) => {
            const iframe = document.querySelector('#headerPreviewPage');
            const toggle = document.querySelector('[data-preview-device="' + device + '"]');
            if (toggle?.getAttribute('aria-pressed') !== 'true' || iframe?.dataset.previewState !== 'ready' ||
                iframe.contentWindow.innerWidth !== expectedWidth) return false;
            return { width: iframe.contentWindow.innerWidth, height: iframe.contentWindow.innerHeight };
        }, name, targetWidth), 'Editor did not switch to the ' + name + ' preset');
        presets.push({ name, ...dimensions });
    }
    report.responsivePresets = presets;
    const { userContext } = await send('browser.createUserContext');
    const tabs = new Map();
    for (const device of presets) {
        const { context } = await send('browsingContext.create', { type: 'tab', userContext });
        await navigate(context, '/article');
        await send('browsingContext.setViewport', { context, viewport: { width: device.width, height: device.height } });
        await until(() => dom(context, (width, height) => innerWidth === width && innerHeight === height, device.width, device.height),
            'Firefox did not apply the ' + device.name + ' viewport');
        tabs.set(device.name, context);
        console.log('Viewport ready: ' + device.name + ' ' + device.width + 'x' + device.height);
    }
    await send('browsingContext.activate', { context: editor });
    await click(editor, '[data-preview-device="desktop"]');

    await check('Set five separate pairs in the About Us editor', editPairs);
    await check('Real Save and reload confirm both persisted modes and values', async () => {
        const saved = await saveSettings(modes, 'divided', expected);
        await reloadEditor();
        assert.equal(await model(), 'divided');
        const groups = await checkModes(modes);
        for (const [group, wanted] of Object.entries(expected)) {
            assert.equal(groups[group].unit, 'px', group);
            assert.deepEqual(groups[group].values, strings(wanted), group);
        }
        await inEditor(query => document.querySelector(query).scrollIntoView({ block: 'center', behavior: 'instant' }), box('item_padding'));
        return { saved, groups, screenshot: await screenshot(editor, 'editor-after-reload.png') };
    });
    for (const device of presets) {
        const frontend = tabs.get(device.name);
        await send('browsingContext.activate', { context: frontend });
        for (const path of ['/home', '/article']) {
            await check('Saved pairs render on ' + path + ' in ' + device.name, () => verifyPage(frontend, path, device));
        }
    }
} catch (error) {
    report.failure = error.stack;
    console.error(error.message);
} finally {
    try {
        if (issuedSave) report.restoration.result = database('restore', backupPath, journalPath);
        const restored = currentRows();
        report.restoration.afterSha256 = fingerprint(restored);
        assert.deepEqual(restored, original, 'Stored rows no longer exactly match the original');
        report.restoration.verified = true;
    } catch (error) {
        report.restoration.error = error.message;
        console.error(error.message);
    }
    if (socket?.readyState === WebSocket.OPEN) {
        await Promise.race([send('browser.close').catch(() => {}), wait(1600)]);
        socket.close();
    }
    const closed = await Promise.race([firefoxExit.then(() => true), wait(1800, false)]);
    if (!closed) firefox.kill();
    const stopped = closed || await Promise.race([firefoxExit.then(() => true), wait(1800, false)]);
    for (const command of pending.values()) clearTimeout(command.timer);
    try {
        if (stopped) {
            const exactProfile = await realpath(profile);
            assert.equal(dirname(exactProfile), output);
            assert.match(basename(exactProfile), /^firefox-qa-profile-/);
            await rm(exactProfile, { recursive: true, maxRetries: 4, retryDelay: 200 });
        } else report.cleanup = 'Firefox profile retained because the process did not close.';
    } catch (error) {
        report.cleanup = error.message;
    }
    const result = join(output, 'firefox-results.json');
    await writeFile(result, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    console.log(JSON.stringify({ browser: report.browser, checks: report.checks.map(({ name, passed }) => ({ name, passed })),
        status: report.requestStatuses, restoration: report.restoration.verified, result, cleanup: report.cleanup }));
    if (report.failure || report.checks.length !== 6 || !report.restoration.verified || report.checks.some(check => !check.passed)) process.exitCode = 1;
}

