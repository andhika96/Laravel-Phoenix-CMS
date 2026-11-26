import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
    artifactDir, choice, currentConfig, launch, openEditor, openPanel, saveJson,
    scrollStage, setBoxLinked, setSides,
} from './browser-support.mjs';

const { browser, page, errors, saves, setSaveResponse } = await launch();
const byId = id => page.locator('#' + id);
const device = name => page.locator(`[data-preview-device="${name}"]`).click();
const custom = byId('marginAfterScrollEnabled');
const offset = byId('stickyOffsetTop');
const afterBox = 'containerMarginAfterScroll';
const report = {};

async function measure(at) {
    await scrollStage(page, at);
    return page.evaluate(() => {
        const stage = document.getElementById('deviceStage');
        const stageRect = stage.getBoundingClientRect();
        const scale = stageRect.width / stage.offsetWidth;
        const top = element => Math.round((element.getBoundingClientRect().top - stageRect.top) / scale);
        const header = document.getElementById('siteHeader');
        const bar = document.getElementById('headerPreviewTopBar');
        const container = document.getElementById('headerContainer');
        const inner = getComputedStyle(container);
        const style = getComputedStyle(header);
        return {
            scroll: stage.scrollTop, barTop: top(bar), barHeight: bar.offsetHeight,
            headerTop: top(header), containerTop: top(container),
            position: style.position, offset: style.top, animatedState: header.classList.contains('is-scrolled'),
            afterScroll: header.classList.contains('is-after-scroll'),
            marginTop: inner.marginTop, marginBottom: inner.marginBottom,
            left: inner.getPropertyValue('--header-container-margin-left'),
            right: inner.getPropertyValue('--header-container-margin-right'),
        };
    });
}

async function resetPreview() {
    await page.locator('.header-preview-options > summary').click();
    await byId('resetPreview').click();
    await page.waitForFunction(() => document.getElementById('deviceStage').scrollTop === 0);
    await page.keyboard.press('Escape');
}

try {
    if (process.argv.includes('--verify-reload')) {
        const saved = JSON.parse(await readFile(join(artifactDir, 'editor-roundtrip.json'), 'utf8'));
        await page.addInitScript(config => {
            let editorOptions;
            Object.defineProperty(window, 'headerNavigationEditorOptions', {
                configurable: true,
                get: () => editorOptions,
                set: options => { editorOptions = { ...options, config }; },
            });
        }, saved);
        await openEditor(page);
        await openPanel(page, 'advanced');
        assert.equal(await offset.inputValue(), '12');
        assert.equal(await custom.isChecked(), true);
        assert.equal(await byId(afterBox + 'Top').inputValue(), '6');
        await device('mobile');
        assert.equal(await byId(afterBox + 'Top').inputValue(), '3');
        const scrolled = await measure(220);
        assert.equal(scrolled.headerTop, 12);
        assert.equal(scrolled.marginTop, '3px');
        assert.deepEqual(errors, []);
        await saveJson('03-editor-reload.json', { desktopOffset: 12, mobileAfterScroll: scrolled, errors });
        console.log('Editor reload restored the persisted offset and mobile margin.');
    } else {
        await openEditor(page);
        await device('desktop');
        await openPanel(page, 'advanced');
        await choice(page, 'headerBehavior', 'sticky');
        assert.equal(await offset.inputValue(), '0');
        assert.equal(await custom.isChecked(), false);
        assert.equal(await byId('marginAfterScrollControl').isVisible(), false);
        assert.equal((await currentConfig(page)).sizing.container_margin_after_scroll, null);
        await byId('animateScroll').uncheck();

        await openPanel(page, 'layout', '#containerMarginTop');
        await choice(page, 'containerMode', 'fluid');
        await setBoxLinked(page, 'containerMargin', false);
        await byId('containerMarginUnit').selectOption('px');
        await setSides(page, 'containerMargin', [24, 30, 16, 40]);
        await device('mobile');
        await setBoxLinked(page, 'containerMargin', false);
        await byId('containerMarginUnit').selectOption('px');
        await setSides(page, 'containerMargin', [12, 14, 8, 16]);
        await device('desktop');
        await openPanel(page, 'advanced');

        report.stickyStart = await measure(0);
        assert.equal(report.stickyStart.position, 'sticky');
        assert.equal(report.stickyStart.barHeight, 80);
        assert.equal(report.stickyStart.headerTop, 80);
        assert.equal(report.stickyStart.containerTop, 104);
        report.stickyDuringTopBar = await measure(25);
        assert.equal(report.stickyDuringTopBar.headerTop, 55);
        assert.equal(report.stickyDuringTopBar.barTop, -25);
        await page.screenshot({ path: join(artifactDir, 'preview-sticky-at-25px.png'), animations: 'disabled' });
        report.inheritDesktop = await measure(220);
        assert.equal(report.inheritDesktop.headerTop, 0);
        assert.equal(report.inheritDesktop.containerTop, 24);
        assert.equal(report.inheritDesktop.marginBottom, '16px');

        await choice(page, 'headerBehavior', 'fixed');
        assert.equal(await offset.isVisible(), false);
        report.fixedDuringTopBar = await measure(25);
        assert.equal(report.fixedDuringTopBar.position, 'fixed');
        assert.equal(report.fixedDuringTopBar.barTop, -25);
        assert.equal(report.fixedDuringTopBar.headerTop, 0);
        await page.screenshot({ path: join(artifactDir, 'preview-fixed-at-25px.png'), animations: 'disabled' });

        await choice(page, 'headerBehavior', 'sticky');
        await byId('stickyOffsetControl').getByRole('button', { name: 'Increase sticky offset' }).click();
        assert.equal(await offset.inputValue(), '1');
        await offset.fill('12');
        assert.equal((await measure(0)).headerTop, 80);
        assert.equal((await measure(65)).headerTop, 15);
        assert.equal((await measure(69)).headerTop, 12);
        report.stickyWithOffset = await measure(220);
        assert.equal(report.stickyWithOffset.containerTop, 36);

        await custom.check();
        assert.equal(await byId(afterBox + 'Top').inputValue(), '24');
        await setBoxLinked(page, afterBox, false);
        await setSides(page, afterBox, [6, 14, 8, 12]);
        report.beforeThreshold = await measure(32);
        assert.equal(report.beforeThreshold.marginTop, '24px');
        assert.equal(report.beforeThreshold.afterScroll, false);
        report.afterThreshold = await measure(33);
        assert.equal(report.afterThreshold.marginTop, '6px');
        assert.equal(report.afterThreshold.afterScroll, true);
        report.customSticky = await measure(220);
        assert.equal(report.customSticky.containerTop, 18);
        assert.equal(report.customSticky.marginBottom, '8px');
        assert.equal(report.customSticky.left, '12px');
        assert.equal(report.customSticky.right, '14px');
        assert.equal(report.customSticky.animatedState, false);

        await device('mobile');
        assert.equal(await byId(afterBox + 'Top').inputValue(), '12');
        await setBoxLinked(page, afterBox, false);
        await setSides(page, afterBox, [3, 6, 4, 8]);
        report.mobileTop = await measure(0);
        report.mobileAfter = await measure(220);
        assert.equal(report.mobileTop.marginTop, '12px');
        assert.equal(report.mobileAfter.marginTop, '3px');
        assert.equal(report.mobileAfter.marginBottom, '4px');
        assert.equal(report.mobileAfter.headerTop, 12);
        await custom.uncheck();
        report.mobileInheritanceRestored = await measure(220);
        assert.equal(report.mobileInheritanceRestored.marginTop, '12px');
        assert.equal((await currentConfig(page)).sizing.container_margin_after_scroll, null);
        await custom.check();
        assert.equal(await byId(afterBox + 'Top').inputValue(), '3');

        await device('desktop');
        assert.equal(await byId(afterBox + 'Top').inputValue(), '6');
        await choice(page, 'headerBehavior', 'fixed');
        report.customFixed = await measure(220);
        assert.equal(report.customFixed.headerTop, 0);
        assert.equal(report.customFixed.marginTop, '6px');
        await choice(page, 'headerBehavior', 'stay');
        assert.equal(await custom.isDisabled(), true);
        report.stayAfterScroll = await measure(220);
        assert.equal(report.stayAfterScroll.afterScroll, false);
        assert.equal(report.stayAfterScroll.marginTop, '24px');

        await choice(page, 'headerBehavior', 'sticky');
        await resetPreview();
        report.afterReset = await measure(0);
        assert.equal(report.afterReset.marginTop, '24px');
        assert.equal(report.afterReset.headerTop, 80);
        setSaveResponse(sent => ({ status: 200, json: { success: true, data: sent } }));
        await byId('saveHeaderNavigation').click();
        await page.waitForFunction(() => document.getElementById('headerNavigationSaveStatus').textContent.includes('Saved to database'));
        assert.equal(saves.length, 1);
        assert.equal(saves[0].config_json.behavior.sticky_offset_top, '12px');
        assert.equal(saves[0].config_json.sizing.container_margin_after_scroll.responsive.mobile.top, '3px');
        assert.deepEqual(errors, []);
        await saveJson('sticky-payload.json', saves[0]);
        console.log('Preview verified on the real editor, desktop and mobile, through an intercepted Save.');
    }
} finally {
    if (!process.argv.includes('--verify-reload')) await saveJson('01-sticky-preview.json', { report, errors });
    await browser.close();
}
