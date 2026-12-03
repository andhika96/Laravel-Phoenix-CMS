const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { chromium } = require(process.env.PHOENIX_QA_PLAYWRIGHT);

const origin = 'http://127.0.0.1:18743';
const configPath = '/awesome_admin/config';
const savePath = configPath + '/frontend-branding';
const previewPath = '/awesome_admin/header-navigation/preview-header';

async function verify() {
    const browser = await chromium.launch({ channel: 'chrome' });
    const editor = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const guest = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    for (const page of [editor, guest]) {
        page.setDefaultTimeout(12000);
        page.on('pageerror', error => errors.push(error.message));
        await page.route('**/*', route => {
            const url = new URL(route.request().url());
            return url.origin === origin ? route.continue() : route.abort();
        });
    }

    try {
        assert.equal((await editor.goto(origin + configPath)).status(), 200);
        assert.equal((await guest.goto(origin + '/home')).status(), 200);
        const settings = editor.locator('#frontendBrandingSettings');
        const sidebar = editor.locator('#logoSettingsSection input[value=name]');
        const file = editor.locator('#frontendLogoFile');
        const fileInfo = editor.locator('#frontendLogoFileInfo');
        const save = editor.locator('#saveFrontendBranding');
        const cancel = editor.locator('#cancelFrontendBranding');
        const mode = value => settings.locator('input[name=frontend_branding_type][value=' + value + ']');
        const device = value => settings.locator('button[data-frontend-branding-device=' + value + ']');
        const sample = settings.locator('.ph-frontend-identity');
        const guestBrand = guest.locator('header .ph-fe-brand');
        const guestLogo = guestBrand.locator('img');
        const fixtureImage = readFileSync(resolve(__dirname, '../../../public/assets/logos/laraphoenix_colored.png'));

        async function submit() {
            const [response] = await Promise.all([
                editor.waitForResponse(item => item.url() === origin + savePath && item.request().method() === 'POST'),
                save.click(),
            ]);
            assert.equal(response.status(), 200, (await response.text()).slice(0, 500));
            await editor.waitForFunction(() => document.querySelector('#saveFrontendBranding').disabled);
            return (await response.json()).frontendBranding;
        }

        await settings.locator('.ph-columns').waitFor({ state: 'visible' });
        assert.ok(await sidebar.isChecked());
        assert.ok(await mode('name').isChecked());
        assert.equal((await guestBrand.innerText()).trim(), 'LaraPhoenix CMS');
        assert.equal(await guestLogo.count(), 0);

        await settings.locator('label.ph-mode-choice:has(input[value=logo])').click();
        assert.equal((await sample.innerText()).trim(), 'LaraPhoenix CMS');
        await file.setInputFiles({ name: 'logo.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') });
        await settings.getByText('Gunakan gambar PNG, JPG, atau WebP.', { exact: true }).waitFor();
        const [chooser] = await Promise.all([
            editor.waitForEvent('filechooser'),
            editor.locator('#chooseFrontendLogo').click(),
        ]);
        await chooser.setFiles({ name: 'qa-frontend-logo.png', mimeType: 'image/png', buffer: fixtureImage });
        await fileInfo.getByText('qa-frontend-logo.png', { exact: true }).waitFor();
        assert.match(await sample.locator('img').getAttribute('src'), /^blob:/);
        assert.equal(await guestLogo.count(), 0);
        assert.ok(await sidebar.isChecked());

        const saved = await submit();
        assert.match(saved.logo.src, /^http:\/\/127\.0\.0\.1:18743\/storage\/site-frontend-logo\/.+\.png$/);
        const logoUrl = saved.logo.src;
        await editor.reload();
        await settings.locator('.ph-columns').waitFor({ state: 'visible' });
        assert.ok(await mode('logo').isChecked());
        assert.ok(await sidebar.isChecked());
        assert.equal(await sample.locator('img').getAttribute('src'), logoUrl);
        await settings.screenshot({ path: resolve(__dirname, 'site-config-desktop.png') });

        await settings.locator('label.ph-mode-choice:has(input[value=name])').click();
        assert.equal((await sample.innerText()).trim(), 'LaraPhoenix CMS');
        await cancel.click();
        assert.ok(await mode('logo').isChecked());
        assert.equal(await sample.locator('img').getAttribute('src'), logoUrl);

        await editor.setViewportSize({ width: 430, height: 1070 });
        await device('mobile').click();
        assert.equal(await device('mobile').getAttribute('aria-pressed'), 'true');
        assert.ok(await settings.locator('.ph-frontend-menu-icon').isVisible());
        assert.ok(await settings.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
        await settings.screenshot({ path: resolve(__dirname, 'site-config-mobile.png') });
        await editor.setViewportSize({ width: 1440, height: 900 });
        await device('tablet').click();
        assert.equal(await editor.locator('#frontendBrandingWebsite').getAttribute('data-device'), 'tablet');

        assert.equal((await guest.reload()).status(), 200);
        const anonymousAsset = await guest.request.get(logoUrl);
        assert.equal(anonymousAsset.status(), 200);
        assert.equal(anonymousAsset.headers()['content-type'], 'image/png');
        assert.deepEqual(await anonymousAsset.body(), fixtureImage);

        assert.equal((await editor.goto(origin + '/awesome_admin/header-navigation')).status(), 200);
        const iframe = editor.locator('#headerPreviewPage');
        await iframe.and(editor.locator('[data-preview-state=ready]')).waitFor({ state: 'attached' });
        const frame = editor.frameLocator('#headerPreviewPage');
        const previewLogo = frame.locator('header .ph-fe-brand img');
        const widths = {};
        async function imageMetrics(element) {
            await element.evaluate(image => image.decode());
            return element.evaluate(image => {
                const { width, height } = image.getBoundingClientRect();
                return { src: image.currentSrc, alt: image.alt, viewport: innerWidth, width, height };
            });
        }

        for (const [name, width] of [['desktop', 1440], ['tablet', 820], ['mobile', 430]]) {
            await editor.locator('button[data-preview-device=' + name + ']').click();
            await guest.setViewportSize({ width, height: 900 });
            await editor.waitForFunction(expected => document.getElementById('headerPreviewPage').contentWindow.innerWidth === expected, width);
            const preview = await imageMetrics(previewLogo);
            const publicHome = await imageMetrics(guestLogo);
            assert.deepEqual(preview, publicHome);
            assert.equal(preview.src, logoUrl);
            assert.equal(preview.alt, 'LaraPhoenix CMS');
            assert.ok(preview.width > 0 && preview.height > 0 && preview.height <= 36);
            widths[name] = preview;
        }

        await editor.locator('button[data-preview-device=desktop]').click();
        await editor.getByRole('tab', { name: 'Layout', exact: true }).click();
        const [draft] = await Promise.all([
            editor.waitForResponse(item => item.url() === origin + previewPath && item.request().method() === 'POST'),
            editor.locator('[data-control=logoPosition] [data-value=right]').click(),
        ]);
        assert.equal(draft.status(), 200);
        assert.ok((await draft.text()).includes(logoUrl));
        await frame.locator('header.ph-fe-layout-logo-right').waitFor({ state: 'attached' });
        assert.equal((await imageMetrics(previewLogo)).src, logoUrl);
        await frame.locator('header.ph-fe-header').screenshot({ path: resolve(__dirname, 'header-navigation-preview.png') });
        await guest.setViewportSize({ width: 1440, height: 900 });
        await guest.locator('header.ph-fe-header').screenshot({ path: resolve(__dirname, 'homepage-header.png') });

        await editor.goto(origin + configPath);
        await settings.locator('.ph-columns').waitFor({ state: 'visible' });
        await settings.locator('#removeFrontendLogo').click();
        assert.equal((await sample.innerText()).trim(), 'LaraPhoenix CMS');
        assert.equal((await submit()).logo.src, null);
        assert.equal((await guest.reload()).status(), 200);
        assert.equal(await guestBrand.locator('img').count(), 0);
        assert.equal((await guestBrand.innerText()).trim(), 'LaraPhoenix CMS');
        assert.equal((await guest.request.get(logoUrl)).status(), 404);
        const config = (await (await editor.request.get(origin + configPath + '/listdata')).json()).data;
        assert.equal(config.site_branding_type, 'name');
        assert.equal(config.site_brand_logo, 'qa-sidebar-logo.png');
        assert.equal(config.site_logo, 'qa-sidebar-icon.png');
        assert.deepEqual(errors, []);

        console.log(JSON.stringify({
            browser: 'Chrome ' + browser.version(),
            checks: [
                'Default Nama situs dan penyimpanan terpisah dari Branding Sidebar',
                'Penolakan file invalid, pemilih file, draf gambar, simpan dan muat ulang',
                'Batal dan panel Site Config pada desktop, tablet, serta mobile',
                'Halaman depan anonim memuat file logo yang sama di ketiga viewport',
                'Draft perubahan posisi mempertahankan logo frontend',
                'Penghapusan mengembalikan Site Name dan mempertahankan aset CMS',
            ],
            widths,
        }, null, 2));
    } finally {
        await browser.close();
    }
}

verify().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
