import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const qaRoot = fileURLToPath(new URL('.', import.meta.url));
const profile = await mkdtemp(join(qaRoot, 'firefox-profile-'));
const file = new URL('../header-navigation-preview.html', import.meta.url).href;
const executable = process.env.PHOENIX_PREVIEW_FIREFOX ?? 'C:/Program Files/Mozilla Firefox/firefox.exe';
const firefox = spawn(executable, ['-headless', '-no-remote', '-profile', profile, '--remote-debugging-port', '0', '-url', file], {
    windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
});
const result = { file, checks: {}, network: [], errors: [] };
const childExit = once(firefox, 'exit');
let bidi;
let context;

async function commandPort() {
    return await new Promise((resolve, reject) => {
        let log = '';
        const timeout = setTimeout(() => reject(new Error('Firefox did not expose WebDriver BiDi')), 20000);
        const monitor = chunk => {
            log += String(chunk);
            const port = log.match(/WebDriver BiDi listening on ws:\/\/127\.0\.0\.1:(\d+)/)?.[1];
            if (port) {
                clearTimeout(timeout);
                resolve(port);
            }
        };
        firefox.stdout.on('data', monitor);
        firefox.stderr.on('data', monitor);
        firefox.on('error', error => {
            clearTimeout(timeout);
            reject(error);
        });
    });
}

async function connect(port) {
    const socket = new WebSocket('ws://127.0.0.1:' + port + '/session');
    await once(socket, 'open');
    let nextId = 0;
    const pending = new Map();
    socket.addEventListener('message', event => {
        const message = JSON.parse(event.data);
        if (message.type === 'event') {
            if (message.method === 'log.entryAdded' && message.params.level === 'error') result.errors.push(message.params.text);
            if (message.method === 'network.beforeRequestSent' && /^https?:/.test(message.params.request.url)) {
                result.network.push(message.params.request.url);
            }
            return;
        }
        const callback = pending.get(message.id);
        if (!callback) return;
        clearTimeout(callback.timer);
        pending.delete(message.id);
        if (message.type === 'error') callback.reject(new Error(callback.method + ': ' + message.error + ' ' + message.message));
        else callback.resolve(message.result);
    });
    return {
        send(method, params = {}) {
            return new Promise((resolve, reject) => {
                const id = ++nextId;
                const timer = setTimeout(() => {
                    pending.delete(id);
                    reject(new Error(method + ' timed out'));
                }, 16000);
                pending.set(id, { resolve, reject, timer, method });
                socket.send(JSON.stringify({ id, method, params }));
            });
        },
        close: () => socket.close(),
    };
}

async function evaluate(expression) {
    const response = await bidi.send('script.evaluate', {
        expression: 'JSON.stringify((' + expression + ') ?? null)', target: { context }, awaitPromise: true,
    });
    if (response.type !== 'success') throw new Error(response.exceptionDetails.text + ' in ' + expression.slice(0, 180));
    return JSON.parse(response.result.value);
}

async function waitFor(expression, label) {
    for (let attempt = 0; attempt < 100; attempt++) {
        if (await evaluate(expression)) return;
        await sleep(60);
    }
    throw new Error(label);
}

const quote = JSON.stringify;
const element = selector => 'document.querySelector(' + quote(selector) + ')';
const frame = 'document.getElementById("headerPreviewPage")';
const home = frame + '.contentDocument';
const header = home + '.querySelector("header.ph-fe-header")';
const viewport = frame + '.contentWindow';
const css = (property, node = header) => viewport + '.getComputedStyle(' + node + ').getPropertyValue(' + quote(property) + ').trim()';
const click = selector => evaluate(element(selector) + '.click()');
const tab = name => click('[data-inspector-tab="' + name + '"]');
const choose = (name, value) => click('[data-control="' + name + '"] [data-value="' + value + '"]');
const device = name => click('[data-preview-device="' + name + '"]');
const optionSummary = '.header-preview-options > summary';

async function setField(id, value) {
    await evaluate(`(() => {
        const field = document.getElementById(${quote(id)});
        if (field.type === 'checkbox') field.checked = ${quote(value)};
        else field.value = ${quote(value)};
        field.dispatchEvent(new Event('input', { bubbles: true }));
        field.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
}

async function key(value) {
    await bidi.send('input.performActions', {
        context, actions: [{ type: 'key', id: 'keyboard', actions: [{ type: 'keyDown', value }, { type: 'keyUp', value }] }],
    });
}

async function screenshot(name) {
    await sleep(240);
    const image = await bidi.send('browsingContext.captureScreenshot', { context, origin: 'viewport' });
    await writeFile(new URL(name, import.meta.url), Buffer.from(image.data, 'base64'));
}

try {
    bidi = await connect(await commandPort());
    const session = await bidi.send('session.new', { capabilities: {} });
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    const { contexts } = await bidi.send('browsingContext.getTree', {});
    context = contexts.find(entry => entry.url === file)?.context ?? contexts[0]?.context;
    assert.ok(context, 'Firefox created the preview tab');
    await bidi.send('session.subscribe', { events: ['log.entryAdded', 'network.beforeRequestSent'], contexts: [context] });
    await bidi.send('browsingContext.navigate', { context, url: file, wait: 'complete' });
    await bidi.send('browsingContext.setViewport', { context, viewport: { width: 1600, height: 1000 }, devicePixelRatio: 1 });
    await waitFor(frame + '.dataset.previewState === "ready"', 'The local homepage preview should render');
    await waitFor(home + '.querySelector(".splide.is-initialized") !== null', 'The captured homepage slider should render');
    await evaluate('Promise.all([document.fonts.ready, ' + home + '.fonts.ready]).then(() => true)');
    await waitFor(home + '.images[0].naturalWidth > 0', 'The current homepage images are embedded');
    assert.equal(await evaluate('document.querySelectorAll("#headerNavigationEditor input, #headerNavigationEditor select").length'), 59);
    assert.equal(await evaluate('document.querySelectorAll("#headerNavigationEditor .segmented").length'), 7);
    assert.equal(await evaluate(viewport + '.innerWidth'), 1440);
    await waitFor(css('color', home + '.querySelector(".ph-fe-link")') + ' === "rgb(16, 24, 40)"', 'Initial transparent text finishes transitioning to dark');
    result.checks.initial = { controls: 59, segmentedGroups: 7, homepageMedia: true, rendererReady: true };
    await screenshot('firefox-desktop.png');

    await evaluate(element(optionSummary) + '.focus()');
    await key('\uE007');
    await waitFor(element(optionSummary) + '.parentElement.open', 'Enter opens Preview options');
    assert.equal(await evaluate('getComputedStyle(' + element(optionSummary) + ', "::after").content'), '""');
    assert.equal(await evaluate('getComputedStyle(' + element(optionSummary) + ', "::after").borderBottomStyle'), 'solid');
    assert.equal(await evaluate(element(optionSummary) + '.getBoundingClientRect().height'), 40);
    await screenshot('firefox-options.png');
    assert.match(await evaluate('getComputedStyle(' + element(optionSummary) + ', "::after").transform'), /^matrix\(-/);
    await key('\uE004');
    assert.equal(await evaluate('document.activeElement.id'), 'headerPreviewCondition');
    await key('\uE00C');
    assert.equal(await evaluate(element(optionSummary) + '.parentElement.open'), false);
    assert.equal(await evaluate('document.activeElement === ' + element(optionSummary)), true);
    result.checks.keyboardAndChevron = true;

    await evaluate(element('[data-inspector-tab="style"]') + '.focus()');
    await key('\uE014');
    assert.equal(await evaluate(element('[data-inspector-tab="advanced"]') + '.getAttribute("aria-selected")'), 'true');
    await key('\uE011');
    assert.equal(await evaluate(element('[data-inspector-tab="layout"]') + '.getAttribute("aria-selected")'), 'true');
    await screenshot('firefox-layout.png');
    await choose('containerMode', 'fluid');
    await choose('logoPosition', 'center');
    await choose('menuPosition', 'center');
    await waitFor(home + '.querySelector(".container-fluid.ph-fe-header-container .ph-fe-menu-split-before") !== null', 'Centered split layout');
    await setField('headerHeightUnit', 'px');
    await setField('headerHeight', '96');
    await waitFor(css('--ph-fe-header-height') + ' === "96px"', 'Height updates before Save');
    await setField('containerMarginUnit', 'px');
    await setField('containerMarginTop', '20');
    await waitFor(css('--ph-fe-container-margin-top') + ' === "20px"', 'Desktop baseline margin updates');
    await device('tablet');
    await waitFor(viewport + '.innerWidth === 820', 'Tablet viewport');
    await device('mobile');
    await waitFor(viewport + '.innerWidth === 430', 'Mobile viewport');
    await setField('containerMarginUnit', 'px');
    await setField('containerMarginTop', '9');
    await waitFor(css('--ph-fe-container-margin-top') + ' === "9px"', 'Mobile margin can differ');
    await evaluate(home + '.querySelector(".navbar-toggler").click()');
    await waitFor(home + '.querySelector("#frontendHeaderMenu.show") !== null', 'Bootstrap mobile navigation expands');
    await screenshot('firefox-mobile.png');
    await device('desktop');
    await waitFor(viewport + '.innerWidth === 1440 && ' + css('--ph-fe-container-margin-top') + ' === "20px"', 'Desktop margin after returning from mobile');
    result.checks.layoutAndResponsive = true;

    await tab('style');
    await click('#headerBg');
    await waitFor('document.querySelector(".clr-picker.clr-open") !== null', 'Color picker opens in Firefox');
    await key('\uE00C');
    await setField('headerBg', '#23506a');
    await setField('linkColor', '#243a52');
    await setField('headerMenuState', 'hover');
    await setField('linkHover', '#32534d');
    await waitFor(css('--ph-fe-header-background') + ' === "#23506a" && ' + css('--ph-fe-link-hover') + ' === "#32534d"', 'Colors update live');
    await evaluate(home + '.querySelector("[data-bs-toggle=dropdown]").click()');
    await waitFor(home + '.querySelector(".dropdown-menu.show") !== null', 'Existing frontend dropdown opens');
    await setField('headerBg', '#34516c');
    await waitFor(css('--ph-fe-header-background') + ' === "#34516c"', 'Draft color refresh');
    assert.ok(await evaluate(home + '.querySelector(".dropdown-menu.show") !== null'));
    await evaluate(home + '.querySelector("[data-bs-toggle=dropdown]").click()');
    result.checks.colorAndExistingDropdown = true;

    await tab('advanced');
    await choose('headerBehavior', 'sticky');
    await setField('stickyOffsetTop', '12');
    await setField('marginAfterScrollEnabled', true);
    await setField('containerMarginAfterScrollUnit', 'px');
    await setField('containerMarginAfterScrollTop', '6');
    await click(optionSummary);
    await setField('headerPreviewSimulation', true);
    await evaluate(viewport + '.scrollTo({top:25, behavior:"instant"})');
    await waitFor(header + '.getBoundingClientRect().top === 55', 'Sticky follows the simulated bar before it sticks');
    await choose('headerBehavior', 'fixed');
    await waitFor(css('position') + ' === "fixed" && ' + header + '.getBoundingClientRect().top === 0', 'Fixed stays at the top');
    await choose('headerBehavior', 'sticky');
    await setField('headerPreviewCondition', '50');
    await waitFor(css('position') + ' === "sticky" && ' + header + '.getBoundingClientRect().top === 12', 'Sticky offset after scrolling');
    await waitFor(css('margin-top', home + '.querySelector(".ph-fe-header-container")') + ' === "6px"', 'Custom margin after scroll');
    await screenshot('firefox-scroll.png');
    await click('#resetPreview');
    assert.equal(await evaluate(viewport + '.scrollY'), 0);
    result.checks.scrollModes = true;

    await setField('headerNavigationActive', false);
    await waitFor(header + '.classList.contains("bg-body-tertiary")', 'Header activation responds');
    await setField('headerNavigationActive', true);
    await waitFor(header + '.hasAttribute("data-header-navigation")', 'Configured header restores');
    await click('#saveHeaderNavigation');
    await waitFor(element('#headerNavigationSaveStatus') + '.textContent.includes("Saved for this preview")', 'Save completed locally');
    await tab('style');
    await setField('headerBg', '#234321');
    await waitFor(css('--ph-fe-header-background') + ' === "#234321"', 'A new draft can be made after local Save');
    await click('.mock-topbar-actions [data-header-editor-exit]');
    await waitFor(element('#headerEditorExitDialog') + '.open', 'Cancel opens the dirty change dialog');
    await click('#headerEditorKeepEditing');
    assert.equal(await evaluate(element('#headerEditorExitDialog') + '.open'), false);
    await click('.mock-topbar-actions [data-header-editor-exit]');
    await click('#headerEditorDiscard');
    await waitFor(css('--ph-fe-header-background') + ' === "#34516c"', 'Discard restores the local saved settings');
    result.checks.localSaveAndCancel = true;

    await bidi.send('browsingContext.setViewport', { context, viewport: { width: 430, height: 930 }, devicePixelRatio: 1 });
    await device('mobile');
    await waitFor(viewport + '.innerWidth === 430 && innerWidth === 430', 'Responsive editor window');
    const narrow = await evaluate(`(() => {
        const toolbar = document.querySelector('.preview-toolbar-actions').getBoundingClientRect();
        const options = document.querySelector('.header-preview-options > summary').getBoundingClientRect();
        const labels = [...document.querySelectorAll('.preview-device-button > span')];
        return {
            width: document.documentElement.scrollWidth,
            toolbarRight: toolbar.right,
            optionsRight: options.right,
            visibleDeviceLabels: labels.filter(label => getComputedStyle(label).display !== 'none').length,
        };
    })()`);
    assert.equal(narrow.width, 430);
    assert.ok(narrow.optionsRight <= 430 && narrow.toolbarRight <= 430);
    assert.equal(narrow.visibleDeviceLabels, 3);
    result.checks.narrowEditor = narrow;
    await screenshot('firefox-narrow-editor.png');
    assert.deepEqual(result.network, []);
    assert.deepEqual(result.errors, []);
    result.passed = true;
    console.log(JSON.stringify(result, null, 2));
} catch (error) {
    result.failure = error.message;
    console.error(JSON.stringify(result, null, 2));
    process.exitCode = 1;
} finally {
    await writeFile(new URL('firefox-results.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
    if (bidi) {
        await Promise.race([bidi.send('browser.close').catch(() => {}), sleep(2000)]);
        bidi.close();
    }
    const closed = await Promise.race([childExit.then(() => true, () => true), sleep(2000, false)]);
    if (!closed) firefox.kill();
    const resolvedProfile = await realpath(profile);
    if (dirname(resolvedProfile) === await realpath(qaRoot) && basename(resolvedProfile).startsWith('firefox-profile-')) {
        await rm(resolvedProfile, { recursive: true, maxRetries: 3, retryDelay: 200 }).catch(() => {});
    }
}
