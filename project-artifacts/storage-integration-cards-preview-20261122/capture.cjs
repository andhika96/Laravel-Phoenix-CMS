const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const origin = 'http://127.0.0.1:18737';
const url = origin + '/awesome_admin/storage';

async function loadPreview(browser, width, height, mobile = false) {
    const page = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor: 1,
        isMobile: mobile,
        hasTouch: mobile,
        reducedMotion: 'reduce',
        locale: 'id-ID',
        timezoneId: 'Asia/Jakarta',
    });
    const pageErrors = [];
    const navigations = [];
    page.on('pageerror', error => {
        pageErrors.push(error.message);
        console.error(error.message);
    });
    await page.addInitScript(() => {
        localStorage.setItem('theme', 'light');
        localStorage.setItem('theme-color', '#1DA1F2');
    });
    await page.route('**/*', route =>
        new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
    );
    assert.equal((await page.goto(url, { waitUntil: 'load' })).status(), 200);
    const view = page.locator('#ph-app-storage-settings');
    await view.waitFor();
    assert.deepEqual(await view.locator('.breadcrumb').getByRole('link').allTextContents(), ['Awesome Admin']);
    assert.match(await view.locator('.breadcrumb').innerText(), /Storage Settings/);
    await view.getByRole('article', { name: 'S3 Media' }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images]
        .filter(image => image.offsetParent).every(image => image.complete && image.naturalWidth > 0)
    );
    page.on('framenavigated', frame => {
        if (frame === page.mainFrame()) navigations.push(frame.url());
    });
    return { page, view, pageErrors, navigations };
}

async function capture(page, name) {
    await page.screenshot({
        path: path.join(__dirname, 'images', name + '.png'),
        animations: 'disabled',
    });
}

async function layoutMetrics(view) {
    const result = await view.evaluate(root => {
        const controls = [...root.querySelectorAll('.btn, .form-control, .form-select, [role="tab"]')]
            .filter(element => element.getClientRects().length);
        const grid = root.querySelector('.cards-grid');
        return {
            viewport: innerWidth,
            profileFont: getComputedStyle(root).fontSize,
            controlFonts: [...new Set(controls.map(element => getComputedStyle(element).fontSize))],
            minControlHeight: Math.min(...controls.map(element => element.getBoundingClientRect().height)),
            columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
            horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
        };
    });
    assert.equal(result.horizontalOverflow, false, JSON.stringify(result));
    assert.deepEqual(result.controlFonts, [result.profileFont], JSON.stringify(result));
    const rows = await view.locator('.cards-profile').evaluateAll(cards => {
        const offsetsByRow = new Map();
        for (const card of cards) {
            const top = card.getBoundingClientRect().top;
            const offsets = offsetsByRow.get(top) || [];
            offsets.push(['.cards-location-block', '.cards-test', '.cards-profile-actions'].map(selector =>
                Math.round(card.querySelector(selector).getBoundingClientRect().top - top)
            ));
            offsetsByRow.set(top, offsets);
        }
        return [...offsetsByRow.values()];
    });
    for (const row of rows) {
        assert.ok(row.every(offsets => offsets.every((offset, index) => Math.abs(offset - row[0][index]) <= 1)), JSON.stringify(row));
    }
    return result;
}

async function testDesktop(preview) {
    const { page, view } = preview;
    const profiles = view.getByRole('article');
    const search = view.getByRole('searchbox', { name: 'Cari profil' });
    const s3Media = view.getByRole('article', { name: 'S3 Media' });
    const local = view.getByRole('article', { name: 'Local Laravel' });
    assert.equal(await profiles.count(), 6);
    assert.match(await s3Media.innerText(), /Aktif/);
    assert.match(await local.innerText(), /Sebelumnya/);
    await capture(page, 'storage-profiles-desktop');

    await view.getByRole('button', { name: 'Local Laravel', exact: true }).click();
    assert.deepEqual(await profiles.locator('h3').allTextContents(), ['Local Laravel', 'Local QA', 'Local Cadangan']);
    await view.getByRole('button', { name: 'S3', exact: true }).click();
    assert.deepEqual(await profiles.locator('h3').allTextContents(), ['S3 Media', 'S3 Staging', 'S3 Dokumen']);
    await search.fill('staging');
    assert.deepEqual(await profiles.locator('h3').allTextContents(), ['S3 Staging']);
    await search.fill('tidak-ada');
    assert.equal(await profiles.count(), 0);
    await view.getByText('Profil tidak ditemukan', { exact: true }).waitFor();
    await search.clear();
    await view.getByRole('button', { name: 'Semua profil', exact: true }).click();

    const detailsButton = s3Media.getByRole('button', { name: 'Lihat profil S3 Media' });
    await detailsButton.click();
    const detail = page.getByRole('dialog', { name: 'Detail profil storage' });
    await detail.waitFor();
    await detail.getByText('MinIO', { exact: true }).waitFor();
    assert.equal(await detail.locator('.ph-modal-dialog').count(), 1);
    await page.waitForFunction(() => document.activeElement?.classList.contains('btn-close'));
    await capture(page, 'storage-detail-modal');
    await detail.getByRole('button', { name: 'Edit profil' }).click();
    const editor = page.getByRole('dialog', { name: 'Edit profil storage' });
    await editor.waitFor();
    await detail.waitFor({ state: 'hidden' });
    assert.equal(await editor.getByLabel('Nama profil').inputValue(), 'S3 Media');
    assert.equal(await editor.getByLabel('Secret key').inputValue(), '');
    await page.waitForFunction(() => document.activeElement?.id === 'storage-name');
    await page.keyboard.press('Escape');
    await editor.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Lihat profil S3 Media');

    const add = view.getByRole('button', { name: 'Tambah profil', exact: true });
    await add.click();
    const create = page.getByRole('dialog', { name: 'Tambah profil storage' });
    await create.waitFor();
    await create.getByLabel('Tipe storage').selectOption('s3');
    await create.getByLabel('Bucket', { exact: true }).waitFor();
    await capture(page, 'storage-editor-modal');
    await create.getByRole('button', { name: 'Batal', exact: true }).click();
    await create.waitFor({ state: 'hidden' });

    const removable = view.getByRole('button', { name: 'Lihat profil S3 Dokumen' });
    await removable.click();
    await detail.getByRole('button', { name: 'Hapus profil', exact: true }).click();
    const remove = page.getByRole('dialog', { name: 'Hapus profil storage' });
    await remove.getByRole('button', { name: 'Batal', exact: true }).click();
    await remove.waitFor({ state: 'hidden' });
    assert.equal(await profiles.count(), 6);

    const testButton = local.getByRole('button', { name: 'Test Connection Local Laravel' });
    await page.route('**/storage/local/test', async route => {
        await new Promise(resolve => setTimeout(resolve, 350));
        await route.continue();
    });
    const beforeScroll = await page.evaluate(() => window.scrollY);
    const responsePromise = page.waitForResponse(response => response.url().endsWith('/storage/local/test'));
    await testButton.click();
    await testButton.locator('.spinner-border').waitFor();
    const response = await responsePromise;
    assert.equal(response.status(), 200);
    const toast = page.locator('.ph-notice .ph-notice-toast.show');
    await toast.getByText('Koneksi berhasil.', { exact: true }).waitFor();
    assert.match(await toast.innerText(), /Tulis lulus · Baca lulus · Hapus lulus/);
    assert.match(await toast.getAttribute('class'), /ph-callout-success/);
    assert.equal(await page.evaluate(() => window.scrollY), beforeScroll);
    await capture(page, 'storage-test-notice');
    await toast.getByRole('button').click();

    const profilesTab = view.getByRole('tab', { name: 'Profil storage' });
    await profilesTab.focus();
    await profilesTab.press('ArrowRight');
    const activeTab = view.getByRole('tab', { name: 'Konfigurasi aktif' });
    const panel = view.getByRole('tabpanel', { name: 'Konfigurasi aktif' });
    await panel.waitFor();
    assert.equal(await activeTab.getAttribute('aria-selected'), 'true');
    await page.waitForFunction(() => document.activeElement?.id === 'storage-tab-active');
    assert.match(await panel.innerText(), /Storage aktif[\s\S]*S3 Media[\s\S]*Storage sebelumnya[\s\S]*Local Laravel/);
    const destination = panel.getByLabel('Profil tujuan');
    const activate = panel.getByRole('button', { name: 'Aktifkan profil', exact: true });
    await activeTab.evaluate(tab => tab.blur());
    await page.mouse.move(1, 1);
    await capture(page, 'storage-active-desktop');
    await destination.selectOption('cms-staging');
    assert.equal(await activate.isDisabled(), true);
    await destination.selectOption('local');
    assert.equal(await activate.isEnabled(), true);
    await activate.click();
    const switchModal = page.getByRole('dialog', { name: 'Aktifkan profil storage' });
    await switchModal.waitFor();
    assert.match(await switchModal.innerText(), /Local Laravel[\s\S]*S3 Media/);
    await switchModal.getByRole('button', { name: 'Batal', exact: true }).click();
    await switchModal.waitFor({ state: 'hidden' });
}

(async () => {
    const browser = await chromium.launch({ executablePath: process.argv[3], headless: true });
    try {
        const desktop = await loadPreview(browser, 1440, 830);
        const tablet = await loadPreview(browser, 1024, 768);
        const mobile = await loadPreview(browser, 390, 844, true);
        const screens = await Promise.all([desktop, tablet, mobile].map(({ view }) => layoutMetrics(view)));
        assert.deepEqual(screens.map(screen => screen.columns), [3, 2, 1], JSON.stringify(screens));
        assert.ok(screens[2].minControlHeight >= 44, JSON.stringify(screens[2]));
        await capture(mobile.page, 'storage-profiles-mobile');
        await mobile.view.getByRole('button', { name: 'S3', exact: true }).click();
        assert.equal(await mobile.view.getByRole('article').count(), 3);
        await mobile.view.getByRole('tab', { name: 'Konfigurasi aktif' }).click();
        await capture(mobile.page, 'storage-active-mobile');
        await testDesktop(desktop);
        const navigations = desktop.navigations.concat(tablet.navigations, mobile.navigations);
        const pageErrors = desktop.pageErrors.concat(tablet.pageErrors, mobile.pageErrors);
        assert.deepEqual(navigations, []);
        assert.deepEqual(pageErrors, []);
        const result = {
            url, engine: 'Chrome ' + browser.version(), screens, navigations, pageErrors,
            verified: [
                'Actual Phoenix Aurora layout, breadcrumbs and Vue rendering',
                'Aligned location, test status and action rows at all measured widths',
                'Local and S3 filters, combined search, empty state',
                'Native detail, add, edit and confirmation modals, Escape and focus restoration',
                'Real AJAX Test Connection for Local Laravel with progress and shared Phoenix Notice',
                'Keyboard tabs, active and previous storage, failed profile blocks activation, canceled confirmation',
            ],
        };
        fs.writeFileSync(path.join(__dirname, 'qc', 'browser-proof.json'), JSON.stringify(result, null, 2));
        console.log(JSON.stringify(result, null, 2));
    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
