import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const folder = await realpath(fileURLToPath(new URL('.', import.meta.url)));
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
const profile = await mkdtemp(join(folder, 'firefox-qa-profile-'));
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
    await writeFile(join(folder, name), Buffer.from(snapshot.data, 'base64'), { flag: 'wx' });
    return name;
}

function nativeInput(action, ...parameters) {
    return JSON.parse(execFileSync('pwsh.exe', [
        '-NoProfile', '-NonInteractive', '-File', join(folder, 'windows-input.ps1'), '-Action', action, ...parameters,
    ], {
        env: { ...environment, PHOENIX_QA_PROFILE_PATH: profile }, timeout: 12000, windowsHide: true, encoding: 'utf8',
    }).trim());
}

function pagePoint(selector) {
    return inEditor(query => {
        const target = query ? document.querySelector(query) : null;
        const rect = target?.getBoundingClientRect();
        const dpr = window.devicePixelRatio;
        const x = rect ? rect.left + rect.width / 2 : 16;
        const y = rect ? rect.top + rect.height / 2 : 25;
        return {
            x: Math.round((window.mozInnerScreenX + x) * dpr),
            y: Math.round((window.mozInnerScreenY + y) * dpr),
            viewport: [window.innerWidth, window.innerHeight],
            dpr,
        };
    }, selector);
}

const pressNative = key => nativeInput('Key', '-Key', String(key));


const field = '#menuSpacing-panel_padding-top';
function spinnerState() {
    return inEditor(query => {
        const input = document.querySelector(query);
        const group = input.closest('fieldset');
        const bounds = group.getBoundingClientRect();
        return {
            value: input.value, active: document.activeElement?.id, appearance: getComputedStyle(input).appearance,
            focus: input.matches(':focus'), focusVisible: input.matches(':focus-visible'),
            hover: input.matches(':hover'), documentFocus: document.hasFocus(),
            rect: { x: Math.floor(bounds.x), y: Math.floor(bounds.y), width: Math.ceil(bounds.width), height: Math.ceil(bounds.height) },
            row: [...group.querySelectorAll('[data-menu-spacing-side], [data-menu-spacing-link]')].map(control => control.getBoundingClientRect().toJSON()),
        };
    }, field);
}

async function verifySpinner() {
    await setupMenu();
    await send('browsingContext.activate', { context: editor });
    report.activation = nativeInput('Activate');
    const summary = '#menuBootstrapSpacing > summary';
    await editorClick(summary);
    await setValue(field, '8');
    await until(() => inEditor(code => {
        const doc = document.querySelector('#headerPreviewPage')?.contentDocument;
        const menu = doc?.querySelector('[data-frontend-menu-parent="' + code + '"] .ph-fe-bootstrap-dropdown');
        return menu?.style.getPropertyValue('--ph-fe-bootstrap-panel-padding-top').trim() === '8px';
    }, original.parent), 'Seeded draft did not finish rendering in Live Preview');
    await inEditor(query => {
        const toggle = document.querySelector(query);
        if (toggle.parentElement.open) toggle.click();
        toggle.scrollIntoView({ block: 'center', behavior: 'instant' });
        window.phoenixInputs = [];
        document.addEventListener('input', event => {
            if (event.target.id === 'menuSpacing-panel_padding-top') {
                window.phoenixInputs.push({ value: event.target.value, trusted: event.isTrusted });
            }
        }, true);
        window.phoenixKeys = [];
        document.addEventListener('keydown', event => {
            if (['Tab', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
                window.phoenixKeys.push({ key: event.key, trusted: event.isTrusted, target: event.target.id || event.target.tagName });
            }
        }, true);
    }, summary);
    const point = await pagePoint(summary);
    report.clickedPoint = point;
    report.viewport = point.viewport;
    nativeInput('Click', '-X', String(point.x), '-Y', String(point.y));
    await until(() => inEditor(() => document.querySelector('#menuBootstrapSpacing').open), 'Native mouse click did not open Dropdown Spacing');
    report.focusAfterClick = await inEditor(() => ({
        documentFocus: document.hasFocus(), active: document.activeElement?.tagName,
        visibility: document.visibilityState, focusCount: document.querySelectorAll(':focus').length,
    }));
    assert.equal(report.focusAfterClick.documentFocus, true, 'Firefox content did not gain focus after the OS click');

    await inEditor(query => document.querySelector(query).closest('fieldset')
        .scrollIntoView({ block: 'center', behavior: 'instant' }), field);
    const away = await pagePoint('');
    nativeInput('Move', '-X', String(away.x), '-Y', String(away.y));
    const idle = await spinnerState();
    report.lastSpinnerState = idle;
    assert.equal(idle.focus || idle.hover, false);
    assert.equal(idle.appearance, 'textfield');
    const idleImage = await screenshot(editor, 'spacing-before-tab.png', idle.rect);
    const tabSequence = [];
    report.nativeKeys = [];
    for (let step = 0; step < 6; step++) {
        report.nativeKeys.push(pressNative(9));
        const target = await inEditor(() => ({
            id: document.activeElement?.id, label: document.activeElement?.getAttribute('aria-label'),
        }));
        tabSequence.push(target);
        if (target.id === field.slice(1)) break;
    }
    const focused = await spinnerState();
    report.lastSpinnerState = { idle, focused, tabSequence };
    assert.equal(focused.active, field.slice(1), JSON.stringify(tabSequence));
    assert.equal(focused.documentFocus, true);
    assert.equal(focused.focus, true);
    assert.equal(focused.focusVisible, true);
    assert.equal(focused.hover, false);
    assert.equal(focused.appearance, 'auto');
    assert.deepEqual(focused.row, idle.row, 'The spacing controls shifted when the spinner became visible');
    const focusImage = await screenshot(editor, 'spacing-after-keyboard-tab.png', focused.rect);

    const keysBeforeArrows = await inEditor(() => window.phoenixKeys);
    assert.deepEqual(keysBeforeArrows.map(event => event.key), tabSequence.map(() => 'Tab'));
    assert.ok(keysBeforeArrows.every(event => event.trusted), 'Firefox did not see trusted Tab events');
    const arrows = { initial: focused.value };
    const previewHas = value => inEditor((code, next) => {
        const doc = document.querySelector('#headerPreviewPage')?.contentDocument;
        const menu = doc?.querySelector('[data-frontend-menu-parent="' + code + '"] .ph-fe-bootstrap-dropdown');
        return menu?.style.getPropertyValue('--ph-fe-bootstrap-panel-padding-top').trim() === next + 'px';
    }, original.parent, value);
    report.nativeKeys.push(pressNative(38));
    try {
        const up = await until(async () => {
            const state = await spinnerState();
            return state.value === '9' && state;
        }, 'Arrow Up did not increase the value');
        arrows.afterUp = { value: up.value, active: up.active, focus: up.focus, documentFocus: up.documentFocus };
        await until(() => previewHas('9'), 'Live Preview did not render 9px');
        const settled = await spinnerState();
        arrows.afterPreview = { value: settled.value, active: settled.active, focus: settled.focus, documentFocus: settled.documentFocus };
        if (settled.focus) {
            report.nativeKeys.push(pressNative(40));
            await until(async () => (await spinnerState()).value === '8', 'Arrow Down did not decrease the value');
            await until(() => previewHas('8'), 'Live Preview did not restore 8px');
            arrows.passed = true;
        } else {
            arrows.passed = false;
            arrows.finding = 'The spacing field lost keyboard focus after the 9px Live Preview render.';
        }
    } catch (error) {
        arrows.passed = false;
        arrows.finding = error.message;
    }
    const final = await spinnerState();
    arrows.final = { value: final.value, active: final.active, focus: final.focus, documentFocus: final.documentFocus };
    const events = await inEditor(() => window.phoenixKeys);
    const inputEvents = await inEditor(() => window.phoenixInputs);
    assert.deepEqual(currentRows(), original, 'Keyboard changes must stay in the draft');
    return { tabSequence, events, inputEvents, idle, focused, arrows, idleImage, focusImage };
}

async function check(name, verify) {
    try {
        report.checks.push({ name, passed: true, detail: await verify() });
    } catch (error) {
        report.checks.push({ name, passed: false, error: error.message, stack: error.stack });
    }
    console.log(name + ': ' + (report.checks.at(-1).passed ? 'passed' : report.checks.at(-1).error));
}

try {
    await connect();
    await enterEditor();
    await check('Dropdown Spacing spinner with native keyboard focus', verifySpinner);
} catch (error) {
    report.failure = error.stack;
} finally {
    if (socket?.readyState === WebSocket.OPEN) {
        await Promise.race([send('browser.close').catch(() => {}), wait(1600)]);
        socket.close();
    }
    const closed = await Promise.race([firefoxExit.then(() => true), wait(1800, false)]);
    if (!closed) firefox.kill();
    const stopped = closed || await Promise.race([firefoxExit.then(() => true), wait(1800, false)]);
    for (const command of pending.values()) clearTimeout(command.timer);
    if (stopped) {
        const exactProfile = await realpath(profile);
        assert.equal(dirname(exactProfile), folder);
        assert.match(basename(exactProfile), /^firefox-qa-profile-/);
        try {
            await rm(exactProfile, { recursive: true, maxRetries: 4, retryDelay: 200 });
        } catch (error) {
            report.cleanup = error.message;
        }
    } else {
        report.cleanup = 'Firefox remained open; temporary profile was retained.';
    }
    try {
        const after = currentRows();
        report.restoration.afterSha256 = fingerprint(after);
        assert.deepEqual(after, original, 'Final database state differs from the snapshot');
    } catch (error) {
        report.failure ??= error.message;
    }
    await writeFile(join(folder, 'firefox-results.json'), JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    console.log(JSON.stringify({ browser: report.browser, checks: report.checks.map(({ name, passed }) => ({ name, passed })),
        requestStatuses: report.requestStatuses, restoration: report.restoration, failure: report.failure, cleanup: report.cleanup }));
    if (report.failure || report.checks.length !== 1 || report.checks.some(item => !item.passed)) process.exitCode = 1;
}






