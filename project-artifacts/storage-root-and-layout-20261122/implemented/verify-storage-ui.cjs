const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const live = process.argv[4] === 'live';
const origin = live ? 'http://laravel-13-phoenix.aruna' : 'http://127.0.0.1:18741';
const storagePath = '/awesome_admin/storage';
const testPath = /^\/awesome_admin\/storage\/[^/]+\/test$/;

function measure(view) {
    return view.evaluate(root => {
        const get = selector => root.querySelector(selector);
        const box = element => element.getBoundingClientRect();
        const center = element => (box(element).top + box(element).bottom) / 2;
        const tabbar = get('.storage-tabbar');
        const tabs = get('.storage-tabs');
        const tabButtons = [...tabs.querySelectorAll('[role="tab"]')];
        const filter = get('.storage-filter');
        const search = get('.storage-search');
        const add = get('.storage-heading-actions .btn');
        const results = {
            width: innerWidth,
            breadcrumbAbove: box(get('.storage-breadcrumb')).bottom < box(get('.storage-heading')).top,
            searchInline: Math.abs(center(search) - center(add)) <= 1 && box(search).right < box(add).left,
            searchWidth: Math.round(box(search).width),
            tabFilterGap: Math.round(box(filter).left - box(tabs).right),
            tabsOnOneLine: Math.abs(center(tabButtons[0]) - center(tabButtons[1])) <= 1,
            filterWidth: Math.round(box(filter).width),
            tabbarWidth: Number(box(tabbar).width.toFixed(2)),
            tabsWidth: Number(box(tabs).width.toFixed(2)),
            filterRightOffset: Number((box(filter).right - box(tabbar).right).toFixed(2)),
            filterCenterOffset: Number((center(filter) - center(tabs)).toFixed(2)),
            tabFontSize: getComputedStyle(tabButtons[0]).fontSize,
            filterAligned: Math.abs(center(filter) - center(tabs)) <= 1 &&
                Math.abs(box(filter).right - box(tabbar).right) <= 1,
            shortUnderline: getComputedStyle(tabbar).borderBottomWidth === '0px' &&
                getComputedStyle(tabs).borderBottomWidth !== '0px' && box(tabs).right < box(filter).left,
            overflow: document.documentElement.scrollWidth > innerWidth + 1,
            cards: [...root.querySelectorAll('#storage-profiles article')].map(card => {
                const location = card.querySelector('.storage-profile-location');
                const connection = card.querySelector('.storage-profile-connection');
                const switchTarget = box(card.querySelector('.storage-profile-switch'));
                return {
                    row: Math.round(box(card).top),
                    pathTop: Math.round(box(location).top),
                    connectionTop: Math.round(box(connection).top),
                    switchTarget: Math.min(switchTarget.width, switchTarget.height),
                    overflow: card.scrollWidth > card.clientWidth + 1,
                };
            }),
        };
        return results;
    });
}

async function verifyPage(page, width, theme) {
    const errors = [];
    const storageWrites = [];
    const blockedWrites = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(mode => {
        localStorage.setItem('theme', mode);
        localStorage.setItem('theme-color', '#667085');
    }, theme);
    await page.route('**/*', route => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.origin !== origin) return route.abort();
        if (['GET', 'HEAD'].includes(request.method())) return route.continue();
        if (live && request.method() === 'POST' && url.pathname === '/auth/login') return route.continue();
        if (!live && width === 1600 && theme === 'light' && request.method() === 'POST' && testPath.test(url.pathname)) {
            storageWrites.push(url.pathname);
            return route.continue();
        }
        blockedWrites.push(url.pathname);
        return route.abort();
    });

    if (live) {
        assert.ok(process.env.PHOENIX_QA_EMAIL && process.env.PHOENIX_QA_PASSWORD);
        await page.goto(origin + '/auth/login');
        const form = page.locator('form').filter({ has: page.locator('#ph-auth-email') });
        await form.locator('#ph-auth-email').fill(process.env.PHOENIX_QA_EMAIL);
        await form.locator('#ph-auth-password').fill(process.env.PHOENIX_QA_PASSWORD);
        await form.locator('[type="submit"]').click();
        await page.waitForURL(url => url.origin === origin && !url.pathname.startsWith('/auth/'));
    }

    const response = await page.goto(origin + storagePath);
    assert.equal(response.status(), 200);
    assert.equal(new URL(page.url()).pathname, storagePath);
    const view = page.locator('#ph-app-storage-settings');
    const profileTab = view.getByRole('tab', { name: 'Profil storage' });
    const settingsTab = view.getByRole('tab', { name: 'Konfigurasi aktif' });
    const profilePanel = view.getByRole('tabpanel', { name: 'Profil storage' });
    const filter = view.getByRole('combobox', { name: 'Filter tipe storage' });
    const search = view.getByRole('searchbox', { name: 'Cari profil' });
    const cards = profilePanel.getByRole('article');
    await cards.first().waitFor();
    assert.equal(await filter.count(), 1, 'The profile filter must be a select in the panel tab bar.');
    assert.equal(await view.locator('.storage-panel > .storage-tabbar').count(), 1);
    assert.equal(await profilePanel.getByRole('heading', { name: 'Profil penyimpanan' }).count(), 0);
    assert.match(await view.locator('.breadcrumb').innerText(), /Awesome Admin[\s\S]*Storage Settings/);
    assert.ok(await cards.getByRole('switch', { checked: true }).count() <= 1);
    if (!live) assert.equal(await cards.count(), 6);
    if (width === 1600) {
        const collapse = page.locator('#sidebar-toggle[aria-expanded="true"]');
        if (await collapse.isVisible()) await collapse.click();
    }
    await page.evaluate(() => document.fonts.ready);

    const layout = await measure(view);
    await page.screenshot({ path: path.join(__dirname, 'images', (live ? 'laragon-' : 'sandbox-') + theme + '-' + width + '.png') });
    assert.ok(layout.breadcrumbAbove && layout.searchInline && layout.searchWidth <= 224 && layout.tabsOnOneLine &&
        layout.filterAligned && layout.shortUnderline && !layout.overflow, JSON.stringify(layout));
    if (width <= 575) assert.ok(layout.tabFilterGap >= 20 && layout.filterWidth >= 72, JSON.stringify(layout));
    for (const row of Object.values(Object.groupBy(layout.cards, card => card.row))) {
        assert.ok(row.every(card => !card.overflow && card.switchTarget >= 44 &&
            Math.abs(card.pathTop - row[0].pathTop) <= 1 &&
            Math.abs(card.connectionTop - row[0].connectionTop) <= 1), JSON.stringify(row));
    }

    await search.fill('no-qa-matching-profile');
    await profilePanel.getByText('Profil tidak ditemukan').waitFor();
    await search.clear();
    await filter.selectOption('s3');
    if (!live) assert.equal(await cards.count(), 3);
    await filter.selectOption('local');
    if (!live) assert.equal(await cards.count(), 3);
    await filter.selectOption('');

    await profileTab.press('ArrowRight');
    await view.getByRole('tabpanel', { name: 'Konfigurasi aktif' }).getByText('Storage sebelumnya', { exact: true }).waitFor();
    assert.equal(await settingsTab.evaluate(element => element === document.activeElement), true);
    assert.equal(await search.isVisible(), false);
    assert.equal(await filter.isVisible(), false);
    await settingsTab.press('ArrowLeft');
    await cards.first().waitFor();

    await view.getByRole('button', { name: 'Tambah profil', exact: true }).click();
    const editor = page.getByRole('dialog', { name: 'Tambah profil storage' });
    await editor.locator('.ph-modal-dialog').waitFor();
    await editor.getByRole('button', { name: 'Batal', exact: true }).click();
    await editor.waitFor({ state: 'hidden' });

    const detailsButton = cards.first().getByRole('button', { name: /Lihat profil/ });
    await detailsButton.click();
    const details = page.getByRole('dialog', { name: 'Detail profil storage' });
    await details.getByRole('button', { name: 'Tutup', exact: true }).last().click();
    await details.waitFor({ state: 'hidden' });
    assert.equal(await detailsButton.evaluate(element => element === document.activeElement), true);

    if (!live) {
        const switcher = cards.getByRole('switch', { name: 'Aktifkan profil S3 Media' });
        await switcher.click();
        const confirmation = page.getByRole('dialog', { name: 'Aktifkan profil storage' });
        await confirmation.getByRole('button', { name: 'Batal', exact: true }).click();
        await confirmation.waitFor({ state: 'hidden' });
        assert.equal(await switcher.isChecked(), false);
    }

    let connectionTest = null;
    if (!live && width === 1600 && theme === 'light') {
        let mainNavigations = 0;
        page.on('framenavigated', frame => { if (frame === page.mainFrame()) mainNavigations++; });
        const tested = page.waitForResponse(resp => testPath.test(new URL(resp.url()).pathname));
        await cards.getByRole('button', { name: 'Test Connection Local Laravel Revisi QA' }).click();
        assert.equal((await tested).status(), 200);
        const notice = page.locator('.ph-notice-toast.show');
        await notice.getByText(/Tulis lulus.*Baca lulus.*Hapus lulus/).waitFor();
        await page.screenshot({ path: path.join(__dirname, 'images', 'sandbox-notice.png') });
        assert.equal(mainNavigations, 0);
        assert.equal(storageWrites.length, 1);
        connectionTest = { status: 200, notice: true, mainNavigations };
    }

    assert.deepEqual(errors, []);
    assert.deepEqual(blockedWrites, []);
    return { theme, layout, editor: true, details: true, filters: true, keyboardTabs: true, connectionTest, storageWrites };
}

(async () => {
    const browser = await chromium.launch({ executablePath: process.argv[3], headless: true });
    try {
        const scenarios = live ? [
            [1440, 900, 'light'], [390, 844, 'light'], [376, 812, 'light'], [361, 780, 'light'], [320, 740, 'light'],
        ] : [
            [1600, 970, 'light'], [1024, 800, 'light'], [390, 844, 'light'], [320, 740, 'light'],
            [1440, 900, 'dark'], [390, 844, 'dark'],
        ];
        const results = [];
        for (const [width, height, theme] of scenarios) {
            const page = await browser.newPage({
                viewport: { width, height }, hasTouch: width < 600, isMobile: width < 600,
                reducedMotion: 'reduce', timezoneId: 'Asia/Jakarta',
            });
            results.push(await verifyPage(page, width, theme));
            await page.close();
        }
        fs.writeFileSync(path.join(__dirname, 'qc', (live ? 'laragon' : 'sandbox') + '-storage-ui.json'), JSON.stringify(results, null, 2));
        console.log(JSON.stringify(results.map(result => ({
            width: result.layout.width, theme: result.theme, gap: result.layout.tabFilterGap,
            cards: result.layout.cards.length, connectionTest: result.connectionTest, storageWrites: result.storageWrites.length,
        })), null, 2));
    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
