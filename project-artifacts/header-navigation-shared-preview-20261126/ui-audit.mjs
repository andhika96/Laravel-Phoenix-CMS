import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PHOENIX_AUDIT_PLAYWRIGHT);
const artifact = name => fileURLToPath(new URL(name, import.meta.url));
const origin = 'https://laravel-13-phoenix.aruna';
const editorPath = '/awesome_admin/header-navigation';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
const page = await context.newPage();
const report = {};
const errors = [];
page.on('pageerror', error => errors.push(error.message));

function visibleHeader() {
    const header = document.querySelector('header.ph-fe-header');
    const box = header.querySelector('.ph-fe-header-container');
    const brand = header.querySelector('.ph-fe-brand');
    const link = header.querySelector('.ph-fe-link');
    const style = element => getComputedStyle(element);
    return {
        classes: header.className,
        scrollY,
        background: [style(header).backgroundColor, style(box).backgroundColor],
        brand: [brand.textContent.trim(), style(brand).color, style(brand).visibility],
        link: [link.textContent.trim(), style(link).color, style(link).visibility],
    };
}

try {
    await page.goto(origin + editorPath, { waitUntil: 'domcontentloaded' });
    if (new URL(page.url()).pathname === '/auth/login') {
        const form = page.locator('form[action$="/auth/login"]');
        await form.locator('[name="email"]').fill(process.env.PHOENIX_AUDIT_EMAIL);
        await form.locator('[name="password"]').fill(process.env.PHOENIX_AUDIT_PASSWORD);
        await form.locator('input[type="submit"]').click();
        await page.waitForURL(url => url.pathname !== '/auth/login');
        if (new URL(page.url()).pathname !== editorPath) await page.goto(origin + editorPath);
    }
    await page.locator('#headerPreviewPage[data-preview-state="ready"]').waitFor();
    const frame = page.frame({ url: origin + '/home' });
    assert.ok(frame);
    await frame.locator('header.ph-fe-header').waitFor();
    report.savedHeader = await frame.evaluate(visibleHeader);

    const options = page.locator('.header-preview-options > summary');
    report.editor = await options.evaluate(element => {
        const rect = target => {
            const { width, height } = target.getBoundingClientRect();
            return [width, height];
        };
        const root = element.closest('#headerNavigationEditor');
        const accordionIcon = root.querySelector('.header-setting-summary-chevron');
        return {
            label: element.textContent.trim(),
            indicator: getComputedStyle(element, '::after').content,
            triggerSize: rect(element),
            accordionIcon: accordionIcon.className,
            accordionIconSize: getComputedStyle(accordionIcon).fontSize,
            tabs: [...root.querySelectorAll('.inspector-tab')].map(tab => tab.textContent.trim()),
            inspectorWidth: rect(root.querySelector('.mock-control-pane'))[0],
            previewButtons: [...root.querySelectorAll('[data-preview-device]')].map(button => ({
                label: button.getAttribute('aria-label'),
                size: rect(button),
            })),
        };
    });
    assert.equal(report.editor.indicator, '"⌄"');
    await options.focus();
    await options.press('Enter');
    const condition = page.locator('#headerPreviewCondition');
    assert.ok(await condition.isVisible());
    await page.screenshot({ path: artifact('audit-editor-actual-options.png'), animations: 'disabled' });
    await options.press('Tab');
    assert.equal(await condition.evaluate(select => document.activeElement === select), true);
    await condition.press('Escape');
    assert.equal(await condition.isVisible(), false);
    assert.equal(await options.evaluate(summary => document.activeElement === summary), true);
    report.editor.keyboard = 'Enter opens, Tab reaches scroll position, Escape restores focus';

    await page.locator('[data-inspector-tab="advanced"]').click();
    await page.locator('#headerNavigationActive').check();
    const transparent = page.locator('#transparentStart');
    const behavior = page.locator('details.header-setting-group').filter({ has: transparent });
    if (!await transparent.isVisible()) await behavior.locator(':scope > summary').click();
    await transparent.uncheck();
    await page.locator('[data-inspector-tab="style"]').click();
    await page.locator('#headerBg').fill('#153a58');
    if (await page.locator('#headerMenuState').inputValue() !== 'normal') await page.locator('#headerMenuState').selectOption('normal');
    await page.locator('#linkColor').fill('#e2f0ff');
    await frame.waitForFunction(() => {
        const link = document.querySelector('header.ph-fe-header .ph-fe-link');
        return getComputedStyle(link).color === 'rgb(226, 240, 255)' && getComputedStyle(link).getPropertyValue('--ph-fe-header-background').trim() === '#153a58';
    });
    report.draftHeader = await frame.evaluate(visibleHeader);
    await frame.locator('header.ph-fe-header').screenshot({ path: artifact('audit-renderer-visible-draft.png'), animations: 'disabled' });
    await page.setViewportSize({ width: 860, height: 720 });
    report.editor.narrow = await options.evaluate(element => {
        const { left, right, width } = element.getBoundingClientRect();
        return { viewportWidth: innerWidth, left, right, width, pageWidth: document.documentElement.scrollWidth };
    });

    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.goto(origin + '/awesome_admin/menu/fe/parentmenu', { waitUntil: 'domcontentloaded' });
    const dropdownAction = page.locator('a.btn-link').filter({ hasText: /^\s*Dropdown\s*$/ }).first();
    await dropdownAction.click();
    const modal = page.locator('#modalDropdownParentMenu');
    await modal.locator('.ph-dropdown-preview-nav .dropdown-toggle').waitFor();
    await modal.locator('.ph-dropdown-preview-header').getByText(/submenu items/).waitFor();
    report.modal = await modal.evaluate(el => {
        const title = el.querySelector('.modal-title');
        const badge = el.querySelector('.ph-dropdown-preview-header .badge');
        const nav = el.querySelector('.ph-dropdown-preview-nav');
        const empty = el.querySelector('.ph-dropdown-empty-state');
        const control = nav.querySelector('.dropdown-toggle');
        const indicator = getComputedStyle(control, '::after');
        return {
            title: title.textContent.trim(),
            type: badge.textContent.trim(),
            nav: [...nav.querySelectorAll('.nav-link')].map(link => link.textContent.trim()),
            empty: empty?.textContent.trim() || null,
            caret: [indicator.content, indicator.display, indicator.borderTopWidth],
        };
    });
    await page.screenshot({ path: artifact('audit-dropdown-modal-actual.png'), animations: 'disabled' });
    report.pageErrors = errors;
    console.log(JSON.stringify(report, null, 2));
} finally {
    await writeFile(artifact('ui-audit.json'), JSON.stringify(report, null, 2) + '\n');
    await browser.close();
}
