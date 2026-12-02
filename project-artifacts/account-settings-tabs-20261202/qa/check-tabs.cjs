const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, firefox } = require(process.argv[2]);

const origin = 'https://laravel-13-phoenix.aruna';
const fixture = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).a;
const engine = process.argv[4];
const expectedMarker = 'account-document-stays-open';
const errors = [];

async function newPage(browser, options = {}) {
    const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1920, height: 980 }, ...options });
    await context.route('**/*', route => {
        const url = route.request().url();
        if (new URL(url).hostname === 'placehold.co') {
            return route.fulfill({
                contentType: 'image/svg+xml',
                body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#6C5CE7"/><text x="20" y="26" fill="#fff" text-anchor="middle" font-family="sans-serif" font-size="17">D</text></svg>',
            });
        }
        return url.startsWith(origin + '/') || url.startsWith('data:') ? route.continue() : route.abort();
    });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    assert.equal((await page.goto(origin + '/auth/login')).status(), 200);
    const csrf = await page.locator('meta[name=csrf-token]').getAttribute('content');
    const response = await page.request.post(origin + '/auth/login', {
        form: { email: fixture.email, password: fixture.password, _token: csrf },
        headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    });
    assert.equal((await response.json()).success, true);
    return page;
}

const accountNav = page => page.locator('.account-settings-nav');
const tab = (page, name) => accountNav(page).locator('a').filter({ hasText: new RegExp('^\\s*' + name + '\\s*$') });
const deviceRows = page => page.locator('.account-device-row');
const isDeviceRequest = response => new URL(response.url()).pathname === '/account/devices'
    && response.request().resourceType() === 'fetch';

async function run() {
    const browser = await { chromium, firefox }[engine].launch(engine === 'chromium'
        ? { executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' } : {});
    try {
        const page = await newPage(browser);
        assert.equal((await page.goto(origin + '/account')).status(), 200);
        const nameInput = page.locator('input[name="fullname"]');
        await nameInput.waitFor();
        const sizes = async () => accountNav(page).getByRole('link').evaluateAll(links => links.map(link => ({
            height: link.getBoundingClientRect().height,
            fontSize: parseFloat(getComputedStyle(link).fontSize),
        })));
        const desktopSizes = await sizes();
        console.log('Desktop nav sizes:', JSON.stringify(desktopSizes));
        await nameInput.fill('Device QA tab draft');
        const navigations = [];
        page.on('request', request => {
            if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
                navigations.push(new URL(request.url()).pathname);
            }
        });
        await page.evaluate(marker => { window.accountTabsProbe = marker; }, expectedMarker);
        await tab(page, 'Password').click();
        await page.locator('#account-password-title').waitFor();
        assert.equal(await page.evaluate(() => window.accountTabsProbe), expectedMarker, 'Password changed the document');
        assert.equal(page.url(), origin + '/account?tab=password');
        assert.equal(await tab(page, 'Password').getAttribute('aria-current'), 'page');
        assert.equal(await page.locator('#account-logout-all').isChecked(), false);

        const firstFetch = page.waitForResponse(isDeviceRequest);
        await tab(page, 'Signed-in Devices').press('Enter');
        assert.equal((await firstFetch).status(), 200);
        await page.locator('#account-devices-title').waitFor();
        assert.equal(await deviceRows(page).count(), 1);
        assert.match(await deviceRows(page).first().textContent(), /Location unavailable/);
        assert.equal(page.url(), origin + '/account/devices');

        const other = await newPage(browser);
        await tab(page, 'General').click();
        await nameInput.waitFor();
        assert.equal(await nameInput.inputValue(), 'Device QA tab draft');
        await page.evaluate(() => history.back());
        await page.waitForURL(origin + '/account/devices');
        await page.waitForFunction(() => document.querySelectorAll('.account-device-row').length === 2);
        assert.equal(await tab(page, 'Signed-in Devices').getAttribute('aria-current'), 'page');
        await page.evaluate(() => history.forward());
        await page.waitForURL(origin + '/account');
        await nameInput.waitFor();
        await page.locator('#ph-app-account select[name="gender"]').selectOption('1');
        const update = page.waitForResponse(response => new URL(response.url()).pathname === '/account/update'
            && response.request().method() === 'POST');
        await page.locator('#ph-app-account .btn-submit-data').click();
        const updated = await update;
        const saved = await updated.json();
        assert.equal(updated.status(), 200, saved.message);
        assert.equal(saved.status, 'success');

        let failNext = true;
        await page.route('**/account/devices', route => {
            if (failNext && route.request().resourceType() === 'fetch') {
                failNext = false;
                return route.fulfill({ status: 503, body: 'Temporary fixture error' });
            }
            return route.fallback();
        });
        await tab(page, 'Signed-in Devices').click();
        await page.getByText('Could not load signed-in devices.', { exact: true }).waitFor();
        const retry = page.waitForResponse(response => isDeviceRequest(response) && response.status() === 200);
        await page.getByRole('button', { name: 'Retry', exact: true }).click();
        await retry;
        await page.getByRole('button', { name: 'Retry', exact: true }).waitFor({ state: 'hidden' });

        const remoteRow = deviceRows(page).filter({ hasNotText: 'This device' });
        await remoteRow.getByRole('button', { name: /Sign out/ }).click();
        const modal = page.locator('#account-device-confirm');
        await page.waitForFunction(() => document.activeElement.matches('#account-device-confirm button[data-bs-dismiss]'));
        await page.keyboard.press('Escape');
        await modal.waitFor({ state: 'hidden' });
        assert.equal(await page.evaluate(() => window.accountTabsProbe), expectedMarker);
        assert.deepEqual(navigations, [], 'Tab switching made a main-document request');
        assert.ok(desktopSizes.every(item => item.height >= 44 && item.height <= 50));
        assert.equal(new Set(desktopSizes.map(item => item.fontSize)).size, 1);
        await page.screenshot({ path: path.join(__dirname, engine + '-tabs-desktop.png'), animations: 'disabled' });

        await remoteRow.getByRole('button', { name: /Sign out/ }).click();
        await modal.getByRole('button', { name: 'Sign out', exact: true }).click();
        await page.getByText('The device was signed out.', { exact: true }).waitFor();
        assert.equal(await deviceRows(page).count(), 1);
        assert.equal(await nameInput.inputValue(), 'Device QA tab draft');
        const remoteProbe = await other.request.get(origin + '/account/devices', {
            headers: { Accept: 'application/json' }, maxRedirects: 0,
        });
        assert.equal(remoteProbe.status(), 401);

        await page.setViewportSize({ width: 320, height: 850 });
        await page.evaluate(() => localStorage.setItem('theme', 'dark'));
        assert.equal((await page.reload()).status(), 200);
        const mobileSizes = await sizes();
        assert.ok(mobileSizes.every(item => item.height >= 44 && item.height <= 52));
        assert.equal(await accountNav(page).evaluate(menu => menu.scrollWidth <= menu.clientWidth + 1), true);
        await page.screenshot({ path: path.join(__dirname, engine + '-tabs-mobile.png'), animations: 'disabled' });

        const plain = await newPage(browser, { javaScriptEnabled: false });
        assert.equal((await plain.goto(origin + '/account/devices')).status(), 200);
        await plain.locator('#account-devices-title').waitFor();
        await tab(plain, 'Password').click();
        await plain.locator('#account-password-title').waitFor();
        assert.equal(plain.url(), origin + '/account?tab=password');
        assert.deepEqual(errors, []);

        fs.writeFileSync(path.join(__dirname, 'hasil-' + engine + '.json'), JSON.stringify({
            engine, desktopSizes, mobileSizes, tabDocumentRequests: 0, errors,
            checks: ['keyboard navigation and history', 'preserved form draft and successful General save', 'fresh device list and inline retry',
                'logout confirmation and remote session revocation', '320px dark layout', 'direct URLs without JavaScript'],
        }, null, 2));
        console.log('Account tabs, compact sizing, in-document retry, and remote sign-out checks passed.');
    } finally {
        await browser.close();
    }
}

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
