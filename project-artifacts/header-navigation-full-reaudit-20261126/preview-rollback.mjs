import { choice, launch, openEditor, openPanel, saveJson, scrollStage } from './browser-support.mjs';

const { browser, page, errors } = await launch();
const stage = process.argv[2] ?? 'after';
const report = {};
const id = name => page.locator('#' + name);

try {
    const preview = await openEditor(page);
    report.topBarStartsEnabled = await id('headerPreviewSimulation').isChecked() &&
        await preview.locator('#headerPreviewTopBar').count() === 1;
    report.hero = await preview.locator('.header-preview-hero h1').innerText();
    await openPanel(page, 'advanced');
    await choice(page, 'headerBehavior', 'sticky');
    await id('animateScroll').check();
    await openPanel(page, 'layout');
    await id('innerBg').check();
    await preview.locator('.ph-fe-header-inner-bg.ph-fe-header-animated').waitFor();
    await scrollStage(page, 170);
    await preview.locator('.ph-fe-header-inner-bg.is-scrolled').waitFor();
    report.containerFilter = await preview.locator('header.ph-fe-header').evaluate(header => getComputedStyle(header).backdropFilter);
    await id('innerBg').uncheck();
    await preview.locator('.ph-fe-header-full-bg.is-scrolled').waitFor();
    await preview.waitForFunction(() => getComputedStyle(document.querySelector('header.ph-fe-header')).backdropFilter === 'blur(12px)', undefined, { timeout: 3500 });
    report.fullWidthFilter = await preview.locator('header.ph-fe-header').evaluate(header => getComputedStyle(header).backdropFilter);
    report.passed = report.topBarStartsEnabled && report.containerFilter === 'none' &&
        report.fullWidthFilter === 'blur(12px)' && report.hero === 'Room for bigger ideas.' && errors.length === 0;
    console.log(JSON.stringify({ ...report, errors }, null, 2));
    if (!report.passed) process.exitCode = 1;
} finally {
    await saveJson('preview-rollback-' + stage + '.json', { ...report, errors });
    await browser.close();
}
