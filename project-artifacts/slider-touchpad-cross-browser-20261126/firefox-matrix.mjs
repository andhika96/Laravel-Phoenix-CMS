import { reversalChecks, runScenarios } from './scenarios.mjs';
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
try {
    await connect();
    const session = await send('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } });
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    context = (await send('browsingContext.getTree')).contexts[0].context;
    await viewport(1440, 380);
    await navigate('https://laravel-13-phoenix.aruna/home');
    await waitFor('document.querySelector(".splide__pagination__page.is-active") !== null', 'Slider did not initialize');
    await send('session.subscribe', { events: ['log.entryAdded'], contexts: [context] });
    result.cases = [];
    await runScenarios((fn, arg) => evaluate(`(${fn.toString()})(${JSON.stringify(arg)})`), async deltas => {
        await send('input.performActions', { context, actions: [{ type: 'wheel', id: 'wheel', actions: deltas.map(deltaY => (
            { type: 'scroll', origin: 'viewport', x: 400, y: 210, deltaX: 0, deltaY, duration: 16 }
        )) }] });
    }, run === 'firefox-before' ? ['momentum', 'three fast swipes', 'immediate reverse', 'last to first then first to last'] :
        run === 'firefox-trusted' ? reversalChecks : null,
    test => {
        result.cases.push(test);
        console.log('firefox', test.name, test.passed ? 'pass' : JSON.stringify(test.failures));
    });
    if (result.errors.length || result.cases.some(test => !test.passed)) process.exitCode = 1;
} catch (error) {
    result.failure = error.stack;
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await writeFile(join(output, 'results.json'), JSON.stringify(result, null, 2) + '\n');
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
