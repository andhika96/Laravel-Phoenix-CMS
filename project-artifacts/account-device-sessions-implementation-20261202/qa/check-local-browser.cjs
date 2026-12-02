const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium, firefox, webkit } = require(process.argv[2]);

const engine = process.argv[3] || 'chromium';
const origin = 'https://laravel-13-phoenix.aruna';
const accounts = JSON.parse(fs.readFileSync(path.join(__dirname, '.device-fixtures-' + engine + '.json'), 'utf8'));
const checks = [];
const errors = [];
const pages = [];
const userAgents = {
    phone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_3 like Mac OS X) AppleWebKit/605.1.15 Version/18.3 Mobile/15E148 Safari/604.1',
    tablet: 'Mozilla/5.0 (iPad; CPU OS 18_3 like Mac OS X) AppleWebKit/605.1.15 Version/18.3 Mobile/15E148 Safari/604.1',
    app: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36',
};

const exact = (text) => ({ name: text, exact: true });
const deviceRows = (page) => page.locator('.account-device-row');
const reauth = (page) => page.locator('#account-relogin-dialog');
const confirmation = (page) => page.locator('#account-device-confirm');
const mark = (text) => { checks.push(text); process.stdout.write(text + '\n'); };

async function newPage(browser, options = {}) {
    const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 940 }, ...options });
    await context.route('**/*', (route) => {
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
    page.on('pageerror', (error) => errors.push(error.message));
    pages.push(page);
    return page;
}

async function navigate(page, uri) {
    const response = await page.goto(origin + uri, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200, new URL(response.url()).pathname);
}

async function webLogin(page, account, password = account.password, succeeds = true) {
    await navigate(page, '/auth/login');
    const token = await page.locator('meta[name=csrf-token]').getAttribute('content');
    const response = await page.request.post(origin + '/auth/login', {
        form: { email: account.email, password, _token: token },
        headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        maxRedirects: 0,
    });
    const status = await response.json();
    assert.equal(status.success === true, succeeds, "Unexpected web login outcome, HTTP " + response.status());
}

async function apiLogin(api, account, password = account.password) {
    const response = await api.post(origin + '/api/v1/auth/login', {
        data: { email: account.email, password },
        headers: { Accept: 'application/json', 'User-Agent': userAgents.app },
    });
    assert.equal(response.status(), 200, 'API login failed');
    const json = await response.json();
    const token = json.token ?? json.data?.token;
    assert.equal(typeof token, 'string', 'Missing Passport token');
    return token;
}

async function probeApi(api, token, expected) {
    const response = await api.get(origin + '/api/v1/account', {
        headers: { Accept: 'application/json', Authorization: 'Bearer ' + token },
        maxRedirects: 0,
    });
    assert.equal(response.status(), expected, 'Unexpected Passport access status');
}

async function probeWeb(page, expected) {
    const response = await page.request.get(origin + '/account/devices', {
        headers: { Accept: 'application/json' },
        maxRedirects: 0,
    });
    assert.equal(response.status(), expected, 'Unexpected browser session status');
}

async function passwordForm(page, current, replacement, signOut) {
    await page.getByLabel('Current password', { exact: true }).fill(current);
    await page.getByLabel('New password', { exact: true }).fill(replacement);
    await page.getByLabel('Confirm new password', { exact: true }).fill(replacement);
    await page.locator('#account-logout-all').setChecked(signOut);
    await page.getByRole('button', exact('Save password')).click();
}

async function quitRow(page, row) {
    await row.getByRole('button').click();
    await confirmation(page).getByRole('button', exact('Sign out')).click();
    await page.getByRole('status').filter({ hasText: 'The device was signed out.' }).waitFor();
}

async function saveImage(page, filename) {
    await page.screenshot({ path: path.join(__dirname, engine + '-' + filename + '.png'), animations: 'disabled' });
}

async function run() {
    const browser = await { chromium, firefox, webkit }[engine].launch(engine === 'chromium'
        ? { executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' } : {});
    const apiContext = await browser.newContext({ ignoreHTTPSErrors: true });
    const api = apiContext.request;
    const { a, b } = accounts;
    try {
        const main = await newPage(browser);
        const phone = await newPage(browser, { userAgent: userAgents.phone, viewport: { width: 320, height: 800 }, isMobile: engine !== 'firefox', hasTouch: true });
        const tablet = await newPage(browser, { userAgent: userAgents.tablet, viewport: { width: 820, height: 1180 }, hasTouch: true });
        const other = await newPage(browser);
        await webLogin(main, a);
        await webLogin(phone, a);
        await webLogin(tablet, a);
        await webLogin(other, b);
        let token = await apiLogin(api, a);
        const otherToken = await apiLogin(api, b);
        await probeApi(api, token, 200);

        await navigate(main, '/account');
        const nav = main.getByRole('navigation', exact('Account Settings'));
        assert.deepEqual(await nav.getByRole('link').allTextContents().then(items => items.map(item => item.trim())),
            ['General', 'Password', 'Signed-in Devices']);
        await main.locator('input[name=fullname]').waitFor();
        const listResponse = main.waitForResponse(response => response.request().isNavigationRequest() && new URL(response.url()).pathname === '/account/devices');
        await nav.getByRole('link', exact('Signed-in Devices')).click();
        assert.equal((await listResponse).status(), 200);
        await main.locator('#account-devices-title').waitFor();
        assert.equal(await deviceRows(main).count(), 4);
        assert.equal(await main.getByText('This device', { exact: true }).count(), 1);
        assert.equal(await deviceRows(main).filter({ hasText: 'iPhone' }).count(), 1);
        assert.equal(await deviceRows(main).filter({ hasText: 'iPad' }).count(), 1);
        assert.equal(await main.locator('[data-device-channel="api"]').count(), 1);
        await saveImage(main, 'device-list');
        await navigate(phone, '/account/devices');
        assert.equal(await phone.locator('.account-devices').evaluate(el => el.scrollWidth <= el.clientWidth + 1), true);
        assert.equal(await deviceRows(phone).first().getByRole('button').evaluate(el => el.getBoundingClientRect().height >= 44), true);
        await saveImage(phone, 'device-list-phone');
        mark('Navigation, device labels, current device, and the 320px layout');

        const phoneRow = deviceRows(main).filter({ hasText: 'iPhone' });
        await phoneRow.getByRole('button').click();
        await main.waitForFunction(() => document.activeElement.matches('#account-device-confirm button[data-bs-dismiss]'));
        assert.equal(await confirmation(main).evaluate(el => el.parentElement === document.body), true);
        await saveImage(main, 'sign-out-confirmation');
        await main.keyboard.press('Escape');
        await confirmation(main).waitFor({ state: 'hidden' });
        assert.equal(await deviceRows(main).count(), 4);
        await quitRow(main, phoneRow);
        assert.equal(await deviceRows(main).count(), 3);
        await probeWeb(phone, 401);
        await probeWeb(tablet, 200);
        await probeWeb(other, 200);
        await quitRow(main, main.locator('[data-device-channel="api"]'));
        await probeApi(api, token, 401);
        await probeApi(api, otherToken, 200);
        token = await apiLogin(api, a);
        await navigate(main, '/account/devices');
        mark('Cancel and individual browser/app sign-out preserve other sessions');

        await main.getByRole('button', exact('Sign out of all devices')).click();
        await confirmation(main).getByRole('button', exact('Sign out of all devices')).click();
        await reauth(main).getByRole('heading', exact('Signed out of all devices')).waitFor();
        await probeWeb(main, 401);
        await probeWeb(tablet, 401);
        await probeApi(api, token, 401);
        await probeWeb(other, 200);
        await probeApi(api, otherToken, 200);
        await reauth(main).getByRole('link', exact('Sign in again')).click();
        mark('Sign-out-all ends current plus remote web and Passport sessions, scoped to the account');

        await webLogin(main, a);
        await webLogin(tablet, a);
        token = await apiLogin(api, a);
        await navigate(main, '/account?tab=password');
        assert.equal(await main.locator('#account-logout-all').isChecked(), false);
        await passwordForm(main, 'incorrect-current-password', a.password + '1', true);
        await main.getByText('The current password is incorrect.', { exact: true }).waitFor();
        await probeWeb(tablet, 200);
        await probeApi(api, token, 200);
        const secondPassword = a.password + '1';
        await passwordForm(main, a.password, secondPassword, false);
        await main.getByText('Your password has been changed.', { exact: true }).waitFor();
        await probeWeb(main, 200);
        await probeWeb(tablet, 200);
        await probeApi(api, token, 200);
        await saveImage(main, 'password-form');
        mark('Password validation preserves sessions and an unchecked save keeps web and API signed in');

        await main.evaluate(() => {
            localStorage.setItem('theme', 'dark');
            localStorage.setItem('theme-color', '#6C5CE7');
        });
        await navigate(main, '/account?tab=password');
        const thirdPassword = a.password + '2';
        await passwordForm(main, secondPassword, thirdPassword, true);
        await main.locator('#account-relogin-pending').waitFor();
        assert.equal(await reauth(main).isVisible(), false);
        await probeWeb(tablet, 401);
        await probeApi(api, token, 401);
        await reauth(main).getByRole('heading', exact('Password changed successfully')).waitFor();
        await main.waitForFunction(() => document.activeElement.hasAttribute('data-sign-in-again'));
        const detail = await main.evaluate(() => {
            const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
            const button = getComputedStyle(document.querySelector('[data-sign-in-again]'));
            const luminance = (color) => {
                canvas.clearRect(0, 0, 1, 1);
                canvas.fillStyle = color;
                canvas.fillRect(0, 0, 1, 1);
                return Array.from(canvas.getImageData(0, 0, 1, 1).data).slice(0, 3)
                    .map(v => v / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
                    .reduce((total, v, i) => total + v * [0.2126, 0.7152, 0.0722][i], 0);
            };
            const [low, high] = [luminance(button.backgroundColor), luminance(button.color)].sort((a, b) => a - b);
            return {
                millis: performance.now(),
                theme: document.documentElement.dataset.bsTheme,
                accent: document.documentElement.style.getPropertyValue('--ph-theme-primary'),
                surface: getComputedStyle(document.querySelector('#account-relogin-dialog .modal-content')).backgroundColor,
                inViewport: document.querySelector('#account-relogin-dialog .modal-content').getBoundingClientRect().width <= innerWidth,
                buttonFill: button.backgroundColor,
                buttonContrast: (high + 0.05) / (low + 0.05),
            };
        });
        assert.ok(detail.millis >= 3000, 'Modal shown before 3-second transition');
        assert.equal(detail.theme, 'dark');
        assert.equal(detail.accent, '#6C5CE7');
        assert.equal(detail.inViewport, true);
        assert.notEqual(detail.buttonFill, 'rgba(0, 0, 0, 0)', 'Focused CTA has a visible theme fill');
        assert.ok(detail.buttonContrast >= 4.5, 'CTA text meets WCAG AA contrast');
        await saveImage(main, 'password-relogin-dark');
        await reauth(main).getByRole('link', exact('Sign in again')).click();
        await main.waitForURL(origin + '/auth/login');
        await webLogin(main, a, secondPassword, false);
        await webLogin(main, a, thirdPassword);
        mark('Three-second themed re-login modal, focus, and old/new password verification');

        const noJs = await newPage(browser, { javaScriptEnabled: false });
        await webLogin(noJs, a, thirdPassword);
        await navigate(noJs, '/account?tab=password');
        await passwordForm(noJs, thirdPassword, a.password + '3', true);
        const fallback = noJs.locator('#account-relogin-fallback');
        await fallback.getByRole('heading', exact('Password changed successfully')).waitFor();
        assert.equal(await fallback.getByRole('link', exact('Sign in again')).getAttribute('href'), origin + '/auth/login');
        mark('Server-side password submit and re-login fallback work without JavaScript');

        assert.deepEqual(errors, [], 'Browser exceptions in the tested flows');
        fs.writeFileSync(path.join(__dirname, 'hasil-browser-' + engine + '.json'),
            JSON.stringify({ engine, checks, errors, darkModal: detail }, null, 2));
    } catch (error) {
        for (const [index, page] of pages.entries()) {
            if (!page.isClosed()) await saveImage(page, 'failed-' + index).catch(() => {});
        }
        throw error;
    } finally {
        await browser.close();
    }
}

async function verifyConcurrentPasswordChanges() {
    const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
    const { a, b } = accounts;
    try {
        const first = await newPage(browser);
        const second = await newPage(browser);
        const other = await newPage(browser);
        await Promise.all([webLogin(first, a), webLogin(second, a), webLogin(other, b)]);
        await Promise.all([navigate(first, '/account?tab=password'), navigate(second, '/account?tab=password')]);
        const noToken = await first.request.post(origin + '/account/devices/logout-all', {
            headers: { Accept: 'application/json' },
        });
        assert.equal(noToken.status(), 419);
        await probeWeb(first, 200);
        const clients = [first, second];
        const tokens = await Promise.all(clients.map(page => page.locator('meta[name=csrf-token]').getAttribute('content')));
        const passwords = [a.password + '1', a.password + '2'];
        const responses = await Promise.all(clients.map((page, index) => page.request.post(origin + '/account/update', {
            headers: { Accept: 'application/json' },
            form: {
                _token: tokens[index],
                submitType: 'password',
                current_password: a.password,
                password: passwords[index],
                password_confirmation: passwords[index],
                logout_all_devices: '1',
            },
        })));
        const statuses = responses.map(response => response.status());
        assert.deepEqual([...statuses].sort(), [200, 401]);
        await probeWeb(first, 401);
        await probeWeb(second, 401);
        await probeWeb(other, 200);
        const winner = statuses.indexOf(200);
        const fresh = await newPage(browser);
        await webLogin(fresh, a, passwords[1 - winner], false);
        await webLogin(fresh, a, passwords[winner]);
        const result = { statuses, csrf: noToken.status(), winningPasswordVerified: true, otherAccountStillSignedIn: true };
        fs.writeFileSync(path.join(__dirname, 'hasil-permintaan-bersamaan.json'), JSON.stringify(result, null, 2));
        process.stdout.write(JSON.stringify(result) + '\n');
    } finally {
        await browser.close();
    }
}

const test = process.argv[4] === 'concurrency' ? verifyConcurrentPasswordChanges : run;
test().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
