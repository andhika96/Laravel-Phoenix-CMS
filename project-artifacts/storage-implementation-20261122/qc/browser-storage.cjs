const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const host = 'http://127.0.0.1:18732';
const url = host + '/awesome_admin/storage';

async function visit(page, target) {
    const response = await page.goto(target);
    assert.equal(response.status(), 200);
    await page.locator('#storage-settings').waitFor();
}

async function click(page, locator) {
    await Promise.all([page.waitForNavigation(), locator.click()]);
    await page.locator('#storage-settings').waitFor();
}

async function layout(page) {
    const result = await page.locator('#storage-settings').evaluate(section => {
        const controls = [...section.querySelectorAll('.btn,.form-control,.form-select')].filter(element => element.offsetParent);
        return {
            fontSizes: [...new Set(controls.map(control => getComputedStyle(control).fontSize))],
            minHeight: Math.min(...controls.map(control => control.getBoundingClientRect().height)),
            overflows: section.scrollWidth > section.clientWidth + 1,
            documentOverflows: document.documentElement.scrollWidth > innerWidth + 1,
            theme: document.body.className,
        };
    });
    assert.equal(result.overflows, false);
    assert.equal(result.documentOverflows, false);
    assert.equal(result.fontSizes.length, 1, JSON.stringify(result));
    assert.ok(result.minHeight >= 44, JSON.stringify(result));
    return result;
}

(async () => {
    const browser = await chromium.launch({ executablePath: process.argv[3], headless: true });
    try {
        const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('dialog', dialog => dialog.accept());
        await visit(page, url);
        assert.match(await page.locator('.storage-summary').innerText(), /Local Laravel/);
        await click(page, page.getByRole('link', { name: 'Tambah profil' }));
        await page.getByLabel('Nama profil').fill('Local QA');
        await click(page, page.getByRole('button', { name: 'Simpan profil' }));
        await click(page, page.getByRole('button', { name: 'Test Connection Local QA', exact: true }));
        assert.match(await page.locator('.storage-test-results').innerText(), /Tulis lulus[\s\S]*Baca lulus[\s\S]*Hapus lulus/);

        await click(page, page.getByRole('link', { name: 'Tambah profil' }));
        await page.getByLabel('Nama profil').fill('S3 QA');
        await page.getByLabel('Tipe storage').selectOption('s3');
        await page.getByLabel('Penyedia S3').selectOption('minio');
        await page.getByLabel('Bucket', { exact: true }).fill('phoenix-bucket-missing');
        await page.screenshot({ path: path.join(__dirname, 'storage-form-s3.png'), fullPage: true });
        await click(page, page.getByRole('button', { name: 'Simpan profil' }));
        await click(page, page.getByRole('button', { name: 'Test Connection S3 QA', exact: true }));
        assert.match(await page.locator('.storage-test-results').innerText(), /Tulis gagal/);
        assert.equal(await page.getByRole('button', { name: 'Aktifkan S3 QA', exact: true }).count(), 0);
        await click(page, page.getByRole('link', { name: 'Edit S3 QA', exact: true }));
        await page.getByLabel('Bucket', { exact: true }).fill('phoenix-storage-browser');
        await click(page, page.getByRole('button', { name: 'Simpan profil' }));
        await click(page, page.getByRole('button', { name: 'Test Connection S3 QA', exact: true }));
        assert.match(await page.locator('.storage-test-results').innerText(), /Tulis lulus[\s\S]*Baca lulus[\s\S]*Hapus lulus/);
        await click(page, page.getByRole('button', { name: 'Aktifkan S3 QA', exact: true }));
        assert.match(await page.locator('.storage-summary').innerText(), /Storage aktif[\s\S]*S3 QA[\s\S]*Storage sebelumnya[\s\S]*Local Laravel/);

        await click(page, page.getByRole('link', { name: 'Edit S3 QA', exact: true }));
        await page.getByLabel('Nama profil').fill('S3 QA Draft');
        await click(page, page.getByRole('button', { name: 'Simpan profil' }));
        assert.match(await page.locator('.storage-summary').innerText(), /Storage aktif[\s\S]*S3 QA\n/);
        assert.match(await page.getByText('Perubahan belum diterapkan').innerText(), /belum diterapkan/);
        assert.equal(await page.getByRole('button', { name: 'Aktifkan S3 QA Draft', exact: true }).count(), 0);
        await click(page, page.getByRole('button', { name: 'Test Connection S3 QA Draft', exact: true }));
        await click(page, page.getByRole('button', { name: 'Aktifkan S3 QA Draft', exact: true }));
        await page.reload();
        assert.match(await page.locator('.storage-summary').innerText(), /Storage aktif[\s\S]*S3 QA Draft[\s\S]*Storage sebelumnya[\s\S]*Local Laravel/);
        await page.locator('#storage-search').fill('no matching profile');
        assert.equal(await page.locator('#storage-search-empty').isVisible(), true);
        await page.locator('#storage-search').fill('');
        await page.evaluate(() => document.fonts.ready);
        const desktop = await layout(page);
        await page.screenshot({ path: path.join(__dirname, 'storage-settings-desktop.png'), fullPage: true });

        const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 1, hasTouch: true });
        await visit(mobile, url);
        await mobile.evaluate(() => document.fonts.ready);
        const mobileSizes = await layout(mobile);
        await mobile.screenshot({ path: path.join(__dirname, 'storage-settings-mobile.png'), fullPage: true });
        const dark = await browser.newPage({ viewport: { width: 1440, height: 960 } });
        await dark.addInitScript(() => localStorage.setItem('theme', 'dark'));
        await visit(dark, url);
        await dark.screenshot({ path: path.join(__dirname, 'storage-settings-dark.png'), fullPage: true });
        assert.deepEqual(errors, []);
        console.log(JSON.stringify({ desktop, mobile: mobileSizes, pageErrors: errors, passed: true }, null, 2));
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
