import { delayForPaint, launch, openEditor, openPanel, saveJson } from './browser-support.mjs';

const { browser, page, errors } = await launch();
try {
    await openEditor(page);
    const dropdown = page.locator('#headerInner .header-menu > li > a.has-dropdown').first();
    const state = () => dropdown.evaluate(link => ({
        expanded: link.getAttribute('aria-expanded'), toggle: link.getAttribute('data-bs-toggle'),
        childItems: link.nextElementSibling?.querySelectorAll('a').length ?? 0
    }));
    const original = await state();
    await openPanel(page, 'style');
    await page.locator('#headerBg').fill('#a2b3c4');
    await dropdown.evaluate(link => { window.previewAuditLink = link; });
    await dropdown.click();
    const firstClick = await state();
    const originalStillConnected = await page.evaluate(() => window.previewAuditLink.isConnected);
    if (!firstClick.expanded || firstClick.expanded === 'false') await dropdown.click();
    const secondClick = await state();
    const bootstrap = await page.evaluate(() => Boolean(window.bootstrap?.Dropdown));
    await dropdown.press('Escape');
    const afterEscape = await state();

    await openPanel(page, 'layout', '#headerHeight');
    await page.locator('#headerHeightUnit').selectOption('%');
    const heights = [];
    for (const percentage of [10, 30]) {
        await page.locator('#headerHeight').fill(String(percentage));
        await delayForPaint(page);
        heights.push(await page.locator('#headerInner').evaluate((inner, percent) => ({
            percentage: percent, rendered: inner.offsetHeight,
            viewport: document.querySelector('#deviceStage').clientHeight, css: getComputedStyle(inner).minHeight
        }), percentage));
    }
    const report = { original, firstClick, originalStillConnected, secondClick, afterEscape, bootstrap, heights, errors };
    await saveJson('06-preview-interaction.json', report);
    console.log(JSON.stringify(report, null, 2));
    if (firstClick.expanded !== 'true' || !originalStillConnected || afterEscape.expanded !== 'false'
        || heights.some(item => Math.abs(item.rendered - item.viewport * item.percentage / 100) > 1)) {
        process.exitCode = 1;
    }
} finally {
    await browser.close();
}
