const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const origin = 'http://127.0.0.1:18741';
const url = origin + '/awesome_admin/storage';
const confirmationTitle = 'Aktifkan profil storage';

async function load(browser, width, height, mobile = false) {
    const page = await browser.newPage({
        viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
        reducedMotion: 'reduce', timezoneId: 'Asia/Jakarta', locale: 'id-ID',
    });
    const pageErrors = [];
    const navigations = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.addInitScript(() => {
        localStorage.setItem('theme', 'light');
        localStorage.setItem('theme-color', '#1DA1F2');
    });
    await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    assert.equal((await page.goto(url)).status(), 200);
    const view = page.locator('#ph-app-storage-settings');
    const cards = view.getByRole('article');
    await cards.first().waitFor();
    assert.equal(await cards.getByRole('switch').count(), 6, 'Every storage card must have an activation switch');
    assert.match(await view.locator('.breadcrumb').innerText(), /Awesome Admin[\s\S]*Storage Settings/);
    await page.evaluate(() => document.fonts.ready);
    page.on('framenavigated', frame => {
        if (frame === page.mainFrame()) navigations.push(frame.url());
    });
    return { page, view, cards, navigations, pageErrors };
}

const toggle = (view, name) => view.getByRole('switch', { name: 'Aktifkan profil ' + name, exact: true });
const notice = page => page.locator('.ph-notice-toast.show');
const screenshot = (page, name) => page.screenshot({
    path: path.join(__dirname, 'images', name + '.png'), animations: 'disabled',
});

async function metrics({ view }, mobile = false) {
    const layout = await view.evaluate(root => {
        const grid = root.querySelector('.storage-grid');
        const cards = [...grid.querySelectorAll('.storage-profile')];
        const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
        const rect = (card, selector) => card.querySelector(selector).getBoundingClientRect();
        const columnGap = parseFloat(getComputedStyle(grid).columnGap);
        const statusClearance = cards.map(card => rect(card, '.storage-profile-actions').top - rect(card, '.storage-test').bottom);
        const headerClearance = cards.map(card => rect(card, '.storage-location-block').top - rect(card, '.storage-profile-heading').bottom);
        const toggleTargets = cards.map(card => rect(card, '.storage-profile-switch'));
        const headSpacing = cards.map(card => rect(card, '.storage-profile-switch').left - rect(card, '.storage-profile-title').right);
        const rowAlign = cards.every((card, index) => {
            const first = cards[Math.floor(index / columns) * columns];
            return ['.storage-location-block', '.storage-test', '.storage-profile-actions'].every(selector =>
                Math.abs(rect(card, selector).top - rect(first, selector).top) <= 1
            );
        });
        return {
            viewport: innerWidth, columns, columnGap, rowAlign,
            minStatusClearance: Math.floor(Math.min(...statusClearance)),
            minHeaderClearance: Math.floor(Math.min(...headerClearance)),
            minHeadSpacing: Math.floor(Math.min(...headSpacing)),
            minToggleTarget: Math.floor(Math.min(...toggleTargets.map(target => Math.min(target.width, target.height)))),
            horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
        };
    });
    assert.equal(layout.horizontalOverflow, false, JSON.stringify(layout));
    assert.equal(layout.rowAlign, true, JSON.stringify(layout));
    assert.ok(layout.columnGap >= (mobile ? 18 : 20), JSON.stringify(layout));
    assert.ok(layout.minHeadSpacing >= 10 && layout.minStatusClearance >= 14 && layout.minHeaderClearance >= 15, JSON.stringify(layout));
    if (mobile) assert.ok(layout.minToggleTarget >= 44, JSON.stringify(layout));
    return layout;
}

async function respond(page, button, method, suffix, status = 200) {
    const request = page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/storage' + suffix) &&
        response.request().method() === method);
    await button.click();
    const response = await request;
    assert.equal(response.status(), status);
    return response.json();
}

async function verifyActivation(current, stale) {
    const { page, view } = current;
    const media = toggle(view, 'S3 Media');
    const local = toggle(view, 'Local Laravel');
    const untested = toggle(view, 'Local QA');
    const failed = toggle(view, 'S3 Staging');
    const confirmation = page.getByRole('dialog', { name: confirmationTitle });
    const confirm = confirmation.getByRole('button', { name: 'Aktifkan profil', exact: true });
    const requests = [];
    page.on('request', request => {
        if (request.method() === 'POST' && new URL(request.url()).pathname.endsWith('/activate')) requests.push(request.postDataJSON());
    });

    assert.equal(await media.isChecked(), true);
    assert.equal(await media.isDisabled(), true);
    assert.equal(await local.isChecked(), false);
    assert.equal(await local.isEnabled(), true);
    for (const control of [media, untested, failed]) {
        assert.equal(await control.isDisabled(), true);
        await control.press('Space');
    }
    assert.equal(await confirmation.isVisible(), false);
    assert.equal(requests.length, 0);
    assert.equal(await media.isChecked(), true);

    await local.press('Space');
    await confirmation.waitFor();
    assert.equal(await local.isChecked(), false);
    assert.equal(await media.isChecked(), true);
    await screenshot(page, 'card-confirmation');
    await confirmation.getByRole('button', { name: 'Batal', exact: true }).click();
    await confirmation.waitFor({ state: 'hidden' });
    assert.equal(await local.evaluate(element => element === document.activeElement), true);
    assert.equal(requests.length, 0);

    let release;
    const holdRequest = new Promise(resolve => { release = resolve; });
    await page.route('**/storage/local/activate', async route => {
        await holdRequest;
        await route.continue();
    }, { times: 1 });
    await local.click();
    await confirmation.waitFor();
    const resultPromise = respond(page, confirm, 'POST', '/local/activate');
    try {
        await confirm.locator('.spinner-border').waitFor();
        assert.equal(await local.isChecked(), false);
        assert.equal(await media.isChecked(), true);
        assert.equal(await local.isDisabled(), true);
    } finally {
        release();
    }
    const switched = await resultPromise;
    assert.deepEqual(requests, [{ revision: 'local', expected_active: 'cms-media' }]);
    assert.equal(switched.data.active.id, 'local');
    assert.equal(switched.data.previous.id, 'cms-media');
    await confirmation.waitFor({ state: 'hidden' });
    assert.equal(await local.isChecked(), true);
    assert.equal(await media.isChecked(), false);
    assert.equal(await view.getByRole('switch', { checked: true }).count(), 1);
    await view.getByRole('article', { name: 'S3 Media' }).getByText('Sebelumnya', { exact: true }).waitFor();
    await notice(page).getByText('Profil aktif diperbarui.', { exact: true }).waitFor();
    await screenshot(page, 'card-activation-success');

    const staleConfirmation = stale.page.getByRole('dialog', { name: confirmationTitle });
    await toggle(stale.view, 'Local Laravel').click();
    await respond(stale.page, staleConfirmation.getByRole('button', { name: 'Aktifkan profil', exact: true }), 'POST', '/local/activate', 422);
    assert.equal(await toggle(stale.view, 'Local Laravel').isChecked(), false);
    await stale.page.locator('.ph-notice-toast.ph-callout-danger.show').waitFor();
    await staleConfirmation.getByRole('button', { name: 'Batal', exact: true }).click();

    await view.getByRole('tab', { name: 'Konfigurasi aktif' }).click();
    const summary = view.getByRole('tabpanel', { name: 'Konfigurasi aktif' });
    assert.match(await summary.locator('.storage-configuration').innerText(), /Storage aktif[\s\S]*Local Laravel[\s\S]*Storage sebelumnya[\s\S]*S3 Media/);
    await view.getByRole('tab', { name: 'Profil storage' }).click();
    await view.getByRole('button', { name: 'Lihat profil Local Laravel', exact: true }).click();
    await page.getByRole('dialog', { name: 'Detail profil storage' }).getByRole('button', { name: 'Edit profil', exact: true }).click();
    const editor = page.getByRole('dialog', { name: 'Edit profil storage' });
    const draftName = 'Local Laravel Revisi QA';
    await editor.getByLabel('Nama profil').fill(draftName);
    const saved = await respond(page, editor.getByRole('button', { name: 'Simpan profil' }), 'POST', '/local');
    assert.equal(saved.data.active.name, 'Local Laravel');
    await editor.waitFor({ state: 'hidden' });
    const revision = toggle(view, draftName);
    assert.equal(await revision.isChecked(), false);
    assert.equal(await revision.isDisabled(), true);
    await view.getByRole('article', { name: draftName }).getByText('Perubahan belum diterapkan', { exact: true }).waitFor();
    const tested = await respond(page, view.getByRole('button', { name: 'Test Connection ' + draftName }), 'POST', '/local/test');
    assert.equal(tested.data.profiles.find(profile => profile.id === 'local').test.passed, true);
    assert.equal(await revision.isEnabled(), true);
    await revision.click();
    const applied = await respond(page, confirm, 'POST', '/local/activate');
    await confirmation.waitFor({ state: 'hidden' });
    assert.equal(await revision.isChecked(), true);
    assert.equal(applied.data.active.name, draftName);
    assert.equal(applied.data.previous.id, 'cms-media');
}

(async () => {
    const browser = await chromium.launch({ executablePath: process.argv[3], headless: true });
    try {
        const desktop = await load(browser, 1440, 830);
        const tablet = await load(browser, 1024, 768);
        const mobile = await load(browser, 390, 844, true);
        const narrow = await load(browser, 320, 740, true);
        const stale = await load(browser, 1440, 830);
        const layouts = await Promise.all([metrics(desktop), metrics(tablet), metrics(mobile, true), metrics(narrow, true)]);
        assert.deepEqual(layouts.map(layout => layout.columns), [3, 2, 1, 1]);
        await screenshot(desktop.page, 'storage-cards-desktop');
        await screenshot(mobile.page, 'storage-cards-mobile');
        const mobileLocal = mobile.view.getByRole('article', { name: 'Local Laravel', exact: true });
        await mobileLocal.locator('.storage-profile-switch').tap({ position: { x: 1, y: 22 } });
        const mobileConfirmation = mobile.page.getByRole('dialog', { name: confirmationTitle });
        await mobileConfirmation.getByRole('button', { name: 'Batal', exact: true }).click();
        await mobileConfirmation.waitFor({ state: 'hidden' });
        assert.equal(await toggle(mobile.view, 'Local Laravel').isChecked(), false);
        await verifyActivation(desktop, stale);
        const sessions = [desktop, tablet, mobile, narrow, stale];
        const navigations = sessions.flatMap(session => session.navigations);
        const pageErrors = sessions.flatMap(session => session.pageErrors);
        assert.deepEqual(navigations, []);
        assert.deepEqual(pageErrors, []);
        const result = {
            engine: 'Chrome ' + browser.version(), layouts, navigations, pageErrors,
            verified: [
                'Single active revision, controls on cards, disabled active/untested/failed',
                'Keyboard activation and CMS confirmation; cancel restores focus and sends no request',
                'Mobile tap on the 44 px switch label opens the CMS confirmation',
                'Switch state changes only on success, with value and previous profile in real Laravel response',
                'Concurrent stale session gets 422 and leaves the switch off',
                'Test Connection enables pending revision; activation on same location preserves fallback',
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

