import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/aruna/AppData/Local/npm-cache/_npx/9b853437c4cd15c0/node_modules/playwright');
const host = 'https://laravel-13-phoenix.aruna';
const editor = host + '/awesome_admin/header-navigation';
const browser = await chromium.launch({ headless: true });
const errors = [];
try {
    const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1650, height: 900 } });
    const page = await context.newPage();
    page.setDefaultTimeout(9000);
    page.on('pageerror', error => errors.push(error.message));
    let save = null;
    let items;
    await page.route(editor, async route => {
        if (route.request().method() !== 'POST') return route.continue();
        save = {
            contentType: route.request().headers()['content-type'],
            body: route.request().postData(),
        };
        return route.fulfill({ json: { success: true, data: { dropdown_items: items } } });
    });
    await page.goto(editor);
    if (page.url().includes('/auth/login')) {
        assert.ok(process.env.PHOENIX_AUDIT_EMAIL && process.env.PHOENIX_AUDIT_PASSWORD, 'Local session credentials are required');
        const login = page.locator('form[action$="/auth/login"]');
        await login.locator('[name=email]').fill(process.env.PHOENIX_AUDIT_EMAIL);
        await login.locator('[name=password]').fill(process.env.PHOENIX_AUDIT_PASSWORD);
        await login.locator('input[type=submit], button[type=submit]').first().click();
        await page.waitForURL(url => url.pathname !== '/auth/login');
        if (page.url() !== editor) await page.goto(editor);
    }

    const frame = page.locator('#headerPreviewPage');
    const preview = frame.contentFrame();
    await page.waitForFunction(() => document.querySelector('#headerPreviewPage')?.dataset.previewState === 'ready');
    const firstCatalog = page.waitForResponse(response => response.url() === editor + '/preview-data');
    await page.getByRole('tab', { name: 'Appearance' }).focus();
    await page.keyboard.press('End');
    await page.getByRole('tab', { name: 'Menu' }).waitFor();
    const catalog = await (await firstCatalog).json();
    assert.ok(Array.isArray(catalog.data));
    items = catalog.data;
    const target = items.find(item => item.submenu_count > 0 && item.dropdown_config?.dropdown_type === 'bootstrap');
    const alternate = items.find(item => item.parent_code && item.parent_code !== target?.parent_code);
    assert.ok(target && alternate, 'A real Bootstrap parent and another parent are required');
    const code = target.parent_code;
    const cssParent = '[data-frontend-menu-parent=' + JSON.stringify(code) + ']';
    assert.equal(await page.locator('#menuParent').inputValue(), code);
    await preview.locator(cssParent + ' .ph-fe-bootstrap-dropdown.show').waitFor();

    await page.goto(editor + '?tab=menu&parent=' + encodeURIComponent(alternate.parent_code));
    assert.equal(await page.getByRole('tab', { name: 'Menu' }).getAttribute('aria-selected'), 'true');
    await page.waitForFunction(value => document.getElementById('menuParent').value === value, alternate.parent_code);
    await page.locator('#menuParent').selectOption(code);
    await preview.locator(cssParent + ' .ph-fe-bootstrap-dropdown.show').waitFor();

    await page.getByRole('button', { name: 'Mobile preview' }).click();
    await preview.locator('#frontendHeaderMenu.show').waitFor();
    await preview.locator(cssParent + ' .ph-fe-bootstrap-dropdown.show').waitFor();
    const focusedSubmenu = preview.locator(cssParent + ' .ph-fe-bootstrap-dropdown a').first();
    const label = await focusedSubmenu.innerText();
    await focusedSubmenu.focus();
    const widthClass = await page.locator('[data-control=containerMode] button:not(.is-active)').evaluate(button => {
        button.click();
        return button.dataset.value === 'fluid' ? 'container-fluid' : 'container';
    });
    await preview.locator('.ph-fe-header-container.' + widthClass).waitFor();
    await page.waitForFunction(submenu => {
        const frame = document.getElementById('headerPreviewPage');
        return frame.contentDocument.activeElement?.textContent.trim() === submenu;
    }, label);
    await page.getByRole('button', { name: 'Desktop preview' }).click();
    const canonicalWidth = target.dropdown_config.config_json.bootstrap.width;
    const units = page.locator('[data-menu-unit=bootstrap_width]');
    const draft = () => page.waitForRequest(request => request.url() === editor + '/preview-header'
        && request.method() === 'POST' && request.postDataJSON()?.dropdown_changes?.length);
    let request = draft();
    const newUnit = await units.inputValue() === 'em' ? 'rem' : 'em';
    await units.selectOption(newUnit);
    const converted = (await request).postDataJSON().dropdown_changes[0];
    assert.equal(converted.config_json.bootstrap.width, canonicalWidth);
    assert.equal(converted.config_json.units.bootstrap_width, newUnit);
    assert.equal(converted.version, target.dropdown_version);
    await preview.locator(cssParent + ' .ph-fe-bootstrap-dropdown.show').waitFor();

    request = draft();
    await page.locator('label:has(input[data-menu-field=dropdown_type][value=mega])').click();
    assert.equal((await request).postDataJSON().dropdown_changes[0].dropdown_type, 'mega');
    await preview.locator(cssParent + ' .ph-fe-mega-menu.show').waitFor();
    const iconType = page.locator('[data-menu-field=toggle_icon_type]');
    await iconType.selectOption('custom_input');
    const customIcon = page.locator('[data-menu-field=toggle_icon_custom]');
    await customIcon.fill('<i class="fas fa-angle-down"></i>');
    await preview.locator(cssParent + ' .ph-fe-link-custom-caret').waitFor();
    assert.equal(await customIcon.evaluate(input => input === document.activeElement), true);

    await iconType.selectOption('upload_file');
    const file = page.locator('#menuToggleIconFile');
    await file.setInputFiles({ name: 'invalid.png', mimeType: 'image/png', buffer: Buffer.from('invalid') });
    await page.getByText('Choose a valid PNG or JPEG file up to 3 MB.').waitFor();
    await page.waitForFunction(() => document.querySelector('#headerPreviewPage')?.dataset.previewState === 'ready');
    request = page.waitForRequest(request => request.url() === editor + '/preview-header' && request.postDataJSON()
        ?.dropdown_changes?.some(change => change.icon_preview));
    const buffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aP1sAAAAASUVORK5CYII=', 'base64');
    await file.setInputFiles({ name: 'dropdown-test.png', mimeType: 'image/png', buffer });
    const uploaded = (await request).postDataJSON().dropdown_changes[0];
    assert.match(uploaded.icon_preview, /^data:image\/png;base64,/);
    await page.getByRole('button', { name: 'View image' }).click();
    await page.locator('#menuImageDialog[open]').waitFor();
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await page.getByRole('link', { name: 'Cancel' }).click();
    await page.locator('#headerEditorExitDialog[open]').waitFor();
    await page.getByRole('button', { name: 'Keep editing' }).click();
    await page.getByRole('button', { name: 'Save changes' }).click();
    await page.getByRole('status').filter({ hasText: 'Saved to database' }).waitFor();
    assert.match(save.contentType, /^multipart\/form-data; boundary=/);
    assert.match(save.body, /name="payload"/);
    assert.match(save.body, /name="dropdown_icons\[0\]"; filename="dropdown-test.png"/);
    assert.match(save.body, /"dropdown_changes"/);
    assert.doesNotMatch(save.body, /icon_preview/);
    save = null;
    await page.getByRole('button', { name: 'Save changes' }).click();
    await page.getByRole('status').filter({ hasText: 'Saved to database' }).waitFor();
    assert.equal(save.contentType, 'application/json');
    assert.equal(Object.hasOwn(JSON.parse(save.body), 'dropdown_changes'), false);

    assert.deepEqual(errors, []);
    const evidence = {
        browser: 'Chromium ' + browser.version(), liveSite: host,
        verified: ['Keyboard and direct menu entry', 'Live frontend parent catalog', 'Mobile reopening, submenu focus after iframe replacement and desktop preview',
            'Unit conversion preserving CSS pixels', 'Actual Blade Mega preview', 'Custom icon and inspector focus',
            'Invalid upload handling and valid PNG preview', 'Cancel dialog', 'Multipart Save fields including file and compatible header-only JSON'],
        saveIntercepted: true, pageErrors: errors,
    };
    await writeFile(new URL('admin-menu-chromium-results.json', import.meta.url), JSON.stringify(evidence, null, 2) + '\n');
    console.log(JSON.stringify(evidence));
} finally {
    await browser.close();
}
