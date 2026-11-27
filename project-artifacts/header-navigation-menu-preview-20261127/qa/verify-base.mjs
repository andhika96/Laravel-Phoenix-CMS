import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/aruna/AppData/Local/npm-cache/_npx/9b853437c4cd15c0/node_modules/playwright');
const browser = await chromium.launch({ headless: true });
try {
    const page = await browser.newPage({ viewport: { width: 1650, height: 795 } });
    page.setDefaultTimeout(6000);
    const errors = [];
    const externalRequests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => { if (/^https?:/.test(request.url())) externalRequests.push(request.url()); });
    await page.goto(new URL('../index.html', import.meta.url).href);
    const preview = page.locator('#headerPreviewPage');
    const canvas = preview.contentFrame();
    await page.waitForFunction(() => document.querySelector('#headerPreviewPage')?.dataset.previewState === 'ready');
    assert.equal(await canvas.locator('h1').innerText(), 'Room for bigger ideas.');
    assert.equal(await canvas.locator('#previewJournalHeading').innerText(), 'A little space for inspiration.');
    assert.equal(await canvas.locator('.ph-fe-brand').innerText(), 'PH\nPhoenix CMS');
    assert.match(await canvas.locator('.header-preview-hero').evaluate(hero => {
        return (getComputedStyle(hero).backgroundImage + getComputedStyle(hero.ownerDocument.body).backgroundImage).slice(0, 175);
    }), /data:image\/jpeg/);
    assert.equal(await page.locator('#saveHeaderNavigation').evaluate(button => getComputedStyle(button).backgroundColor), 'rgb(102, 112, 133)');
    assert.equal(await page.evaluate(() => window.previewMenuFixture.items.length), 4);
    assert.equal(await canvas.locator('#headerPreviewTopBar').count(), 0);
    const initialHeader = await canvas.locator('.ph-fe-header').getAttribute('class');
    await page.locator('#headerNavigationLayoutTab').click();
    await page.locator('[data-control="menuPosition"] [data-value="right"]').click();
    await canvas.locator('.ph-fe-layout-menu-right').waitFor();
    await page.locator('#headerNavigationStyleTab').click();
    await page.locator('#headerText').evaluate(input => {
        input.value = '#2a3850';
        input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForFunction(() => {
        const frame = document.getElementById('headerPreviewPage');
        const header = frame.contentDocument.querySelector('.ph-fe-header');
        return frame.contentWindow.getComputedStyle(header).getPropertyValue('--ph-fe-header-text') === '#2a3850';
    });
    await page.locator('#headerNavigationAdvancedTab').click();
    await page.locator('[data-control="headerBehavior"] [data-value="fixed"]').click();
    await canvas.locator('.ph-fe-header-position-fixed').waitFor();
    await page.getByRole('button', { name: 'Save changes' }).click();
    await page.getByText('Saved for this preview', { exact: true }).waitFor();
    await page.locator('[data-control="headerBehavior"] [data-value="sticky"]').click();
    await canvas.locator('.ph-fe-header-position-sticky').waitFor();
    await page.getByRole('link', { name: 'Cancel' }).click();
    await page.getByRole('button', { name: 'Leave without saving' }).click();
    await canvas.locator('.ph-fe-header-position-fixed').waitFor();
    await page.getByRole('button', { name: 'Mobile preview' }).click();
    await page.getByText(/Mobile.*430/).waitFor();
    assert.ok(await canvas.getByRole('button', { name: 'Toggle navigation' }).isVisible());
    await canvas.getByRole('button', { name: 'Toggle navigation' }).click();
    await canvas.locator('#frontendHeaderMenu.show').waitFor();
    await page.getByText('Preview options', { exact: true }).click();
    await page.locator('#headerPreviewFirstSection').selectOption('page');
    await canvas.locator('body[data-header-preview-first-section="page"]').waitFor();
    assert.deepEqual(errors, []);
    assert.deepEqual(externalRequests, []);
    const result = {
        browser: 'Chromium ' + browser.version(),
        initialHeader,
        verified: [
            'Offline iframe ready with forest hero image, Phoenix CMS branding and Journal content',
            'Cool Gray editor accent and optional scrolling top bar disabled by default',
            'Layout menu alignment and Appearance text color immediately reflected in the iframe',
            'Fixed and Sticky switched live and local Save/Cancel restored the selected Fixed baseline',
            'Mobile 430px preview opened the responsive navbar',
            'Preview options switched the iframe to page content',
        ],
        externalRequests,
        errors,
    };
    await writeFile(new URL('base-interactions.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify(result));
    await page.screenshot({ path: fileURLToPath(new URL('base-mobile.png', import.meta.url)) });
} finally {
    await browser.close();
}
