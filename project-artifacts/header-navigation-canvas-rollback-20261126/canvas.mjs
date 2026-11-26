import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { choice, launch, openEditor, openPanel, origin, scrollStage } from '../header-navigation-full-reaudit-20261126/browser-support.mjs';

const run = process.argv[2] ?? 'after';
const { browser, page, context, errors } = await launch({ width: 1600, height: 1000 });
const result = { browser: browser.version(), devices: {}, checks: {}, errors };

function observeCanvas() {
    const header = document.querySelector('.ph-fe-header');
    const toolbar = header.querySelector('.navbar-toggler');
    const action = header.querySelector('.ph-fe-preview-action');
    const logo = header.querySelector('.ph-fe-preview-logo-mark');
    const notes = [...document.querySelectorAll('.header-preview-note h4')];
    return {
        width: innerWidth,
        brand: header.querySelector('.ph-fe-brand').textContent.replace(/\s+/g, ' ').trim(),
        logo: logo?.textContent.trim() ?? null,
        action: action && { text: action.textContent.trim(), visible: action.getClientRects().length > 0 },
        mobileMenu: toolbar.getClientRects().length > 0,
        visibleParentIcons: [...header.querySelectorAll('.ph-fe-parent-icon')].filter(icon => icon.getClientRects().length > 0).length,
        topBar: Boolean(document.querySelector('#headerPreviewTopBar')),
        forest: getComputedStyle(document.body).backgroundImage.includes('trees-on-forest-at-daytime-1083515.jpg'),
        hero: document.querySelector('.header-preview-hero h1').textContent.trim(),
        journal: document.querySelector('#previewJournalHeading').textContent.trim(),
        featured: document.querySelector('.header-preview-feature h3').textContent.trim(),
        notes: notes.map(note => note.textContent.trim()),
        footer: document.querySelector('.header-preview-journal-footer small').textContent.trim(),
        slider: Boolean(document.querySelector('.splide, #ph-app-coverimage')),
        scrollWidth: document.documentElement.scrollWidth,
    };
}

try {
    const frame = await openEditor(page);
    await page.locator('#headerNavigationActive').evaluate(input => {
        if (!input.checked) input.click();
    });
    await frame.locator('[data-header-navigation="active"]').waitFor();
    for (const [device, width] of Object.entries({ desktop: 1440, tablet: 820, mobile: 430 })) {
        await page.locator(`[data-preview-device="${device}"]`).click();
        await frame.waitForFunction(expected => innerWidth === expected, width);
        await frame.locator('.header-preview-feature img').scrollIntoViewIfNeeded();
        await frame.locator('.header-preview-feature img').evaluate(img => img.decode());
        await frame.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
        result.devices[device] = await frame.evaluate(observeCanvas);
    }

    await page.locator('[data-preview-device="desktop"]').click();
    await frame.waitForFunction(() => innerWidth === 1440);
    await openPanel(page, 'advanced');
    await choice(page, 'headerBehavior', 'sticky');
    await frame.locator('.ph-fe-header-position-sticky').waitFor();
    await page.locator('.header-preview-options > summary').click();
    await page.locator('#headerPreviewCondition').selectOption('50');
    result.scroll = await frame.evaluate(() => ({
        actual: scrollY,
        expected: Math.round((document.scrollingElement.scrollHeight - innerHeight) / 2),
    }));
    await page.locator('#resetPreview').click();
    await frame.waitForFunction(() => scrollY === 0);
    await page.locator('#headerPreviewSimulation').check();
    await scrollStage(page, 25);
    result.stickyTop = await frame.locator('.ph-fe-header').evaluate(header => Math.round(header.getBoundingClientRect().top));
    await choice(page, 'headerBehavior', 'fixed');
    await frame.locator('.ph-fe-header-position-fixed').waitFor();
    result.fixedTop = await frame.locator('.ph-fe-header').evaluate(header => Math.round(header.getBoundingClientRect().top));

    const homePage = await context.newPage();
    await homePage.goto(origin + '/home', { waitUntil: 'domcontentloaded' });
    result.home = await homePage.evaluate(() => ({
        route: location.pathname,
        sampleElements: document.querySelectorAll('.ph-fe-preview-logo-mark, .ph-fe-preview-action, .header-preview-hero').length,
        liveBrand: document.querySelector('.ph-fe-brand').textContent.trim(),
    }));

    for (const [name, canvas] of Object.entries(result.devices)) {
        result.checks[name] = canvas.logo === 'PH' && canvas.brand === 'PH Phoenix CMS' && canvas.forest &&
            canvas.hero === 'Room for bigger ideas.' && canvas.journal === 'A little space for inspiration.' &&
            canvas.featured === 'Good ideas need room to grow.' && canvas.notes.length === 3 && canvas.footer === 'Sample preview content' &&
            !canvas.topBar && !canvas.slider && canvas.visibleParentIcons === 0 && canvas.scrollWidth <= canvas.width &&
            canvas.action?.text === 'Get started' && canvas.action.visible === (name === 'desktop') && canvas.mobileMenu === (name !== 'desktop');
    }
    result.checks.halfCanvas = result.scroll.actual === result.scroll.expected && result.scroll.actual > 32;
    result.checks.scrollModes = result.stickyTop === 55 && result.fixedTop === 0;
    result.checks.publicHeader = result.home.route === '/home' && result.home.sampleElements === 0;
    assert.ok(Object.values(result.checks).every(Boolean) && errors.length === 0);
} catch (error) {
    result.failure = error.message;
    process.exitCode = 1;
} finally {
    await browser.close();
    await writeFile(new URL(`./canvas-${run}.json`, import.meta.url), JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify(result, null, 2));
}
