import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const qa = fileURLToPath(new URL('.', import.meta.url));
const backups = await realpath(fileURLToPath(new URL('../../backups/', import.meta.url)));
const profile = await mkdtemp(join(backups, 'firefox-profile-dropdown-pointer-'));
const local = 'https://laravel-13-phoenix.aruna';
const editorPath = '/awesome_admin/header-navigation';
const { PHOENIX_AUDIT_EMAIL: email, PHOENIX_AUDIT_PASSWORD: password, ...env } = process.env;
const rows = () => JSON.parse(execFileSync('php', [join(qa, 'stored-settings.php'), 'inspect'], { encoding: 'utf8' }));
const before = rows();
const result = { browser: '', checks: [], screenshots: [], errors: [] };
const browser = spawn(env.PHOENIX_PREVIEW_FIREFOX ?? 'C:/Program Files/Mozilla Firefox/firefox.exe',
    ['-headless', '-no-remote', '-profile', profile, '--remote-debugging-port', '0', '-url', 'about:blank'],
    { env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
const exit = once(browser, 'exit').catch(() => []);
const pending = new Map();
let socket;
let context;
let id = 0;

function port() {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Firefox BiDi listener failed to start')), 15000);
        let output = '';
        const inspect = chunk => {
            output += String(chunk);
            const matched = output.match(/WebDriver BiDi listening on ws:\/\/127\.0\.0\.1:(\d+)/);
            if (matched) {
                clearTimeout(timer);
                resolve(matched[1]);
            }
        };
        browser.stdout.on('data', inspect);
        browser.stderr.on('data', inspect);
        browser.once('error', error => { clearTimeout(timer); reject(error); });
    });
}

function send(method, params = {}) {
    return new Promise((resolve, reject) => {
        const request = ++id;
        const timer = setTimeout(() => {
            pending.delete(request);
            reject(new Error(method + ' timed out'));
        }, 20000);
        pending.set(request, { method, resolve, reject, timer });
        socket.send(JSON.stringify({ id: request, method, params }));
    });
}

async function call(fn, ...values) {
    const response = await send('script.callFunction', {
        functionDeclaration: '(async (...args) => JSON.stringify((await (' + fn.toString() + ')(...args)) ?? null))',
        target: { context },
        awaitPromise: true,
        arguments: values.map(value => ({ type: typeof value, value })),
    });
    if (response.type !== 'success') throw new Error(response.exceptionDetails.text);
    return JSON.parse(response.result.value);
}

async function until(read, condition) {
    for (let attempt = 0; attempt < 90; attempt++) {
        const state = await read();
        if (condition(state)) return state;
        await wait(110);
    }
    throw new Error('Timed out waiting for the dropdown state');
}

function pointer(iframe, parent) {
    const doc = iframe ? document.querySelector('#headerPreviewPage')?.contentDocument : document;
    if (!doc) return null;
    const view = doc.defaultView;
    const item = [...doc.querySelectorAll('[data-frontend-menu-parent]')].find(node => node.dataset.frontendMenuParent === parent);
    const trigger = item?.querySelector('.ph-fe-link');
    if (!trigger || !item.querySelector('.ph-fe-dropdown-menu')) return null;
    if (view.innerWidth < 992 && !doc.querySelector('.navbar-collapse')?.classList.contains('show')) {
        const collapse = doc.querySelector('.navbar-collapse');
        if (!collapse.classList.contains('collapsing')) doc.querySelector('.navbar-toggler')?.click();
        return null;
    }
    const menu = item.querySelector('.ph-fe-dropdown-menu.show');
    if (!menu) {
        trigger.click();
        return null;
    }
    const style = view.getComputedStyle(menu, '::before');
    const menuStyle = view.getComputedStyle(menu);
    const box = menu.getBoundingClientRect();
    return {
        visible: box.width > 0 && box.height > 0,
        width: box.width, left: box.left, right: box.right, viewport: view.innerWidth,
        type: menu.classList.contains('ph-fe-mega-menu') ? 'mega' : 'bootstrap',
        pointer: menu.classList.contains('ph-fe-dropdown-has-arrow'),
        content: style.content,
        size: style.width,
        position: style.position,
        top: style.top,
        anchor: style.left,
        border: [style.borderTopWidth, style.borderLeftWidth, style.borderTopColor, style.borderLeftColor],
        fill: style.backgroundColor,
        panelFill: menuStyle.backgroundColor,
        transform: style.transform,
    };
}

const measure = iframe => call(pointer, iframe, before.parent);
const navigate = path => send('browsingContext.navigate', { context, url: local + path, wait: 'complete' });
const viewport = (width, height) => send('browsingContext.setViewport', { context, viewport: { width, height }, devicePixelRatio: 1 });
const screenshot = async name => {
    const capture = await send('browsingContext.captureScreenshot', { context, origin: 'viewport' });
    const file = 'firefox-dropdown-pointer-' + Date.now() + '-' + name + '.png';
    await writeFile(join(qa, file), Buffer.from(capture.data, 'base64'), { flag: 'wx' });
    result.screenshots.push(file);
};

function verify(state, size) {
    assert.equal(state.position, 'absolute');
    assert.equal(Number.parseFloat(state.size), size);
    assert.equal(state.top, '0px');
    assert.equal(state.content, '""');
    assert.notEqual(state.transform, 'none');
    assert.equal(state.fill, state.panelFill);
    assert.deepEqual(state.border.slice(0, 2), ['1px', '1px']);
    assert.equal(state.border[2], state.border[3]);
    assert.notEqual(state.border[2], state.fill);
    assert.notEqual(state.border[2], 'transparent');
    assert.notEqual(state.border[2], 'rgba(0, 0, 0, 0)');
    assert.ok(Number.parseFloat(state.anchor) >= 0 && Number.parseFloat(state.anchor) <= state.width + 1, JSON.stringify(state));
    assert.ok(state.left >= -1 && state.right <= state.viewport + 1, JSON.stringify(state));
}

try {
    socket = new WebSocket('ws://127.0.0.1:' + await port() + '/session');
    await once(socket, 'open');
    socket.addEventListener('message', event => {
        const message = JSON.parse(event.data);
        if (message.type === 'event') {
            if (message.method === 'log.entryAdded' && message.params.level === 'error') result.errors.push(message.params.text);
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
    context = (await send('browsingContext.getTree')).contexts[0].context;
    await send('session.subscribe', { events: ['log.entryAdded'], contexts: [context] });
    const stored = JSON.parse(before.dropdown.config_json).dropdown;
    assert.equal(stored.show_arrow, true);
    for (const width of [1440, 430]) {
        await viewport(width, 900);
        await navigate('/home');
        const state = await until(() => measure(false), value => value?.visible && value.pointer);
        verify(state, stored.arrow_size);
        result.checks.push({ label: '/home', ...state });
        if (width === 1440) await screenshot('home-desktop');
    }
    if (email && password) {
        await viewport(1680, 1000);
        const target = editorPath + '?tab=menu&parent=' + encodeURIComponent(before.parent);
        await navigate(target);
        if (await call(() => location.pathname) === '/auth/login') {
            await call((email, password) => {
                const form = document.querySelector('form[action$="/auth/login"]');
                form.elements.email.value = email;
                form.elements.password.value = password;
                setTimeout(() => form.querySelector('[type="submit"]').click(), 20);
            }, email, password);
            await until(() => call(() => location.pathname), value => value !== '/auth/login');
            await navigate(target);
        }
        await until(() => call(() => document.querySelector('#headerPreviewPage')?.dataset.previewState), value => value === 'ready');
        const desktop = await until(() => measure(true), value => value?.visible && value.pointer);
        verify(desktop, stored.arrow_size);
        result.checks.push({ label: 'Live Preview Desktop Bootstrap', ...desktop });
        await screenshot('preview-desktop');
        const switchPointer = on => call(on => {
            const control = document.querySelector('[data-menu-field="show_arrow"]');
            if (control.checked !== on) control.click();
        }, on);
        await switchPointer(false);
        const hidden = await until(() => measure(true), value => value?.visible && !value.pointer);
        assert.notEqual(hidden.content, '""');
        result.checks.push({ label: 'Live Preview pointer off', ...hidden });
        await switchPointer(true);
        await call(() => {
            const radio = document.querySelector('[name="menu-dropdown-type"][value="mega"]');
            (radio.labels[0] ?? radio).click();
            document.querySelector('[data-preview-device="mobile"]').click();
        });
        const mobile = await until(() => measure(true), value => value?.visible && value.pointer && value.viewport === 430 && value.type === 'mega');
        verify(mobile, stored.arrow_size);
        result.checks.push({ label: 'Live Preview Mobile Mega', ...mobile });
        await screenshot('preview-mobile');
    } else {
        result.editor = 'Skipped (login environment unavailable).';
    }
} catch (error) {
    result.failure = error.message;
} finally {
    if (socket?.readyState === WebSocket.OPEN) {
        await Promise.race([send('browser.close').catch(() => {}), wait(1500)]);
        socket.close();
    }
    const closed = await Promise.race([exit.then(() => true), wait(1800, false)]);
    if (!closed) browser.kill();
    if (closed || await Promise.race([exit.then(() => true), wait(1800, false)])) {
        const original = await realpath(profile);
        assert.equal(dirname(original), backups);
        assert.match(basename(original), /^firefox-profile-dropdown-pointer-/);
        await rm(original, { recursive: true, maxRetries: 3, retryDelay: 200 });
    }
    result.rowsUnchanged = JSON.stringify(before) === JSON.stringify(rows());
    console.log(JSON.stringify(result, null, 2));
    if (result.failure || !result.rowsUnchanged) process.exitCode = 1;
}
