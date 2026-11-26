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
const editor = new URL('./index.html', import.meta.url).href;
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


const mode = value => click(`input[name="behavior"][value="${value}"]`);
const placement = value => click(`input[name="placement"][value="${value}"]`);
const outer = value => click(`input[name="outer"][value="${value}"]`);
const setValue = (id, value, type = 'change') => evaluate(`(() => {
    const control = document.getElementById(${JSON.stringify(id)});
    control.value = ${JSON.stringify(String(value))};
    control.dispatchEvent(new Event(${JSON.stringify(type)}, {bubbles:true}));
})()`);

async function geometry() {
    return evaluate(`(async () => {
        await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
        const scroller = document.getElementById('preview-viewport');
        const doc = document.getElementById('preview-document');
        const header = document.getElementById('site-header');
        const band = doc.querySelector('.outer-background');
        const first = doc.querySelector('.header-preview-hero:not([hidden]), .header-preview-journal-section');
        const start = scroller.getBoundingClientRect().top + scroller.clientTop * scroller.getBoundingClientRect().width / scroller.offsetWidth;
        const measure = elem => {
            const rect = elem.getBoundingClientRect();
            return [rect.top - start, rect.bottom - start];
        };
        return {
            behavior: doc.dataset.behavior,
            placement: doc.dataset.placement,
            scroll: scroller.scrollTop,
            header: measure(header),
            band: measure(band),
            position: getComputedStyle(header).position,
            bandColor: getComputedStyle(band).backgroundColor,
            bandVisible: getComputedStyle(band).display !== 'none',
            section: measure(first),
            sectionColor: getComputedStyle(first).backgroundColor,
            contentTitle: measure(first.querySelector('h2')),
            outerControlHidden: document.getElementById('outer-settings').hidden,
            width: scroller.offsetWidth
        };
    })()`);
}

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1, `Expected ${actual} to match ${expected}`);

async function goTop() {
    await evaluate("document.getElementById('preview-viewport').scrollTo(0,0)");
}
async function goDown() {
    await evaluate("document.getElementById('preview-viewport').scrollTo(0,240)");
}
async function screenshot(name) {
    const {data} = await send('browsingContext.captureScreenshot', {context, origin:'viewport'});
    await writeFile(join(output, name + '.png'), Buffer.from(data,'base64'));
}

try {
    await connect();
    const session = await send('session.new',{capabilities:{alwaysMatch:{acceptInsecureCerts:true}}});
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    context = (await send('browsingContext.getTree')).contexts[0].context;
    await viewport(1540,880);
    await navigate(editor);
    await waitFor("document.querySelector('.header-preview-feature img').naturalWidth > 0 && document.getElementById('preview-viewport').offsetWidth===1440", 'The offline preview did not load');
    const initial = result.pages.stickyAbove = await geometry();
    assert.equal(initial.behavior,'sticky');
    assert.equal(initial.placement,'above');
    near(initial.section[0],initial.header[1]);
    near(initial.band[1],initial.header[1]);
    assert.equal(initial.bandColor,'rgb(21, 40, 34)');
    assert.equal(initial.bandColor,initial.sectionColor);
    await screenshot('sticky-above-match');

    await goDown();
    const stickyScrolled = result.pages.stickyAboveScrolled = await geometry();
    assert.equal(stickyScrolled.scroll,240);
    near(stickyScrolled.header[0],0);
    assert.ok(stickyScrolled.band[1]<0);

    await click('#behavior-tab');
    await placement('overlay');
    const overlay = result.pages.stickyOverlay = await geometry();
    assert.equal(overlay.scroll,0);
    near(overlay.section[0],overlay.header[0]);
    assert.equal(overlay.bandVisible,false);
    assert.equal(overlay.outerControlHidden,true);
    assert.ok(overlay.contentTitle[0]>overlay.header[1]);
    await screenshot('sticky-overlay-hero');
    await goDown();
    near((await geometry()).header[0],0);

    await mode('stay');
    const stayScrolled = result.pages.stayOverlayScrolled = await geometry();
    assert.equal(stayScrolled.scroll,240);
    assert.equal(stayScrolled.position,'relative');
    assert.ok(stayScrolled.header[1]<0);
    await goTop();
    const stayOverlay = result.pages.stayOverlay = await geometry();
    near(stayOverlay.section[0],stayOverlay.header[0]);

    await placement('above');
    const stayAbove = result.pages.stayAbove = await geometry();
    near(stayAbove.section[0],stayAbove.header[1]);
    await goDown();
    assert.ok((await geometry()).header[1]<0);

    await click('#layout-tab');
    await setValue('first-section','page');
    const pageMatch = result.pages.stayPageMatch = await geometry();
    near(pageMatch.section[0],pageMatch.header[1]);
    assert.equal(pageMatch.bandColor,'rgb(241, 244, 242)');
    assert.equal(pageMatch.bandColor,pageMatch.sectionColor);
    await outer('custom');
    await setValue('custom-color','#263649','input');
    const pageCustom = result.pages.stayPageCustom = await geometry();
    assert.equal(pageCustom.bandColor,'rgb(38, 54, 73)');
    await screenshot('stay-above-custom-page');

    await click('#behavior-tab');
    await placement('overlay');
    const articleOverlay = result.pages.stayPageOverlay = await geometry();
    near(articleOverlay.section[0],articleOverlay.header[0]);
    assert.ok(articleOverlay.contentTitle[0]>articleOverlay.header[1]);
    await placement('above');
    assert.equal((await geometry()).bandColor,'rgb(38, 54, 73)');
    await click('#layout-tab');
    await toggleContainer(false);
    assert.equal((await geometry()).bandVisible,false);
    assert.equal((await geometry()).outerControlHidden,true);
    await toggleContainer(true);
    assert.equal((await geometry()).bandColor,'rgb(38, 54, 73)');

    await click('[data-device="mobile"]');
    await waitFor("document.getElementById('preview-viewport').offsetWidth===430", 'The mobile preview did not resize');
    const mobile = result.pages.mobile = await geometry();
    near(mobile.section[0],mobile.header[1]);
    await click('[data-device="tablet"]');
    await waitFor("document.getElementById('preview-viewport').offsetWidth===820", 'The tablet preview did not resize');
    await click('#behavior-tab');
    await mode('sticky');
    await setValue('sticky-offset',12,'input');
    await setValue('scroll-position','scrolled');
    const controls = result.pages.stickyOffsetAndScrollOption = await geometry();
    assert.ok(controls.scroll>100);
    near(controls.header[0],12);
    await click('#reset-preview');
    assert.equal((await geometry()).scroll,0);
    result.passed = true;
} catch (error) {
    result.failure = error.stack;
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await writeFile(join(output,'results.json'),JSON.stringify(result,null,2)+'\n');
    console.log(JSON.stringify({browser:result.browser,passed:result.passed,cases:Object.keys(result.pages),error:result.failure?.split('\n')[0]},null,2));
    if (socket?.readyState===WebSocket.OPEN) {
        await Promise.race([send('browser.close').catch(()=>{}),sleep(2000)]);
        socket.close();
    }
    const didClose=await Promise.race([closed.then(()=>true,()=>false),sleep(2000,false)]);
    if (!didClose) browser.kill();
    const resolved=await realpath(profile);
    if (dirname(resolved)===await realpath(folder) && basename(resolved).startsWith('firefox-profile-')) {
        await rm(resolved,{recursive:true,maxRetries:3,retryDelay:200}).catch(()=>{});
    }
}

async function toggleContainer(value) {
    const active = await evaluate("document.getElementById('background-follows-container').checked");
    if (active !== value) await click('#background-follows-container');
}


