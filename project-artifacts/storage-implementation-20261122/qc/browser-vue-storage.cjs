const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const host = 'http://127.0.0.1:18732';
const settings = host + '/awesome_admin/storage';

async function open(page, url) {
    const response = await page.goto(url);
    assert.equal(response.status(), 200);
}

async function measure(page) {
    return page.locator('#ph-app-storage-settings').evaluate(section => {
        const controls = [...section.querySelectorAll('.btn,.form-control,.form-select')].filter(control => control.offsetParent);
        const typography = element => parseFloat(getComputedStyle(element).fontSize);
        return {
            controls: [...new Set(controls.map(typography))],
            inherited: typography(section.parentElement),
            title: typography(section.querySelector('h1')),
            inputsMinHeight: Math.min(...controls.map(control => control.getBoundingClientRect().height)),
            sectionWidth: section.clientWidth,
            sectionScrollWidth: section.scrollWidth,
            pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
    });
}

(async () => {
    const browser = await chromium.launch({ headless: true, executablePath: process.argv[3] });
    try {
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => { if (message.type() === 'warning' && message.text().includes('Vue')) errors.push(message.text()); });
        page.on('dialog', dialog => dialog.accept());
        await open(page, host + '/awesome_admin/config');
        const existingFont = await page.locator('.ph-content .form-control').first().evaluate(control => parseFloat(getComputedStyle(control).fontSize));

        await open(page, settings);
        const layout = page.locator('#ph-app-storage-settings');
        await layout.waitFor();
        const desktop = await measure(page);
        assert.deepEqual(desktop.controls, [existingFont], JSON.stringify(desktop));
        assert.equal(desktop.inherited, existingFont);
        assert.ok(desktop.title <= 20, JSON.stringify(desktop));
        assert.equal(desktop.pageOverflow, false);

        await page.evaluate(() => { window.storageProofState = { sameDocument: true }; });
        const navigations = [];
        page.on('framenavigated', frame => { if (frame === page.mainFrame()) navigations.push(frame.url()); });
        const localTest = page.getByRole('button', { name: 'Test Connection Local Laravel', exact: true });
        await page.route('**/awesome_admin/storage/local/test', async route => {
            await new Promise(resolve => setTimeout(resolve, 450));
            await route.continue();
        });
        const response = page.waitForResponse(res => /\/storage\/local\/test$/.test(res.url()));
        const testScroll = await page.evaluate(() => scrollY);
        await localTest.click();
        await localTest.locator('.spinner-border').waitFor();
        assert.equal(await localTest.getAttribute('aria-busy'), 'true');
        assert.match(await localTest.innerText(), /Menguji/);
        const test = await response;
        assert.equal(test.status(), 200);
        const toast = page.locator('.ph-notice .ph-notice-toast.show');
        await toast.getByText('Koneksi berhasil.', { exact: true }).waitFor();
        assert.match(await toast.locator('.toast-body').innerText(), /Tulis lulus[\s\S]*Baca lulus[\s\S]*Hapus lulus/);
        assert.match(await toast.getAttribute('class'), /ph-callout-success/);
        await layout.locator('[data-profile="local"] .storage-status').getByText(/Tes lulus/).waitFor();
        await page.screenshot({ path: path.join(__dirname, 'storage-vue-shared-notice.png') });
        assert.equal(await page.evaluate(() => scrollY), testScroll);

        const unique = 'Storage Vue QA ' + Date.now();
        await page.getByRole('button', { name: 'Tambah profil' }).click();
        await page.getByLabel('Nama profil').fill(unique);
        await page.getByRole('button', { name: 'Simpan profil' }).click();
        const profile = layout.locator('[data-profile]').filter({ hasText: unique });
        await profile.getByRole('button', { name: 'Test Connection ' + unique }).waitFor();
        await profile.getByRole('button', { name: 'Test Connection ' + unique }).click();
        await profile.getByText(/Tes lulus/).waitFor();

        await profile.getByRole('button', { name: 'Edit ' + unique }).click();
        await page.getByLabel('Tipe storage').selectOption('s3');
        await page.getByLabel('Penyedia S3').selectOption('minio');
        await page.getByLabel('Bucket', { exact: true }).fill('phoenix-bucket-missing');
        await page.getByRole('button', { name: 'Simpan profil' }).click();
        await page.locator('#storage-form').waitFor({ state: 'detached' });
        await profile.getByRole('button', { name: 'Test Connection ' + unique }).click();
        await toast.getByText('Koneksi gagal. Periksa konfigurasi dan izin storage.').waitFor();
        assert.match(await toast.locator('.toast-body').innerText(), /Tulis gagal/);
        assert.match(await toast.getAttribute('class'), /ph-callout-danger/);
        await profile.getByText(/Tes gagal/).waitFor();
        assert.equal(await profile.getByRole('button', { name: 'Aktifkan ' + unique }).count(), 0);

        await profile.getByRole('button', { name: 'Edit ' + unique }).click();
        await page.getByLabel('Bucket', { exact: true }).fill('phoenix-storage-browser');
        await page.getByRole('button', { name: 'Simpan profil' }).click();
        await page.locator('#storage-form').waitFor({ state: 'detached' });
        await profile.getByRole('button', { name: 'Test Connection ' + unique }).click();
        await profile.getByText(/Tes lulus/).waitFor();
        await profile.getByRole('button', { name: 'Aktifkan ' + unique }).click();
        await layout.locator('.storage-summary').getByText(unique, { exact: true }).waitFor();
        await page.getByLabel('Cari profil storage').fill('no profile matches');
        await page.getByText('Profil tidak ditemukan.').waitFor();
        await page.getByLabel('Cari profil storage').fill('');
        assert.equal(await page.evaluate(() => window.storageProofState.sameDocument), true);
        assert.deepEqual(navigations, []);
        assert.deepEqual(errors, []);
        await page.evaluate(() => { document.activeElement.blur(); window.scrollTo(0, 0); });
        await page.screenshot({ path: path.join(__dirname, 'storage-vue-compact-desktop.png'), fullPage: true });

        const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
        await open(mobile, settings);
        await mobile.locator('#ph-app-storage-settings').waitFor();
        const mobileSizes = await measure(mobile);
        assert.deepEqual(mobileSizes.controls, [mobileSizes.inherited], JSON.stringify(mobileSizes));
        assert.ok(mobileSizes.inputsMinHeight >= 44);
        assert.equal(mobileSizes.pageOverflow, false);
        await mobile.screenshot({ path: path.join(__dirname, 'storage-vue-compact-mobile.png'), fullPage: true });
        console.log(JSON.stringify({ existingFont, desktop, mobile: mobileSizes, navigations, errors, scrollStayed: true, notice: 'Shared Phoenix toast, success and failure', passed: true }, null, 2));
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
