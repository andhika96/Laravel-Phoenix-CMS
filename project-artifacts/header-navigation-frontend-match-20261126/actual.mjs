import assert from 'node:assert/strict';
import { launch, openEditor, origin } from '../header-navigation-full-reaudit-20261126/browser-support.mjs';
import { extendScrollInTest, readHeader, scrollTo, writeJson } from './measure.mjs';

const { browser, page, errors, saves } = await launch({ width: 1820, height: 540 });
const report = { browser: browser.version(), tests: {}, errors, saveRequests: null };

function box([top, right, bottom, left], unit = 'px') {
    const profile = { top: top + unit, right: right + unit, bottom: bottom + unit, left: left + unit, unit, linked: false };
    return { ...profile, mode: 'desktop', preview_device: 'desktop', responsive: { all: profile, desktop: null, tablet: null, mobile: null } };
}

try {
    const frame = await openEditor(page);
    assert.ok(frame);
    const stored = await page.evaluate(() => {
        const state = window.headerNavigationEditorOptions;
        return { is_active: state.isActive, config_json: structuredClone(state.config) };
    });
    report.saved = stored;
    for (const [device, width] of Object.entries({ desktop: 1440, tablet: 820, mobile: 430 })) {
        const publicContext = await browser.newContext({ reducedMotion: 'reduce', ...(device === 'mobile' ? {
            isMobile: true, hasTouch: true,
            userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
        } : {}) });
        const homePage = await publicContext.newPage();
        homePage.on('pageerror', error => errors.push(error.message));
        await page.locator(`[data-preview-device="${device}"]`).click();
        await frame.waitForFunction(expected => innerWidth === expected, width);
        await scrollTo(frame, 0);
        const previewTop = await readHeader(frame);
        await homePage.setViewportSize({ width, height: previewTop.viewport.height });
        const response = await homePage.goto(origin + '/home', { waitUntil: 'domcontentloaded' });
        assert.equal(response.status(), 200);
        const homeTop = await readHeader(homePage);
        assert.deepEqual([homeTop.viewport.width, homeTop.viewport.height], [previewTop.viewport.width, previewTop.viewport.height]);
        assert.deepEqual(homeTop.geometry, previewTop.geometry, `${device} initial header geometry`);
        assert.equal(homeTop.colors.normal.color, previewTop.colors.normal.color, `${device} initial text color`);
        const cover = await homePage.locator('[data-frontend-header-hero] #ph-app-coverimage').evaluate(slider => ({
            top: slider.getBoundingClientRect().top, height: slider.getBoundingClientRect().height,
        }));
        assert.ok(cover.top <= homeTop.geometry.boxTop && cover.height > homeTop.geometry.boxBottom, `${device} hero behind the transparent header`);
        if (device === 'desktop') {
            await homePage.screenshot({ path: new URL('./home-desktop-top.png', import.meta.url).pathname.slice(1) });
            await page.locator('#previewFrame').screenshot({ path: new URL('./preview-desktop-top.png', import.meta.url).pathname.slice(1) });
        }
        const derivedSpace = homeTop.scroll.max <= 32;
        if (derivedSpace) await extendScrollInTest(homePage);
        const reachable = await homePage.evaluate(() => document.scrollingElement.scrollHeight - innerHeight);
        const target = Math.min(120, reachable, previewTop.scroll.max);
        assert.ok(target > 32, 'Expected a reachable scroll position past the header threshold');
        await Promise.all([scrollTo(frame, target), scrollTo(homePage, target)]);
        const [previewAfter, homeAfter] = await Promise.all([readHeader(frame), readHeader(homePage)]);
        report.tests[device] = { previewTop, homeTop, previewAfter, homeAfter, derivedSpace, cover };
        assert.deepEqual(homeAfter.geometry, previewAfter.geometry, `${device} scrolled header geometry`);
        assert.equal(homeAfter.colors.normal.color, previewAfter.colors.normal.color, `${device} scrolled text color`);
        if (device === 'desktop') {
            await homePage.screenshot({ path: new URL('./home-desktop-after.png', import.meta.url).pathname.slice(1) });
            await page.locator('#previewFrame').screenshot({ path: new URL('./preview-desktop-after.png', import.meta.url).pathname.slice(1) });
        }
        if (device === 'mobile') await homePage.screenshot({ path: new URL('./home-mobile-after.png', import.meta.url).pathname.slice(1) });
        await publicContext.close();
    }

    const samples = [];
    for (const position of ['fixed', 'sticky']) {
        const config = structuredClone(stored.config_json);
        config.behavior.position = position;
        const payload = { is_active: true, config_json: config };
        samples.push({ name: position + '-saved-settings', payload });

        const inherit = structuredClone(payload);
        inherit.config_json.behavior.sticky_offset_top = '12px';
        inherit.config_json.sizing.container_margin = box([16, 28, 12, 36]);
        inherit.config_json.sizing.container_margin_after_scroll = null;
        samples.push({ name: position + '-inherit-px', payload: inherit });

        const custom = structuredClone(inherit);
        custom.config_json.sizing.container_margin_after_scroll = box([6, 12, 4, 20]);
        samples.push({ name: position + '-custom-px', payload: custom });
    }
    const em = structuredClone(samples.find(item => item.name === 'sticky-inherit-px').payload);
    em.config_json.sizing.container_margin = box([1, 2, 1, 2], 'em');
    samples.push({ name: 'sticky-inherit-em', payload: em });
    await writeJson('./settings-modes.json', { samples });
    assert.deepEqual(saves, []);
    assert.deepEqual(errors, []);
} catch (error) {
    report.failure = error.message;
    process.exitCode = 1;
} finally {
    report.saveRequests = saves.length;
    await browser.close();
    await writeJson('./actual.json', report);
    console.log(JSON.stringify({ tests: Object.keys(report.tests), savedMode: report.saved?.config_json.behavior.position,
        active: report.saved?.is_active, failure: report.failure, errors, saveRequests: report.saveRequests }, null, 2));
}
