const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const root = 'http://127.0.0.1:18735/awesome_admin/storage';
const image = file => path.join(__dirname, 'images', file + '.png');

async function open(browser, design, mobile = false) {
    const page = await browser.newPage({
        viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 810 },
        deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce',
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
        localStorage.setItem('theme', 'light');
        localStorage.setItem('theme-color', '#1DA1F2');
    });
    await page.route('**/*', route => {
        if (new URL(route.request().url()).origin === new URL(root).origin) return route.continue();
        return route.abort();
    });
    const response = await page.goto(root + '?layout=' + design, { waitUntil: 'load' });
    assert.equal(response.status(), 200, design);
    const view = page.locator('#ph-app-storage-settings');
    await view.waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].filter(img => img.offsetParent).every(img => img.naturalWidth > 0));
    const breadcrumbs = view.locator('.breadcrumb');
    await breadcrumbs.getByRole('link', { name: 'Awesome Admin' }).waitFor();
    assert.match(await breadcrumbs.innerText(), /Awesome Admin[\s\S]*Storage Settings/);
    await page.evaluate(() => {
        const list = document.querySelector('#sidebar-scroll-content .list-group');
        if (!list) return;
        const section = document.createElement('div');
        section.className = 'ph-list-group-wrapper';
        const label = document.createElement('div');
        label.textContent = 'ALL MENUS';
        label.style.cssText = 'margin: 1.25rem 0 0.45rem; padding-inline-start: 0.75rem; font-size: .8em; color: var(--ph-text-muted); letter-spacing: .065em; font-weight: 650;';
        section.append(label);
        for (const [text, icon] of [['Manage Articles', 'fa-newspaper'], ['Manage Event', 'fa-calendar-alt'], ['Manage Cover Image', 'fa-images'], ['Workflow Editor', 'fa-project-diagram']]) {
            const link = document.createElement('a');
            link.className = 'list-group-item list-group-item-action';
            const glyph = document.createElement('div');
            glyph.className = 'ph-nav-icon';
            const symbol = document.createElement('i');
            symbol.className = 'fal fa-fw ' + icon;
            glyph.append(symbol);
            const name = document.createElement('span');
            name.className = 'ph-nav-text';
            name.textContent = text;
            link.append(glyph, name);
            section.append(link);
        }
        list.append(section);
    });
    return { page, view, errors };
}

async function dimensions(view) {
    return view.evaluate(section => {
        const controls = [...section.querySelectorAll('.btn,.form-control')].filter(control => control.offsetParent);
        const font = element => parseFloat(getComputedStyle(element).fontSize);
        return {
            contentFont: font(section),
            fonts: [...new Set(controls.map(font))],
            height: Math.min(...controls.map(control => control.getBoundingClientRect().height)),
            viewOverflow: section.scrollWidth > section.clientWidth + 1,
            pageOverflow: document.documentElement.scrollWidth > innerWidth + 1,
        };
    });
}

(async () => {
    const browser = await chromium.launch({ headless: true, executablePath: process.argv[3] });
    try {
        const evidence = [];
        for (const design of ['current', 'operations', 'cards', 'tabs']) {
            const { page, view, errors } = await open(browser, design);
            const metrics = await dimensions(view);
            assert.deepEqual(metrics.fonts, [metrics.contentFont], design);
            assert.equal(metrics.viewOverflow || metrics.pageOverflow, false, design);
            await page.screenshot({ path: image(design + '-desktop'), animations: 'disabled' });
            if (design === 'tabs') {
                await view.getByRole('tab', { name: 'Profil tersimpan' }).click();
                await view.getByRole('columnheader', { name: 'Tes koneksi' }).waitFor();
                await page.screenshot({ path: image('tabs-profiles-desktop'), animations: 'disabled' });
            }
            assert.deepEqual(errors, []);
            await page.close();
            if (design === 'current') {
                evidence.push({ design, desktop: metrics, errors });
                continue;
            }
            const mobile = await open(browser, design, true);
            const mobileMetrics = await dimensions(mobile.view);
            assert.deepEqual(mobileMetrics.fonts, [mobileMetrics.contentFont], design);
            assert.ok(mobileMetrics.height >= 44, JSON.stringify(mobileMetrics));
            assert.equal(mobileMetrics.viewOverflow || mobileMetrics.pageOverflow, false, design);
            await mobile.page.screenshot({ path: image(design + '-mobile'), animations: 'disabled', fullPage: true });
            assert.deepEqual(mobile.errors, []);
            await mobile.page.close();
            evidence.push({ design, desktop: metrics, mobile: mobileMetrics, breadcrumbs: true });
        }

        for (const result of evidence.filter(row => row.design !== 'current')) {
            const { design } = result;
            const { page, view, errors } = await open(browser, design);
            if (design === 'tabs') {
                const activeTab = view.getByRole('tab', { name: 'Konfigurasi aktif' });
                await activeTab.focus();
                await page.keyboard.press('ArrowRight');
                assert.equal(await view.getByRole('tab', { name: 'Profil tersimpan' }).getAttribute('aria-selected'), 'true');
                assert.equal(await view.getByRole('columnheader').count(), 4);
            }
            await view.getByRole('searchbox').fill('no-profile-matches');
            await view.getByText('Profil tidak ditemukan.').waitFor();
            await view.getByRole('searchbox').fill('');
            const add = view.getByRole('button', { name: 'Tambah profil', exact: true });
            await add.click();
            const editor = page.getByRole('dialog', { name: 'Tambah profil storage', exact: true });
            await editor.waitFor();
            assert.equal(await editor.locator('.ph-modal-dialog .modal-content .modal-header h5.modal-title').count(), 1);
            assert.equal(await editor.locator('.modal-footer .btn-secondary').count(), 1);
            await page.waitForFunction(() => document.activeElement?.id === 'storage-name');
            await editor.getByLabel('Tipe storage').selectOption('s3');
            await editor.getByLabel('Nama profil').fill('S3 Dokumen');
            await editor.getByLabel('Bucket', { exact: true }).fill('phoenix-dokumen');
            if (design === 'operations') {
                await page.screenshot({ path: image('s3-editor-redesign'), animations: 'disabled' });
            }
            await page.keyboard.press('Escape');
            await editor.waitFor({ state: 'hidden' });
            await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Tambah profil');
            const options = view.getByRole('button', { name: 'Opsi Local Laravel', exact: true });
            await options.click();
            await view.getByRole('button', { name: 'Aktifkan profil', exact: true }).click();
            const confirm = page.getByRole('dialog', { name: 'Aktifkan profil storage' });
            await confirm.getByText(/akan dipakai untuk upload baru/).waitFor();
            await confirm.getByRole('button', { name: 'Batal' }).click();
            await confirm.waitFor({ state: 'hidden' });
            await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Opsi Local Laravel');

            const test = view.getByRole('button', { name: 'Test Connection Local Laravel', exact: true });
            const mainNavigations = [];
            page.on('framenavigated', frame => { if (frame === page.mainFrame()) mainNavigations.push(frame.url()); });
            await page.route('**/storage/local/test', async route => {
                await new Promise(resolve => setTimeout(resolve, 400));
                await route.continue();
            });
            await test.click();
            await test.locator('.spinner-border').waitFor();
            const notice = page.locator('.ph-notice .ph-notice-toast.show');
            await notice.getByText('Koneksi berhasil.', { exact: true }).waitFor();
            assert.match(await notice.innerText(), /Tulis lulus · Baca lulus · Hapus lulus/);
            await page.waitForFunction(() => {
                const toast = document.querySelector('.ph-notice .ph-notice-toast.show');
                return toast && Number(getComputedStyle(toast).opacity) >= 0.99;
            });
            if (design === 'cards') {
                await page.screenshot({ path: image('shared-notice-redesign'), animations: 'disabled' });
            }
            assert.deepEqual(mainNavigations, []);
            assert.deepEqual(errors, []);
            await page.close();

            Object.assign(result, {
                focusRestored: true, notice: 'Phoenix shared toast', mainNavigations, errors,
            });
        }
        console.log(JSON.stringify(evidence, null, 2));
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
