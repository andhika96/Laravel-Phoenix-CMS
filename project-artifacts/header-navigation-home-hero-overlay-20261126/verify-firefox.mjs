import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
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
const browser = spawn(executable, ['-headless', '-no-remote', '-profile', profile, '--remote-debugging-port', '0', '-url', new URL('/home', editor).href], {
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
        expression: '(async () => JSON.stringify((await (' + expression + ')) ?? null))()', target: { context }, awaitPromise: true,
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

const site = new URL('/', editor);
const frame = previewFrame + '.contentWindow';
const sides = ['top', 'right', 'bottom', 'left'];
const zero = ['0px', '0px', '0px', '0px'];
const baseline = [1, 2, 3, 4];
const custom = [1, 0.5, 0.25, 0.75];
const asRem = list => list.map(value => value + 'rem');
const samples = [];
const set = (id, value) => evaluate(`(() => {
    const input = document.getElementById(${JSON.stringify(id)});
    input.value = ${JSON.stringify(String(value))};
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
})()`);
async function toggle(id, value) {
    if (await evaluate(finder('#' + id) + '.checked') !== value) await click('#' + id);
}
async function setMargins(prefix, values) {
    if (await evaluate(finder('#' + prefix + 'Linked') + '.getAttribute("aria-pressed")') === 'true') await click('#' + prefix + 'Linked');
    await set(prefix + 'Unit', 'rem');
    for (const [i, side] of ['Top','Right','Bottom','Left'].entries()) await set(prefix + side, values[i]);
}
async function observe(target, y) {
    return evaluate(`(async () => {
        const w = ${target};
        const doc = w.document;
        const header = doc.querySelector('.ph-fe-header-configured');
        const box = header.querySelector('.ph-fe-header-container');
        const spacer = doc.querySelector('.ph-fe-header-spacer');
        const hero = doc.querySelector('[data-frontend-header-hero]');
        w.scrollTo({ top: ${y}, behavior: 'instant' });
        await new Promise(resolve => w.requestAnimationFrame(() => w.requestAnimationFrame(resolve)));
        const css = w.getComputedStyle(header);
        const rect = box.getBoundingClientRect();
        const boxCss = w.getComputedStyle(box);
        return {
            viewport: [w.innerWidth, w.innerHeight], scroll: w.scrollY, mode: css.position,
            afterScroll: header.classList.contains('is-after-scroll'),
            heroTop: hero ? hero.getBoundingClientRect().top + w.scrollY : null,
            heroAtTop: hero ? doc.elementsFromPoint(w.innerWidth / 2, 3).some(node => hero.contains(node)) : null,
            contentTop: doc.querySelector('main')?.getBoundingClientRect().top ?? null,
            headerTop: header.getBoundingClientRect().top, boxTop: rect.top, boxBottom: rect.bottom,
            background: boxCss.backgroundColor, height: header.offsetHeight,
            spacer: spacer ? spacer.getBoundingClientRect().height : null, marginTop: boxCss.marginTop,
            margins: ${JSON.stringify(sides)}.map(side => css.getPropertyValue('--ph-fe-container-margin-' + side).trim())
        };
    })()`);
}
async function waitMargin(values, prefix = 'container-margin-after-scroll-') {
    await waitFor(`(() => {
        const win = ${frame};
        const css = win.getComputedStyle(win.document.querySelector('.ph-fe-header'));
        const expected = ${JSON.stringify(values)};
        return ${JSON.stringify(sides)}.every((side, index) =>
            css.getPropertyValue(${JSON.stringify('--ph-fe-' + prefix)} + side).trim() === expected[index]);
    })()`, 'Preview CSS did not update to ' + values.join(', '));
}

try {
    await connect();
    const session = await send('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } });
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    context = (await send('browsingContext.getTree')).contexts[0].context;
    await viewport(1440, 450);
    await navigate(new URL('/home', site).href);
    await waitFor('!!document.querySelector(".splide__pagination__page.is-active")', 'The homepage slider did not initialize');
    result.pages.home = await observe('window', 0);
    assert.equal(result.pages.home.mode, 'fixed');
    assert.equal(result.pages.home.heroTop, 0);
    assert.equal(result.pages.home.heroAtTop, true);
    assert.equal(result.pages.home.boxTop, 16);
    assert.equal(result.pages.home.background, 'rgb(255, 255, 255)');
    await click('.splide__pagination li:nth-child(3) button');
    await waitFor(`document.querySelector('.splide__pagination li:nth-child(3) button').classList.contains('is-active') && !document.querySelector('.splide__list').getAnimations().some(animation => animation.playState === 'running')`, 'Third hero slide did not settle');
    const shot = await send('browsingContext.captureScreenshot', { context, origin: 'viewport' });
    await writeFile(join(output, 'home-fixed-over-hero.png'), Buffer.from(shot.data, 'base64'));

    await viewport(1440, 398);
    result.pages.homeScrolled = await observe('window', 45);
    assert.equal(result.pages.homeScrolled.afterScroll, true);
    assert.equal(result.pages.homeScrolled.heroTop, 0);

    await navigate(new URL('/article', site).href);
    result.pages.article = await observe('window', 0);
    assert.equal(result.pages.article.spacer, result.pages.article.height);
    assert.ok(result.pages.article.contentTop >= result.pages.article.boxBottom);

    await login();
    await viewport(1760, 740);
    await waitPreview();
    await click('[data-preview-device="desktop"]');
    await click('[data-inspector-tab="layout"]');
    await setMargins('containerMargin', baseline);
    await waitMargin(asRem(baseline), 'container-margin-');
    await click('[data-inspector-tab="advanced"]');
    await toggle('headerNavigationActive', true);
    result.margins = {};

    for (const mode of ['fixed', 'sticky']) {
        await click(`[data-control="headerBehavior"] [data-value="${mode}"]`);
        if (mode === 'sticky') await set('stickyOffsetTop', 12);
        await toggle('animateScroll', true);
        await toggle('transparentStart', false);
        await toggle('marginAfterScrollEnabled', true);
        await setMargins('containerMarginAfterScroll', custom);
        await waitMargin(asRem(custom));
        await waitFor(`${frame}.document.querySelector('.ph-fe-header').classList.contains('ph-fe-header-position-${mode}')`, 'Preview mode did not update');
        const enabled = await observe(frame, 100);
        assert.equal(enabled.mode, mode);
        assert.equal(enabled.afterScroll, true);
        assert.deepEqual(enabled.margins, asRem(custom));
        samples.push({ name: mode + '-on', payload: await evaluate('headerNavigationPayload()') });

        await toggle('marginAfterScrollEnabled', false);
        await waitMargin(zero);
        const disabled = await observe(frame, 100);
        const initial = await observe(frame, 0);
        assert.equal(disabled.afterScroll, true);
        assert.deepEqual(disabled.margins, zero);
        assert.equal(disabled.marginTop, '0px');
        assert.equal(disabled.boxTop, mode === 'sticky' ? 12 : 0);
        assert.deepEqual(initial.margins, asRem(baseline));
        samples.push({ name: mode + '-off', payload: await evaluate('headerNavigationPayload()') });
        result.margins[mode] = { enabled, disabled, initial };
    }
    await click('[data-control="headerBehavior"] [data-value="stay"]');
    await waitFor(`${frame}.document.querySelector('.ph-fe-header').classList.contains('ph-fe-header-position-stay')`, 'Preview mode did not update to Stay');
    result.margins.stay = await observe(frame, 100);
    assert.deepEqual(result.margins.stay.margins, asRem(baseline));
    assert.equal(result.margins.stay.afterScroll, false);
    samples.push({ name: 'stay', payload: await evaluate('headerNavigationPayload()') });
    await writeFile(join(folder, 'settings-margin.json'), JSON.stringify({ samples }, null, 2) + '\n');
    result.passed = true;
} catch (error) {
    result.failure = error.stack;
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await writeFile(join(output, 'results.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify({ browser: result.browser, homepage: result.pages.home, article: result.pages.article,
        modes: Object.keys(result.margins || {}), fixtureCount: samples.length, passed: result.passed, failure: result.failure?.split('\n')[0] }, null, 2));
    if (socket?.readyState === WebSocket.OPEN) {
        await Promise.race([send('browser.close').catch(() => {}), sleep(1500)]);
        socket.close();
    }
    const didClose = await Promise.race([closed.then(() => true, () => false), sleep(1500, false)]);
    if (!didClose) browser.kill();
    const resolved = await realpath(profile);
    if (dirname(resolved) === await realpath(folder) && basename(resolved).startsWith('firefox-profile-')) {
        await rm(resolved, { recursive: true, maxRetries: 3, retryDelay: 200 }).catch(() => {});
    }
}
