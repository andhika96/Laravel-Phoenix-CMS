const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const host = 'http://127.0.0.1:18736';
const img = name => path.join(__dirname, 'images', name + '.png');

async function open(browser, layout, mobile = false) {
    const page = await browser.newPage({
        viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 830 },
        deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce',
        locale: 'id-ID', timezoneId: 'Asia/Jakarta',
    });
    const errors = [];
    const navigations = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
        localStorage.setItem('theme', 'light');
        localStorage.setItem('theme-color', '#1DA1F2');
    });
    await page.route('**/*', route => new URL(route.request().url()).origin === host ? route.continue() : route.abort());
    const response = await page.goto(host + '/awesome_admin/storage?layout=' + layout, { waitUntil: 'load' });
    assert.equal(response.status(), 200, layout);
    const view = page.locator('#ph-app-storage-settings');
    await view.waitFor();
    await view.locator('.breadcrumb').getByRole('link', { name: 'Awesome Admin' }).waitFor();
    assert.match(await view.locator('.breadcrumb').innerText(), /Storage Settings/);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].filter(image => image.offsetParent).every(image => image.naturalWidth > 0));
    await page.evaluate(() => {
        const nav = document.querySelector('#sidebar-scroll-content .list-group');
        if (!nav) return;
        const list = document.createElement('div');
        list.className = 'ph-list-group-wrapper';
        const label = document.createElement('div');
        label.textContent = 'ALL MENUS';
        label.style.cssText = 'margin: 1.25rem 0 .45rem; padding-inline-start: .75rem; font-size: .8em; color: var(--ph-text-muted); letter-spacing: .06em; font-weight: 650;';
        list.append(label);
        for (const [name, icon] of [['Manage Articles', 'fa-newspaper'], ['Manage Event', 'fa-calendar-alt'], ['Manage Cover Image', 'fa-images'], ['Workflow Editor', 'fa-project-diagram']]) {
            const item = document.createElement('a');
            const iconContainer = document.createElement('div');
            const glyph = document.createElement('i');
            const title = document.createElement('span');
            item.className = 'list-group-item list-group-item-action';
            iconContainer.className = 'ph-nav-icon';
            glyph.className = 'fal fa-fw ' + icon;
            title.className = 'ph-nav-text';
            title.textContent = name;
            iconContainer.append(glyph);
            item.append(iconContainer, title);
            list.append(item);
        }
        nav.append(list);
    });
    page.on('framenavigated', frame => { if (frame === page.mainFrame()) navigations.push(frame.url()); });
    return { page, view, errors, navigations };
}

async function metrics(view, mobile = false) {
    const details = await view.evaluate(section => {
        const controls = [...section.querySelectorAll('.btn,.form-control,.form-select,.nav-link')].filter(control => control.offsetParent);
        const font = element => parseFloat(getComputedStyle(element).fontSize);
        return {
            pageFont: font(section),
            controls: [...new Set(controls.map(font))],
            minButtonHeight: Math.min(...controls.filter(control => control.classList.contains('btn')).map(control => control.getBoundingClientRect().height)),
            overflow: section.scrollWidth > section.clientWidth + 1 || document.documentElement.scrollWidth > window.innerWidth + 1,
        };
    });
    assert.deepEqual(details.controls, [details.pageFont], JSON.stringify(details));
    assert.equal(details.overflow, false, JSON.stringify(details));
    if (mobile) assert.ok(details.minButtonHeight >= 44, JSON.stringify(details));
    return details;
}

async function inspectEditor(page, view) {
    const add = view.getByRole('button', { name: 'Tambah profil', exact: true });
    await add.click();
    const modal = page.getByRole('dialog', { name: 'Tambah profil storage' });
    await modal.waitFor();
    await page.waitForFunction(() => document.activeElement?.id === 'storage-name');
    assert.equal(await modal.locator('.ph-modal-dialog .modal-content .modal-title').count(), 1);
    assert.equal(await modal.locator('.modal-footer .btn-secondary').count(), 1);
    await modal.getByLabel('Tipe storage').selectOption('s3');
    await modal.getByLabel('Bucket', { exact: true }).waitFor();
    await page.keyboard.press('Escape');
    await modal.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Tambah profil');
}

async function chooseFallback(page, button, confirmSelector) {
    await page.route('**/storage/local/test', async route => {
        await new Promise(resolve => setTimeout(resolve, 300));
        await route.continue();
    });
    const before = await page.evaluate(() => scrollY);
    await button.click();
    await button.locator('.spinner-border').waitFor();
    const toast = page.locator('.ph-notice .ph-notice-toast.show');
    await toast.getByText('Koneksi berhasil.', { exact: true }).waitFor();
    assert.match(await toast.innerText(), /Tulis lulus · Baca lulus · Hapus lulus/);
    assert.match(await toast.getAttribute('class'), /ph-callout-success/);
    await page.waitForFunction(() => {
        const node = document.querySelector('.ph-notice .ph-notice-toast.show');
        return node && Number(getComputedStyle(node).opacity) >= 0.99;
    });
    assert.equal(await page.evaluate(() => scrollY), before);
    if (confirmSelector) await confirmSelector.getByRole('button', { name: 'Aktifkan profil', exact: true }).waitFor();
}

(async () => {
    const browser = await chromium.launch({ executablePath: process.argv[3], headless: true });
    try {
        const results = [];
        for (const layout of ['connections', 'tabs']) {
            const desktop = await open(browser, layout);
            const desktopMetrics = await metrics(desktop.view);
            await desktop.page.screenshot({ path: img(layout + '-desktop'), animations: 'disabled' });
            if (layout === 'tabs') {
                await desktop.view.getByRole('tab', { name: 'Konfigurasi', exact: true }).focus();
                await desktop.page.keyboard.press('ArrowRight');
                assert.equal(await desktop.view.getByRole('tab', { name: 'Daftar profil', exact: true }).getAttribute('aria-selected'), 'true');
                await desktop.view.getByRole('columnheader', { name: 'Tes koneksi terakhir' }).waitFor();
                await desktop.page.evaluate(() => document.activeElement.blur());
                await desktop.page.screenshot({ path: img('tabs-profiles-desktop'), animations: 'disabled' });
            } else {
                assert.equal(await desktop.view.locator('.ac-connection').count(), 2);
                assert.equal(await desktop.view.locator('#ac-profiles-title').textContent(), 'Profil lainnya');
                assert.match(await desktop.view.locator('.ac-profile-table').innerText(), /S3 Staging/);
                assert.doesNotMatch(await desktop.view.locator('.ac-profile-table').innerText(), /Local Laravel|S3 Media/);
            }
            await desktop.view.getByRole('searchbox').fill('not an existing profile');
            await desktop.view.getByText('Profil tidak ditemukan.').waitFor();
            await desktop.view.getByRole('searchbox').fill('');
            await inspectEditor(desktop.page, desktop.view);
            assert.deepEqual(desktop.navigations, []);
            assert.deepEqual(desktop.errors, []);
            await desktop.page.close();

            const mobile = await open(browser, layout, true);
            const mobileMetrics = await metrics(mobile.view, true);
            await mobile.page.screenshot({ path: img(layout + '-mobile'), fullPage: true, animations: 'disabled' });
            assert.deepEqual(mobile.errors, []);
            await mobile.page.close();
            results.push({ layout, desktop: desktopMetrics, mobile: mobileMetrics, breadcrumbs: true, modalAndFocus: true, errors: [] });
        }

        const panel = await open(browser, 'connections');
        const panelSwitch = panel.view.getByRole('button', { name: 'Ganti storage', exact: true });
        await panelSwitch.click();
        const modal = panel.page.getByRole('dialog', { name: 'Ganti storage aktif' });
        const select = modal.getByLabel('Profil tujuan');
        await select.selectOption({ label: 'S3 Staging' });
        assert.equal(await modal.getByRole('button', { name: 'Aktifkan profil', exact: true }).isDisabled(), true);
        await select.selectOption({ label: 'Local Laravel' });
        await panel.page.screenshot({ path: img('connections-modal'), animations: 'disabled' });
        await chooseFallback(panel.page, modal.getByRole('button', { name: 'Test Connection Local Laravel', exact: true }), modal);
        await modal.getByRole('button', { name: 'Batal', exact: true }).click();
        await modal.waitFor({ state: 'hidden' });
        await panel.page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Ganti storage');
        assert.deepEqual(panel.navigations, []);
        assert.deepEqual(panel.errors, []);
        await panel.page.close();

        const tabs = await open(browser, 'tabs');
        const target = tabs.view.getByLabel('Profil tujuan');
        await target.selectOption({ label: 'S3 Staging' });
        assert.equal(await tabs.view.getByRole('button', { name: 'Aktifkan profil', exact: true }).isDisabled(), true);
        await target.selectOption({ label: 'Local Laravel' });
        await chooseFallback(tabs.page, tabs.view.getByRole('button', { name: 'Test Connection Local Laravel', exact: true }));
        await tabs.page.screenshot({ path: img('tabs-notice'), animations: 'disabled' });
        await tabs.view.getByRole('button', { name: 'Aktifkan profil', exact: true }).click();
        const confirm = tabs.page.getByRole('dialog', { name: 'Aktifkan profil storage' });
        await confirm.getByText('Local Laravel', { exact: true }).waitFor();
        await confirm.getByRole('button', { name: 'Batal', exact: true }).click();
        await confirm.waitFor({ state: 'hidden' });
        assert.deepEqual(tabs.navigations, []);
        assert.deepEqual(tabs.errors, []);
        await tabs.page.close();
        console.log(JSON.stringify({
            results, passes: ['profile search', 'keyboard tabs', 'failed test blocks activation', 'switch confirmation and cancel',
                'Phoenix shared toast', 'asynchronous local Test Connection', 'scroll and focus preserved'],
            mainNavigations: 0, source: 'actual Aurora layout with isolated profiles',
        }, null, 2));
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
