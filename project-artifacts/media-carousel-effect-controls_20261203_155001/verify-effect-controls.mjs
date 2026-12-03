import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { mountEditor, qaImage, settingsField } from '../media-carousel-side-crop-20261203_145551/editor-fixture.mjs';

const artifacts = dirname(fileURLToPath(import.meta.url));
const repo = resolve(artifacts, '../..');
const origin = 'http://phoenix-carousel-qa.test';
const widget = '.pb-pro-media-carousel';
const errors = [];
const report = { canvas: [], parser: [], saved: [] };
const settingsToPreserve = {
    slidesToShow: 3,
    slidesToShowTablet: 2,
    slidesToShowMobile: 3,
    sideSlidesMode: 'crop',
    sideSlidesCrop: '75%',
    sideSlidesCropMobile: '30%',
};
const expected = { Desktop: [25, 100, 25], Tablet: [100, 100], Mobile: [70, 100, 70] };
const bladeCache = join(artifacts, 'blade-cache');
await mkdir(bladeCache, { recursive: true });
const browser = await chromium.launch({
    executablePath: 'C:/Users/aruna/AppData/Local/ms-playwright/chromium_headless_shell-1237/chrome-headless-shell-win64/chrome-headless-shell.exe',
});

function trackErrors(page) {
    page.on('pageerror', error => errors.push(error.message));
}

async function selectWidget(page) {
    const node = page.locator('[data-node-type="media_carousel"]');
    await node.hover();
    await node.locator(':scope > .pb-node-toolbar > .pb-node-label').click();
    const panel = page.locator('.side-panel');
    return {
        effect: settingsField(panel, 'Effect').locator('select'),
        count: settingsField(panel, 'Slides Per View').locator('input'),
        mode: settingsField(panel, 'Side Slides').locator('input, select'),
        crop: settingsField(panel, 'Side Crop').locator('input[type=number]'),
        notice: panel.getByRole('status').filter({ hasText: 'This effect displays one slide at a time.' }),
    };
}

async function showDevice(page, device) {
    await page.getByTitle(device, { exact: true }).click();
}

async function renderedLayout(page, effect, visible, cropped) {
    await page.waitForFunction(({ widget, effect, visible, cropped }) => {
        const root = document.querySelector(widget);
        if (!root?.classList.contains('effect-' + effect) || root.classList.contains('is-side-cropped') !== cropped) return false;
        const viewport = root.querySelector('.pb-pro-media-carousel__viewport').getBoundingClientRect();
        const fragments = Array.from(root.querySelectorAll('.pb-pro-media-carousel__slide')).flatMap(slide => {
            const style = getComputedStyle(slide);
            const bounds = slide.getBoundingClientRect();
            if (style.visibility === 'hidden' || Number(style.opacity) === 0 || !bounds.width) return [];
            const width = Math.min(bounds.right, viewport.right) - Math.max(bounds.left, viewport.left);
            return width > .75 ? [{ left: bounds.left, portion: Math.round(width / bounds.width * 100) }] : [];
        }).sort((a, b) => a.left - b.left);
        return JSON.stringify(fragments.map(part => part.portion)) === JSON.stringify(visible);
    }, { widget, effect, visible, cropped });
    return { effect, cropped, visible };
}

async function checkCanvas(page, controls, device, effect, phase) {
    await showDevice(page, device);
    const locked = effect !== 'slide';
    assert.equal(await controls.count.inputValue(), locked ? '1' : device === 'Tablet' ? '2' : '3');
    assert.equal(await controls.count.isDisabled(), locked);
    if (locked) {
        assert.equal(await controls.mode.inputValue(), 'Inactive');
        assert.equal(await controls.mode.isDisabled(), true);
        for (const field of [controls.count, controls.mode]) {
            assert.equal(await field.evaluate(input => getComputedStyle(input).cursor), 'not-allowed');
        }
        assert.equal(await controls.crop.count(), 0);
        await controls.notice.waitFor();
        assert.match(await controls.notice.textContent(), /Switch back to Slide to restore your previous settings/);
        assert.equal(await page.getByRole('dialog').count(), 0);
    } else {
        assert.equal(await controls.notice.count(), 0);
        if (device === 'Tablet') {
            assert.equal(await controls.mode.count(), 0);
        } else {
            assert.equal(await controls.mode.inputValue(), 'crop');
            assert.equal(await controls.mode.isEnabled(), true);
            assert.equal(await controls.crop.inputValue(), device === 'Mobile' ? '30' : '75');
        }
    }
    const layout = await renderedLayout(page, effect, locked ? [100] : expected[device], !locked && device !== 'Tablet');
    report.canvas.push({ phase, device, count: Number(await controls.count.inputValue()), locked, ...layout });
}

async function captureSave(page, effect) {
    const [request] = await Promise.all([
        page.waitForRequest(request => request.url() === origin + '/save' && request.method() === 'POST'),
        page.locator('.topbar-right .top-action.primary').click(),
    ]);
    const payload = request.postDataJSON();
    const saved = payload.layout[0].children[0].settings;
    const selected = Object.fromEntries(Object.keys(settingsToPreserve).map(key => [key, saved[key]]));
    assert.equal(saved.effect, effect);
    assert.deepEqual(selected, settingsToPreserve);
    const toast = page.locator('.pb-notice-toast');
    await toast.getByText('Saved', { exact: true }).waitFor();
    await toast.getByRole('button', { name: 'Close', exact: true }).click();
    report.saved.push({ effect, ...selected });
    return payload;
}

function parsePayload(payload) {
    const result = spawnSync('php', [join(repo, 'project-artifacts/media-carousel-side-crop-20261203_145551/render-parser.php')], {
        cwd: repo,
        input: JSON.stringify(payload),
        encoding: 'utf8',
        maxBuffer: 4 * 1024 * 1024,
        env: {
            ...process.env,
            APP_ENV: 'testing',
            APP_URL: origin,
            APP_CONFIG_CACHE: join(artifacts, 'no-config-cache.php'),
            DB_CONNECTION: 'sqlite',
            DB_DATABASE: ':memory:',
            CACHE_STORE: 'array',
            SESSION_DRIVER: 'array',
            VIEW_COMPILED_PATH: bladeCache,
        },
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.match(result.stdout, /data-pb-module-runtime="media_carousel"/);
    return result.stdout;
}

async function checkParser(payload, effect) {
    const html = parsePayload(payload);
    const viewports = { Desktop: 1440, Tablet: 900, Mobile: 580 };
    const context = await browser.newContext({ viewport: { width: viewports.Desktop, height: 820 }, serviceWorkers: 'block' });
    try {
        await context.route('**/*', async route => {
            const url = new URL(route.request().url());
            if (url.origin !== origin) return route.abort();
            if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
            const image = /^\/qa-images\/([0-4])\.jpg$/.exec(url.pathname);
            if (image) return route.fulfill({ path: qaImage(repo, Number(image[1])) });
            if (/^\/(?:assets|js)\/[\w./-]+$/.test(url.pathname) && !url.pathname.includes('..')) {
                return route.fulfill({ path: join(repo, 'public', url.pathname.slice(1)) });
            }
            return route.fulfill({ status: 404 });
        });
        const page = await context.newPage();
        page.setDefaultTimeout(8500);
        trackErrors(page);
        await page.goto(origin, { waitUntil: 'domcontentloaded' });
        const root = page.locator(widget + '[data-pb-pro-ready]');
        const config = JSON.parse(await root.getAttribute('data-pro-config'));
        const locked = effect !== 'slide';
        assert.equal(config.effect, effect);
        assert.deepEqual([config.slidesToShow, config.slidesToShowTablet, config.slidesToShowMobile], locked ? [1, 1, 1] : [3, 2, 3]);
        for (const [device, width] of Object.entries(viewports)) {
            await page.setViewportSize({ width, height: 820 });
            const layout = await renderedLayout(page, effect, locked ? [100] : expected[device], !locked && device !== 'Tablet');
            report.parser.push({ device, ...layout });
        }
    } finally {
        await context.close();
    }
}

try {
    const page = await mountEditor(browser);
    trackErrors(page);
    const controls = await selectWidget(page);
    await controls.mode.selectOption('crop');
    await controls.crop.fill('75');
    await showDevice(page, 'Mobile');
    await controls.count.fill('3');
    await controls.crop.fill('30');
    await checkCanvas(page, controls, 'Mobile', 'slide', 'original');
    await checkCanvas(page, controls, 'Desktop', 'slide', 'original');

    let cubePayload;
    for (const effect of ['fade', 'cube']) {
        await controls.effect.selectOption(effect);
        for (const device of Object.keys(expected)) await checkCanvas(page, controls, device, effect, 'locked');
        await showDevice(page, 'Desktop');
        if (effect === 'cube') {
            await controls.mode.scrollIntoViewIfNeeded();
            await page.screenshot({ path: join(artifacts, 'canvas-cube-locked.png') });
        }
        const payload = await captureSave(page, effect);
        if (effect === 'cube') cubePayload = payload;
        await checkParser(payload, effect);
        await controls.effect.selectOption('slide');
        for (const device of Object.keys(expected)) await checkCanvas(page, controls, device, 'slide', 'restored');
    }

    await showDevice(page, 'Desktop');
    await controls.crop.scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(artifacts, 'canvas-slide-restored.png') });
    await checkParser(await captureSave(page, 'slide'), 'slide');

    const reopened = await mountEditor(browser);
    trackErrors(reopened);
    const app = await readFile(join(repo, 'public/js/pagebuilder_elementor_v24/app.js'), 'utf8');
    const serialized = JSON.stringify(cubePayload.layout).replaceAll('<', '\\u003c');
    await reopened.route(origin + '/app.js', route => route.fulfill({
        contentType: 'text/javascript',
        body: 'window.PAGE_BUILDER_ELEMENTOR_V24_CONTEXT.pageData.vars = ' + serialized + ';\n' + app,
    }));
    await reopened.reload({ waitUntil: 'domcontentloaded' });
    const restored = await selectWidget(reopened);
    assert.equal(await restored.effect.inputValue(), 'cube');
    await checkCanvas(reopened, restored, 'Desktop', 'cube', 'reopened');
    await restored.effect.selectOption('slide');
    await checkCanvas(reopened, restored, 'Desktop', 'slide', 'reopened and restored');
    await checkCanvas(reopened, restored, 'Mobile', 'slide', 'reopened and restored');

    assert.deepEqual(errors, []);
    await writeFile(join(artifacts, 'browser-verification.json'), JSON.stringify({ ...report, pageErrors: errors }, null, 2));
    console.log('Live Canvas: ' + report.canvas.length + ', parser: ' + report.parser.length + ', save payloads: ' + report.saved.length);
} finally {
    await browser.close();
}
