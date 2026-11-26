import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const folder = fileURLToPath(new URL('.', import.meta.url));
const run = process.argv[2] ?? 'after';
assert.match(run, /^[a-z0-9-]+$/);
const output = join(folder, run);
await mkdir(output, { recursive: false });
const approved = new URL('../../header-navigation-interactive-preview-20261126/header-navigation-preview.html', import.meta.url).href;
const editor = 'https://laravel-13-phoenix.aruna/awesome_admin/header-navigation';
const profile = await mkdtemp(join(folder, 'firefox-profile-'));
const executable = process.env.PHOENIX_PREVIEW_FIREFOX ?? 'C:/Program Files/Mozilla Firefox/firefox.exe';
const browser = spawn(executable, ['-headless', '-no-remote', '-profile', profile, '--remote-debugging-port', '0', '-url', approved], {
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
        expression: 'JSON.stringify((' + expression + ') ?? null)', target: { context }, awaitPromise: true,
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

function readUI() {
    const round = value => Math.round(value * 1000) / 1000;
    const selectors = {
        topbar: '.header-editor-topbar',
        title: '.mock-title',
        save: '#saveHeaderNavigation',
        inspector: '.mock-control-pane',
        activeTab: '.inspector-tab.is-active',
        inspectorPanel: '.inspector-tab-panel.is-active',
        heading: '.inspector-tab-panel.is-active .header-inspector-heading',
        row: '.inspector-tab-panel.is-active .header-property-row',
        accordion: '.inspector-tab-panel.is-active details:not([hidden]) > summary',
        canvas: '.preview-card',
        toolbar: '.preview-toolbar',
        toolbarCopy: '.preview-toolbar-copy',
        scale: '#previewScaleStatus',
        devices: '.preview-device-switcher',
        desktop: '[data-preview-device="desktop"]',
        tablet: '[data-preview-device="tablet"]',
        mobile: '[data-preview-device="mobile"]',
        options: '.header-preview-options > summary',
        optionsPanel: '.header-preview-options-panel',
        scroll: '#headerPreviewCondition',
        reset: '#resetPreview',
        frame: '#previewFrame',
    };
    const properties = [
        'display', 'backgroundColor', 'borderTopColor', 'borderBottomColor', 'borderRadius',
        'color', 'fontFamily', 'fontSize', 'fontWeight', 'gap', 'padding', 'minHeight', 'borderWidth',
    ];
    const elements = {};
    for (const [key, selector] of Object.entries(selectors)) {
        const node = document.querySelector(selector);
        if (!node || node.getClientRects().length === 0) continue;
        const panel = node.closest('.header-preview-options-panel');
        if (panel && !panel.parentElement.open) continue;
        const style = getComputedStyle(node);
        const { x, y, width, height } = node.getBoundingClientRect();
        elements[key] = {
            box: [x, y, width, height].map(round),
            style: Object.fromEntries(properties.map(prop => [prop, style[prop]])),
        };
        if (key === 'options' || key === 'accordion') {
            const arrow = getComputedStyle(node, '::after');
            elements[key].arrow = [arrow.content, arrow.width, arrow.height, arrow.borderBottomStyle, arrow.transform];
            elements[key].expanded = node.getAttribute('aria-expanded');
            if (key === 'options') elements[key].control = node.getAttribute('aria-controls');
        }
    }
    const layout = document.querySelector('#headerNavigationLayoutPanel.is-active');
    const sizingRows = layout ? [...layout.querySelectorAll('.box-control, .header-setting-panel > .mb-3')].map(node => {
        const { x, y, width, height } = node.getBoundingClientRect();
        const label = node.querySelector('label');
        return { label: label?.textContent.trim() ?? '', box: [x, y, width, height].map(round) };
    }) : [];
    return {
        elements,
        sizingRows,
        inputCount: document.querySelectorAll('#headerNavigationEditor input, #headerNavigationEditor select').length,
        scaleInToolbar: Boolean(document.getElementById('previewScaleStatus').closest('.preview-toolbar-copy')),
        scaleText: document.getElementById('previewScaleStatus').textContent,
        deviceLabels: [...document.querySelectorAll('.preview-device-button > span')].map(node => getComputedStyle(node).display),
        documentWidth: document.documentElement.scrollWidth,
    };
}

async function capture(side, key) {
    await sleep(250);
    const page = await evaluate('(' + readUI.toString() + ')()');
    const screenshot = await send('browsingContext.captureScreenshot', { context, origin: 'viewport' });
    await writeFile(join(output, side + '-' + key + '.png'), Buffer.from(screenshot.data, 'base64'));
    result.pages[side][key] = page;
}

async function sample(side) {
    result.pages[side] = {};
    await send('browsingContext.activate', { context });
    await capture(side, 'desktop');
    await focus(options);
    await key('\uE007');
    await waitFor(finder(options) + '.parentElement.open', 'Keyboard should open Preview options');
    await capture(side, 'options');
    await key('\uE004');
    assert.equal(await evaluate('document.activeElement.id'), 'headerPreviewCondition');
    await key('\uE00C');
    assert.equal(await evaluate(finder(options) + '.parentElement.open'), false);
    assert.equal(await evaluate('document.activeElement === ' + finder(options)), true);
    await evaluate('document.activeElement.blur()');

    await click('[data-inspector-tab="layout"]');
    await click('#headerNavigationLayoutPanel details:not([hidden]) > summary');
    await capture(side, 'layout');
    await click('[data-inspector-tab="advanced"]');
    await capture(side, 'behavior');
    await click('[data-inspector-tab="style"]');
    await viewport(430, 930);
    await click('[data-preview-device="mobile"]');
    await waitFor(previewFrame + '.contentWindow.innerWidth === 430', 'Mobile canvas viewport');
    await capture(side, 'narrow');
}

function collectDifferences(expected, actual, path) {
    if (JSON.stringify(expected) === JSON.stringify(actual)) return;
    if (expected && actual && typeof expected === 'object' && typeof actual === 'object') {
        for (const key of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
            collectDifferences(expected[key], actual[key], path + '.' + key);
        }
        return;
    }
    result.differences.push({ path, expected, actual });
}

try {
    await connect();
    const session = await send('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } });
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    const { contexts } = await send('browsingContext.getTree');
    context = contexts.find(tab => tab.url === approved)?.context ?? contexts[0].context;
    await navigate(approved);
    await viewport(1600, 1000);
    await waitPreview();
    const approvedConfig = await evaluate('window.headerNavigationEditorOptions.config');
    await sample('approved');

    ({ context } = await send('browsingContext.create', { type: 'tab' }));
    await login();
    await viewport(1600, 1000);
    await send('session.subscribe', { events: ['log.entryAdded'], contexts: [context] });
    await waitPreview();
    result.storedTransparency = await evaluate('window.headerNavigationEditorOptions.config.behavior.transparent_color_mode');
    await evaluate(`(() => {
        applyStoredConfig(${JSON.stringify(approvedConfig)});
        updateAll();
        setSaveStatus('ready', 'Ready');
    })()`);
    await waitFor(`(() => {
        const frame = ${previewFrame};
        const header = frame.contentDocument.querySelector('header.ph-fe-header');
        return frame.dataset.previewState === 'ready' &&
            frame.contentWindow.getComputedStyle(header).getPropertyValue('--ph-fe-transparent-header-text').trim() ===
                ${JSON.stringify(approvedConfig.colors.transparent.header_text)};
    })()`, 'The live renderer did not apply the approved sample as a draft');
    await sample('live');
    for (const [state, reference] of Object.entries(result.pages.approved)) {
        collectDifferences(reference, result.pages.live[state], state);
    }
    result.passed = result.differences.length === 0 && result.errors.length === 0;
    console.log(JSON.stringify({
        browser: result.browser,
        states: Object.keys(result.pages.live),
        differences: result.differences.length,
        sampleDifferences: result.differences.slice(0, 8),
        errors: result.errors,
        storedTransparency: result.storedTransparency,
        passed: result.passed,
    }, null, 2));
    if (!result.passed) process.exitCode = 1;
} catch (error) {
    result.failure = String(error.message).split('\n')[0];
    console.error(result.failure);
    process.exitCode = 1;
} finally {
    await writeFile(join(output, 'firefox-parity.json'), JSON.stringify(result, null, 2) + '\n');
    if (socket?.readyState === WebSocket.OPEN) {
        await Promise.race([send('browser.close').catch(() => {}), sleep(2000)]);
        socket.close();
    }
    const didClose = await Promise.race([closed.then(() => true, () => true), sleep(2000, false)]);
    if (!didClose) browser.kill();
    const resolved = await realpath(profile);
    if (dirname(resolved) === await realpath(folder) && basename(resolved).startsWith('firefox-profile-')) {
        await rm(resolved, { recursive: true, maxRetries: 3, retryDelay: 200 }).catch(() => {});
    }
}
