import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/aruna/AppData/Local/npm-cache/_npx/9b853437c4cd15c0/node_modules/playwright');
const editorUrl = 'https://laravel-13-phoenix.aruna/awesome_admin/header-navigation';
const browser = await chromium.launch({ headless: true });

try {
    const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1650, height: 900 } });
    page.setDefaultTimeout(12000);
    await page.goto(editorUrl);
    if (new URL(page.url()).pathname === '/auth/login') {
        const form = page.locator('form[action$="/auth/login"]');
        assert.ok(process.env.PHOENIX_AUDIT_EMAIL && process.env.PHOENIX_AUDIT_PASSWORD);
        await form.locator('[name="email"]').fill(process.env.PHOENIX_AUDIT_EMAIL);
        await form.locator('[name="password"]').fill(process.env.PHOENIX_AUDIT_PASSWORD);
        await form.locator('[type="submit"]').click();
        await page.waitForURL(url => url.pathname !== '/auth/login');
        await page.goto(editorUrl);
    }
    await page.getByRole('tab', { name: 'Menu' }).click();
    const parent = page.locator('#menuParent');
    await parent.locator('option').filter({ hasText: /^About Us$/ }).waitFor({ state: 'attached' });
    await parent.selectOption({ label: 'About Us' });
    const code = await parent.inputValue();
    const preview = page.frameLocator('#headerPreviewPage');
    const menu = preview.locator('[data-frontend-menu-parent=' + JSON.stringify(code) + '] .ph-fe-bootstrap-dropdown.show');
    const submenu = menu.locator('.ph-fe-bootstrap-item').first();
    const submenuText = (await submenu.innerText()).trim();
    await submenu.focus();
    const hasSubmenuFocus = (wanted) => {
        const frame = document.querySelector('#headerPreviewPage');
        return document.activeElement === frame
            && frame.contentDocument.activeElement?.textContent.trim() === wanted;
    };
    await page.waitForFunction(hasSubmenuFocus, submenuText);
    const widthClass = await page.locator('[data-control="containerMode"] button:not(.is-active)').evaluate(button => {
        button.click();
        return button.dataset.value === 'fluid' ? 'container-fluid' : 'container';
    });
    await preview.locator('.ph-fe-header-container.' + widthClass).waitFor();
    await page.waitForFunction(hasSubmenuFocus, submenuText);
    assert.ok(await menu.isVisible());
    const report = { browser: 'Chromium ' + browser.version(), checks: ['Preview dropdown reopens', 'Focused submenu is restored after replacement'], submenu: submenuText };
    await writeFile(new URL('chromium-preview-focus.json', import.meta.url), JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    console.log(JSON.stringify(report));
} finally {
    await browser.close();
}

