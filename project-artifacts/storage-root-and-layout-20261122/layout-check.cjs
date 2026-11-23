const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const origin = 'http://127.0.0.1:18741';
const url = origin + '/awesome_admin/storage';

async function open(browser, width, height, mobile) {
    const page = await browser.newPage({
        viewport: { width, height },
        isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1,
        reducedMotion: 'reduce', locale: 'id-ID', timezoneId: 'Asia/Jakarta',
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
        localStorage.setItem('theme', 'light');
        localStorage.setItem('theme-color', '#1DA1F2');
    });
    await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    assert.equal((await page.goto(url)).status(), 200);
    const view = page.locator('#ph-app-storage-settings');
    await view.getByRole('heading', { name: 'Profil penyimpanan' }).waitFor();
    assert.match(await view.locator('.breadcrumb').innerText(), /Awesome Admin[\s\S]*Storage Settings/);
    await page.evaluate(() => document.fonts.ready);
    return { page, view, errors };
}

async function measure(pane) {
    assert.equal(await pane.locator(':scope > header.card-header').count(), 1, 'A separate panel header is required');
    assert.equal(await pane.locator(':scope > .card-body').count(), 1);
    const metrics = await pane.evaluate(panel => {
        const header = panel.querySelector(':scope > header.card-header');
        const body = panel.querySelector(':scope > .card-body');
        const box = element => element.getBoundingClientRect();
        const css = element => getComputedStyle(element);
        const grid = body.querySelector('.storage-grid');
        return {
            viewport: innerWidth,
            gapAfterTabs: Math.floor(box(panel).top - box(document.querySelector('.storage-tabs')).bottom),
            headerBackground: css(header).backgroundColor,
            panelBackground: css(panel).backgroundColor,
            headerDivider: parseFloat(css(header).borderBottomWidth),
            panelBorder: parseFloat(css(panel).borderTopWidth),
            bodyInset: parseFloat(css(body).paddingTop),
            headerAboveBody: box(header).bottom <= box(body).top + 1,
            overflow: document.documentElement.scrollWidth > innerWidth + 1,
            gridColumns: grid ? css(grid).gridTemplateColumns.split(' ').length : null,
            visibleCards: grid ? grid.querySelectorAll('article').length : 0,
        };
    });
    assert.ok(metrics.gapAfterTabs >= 16 && metrics.panelBorder >= 1 && metrics.headerDivider >= 1 && metrics.bodyInset >= 13, JSON.stringify(metrics));
    assert.notEqual(metrics.headerBackground, metrics.panelBackground);
    assert.notEqual(metrics.headerBackground, 'rgba(0, 0, 0, 0)');
    assert.equal(metrics.headerAboveBody, true);
    assert.equal(metrics.overflow, false);
    return metrics;
}

async function capture(page, name) {
    await page.screenshot({ path: path.join(__dirname, 'images', name + '.png'), animations: 'disabled' });
}

(async () => {
    const browser = await chromium.launch({ executablePath: process.argv[3], headless: true });
    try {
        const results = [];
        for (const [width, height, expectedColumns] of [[1440, 900, 3], [1024, 800, 2], [390, 844, 1], [320, 740, 1]]) {
            const { page, view, errors } = await open(browser, width, height, width < 600);
            const profiles = view.getByRole('tabpanel', { name: 'Profil storage' });
            const list = await measure(profiles);
            assert.equal(list.gridColumns, expectedColumns, JSON.stringify(list));
            assert.equal(list.visibleCards, 6);
            if (width === 1440 || width === 390) await capture(page, 'profiles-' + width);
            const search = profiles.getByRole('searchbox', { name: 'Cari profil' });
            await search.fill('not-a-profile');
            await profiles.locator('.card-body').getByText('Profil tidak ditemukan').waitFor();
            await search.clear();

            const activeTab = view.getByRole('tab', { name: 'Konfigurasi aktif' });
            await activeTab.click();
            const active = view.getByRole('tabpanel', { name: 'Konfigurasi aktif' });
            const settings = await measure(active);
            await active.getByText('Storage aktif', { exact: true }).waitFor();
            await active.getByText('Storage sebelumnya', { exact: true }).waitFor();
            if (width === 1440 || width === 390) await capture(page, 'configuration-' + width);

            if (width === 1440) {
                await view.getByRole('button', { name: 'Tambah profil', exact: true }).click();
                const editor = page.getByRole('dialog', { name: 'Tambah profil storage' });
                await editor.getByLabel('Tipe storage', { exact: true }).selectOption('s3');
                assert.equal(await editor.getByLabel('Prefix', { exact: true }).inputValue(), 'phoenix');
                await editor.getByText('Kosongkan untuk memakai root bucket.', { exact: true }).waitFor();
                await editor.getByLabel('Prefix', { exact: true }).fill('');
                await capture(page, 'editor-root-option');
                await editor.getByRole('button', { name: 'Batal', exact: true }).click();
                await editor.waitFor({ state: 'hidden' });
            }
            assert.deepEqual(errors, []);
            results.push({ list, settings, errors });
            await page.close();
        }
        const proof = { engine: 'Chrome ' + browser.version(), results };
        fs.writeFileSync(path.join(__dirname, 'qc', 'browser-layout.json'), JSON.stringify(proof, null, 2));
        console.log(JSON.stringify(proof, null, 2));
    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
