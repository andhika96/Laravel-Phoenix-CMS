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


const preview = previewFrame + '.contentWindow';
const tab = name => click(`[data-inspector-tab="${name}"]`);
const control = id => finder('#' + id);

async function toggle(id, value) {
    if (await evaluate(control(id) + '.checked') !== value) await click('#' + id);
    assert.equal(await evaluate(control(id) + '.checked'), value, id);
}

async function input(id, value) {
    await evaluate(`(() => {
        const input = document.getElementById(${JSON.stringify(id)});
        if (input.disabled) throw new Error('Control is disabled: ' + input.id);
        input.value = ${JSON.stringify(String(value))};
        input.dispatchEvent(new Event('input', {bubbles:true}));
    })()`);
}

async function chooseMode(mode, animate, inner) {
    await tab('advanced');
    await toggle('headerNavigationActive', true);
    await click(`[data-control="headerBehavior"] [data-value="${mode}"]`);
    await toggle('animateScroll', animate);
    if (animate) await toggle('transparentStart', false);
    await tab('layout');
    await toggle('innerBg', inner);
    await tab('style');
}

async function waitDraft({mode,scope,before,after,base,scrolled}) {
    await waitFor(`(() => {
        const iframe = ${previewFrame};
        const w = iframe.contentWindow;
        const header = w.document.querySelector('.ph-fe-header-position-${mode}.ph-fe-header-${scope}-bg');
        if (!header || iframe.dataset.previewState !== 'ready') return false;
        const css = w.getComputedStyle(header);
        return css.getPropertyValue('--ph-fe-header-blur-before-scroll').trim() === ${JSON.stringify(before)}
            && css.getPropertyValue('--ph-fe-header-blur-after-scroll').trim() === ${JSON.stringify(after)}
            && css.getPropertyValue('--ph-fe-header-background').trim() === ${JSON.stringify(base)}
            && css.getPropertyValue('--ph-fe-scrolled-background').trim() === ${JSON.stringify(scrolled)};
    })()`, 'The requested blur draft did not render');
}

async function sample(scroll) {
    return evaluate(`(async () => {
        const w = ${preview};
        const doc = w.document;
        const header = doc.querySelector('.ph-fe-header-configured');
        const container = header.querySelector('.ph-fe-header-container');
        const owner = header.classList.contains('ph-fe-header-inner-bg') ? container : header;
        w.scrollTo({top:${scroll}, behavior:'instant'});
        await new Promise(finish => w.requestAnimationFrame(() => w.requestAnimationFrame(finish)));
        await Promise.race([
            Promise.allSettled(header.getAnimations({subtree:true}).map(animation => animation.finished)),
            new Promise(finish => w.setTimeout(finish, 460))
        ]);
        const style = w.getComputedStyle(owner);
        const canvas = doc.createElement('canvas');
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = style.backgroundColor;
        ctx.fillRect(0,0,1,1);
        return {
            background: style.backgroundColor,
            painted: Array.from(ctx.getImageData(0,0,1,1).data),
            blur: w.getComputedStyle(owner,'::before').backdropFilter,
            textFilter: w.getComputedStyle(header.querySelector('.ph-fe-link')).filter,
            after: header.classList.contains('is-after-scroll'),
            animated: header.classList.contains('ph-fe-header-animated'),
            scroll: w.scrollY
        };
    })()`);
}

function checkSample(state, filter, expectedAlpha) {
    assert.equal(state.blur, filter);
    assert.equal(state.textFilter, 'none');
    assert.ok(Math.abs(state.painted[3]-expectedAlpha)<=1, 'Expected alpha ' + expectedAlpha + ', got ' + state.painted[3] + ' with ' + state.background);
}

async function saveScreenshot(name) {
    const {data}=await send('browsingContext.captureScreenshot',{context,origin:'viewport'});
    await writeFile(join(output,name+'.png'),Buffer.from(data,'base64'));
}

async function checkCards() {
    const data=await evaluate(`(() => {
        const groups = Array.from(document.querySelectorAll('[data-header-background-blur]'));
        const [before, after] = groups.map(group => {
            const r=group.getBoundingClientRect();
            const switchRow=group.querySelector('.form-check').getBoundingClientRect();
            const slider=group.querySelector('input[type="range"]').getBoundingClientRect();
            const value=group.querySelector('output').getBoundingClientRect();
            return {top:r.top, bottom:r.bottom, right:r.right, valueRight:value.right,
                sliderGap:slider.top-switchRow.bottom, padding:parseFloat(getComputedStyle(group).paddingTop)};
        });
        return {before, after, gap:after.top-before.bottom};
    })()`);
    result.layout=data;
    assert.ok(data.gap>=11.8,'Blur control gap was ' + data.gap);
    for (const item of [data.before,data.after]) {
        assert.ok(item.padding>=12 && item.sliderGap>=7.8);
        assert.ok(item.right-item.valueRight>=11.8,'Readout touches the edge of the control');
    }
    return data;
}

try {
    await connect();
    const session=await send('session.new',{capabilities:{alwaysMatch:{acceptInsecureCerts:true}}});
    result.browser=session.capabilities.browserName+' '+session.capabilities.browserVersion;
    context=(await send('browsingContext.getTree')).contexts[0].context;
    await viewport(1720,820);
    await login();
    await waitPreview();
    await chooseMode('fixed',true,false);
    await input('headerBg','#ffffff');
    await input('scrolledBg','#ffffff');
    await toggle('headerBlurBefore',false);
    await toggle('headerBlurAfter',true);
    await input('headerBlurAfterIntensity',32);
    const fixed={mode:'fixed',scope:'full',before:'none',after:'blur(32px)',base:'#ffffff',scrolled:'#ffffff'};
    await waitDraft(fixed);
    result.pages.fixed={top:await sample(0),after:await sample(70)};
    assert.equal(result.pages.fixed.after.scroll,70);
    assert.equal(result.pages.fixed.after.after,true);
    assert.equal(result.pages.fixed.after.animated,true);
    checkSample(result.pages.fixed.top,'none',255);
    checkSample(result.pages.fixed.after,'blur(32px)',191);

    assert.equal(await evaluate(control('scrolledBg')+'.value'),'#ffffff');
    assert.equal(await evaluate('headerNavigationPayload().config_json.colors.scrolled_background'),'#ffffff');
    await evaluate(control('headerBlurHeading')+'.scrollIntoView({block:"center",behavior:"instant"})');
    result.layout=await checkCards();
    await saveScreenshot('appearance-blur-controls');
    await input('headerBlurAfterIntensity',8);
    await waitDraft({...fixed,after:'blur(8px)'});
    result.pages.fixed.reduced=await sample(70);
    checkSample(result.pages.fixed.reduced,'blur(8px)',191);
    await toggle('headerBlurAfter',false);
    await waitDraft({...fixed,after:'none'});
    result.pages.fixed.off=await sample(70);
    checkSample(result.pages.fixed.off,'none',255);
    await toggle('headerBlurAfter',true);
    await input('scrolledBg','#ffffffcc');
    await waitDraft({...fixed,after:'blur(8px)',scrolled:'#ffffffcc'});
    result.pages.fixed.manual=await sample(70);
    checkSample(result.pages.fixed.manual,'blur(8px)',204);

    await chooseMode('sticky',false,true);
    await input('headerBg','#ffffff');
    await toggle('headerBlurBefore',true);
    await input('headerBlurBeforeIntensity',12);
    await input('headerBlurAfterIntensity',32);
    const sticky={...fixed,mode:'sticky',scope:'inner',before:'blur(12px)',scrolled:'#ffffffcc'};
    await waitDraft(sticky);
    result.pages.sticky={top:await sample(0),after:await sample(70)};
    assert.equal(result.pages.sticky.after.animated,false);
    checkSample(result.pages.sticky.top,'blur(12px)',191);
    checkSample(result.pages.sticky.after,'blur(32px)',191);
    await input('headerBg','rgba(255, 255, 255, .6)');
    await waitDraft({...sticky,base:'rgba(255, 255, 255, .6)'});
    result.pages.sticky.manual=await sample(70);
    checkSample(result.pages.sticky.manual,'blur(32px)',153);

    await chooseMode('fixed',true,true);
    await tab('advanced');
    await toggle('transparentStart',true);
    await tab('style');
    await input('scrolledBg','transparent');
    await waitDraft({...sticky,mode:'fixed',base:'rgba(255, 255, 255, .6)',scrolled:'transparent'});
    result.pages.transparent={top:await sample(0),after:await sample(70)};
    checkSample(result.pages.transparent.top,'blur(12px)',0);
    checkSample(result.pages.transparent.after,'blur(32px)',0);
    result.passed=true;
} catch(error) {
    result.failure=error.stack;
    console.error(error.message);
    process.exitCode=1;
} finally {
    await writeFile(join(output,'results.json'),JSON.stringify(result,null,2)+'\n');
    console.log(JSON.stringify({browser:result.browser,passed:result.passed,fixed:result.pages.fixed,layout:result.layout,error:result.failure?.split('\n')[0]},null,2));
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


