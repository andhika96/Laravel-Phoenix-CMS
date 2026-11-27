import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const qaFolder = fileURLToPath(new URL('.', import.meta.url));
const artifactBackups = await realpath(fileURLToPath(new URL('../../backups/', import.meta.url)));
const site = 'https://laravel-13-phoenix.aruna';
const editorPath = '/awesome_admin/header-navigation';
const editorUrl = site + editorPath;
const liveSave = process.env.PHOENIX_ALLOW_REAL_SAVE === '1';
const result = { browser: null, liveSave, checks: [], errors: [], saves: [], restoration: null };
const { PHOENIX_AUDIT_EMAIL, PHOENIX_AUDIT_PASSWORD, ...browserEnvironment } = process.env;
const helper = join(qaFolder, 'stored-settings.php');
const database = (...args) => execFileSync('php', [helper, ...args], { encoding: 'utf8' }).trim();
const readRows = () => JSON.parse(database('inspect'));
const original = readRows();
let backupPath;
let journalPath;
const journal = [];

if (liveSave) {
    const folder = await mkdtemp(join(artifactBackups, 'header-navigation-menu-live-'));
    backupPath = join(folder, 'original-settings.json');
    journalPath = join(folder, 'issued-saves.json');
    await writeFile(backupPath, JSON.stringify(original, null, 2) + '\n', { flag: 'wx' });
    await writeFile(journalPath, '[]\n', { flag: 'wx' });
    result.backup = folder;
}

const profile = await mkdtemp(join(artifactBackups, 'firefox-profile-menu-live-'));
const executable = process.env.PHOENIX_PREVIEW_FIREFOX ?? 'C:/Program Files/Mozilla Firefox/firefox.exe';
const headed = process.env.PHOENIX_AUDIT_FIREFOX_HEADED === '1';
const browser = spawn(executable, [...(headed ? [] : ['-headless']), '-no-remote', '-profile', profile, '--remote-debugging-port', '0', '-url', 'about:blank'], {
    env: { ...browserEnvironment, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' },
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
});
const browserExit = once(browser, 'exit').catch(() => []);
const pending = new Map();
let socket;
let commandId = 0;
let editor;
let frontend;

function debugPort() {
    return new Promise((resolve, reject) => {
        let log = '';
        const timer = setTimeout(() => reject(new Error('Firefox BiDi endpoint did not start')), 18000);
        const inspect = chunk => {
            log += String(chunk);
            const match = log.match(/WebDriver BiDi listening on ws:\/\/127\.0\.0\.1:(\d+)/);
            if (match) {
                clearTimeout(timer);
                resolve(match[1]);
            }
        };
        browser.stdout.on('data', inspect);
        browser.stderr.on('data', inspect);
        browser.once('error', error => {
            clearTimeout(timer);
            reject(error);
        });
    });
}

function send(method, params = {}) {
    return new Promise((resolve, reject) => {
        const id = ++commandId;
        const timer = setTimeout(() => {
            pending.delete(id);
            reject(new Error(method + ' timed out'));
        }, 20000);
        pending.set(id, { resolve, reject, method, timer });
        socket.send(JSON.stringify({ id, method, params }));
    });
}

async function call(context, fn, ...args) {
    const operation = fn === editorControl || fn === browserMeasurement ? fn.name + '(' + args[0] + ')' : fn.name || 'anonymous';
    const response = await send('script.callFunction', {
        functionDeclaration: '(async (...args) => JSON.stringify((await (' + fn.toString() + ')(...args)) ?? null))',
        target: { context },
        arguments: args.map(value => ({
            type: value === null ? 'null' : typeof value,
            ...(value === null ? {} : { value }),
        })),
        awaitPromise: true,
    }).catch(error => { throw new Error(operation + ' — ' + error.message); });
    if (response.type !== 'success') throw new Error(response.exceptionDetails.text);
    return JSON.parse(response.result.value);
}

async function until(get, label, count = 100) {
    for (let attempt = 0; attempt < count; attempt++) {
        const value = await get();
        if (value) return value;
        await wait(100);
    }
    throw new Error(label);
}

async function check(label, test) {
    try {
        result.checks.push({ label, passed: true, detail: await test() });
    } catch (error) {
        result.checks.push({ label, passed: false, error: error.message });
        // The write scenarios depend on a verified editor and expected local fixture.
        throw new Error(label + ': ' + error.message);
    }
}

const navigate = (context, path) => send('browsingContext.navigate', { context, url: new URL(path, site).href, wait: 'complete' });
const viewport = (context, width, height) => send('browsingContext.setViewport', { context, viewport: { width, height }, devicePixelRatio: 1 });
const activate = context => send('browsingContext.activate', { context });

function editorControl(action, name, value) {
    const resolve = selector => document.querySelector(selector);
    const field = key => resolve('[data-menu-field="' + key + '"]');
    const unit = key => resolve('select[data-menu-unit="' + key + '"]');
    const set = (input, next) => {
        if (!input || input.disabled) throw new Error('No writable control for ' + name);
        if (input.type === 'checkbox') {
            if (input.checked !== (next === 'true')) input.click();
            return;
        }
        input.value = next;
        if (input.value !== next) throw new Error('Unsupported value for ' + name);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const click = input => {
        if (!input || input.disabled || !input.getClientRects().length) throw new Error('No clickable control for ' + name);
        input.click();
    };
    const visible = input => !!input?.getClientRects().length;
    if (action === 'click') return click(resolve(name));
    if (action === 'toggle') return click(resolve('#menuPreviewToggle'));
    if (action === 'set') return set(field(name), value);
    if (action === 'setUnit') return set(unit(name), value);
    if (action === 'pointerMode') return set(resolve('[data-menu-pointer-mode="' + name + '"]'), value);
    if (action === 'unit') return unit(name)?.value ?? null;
    if (action === 'options') return [...(unit(name)?.options ?? [])].map(option => option.value);
    if (action === 'value') return field(name)?.value ?? null;
    if (action === 'visible') return visible(field(name));
    if (action === 'id') return set(document.getElementById(name), value);
    if (action === 'tab') return click(resolve('[data-inspector-tab="' + name + '"]'));
    if (action === 'device') return click(resolve('[data-preview-device="' + name + '"]'));
    if (action === 'select') {
        const parent = resolve('#menuParent');
        const choice = [...(parent?.options ?? [])].find(option => option.textContent.trim() === name || option.value === name);
        if (!choice) throw new Error('Parent option not found');
        return set(parent, choice.value);
    }
    if (action === 'parent') return resolve('#menuParent')?.value ?? null;
    if (action === 'radio') {
        const radio = resolve('[name="menu-dropdown-type"][value="' + name + '"]')
            ?? resolve('[data-menu-field="dropdown_type"][value="' + name + '"]');
        return click(radio?.labels?.[0] ?? radio);
    }
    if (action === 'type') {
        return resolve('[name="menu-dropdown-type"]:checked, [data-menu-field="dropdown_type"]:checked')?.value ?? null;
    }
    if (action === 'layout') {
        const layout = resolve('[data-menu-field="mega_layout"][value="' + name + '"]');
        return click(layout?.labels?.[0] ?? layout);
    }
    if (action === 'dropdownModel') return click(resolve('[name="menu-bootstrap-model"][value="' + name + '"]')?.labels?.[0]);
    if (action === 'model') return resolve('[name="menu-bootstrap-model"]:checked')?.value ?? null;
    if (action === 'modelVisible') return visible(resolve('#menuBootstrapModel'));
    const spacing = key => resolve('[data-menu-spacing="' + key + '"]');
    if (action === 'spacingOpen') {
        const details = resolve('#menuBootstrapSpacing');
        if (!details) throw new Error('Bootstrap spacing controls missing');
        if (!details.open) click(details.querySelector('summary'));
        return details.open;
    }
    if (action === 'spacingSet' || action === 'spacingValue') {
        const [key, side] = name.split(':');
        const input = spacing(key)?.querySelector('[data-menu-spacing-side="' + side + '"]');
        return action === 'spacingSet' ? set(input, value) : input?.value ?? null;
    }
    if (action === 'spacingUnit') return set(spacing(name)?.querySelector('[data-menu-spacing-unit]'), value);
    if (action === 'spacingUnitValue') return spacing(name)?.querySelector('[data-menu-spacing-unit]')?.value ?? null;
    if (action === 'spacingLink') return click(spacing(name)?.querySelector('[data-menu-spacing-link]'));
    if (action === 'spacingLinkValue') return spacing(name)?.querySelector('[data-menu-spacing-link]')?.getAttribute('aria-pressed') ?? null;
    if (action === 'spacingReset') {
        const group = spacing(name);
        const button = group?.querySelector('[data-menu-spacing-reset]');
        if (button?.disabled && [...group.querySelectorAll('[data-menu-spacing-side]')].every(input => input.value === '')) return;
        return click(button);
    }
    if (action === 'parents') return [...(resolve('#menuParent')?.options ?? [])].map(option => option.value);
    if (action === 'scroll') return click(resolve('[data-control="headerBehavior"] [data-value="' + name + '"]'));
    if (action === 'configReady') return !!resolve('#headerNavigationEditor') && resolve('#headerPreviewPage')?.dataset.previewState === 'ready';
    if (action === 'status') return resolve('#headerNavigationSaveStatus')?.textContent.trim() ?? '';
    if (action === 'cancel') return click(resolve('[data-header-editor-exit]'));
    if (action === 'discard') return click(resolve('#headerEditorDiscard'));
    if (action === 'save') return click(resolve('#saveHeaderNavigation'));
    return null;
}
const edit = (action, name = '', value = '') => call(editor, editorControl, action, name, String(value));

async function openIconLibrary() {
    await edit('click', '#menuOpenIconLibrary');
    await until(() => call(editor, () => document.querySelector('#menuIconLibrary')?.open), 'Icon library did not open');
    await until(() => call(editor, () => !!document.querySelector('#menuIconLibraryGrid [data-icon-id]')), 'Icon library did not load');
}

async function chooseChevronDown() {
    await openIconLibrary();
    await edit('click', '#menuIconLibraryGroups [data-icon-group="solid"]');
    await edit('id', 'menuIconLibrarySearch', 'chevron-down');
    await until(() => call(editor, () => !!document.querySelector('#menuIconLibraryGrid [data-icon-id="solid:chevron-down"]')), 'Chevron down was not found');
    await edit('click', '#menuIconLibraryGrid [data-icon-id="solid:chevron-down"]');
    await edit('click', '#menuIconLibraryInsert');
}

async function clickColorPicker(selector, color = '') {
    const point = await call(editor, (selector, color) => {
        const target = [...document.querySelectorAll(selector)].find(node => !color || node.textContent.trim() === color);
        if (!target?.getClientRects().length) throw new Error('Color picker control is unavailable: ' + selector);
        target.scrollIntoView({ block: 'nearest' });
        const rect = target.getBoundingClientRect();
        const x = Math.round(rect.left + (target.matches('input') ? 16 : rect.width / 2));
        const y = Math.round(rect.top + rect.height / 2);
        if (!target.contains(document.elementFromPoint(x, y))) throw new Error('Color picker control is covered: ' + selector);
        return { x, y };
    }, selector, color);
    await send('input.performActions', { context: editor, actions: [{
        id: 'pointer-color-picker', type: 'pointer', parameters: { pointerType: 'mouse' }, actions: [
            { type: 'pointerMove', ...point }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 },
        ],
    }] });
}

async function login() {
    await navigate(editor, editorUrl);
    if (await call(editor, () => location.pathname) !== '/auth/login') return;
    assert.ok(PHOENIX_AUDIT_EMAIL && PHOENIX_AUDIT_PASSWORD, 'Set external PHOENIX_AUDIT_EMAIL and PHOENIX_AUDIT_PASSWORD for this isolated browser');
    await call(editor, (email, password) => {
        const form = document.querySelector('form[action$="/auth/login"]');
        if (!form?.elements.email || !form.elements.password) throw new Error('Login inputs not present');
        for (const [input, value] of [[form.elements.email, email], [form.elements.password, password]]) {
            input.value = value;
            input.dispatchEvent(new Event('input', { bubbles: true }));
        }
        const submit = form.querySelector('[type="submit"]');
        if (!submit) throw new Error('Login submit unavailable');
        setTimeout(() => submit.click(), 25);
    }, PHOENIX_AUDIT_EMAIL, PHOENIX_AUDIT_PASSWORD);
    await until(async () => await call(editor, () => location.pathname) !== '/auth/login', 'Isolated Firefox login did not complete');
    await navigate(editor, editorUrl);
}

async function setupMenu() {
    await until(() => edit('configReady'), 'Header live preview did not load');
    await edit('tab', 'menu');
    await until(() => edit('parent'), 'No frontend parent options available');
    await edit('select', original.parent);
    assert.equal(await edit('parent'), original.parent);
}

async function interceptSave() {
    await call(editor, path => {
        const originalFetch = window.fetch;
        window.phoenixQaCapture = null;
        window.fetch = function (resource, options) {
            const requestPath = new URL(typeof resource === 'string' ? resource : resource.url, location.href).pathname;
            if (requestPath !== path || (options?.method ?? '').toUpperCase() !== 'POST') return originalFetch.call(window, resource, options);
            window.fetch = originalFetch;
            let payload;
            if (typeof options.body === 'string') {
                payload = JSON.parse(options.body);
            } else if (options.body instanceof FormData) {
                if ([...options.body.values()].some(value => typeof value !== 'string')) throw new Error('File writes are outside this QA run');
                payload = JSON.parse(options.body.get('payload'));
            } else {
                throw new Error('Unknown Save request body');
            }
            return new Promise((resolve, reject) => {
                window.phoenixQaCapture = { payload, resume: () => {
                    originalFetch.call(window, resource, options).then(resolve, reject);
                } };
            });
        };
    }, editorPath);
}

async function saveExpected() {
    assert.equal(liveSave, true, 'Live Save not authorized');
    await interceptSave();
    await edit('save');
    const payload = await until(() => call(editor, () => {
        const status = document.querySelector('#headerNavigationSaveStatus');
        if (status?.classList.contains('is-failed')) throw new Error(status.textContent.trim());
        return window.phoenixQaCapture?.payload ?? null;
    }), 'Save request did not reach intercepted POST');
    assert.equal(payload.is_active, true);
    assert.ok(payload.config_json && Array.isArray(payload.dropdown_changes));
    assert.deepEqual(payload.dropdown_changes.map(change => change.parent_code), [original.parent], 'Only About Us dropdown may be changed');
    journal.push(payload);
    await writeFile(journalPath, JSON.stringify(journal, null, 2) + '\n');
    await call(editor, () => window.phoenixQaCapture.resume());
    await until(() => call(editor, () => {
        const status = document.querySelector('#headerNavigationSaveStatus');
        if (status?.classList.contains('is-failed')) throw new Error(status.textContent.trim());
        return status?.classList.contains('is-success');
    }), 'Save did not succeed in CMS');
    const change = payload.dropdown_changes[0];
    result.saves.push({ type: change.dropdown_type, layout: change.mega_layout, units: change.config_json.units ?? {}, version: change.version ?? null });
    return readRows();
}

async function browserMeasurement(surface, parentCode, open, scroll) {
    const doc = surface === 'frame' ? document.querySelector('#headerPreviewPage')?.contentDocument : document;
    if (!doc) return null;
    const view = doc.defaultView;
    // Background Firefox tabs do not reliably receive animation frames.
    const rendered = () => new Promise(resolve => {
        const timeout = view.setTimeout(resolve, 250);
        view.requestAnimationFrame(() => view.requestAnimationFrame(() => {
            view.clearTimeout(timeout);
            resolve();
        }));
    });
    const header = doc.querySelector('.ph-fe-header-configured');
    const target = [...doc.querySelectorAll('[data-frontend-menu-parent]')].find(node => node.dataset.frontendMenuParent === parentCode);
    if (!header || !target) return null;
    if (scroll >= 0) {
        if (scroll && doc.scrollingElement.scrollHeight - view.innerHeight < scroll) {
            let extra = doc.querySelector('[data-phoenix-qa-scroll]');
            if (!extra) {
                extra = doc.createElement('div');
                extra.dataset.phoenixQaScroll = '';
                extra.style.height = '520px';
                doc.body.append(extra);
            }
        }
        view.scrollTo({ top: scroll, behavior: 'instant' });
        await rendered();
    }
    const link = target.querySelector('.ph-fe-link');
    let menu = target.querySelector('.ph-fe-dropdown-menu');
    if (open && menu) {
        if (view.innerWidth < 992 && !doc.querySelector('.ph-fe-navbar-collapse')?.classList.contains('show')) {
            doc.querySelector('.navbar-toggler')?.click();
            for (let retry = 0; retry < 15 && !doc.querySelector('.ph-fe-navbar-collapse')?.classList.contains('show'); retry++) {
                await new Promise(resolve => view.setTimeout(resolve, 25));
            }
        }
        if (!menu.classList.contains('show')) link?.click();
        menu = target.querySelector('.ph-fe-dropdown-menu.show');
    }
    if (open && !menu) return null;
    if (open) await rendered();
    const rect = node => {
        const box = node?.getBoundingClientRect();
        return box ? { top: box.top, right: box.right, bottom: box.bottom, left: box.left, width: box.width, height: box.height } : null;
    };
    const css = view.getComputedStyle(header);
    const naturalLink = [...header.querySelectorAll('.ph-fe-link')].find(node => node.getAttribute('aria-current') !== 'page'
        && !node.classList.contains('show') && !node.classList.contains('active'));
    const style = menu ? view.getComputedStyle(menu) : null;
    const firstBootstrapRow = menu?.querySelector('.ph-fe-bootstrap-item');
    const rowStyle = firstBootstrapRow ? view.getComputedStyle(firstBootstrapRow) : null;
    const firstBootstrapItem = firstBootstrapRow?.closest('li');
    const secondBootstrapItem = menu?.querySelector(':scope > li + li');
    const sides = (computed, property) => computed && Object.fromEntries(['top', 'right', 'bottom', 'left']
        .map(side => [side, Number.parseFloat(computed.getPropertyValue(property + '-' + side))]));
    const pointerFill = menu?.classList.contains('ph-fe-dropdown-has-arrow') ? view.getComputedStyle(menu, '::before') : null;
    const pointerOutline = pointerFill ? view.getComputedStyle(menu, '::after') : null;
    const box = rect(menu);
    const headerBox = rect(header);
    const linkBox = rect(link);
    let pointerRise = 0;
    if (pointerFill) {
        const [originX, originY] = pointerFill.transformOrigin.split(' ').map(Number.parseFloat);
        const tip = new view.DOMPoint(-originX, -originY).matrixTransform(new view.DOMMatrixReadOnly(pointerFill.transform));
        pointerRise = Math.max(0, -(menu.clientTop + Number.parseFloat(pointerFill.top) + originY + tip.y));
    }
    return {
        viewport: [view.innerWidth, view.innerHeight],
        scrollY: view.scrollY,
        headerClass: header.className,
        header: headerBox,
        position: css.position,
        textColor: naturalLink ? view.getComputedStyle(naturalLink).color : null,
        linkColor: css.getPropertyValue('--ph-fe-header-link').trim(),
        trigger: linkBox,
        type: menu?.classList.contains('ph-fe-mega-menu') ? 'mega' : menu?.classList.contains('ph-fe-bootstrap-dropdown') ? 'bootstrap' : 'none',
        open: !!menu?.classList.contains('show') && box.width > 0 && box.height > 0,
        menu: box,
        menuClasses: menu?.className ?? null,
        model: menu?.dataset.dropdownModel ?? null,
        geometry: rowStyle && {
            panelRadius: style.borderTopLeftRadius,
            panelInset: style.paddingInlineStart,
            rowRadius: rowStyle.borderTopLeftRadius,
            rowMinHeight: Number.parseFloat(rowStyle.minHeight),
            rowHeight: rect(firstBootstrapRow).height,
            divider: menu.children[1] ? (menu.dataset.dropdownModel === 'divided'
                ? view.getComputedStyle(menu.children[1], '::before').borderBlockStartWidth
                : view.getComputedStyle(menu.children[1]).borderBlockStartWidth) : null,
        },
        spacing: rowStyle && {
            panel_padding: sides(style, 'padding'),
            panel_margin: sides(style, 'margin'),
            item_padding: sides(rowStyle, 'padding'),
            item_margin: sides(view.getComputedStyle(firstBootstrapItem), 'margin'),
            divider_margin: secondBootstrapItem ? sides(view.getComputedStyle(secondBootstrapItem, '::before'), 'margin') : null,
            dividerContent: secondBootstrapItem ? view.getComputedStyle(secondBootstrapItem, '::before').content : null,
            dividerBorder: secondBootstrapItem ? view.getComputedStyle(secondBootstrapItem, '::before').borderTopWidth : null,
            rootFontSize: Number.parseFloat(view.getComputedStyle(doc.documentElement).fontSize),
            panelMarginTop: Number.parseFloat(style.getPropertyValue('--ph-fe-bootstrap-panel-margin-top')) || 0,
        },
        margin: style?.marginTop ?? null,
        configuredGap: style ? Number.parseFloat(style.getPropertyValue('--ph-fe-dropdown-margin')) : null,
        gap: box ? box.top - linkBox.bottom : null,
        visibleGap: box ? box.top - pointerRise - linkBox.bottom : null,
        clearance: box ? box.top - pointerRise - headerBox.bottom : null,
        arrow: style ? style.getPropertyValue('--ph-fe-dropdown-arrow-size').trim() : null,
        pointer: pointerFill && {
            fill: pointerFill.backgroundColor,
            outline: pointerOutline.backgroundColor,
            thickness: style.getPropertyValue('--ph-fe-dropdown-arrow-border-width').trim(),
            path: pointerOutline.clipPath,
        },
        panelFill: style?.backgroundColor ?? null,
        panelOutline: style?.borderTopColor ?? null,
        customIcon: !!link.querySelector('.ph-fe-toggle-icon :is(i.fas.fa-chevron-down, svg[data-prefix="fas"][data-icon="chevron-down"])'),
        items: [...(menu?.querySelectorAll('.ph-fe-bootstrap-item, .ph-fe-mega-item') ?? [])].map(item => item.querySelector('.ph-fe-submenu-title')?.textContent.trim()
            ?? [...item.querySelectorAll('span')].at(-1)?.textContent.trim() ?? item.textContent.trim()),
        featured: menu?.querySelector('.ph-fe-featured-menu-item .ph-fe-submenu-title')?.textContent.trim() ?? null,
    };
}

function measure(context, surface, open = false, scroll = -1) {
    return call(context, browserMeasurement, surface, original.parent, open, scroll);
}

function nearly(actual, expected, label, tolerance = 2) {
    assert.ok(Math.abs(Number.parseFloat(actual) - Number.parseFloat(expected)) <= tolerance, label + ' expected ' + expected + ', received ' + actual);
}

async function openMeasurement(context, surface) {
    return until(async () => {
        const state = await measure(context, surface, true);
        return state?.open && state;
    }, 'Could not open real dropdown in ' + surface);
}

async function samplePointerJoin(context, surface, screenshotName = '') {
    const clip = await call(context, (surface, code) => {
        const frame = surface === 'frame' ? document.querySelector('#headerPreviewPage') : null;
        const doc = frame ? frame.contentDocument : document;
        const item = [...doc.querySelectorAll('[data-frontend-menu-parent]')].find(node => node.dataset.frontendMenuParent === code);
        const menu = item.querySelector('.ph-fe-dropdown-menu.show');
        const box = menu.getBoundingClientRect();
        const canvas = frame?.getBoundingClientRect();
        const scaleX = canvas ? canvas.width / frame.offsetWidth : 1;
        const scaleY = canvas ? canvas.height / frame.offsetHeight : 1;
        const pointerLeft = Number.parseFloat(doc.defaultView.getComputedStyle(menu, '::before').left);
        const x = (canvas?.left ?? 0) + (box.left + menu.clientLeft + pointerLeft) * scaleX;
        const y = (canvas?.top ?? 0) + box.top * scaleY;
        return { type: 'box', x: Math.floor(x) - 26, y: Math.floor(y) - 12, width: 52, height: 22 };
    }, surface, original.parent);
    const capture = await send('browsingContext.captureScreenshot', { context, origin: 'viewport', clip });
    if (screenshotName) await writeFile(join(qaFolder, screenshotName), Buffer.from(capture.data, 'base64'), { flag: 'wx' });
    // Read the rendered pixels through Firefox to catch seams that computed styles miss.
    return call(context, async data => {
        const screenshot = new Image();
        screenshot.src = 'data:image/png;base64,' + data;
        await screenshot.decode();
        const canvas = document.createElement('canvas');
        canvas.width = screenshot.width;
        canvas.height = screenshot.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(screenshot, 0, 0);
        // Start inside the join and skip the outline immediately above it.
        const center = ctx.getImageData(26, 13, 1, 5).data;
        const colors = new Set();
        for (let i = 0; i < center.length; i += 4) colors.add([...center.slice(i, i + 3)].join(', '));
        return [...colors];
    }, capture.data);
}

function assertSeamlessJoin(colors, panelFill, label) {
    assert.deepEqual(colors, [panelFill.slice(4, -1)], label + ' has a visible line at the center of the pointer base');
}

async function comparePages(preview) {
    const comparison = {};
    await activate(frontend);
    try {
        for (const page of ['/home', '/article']) {
            await viewport(frontend, ...preview.viewport);
            await navigate(frontend, page);
            const actual = await openMeasurement(frontend, page);
            assert.equal(actual.type, preview.type, page);
            assert.equal(actual.model, preview.model, page + ' dropdown model');
            assert.deepEqual(actual.geometry, preview.geometry, page + ' dropdown geometry');
            assert.deepEqual(actual.spacing, preview.spacing, page + ' dropdown spacing');
            assert.equal(actual.panelFill, preview.panelFill, page + ' dropdown background');
            assert.equal(actual.textColor, preview.textColor, page + ' link text color');
            assert.deepEqual(actual.items, preview.items, page + ' items');
            assert.equal(actual.featured, preview.featured, page + ' featured');
            assert.equal(actual.customIcon, preview.customIcon, page + ' custom dropdown icon');
            assert.deepEqual(actual.pointer, preview.pointer, page + ' pointer fill and outline');
            nearly(actual.menu.width, preview.menu.width, page + ' width');
            nearly(actual.gap, preview.gap, page + ' distance to trigger', 3);
            assert.equal(actual.configuredGap, preview.configuredGap, page + ' stored gap');
            nearly(actual.visibleGap, preview.visibleGap, page + ' gap to the visible edge', 3);
            nearly(actual.arrow, preview.arrow, page + ' arrow size');
            comparison[page] = { width: actual.menu.width, panelGap: actual.gap, visibleGap: actual.visibleGap, type: actual.type,
                model: actual.model, geometry: actual.geometry, panelFill: actual.panelFill, pointer: actual.pointer };
            if (actual.pointer?.fill === actual.panelFill) {
                const screenshot = page === '/home' && preview.viewport[0] > 992
                    ? 'pointer-join-home-' + actual.type + '-' + Date.now() + '.png' : '';
                const joinColors = await samplePointerJoin(frontend, page, screenshot);
                assertSeamlessJoin(joinColors, actual.panelFill, page);
                comparison[page].pointerJoin = joinColors;
                if (screenshot) comparison[page].screenshot = screenshot;
            }
        }
    } finally {
        await activate(editor);
    }
    return comparison;
}

async function resetEditor() {
    await navigate(editor, editorUrl);
    await setupMenu();
}

async function editorScreenshot(prefix) {
    const snapshot = await send('browsingContext.captureScreenshot', { context: editor, origin: 'viewport' });
    const name = prefix + '-' + Date.now() + '.png';
    await writeFile(join(qaFolder, name), Buffer.from(snapshot.data, 'base64'), { flag: 'wx' });
    return name;
}

const spacingGroups = ['panel_padding', 'panel_margin', 'item_padding', 'item_margin', 'divider_margin'];
const spacingSides = ['top', 'right', 'bottom', 'left'];

async function setSpacing(group, values, unit = 'px') {
    await edit('spacingUnit', group, unit);
    const linked = await edit('spacingLinkValue', group);
    assert.ok(['true', 'false'].includes(linked), group + ' link state missing');
    if (linked === 'true' && new Set(spacingSides.map(side => values[side])).size > 1) await edit('spacingLink', group);
    for (const side of spacingSides) await edit('spacingSet', group + ':' + side, values[side]);
}

async function resetSpacing() {
    for (const group of spacingGroups) await edit('spacingReset', group);
}

function assertSpacing(actual, expected, model) {
    for (const group of spacingGroups) {
        if (group === 'divider_margin' && model !== 'divided') continue;
        assert.ok(actual[group], model + ' ' + group + ' measurement missing');
        for (const side of spacingSides) {
            const value = group === 'panel_margin' && side === 'top' ? actual.panelMarginTop : actual[group][side];
            nearly(value, expected[group][side], model + ' ' + group + ' ' + side, 0.1);
        }
    }
}

function readDropdownRow(context, surface, action = '') {
    return call(context, (surface, parentCode, action) => {
        const frame = surface === 'frame' ? document.querySelector('#headerPreviewPage') : null;
        const doc = frame?.contentDocument ?? document;
        const item = [...doc.querySelectorAll('[data-frontend-menu-parent]')].find(node => node.dataset.frontendMenuParent === parentCode);
        const menu = item?.querySelector('.ph-fe-bootstrap-dropdown.show');
        const row = menu?.querySelector('.ph-fe-bootstrap-item');
        if (!row) throw new Error('No open Bootstrap submenu item available');
        const toggle = item.querySelector('.ph-fe-link');
        if (action === 'prepare-focus') {
            toggle.focus({ preventScroll: true });
        }
        if (action === 'mark-current') row.setAttribute('aria-current', 'page');
        if (action === 'clear-current') row.removeAttribute('aria-current');

        const style = doc.defaultView.getComputedStyle(row);
        const icon = row.querySelector('.ph-fe-bootstrap-icon-slot:not(.is-empty)');
        let focusStyle;
        if (action === 'measure-headless-focus') {
            // Firefox can dispatch real keyboard actions while the headless window is inactive.
            const sheet = [...doc.styleSheets].find(sheet => sheet.href?.includes('/frontend-menu-dropdown.css'));
            const rule = [...sheet.cssRules].find(rule =>
                rule.selectorText?.endsWith(' .ph-fe-bootstrap-item:focus')
                && row.matches(rule.selectorText.slice(0, -':focus'.length)));
            if (!rule) throw new Error('No shared dropdown Focus CSS rule found');
            row.setAttribute('data-qa-focus', '');
            focusStyle = doc.createElement('style');
            focusStyle.textContent = rule.cssText.replace(':focus {', '[data-qa-focus] {');
            doc.head.append(focusStyle);
        }
        const colors = { text: style.color, fill: style.backgroundColor, border: style.borderTopColor,
            icon: icon ? doc.defaultView.getComputedStyle(icon).color : null };
        if (focusStyle) {
            focusStyle.remove();
            row.removeAttribute('data-qa-focus');
        }
        const canvas = frame?.getBoundingClientRect();
        const scaleX = canvas ? canvas.width / frame.offsetWidth : 1;
        const scaleY = canvas ? canvas.height / frame.offsetHeight : 1;
        const bounds = row.getBoundingClientRect();
        const toggleBounds = toggle.getBoundingClientRect();
        const panel = menu.getBoundingClientRect();
        return {
            colors,
            hovered: row.matches(':hover'),
            focusVisible: row.matches(':focus-visible'),
            focusState: row.matches(':focus'),
            focused: doc.activeElement === row,
            documentHasFocus: doc.hasFocus(),
            triggerX: Math.round((canvas?.left ?? 0) + (toggleBounds.left + toggleBounds.width / 2) * scaleX),
            triggerY: Math.round((canvas?.top ?? 0) + (toggleBounds.top + toggleBounds.height / 2) * scaleY),
            x: Math.round((canvas?.left ?? 0) + (bounds.left + bounds.width / 2) * scaleX),
            y: Math.round((canvas?.top ?? 0) + (bounds.top + bounds.height / 2) * scaleY),
            clip: { type: 'box',
                x: Math.max(0, Math.floor((canvas?.left ?? 0) + panel.left * scaleX) - 8),
                y: Math.max(0, Math.floor((canvas?.top ?? 0) + panel.top * scaleY) - 12),
                width: Math.ceil(panel.width * scaleX) + 16,
                height: Math.ceil(panel.height * scaleY) + 22 },
        };
    }, surface, original.parent, action);
}

function moveBrowserPointer(context, x, y) {
    return send('input.performActions', { context, actions: [{
        type: 'pointer', id: 'hover-submenu', parameters: { pointerType: 'mouse' },
        actions: [{ type: 'pointerMove', x, y }],
    }] });
}

async function assertDropdownColors(context, surface) {
    await moveBrowserPointer(context, 3, 3);
    await readDropdownRow(context, surface, 'prepare-focus');
    const base = await readDropdownRow(context, surface);
    assert.equal(base.colors.text, 'rgb(22, 63, 82)');
    if (base.colors.icon) assert.equal(base.colors.icon, base.colors.text);
    await moveBrowserPointer(context, base.x, base.y);
    const hover = await until(async () => {
        const row = await readDropdownRow(context, surface);
        return row.hovered && row.colors.fill === 'rgb(226, 237, 251)' && row;
    }, 'Appearance Hover did not reach the submenu');
    assert.equal(hover.colors.text, 'rgb(16, 24, 40)');
    assert.equal(hover.colors.border, 'rgb(143, 173, 217)');
    if (hover.colors.icon) assert.equal(hover.colors.icon, hover.colors.text);
    await send('input.performActions', { context, actions: [{
        type: 'pointer', id: 'hover-submenu', parameters: { pointerType: 'mouse' },
        actions: [{ type: 'pointerMove', x: hover.triggerX, y: hover.triggerY },
            { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }],
    }] });
    await send('input.performActions', { context, actions: [{
        type: 'key', id: 'arrow-to-submenu', actions: [{ type: 'keyDown', value: '\uE015' }, { type: 'keyUp', value: '\uE015' }],
    }] });
    const focused = await until(async () => {
        const row = await readDropdownRow(context, surface);
        return row.focused && row;
    }, 'Keyboard focus did not reach the submenu').catch(async error => {
        throw new Error(error.message + ': ' + JSON.stringify(await readDropdownRow(context, surface)));
    });
    const focus = focused.documentHasFocus ? focused : await readDropdownRow(context, surface, 'measure-headless-focus');
    assert.equal(focus.colors.fill, 'rgb(227, 242, 231)');
    assert.equal(focus.colors.text, 'rgb(16, 24, 40)');
    assert.equal(focus.colors.border, 'rgb(61, 123, 87)');
    if (focus.colors.icon) assert.equal(focus.colors.icon, focus.colors.text);
    await readDropdownRow(context, surface, 'prepare-focus');
    const current = await readDropdownRow(context, surface, 'mark-current');
    assert.equal(current.colors.fill, 'rgb(250, 231, 221)');
    assert.equal(current.colors.text, 'rgb(16, 24, 40)');
    assert.equal(current.colors.border, 'rgb(190, 114, 82)');
    if (current.colors.icon) assert.equal(current.colors.icon, current.colors.text);
    await readDropdownRow(context, surface, 'clear-current');
    return { normal: base.colors, hover: hover.colors, focus: focus.colors,
        focusMethod: focused.documentHasFocus ? 'native' : 'keyboard navigation and CSS state simulation',
        active: current.colors };
}

async function setDropdownAppearance() {
    await edit('tab', 'style');
    await edit('id', 'headerBg', '#f7f9fd');
    await edit('id', 'headerMenuState', 'normal');
    await edit('id', 'linkColor', '#163f52');
    for (const [state, name, background, border] of [
        ['hover', 'Hover', '#e2edfb', '#8fadd9'],
        ['focus', 'Focus', '#e3f2e7', '#3d7b57'],
        ['active', 'Active', '#fae7dd', '#be7252'],
    ]) {
        await edit('id', 'headerMenuState', state);
        await edit('id', 'link' + name, background);
        const key = 'link' + name + 'Border';
        const linked = await call(editor, id => document.getElementById(id).classList.contains('is-active'), key + 'Linked');
        if (linked) await edit('click', '#' + key + 'Linked');
        await edit('id', key, border);
    }
    await edit('tab', 'menu');
}

try {
    socket = new WebSocket('ws://127.0.0.1:' + await debugPort() + '/session');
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
        clearTimeout(callback.timer);
        if (message.type === 'error') callback.reject(new Error(callback.method + ': ' + message.message));
        else callback.resolve(message.result);
    });
    const session = await send('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } });
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    editor = (await send('browsingContext.getTree')).contexts[0].context;
    await viewport(editor, 1680, 1000);
    await login();
    await send('session.subscribe', { events: ['log.entryAdded'], contexts: [editor] });
    await activate(editor);

    await check('Admin Menu selects the existing About Us without any fixture writes', async () => {
        await setupMenu();
        assert.ok(original.submenuCount >= 2);
        assert.deepEqual(readRows(), original);
        return { submenus: original.submenuCount };
    });

    await check('Icon library preselects legacy values, filters, cancels and updates Live Preview in draft', async () => {
        await edit('tab', 'advanced');
        await edit('id', 'headerNavigationActive', true);
        await edit('tab', 'menu');
        await edit('radio', 'bootstrap');
        await edit('set', 'toggle_icon_type', 'custom_input');
        const legacy = '<i class="fas fa-angle-down"></i>';
        await edit('set', 'toggle_icon_custom', legacy);
        await openIconLibrary();
        assert.equal(await call(editor, () => document.querySelector('#menuIconLibraryGrid [data-icon-id="solid:angle-down"]')?.getAttribute('aria-pressed')), 'true', 'Legacy icon must be preselected');
        await edit('click', '#menuIconLibraryGroups [data-icon-group="solid"]');
        await edit('id', 'menuIconLibrarySearch', 'chevron-down');
        const filtered = await until(() => call(editor, () => {
            const items = [...document.querySelectorAll('#menuIconLibraryGrid [data-icon-id]')];
            return items.some(item => item.dataset.iconId === 'solid:chevron-down') && items.map(item => item.dataset.iconId);
        }), 'Solid chevron filter did not return an icon');
        assert.ok(filtered.every(id => id.startsWith('solid:') && id.includes('chevron-down')), JSON.stringify(filtered));
        await edit('click', '#menuIconLibraryGrid [data-icon-id="solid:chevron-down"]');
        assert.equal(await call(editor, () => document.querySelector('#menuIconLibraryGrid [data-icon-id="solid:chevron-down"]')?.getAttribute('aria-pressed')), 'true');
        const screenshot = await editorScreenshot('header-dropdown-font-awesome-picker');
        assert.match(await call(editor, () => document.querySelector('#menuIconLibrarySelected')?.textContent ?? ''), /chevron/i);
        await edit('click', '#menuIconLibraryClose');
        assert.equal(await edit('value', 'toggle_icon_custom'), legacy, 'Cancel changed the draft');
        assert.deepEqual(readRows(), original, 'Cancel changed stored rows');
        await chooseChevronDown();
        assert.equal(await edit('value', 'toggle_icon_custom'), '<i class="fas fa-chevron-down"></i>');
        await until(async () => (await openMeasurement(editor, 'frame')).customIcon, 'Inserted icon did not appear in Live Preview');
        await openIconLibrary();
        assert.equal(await call(editor, () => document.querySelector('#menuIconLibraryGrid [data-icon-id="solid:chevron-down"]')?.getAttribute('aria-pressed')), 'true', 'Inserted icon must be preselected on reopen');
        await edit('click', '#menuIconLibraryClose');
        assert.deepEqual(readRows(), original, 'Draft icon selection changed stored rows');
        await resetEditor();
        return { legacy, filtered, inserted: 'fas fa-chevron-down', screenshot };
    });

    await check('Spacing groups start linked and unlink independently', async () => {
        await edit('radio', 'bootstrap');
        await edit('dropdownModel', 'divided');
        await edit('spacingOpen');
        for (const group of spacingGroups) assert.equal(await edit('spacingLinkValue', group), 'true', group + ' initially linked');
        await call(editor, () => document.querySelector('#menuBootstrapSpacing').scrollIntoView({ block: 'start' }));
        const screenshot = await editorScreenshot('bootstrap-spacing-default-linked-divided');
        await edit('spacingUnit', 'panel_padding', 'px');
        await edit('spacingSet', 'panel_padding:top', 13);
        for (const side of spacingSides) assert.equal(await edit('spacingValue', 'panel_padding:' + side), '13', 'Linked ' + side);
        await edit('spacingLink', 'panel_padding');
        assert.equal(await edit('spacingLinkValue', 'panel_padding'), 'false');
        for (const group of spacingGroups.slice(1)) assert.equal(await edit('spacingLinkValue', group), 'true', group + ' remains linked');
        await edit('spacingSet', 'panel_padding:top', 17);
        assert.equal(await edit('spacingValue', 'panel_padding:top'), '17');
        for (const side of spacingSides.slice(1)) assert.equal(await edit('spacingValue', 'panel_padding:' + side), '13', 'Unlinked ' + side);
        await resetEditor();
        assert.deepEqual(readRows(), original);
        return { screenshot };
    });

    await check('Spacing inputs show native Firefox arrows on hover and focus without shifting the row', async () => {
        await edit('radio', 'bootstrap');
        await edit('spacingOpen');
        await edit('spacingUnit', 'panel_padding', 'px');
        await edit('spacingSet', 'panel_padding:top', 8);
        const field = '[data-menu-spacing="panel_padding"]';
        await call(editor, selector => document.querySelector(selector).scrollIntoView({ block: 'center' }), field);
        const readSpinner = () => call(editor, selector => {
            const group = document.querySelector(selector);
            const input = group.querySelector('[data-menu-spacing-side="top"]');
            const style = getComputedStyle(input);
            const { left, top, right, width, height } = input.getBoundingClientRect();
            return {
                appearance: style.appearance, hovered: input.matches(':hover'), focused: input.matches(':focus'),
                documentFocused: document.hasFocus(), activeElement: document.activeElement?.id,
                value: input.value, left, top, right, width, height,
                row: [...group.querySelectorAll('[data-menu-spacing-side], [data-menu-spacing-link]')]
                    .map(control => control.getBoundingClientRect().toJSON()),
            };
        }, field);
        const clickAt = (x, y) => send('input.performActions', { context: editor, actions: [{
            type: 'pointer', id: 'hover-submenu', parameters: { pointerType: 'mouse' },
            actions: [{ type: 'pointerMove', x: Math.round(x), y: Math.round(y) },
                { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }],
        }] });
        await moveBrowserPointer(editor, 3, 3);
        const idle = await readSpinner();
        assert.equal(idle.appearance, 'textfield');
        assert.equal(idle.hovered || idle.focused, false);
        const screenshots = { idle: await editorScreenshot('spacing-spinner-idle') };
        await moveBrowserPointer(editor, Math.round(idle.left + idle.width / 2), Math.round(idle.top + idle.height / 2));
        const hover = await readSpinner();
        assert.equal(hover.hovered, true);
        assert.equal(hover.appearance, 'auto');
        assert.deepEqual(hover.row, idle.row);
        screenshots.hover = await editorScreenshot('spacing-spinner-hover');
        await clickAt(hover.right - 8, hover.top + hover.height / 4);
        assert.equal((await readSpinner()).value, '9', 'Upper arrow should increase the value');
        await clickAt(hover.right - 8, hover.top + hover.height * 3 / 4);
        assert.equal((await readSpinner()).value, '8', 'Lower arrow should decrease the value');
        await clickAt(hover.left + 8, hover.top + hover.height / 2);
        await moveBrowserPointer(editor, 3, 3);
        const focus = await readSpinner();
        assert.equal(focus.hovered, false);
        assert.equal(focus.activeElement, 'menuSpacing-panel_padding-top');
        if (headed || focus.documentFocused) {
            assert.equal(focus.focused, true, 'Input focus did not become active');
            assert.equal(focus.appearance, 'auto');
            screenshots.focus = await editorScreenshot('spacing-spinner-focus');
        }
        assert.deepEqual(focus.row, idle.row);
        await resetEditor();
        assert.deepEqual(readRows(), original);
        return { idle: idle.appearance, hover: hover.appearance, focus: focus.focused ? focus.appearance : null, screenshots };
    });

    frontend = (await send('browsingContext.create', { type: 'tab', background: true })).context;
    await activate(editor);
    await check('Legacy parent menu navigates to the integrated Menu tab and correct parent', async () => {
        await activate(frontend);
        try {
            await navigate(frontend, '/awesome_admin/menu/fe/parentmenu');
            const href = await until(() => call(frontend, code => [...document.querySelectorAll('.ph-manage-header-dropdown')]
                .map(node => node.href).find(link => new URL(link, location.href).searchParams.get('parent') === code) ?? null,
            original.parent), 'Legacy manager did not expose replacement link for About Us');
            const link = new URL(href);
            assert.equal(link.pathname, editorPath);
            assert.equal(link.searchParams.get('tab'), 'menu');
            await navigate(frontend, href);
            await until(() => call(frontend, code => document.querySelector('#menuParent')?.value === code
                && document.querySelector('[data-inspector-tab="menu"]')?.getAttribute('aria-selected') === 'true', original.parent), 'Deep link did not select About Us');
        } finally {
            await activate(editor);
        }
    });

    await check('Unsaved Bootstrap, pointer controls, units and Cancel leave stored rows unchanged', async () => {
        const originalType = await edit('type');
        await edit('tab', 'advanced');
        await edit('id', 'headerNavigationActive', true);
        await edit('tab', 'menu');
        await edit('radio', 'bootstrap');
        await edit('device', 'desktop');
        assert.deepEqual(await edit('options', 'bootstrap_width'), ['px', 'em', 'rem', 'pt']);
        await edit('setUnit', 'bootstrap_width', 'px');
        await edit('set', 'bootstrap_width', 352);
        let preview = await until(async () => {
            const state = await openMeasurement(editor, 'frame');
            return state.type === 'bootstrap' && Math.abs(state.menu.width - 352) < 2 && state;
        }, 'Bootstrap width did not render before Save');
        for (const unit of ['em', 'rem', 'pt']) {
            await edit('setUnit', 'bootstrap_width', unit);
            assert.equal(await edit('unit', 'bootstrap_width'), unit);
            preview = await openMeasurement(editor, 'frame');
            nearly(preview.menu.width, 352, 'Bootstrap width after conversion');
        }
        await edit('set', 'show_arrow', true);
        await edit('pointerMode', 'arrow_color', 'match');
        await edit('pointerMode', 'arrow_border_color', 'match');
        await edit('setUnit', 'arrow_border_width', 'px');
        await edit('set', 'arrow_border_width', 0.5);
        const matching = await until(async () => {
            const state = await openMeasurement(editor, 'frame');
            return state.pointer?.thickness === '0.5px' && state.pointer.fill === state.panelFill
                && state.pointer.outline === state.panelOutline && state;
        }, 'Pointer did not follow panel with a 0.5px outline');
        assert.match(matching.pointer.path, /0\.5px/);
        await edit('set', 'arrow_border_width', 0);
        const zeroOutline = await until(async () => {
            const state = await openMeasurement(editor, 'frame');
            return state.pointer?.thickness === '0px' && state.pointer.fill === state.panelFill && state;
        }, 'Zero width did not clear the pointer outline while retaining the fill');
        assert.doesNotMatch(zeroOutline.pointer.path, /0\.5px/);
        await edit('set', 'show_arrow', false);
        assert.equal(await edit('visible', 'arrow_border_width'), false);
        await until(async () => (await openMeasurement(editor, 'frame')).pointer === null, 'Pointer did not turn off');
        assert.deepEqual(readRows(), original);
        await edit('cancel');
        await edit('discard');
        await resetEditor();
        assert.equal(await edit('type'), originalType);
        assert.deepEqual(readRows(), original);
        return { width: preview.menu.width, matching: matching.pointer, zeroOutline: zeroOutline.pointer };
    });

    await check('Dropdown margin reaches the pointer tip, or the panel when no pointer is rendered', async () => {
        const gaps = [];
        await edit('device', 'desktop');
        await edit('setUnit', 'margin_top', 'px');
        await edit('setUnit', 'arrow_size', 'px');
        for (const type of ['bootstrap', 'mega']) {
            await edit('radio', type);
            for (const [margin, size, show] of [[26, 12, true], [12, 12, true], [0, 12, true], [26, 24, true], [26, 12, false], [26, 0, true]]) {
                await edit('set', 'margin_top', margin);
                await edit('set', 'arrow_size', size);
                await edit('set', 'show_arrow', show);
                const offset = await until(async () => {
                    const state = await openMeasurement(editor, 'frame');
                    return state.type === type && state.configuredGap === margin && state.arrow === size + 'px'
                        && Boolean(state.pointer) === (show && size > 0) && state;
                }, 'Preview did not render the chosen margin and pointer size');
                nearly(offset.visibleGap, margin, type + ' gap to visible edge for ' + margin + 'px margin and ' + size + 'px arrow', 0.1);
                if (margin === 26 && show && size > 0) assert.ok(offset.clearance > 0, type + ' pointer still touches the header at 26px');
                gaps.push({ type, margin, size, show, panelGap: offset.gap, visibleGap: offset.visibleGap, clearance: offset.clearance });
            }
        }
        assert.deepEqual(readRows(), original);
        await resetEditor();
        return gaps;
    });

    await check('Bootstrap and Mega pointer bases join the panel at zero, fractional and wide borders', async () => {
        const proofs = [];
        await edit('device', 'desktop');
        await edit('set', 'show_arrow', true);
        await edit('pointerMode', 'arrow_color', 'match');
        await edit('pointerMode', 'arrow_border_color', 'match');
        for (const [key, value] of [['margin_top', 12], ['arrow_size', 12]]) {
            await edit('setUnit', key, 'px');
            await edit('set', key, value);
        }
        await edit('setUnit', 'arrow_border_width', 'px');
        for (const type of ['bootstrap', 'mega']) {
            await edit('radio', type);
            for (const width of [0, 0.5, 3, 4]) {
                await edit('set', 'arrow_border_width', width);
                const draft = await until(async () => {
                    const state = await openMeasurement(editor, 'frame');
                    return state.type === type && state.pointer?.thickness === width + 'px'
                        && state.arrow === '12px' && state.pointer.fill === state.panelFill && state;
                }, 'Dropdown did not render the expected pointer');
                const screenshot = width === 3 ? 'pointer-join-' + type + '-3px-' + Date.now() + '.png' : '';
                const pixels = await samplePointerJoin(editor, 'frame', screenshot);
                proofs.push({ type, width, pixels, panelFill: draft.panelFill, ...(screenshot ? { screenshot } : {}) });
            }
        }
        for (const proof of proofs) assertSeamlessJoin(proof.pixels, proof.panelFill, proof.type + ' ' + proof.width + 'px');
        assert.deepEqual(readRows(), original);
        await resetEditor();
        return proofs;
    });

    await check('Fixed, Sticky and Stay still change the real preview before Save', async () => {
        await edit('tab', 'advanced');
        await edit('id', 'headerNavigationActive', true);
        const actual = {};
        for (const type of ['fixed', 'sticky', 'stay']) {
            await edit('scroll', type);
            const state = await until(async () => {
                const snapshot = await measure(editor, 'frame', false, 0);
                return snapshot?.headerClass.includes('ph-fe-header-position-' + type) && snapshot;
            }, 'Preview did not adopt ' + type);
            const scrolled = await measure(editor, 'frame', false, 150);
            actual[type] = { before: state.header.top, after: scrolled.header.top };
            if (type === 'stay') assert.ok(scrolled.header.bottom < 0);
            else assert.ok(scrolled.header.top >= -1 && scrolled.header.bottom > 0);
        }
        assert.deepEqual(readRows(), original);
        await resetEditor();
        return actual;
    });

    await check('Menu appearance controls have separate spacing and a section for the pointer settings', async () => {
        await edit('radio', 'mega');
        await edit('set', 'show_arrow', true);
        await edit('pointerMode', 'arrow_color', 'match');
        await edit('pointerMode', 'arrow_border_color', 'custom');
        await edit('set', 'arrow_border_color', '#667085');
        await edit('setUnit', 'arrow_border_width', 'px');
        await edit('set', 'arrow_border_width', 0.75);
        await until(async () => {
            const state = await openMeasurement(editor, 'frame');
            return state.type === 'mega' && state.pointer?.outline === 'rgb(102, 112, 133)'
                && state.pointer.thickness === '0.75px';
        }, 'The Mega pointer did not reflect the current controls');
        const spacing = await call(editor, () => {
            const fields = document.querySelector('#menuPointerAppearance');
            const layout = getComputedStyle(fields);
            const group = fields.closest('.menu-group-fields');
            fields.closest('.menu-setting-group').scrollIntoView({ block: 'nearest' });
            const controls = [...group.children].filter(node => node.getClientRects().length);
            const visibleGaps = controls.slice(1).map((node, index) => node.getBoundingClientRect().top - controls[index].getBoundingClientRect().bottom);
            return {
                minimumGap: Math.min(...visibleGaps), pointerGap: layout.rowGap,
                divider: layout.borderBlockStartWidth, padding: layout.paddingBlockStart,
            };
        });
        assert.ok(spacing.minimumGap >= 16, JSON.stringify(spacing));
        assert.equal(spacing.pointerGap, '16px');
        assert.equal(spacing.divider, '1px');
        assert.equal(spacing.padding, '14px');
        const screenshot = await editorScreenshot('menu-spacing-firefox');
        assert.deepEqual(readRows(), original);
        await resetEditor();
        return { ...spacing, screenshot };
    });

    await check('Five models are visually distinct, use Appearance, and preview on desktop and mobile per parent', async () => {
        await edit('tab', 'advanced');
        await edit('id', 'headerNavigationActive', true);
        await edit('scroll', 'stay');
        await setDropdownAppearance();
        await edit('radio', 'bootstrap');
        await edit('device', 'desktop');
        await edit('set', 'show_arrow', true);
        await edit('pointerMode', 'arrow_color', 'match');
        await edit('setUnit', 'margin_top', 'px');
        await edit('set', 'margin_top', 26);
        const options = {
            compact: ['8px', '0px', '0px', 34, '0px'],
            'soft-square': ['12px', '4px', '7px', 43, '0px'],
            rounded: ['22px', '10px', '13px', 40, '0px'],
            divided: ['14px', '6px', '8px', 38, '1px'],
            pill: ['25px', '14px', '999px', 44, '0px'],
        };
        const results = {};
        for (const [model, geometry] of Object.entries(options)) {
            await edit('dropdownModel', model);
            assert.equal(await edit('model'), model);
            const draft = await until(async () => {
                const state = await openMeasurement(editor, 'frame');
                return state.model === model && state.configuredGap === 26 && state.panelFill === 'rgb(247, 249, 253)' && state;
            }, 'Live Preview did not apply ' + model);
            const { panelRadius, panelInset, rowRadius, rowMinHeight, rowHeight, divider } = draft.geometry;
            assert.deepEqual([panelRadius, panelInset, rowRadius, rowMinHeight, divider], geometry, model);
            assert.ok(rowHeight >= rowMinHeight, model + ' minimum row height');
            assert.equal(draft.pointer?.fill, draft.panelFill, model + ' matching pointer background');
            const colors = await assertDropdownColors(editor, 'frame');
            const firstRow = await readDropdownRow(editor, 'frame');
            await moveBrowserPointer(editor, firstRow.x, firstRow.y);
            const hover = await until(async () => {
                const row = await readDropdownRow(editor, 'frame');
                return row.hovered && row.colors.fill === colors.hover.fill && row;
            }, 'Hover did not render before screenshot');
            const capture = await send('browsingContext.captureScreenshot', { context: editor, origin: 'viewport', clip: hover.clip });
            const screenshot = 'bootstrap-model-' + model + '-' + Date.now() + '.png';
            await writeFile(join(qaFolder, screenshot), Buffer.from(capture.data, 'base64'), { flag: 'wx' });
            results[model] = { geometry: draft.geometry, desktopAppearance: colors, screenshot };
        }
        results.pill.editor = await editorScreenshot('bootstrap-model-selector');
        const another = (await edit('parents')).find(code => code !== original.parent);
        assert.ok(another);
        await edit('select', another);
        await edit('select', original.parent);
        assert.equal(await edit('model'), 'pill', 'Parent switch did not preserve the draft');
        await edit('radio', 'mega');
        assert.equal(await edit('modelVisible'), false);
        await edit('radio', 'bootstrap');
        assert.equal(await edit('model'), 'pill', 'Restored Bootstrap type lost the selected model');
        await edit('device', 'mobile');
        for (const model of Object.keys(options)) {
            await edit('dropdownModel', model);
            const preview = await until(async () => {
                const state = await openMeasurement(editor, 'frame');
                return state.model === model && state.viewport[0] === 430 && state;
            }, 'Mobile preview did not apply ' + model);
            assert.ok(preview.geometry.rowHeight >= 44 && preview.menu.left >= -1 && preview.menu.right <= 431);
            results[model].mobileGeometry = preview.geometry;
        }
        assert.deepEqual(readRows(), original);
        await resetEditor();
        return results;
    });

    await check('All six Bootstrap models inherit, override, zero and reset shared spacing in draft', async () => {
        await edit('tab', 'advanced');
        await edit('id', 'headerNavigationActive', true);
        await edit('scroll', 'stay');
        await edit('tab', 'menu');
        await edit('radio', 'bootstrap');
        await edit('setUnit', 'bootstrap_width', 'px');
        await edit('set', 'bootstrap_width', 520);
        await edit('setUnit', 'margin_top', 'px');
        await edit('set', 'margin_top', 26);
        await edit('set', 'show_arrow', true);
        await edit('dropdownModel', 'divided');
        await edit('spacingOpen');
        const custom = {
            panel_padding: { top: 7, right: 9, bottom: 11, left: 13 },
            panel_margin: { top: 5, right: 8, bottom: 10, left: 12 },
            item_padding: { top: 6, right: 14, bottom: 8, left: 16 },
            item_margin: { top: 3, right: 4, bottom: 5, left: 6 },
            divider_margin: { top: 4, right: 6, bottom: 8, left: 10 },
        };
        const zero = Object.fromEntries(spacingGroups.map(group => [group, Object.fromEntries(spacingSides.map(side => [side, 0]))]));
        const results = {};
        await resetSpacing();
        const rows = await call(editor, () => [...document.querySelectorAll('#menuBootstrapSpacing [data-menu-spacing]:not([hidden])')].map(group => ({
            key: group.dataset.menuSpacing,
            controls: [...group.querySelectorAll('[data-menu-spacing-side], [data-menu-spacing-link]')].map(control => {
                const { top, left, height, width } = control.getBoundingClientRect();
                return { top, left, height, width };
            }),
        })));
        assert.equal(rows.length, 5);
        for (const { key, controls } of rows) {
            assert.equal(controls.length, 5, key);
            for (const [index, control] of controls.entries()) {
                nearly(control.top, controls[0].top, key + ' fields should stay on one line', 1);
                nearly(control.height, controls[0].height, key + ' input and link height', 1);
                assert.ok(control.width > 0 && (!index || control.left > controls[index - 1].left), key + ' field order');
            }
        }
        for (const model of ['classic', 'compact', 'soft-square', 'rounded', 'divided', 'pill']) {
            await edit('device', 'desktop');
            await edit('dropdownModel', model);
            const baseline = await until(async () => {
                const state = await openMeasurement(editor, 'frame');
                return state.model === model && state.configuredGap === 26 && state.viewport[0] === 1440 && state;
            }, 'Baseline did not render for ' + model);
            if (model === 'divided') {
                assert.notEqual(baseline.spacing.dividerContent, 'none', 'Divided model must render a divider');
                assert.equal(baseline.spacing.dividerBorder, '1px', 'Divided model divider border');
                nearly(baseline.spacing.divider_margin.top, 2, 'Default divider top', 0.1);
                nearly(baseline.spacing.divider_margin.bottom, 2, 'Default divider bottom', 0.1);
            }
            for (const group of spacingGroups) {
                if (group !== 'divider_margin' || model === 'divided') await setSpacing(group, custom[group]);
            }
            const draft = await until(async () => {
                const state = await openMeasurement(editor, 'frame');
                try { assertSpacing(state.spacing, custom, model); return state; } catch { return false; }
            }, 'Custom spacing did not render for ' + model);
            nearly(draft.visibleGap, 31, model + ' gap including panel top margin', 0.2);
            await call(editor, () => document.querySelector('#menuBootstrapSpacing').scrollIntoView({ block: 'start' }));
            const customScreenshot = await editorScreenshot('bootstrap-spacing-custom-' + model);
            await edit('device', 'mobile');
            const mobile = await until(async () => {
                const state = await openMeasurement(editor, 'frame');
                return state.viewport[0] === 430 && state.model === model && state;
            }, 'Mobile spacing did not render for ' + model);
            assertSpacing(mobile.spacing, custom, model);
            assert.ok(mobile.menu.left >= -1 && mobile.menu.right <= mobile.viewport[0] + 1, model + ' mobile panel exceeds viewport');
            assert.ok(mobile.menu.width <= mobile.viewport[0] - custom.panel_margin.left - custom.panel_margin.right + 1,
                model + ' mobile width does not reserve horizontal margins');
            await edit('device', 'desktop');
            for (const group of spacingGroups) {
                if (group !== 'divider_margin' || model === 'divided') await setSpacing(group, zero[group]);
            }
            const zeros = await until(async () => {
                const state = await openMeasurement(editor, 'frame');
                try { assertSpacing(state.spacing, zero, model); return state; } catch { return false; }
            }, 'Explicit zero spacing did not render for ' + model);
            if (model === 'divided') assert.notDeepEqual(zeros.spacing.divider_margin, baseline.spacing.divider_margin, 'Zero must differ from inherited divider margins');
            const zeroScreenshot = model === 'divided' ? await editorScreenshot('bootstrap-spacing-zero-divided') : null;
            await resetSpacing();
            for (const group of spacingGroups) for (const side of spacingSides) {
                assert.equal(await edit('spacingValue', group + ':' + side), '', model + ' reset ' + group + ' ' + side);
            }
            let lastReset;
            const restored = await until(async () => {
                lastReset = await openMeasurement(editor, 'frame');
                return JSON.stringify(lastReset.spacing) === JSON.stringify(baseline.spacing) && lastReset;
            }, 'Reset did not restore inherited spacing for ' + model).catch(error => {
                throw new Error(error.message + '. Expected ' + JSON.stringify(baseline.spacing) + ', received ' + JSON.stringify(lastReset?.spacing));
            });
            results[model] = { baseline: baseline.spacing, custom: draft.spacing, zero: zeros.spacing,
                reset: restored.spacing, customScreenshot, zeroScreenshot };
        }
        assert.deepEqual(readRows(), original, 'Draft spacing changed stored rows');
        await resetEditor();
        return results;
    });

    if (liveSave) {
        await check('Bootstrap Pill model and Appearance survive Save on both frontend pages and editor reload', async () => {
            await edit('tab', 'advanced');
            await edit('id', 'headerNavigationActive', true);
            await edit('scroll', 'stay');
            await setDropdownAppearance();
            await edit('radio', 'bootstrap');
            await edit('dropdownModel', 'pill');
            await edit('setUnit', 'bootstrap_width', 'pt');
            await edit('set', 'bootstrap_width', 270);
            await edit('set', 'show_arrow', true);
            await edit('setUnit', 'margin_top', 'px');
            await edit('set', 'margin_top', 26);
            await edit('setUnit', 'arrow_size', 'px');
            await edit('set', 'arrow_size', 12);
            await edit('pointerMode', 'arrow_color', 'custom');
            await edit('pointerMode', 'arrow_border_color', 'custom');
            await clickColorPicker('#menuPointerColor_arrow_color');
            await until(() => call(editor, () => !!document.querySelector('#clr-picker.clr-open')), 'Pointer fill picker did not open');
            await clickColorPicker('#clr-swatches button', '#f8fafc');
            await clickColorPicker('#clr-close');
            await until(async () => (await openMeasurement(editor, 'frame')).pointer?.fill === 'rgb(248, 250, 252)', 'Pointer fill swatch did not update Live Preview');
            await clickColorPicker('#menuPointerColor_arrow_border_color');
            await until(() => call(editor, () => !!document.querySelector('#clr-picker.clr-open')), 'Pointer border picker did not open');
            await clickColorPicker('#clr-swatches button', '#667085');
            await clickColorPicker('#clr-close');
            await edit('set', 'arrow_color', '#fdf6e7');
            await edit('setUnit', 'arrow_border_width', 'px');
            await edit('set', 'arrow_border_width', 0.75);
            const draft = await until(async () => {
                const state = await openMeasurement(editor, 'frame');
                return state.type === 'bootstrap' && state.model === 'pill' && Math.abs(state.menu.width - 360) < 2
                    && state.pointer?.fill === 'rgb(253, 246, 231)' && state.pointer.outline === 'rgb(102, 112, 133)'
                    && state.pointer.thickness === '0.75px' && state.configuredGap === 26 && state.arrow === '12px' && state;
            }, 'Bootstrap pointer draft did not apply the chosen colors and fractional width');
            assert.match(draft.pointer.path, /0\.75px/);
            nearly(draft.visibleGap, 26, 'Bootstrap gap before Save', 0.1);
            await call(editor, () => document.querySelector('#menuPointerAppearance').scrollIntoView({ block: 'center' }));
            const screenshot = await editorScreenshot('pointer-style-firefox');
            const rows = await saveExpected();
            assert.equal(rows.dropdown.dropdown_type, 'bootstrap');
            const stored = JSON.parse(rows.dropdown.config_json);
            assert.equal(stored.dropdown.arrow_color, '#fdf6e7');
            assert.equal(stored.dropdown.arrow_border_color, '#667085');
            assert.equal(stored.dropdown.arrow_border_width, 0.75);
            assert.equal(stored.dropdown.margin_top, 26);
            assert.equal(stored.bootstrap.model, 'pill');
            assert.equal(stored.bootstrap.width, 360);
            assert.equal(stored.units.bootstrap_width, 'pt');
            assert.equal(JSON.parse(rows.header.config_json).colors.link, '#163f52');
            assert.deepEqual(rows.menuFingerprint, original.menuFingerprint);
            const pages = await comparePages(draft);
            const appearance = {};
            await activate(frontend);
            try {
                for (const page of ['/home', '/article']) {
                    await navigate(frontend, page);
                    await openMeasurement(frontend, page);
                    appearance[page] = await assertDropdownColors(frontend, page);
                }
            } finally {
                await activate(editor);
            }
            await resetEditor();
            assert.equal(await edit('type'), 'bootstrap');
            assert.equal(await edit('model'), 'pill');
            assert.equal(await edit('unit', 'bootstrap_width'), 'pt');
            assert.equal(await edit('value', 'arrow_color'), '#fdf6e7');
            assert.equal(await edit('value', 'arrow_border_color'), '#667085');
            assert.equal(await edit('value', 'arrow_border_width'), '0.75');
            assert.equal(await edit('value', 'margin_top'), '26');
            nearly(await edit('value', 'bootstrap_width'), 270, 'Reloaded pt value', 0.01);
            return { pages, appearance, screenshot };
        });

        await check('The other four Bootstrap models match both frontend pages after Save', async () => {
            await edit('device', 'desktop');
            const pages = {};
            for (const model of ['compact', 'soft-square', 'rounded', 'divided']) {
                await edit('dropdownModel', model);
                const preview = await until(async () => {
                    const state = await openMeasurement(editor, 'frame');
                    return state.model === model && state;
                }, 'Preview did not render ' + model + ' before Save');
                const rows = await saveExpected();
                assert.equal(JSON.parse(rows.dropdown.config_json).bootstrap.model, model);
                pages[model] = await comparePages(preview);
            }
            return pages;
        });

        await check('Divided spacing survives Save, reload and reset on Preview and public pages', async () => {
            await edit('device', 'desktop');
            await edit('dropdownModel', 'divided');
            await edit('spacingOpen');
            await resetSpacing();
            const inherited = await until(async () => {
                const state = await openMeasurement(editor, 'frame');
                return state.model === 'divided' && spacingSides.every(side => state.spacing.item_margin[side] === 0) && state;
            }, 'Inherited Divided item margins did not render');
            const entered = {
                panel_padding: { top: 1, right: 1.25, bottom: 0.5, left: 1.5 },
                panel_margin: { top: 5, right: 8, bottom: 10, left: 12 },
                item_padding: { top: 6, right: 14, bottom: 8, left: 16 },
                item_margin: { top: 0, right: 4, bottom: 5, left: 6 },
                divider_margin: { top: 0, right: 6, bottom: 8, left: 10 },
            };
            await setSpacing('panel_padding', entered.panel_padding, 'rem');
            for (const group of spacingGroups.slice(1)) await setSpacing(group, entered[group]);
            const rootSize = (await openMeasurement(editor, 'frame')).spacing.rootFontSize;
            const expected = { ...entered, panel_padding: Object.fromEntries(spacingSides.map(side => [side, entered.panel_padding[side] * rootSize])) };
            const draft = await until(async () => {
                const state = await openMeasurement(editor, 'frame');
                try { assertSpacing(state.spacing, expected, 'divided'); return state; } catch { return false; }
            }, 'Divided spacing did not render before Save');
            const rows = await saveExpected();
            const saved = JSON.parse(rows.dropdown.config_json).bootstrap.spacing;
            assert.equal(saved.panel_padding.unit, 'rem');
            for (const group of spacingGroups) for (const side of spacingSides) {
                nearly(saved[group][side], expected[group][side], 'Stored ' + group + ' ' + side, 0.01);
            }
            assert.equal(saved.item_margin.top, 0, 'Explicit zero must be stored');
            assert.equal(saved.divider_margin.top, 0, 'Explicit divider zero must be stored');
            const savedPages = await comparePages(draft);
            await activate(frontend);
            let publicScreenshot;
            try {
                await navigate(frontend, '/home');
                await openMeasurement(frontend, '/home');
                const capture = await send('browsingContext.captureScreenshot', { context: frontend, origin: 'viewport' });
                publicScreenshot = 'bootstrap-spacing-public-divided-' + Date.now() + '.png';
                await writeFile(join(qaFolder, publicScreenshot), Buffer.from(capture.data, 'base64'), { flag: 'wx' });
            } finally {
                await activate(editor);
            }
            await resetEditor();
            await edit('spacingOpen');
            assert.equal(await edit('model'), 'divided');
            assert.equal(await edit('spacingUnitValue', 'panel_padding'), 'rem');
            nearly(await edit('spacingValue', 'panel_padding:right'), 1.25, 'Reloaded rem value', 0.01);
            assert.equal(await edit('spacingValue', 'item_margin:top'), '0');
            await edit('spacingReset', 'item_margin');
            for (const side of spacingSides) assert.equal(await edit('spacingValue', 'item_margin:' + side), '');
            const resetDraft = await until(async () => {
                const state = await openMeasurement(editor, 'frame');
                return JSON.stringify(state.spacing.item_margin) === JSON.stringify(inherited.spacing.item_margin) && state;
            }, 'Reset item margins did not restore inherited spacing');
            const resetRows = await saveExpected();
            const afterReset = JSON.parse(resetRows.dropdown.config_json).bootstrap.spacing;
            assert.equal(afterReset.item_margin, undefined, 'Reset must remove the entire group');
            assert.deepEqual(afterReset.panel_padding, saved.panel_padding, 'Reset must preserve other groups');
            assert.deepEqual(afterReset.divider_margin, saved.divider_margin, 'Reset must preserve explicit divider zero');
            const resetPages = await comparePages(resetDraft);
            await resetEditor();
            await edit('spacingOpen');
            assert.equal(await edit('spacingValue', 'item_margin:top'), '', 'Reset must remain empty after reload');
            assert.equal(await edit('spacingValue', 'divider_margin:top'), '0', 'Unrelated zero must survive reload');
            const resetScreenshot = await editorScreenshot('bootstrap-spacing-reset-divided');
            return { saved, savedPages, reset: afterReset, resetPages, publicScreenshot, resetScreenshot };
        });

        await check('Mega widths, layout, version and mobile match the real CMS and public renderers', async () => {
            // The Container dropdown only gets narrower when the header itself has a constrained width.
            await edit('tab', 'layout');
            await edit('click', '[data-control="containerMode"] [data-value="container"]');
            await edit('tab', 'menu');
            await edit('radio', 'mega');
            await edit('layout', 'featured');
            await edit('device', 'desktop');
            const width = {};
            for (const mode of ['container', 'full', 'custom']) {
                await edit('set', 'width_mode', mode);
                if (mode === 'custom') {
                    await edit('setUnit', 'width', 'rem');
                    await edit('set', 'width', 37.5);
                }
                const state = await until(async () => {
                    const snapshot = await openMeasurement(editor, 'frame');
                    return snapshot?.menuClasses.includes('ph-fe-mega-width-' + mode) && snapshot;
                }, 'Mega did not render width mode ' + mode);
                width[mode] = state.menu.width;
            }
            assert.ok(width.full > width.container && width.container > width.custom, JSON.stringify(width));
            nearly(width.custom, 600, 'Mega custom width');
            await edit('set', 'featured_index', 1);
            await edit('set', 'max_items', 2);
            await edit('pointerMode', 'arrow_color', 'match');
            await edit('pointerMode', 'arrow_border_color', 'match');
            await edit('setUnit', 'arrow_border_width', 'px');
            await edit('set', 'arrow_border_width', 3);
            const mayTestIcon = !JSON.parse(original.dropdown?.config_json ?? '{}').dropdown?.toggle_icon_path;
            if (mayTestIcon) {
                await edit('set', 'toggle_icon_type', 'custom_input');
                await chooseChevronDown();
            }
            const desktop = await until(async () => {
                const state = await openMeasurement(editor, 'frame');
                return state.featured && state.items.length === 2 && (!mayTestIcon || state.customIcon)
                    && state.pointer?.thickness === '3px' && state.pointer.fill === state.panelFill
                    && state.pointer.outline === state.panelOutline && state;
            }, 'Featured Mega fixture missing');
            const rows = await saveExpected();
            assert.equal(rows.dropdown.dropdown_type, 'mega');
            assert.equal(rows.dropdown.mega_layout, 'featured');
            assert.equal(JSON.parse(rows.dropdown.config_json).dropdown.arrow_color, null);
            assert.equal(JSON.parse(rows.dropdown.config_json).dropdown.arrow_border_color, null);
            assert.equal(JSON.parse(rows.dropdown.config_json).dropdown.arrow_border_width, 3);
            if (mayTestIcon) assert.equal(JSON.parse(rows.dropdown.config_json).dropdown.toggle_icon_custom, '<i class="fas fa-chevron-down"></i>');
            assert.equal(JSON.parse(rows.dropdown.config_json).units.width, 'rem');
            assert.ok(result.saves.at(-1).version && result.saves.at(-1).version !== result.saves.at(-2).version, 'Save did not use a fresh dropdown version');
            const desktopPages = await comparePages(desktop);
            await edit('device', 'mobile');
            const mobile = await openMeasurement(editor, 'frame');
            assert.equal(mobile.viewport[0], 430);
            assert.ok(mobile.menu.left >= -1 && mobile.menu.right <= mobile.viewport[0] + 1, JSON.stringify(mobile.menu));
            const mobilePages = await comparePages(mobile);
            return { width, desktopPages, mobilePages, customIcon: desktop.customIcon };
        });
    }
} catch (error) {
    result.failure = error.message;
} finally {
    if (socket?.readyState === WebSocket.OPEN) {
        await Promise.race([send('browser.close').catch(() => {}), wait(1500)]);
        socket.close();
    }
    const closed = await Promise.race([browserExit.then(() => true), wait(1800, false)]);
    if (!closed) browser.kill();
    const stopped = closed || await Promise.race([browserExit.then(() => true), wait(1800, false)]);
    for (const item of pending.values()) clearTimeout(item.timer);
    try {
        if (stopped) {
            const path = await realpath(profile);
            assert.equal(dirname(path), artifactBackups);
            assert.match(basename(path), /^firefox-profile-menu-live-/);
            await rm(path, { recursive: true, maxRetries: 4, retryDelay: 200 });
        } else {
            result.errors.push('Firefox process still open; test profile retained in ignored backups.');
        }
    } catch (error) {
        result.errors.push('Browser profile cleanup: ' + error.message);
    }
    try {
        if (liveSave && journal.length) result.restoration = database('restore', backupPath, journalPath);
        assert.deepEqual(readRows(), original, 'Stored rows no longer exactly match initial state');
        result.restoration ??= 'Initial rows verified.';
    } catch (error) {
        result.restoration = 'Failed guarded restore. Original backup retained. ' + error.message;
        result.failure = result.failure ?? 'Database restoration could not be verified';
    }
    console.log(JSON.stringify(result, null, 2));
    if (result.failure || result.checks.some(item => !item.passed)) process.exitCode = 1;
}
