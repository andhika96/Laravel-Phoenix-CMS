import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const folder = await realpath(fileURLToPath(new URL('.', import.meta.url)));
const phase = process.argv[2];
assert.match(phase ?? '', /^(before|after)(-[0-9]+)?$/);
const output = join(folder, phase);
await mkdir(output);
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

const spacingKeys = ['panel_padding', 'panel_margin', 'item_padding', 'item_margin', 'divider_margin'];
const spacingModes = ['all', 'vertical', 'horizontal', 'pairs', 'none'];
const sides = ['top', 'right', 'bottom', 'left'];
const spacingBox = key => '[data-menu-spacing="' + key + '"]';

function spacingState(key) {
    return inEditor(selector => {
        const box = document.querySelector(selector);
        const fields = [...box.querySelectorAll('[data-menu-spacing-side]')];
        const menu = box.querySelector('[data-menu-spacing-link-menu]');
        const link = box.querySelector('[data-menu-spacing-link]').getBoundingClientRect();
        const open = menu && !menu.hidden;
        const popup = menu.getBoundingClientRect();
        return {
            value: fields.map(input => input.value),
            color: fields.map(input => getComputedStyle(input).backgroundColor),
            mode: box.dataset.menuSpacingLinkMode,
            checked: menu?.querySelector('[aria-checked="true"]')?.dataset.menuSpacingLinkOption,
            options: [...box.querySelectorAll('[data-menu-spacing-link-option]')].map(option => option.dataset.menuSpacingLinkOption),
            open: Boolean(open),
            visible: !box.hidden,
            anchored: !open || Math.min(Math.abs(link.top - popup.bottom - 8), Math.abs(popup.top - link.bottom - 8)) < 0.6,
        };
    }, spacingBox(key));
}

async function chooseSpacingMode(key, mode) {
    const box = spacingBox(key);
    await inEditor(selector => document.querySelector(selector).scrollIntoView({ block: 'center', behavior: 'instant' }), box);
    await editorClick(box + ' [data-menu-spacing-link]');
    const opened = await spacingState(key);
    assert.ok(opened.open && opened.anchored, 'Link choices must stay 8px from the button for ' + key);
    await editorClick(box + ' [data-menu-spacing-link-option="' + mode + '"]');
    const selected = await spacingState(key);
    assert.equal(selected.mode, mode);
    assert.equal(selected.checked, mode);
    assert.equal(selected.open, false);
    return selected.value;
}

const setSpacingSide = (key, side, value) => setValue(
    spacingBox(key) + ' [data-menu-spacing-side="' + side + '"]', String(value),
);

async function verifyLinkModes() {
    await setupMenu();
    await editorClick('label:has([data-menu-field="bootstrap_model"][value="divided"])');
    await editorClick('#menuBootstrapSpacing > summary');
    const samples = [
        { mode: 'all', side: 'top', value: 11, wanted: ['11', '11', '11', '11'] },
        { mode: 'vertical', side: 'bottom', value: 17, wanted: ['17', '12', '17', '14'] },
        { mode: 'horizontal', side: 'right', value: 20, wanted: ['8', '20', '10', '20'] },
        { mode: 'pairs', side: 'top', value: 16, wanted: ['16', '12', '16', '14'] },
        { mode: 'none', side: 'left', value: 21, wanted: ['8', '12', '10', '21'] },
    ];
    const checked = [];
    for (const key of spacingKeys) {
        const begin = await spacingState(key);
        assert.ok(begin.visible, key + ' should be visible with Divided and two submenu items');
        assert.deepEqual(begin.options, spacingModes, key + ' should offer five link modes');
        assert.equal(begin.mode, 'all');
        await setValue(spacingBox(key) + ' [data-menu-spacing-unit]', 'px');
        for (const sample of samples) {
            await chooseSpacingMode(key, 'none');
            for (const [index, side] of sides.entries()) await setSpacingSide(key, side, [8, 12, 10, 14][index]);
            assert.deepEqual(await chooseSpacingMode(key, sample.mode), ['8', '12', '10', '14'],
                'Selecting a link mode should preserve current values');
            await setSpacingSide(key, sample.side, sample.value);
            assert.deepEqual((await spacingState(key)).value, sample.wanted, key + ' ' + sample.mode);
            if (sample.mode === 'pairs') {
                await setSpacingSide(key, 'left', 24);
                const pairs = await until(async () => {
                    const state = await spacingState(key);
                    const [top, right, bottom, left] = state.color;
                    return top === bottom && right === left && top !== right && state;
                }, key + ' should display two distinct pairs after the color transition');
                assert.deepEqual(pairs.value, ['16', '24', '16', '24'], key + ' should keep two independent pairs');
            }
            checked.push({ group: key, mode: sample.mode });
        }
    }
    await chooseSpacingMode('panel_padding', 'vertical');
    await chooseSpacingMode('item_padding', 'pairs');
    assert.equal((await spacingState('panel_padding')).mode, 'vertical', 'Item padding must not change Panel padding mode');
    await setSpacingSide('item_padding', 'top', 16);
    await setSpacingSide('item_padding', 'right', 24);
    const sample = await until(() => inEditor(code => {
        const frame = document.querySelector('#headerPreviewPage');
        const menu = frame.contentDocument?.querySelector('[data-frontend-menu-parent="' + code + '"] .ph-fe-bootstrap-dropdown');
        if (frame.dataset.previewState !== 'ready' || menu?.dataset.dropdownModel !== 'divided') return false;
        const styles = getComputedStyle(menu.querySelector('.ph-fe-bootstrap-item'));
        return [styles.paddingTop, styles.paddingRight, styles.paddingBottom, styles.paddingLeft].join() === '16px,24px,16px,24px';
    }, original.parent), 'Both pairs did not render at the expected size in Live Preview');
    assert.equal(sample, true);
    const payload = await inEditor(code => {
        const form = window.headerNavigationMenuEditor.saveForm({});
        return JSON.parse(form.get('payload')).dropdown_changes.find(change => change.parent_code === code).config_json.bootstrap.spacing;
    }, original.parent);
    assert.deepEqual(payload.item_padding, { top: 16, right: 24, bottom: 16, left: 24 });
    await inEditor(selector => document.querySelector(selector).scrollIntoView({ block: 'center', behavior: 'instant' }), spacingBox('item_padding'));
    const selectedImage = await screenshot(editor, 'item-padding-both-pairs.png');
    await editorClick(spacingBox('item_padding') + ' [data-menu-spacing-link]');
    await inEditor(selector => document.querySelector(selector).scrollIntoView({ block: 'center', behavior: 'instant' }),
        spacingBox('item_padding') + ' [data-menu-spacing-link-menu]');
    const menuImage = await screenshot(editor, 'item-padding-link-options.png');
    const previewWasOpen = await inEditor(() => document.querySelector('#menuPreviewToggle').getAttribute('aria-pressed'));
    await inEditor(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    assert.equal((await spacingState('item_padding')).open, false);
    assert.equal(await inEditor(() => document.querySelector('#menuPreviewToggle').getAttribute('aria-pressed')), previewWasOpen);
    await editorClick(spacingBox('item_padding') + ' [data-menu-spacing-reset]');
    assert.deepEqual((await spacingState('item_padding')).value, ['', '', '', '']);
    assert.equal((await spacingState('item_padding')).mode, 'pairs', 'Reset should preserve the chosen link mode for this group');
    assert.deepEqual(currentRows(), original);
    return { checked, livePreview: [16, 24, 16, 24], savePayload: payload.item_padding, selectedImage, menuImage };
}


async function verifySpinner() {
    await setupMenu();
    await send('browsingContext.activate', { context: editor });
    report.activation = nativeInput('Activate');
    const summary = '#menuBootstrapSpacing > summary';
    await editorClick(summary);
    await chooseSpacingMode('panel_padding', 'pairs');
    await setValue(spacingBox('panel_padding') + ' [data-menu-spacing-unit]', 'px');
    await setSpacingSide('panel_padding', 'right', 13);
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

    await inEditor(() => {
        const frame = document.querySelector('#headerPreviewPage');
        const inner = frame.contentWindow;
        const trace = window.phoenixFocusTrace = [];
        const name = element => element?.id || element?.tagName || null;
        const note = (action, target, callSite = '') => trace.push({
            action, target, editorActive: name(document.activeElement), frameActive: name(inner.document.activeElement), callSite,
        });
        for (const [view, surface] of [[window, 'editor'], [inner, 'preview']]) {
            const proto = view.HTMLElement.prototype;
            const focus = proto.focus;
            proto.focus = function (...args) {
                note(surface + '.focus before', name(this), new Error().stack.split('\n').slice(1, 5).join('\n'));
                const result = Reflect.apply(focus, this, args);
                note(surface + '.focus after', name(this));
                return result;
            };
            for (const event of ['focusin', 'focusout']) {
                view.document.addEventListener(event, ({ target }) => note(surface + '.' + event, name(target)), true);
            }
        }
        const menu = window.headerNavigationMenuEditor;
        for (const operation of ['capturePreview', 'refreshPreview']) {
            const originalMethod = menu[operation];
            menu[operation] = function (...args) {
                note(operation + ' before', '');
                const result = Reflect.apply(originalMethod, this, args);
                note(operation + ' after', '');
                return result;
            };
        }
    });

    const previewHas = value => inEditor((code, next) => {
        const frame = document.querySelector('#headerPreviewPage');
        const menu = frame.contentDocument?.querySelector('[data-frontend-menu-parent="' + code + '"] .ph-fe-bootstrap-dropdown');
        return frame.dataset.previewState === 'ready'
            && Object.entries({ top: next, right: '13', bottom: next, left: '13' }).every(([side, value]) =>
                menu?.style.getPropertyValue('--ph-fe-bootstrap-panel-padding-' + side).trim() === value + 'px');
    }, original.parent, value);
    report.nativeKeys.push(pressNative(38));
    await until(() => previewHas('9'), 'Live Preview failed to show 9px after Arrow Up');
    const afterUp = await spinnerState();
    report.nativeKeys.push(pressNative(40));
    const afterDown = await spinnerState();
    report.regression = {
        afterUp: { active: afterUp.active, value: afterUp.value, focus: afterUp.focus },
        afterDown: { active: afterDown.active, value: afterDown.value, focus: afterDown.focus },
        focusTrace: await inEditor(() => window.phoenixFocusTrace.slice(-60)),
        keys: await inEditor(() => window.phoenixKeys),
    };
    assert.equal(afterUp.value, '9', 'Arrow Up must increment the focused input');
    assert.equal(afterUp.active, field.slice(1), 'Arrow Up changed the value, but Live Preview moved focus away from the spacing input');
    assert.equal(afterUp.focus, true);
    assert.equal(afterDown.value, '8', 'Arrow Down must decrement the same input without refocusing');
    await until(() => previewHas('8'), 'Live Preview failed to show 8px after Arrow Down');
    const settled = await spinnerState();
    assert.equal(settled.active, field.slice(1), 'Live Preview moved focus after Arrow Down');
    assert.equal(settled.focus, true);
    assert.equal(settled.focusVisible, true);
    assert.equal(settled.hover, false);
    const downImage = await screenshot(editor, 'spacing-after-arrow-down.png', settled.rect);
    const events = await inEditor(() => window.phoenixKeys);
    // A Tab consumed by Firefox chrome is not dispatched to the editor document.
    assert.deepEqual(events.slice(-3).map(event => event.key), ['Tab', 'ArrowUp', 'ArrowDown']);
    const trace = await inEditor(() => window.phoenixFocusTrace.slice(-60));
    report.regression.focusTrace = trace;
    assert.ok(!trace.some(event => event.action === 'editor.focusout' && event.target === field.slice(1)),
        'A preview update blurred the spacing input');
    assert.ok(events.every(event => event.trusted));
    assert.ok(events.slice(-2).every(event => event.target === field.slice(1)));
    const inputEvents = await inEditor(() => window.phoenixInputs);
    assert.deepEqual(inputEvents, [{ value: '9', trusted: true }, { value: '8', trusted: true }]);
    assert.deepEqual(currentRows(), original, 'The verification must stay in the draft');
    assert.deepEqual((await spacingState('panel_padding')).value, ['8', '13', '8', '13']);
    return { tabSequence, events, inputEvents, idle, focused, settled, preservedHorizontalPair: 13, values: [focused.value, afterUp.value, settled.value], idleImage, focusImage, downImage };
}

async function verifyButtonPlacement() {
    await setupMenu();
    await editorClick('label:has([data-menu-field="bootstrap_model"][value="divided"])');
    await editorClick('#menuBootstrapSpacing > summary');
    const positions = [];
    const geometry = selector => inEditor(query => {
        const group = document.querySelector(query);
        const pane = group.closest('.inspector-content');
        const read = element => element.getBoundingClientRect().toJSON();
        const menu = group.querySelector('[data-menu-spacing-link-menu]');
        const popup = read(menu);
        return {
            pane: read(pane), group: read(group), link: read(group.querySelector('[data-menu-spacing-link]')), popup,
            scrollTop: pane.scrollTop, scrollHeight: pane.scrollHeight,
            receivesClicks: !menu.hidden && menu.contains(document.elementFromPoint(
                popup.x + popup.width / 2, popup.y + popup.height / 2)),
        };
    }, selector);
    const gapFromLink = (state, direction) => direction === 'above'
        ? state.link.top - state.popup.bottom
        : state.popup.top - state.link.bottom;
    for (const key of spacingKeys) {
        const box = spacingBox(key);
        const selector = box + ' [data-menu-spacing-link]';
        for (const [direction, ratio] of [['above', 0.68], ['below', 0.12]]) {
            const extraScrollRoom = await inEditor(async (query, percent) => {
                const link = document.querySelector(query);
                const pane = link.closest('.inspector-content');
                const target = pane.scrollTop + link.getBoundingClientRect().top
                    - pane.getBoundingClientRect().top - pane.clientHeight * percent;
                // The last group needs extra scroll room when testing a trigger near the top.
                if (target > pane.scrollHeight - pane.clientHeight) {
                    const room = document.createElement('div');
                    room.dataset.qaScrollRoom = '';
                    room.style.height = pane.clientHeight + 'px';
                    room.setAttribute('aria-hidden', 'true');
                    pane.append(room);
                }
                pane.scrollTop = target;
                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                link.focus({ preventScroll: true });
                return Boolean(pane.querySelector('[data-qa-scroll-room]'));
            }, selector, ratio);
            const before = await geometry(box);
            await editorClick(selector);
            const after = await geometry(box);
            const gap = gapFromLink(after, direction);
            const outcome = {
                group: key, direction, gapPx: gap, extraScrollRoom, button: [after.link.top, after.link.bottom],
                menu: [after.popup.top, after.popup.bottom], inspector: [after.pane.top, after.pane.bottom],
                groupHeightBefore: before.group.height, groupHeightAfter: after.group.height,
            };
            if (key === 'panel_padding') {
                const x = Math.max(Math.floor(after.pane.left), 0);
                const y = Math.max(Math.floor(Math.min(after.popup.top, after.link.top) - 12), 0);
                const bottom = Math.ceil(Math.max(after.popup.bottom, after.link.bottom) + 12);
                outcome.screenshot = await screenshot(editor, 'popover-' + direction + '-button.png', {
                    x, y, width: Math.ceil(after.pane.right) - x, height: bottom - y,
                });
            }
            assert.ok(Math.abs(gap - 8) < 0.6, key + ' ' + direction + ' popover gap to the link button was ' + gap.toFixed(2) + 'px');
            assert.deepEqual(after.group, before.group, key + ' group moved');
            assert.deepEqual(after.link, before.link, key + ' trigger moved');
            assert.equal(after.scrollHeight, before.scrollHeight);
            assert.equal(after.scrollTop, before.scrollTop);
            assert.ok(after.popup.height > 0 && after.receivesClicks, key + ' options must remain interactive');
            assert.ok(after.popup.top >= after.pane.top - 1 && after.popup.bottom <= after.pane.bottom + 1,
                key + ' popup must fit inside the inspector');
            assert.ok(Math.abs(after.popup.right - after.link.right) < 0.6, key + ' popup must align with the trigger');
            const roomAbove = after.link.top - after.pane.top - 8;
            assert.ok(direction === 'above' ? roomAbove + 0.6 >= after.popup.height : roomAbove < after.popup.height,
                key + ' must prefer a full fit above');
            if (key === 'panel_padding' && direction === 'above') {
                await inEditor(async query => {
                    document.querySelector(query).closest('.inspector-content').scrollTop += 20;
                    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                }, box);
                const scrolled = await geometry(box);
                assert.ok(Math.abs(scrolled.link.top - after.link.top) > 10);
                outcome.gapAfterScrollPx = gapFromLink(scrolled, direction);
                assert.ok(Math.abs(outcome.gapAfterScrollPx - 8) < 0.6, 'Open popup must follow the trigger on scroll');
            }
            await send('input.performActions', { context: editor, actions: [{ type: 'key', id: 'anchor-qa', actions: [
                { type: 'keyDown', value: '\uE00C' }, { type: 'keyUp', value: '\uE00C' },
            ] }] });
            assert.equal(await inEditor(query => document.activeElement === document.querySelector(query), selector), true);
            assert.equal((await spacingState(key)).open, false);
            positions.push(outcome);
        }
    }
    return positions;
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
    const assetFile = 'awesome-admin-header-navigation-menu.js';
    const servedAsset = await inEditor(async name => {
        const path = Array.from(document.scripts).find(script => new URL(script.src || location.href).pathname.endsWith('/' + name))?.src;
        if (!path) throw new Error('Header Navigation Menu asset missing in the editor');
        const response = await fetch(path, { cache: 'no-store' });
        if (!response.ok) throw new Error('Menu asset response was ' + response.status);
        return response.text();
    }, assetFile);
    const diskAsset = (await readFile(join(folder, '..', '..', 'public', 'assets', 'js', assetFile), 'utf8')).replace(/^\uFEFF/, '');
    assert.equal(fingerprint(servedAsset), fingerprint(diskAsset), 'Laragon served different JS than the active source file');
    report.assetSha256 = createHash('sha256').update(servedAsset).digest('hex');
    await check('Popover stays eight pixels from all five link buttons in both directions', verifyButtonPlacement);
    if (phase === 'before') {
        assert.equal(report.checks[0].passed, false, 'The layout test unexpectedly passed before the fix');
        assert.match(report.checks[0].error, /popover gap to the link button/);
    } else {
        await navigate(editor, editorPath);
        await check('All five link modes on all five Dropdown Spacing groups', verifyLinkModes);
        if (report.checks.at(-1).passed) {
            await navigate(editor, editorPath);
            await check('Native Firefox spinner retains focus and both pairs through Live Preview', verifySpinner);
        }
    }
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
        assert.equal(dirname(exactProfile), output);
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
    await writeFile(join(output, 'firefox-results.json'), JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    console.log(JSON.stringify({ browser: report.browser, checks: report.checks.map(({ name, passed }) => ({ name, passed })),
        requestStatuses: report.requestStatuses, restoration: report.restoration, failure: report.failure, cleanup: report.cleanup }));
    if (report.failure || report.checks.length !== (phase === 'before' ? 1 : 3) || report.checks.some(item => !item.passed)) process.exitCode = 1;
}








