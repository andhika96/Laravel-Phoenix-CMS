import { join } from 'node:path';
import {
    artifactDir, choice, currentConfig, delayForPaint, launch, openEditor,
    openPanel, origin, saveJson, scrollStage, setBoxLinked, setSides
} from './browser-support.mjs';

function previewMeasure(page) {
    return page.evaluate(() => {
        const stage = document.querySelector('#deviceStage');
        const header = document.querySelector('#siteHeader');
        const container = document.querySelector('#headerContainer');
        const hero = document.querySelector('.hero-copy');
        const stageRect = stage.getBoundingClientRect();
        const headerRect = header.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        const heroRect = hero.getBoundingClientRect();
        const cs = getComputedStyle(container);
        const hs = getComputedStyle(header);
        const scale = stageRect.width / stage.offsetWidth;
        const inStage = px => Math.round(px / scale * 10) / 10;
        return {
            scroll: stage.scrollTop, maxScroll: stage.scrollHeight - stage.clientHeight,
            position: hs.position, scrolled: header.classList.contains('is-scrolled'),
            headerTop: inStage(headerRect.top - stageRect.top),
            headerHeight: inStage(headerRect.height),
            containerTop: inStage(containerRect.top - stageRect.top),
            containerBottom: inStage(headerRect.bottom - containerRect.bottom),
            containerLeft: inStage(containerRect.left - stageRect.left),
            containerRight: inStage(stageRect.right - containerRect.right),
            heroTop: inStage(heroRect.top - stageRect.top),
            computed: { top: cs.marginTop, bottom: cs.marginBottom, cssLeft: cs.getPropertyValue('--header-container-margin-left'),
                cssRight: cs.getPropertyValue('--header-container-margin-right') },
            backgrounds: { header: hs.backgroundColor, container: cs.backgroundColor },
            scrollCondition: document.querySelector('#headerPreviewCondition').value
        };
    });
}

async function measurePublic(context) {
    const page = await context.newPage();
    const response = await page.goto(origin + '/article', { waitUntil: 'domcontentloaded' });
    const measure = () => page.evaluate(() => {
        const header = document.querySelector('.ph-fe-header');
        const container = header?.querySelector('.ph-fe-header-container');
        if (!container) return { headerExists: !!header };
        const h = getComputedStyle(header);
        const c = getComputedStyle(container);
        const rect = container.getBoundingClientRect();
        const outer = header.getBoundingClientRect();
        return { active: header.dataset.headerNavigation === 'active', scroll: window.scrollY,
            viewportHeight: innerHeight, contentHeight: document.documentElement.scrollHeight, headerTop: outer.top,
            position: h.position, scrolled: header.classList.contains('is-scrolled'), containerTop: rect.top,
            containerBottom: outer.bottom - rect.bottom, containerLeft: rect.left, containerRight: innerWidth - rect.right,
            margins: [c.marginTop, c.marginRight, c.marginBottom, c.marginLeft],
            variables: ['top', 'right', 'bottom', 'left'].map(side => c.getPropertyValue('--ph-fe-container-margin-' + side)),
            backgrounds: [h.backgroundColor, c.backgroundColor] };
    });
    await delayForPaint(page);
    const atTop = await measure();
    await page.evaluate(() => window.scrollTo({ top: 250, behavior: 'instant' }));
    await delayForPaint(page);
    const afterScroll = await measure();
    await page.close();
    return { status: response.status(), atTop, afterScroll };
}

const { browser, context, page, errors, saves } = await launch();
const measurements = [];
try {
    const preview = await openEditor(page);
    const initial = await currentConfig(page);
    const activeBefore = await page.locator('#headerNavigationActive').isChecked();
    const publicCurrent = await measurePublic(context);
    await openPanel(page, 'layout', '#containerMarginTop');
    await choice(page, 'containerMode', 'fluid');
    await page.locator('#innerBg').check();
    for (const device of ['desktop', 'tablet', 'mobile']) {
        await page.locator(`[data-preview-device="${device}"]`).click();
        await openPanel(page, 'layout', '#containerMarginTop');
        await setBoxLinked(page, 'containerMargin', false);
        await page.locator('#containerMarginUnit').selectOption('px');
        await setSides(page, 'containerMargin', [24, 32, 16, 48]);
        for (const [widthMode, behavior] of ['container', 'fluid'].flatMap(mode =>
            ['fixed', 'sticky', 'stay'].map(position => [mode, position]))) {
            await openPanel(page, 'layout');
            await choice(page, 'containerMode', widthMode);
            await openPanel(page, 'advanced', '[data-control="headerBehavior"]');
            await choice(page, 'headerBehavior', behavior);
            if (behavior !== 'stay') await page.locator('#animateScroll').check();
            await scrollStage(page, 0);
            const atTop = await previewMeasure(page);
            if (device === 'desktop' && behavior === 'fixed' && widthMode === 'container') {
                await page.screenshot({ path: join(artifactDir, '01-fixed-top.png'), animations: 'disabled' });
            }
            await scrollStage(page, 220);
            const afterScroll = await previewMeasure(page);
            if (device === 'desktop' && behavior === 'fixed' && widthMode === 'container') {
                await page.screenshot({ path: join(artifactDir, '01-fixed-scrolled.png'), animations: 'disabled' });
            }
            measurements.push({ device, behavior, widthMode, background: 'container', atTop, afterScroll,
                configMargin: (await currentConfig(page)).sizing.container_margin.responsive[device] });
        }
    }
    await page.locator('[data-preview-device="desktop"]').click();
    await openPanel(page, 'layout', '#innerBg');
    await page.locator('#innerBg').uncheck();
    await openPanel(page, 'advanced', '[data-control="headerBehavior"]');
    await choice(page, 'headerBehavior', 'sticky');
    await page.locator('#animateScroll').check();
    await scrollStage(page, 0);
    const fullTop = await previewMeasure(page);
    await scrollStage(page, 220);
    const fullScrolled = await previewMeasure(page);

    // A one-rule browser override tests whether margin collapse explains the observed gap.
    await openPanel(page, 'layout', '#innerBg');
    await page.locator('#innerBg').check();
    await scrollStage(page, 0);
    const beforeOverrideTop = await previewMeasure(page);
    await scrollStage(page, 220);
    const beforeOverrideScrolled = await previewMeasure(page);
    const override = await page.addStyleTag({ content: '#siteHeader { display: flow-root; }' });
    await scrollStage(page, 0);
    const afterOverrideTop = await previewMeasure(page);
    await scrollStage(page, 220);
    const afterOverrideScrolled = await previewMeasure(page);
    await override.evaluate(element => element.remove());

    await saveJson('01-margin.json', { preview, activeBefore, initialMargin: initial.sizing.container_margin,
        initialBehavior: initial.behavior, initialLayout: initial.layout, publicCurrent, measurements,
        fullBackground: { atTop: fullTop, afterScroll: fullScrolled },
        flowRootExperiment: { beforeOverrideTop, beforeOverrideScrolled, afterOverrideTop, afterOverrideScrolled },
        savesIntercepted: saves.length, errors });
    console.log(JSON.stringify({
        browser: browser.version(), previewStatus: preview.status, initialBehavior: initial.behavior.position,
        initialMargin: initial.sizing.container_margin, publicCurrent, previewCases: measurements.map(item => ({
        mode: item.behavior, width: item.widthMode, device: item.device, position: item.afterScroll.position,
            top: [item.atTop.containerTop, item.afterScroll.containerTop],
            bottom: [item.atTop.containerBottom, item.afterScroll.containerBottom],
            horizontal: [[item.atTop.containerLeft, item.atTop.containerRight], [item.afterScroll.containerLeft, item.afterScroll.containerRight]],
            computed: item.afterScroll.computed })),
        isolatedGapAfterScroll: [beforeOverrideScrolled.containerTop, afterOverrideScrolled.containerTop], errors
    }, null, 2));
} finally {
    await browser.close();
}
