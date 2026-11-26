import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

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

async function screenshot(device) {
    await evaluate(`(async () => {
        const frame = ${previewFrame};
        const win = frame.contentWindow;
        await new Promise(resolve => win.requestAnimationFrame(() => win.requestAnimationFrame(resolve)));
        const header = frame.contentDocument.querySelector('.ph-fe-header');
        await Promise.allSettled(header.getAnimations({ subtree: true }).map(animation => animation.finished));
        return true;
    })()`);
    const shot = await send('browsingContext.captureScreenshot', { context, origin: 'viewport' });
    await writeFile(join(output, device + '.png'), Buffer.from(shot.data, 'base64'));
}

async function headerState() {
    return await evaluate(`(() => {
        const frame = document.getElementById('headerPreviewPage');
        const doc = frame.contentDocument;
        const win = frame.contentWindow;
        const header = doc.querySelector('header.ph-fe-header');
        const brand = header.querySelector('.ph-fe-brand');
        const body = win.getComputedStyle(doc.body);
        const logo = brand.getBoundingClientRect();
        const links = [...header.querySelectorAll('.ph-fe-navbar > li > .ph-fe-link')];
        const collisions = links.filter(link => {
            const box = link.getBoundingClientRect();
            return box.width > 0 && box.height > 0 && box.right > logo.left && box.left < logo.right && box.top < logo.bottom && box.bottom > logo.top;
        }).length;
        return { route: win.location.pathname, width: win.innerWidth, forest: body.backgroundImage.includes('trees-on-forest-at-daytime-1083515.jpg'),
            hero: doc.querySelector('.header-preview-hero h1').textContent.trim(), notes: doc.querySelectorAll('.header-preview-note').length,
            footer: !!doc.querySelector('.header-preview-journal-footer'), slider: !!doc.querySelector('#ph-app-coverimage, .splide'),
            active: links.find(link => link.classList.contains('active'))?.textContent.trim(),
            brandColor: win.getComputedStyle(brand).color, collisions, position: win.getComputedStyle(header).position };
    })()`);
}

const frameWindow = previewFrame + '.contentWindow';
const frameDoc = previewFrame + '.contentDocument';
const testHeader = frameDoc + '.querySelector("header.ph-fe-header")';
const phase = selector => waitFor(frameDoc + '.querySelector(' + JSON.stringify(selector) + ') !== null', 'Preview applied ' + selector);
const scroll = y => evaluate(frameWindow + '.scrollTo({top:' + y + ', behavior:"instant"})');
const position = () => evaluate('Math.round(' + testHeader + '.getBoundingClientRect().top)');
const outerFilter = () => frameWindow + '.getComputedStyle(' + testHeader + ').backdropFilter';
const condition = '#headerPreviewCondition';
const change = (selector, value) => evaluate(`(() => {
    const control = ${finder(selector)};
    control.value = ${JSON.stringify(value)};
    control.dispatchEvent(new Event('input', { bubbles: true }));
    control.dispatchEvent(new Event('change', { bubbles: true }));
})()`);

async function checkToggle(selector, checked) {
    if (await evaluate(finder(selector) + '.checked') !== checked) await click(selector);
}

try {
    await connect();
    const session = await send('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } });
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    const { contexts } = await send('browsingContext.getTree');
    context = contexts[0].context;
    await login();
    await viewport(1600, 1000);
    await send('session.subscribe', { events: ['log.entryAdded'], contexts: [context] });
    await waitPreview();
    assert.equal(await evaluate(finder('#headerPreviewSimulation') + '.checked'), false);
    assert.equal(await evaluate(frameDoc + '.getElementById("headerPreviewTopBar") === null'), true);
    const initial = await headerState();
    assert.equal(initial.hero, 'Room for bigger ideas.');
    assert.equal(initial.notes, 3);
    assert.ok(initial.forest && initial.footer && !initial.slider);
    result.pages.initial = { ...initial, simulatedTopBar: false };
    result.pages.sample = await evaluate(`(() => {
        const doc = ${frameDoc};
        const brand = doc.querySelector('.ph-fe-brand');
        const cta = doc.querySelector('.ph-fe-preview-action');
        return { logo: brand.querySelector('.ph-fe-preview-logo-mark').textContent.trim(),
            brand: brand.innerText.replace(/\\s+/g, ' ').trim(), cta: cta.textContent.trim(),
            visible: cta.getClientRects().length > 0,
            icons: [...doc.querySelectorAll('.ph-fe-parent-icon')].filter(icon => icon.getClientRects().length > 0).length };
    })()`);
    assert.deepEqual(result.pages.sample, { logo: 'PH', brand: 'PH Phoenix CMS', cta: 'Get started', visible: true, icons: 0 });
    await screenshot('desktop-initial');
    await scroll(10000);
    await waitFor(frameWindow + '.scrollY > 32', 'The sample scrolls below the hero');
    await waitFor(`(() => {
        const footer = ${frameDoc}.querySelector('.header-preview-journal-footer');
        return footer.getBoundingClientRect().bottom <= ${frameWindow}.innerHeight;
    })()`, 'The journal footer is visible at the bottom');
    await screenshot('journal');
    result.pages.journal = await evaluate(`(() => {
        const doc = ${frameDoc};
        const win = ${frameWindow};
        const header = doc.querySelector('.ph-fe-header');
        const menu = [...doc.querySelectorAll('.ph-fe-navbar .ph-fe-link')].map(link => {
            const rect = link.getBoundingClientRect();
            return { text: link.innerText.trim(), color: win.getComputedStyle(link).color,
                painted: rect.width > 0 && link.contains(doc.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)) };
        });
        return { scroll: win.scrollY, headerClass: header.className, menu,
            configuredLinkColor: win.getComputedStyle(header).getPropertyValue('--ph-fe-link-color').trim() };
    })()`);
    await sleep(600);
    await screenshot('journal-settled');
    await scroll(0);
    await waitFor(frameWindow + '.scrollY === 0', 'Canvas restored to the top');
    await click(options);
    await click('#headerPreviewSimulation');
    await phase('#headerPreviewTopBar');
    result.pages.simulation = await evaluate(`(() => {
        const bar = ${frameDoc}.getElementById('headerPreviewTopBar');
        return { height: bar.offsetHeight, beforeHeader: bar.nextElementSibling.matches('header.ph-fe-header'),
            padding: ${frameWindow}.getComputedStyle(bar).paddingInlineStart };
    })()`);
    assert.deepEqual(result.pages.simulation, { height: 80, beforeHeader: true, padding: '24px' });
    await click(options);

    await click('[data-inspector-tab="advanced"]');
    await checkToggle('#headerNavigationActive', true);
    await click('[data-control="headerBehavior"] [data-value="sticky"]');
    await change('#stickyOffsetTop', 17);
    await checkToggle('#animateScroll', true);
    await checkToggle('#transparentStart', false);
    await click('[data-inspector-tab="layout"]');
    await checkToggle('#innerBg', true);
    await phase('header.ph-fe-header-position-sticky.ph-fe-header-inner-bg');
    await scroll(25);
    await waitFor(frameWindow + '.scrollY === 25', 'Sticky preliminary scroll');
    const beforeSticky = await position();
    assert.equal(beforeSticky, 55);
    await click('[data-inspector-tab="advanced"]');
    await click('[data-control="headerBehavior"] [data-value="fixed"]');
    await phase('header.ph-fe-header-position-fixed');
    const beforeFixed = await position();
    assert.equal(beforeFixed, 0);
    await click('[data-control="headerBehavior"] [data-value="sticky"]');
    await phase('header.ph-fe-header-position-sticky');
    await scroll(160);
    await phase('header.ph-fe-header-position-sticky.is-scrolled');
    await waitFor(outerFilter() + ' === "none"', 'Container mode has no filter after scroll');
    const pinnedSticky = await position();
    assert.equal(pinnedSticky, 17);
    await screenshot('desktop-sticky-container');
    await click('[data-inspector-tab="layout"]');
    await checkToggle('#innerBg', false);
    await waitFor(outerFilter() + ' === "blur(12px)"', 'Full-width background retains the old effect');
    result.pages.scroll = { beforeSticky, beforeFixed, pinnedSticky, full: await evaluate(outerFilter()), container: 'none' };
    await screenshot('desktop-sticky-full');

    await click('[data-inspector-tab="advanced"]');
    await click('[data-control="headerBehavior"] [data-value="stay"]');
    await phase('header.ph-fe-header-position-stay');
    assert.equal(await evaluate(finder('#animateScroll') + '.disabled'), true);
    assert.equal(await evaluate(finder('#marginAfterScrollEnabled') + '.disabled'), true);
    assert.ok(await position() < 0);
    await click(options);
    await click('#resetPreview');
    await waitFor(frameWindow + '.scrollY === 0', 'Reset returned to page top');
    assert.equal(await evaluate(finder(condition) + '.value'), '0');
    await click('#headerPreviewSimulation');
    await waitFor(frameDoc + '.getElementById("headerPreviewTopBar") === null', 'Simulation toggle removes the bar');
    await focus(options);
    await key('\uE00C');
    assert.equal(await evaluate(finder('.header-preview-options') + '.open'), false);

    await click('[data-preview-device="tablet"]');
    await waitFor(frameWindow + '.innerWidth === 820', 'Tablet canvas resized');
    await click('[data-preview-device="mobile"]');
    await waitFor(frameWindow + '.innerWidth === 430', 'Mobile canvas resized');
    await evaluate(frameDoc + '.querySelector(".navbar-toggler").click()');
    await phase('#frontendHeaderMenu.show');
    assert.equal(await evaluate(frameDoc + '.querySelector(".navbar-toggler").getAttribute("aria-expanded")'), 'true');
    result.pages.mobile = await headerState();
    await screenshot('mobile-expanded');

    await navigate(new URL('/home', editor).href);
    result.pages.home = await evaluate(`(() => {
        const header = document.querySelector('header.ph-fe-header');
        const brand = header.querySelector('.ph-fe-brand');
        return { route: location.pathname, position: getComputedStyle(header).position, color: getComputedStyle(brand).color,
            canvasOnlyContent: Boolean(document.querySelector('.header-preview-hero, #headerPreviewTopBar')) };
    })()`);
    assert.equal(result.pages.home.route, '/home');
    assert.equal(result.pages.home.canvasOnlyContent, false);
    assert.deepEqual(result.errors, []);
    result.passed = true;
    console.log(JSON.stringify(result, null, 2));
} catch (error) {
    result.failure = String(error.message).split('\n')[0];
    console.error(result.failure);
    process.exitCode = 1;
} finally {
    await writeFile(join(output, 'firefox-results.json'), JSON.stringify(result, null, 2) + '\n');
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
