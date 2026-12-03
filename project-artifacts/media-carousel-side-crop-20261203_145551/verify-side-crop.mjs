import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { mountEditor, qaImage, settingsField } from './editor-fixture.mjs';

const artifacts = dirname(fileURLToPath(import.meta.url));
const repo = resolve(artifacts, '../..');
const origin = 'http://phoenix-carousel-qa.test';
const widget = '.pb-pro-media-carousel';
const errors = [];
const results = { canvas: [], parser: [] };
const effectResults = { canvas: [], parser: [] };
const browser = await chromium.launch({
    executablePath: 'C:/Users/aruna/AppData/Local/ms-playwright/chromium_headless_shell-1237/chrome-headless-shell-win64/chrome-headless-shell.exe',
});

function trackErrors(page) {
    page.on('pageerror', error => errors.push(error.message));
}

async function measure(page) {
    return page.locator(widget).evaluate(root => {
        const viewport = root.querySelector('.pb-pro-media-carousel__viewport').getBoundingClientRect();
        const slides = Array.from(root.querySelectorAll('.pb-pro-media-carousel__slide')).map((item, index) => {
            const bounds = item.getBoundingClientRect();
            const styles = getComputedStyle(item);
            const image = item.querySelector('img');
            const visible = styles.visibility === 'hidden' || Number(styles.opacity) === 0 ? 0 :
                Math.max(0, Math.min(bounds.right, viewport.right) - Math.max(bounds.left, viewport.left));
            return {
                index,
                title: image.alt,
                active: item.classList.contains('is-active'),
                visible: Math.round(100 * visible / bounds.width),
                width: bounds.width,
                midpoint: (bounds.left + bounds.right) / 2,
                inert: item.inert,
                imageHeight: parseFloat(getComputedStyle(image).height),
            };
        });
        const visibleSlides = slides.filter(slide => slide.visible > 0).sort((a, b) => a.midpoint - b.midpoint);
        return {
            cropped: root.classList.contains('is-side-cropped'),
            width: viewport.width,
            trackTransform: getComputedStyle(root.querySelector('.pb-pro-carousel__track')).transform,
            firstSlideOffset: root.querySelector('.pb-pro-media-carousel__slide').offsetLeft,
            midpoint: (viewport.left + viewport.right) / 2,
            active: slides.find(slide => slide.active).index,
            imageHeight: slides.find(slide => slide.active).imageHeight,
            visible: visibleSlides.map(slide => slide.visible),
            indexes: visibleSlides.map(slide => slide.index),
            slides,
        };
    });
}

async function check(page, path, label, expected) {
    const actual = await measure(page);
    for (const [key, value] of Object.entries(expected)) {
        assert.deepEqual(actual[key], value, label + ': ' + key + ' ' + JSON.stringify(actual));
    }
    if (actual.cropped) {
        assert.ok(Math.abs(actual.slides[actual.active].midpoint - actual.midpoint) <= 1, label + ': centered');
        assert.equal(actual.slides[actual.active].visible, 100, label + ': full center width');
        assert.ok(actual.slides.every(slide => slide.inert === (slide.visible === 0)), label + ': offscreen slides are inert');
    }
    results[path].push({ label, active: actual.active, visible: actual.visible, indexes: actual.indexes, width: actual.width, imageHeight: actual.imageHeight });
}

function parserMarkup(payload) {
    const process = spawnSync('php', [join(artifacts, 'render-parser.php')], {
        cwd: repo,
        input: JSON.stringify(payload),
        encoding: 'utf8',
        maxBuffer: 4 * 1024 * 1024,
        env: {
            ...globalThis.process.env,
            APP_CONFIG_CACHE: join(artifacts, 'no-config-cache.php'),
            APP_ENV: 'testing',
            APP_URL: origin,
            DB_CONNECTION: 'sqlite',
            DB_DATABASE: ':memory:',
            CACHE_STORE: 'array',
            SESSION_DRIVER: 'array',
            VIEW_COMPILED_PATH: join(artifacts, 'blade-cache'),
        },
    });
    assert.equal(process.status, 0, process.stderr || process.stdout);
    assert.match(process.stdout, /data-pb-module-style="media_carousel"/);
    assert.match(process.stdout, /data-pb-module-runtime="media_carousel"/);
    return process.stdout;
}

async function parserPage(payload) {
    const markup = parserMarkup(payload);
    const context = await browser.newContext({ viewport: { width: 1440, height: 850 }, serviceWorkers: 'block' });
    await context.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (url.origin !== origin) return route.abort();
        if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: markup });
        const image = /^\/qa-images\/([0-4])\.jpg$/.exec(url.pathname);
        if (image) return route.fulfill({ path: qaImage(repo, Number(image[1])) });
        if (/^\/(?:assets|js)\/[\w./-]+$/.test(url.pathname) && !url.pathname.includes('..')) {
            return route.fulfill({ path: join(repo, 'public', url.pathname.slice(1)) });
        }
        return route.fulfill({ status: 404, body: '' });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8500);
    trackErrors(page);
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator(widget + '[data-pb-pro-ready]').waitFor();
    return page;
}

function withParserSettings(payload, settings) {
    const copy = structuredClone(payload);
    Object.assign(copy.layout[0].children[0].settings, settings);
    return copy;
}

async function save(page) {
    const [request] = await Promise.all([
        page.waitForRequest(request => request.url() === origin + '/save' && request.method() === 'POST'),
        page.locator('.topbar-right .top-action.primary').click(),
    ]);
    return request.postDataJSON();
}

async function checkEffect(page, path, effect, label = 'Next slide', duration = 640) {
    const actual = await page.locator(widget).evaluate(async (root, buttonLabel) => {
        const track = root.querySelector('.pb-pro-carousel__track');
        const slides = Array.from(track.children);
        await Promise.all(slides.map(slide => slide.querySelector('img').decode()));
        const active = () => slides.findIndex(slide => slide.classList.contains('is-active'));
        const before = active();
        const layout = getComputedStyle(track).display;
        const slideOffsets = slides.map(slide => Math.round(slide.getBoundingClientRect().left));
        const bounds = Object.fromEntries([root.closest('[data-pro-widget]') || root.parentElement, root, track.parentElement, track, slides[0]].map((node, index) => {
            const box = node.getBoundingClientRect();
            const computed = getComputedStyle(node);
            return [index, { width: box.width, height: box.height, cssWidth: computed.width, mediaWidth: computed.getPropertyValue('--media-width'), display: computed.display }];
        }));
        const ancestors = [];
        for (let node = root.parentElement; node && node !== document.body; node = node.parentElement) {
            const style = getComputedStyle(node);
            ancestors.push({ id: node.id, class: node.className, width: style.width, display: style.display,
                flex: style.flex, alignSelf: style.alignSelf, justifyContent: style.justifyContent, inline: node.style.cssText });
        }
        root.querySelector(`button[aria-label="${buttonLabel}"]`).click();
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const after = active();
        const animations = [track, ...slides].flatMap(node => node.getAnimations().map(animation => {
            animation.pause();
            const duration = animation.effect.getTiming().duration;
            animation.currentTime = duration * .3;
            const style = getComputedStyle(node);
            const transform = style.transform === 'none' ? new DOMMatrix() : new DOMMatrix(style.transform);
            return {
                sample: { property: animation.transitionProperty, duration, index: slides.indexOf(node),
                    opacity: Number(style.opacity), visibility: style.visibility, x: transform.m41, yRotation: transform.m13 },
            };
        }));
        return { before, after, layout, slideOffsets, bounds, ancestors, inert: slides.map(slide => slide.inert),
            animations: animations.map(entry => entry.sample) };
    }, label);
    assert.notEqual(actual.before, actual.after, `${path} ${effect} ${label} changes slide`);
    const debug = `${path} ${effect} ${label} ${JSON.stringify(actual)}`;
    const animations = actual.animations.sort((a, b) => a.index - b.index);
    assert.ok(animations.every(sample => sample.duration === duration), debug);
    if (effect === 'slide') {
        assert.equal(animations.length, 1, debug);
        assert.equal(animations[0].property, 'transform', debug);
        assert.equal(animations[0].index, -1, debug);
        assert.ok(animations[0].x !== 0, debug);
    } else if (effect === 'instant') {
        assert.deepEqual(animations, [], debug);
    } else {
        assert.equal(new Set(actual.slideOffsets).size, 1, debug);
        assert.deepEqual(animations.map(sample => sample.index), [actual.before, actual.after].sort((a, b) => a - b), debug);
        assert.ok(animations.every(sample => sample.visibility === 'visible'), debug);
        assert.deepEqual(actual.inert, actual.inert.map((_, index) => index !== actual.after), debug);
        if (effect === 'fade') assert.ok(animations.every(sample => sample.property === 'opacity' && sample.opacity > 0 && sample.opacity < 1), debug);
        if (effect === 'cube') {
            assert.ok(animations.every(sample => Math.abs(sample.yRotation) > .1), debug);
            const direction = label === 'Previous slide' ? -1 : 1;
            assert.equal(Math.sign(animations.find(sample => sample.index === actual.after).yRotation), -direction, debug);
        }
        if (label === 'Next slide') await page.screenshot({ path: join(artifacts, `${path}-${effect}-transition.png`) });
    }
    await page.locator(widget).evaluate(root => {
        const track = root.querySelector('.pb-pro-carousel__track');
        for (const node of [track, ...track.children]) for (const animation of node.getAnimations()) animation.finish();
    });
    effectResults[path].push({ effect, label, ...actual });
}

async function checkCropMotion(page, path, label, { keepEdges = true, leaveRunning = false, screenshot = false } = {}) {
    const actual = await page.locator(widget).evaluate(async (root, buttonLabel) => {
        const track = root.querySelector('.pb-pro-carousel__track');
        const viewport = root.querySelector('.pb-pro-media-carousel__viewport');
        const snapshot = () => {
            const bounds = viewport.getBoundingClientRect();
            const cards = Array.from(track.querySelectorAll('.pb-pro-media-carousel__slide')).map(item => {
                const rect = item.getBoundingClientRect();
                return { title: item.querySelector('img').alt, left: Math.max(rect.left, bounds.left) - bounds.left,
                    right: Math.min(rect.right, bounds.right) - bounds.left };
            }).filter(card => card.right - card.left > .75).sort((a, b) => a.left - b.left);
            return { width: bounds.width, cards };
        };
        const before = snapshot();
        root.querySelector(`button[aria-label="${buttonLabel}"]`).click();
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const animations = track.getAnimations({ subtree: true });
        animations.forEach(animation => animation.pause());
        const frames = [0, .15, .3, .5, .75, .95].map(progress => {
            for (const animation of animations) animation.currentTime = animation.effect.getTiming().duration * progress;
            return { progress, ...snapshot() };
        });
        return { before, frames, animationCount: animations.length };
    }, label);
    assert.equal(actual.animationCount, 1, `${path} ${label} moves the entire track once`);
    const samePanels = (a, b) => a.length === b.length && a.every((card, index) => {
        const other = b[index];
        return card.title === other.title && Math.abs(card.left - other.left) < 1.1 && Math.abs(card.right - other.right) < 1.1;
    });
    assert.ok(samePanels(actual.before.cards, actual.frames[0].cards), `${path} ${label} starts in place ${JSON.stringify(actual)}`);
    for (const frame of actual.frames) {
        const debug = `${path} ${label} ${JSON.stringify(frame)}`;
        assert.ok(frame.cards.every((card, index) => index === 0 || card.left >= frame.cards[index - 1].right - 1), 'No overlap ' + debug);
        if (keepEdges) {
            assert.ok(frame.cards[0].left <= 21 && frame.cards.at(-1).right >= frame.width - 21, 'No blank edge beyond the slide gap ' + debug);
        }
    }
    if (screenshot) {
        await page.locator(widget).evaluate(root => {
            for (const animation of root.getAnimations({ subtree: true })) animation.currentTime = animation.effect.getTiming().duration * .3;
        });
        await page.screenshot({ path: join(artifacts, `${path}-crop-75-transition.png`) });
    }
    await page.locator(widget).evaluate((root, leaveRunning) => {
        for (const animation of root.getAnimations({ subtree: true })) {
            if (leaveRunning) animation.currentTime = animation.effect.getTiming().duration * .32;
            else animation.finish();
        }
    }, leaveRunning);
    return { label, ...actual };
}

try {
    const page = await mountEditor(browser);
    trackErrors(page);
    const target = page.locator(widget);
    const editorNode = page.locator('[data-node-type="media_carousel"]');
    await editorNode.hover();
    await editorNode.locator(':scope > .pb-node-toolbar > .pb-node-label').click();
    const sidebar = page.locator('.side-panel');
    const effect = settingsField(sidebar, 'Effect').locator('select');
    const mode = settingsField(sidebar, 'Side Slides').locator('select');
    const percent = settingsField(sidebar, 'Side Crop').locator('input[type=number]');
    const next = target.getByRole('button', { name: 'Next slide' });
    const previous = target.getByRole('button', { name: 'Previous slide' });

    assert.equal(await mode.inputValue(), 'default');
    await check(page, 'canvas', 'Default desktop', { cropped: false, visible: [100, 100, 100] });
    await effect.selectOption('cube');
    assert.equal(await mode.inputValue(), 'default');
    await sidebar.getByText('Choose the Slide effect to display cropped side slides.').waitFor();
    await mode.selectOption('crop');
    assert.equal(await percent.inputValue(), '42');
    await check(page, 'canvas', 'Cube with Slides Per View 3 and crop stored', { cropped: false, visible: [100] });
    await mode.scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(artifacts, 'canvas-cube-side-slides-settings.png') });
    await effect.selectOption('slide');
    await check(page, 'canvas', 'Crop 42%', { cropped: true, active: 1, visible: [58, 100, 58], indexes: [0, 1, 2], imageHeight: 300 });
    await percent.scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(artifacts, 'canvas-crop-42.png') });

    for (const center of [2, 3, 4, 0, 1]) {
        await next.click();
        await check(page, 'canvas', 'Loop ' + center, { active: center, visible: [58, 100, 58] });
    }
    await percent.fill('0');
    await check(page, 'canvas', 'Crop 0%', { cropped: true, active: 1, visible: [100, 100, 100] });
    await percent.fill('100');
    await check(page, 'canvas', 'Crop 100%', { active: 1, visible: [100], indexes: [1] });
    await mode.selectOption('default');
    await check(page, 'canvas', 'Back to Default', { cropped: false, visible: [100, 100, 100] });
    await mode.selectOption('crop');
    assert.equal(await percent.inputValue(), '100');
    await percent.fill('42');

    await page.getByTitle('Tablet', { exact: true }).click();
    assert.equal(await mode.count(), 0);
    await check(page, 'canvas', 'Tablet 2', { cropped: false, visible: [100, 100] });
    await page.getByTitle('Mobile', { exact: true }).click();
    assert.equal(await mode.count(), 0);
    await settingsField(sidebar, 'Slides Per View').locator('input[type=number]').fill('3');
    assert.equal(await mode.inputValue(), 'crop');
    await percent.fill('25');
    await check(page, 'canvas', 'Mobile 3 at 25%', { cropped: true, active: 1, visible: [75, 100, 75] });
    await page.getByTitle('Desktop', { exact: true }).click();
    assert.equal(await percent.inputValue(), '42');
    await check(page, 'canvas', 'Desktop restored', { cropped: true, active: 1, visible: [58, 100, 58] });

    const payload = await save(page);
    const saved = payload.layout[0].children[0].settings;
    assert.equal(saved.sideSlidesMode, 'crop');
    assert.equal(saved.sideSlidesCrop, '42%');
    assert.equal(saved.sideSlidesCropMobile, '25%');
    assert.equal(saved.slidesToShowMobile, 3);

    const render = await parserPage(payload);
    const front = render.locator(widget);
    await check(render, 'parser', 'Saved desktop at 42%', { cropped: true, active: 1, visible: [58, 100, 58], indexes: [0, 1, 2], imageHeight: 300 });
    await render.screenshot({ path: join(artifacts, 'parser-crop-42.png') });
    for (const center of [2, 3, 4, 0, 1]) {
        await front.getByRole('button', { name: 'Next slide' }).click();
        await check(render, 'parser', 'Loop ' + center, { active: center, visible: [58, 100, 58] });
    }
    await render.setViewportSize({ width: 900, height: 760 });
    await front.locator('[data-pro-next]').waitFor();
    await render.waitForFunction(() => !document.querySelector('.pb-pro-media-carousel').classList.contains('is-side-cropped'));
    await check(render, 'parser', 'Tablet 2', { cropped: false, visible: [100, 100] });
    await render.setViewportSize({ width: 580, height: 760 });
    await render.waitForFunction(() => document.querySelector('.pb-pro-media-carousel').classList.contains('is-side-cropped'));
    await check(render, 'parser', 'Mobile 3 at 25%', { cropped: true, active: 1, visible: [75, 100, 75] });

    const noLoop = await parserPage(withParserSettings(payload, { sideSlidesCrop: '100%', infiniteLoop: false }));
    await check(noLoop, 'parser', 'Crop 100% without loop', { cropped: true, active: 1, visible: [100] });
    const back = noLoop.locator(widget).getByRole('button', { name: 'Previous slide' });
    await back.click();
    assert.equal(await back.isDisabled(), true);
    await check(noLoop, 'parser', 'Fixed beginning without loop', { cropped: true, active: 0, visible: [100] });

    const classic = await parserPage(withParserSettings(payload, { sideSlidesMode: 'default' }));
    await check(classic, 'parser', 'Default with saved percentages', { cropped: false, visible: [100, 100, 100] });
    const coverflow = await parserPage(withParserSettings(payload, { skin: 'coverflow' }));
    await check(coverflow, 'parser', 'Coverflow in crop mode', { cropped: true, active: 1, visible: [58, 100, 58] });
    assert.deepEqual(errors, []);
    const report = { ...results, saved: { sideSlidesMode: saved.sideSlidesMode, sideSlidesCrop: saved.sideSlidesCrop, sideSlidesCropMobile: saved.sideSlidesCropMobile }, pageErrors: errors };
    await writeFile(join(artifacts, 'browser-verification.json'), JSON.stringify(report, null, 2));
    console.log(`Crop verified in ${report.canvas.length} canvas and ${report.parser.length} parser scenarios`);

    if (process.argv.includes('--effects')) {
        await mode.selectOption('default');
        const duration = settingsField(sidebar, 'Transition Duration').locator('input[type=number]');
        await duration.fill('640');
        await checkEffect(page, 'canvas', 'slide');
        for (const name of ['fade', 'cube']) {
            await effect.selectOption(name);
            await checkEffect(page, 'canvas', name);
            await checkEffect(page, 'canvas', name, 'Previous slide');
            const savedEffect = await save(page);
            assert.equal(savedEffect.layout[0].children[0].settings.effect, name);
            assert.equal(savedEffect.layout[0].children[0].settings.transitionSpeed, 640);
            const rendered = await parserPage(savedEffect);
            await checkEffect(rendered, 'parser', name);
            await checkEffect(rendered, 'parser', name, 'Previous slide');
        }
        await effect.selectOption('slide');
        await checkEffect(page, 'canvas', 'slide', 'Previous slide');
        await checkEffect(await parserPage(withParserSettings(payload, { sideSlidesMode: 'default', transitionSpeed: 640 })), 'parser', 'slide');
        for (const path of ['canvas', 'parser']) {
            const samples = effectResults[path].filter(entry => entry.label === 'Next slide' && ['slide', 'fade', 'cube'].includes(entry.effect));
            assert.equal(samples.length, 3);
            assert.ok(samples.every(entry => Math.abs(entry.bounds[2].width - samples[0].bounds[2].width) <= 1),
                `${path} effect should not change the carousel width ${JSON.stringify(samples.map(entry => [entry.effect, entry.bounds[2].width]))}`);
        }

        await effect.selectOption('cube');
        await duration.fill('0');
        await checkEffect(page, 'canvas', 'instant');
        await checkEffect(await parserPage(await save(page)), 'parser', 'instant');
        for (const name of ['slide', 'fade', 'cube']) {
            const rendered = await parserPage(withParserSettings(payload, { effect: name, transitionSpeed: 640 }));
            await rendered.emulateMedia({ reducedMotion: 'reduce' });
            await checkEffect(rendered, 'parser', 'instant');
        }
        assert.deepEqual(errors, []);
        await writeFile(join(artifacts, 'effects-verification.json'), JSON.stringify({ ...effectResults, pageErrors: errors }, null, 2));
        console.log(`Effects verified in ${effectResults.canvas.length} canvas and ${effectResults.parser.length} parser scenarios`);
    }

    if (process.argv.includes('--motion')) {
        const moving = await mountEditor(browser, 3);
        trackErrors(moving);
        const node = moving.locator('[data-node-type="media_carousel"]');
        await node.hover();
        await node.locator(':scope > .pb-node-toolbar > .pb-node-label').click();
        const panel = moving.locator('.side-panel');
        await settingsField(panel, 'Side Slides').locator('select').selectOption('crop');
        await settingsField(panel, 'Side Crop').locator('input[type=number]').fill('75');
        await settingsField(panel, 'Transition Duration').locator('input[type=number]').fill('640');
        await check(moving, 'canvas', 'Three items at 75%', { cropped: true, active: 1, visible: [25, 100, 25] });
        const motionPayload = await save(moving);
        const rendered = await parserPage(motionPayload);
        await check(rendered, 'parser', 'Three items at 75%', { cropped: true, active: 1, visible: [25, 100, 25] });
        const motion = { canvas: [], parser: [] };
        for (const [path, target] of [['canvas', moving], ['parser', rendered]]) {
            for (const [index, label] of ['Next slide', 'Next slide', 'Previous slide', 'Previous slide'].entries()) {
                motion[path].push(await checkCropMotion(target, path, label, { screenshot: index === 0 }));
            }
            motion[path].push({ ...await checkCropMotion(target, path, 'Next slide', { leaveRunning: true }), interruption: 'start' });
            motion[path].push({ ...await checkCropMotion(target, path, 'Previous slide'), interruption: 'reverse' });
            await target.locator('[data-media-crop-copy]').first().waitFor({ state: 'detached' });
            await check(target, path, 'Motion completed', { cropped: true, active: 1, visible: [25, 100, 25] });
        }
        const grouped = await parserPage(withParserSettings(motionPayload, { slidesToScroll: 2 }));
        motion.parser.push({ ...await checkCropMotion(grouped, 'parser', 'Next slide'), slidesToScroll: 2 });
        const finite = await parserPage(withParserSettings(motionPayload, { infiniteLoop: false }));
        motion.parser.push(await checkCropMotion(finite, 'parser', 'Previous slide', { keepEdges: false }));
        await check(finite, 'parser', 'No wrap at the start', { cropped: true, active: 0, visible: [100, 25] });
        assert.deepEqual(errors, []);
        await writeFile(join(artifacts, 'crop-motion-verification.json'), JSON.stringify({ ...motion, pageErrors: errors }, null, 2));
        console.log(`Crop motion verified in ${motion.canvas.length} canvas and ${motion.parser.length} parser scenarios`);
    }
} finally {
    await browser.close();
}

