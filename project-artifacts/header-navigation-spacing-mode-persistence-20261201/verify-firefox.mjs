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
    site, target: 'About Us', browser: null, headed: true, viewport: [1440, 900], checks: [],
    requestStatuses: [], restoration: { beforeSha256: fingerprint(original) },
};
assert.equal(environment.PHOENIX_ALLOW_REAL_SAVE, '1', 'Scoped live Save is required');
assert.ok(original.header?.is_active && original.dropdown?.dropdown_type === 'bootstrap', 'Expected the existing active Bootstrap dropdown');
const backupRoot = await realpath(join(folder, '..', 'backups'));
const backup = await mkdtemp(join(backupRoot, 'header-navigation-menu-live-spacing-mode-'));
const backupPath = join(backup, 'original-settings.json');
const journalPath = join(backup, 'issued-saves.json');
await writeFile(backupPath, JSON.stringify(original, null, 2) + '\n', { flag: 'wx' });
assert.deepEqual(JSON.parse(await readFile(backupPath, 'utf8')), original);
report.backup = backupPath;
let issuedSave = false;
const profile = await mkdtemp(join(output, 'firefox-qa-profile-'));
const firefox = spawn('C:/Program Files/Mozilla Firefox/firefox.exe',
    ['-no-remote', '-profile', profile, '--remote-debugging-port', '0', '-url', 'about:blank'],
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

const defaults = { panel_padding: 'all', panel_margin: 'all', item_padding: 'all', item_margin: 'all', divider_margin: 'all' };
const firstModes = { ...defaults, panel_padding: 'pairs' };
const finalModes = { ...firstModes, panel_margin: 'vertical', item_padding: 'horizontal', item_margin: 'none', divider_margin: 'pairs' };
const padding = 'panel_padding';
const displayValues = (vertical, horizontal) => ({ top: String(vertical), right: String(horizontal), bottom: String(vertical), left: String(horizontal) });
const toBootstrap = rows => JSON.parse(rows.dropdown.config_json).bootstrap;
const originalBootstrap = toBootstrap(original);
const originalSpacing = originalBootstrap.spacing ?? {};
const finalSpacing = { ...originalSpacing,
    panel_padding: { ...originalSpacing.panel_padding, top: 16, right: 24, bottom: 16, left: 24 } };
let lastStored = original;
const saves = [];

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

try {
    console.log('Verified backup: ' + backupPath);
    assert.equal(originalBootstrap.spacing_link_modes, undefined, 'The fixture is expected to have no previously saved link modes');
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

    const oldPadding = await check('Legacy settings default to Link all sides', async () => {
        await setupMenu();
        await openSpacing();
        const states = await checkModes(defaults);
        return states[padding];
    });
    await check('Mode-only change saves without changing spacing and survives reload', async () => {
        await pickMode(padding, 'pairs');
        assert.ok(await inEditor(() => window.headerNavigationMenuEditor.hasChanges()));
        const dirty = await inEditor(() => document.querySelector('#headerNavigationSaveStatus').textContent.trim());
        assert.equal(dirty, 'Unsaved changes');
        assert.deepEqual((await groupState(padding)).values, oldPadding.values);
        const saved = await saveSettings(firstModes, originalBootstrap.model, originalSpacing);
        await reloadEditor();
        const reloaded = (await checkModes(firstModes))[padding];
        assert.deepEqual(reloaded.values, oldPadding.values);
        return { saved, reloaded };
    });
    await check('Both pairs propagate separately while other groups have their own modes', async () => {
        if (await model() !== 'divided') await click(editor, 'label:has([data-menu-field="bootstrap_model"][value="divided"])');
        assert.equal(await model(), 'divided');
        for (const [group, mode] of Object.entries(finalModes)) {
            if (mode === firstModes[group]) continue;
            const before = await groupState(group);
            await pickMode(group, mode);
            assert.deepEqual((await groupState(group)).values, before.values, group);
        }
        assert.equal((await groupState(padding)).unit, 'px');
        await enterNumber(padding, 'top', 16);
        const afterTop = (await groupState(padding)).values;
        assert.deepEqual(afterTop, { ...oldPadding.values, top: '16', bottom: '16' });
        await enterNumber(padding, 'right', 24);
        const afterRight = (await groupState(padding)).values;
        assert.deepEqual(afterRight, displayValues(16, 24));
        return { afterTop, afterRight };
    });
    await check('Real Save and reload restore the modes of all five groups and both values', async () => {
        const saved = await saveSettings(finalModes, 'divided', finalSpacing);
        await reloadEditor();
        assert.equal(await model(), 'divided');
        const groups = await checkModes(finalModes);
        assert.deepEqual(groups[padding].values, displayValues(16, 24));
        assert.ok(groups[padding].status.includes('linked separately'));
        await inEditor(selector => document.querySelector(selector).scrollIntoView({ block: 'center', behavior: 'instant' }), box(padding));
        return { saved, groups, screenshot: await screenshot(editor, 'link-modes-after-reload.png') };
    });
    await check('Keyboard changes still affect only the corresponding pair after reload', async () => {
        await pickMode(padding, 'all');
        await pickMode(padding, 'pairs');
        assert.equal(await inEditor(() => window.headerNavigationMenuEditor.hasChanges()), false);
        const changes = [];
        for (const [side, value, wanted] of [['top', 17, displayValues(17, 24)], ['right', 25, displayValues(17, 25)]]) {
            await enterNumber(padding, side, value);
            const state = await groupState(padding);
            assert.equal(state.mode, 'pairs');
            assert.deepEqual(state.values, wanted);
            changes.push(state.values);
        }
        assert.deepEqual(currentRows(), lastStored, 'The post-reload keyboard check must stay in draft');
        return changes;
    });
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
    if (report.failure || report.checks.length !== 5 || !report.restoration.verified || report.checks.some(check => !check.passed)) process.exitCode = 1;
}

