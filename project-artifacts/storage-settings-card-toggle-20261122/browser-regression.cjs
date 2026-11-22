const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const origin = 'http://127.0.0.1:18739';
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
    assert.equal(await view.getByRole('tab').count(), 2, 'Storage Settings must render the approved profile and configuration tabs');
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
        const grid = root.querySelector('.storage-grid');
        const firstCard = grid.querySelector('.storage-profile');
        const box = selector => firstCard.querySelector(selector).getBoundingClientRect();
        const gap = (before, after) => Math.floor(box(after).top - box(before).bottom);
        return {
            viewport: innerWidth,
            profileFont: getComputedStyle(root).fontSize,
            controlFonts: [...new Set(controls.map(element => getComputedStyle(element).fontSize))],
            minControlHeight: Math.min(...controls.map(element => element.getBoundingClientRect().height)),
            columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
            horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
            cardSpacing: {
                headerToLocation: gap('.storage-profile-heading', '.storage-location-block'),
                labelToPath: gap('.storage-location-label', '.storage-location'),
                locationToStatus: gap('.storage-location-block', '.storage-test'),
                statusToDivider: gap('.storage-test', '.storage-profile-actions'),
                dividerToButton: Math.floor(box('.storage-test-button').top - box('.storage-profile-actions').top),
            },
        };
    });
    assert.equal(result.horizontalOverflow, false, JSON.stringify(result));
    assert.deepEqual(result.controlFonts, [result.profileFont], JSON.stringify(result));
    const { headerToLocation, labelToPath, locationToStatus, statusToDivider, dividerToButton } = result.cardSpacing;
    assert.ok(headerToLocation >= 15 && labelToPath >= 3 && locationToStatus >= 14 &&
        statusToDivider >= 14 && dividerToButton >= 9, JSON.stringify(result.cardSpacing));
    const rows = await view.locator('.storage-profile').evaluateAll(cards => {
        const offsetsByRow = new Map();
        for (const card of cards) {
            const top = card.getBoundingClientRect().top;
            const offsets = offsetsByRow.get(top) || [];
            offsets.push(['.storage-location-block', '.storage-test', '.storage-profile-actions'].map(selector =>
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
    assert.equal(await create.locator('.modal-body > .bg-body-secondary.rounded').count(), 1);
    await capture(page, 'storage-editor-local');
    await inspectS3Form(create, false);
    await capture(page, 'storage-editor-modal');
    await create.getByRole('button', { name: 'Batal', exact: true }).click();
    await create.waitFor({ state: 'hidden' });

    const removable = view.getByRole('button', { name: 'Lihat profil S3 Dokumen' });
    await removable.click();
    await detail.getByRole('button', { name: 'Hapus profil', exact: true }).click();
    const remove = page.getByRole('dialog', { name: 'Hapus profil storage' });
    await remove.locator('.fa-trash-alt').waitFor();
    await capture(page, 'storage-confirmation-delete');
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
    await switchModal.getByText('Local Laravel akan dipakai untuk upload baru.', { exact: true }).waitFor();
    await capture(page, 'storage-confirmation-activate');
    await switchModal.getByRole('button', { name: 'Batal', exact: true }).click();
    await switchModal.waitFor({ state: 'hidden' });
}

async function inspectS3Form(dialog, mobile) {
    await dialog.getByLabel('Tipe storage').selectOption('s3');
    await dialog.getByRole('group', { name: 'Konfigurasi S3' }).waitFor();
    await dialog.getByRole('group', { name: 'Kredensial S3' }).waitFor();
    const geometry = await dialog.evaluate(modal => {
        const body = modal.querySelector('.modal-body');
        const provider = modal.querySelector('#storage-provider').getBoundingClientRect();
        const bucket = modal.querySelector('#storage-bucket').getBoundingClientRect();
        return {
            horizontalOverflow: body.scrollWidth > body.clientWidth + 1,
            fieldsSideBySide: Math.abs(provider.top - bucket.top) <= 1,
            scrollable: body.scrollHeight > body.clientHeight,
            formFont: getComputedStyle(body).fontSize,
            groupFonts: [...new Set([...body.querySelectorAll('legend')].map(legend => getComputedStyle(legend).fontSize))],
        };
    });
    assert.equal(geometry.horizontalOverflow, false, JSON.stringify(geometry));
    assert.equal(geometry.fieldsSideBySide, !mobile, JSON.stringify(geometry));
    assert.deepEqual(geometry.groupFonts, [geometry.formFont], JSON.stringify(geometry));
    if (mobile) assert.equal(geometry.scrollable, true);
    return geometry;
}

async function storageRequest(page, method, suffix, button, status = 200) {
    const responsePromise = page.waitForResponse(response =>
        response.request().method() === method &&
        new URL(response.url()).pathname === '/awesome_admin/storage' + suffix
    );
    await button.click();
    const response = await responsePromise;
    assert.equal(response.status(), status);
    return response.json();
}

async function testStorageActions({ page, view }) {
    const tab = name => view.getByRole('tab', { name, exact: true });
    const profile = name => view.getByRole('article', { name, exact: true });
    const showDetails = async name => {
        await profile(name).getByRole('button', { name: 'Lihat profil ' + name }).click();
        return page.getByRole('dialog', { name: 'Detail profil storage' });
    };
    const saveButton = dialog => dialog.getByRole('button', { name: 'Simpan profil' });
    const testButton = name => profile(name).getByRole('button', { name: 'Test Connection ' + name });
    const activate = view.getByRole('button', { name: 'Aktifkan profil', exact: true });
    const destination = view.getByLabel('Profil tujuan');

    await tab('Profil storage').click();
    const failed = await storageRequest(page, 'POST', '/cms-staging/test', testButton('S3 Staging'));
    assert.equal(failed.data.profiles.find(item => item.id === 'cms-staging').test.passed, false);
    await page.locator('.ph-notice-toast.ph-callout-danger.show').getByText(/Koneksi gagal/).waitFor();

    await view.getByRole('button', { name: 'Tambah profil', exact: true }).click();
    const create = page.getByRole('dialog', { name: 'Tambah profil storage' });
    await create.getByLabel('Nama profil').fill('Storage QA sementara');
    await create.getByLabel('Tipe storage').selectOption('s3');
    await create.getByLabel('Bucket', { exact: true }).fill('Bucket Invalid');
    await storageRequest(page, 'POST', '', saveButton(create), 422);
    await page.locator('.ph-notice-toast.ph-callout-danger.show').waitFor();
    assert.equal(await create.isVisible(), true);
    await create.getByLabel('Tipe storage').selectOption('local');
    const added = await storageRequest(page, 'POST', '', saveButton(create));
    await create.waitFor({ state: 'hidden' });
    const temporary = added.data.profiles.find(item => item.name === 'Storage QA sementara');
    assert.ok(temporary);

    const tempDetails = await showDetails(temporary.name);
    await tempDetails.getByRole('button', { name: 'Edit profil' }).click();
    const editor = page.getByRole('dialog', { name: 'Edit profil storage' });
    await editor.getByLabel('Nama profil').fill('Storage QA diedit');
    const edited = await storageRequest(page, 'POST', '/' + temporary.id, saveButton(editor));
    await editor.waitFor({ state: 'hidden' });
    const updated = edited.data.profiles.find(item => item.id === temporary.id);
    assert.equal(updated.name, 'Storage QA diedit');
    assert.notEqual(updated.revision, temporary.revision);

    await tab('Konfigurasi aktif').click();
    await destination.selectOption(temporary.id);
    assert.equal(await activate.isDisabled(), true);
    await tab('Profil storage').click();
    const deleteDetails = await showDetails(updated.name);
    await deleteDetails.getByRole('button', { name: 'Hapus profil' }).click();
    const remove = page.getByRole('dialog', { name: 'Hapus profil storage' });
    const removed = await storageRequest(page, 'DELETE', '/' + updated.id, remove.getByRole('button', { name: 'Hapus profil', exact: true }));
    assert.equal(removed.data.profiles.some(item => item.id === updated.id), false);
    await remove.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.id === 'storage-search');
    await tab('Konfigurasi aktif').click();
    assert.equal(await destination.inputValue(), 'local');

    await tab('Profil storage').click();
    const activeDetails = await showDetails('S3 Media');
    assert.equal(await activeDetails.getByRole('button', { name: 'Hapus profil' }).count(), 0);
    await activeDetails.getByRole('button', { name: 'Edit profil' }).click();
    await editor.getByLabel('Nama profil').fill('S3 Media Revisi QA');
    assert.equal(await editor.getByLabel('Access key').inputValue(), '');
    assert.equal(await editor.getByLabel('Secret key').inputValue(), '');
    const pending = await storageRequest(page, 'POST', '/cms-media', saveButton(editor));
    assert.equal(pending.data.active.name, 'S3 Media');
    assert.equal(pending.data.profiles.find(item => item.id === 'cms-media').pending, true);
    await editor.waitFor({ state: 'hidden' });
    await profile('S3 Media Revisi QA').getByText('Perubahan belum diterapkan').waitFor();
    await capture(page, 'storage-pending-revision');

    await tab('Konfigurasi aktif').click();
    await destination.selectOption('cms-media');
    assert.equal(await activate.isDisabled(), true);
    await tab('Profil storage').click();
    const probe = await storageRequest(page, 'POST', '/cms-media/test', testButton('S3 Media Revisi QA'));
    assert.equal(probe.data.profiles.find(item => item.id === 'cms-media').test.passed, true);
    await tab('Konfigurasi aktif').click();
    assert.equal(await activate.isEnabled(), true);
    await activate.click();
    const confirmation = page.getByRole('dialog', { name: 'Aktifkan profil storage' });
    const confirm = confirmation.getByRole('button', { name: 'Aktifkan profil', exact: true });
    const applied = await storageRequest(page, 'POST', '/cms-media/activate', confirm);
    await confirmation.waitFor({ state: 'hidden' });
    assert.equal(applied.data.active.name, 'S3 Media Revisi QA');
    assert.equal(applied.data.previous.id, 'local');

    await destination.selectOption('local');
    await activate.click();
    const switched = await storageRequest(page, 'POST', '/local/activate', confirm);
    await confirmation.waitFor({ state: 'hidden' });
    assert.equal(switched.data.active.id, 'local');
    assert.equal(switched.data.previous.id, 'cms-media');
    assert.equal(await destination.inputValue(), 'cms-media');
}

async function testEditLinks(browser) {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    await page.route('**/*', route =>
        new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
    );
    assert.equal((await page.goto(url + '?edit=new')).status(), 200);
    await page.getByRole('dialog', { name: 'Tambah profil storage' }).waitFor();
    assert.equal((await page.goto(url + '?edit=local')).status(), 200);
    const editor = page.getByRole('dialog', { name: 'Edit profil storage' });
    assert.equal(await editor.getByLabel('Nama profil').inputValue(), 'Local Laravel');
    assert.equal((await page.goto(url + '?edit=profile-unknown')).status(), 404);
    await page.close();
}

(async () => {
    const browser = await chromium.launch({ executablePath: process.argv[3], headless: true });
    try {
        const desktop = await loadPreview(browser, 1440, 830);
        const tablet = await loadPreview(browser, 1024, 768);
        const mobile = await loadPreview(browser, 390, 844, true);
        const compactMobile = await loadPreview(browser, 320, 740, true);
        const previews = [desktop, tablet, mobile, compactMobile];
        const screens = await Promise.all(previews.map(({ view }) => layoutMetrics(view)));
        assert.deepEqual(screens.map(screen => screen.columns), [3, 2, 1, 1], JSON.stringify(screens));
        await compactMobile.page.close();
        assert.ok(screens[2].minControlHeight >= 44, JSON.stringify(screens[2]));
        await capture(mobile.page, 'storage-profiles-mobile');
        await mobile.view.getByRole('button', { name: 'Tambah profil', exact: true }).click();
        const mobileEditor = mobile.page.getByRole('dialog', { name: 'Tambah profil storage' });
        const mobileForm = await inspectS3Form(mobileEditor, true);
        await capture(mobile.page, 'storage-editor-mobile');
        await mobileEditor.getByRole('button', { name: 'Batal', exact: true }).click();
        await mobileEditor.waitFor({ state: 'hidden' });
        await mobile.view.getByRole('button', { name: 'S3', exact: true }).click();
        assert.equal(await mobile.view.getByRole('article').count(), 3);
        await mobile.view.getByRole('tab', { name: 'Konfigurasi aktif' }).click();
        await capture(mobile.page, 'storage-active-mobile');
        await testDesktop(desktop);
        await testStorageActions(desktop);
        await testEditLinks(browser);
        const navigations = previews.flatMap(preview => preview.navigations);
        const pageErrors = previews.flatMap(preview => preview.pageErrors);
        assert.deepEqual(navigations, []);
        assert.deepEqual(pageErrors, []);
        const result = {
            url, engine: 'Chrome ' + browser.version(), screens, mobileForm, navigations, pageErrors,
            verified: [
                'Actual route, Phoenix Aurora layout, breadcrumbs and Vue rendering',
                'Aligned location, test status and action rows at all measured widths',
                'Local and S3 filters, combined search, empty state',
                'Native detail, add, edit and confirmation modals, Escape and focus restoration',
                'CMS inset form panels, grouped S3 fields, and scrollable single-column mobile form',
                'Real AJAX Test Connection for Local Laravel with progress and shared Phoenix Notice',
                'Keyboard tabs, active and previous storage, failed profile blocks activation, canceled confirmation',
                'Actual create, update, remove, server validation and confirmation in the isolated sandbox',
                'S3 emulator failure and success, pending active revision, activation, and S3 to Local switch',
                'Legacy edit links open the matching modal; missing profiles still return 404',
            ],
        };
        fs.writeFileSync(path.join(__dirname, 'qc', 'browser-regression.json'), JSON.stringify(result, null, 2));
        console.log(JSON.stringify(result, null, 2));
    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
