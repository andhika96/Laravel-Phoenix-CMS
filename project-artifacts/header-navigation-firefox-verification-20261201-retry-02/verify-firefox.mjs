import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const folder = await realpath(fileURLToPath(new URL('.', import.meta.url)));
const backupRoot = await realpath(join(folder, '..', 'backups'));
const helper = join(folder, '..', 'header-navigation-menu-integration-20261127', 'qa', 'stored-settings.php');
const site = 'https://laravel-13-phoenix.aruna';
const editorPath = '/awesome_admin/header-navigation';
const newIcon = 'fas fa-chevron-down';
const iconMarkup = '<i class="' + newIcon + '"></i>';
const { PHOENIX_AUDIT_EMAIL: email, PHOENIX_AUDIT_PASSWORD: password, ...environment } = process.env;
assert.equal(environment.PHOENIX_ALLOW_REAL_SAVE, '1');
const database = (...args) => execFileSync('php', [helper, ...args], { env: environment, encoding: 'utf8' }).trim();
const currentRows = () => JSON.parse(database('inspect'));
const original = currentRows();
const originalDropdown = JSON.parse(original.dropdown.config_json);
assert.equal(Boolean(original.header.is_active), true);
assert.equal(original.dropdown.dropdown_type, 'bootstrap');
assert.ok(!originalDropdown.dropdown.toggle_icon_path, 'A stored upload would need separate file restoration');
assert.notEqual(originalDropdown.dropdown.toggle_icon_custom, iconMarkup);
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
    await viewport(editor);
}

const viewport = context => send('browsingContext.setViewport', {
    context, viewport: { width: report.viewport[0], height: report.viewport[1] }, devicePixelRatio: 1,
});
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

const selector = '#menuIconLibraryGrid [data-icon-id="solid:chevron-down"]';
async function openPicker() {
    await editorClick('#menuOpenIconLibrary');
    await until(() => inEditor(() => document.querySelector('#menuIconLibrary')?.open
        && !!document.querySelector('#menuIconLibraryGrid [data-icon-id]')), 'Icon Library did not load');
    await setValue('#menuIconLibrarySearch', 'chevron-down');
    await until(() => inEditor(query => !!document.querySelector(query), selector), 'Chevron Down did not appear in search');
}

function menuIcon(context, frame) {
    return dom(context, (code, embedded) => {
        const doc = embedded ? document.querySelector('#headerPreviewPage')?.contentDocument : document;
        const item = doc?.querySelector('[data-frontend-menu-parent="' + code + '"]');
        const icon = item?.querySelector('.dropdown-toggle .ph-fe-toggle-icon :is(svg, i)');
        if (!icon) return null;
        const rect = icon.getBoundingClientRect();
        const style = doc.defaultView.getComputedStyle(icon, '::before');
        return {
            tag: icon.localName, className: icon.getAttribute('class'),
            prefix: icon.getAttribute('data-prefix'), iconName: icon.getAttribute('data-icon'),
            hasVectorPath: !!icon.querySelector('path[d]'),
            text: item.querySelector('.dropdown-toggle').innerText.trim(),
            glyph: style.content, font: style.fontFamily, fontStatus: doc.fonts.status,
            size: [rect.width, rect.height], model: item.querySelector('.ph-fe-bootstrap-dropdown')?.dataset.dropdownModel,
        };
    }, original.parent, frame);
}

async function assertIcon(context, frame, label) {
    let observed;
    const icon = await until(async () => {
        observed = await menuIcon(context, frame);
        if (observed?.tag === 'svg' && observed.prefix === 'fas' && observed.iconName === 'chevron-down') return observed;
        if (observed?.tag === 'i' && observed.className === newIcon && observed.fontStatus === 'loaded') return observed;
        return false;
    }, label + ' did not render the new icon').catch(error => {
        throw new Error(error.message + '; observed ' + JSON.stringify(observed));
    });
    assert.equal(icon.text, 'About Us');
    assert.ok(icon.size.every(value => value > 0));
    assert.equal(icon.model, originalDropdown.bootstrap.model);
    if (icon.tag === 'svg') {
        assert.ok(icon.hasVectorPath);
    } else {
        assert.equal(icon.glyph.replaceAll('"', ''), '\uf078');
        assert.match(icon.font, /Font Awesome/i);
    }
    return icon;
}
async function screenshot(context, name, rectangle) {
    const clip = rectangle ? { clip: { type: 'box', ...rectangle } } : {};
    const snapshot = await send('browsingContext.captureScreenshot', { context, origin: 'viewport', ...clip });
    await writeFile(join(folder, name), Buffer.from(snapshot.data, 'base64'), { flag: 'wx' });
    return name;
}

// Wait for the rollback journal before passing the unchanged request to the real local server.
async function holdSave() {
    await inEditor(path => {
        const fetch = window.fetch;
        window.phoenixQaSave = null;
        window.fetch = function (resource, options) {
            const url = new URL(typeof resource === 'string' ? resource : resource.url, location.href);
            if (url.origin !== location.origin || url.pathname !== path || options?.method !== 'POST') {
                return fetch.call(window, resource, options);
            }
            window.fetch = fetch;
            if (!(options.body instanceof FormData) || [...options.body.values()].some(value => typeof value !== 'string')) {
                throw new Error('Expected a Save request without file uploads');
            }
            const payload = JSON.parse(options.body.get('payload'));
            return new Promise((resolve, reject) => {
                window.phoenixQaSave = { payload, resume: () => fetch.call(window, resource, options).then(resolve, reject) };
            });
        };
    }, editorPath);
}

async function verifyIconSave() {
    await setupMenu();
    const startupIcon = await inEditor(() => document.querySelector('[data-menu-field="toggle_icon_custom"]')?.value);
    assert.equal(startupIcon, originalDropdown.dropdown.toggle_icon_custom);
    await openPicker();
    await editorClick(selector);
    assert.equal(await inEditor(query => document.querySelector(query)?.getAttribute('aria-pressed'), selector), 'true');
    const picker = await screenshot(editor, 'icon-library-selection.png');
    await editorClick('#menuIconLibraryInsert');
    await assertIcon(editor, true, 'Live Preview');
    assert.deepEqual(currentRows(), original, 'Draft changed stored settings before Save');

    const backup = await mkdtemp(join(backupRoot, 'header-navigation-menu-live-'));
    const backupPath = join(backup, 'original-settings.json');
    const journalPath = join(backup, 'issued-saves.json');
    await writeFile(backupPath, JSON.stringify(original, null, 2) + '\n', { flag: 'wx' });
    report.restoration.backup = backup;
    let resumed = false;
    let frontend;
    try {
        await holdSave();
        await editorClick('#saveHeaderNavigation');
        const payload = await until(() => inEditor(() => {
            const status = document.querySelector('#headerNavigationSaveStatus');
            if (status?.classList.contains('is-failed')) throw new Error(status.textContent.trim());
            return window.phoenixQaSave?.payload;
        }), 'Could not capture the real Save request');
        assert.equal(payload.is_active, true);
        assert.deepEqual(payload.dropdown_changes.map(change => change.parent_code), [original.parent]);
        const [change] = payload.dropdown_changes;
        assert.equal(change.dropdown_type, original.dropdown.dropdown_type);
        assert.equal(change.config_json.dropdown.toggle_icon_type, 'custom_input');
        assert.equal(change.config_json.dropdown.toggle_icon_custom, iconMarkup);
        await writeFile(journalPath, JSON.stringify([payload], null, 2) + '\n', { flag: 'wx' });
        assert.deepEqual(currentRows(), original, 'Stored settings changed before the test Save');
        resumed = true;
        await inEditor(() => { window.phoenixQaSave.resume(); });
        const savedStatus = await until(() => inEditor(() => {
            const status = document.querySelector('#headerNavigationSaveStatus');
            if (status?.classList.contains('is-failed')) throw new Error(status.textContent.trim());
            return status?.classList.contains('is-success') && status.textContent.trim();
        }), 'Header Navigation did not report a successful Save');
        await until(() => report.requestStatuses.includes(200), 'A successful HTTP response for the real Save was not observed');
        const stored = currentRows();
        const saved = JSON.parse(stored.dropdown.config_json);
        assert.equal(saved.dropdown.toggle_icon_custom, iconMarkup);
        assert.equal(saved.dropdown.toggle_icon_type, 'custom_input');
        assert.deepEqual(saved.bootstrap, originalDropdown.bootstrap);
        assert.equal(stored.menuFingerprint, original.menuFingerprint);

        await send('browsingContext.reload', { context: editor, wait: 'complete' });
        await setupMenu();
        assert.equal(await inEditor(() => document.querySelector('[data-menu-field="toggle_icon_custom"]')?.value), iconMarkup);
        const reloaded = await assertIcon(editor, true, 'Reloaded editor');
        await openPicker();
        assert.equal(await inEditor(query => document.querySelector(query)?.getAttribute('aria-pressed'), selector), 'true');
        await editorClick('#menuIconLibraryClose');
        const editorProof = await screenshot(editor, 'editor-after-reload.png');

        ({ context: frontend } = await send('browsingContext.create', { type: 'tab' }));
        await viewport(frontend);
        const pages = [];
        for (const path of ['/home', '/article']) {
            await navigate(frontend, path);
            assert.equal(await dom(frontend, () => location.pathname), path);
            const icon = await assertIcon(frontend, false, path);
            const image = await screenshot(frontend, path.slice(1) + '-saved-icon.png', { x: 0, y: 0, width: 1440, height: 255 });
            pages.push({ path, icon, image });
        }
        return { savedStatus, storedIcon: saved.dropdown.toggle_icon_custom, picker, reloaded, editorProof, pages };
    } finally {
        if (resumed) report.restoration.message = database('restore', backupPath, journalPath);
        const after = currentRows();
        report.restoration.afterSha256 = fingerprint(after);
        assert.deepEqual(after, original, 'Post-test settings differ from the snapshot');
        if (frontend) await send('browsingContext.close', { context: frontend, promptUnload: false });
    }
}

const mouse = actions => send('input.performActions', {
    context: editor, actions: [{ type: 'pointer', id: 'test-mouse', parameters: { pointerType: 'mouse' }, actions }],
});
const move = (x, y) => ({ type: 'pointerMove', x: Math.round(x), y: Math.round(y) });
const press = value => send('input.performActions', {
    context: editor, actions: [{ type: 'key', id: 'test-keyboard', actions: [{ type: 'keyDown', value }, { type: 'keyUp', value }] }],
});

async function ensureForeground() {
    await send('browsingContext.activate', { context: editor });
    if (await inEditor(() => document.hasFocus())) {
        report.activation = { documentFocused: true };
        return;
    }
    const commands = [
        '$code = @"',
        'using System;',
        'using System.Runtime.InteropServices;',
        'public static class QaNativeWindow {',
        ' [DllImport("user32")] public static extern IntPtr GetForegroundWindow();',
        ' [DllImport("user32")] private static extern uint GetWindowThreadProcessId(IntPtr window, out uint pid);',
        ' [DllImport("user32")] private static extern bool AttachThreadInput(uint first, uint second, bool attach);',
        ' [DllImport("user32")] private static extern bool ShowWindowAsync(IntPtr window, int command);',
        ' [DllImport("user32")] private static extern bool BringWindowToTop(IntPtr window);',
        ' [DllImport("user32")] private static extern bool SetForegroundWindow(IntPtr window);',
        ' [DllImport("user32")] private static extern IntPtr SetActiveWindow(IntPtr window);',
        ' [DllImport("kernel32")] private static extern uint GetCurrentThreadId();',
        ' public static bool Activate(IntPtr window) {',
        '   uint fg = GetWindowThreadProcessId(GetForegroundWindow(), out _);',
        '   uint target = GetWindowThreadProcessId(window, out _);',
        '   uint current = GetCurrentThreadId();',
        '   bool input = fg != 0 && fg != current && AttachThreadInput(current, fg, true);',
        '   bool targetInput = target != 0 && target != current && target != fg && AttachThreadInput(current, target, true);',
        '   try {',
        '     ShowWindowAsync(window, 9);',
        '     BringWindowToTop(window);',
        '     SetForegroundWindow(window);',
        '     SetActiveWindow(window);',
        '   } finally {',
        '     if (targetInput) AttachThreadInput(current, target, false);',
        '     if (input) AttachThreadInput(current, fg, false);',
        '   }',
        '   return GetForegroundWindow() == window;',
        ' }',
        '}',
        '"@',
        'Add-Type -TypeDefinition $code',
        'if (-not $?) { exit 2 }',
        '$profilePath = $env:PHOENIX_QA_PROFILE_PATH',
        "$qaWindows = Get-CimInstance Win32_Process -Filter \"Name = 'firefox.exe'\" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePath) }",
        '$previous = [QaNativeWindow]::GetForegroundWindow().ToInt64()',
        '$targetWindow = 0',
        'foreach ($candidate in $qaWindows) {',
        '  $windowProcess = Get-Process -Id $candidate.ProcessId -ErrorAction SilentlyContinue',
        '  if ($windowProcess -and $windowProcess.MainWindowHandle -ne 0) {',
        '    $targetWindow = $windowProcess.MainWindowHandle.ToInt64()',
        '    [void][QaNativeWindow]::Activate($windowProcess.MainWindowHandle)',
        '    break',
        '  }',
        '}',
        '[ordered]@{ matchedProcesses=@($qaWindows).Count; previous=$previous; target=$targetWindow; foreground=[QaNativeWindow]::GetForegroundWindow().ToInt64() } | ConvertTo-Json -Compress',
    ].join('\n');
    const status = execFileSync('pwsh.exe', ['-NoProfile', '-NonInteractive', '-Command', commands], {
        env: { ...environment, PHOENIX_QA_PROFILE_PATH: profile }, timeout: 12000, windowsHide: true,
    });
    report.activation = JSON.parse(status.toString());
    await send('browsingContext.activate', { context: editor });
    report.activation.documentFocused = await inEditor(() => document.hasFocus());
}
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
    await navigate(editor, editorPath);
    await setupMenu();
    await ensureForeground();
    const point = await inEditor(() => {
        const summary = document.querySelector('#menuBootstrapSpacing > summary');
        if (summary.parentElement.open) summary.click();
        summary.scrollIntoView({ block: 'center' });
        const rect = summary.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    });
    await mouse([move(point.x, point.y), { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }, move(720, 16)]);
    await until(() => inEditor(() => document.querySelector('#menuBootstrapSpacing').open), 'Dropdown Spacing did not open');
    await setValue('[data-menu-spacing="panel_padding"] [data-menu-spacing-unit]', 'px');
    await setValue(field, '8');
    await inEditor(query => document.querySelector(query).closest('fieldset').scrollIntoView({ block: 'center', behavior: 'instant' }), field);
    const idle = await spinnerState();
    report.lastSpinnerState = idle;
    assert.equal(idle.focus || idle.hover, false);
    assert.equal(idle.appearance, 'textfield');
    const idleImage = await screenshot(editor, 'spacing-before-tab.png');
    const tabSequence = [];
    for (let step = 0; step < 6; step++) {
        await press('\uE004');
        const target = await inEditor(() => ({
            id: document.activeElement?.id, label: document.activeElement?.getAttribute('aria-label'),
        }));
        tabSequence.push(target);
        if (target.id === field.slice(1)) break;
    }
    const focused = await spinnerState(); report.lastSpinnerState = { idle, focused, tabSequence };
    assert.equal(focused.active, field.slice(1), JSON.stringify(tabSequence));
    assert.equal(focused.documentFocus, true);
    assert.equal(focused.focus, true);
    assert.equal(focused.focusVisible, true);
    assert.equal(focused.hover, false);
    assert.equal(focused.appearance, 'auto');
    assert.deepEqual(focused.row, idle.row, 'The spacing controls shifted when the spinner became visible');
    const focusImage = await screenshot(editor, 'spacing-after-keyboard-tab.png');
    await press('\uE013');
    const afterUp = (await spinnerState()).value;
    assert.equal(afterUp, '9');
    await press('\uE015');
    const afterDown = (await spinnerState()).value;
    assert.equal(afterDown, '8');
    assert.deepEqual(currentRows(), original, 'Keyboard changes must stay in the draft');
    return { tabSequence, idle, focused, values: [idle.value, afterUp, afterDown], idleImage, focusImage };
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
    await send('session.subscribe', { events: ['network.responseCompleted'], contexts: [editor] });
    await check('Icon Library Save, editor reload, /home and /article', verifyIconSave);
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
    if (report.failure || report.checks.length !== 2 || report.checks.some(item => !item.passed)) process.exitCode = 1;
}



