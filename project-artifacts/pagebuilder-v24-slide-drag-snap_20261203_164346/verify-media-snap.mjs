import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { mountEditor, qaImage, settingsField } from '../media-carousel-side-crop-20261203_145551/editor-fixture.mjs';

const artifacts = dirname(fileURLToPath(import.meta.url));
const repo = resolve(artifacts, '../..');
const origin = 'http://phoenix-carousel-qa.test';
const widget = '.pb-pro-media-carousel';
const viewport = widget + ' .pb-pro-media-carousel__viewport';
const slides = widget + ' .pb-pro-media-carousel__slide';
const lightbox = '.pb-pro-media-lightbox[role="dialog"]';
const browser = await chromium.launch({
    executablePath: 'C:/Users/aruna/AppData/Local/ms-playwright/chromium_headless_shell-1237/chrome-headless-shell-win64/chrome-headless-shell.exe',
});
const report = { canvas: [], parser: [], pageErrors: [] };
const bladeCache = join(artifacts, 'blade-cache');
await mkdir(bladeCache, { recursive: true });

async function observe(page) {
    page.on('pageerror', error => report.pageErrors.push(error.message));
    await page.evaluate(widget => {
        window.qaNativeDrags = 0;
        window.qaWidgetDrags = 0;
        document.addEventListener('start', event => {
            if (event.item?.matches('[data-node-type="media_carousel"]')) window.qaWidgetDrags++;
        }, true);
        window.qaGestureTrace = [];
        for (const name of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'gotpointercapture', 'lostpointercapture', 'dragstart', 'dragend']) {
            document.addEventListener(name, event => {
                window.qaGestureTrace.push({
                    name, x: event.clientX, y: event.clientY, target: event.target.tagName,
                    classes: event.target.getAttribute?.('class'), inside: !!event.target.closest?.(widget),
                    sortable: document.querySelector('.sortable-chosen')?.getAttribute('data-node-type'),
                });
                if (window.qaGestureTrace.length > 28) window.qaGestureTrace.shift();
            }, true);
        }
        document.addEventListener('dragstart', event => {
            if (event.target.closest(widget)) setTimeout(() => {
                if (!event.defaultPrevented) window.qaNativeDrags++;
            }, 0);
        }, true);
    }, widget);
}

async function activeIndex(page) {
    return page.locator(slides).evaluateAll(items => items.findIndex(item => item.classList.contains('is-active')));
}

async function gestureOrigin(page) {
    const item = page.locator(slides + '.is-active');
    return item.evaluate((slide, viewport) => {
        const clip = document.querySelector(viewport).getBoundingClientRect();
        const bounds = slide.getBoundingClientRect();
        return {
            x: (Math.max(bounds.left, clip.left, 0) + Math.min(bounds.right, clip.right, innerWidth)) / 2,
            y: (Math.max(bounds.top, clip.top, 0) + Math.min(bounds.bottom, clip.bottom, innerHeight)) / 2,
        };
    }, viewport);
}

async function dragMouse(page, dx, dy = 0) {
    const { x, y } = await gestureOrigin(page);
  const deck = page.locator(widget + ' .pb-pro-carousel__track');
  await deck.evaluate(track => Promise.allSettled(track.getAnimations().map(animation => animation.finished)));
    await page.mouse.move(x, y);
  const start = await deck.evaluate(track => track.getBoundingClientRect().left);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 9 });
  const held = await deck.evaluate(track => track.getBoundingClientRect().left);
    await page.mouse.up();
  if (Math.abs(dx) > Math.max(8, Math.abs(dy)) && Math.abs(dx) <= 150 && await page.locator(viewport + '.can-drag-slides').count()) {
    assert.ok(Math.abs((held - start) - dx) < 2, 'track follows held pointer ' + dx + ', measured ' + (held - start));
  }
}

async function expectPosition(page, path, scenario, expected) {
    const actual = await activeIndex(page);
    const nativeDrags = await page.evaluate(() => window.qaNativeDrags);
    const trace = actual === expected ? '' : JSON.stringify(await page.evaluate(() => window.qaGestureTrace));
    assert.equal(actual, expected, scenario + ' active ' + actual + ', native image drags ' + nativeDrags + '\n' + trace);
    assert.equal(nativeDrags, 0, scenario + ' prevented native image drag');
    const widgetDrags = await page.evaluate(() => window.qaWidgetDrags);
    assert.equal(widgetDrags, 0, scenario + ' does not move the widget');
    assert.equal(await page.locator(lightbox).count(), 0, scenario + ' does not open the lightbox');
    report[path].push({ scenario, active: actual, nativeDrags, widgetDrags });
}

async function checkMouse(page, path, scenario, dx, expected, dy = 0) {
    await dragMouse(page, dx, dy);
    await expectPosition(page, path, scenario, expected);
}

async function checkLightbox(page, path) {
    const trigger = page.locator(slides + '.is-active').getByRole('button', { name: 'Play video' });
    await trigger.click();
    const dialog = page.locator(lightbox);
    await dialog.waitFor();
    assert.match(await dialog.locator('iframe').getAttribute('src'), /youtube\.com\/embed\/M7lc1UVf-VE/);
    await dialog.getByRole('button', { name: 'Close lightbox' }).click();
    await dialog.waitFor({ state: 'hidden' });
    report[path].push({ scenario: 'Normal click opens and closes video lightbox' });
}

async function captureSave(page) {
    const [request] = await Promise.all([
        page.waitForRequest(request => request.url() === origin + '/save' && request.method() === 'POST'),
        page.locator('.topbar-right .top-action.primary').click(),
    ]);
    return request.postDataJSON();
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

async function openParser(payload, mobile = false) {
    const html = parsePayload(payload);
    const context = await browser.newContext({
        viewport: mobile ? { width: 390, height: 760 } : { width: 1440, height: 810 },
        isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block',
    });
    await context.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (url.hostname === 'www.youtube.com' && url.pathname.startsWith('/embed/')) {
            return route.fulfill({ contentType: 'text/html', body: '<p>Video uji</p>' });
        }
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
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator(widget + '[data-pb-pro-ready]').waitFor();
    await observe(page);
    return page;
}

async function swipe(page, client, dx, dy = 0, cancel = false) {
    const { x, y } = await gestureOrigin(page);
    const move = (type, factor) => client.send('Input.dispatchTouchEvent', {
        type, touchPoints: [{ x: x + dx * factor, y: y + dy * factor }],
    });
    await move('touchStart', 0);
    for (let i = 1; i <= 8; i++) await move('touchMove', i / 8);
    await client.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] });
}

const geometry = [];

async function checkCropGeometry(page, surface, crop, travel, direction) {
    const clip = page.locator(viewport);
    const track = clip.locator('.pb-pro-carousel__track');
    const active = page.locator(slides + '.is-active');
    await track.evaluate(element => Promise.allSettled(element.getAnimations().map(animation => animation.finished)));
    const before = await activeIndex(page);
    const { x, y } = await gestureOrigin(page);
    const { width } = await clip.boundingBox();
    const slideWidth = (await active.boundingBox()).width;
    const gap = (width - (3 - 2 * crop / 100) * slideWidth) / 2;
    const movement = Math.abs(travel) < 1 ? travel * width : travel;
    const sample = (element, timing = []) => {
        const capture = () => {
            const viewportRect = element.parentElement.getBoundingClientRect();
            return Array.from(element.children, slide => {
                const bounds = slide.getBoundingClientRect();
                return {
                    item: slide.querySelector('img').alt,
                    start: Math.max(0, bounds.left - viewportRect.left),
                    end: Math.min(viewportRect.width, bounds.right - viewportRect.left),
                };
            }).filter(part => part.end - part.start > 1.5).sort((a, b) => a.start - b.start);
        };
        if (!timing.length) return capture();
        const animation = element.getAnimations().find(candidate => candidate.effect.target === element);
        if (!animation) throw new Error('Carousel track has no snap animation');
        animation.pause();
        const duration = animation.effect.getComputedTiming().duration;
        const snapshots = timing.map(progress => {
            animation.currentTime = progress * duration;
            return capture();
        });
        animation.finish();
        return snapshots;
    };

    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + movement, y, { steps: 12 });
    const held = await track.evaluate(sample);
    assert.equal(await activeIndex(page), before, 'active slide stays selected during drag');
    await page.mouse.up();
    const frames = await track.evaluate(sample, [0, .25, .5, .75]);
    assert.deepEqual(frames[0].map(part => part.item), held.map(part => part.item), 'same slides at the held and release positions');
    const releaseDelta = Math.max(...held.flatMap((part, i) => [
        Math.abs(part.start - frames[0][i].start), Math.abs(part.end - frames[0][i].end),
    ]));
    assert.ok(releaseDelta < 2, surface + ' ' + crop + '% release moves ' + releaseDelta + 'px before snap');

    let largestGap = 0;
    for (const frame of [held, ...frames]) {
        let end = 0;
        for (const part of frame) {
            const separation = part.start - end;
            assert.ok(separation > -2, 'slide overlap ' + separation + 'px');
            largestGap = Math.max(largestGap, separation);
            end = part.end;
        }
        largestGap = Math.max(largestGap, width - end);
    }
    assert.ok(largestGap <= gap + 2, 'unexpected gap: ' + largestGap + 'px vs configured ' + gap + 'px');
    await clip.locator('[data-media-crop-copy]').first().waitFor({ state: 'detached' });
    const after = await activeIndex(page);
    assert.equal(after, (before + direction + 3) % 3);
    const clipBox = await clip.boundingBox();
    const centerBox = await active.boundingBox();
    assert.ok(Math.abs(centerBox.x - clipBox.x - (width - centerBox.width) / 2) < 1, 'the new active slide is centered');
    geometry.push({ surface, crop, movement, before, after, releaseDelta, largestGap, configuredGap: gap, held, frames });
}

async function checkCropRange(page, surface, crop) {
    const travel = crop === 0 ? .25 : .43;
    await checkCropGeometry(page, surface, crop, -travel, 1);
    if (crop === 75) {
        await checkCropGeometry(page, surface, crop, -travel, 1);
        await checkCropGeometry(page, surface, crop, travel, -1);
        await checkCropGeometry(page, surface, crop, -20, 0);
    }
}

try {
    const page = await mountEditor(browser, 3);
    await observe(page);
    const node = page.locator('[data-node-type="media_carousel"]');
    await node.hover();
    await node.locator(':scope > .pb-node-toolbar > .pb-node-label').click();
    const panel = page.locator('.side-panel');
    const mode = settingsField(panel, 'Side Slides').locator('select');
    const count = settingsField(panel, 'Slides Per View').locator('input');
    const effect = settingsField(panel, 'Effect').locator('select');
    await mode.selectOption('crop');
    await settingsField(panel, 'Side Crop').locator('input[type=number]').fill('75');
    assert.equal(await activeIndex(page), 1);
    await checkMouse(page, 'canvas', 'Crop 75% advances with mouse drag', -135, 2);
    await checkMouse(page, 'canvas', 'Crop 75% wraps forward', -135, 0);
    await checkMouse(page, 'canvas', 'Crop 75% wraps backward', 135, 2);
    await checkMouse(page, 'canvas', 'Crop 75% returns to the center item', 135, 1);
    await checkMouse(page, 'canvas', 'Short movement keeps the active slide', -20, 1);
    await checkMouse(page, 'canvas', 'Vertical movement keeps the active slide', 10, 1, -90);

    const video = panel.locator('.pb-pro-repeater__item').nth(1);
    await video.locator('.pb-pro-repeater__disclosure').click();
    await settingsField(video, 'Type').locator('select').selectOption('video');
    await settingsField(video, 'Video Link').locator('input').fill('https://www.youtube.com/watch?v=M7lc1UVf-VE');
    await checkLightbox(page, 'canvas');
    await checkMouse(page, 'canvas', 'Short drag over a video keeps it closed', -20, 1);
    await checkMouse(page, 'canvas', 'Dragging a video thumbnail advances without opening it', -130, 2);
    await checkMouse(page, 'canvas', 'Reverse drag restores the video tile', 130, 1);
    await checkLightbox(page, 'canvas');
    await page.getByTitle('Mobile', { exact: true }).click();
    await count.fill('3');
    await page.getByTitle('Desktop', { exact: true }).click();
    const payload = await captureSave(page);
    assert.equal(payload.layout[0].children[0].settings.sideSlidesMode, 'crop');
    assert.equal(payload.layout[0].children[0].settings.slidesToShowMobile, 3);

    await mode.selectOption('default');
    await count.fill('2');
    assert.equal(await activeIndex(page), 0);
    await checkMouse(page, 'canvas', 'Default slide mode advances', -100, 1);
    await checkMouse(page, 'canvas', 'Default slide mode reverses', 100, 0);
    for (const selected of ['fade', 'cube']) {
        await effect.selectOption(selected);
        await checkMouse(page, 'canvas', selected + ' advances with drag', -130, 1);
        await checkMouse(page, 'canvas', selected + ' reverses with drag', 130, 0);
    }
    assert.equal(await page.locator('[data-node-type="media_carousel"]').count(), 1);

    const front = await openParser(payload);
    await checkMouse(front, 'parser', 'Crop 75% advances with mouse drag', -135, 2);
    await checkMouse(front, 'parser', 'Crop 75% reverses with mouse drag', 135, 1);
    await checkLightbox(front, 'parser');
    await checkMouse(front, 'parser', 'Dragging the video thumbnail does not open it', -130, 2);
    await front.context().close();

    for (const selected of ['slide', 'fade', 'cube']) {
        const themedPayload = structuredClone(payload);
        Object.assign(themedPayload.layout[0].children[0].settings, { sideSlidesMode: 'default', slidesToShow: 2, effect: selected, infiniteLoop: false });
        const rendered = await openParser(themedPayload);
        await checkMouse(rendered, 'parser', selected + ' respects finite start', 95, 0);
        await checkMouse(rendered, 'parser', selected + ' advances without crop', -95, 1);
        await rendered.context().close();
    }

    const mobile = await openParser(payload, true);
    const touch = await mobile.context().newCDPSession(mobile);
    await swipe(mobile, touch, -94, 0, true);
    await expectPosition(mobile, 'parser', 'Cancelled touch gesture keeps current slide', 1);
    await swipe(mobile, touch, -94);
    await expectPosition(mobile, 'parser', 'Horizontal touch swipe advances at mobile width', 2);
    await swipe(mobile, touch, 94);
    await expectPosition(mobile, 'parser', 'Horizontal touch swipe reverses', 1);
    await mobile.evaluate(() => { document.body.style.minHeight = '200vh'; });
    await swipe(mobile, touch, 0, -130);
    await mobile.waitForFunction(() => window.scrollY > 30);
    await expectPosition(mobile, 'parser', 'Vertical touch still scrolls the page', 1);
    await mobile.context().close();

    await effect.selectOption('slide');
    await count.fill('3');
    await mode.selectOption('crop');
    await settingsField(panel, 'Transition Duration').locator('input[type=number]').fill('500');
    const cropControl = settingsField(panel, 'Side Crop').locator('input[type=number]');
    for (const crop of [75, 0, 100]) {
        await cropControl.fill(String(crop));
        await checkCropRange(page, 'canvas', crop);
        const specimen = structuredClone(payload);
        Object.assign(specimen.layout[0].children[0].settings, { sideSlidesCrop: crop + '%', transitionSpeed: 500 });
        const rendered = await openParser(specimen);
        await checkCropRange(rendered, 'parser', crop);
        await rendered.context().close();
    }

    assert.deepEqual(report.pageErrors, []);
    await writeFile(join(artifacts, 'media-drag-verification.json'), JSON.stringify(report, null, 2));
    await writeFile(join(artifacts, 'crop-geometry.json'), JSON.stringify(geometry, null, 2));
    console.log('Canvas: ' + report.canvas.length + ', parser: ' + report.parser.length + ', uncaught errors: ' + report.pageErrors.length);
    console.log('Crop geometry: ' + geometry.length + ' scenarios');
} finally {
    await browser.close();
}
