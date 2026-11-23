const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const origin = 'http://laravel-13-phoenix.aruna';
const storagePath = '/awesome_admin/storage';

(async () => {
    const email = process.env.PHOENIX_QA_EMAIL;
    const password = process.env.PHOENIX_QA_PASSWORD;
    assert.ok(email && password, 'Local CMS credentials must be provided in the process environment.');
    const browser = await chromium.launch({ executablePath: process.argv[3], headless: true });
    try {
        const page = await browser.newPage({
            viewport: { width: 1440, height: 830 },
            timezoneId: 'Asia/Jakarta',
            reducedMotion: 'reduce',
        });
        const errors = [];
        await page.route('**/*', route => {
            const request = route.request();
            const url = new URL(request.url());
            const readOnly = ['GET', 'HEAD'].includes(request.method());
            const login = request.method() === 'POST' && url.pathname === '/auth/login';
            return url.origin === origin && (readOnly || login) ? route.continue() : route.abort();
        });
        await page.addInitScript(() => {
            localStorage.setItem('theme', 'light');
            localStorage.setItem('theme-color', '#1DA1F2');
        });
        await page.goto(origin + '/auth/login');
        assert.equal(new URL(page.url()).origin, origin);
        const form = page.locator('form').filter({ has: page.locator('#ph-auth-email') });
        await form.locator('#ph-auth-email').fill(email);
        await form.locator('#ph-auth-password').fill(password);
        await form.locator('[type="submit"]').click();
        await page.waitForURL(url => url.origin === origin && !url.pathname.startsWith('/auth/'), { timeout: 14000 });

        page.on('pageerror', error => errors.push(error.message));
        const response = await page.goto(origin + storagePath, { waitUntil: 'load' });
        assert.equal(response.status(), 200);
        assert.equal(new URL(page.url()).pathname, storagePath);
        const view = page.locator('#ph-app-storage-settings');
        await view.waitFor();
        await view.getByRole('tab', { name: 'Profil storage' }).waitFor();
        await view.getByRole('article').first().waitFor();
        const cards = view.getByRole('article');
        const cardSwitches = await cards.getByRole('switch').count();
        assert.ok(cardSwitches > 0);
        assert.equal(cardSwitches, await cards.count());
        assert.ok(await cards.getByRole('switch', { checked: true }).count() <= 1);
        assert.match(await view.locator('.breadcrumb').innerText(), /Awesome Admin.*Storage Settings/s);
        const assertSection = async name => {
            const panel = view.getByRole('tabpanel', { name });
            const metrics = await panel.evaluate(element => {
                const header = element.querySelector(':scope > .card-header');
                const body = element.querySelector(':scope > .card-body');
                return {
                    bordered: Number.parseFloat(getComputedStyle(header).borderBottomWidth) > 0,
                    tinted: getComputedStyle(header).backgroundColor !== getComputedStyle(element).backgroundColor,
                    above: header.getBoundingClientRect().bottom <= body.getBoundingClientRect().top,
                };
            });
            assert.deepEqual(metrics, { bordered: true, tinted: true, above: true });
        };
        await assertSection('Profil storage');
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: path.join(__dirname, 'images', 'storage-live-laragon.png') });

        await view.getByRole('tab', { name: 'Konfigurasi aktif' }).click();
        await view.getByRole('tabpanel', { name: 'Konfigurasi aktif' }).getByText('Storage aktif', { exact: true }).waitFor();
        await assertSection('Konfigurasi aktif');
        await view.getByRole('button', { name: 'Tambah profil', exact: true }).click();
        const editor = page.getByRole('dialog', { name: 'Tambah profil storage' });
        await editor.locator('.ph-modal-dialog').waitFor();
        assert.equal(await editor.locator('.modal-body > .bg-body-secondary.rounded').count(), 1);
        await editor.getByLabel('Tipe storage', { exact: true }).selectOption('s3');
        await editor.getByRole('group', { name: 'Kredensial S3' }).waitFor();
        await editor.getByText('Kosongkan untuk memakai root bucket.', { exact: true }).waitFor();
        await page.screenshot({ path: path.join(__dirname, 'images', 'storage-live-editor.png') });
        await editor.getByRole('button', { name: 'Batal', exact: true }).click();
        await editor.waitFor({ state: 'hidden' });
        assert.deepEqual(errors, []);
        const proof = { url: origin + storagePath, status: 200, login: 'local authenticated session', tabs: true, panelSeparation: true, prefixHelp: true, modal: true, cardSwitches, storageWrites: 0, pageErrors: errors };
        fs.writeFileSync(path.join(__dirname, 'qc', 'laragon-live-readonly.json'), JSON.stringify(proof, null, 2));
        console.log(JSON.stringify(proof, null, 2));
    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});

