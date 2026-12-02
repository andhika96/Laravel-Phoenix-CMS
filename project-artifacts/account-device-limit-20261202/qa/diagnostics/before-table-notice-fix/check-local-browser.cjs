const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const origin = 'https://laravel-13-phoenix.aruna';
const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, '.local-device-limit-fixtures.json'), 'utf8'));
const appAgent = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36';
const checks = [];
const errors = [];
const mark = text => { checks.push(text); process.stdout.write(text + '\n'); };

async function newPage(browser, options = {}) {
    const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1560, height: 1000 }, ...options });
    await context.route('**/*', route => {
        const url = route.request().url();
        return url.startsWith(origin + '/') || url.startsWith('data:') ? route.continue() : route.abort();
    });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    return page;
}

async function go(page, url) {
    const response = await page.goto(origin + url, { waitUntil: 'domcontentloaded' });
    assert.equal(response?.status(), 200, 'Navigation ' + url);
}

async function prepareWebLogin(page) {
    await go(page, '/auth/login');
    return page.locator('meta[name=csrf-token]').getAttribute('content');
}

async function submitWebLogin(page, account, token) {
    const response = await page.request.post(origin + '/auth/login', {
        timeout: 25000,
        form: { email: account.email, password: account.password, _token: token },
        headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        maxRedirects: 0,
    });
    assert.equal(response.status(), 200, 'Web login transport');
    return response.json();
}

async function activeWebLogin(page, account) {
    const result = await submitWebLogin(page, account, await prepareWebLogin(page));
    assert.equal(result.status, 'success', 'Expected an open web sign-in slot');
}

async function apiLogin(api, account, selected) {
    const data = { email: account.email, password: account.password };
    if (selected) data.device_ids = selected;
    return api.post(origin + '/api/v1/auth/login', {
        data, headers: { Accept: 'application/json', 'User-Agent': appAgent }, maxRedirects: 0,
    });
}

async function probeWeb(page, status) {
    const response = await page.request.get(origin + '/account/devices', {
        headers: { Accept: 'application/json' }, maxRedirects: 0,
    });
    assert.equal(response.status(), status, 'Protected web session');
}

async function probeApi(api, token, status) {
    const response = await api.get(origin + '/api/v1/account', {
        headers: { Accept: 'application/json', Authorization: 'Bearer ' + token }, maxRedirects: 0,
    });
    assert.equal(response.status(), status, 'Protected Passport token');
}

async function readUserOptions(admin, account) {
    const search = admin.locator('input[name=search_user]');
    await search.fill(account.email);
    await search.press('End');
    const row = admin.locator('#ph-user-table-wrapper tbody tr:not(.ph-dtr-child-row)').filter({ hasText: account.name });
    await row.waitFor({ timeout: 15000 });
    return row.locator('td[data-col-idx="6"]');
}

async function openLimit(admin, options, account) {
    const action = options.locator('[data-device-limit-url]');
    await action.click();
    const modal = admin.locator('#modalDeviceLimit');
    await modal.waitFor();
    await modal.locator('[data-device-limit-fields]').waitFor();
    assert.equal((await modal.locator('#device-limit-account').textContent()).trim(), account.name);
    return modal;
}

async function saveLimit(admin, modal, limit) {
    if (limit === null) {
        await modal.locator('input[value=default]').check();
    } else {
        await modal.locator('input[value=custom]').check();
        await modal.locator('#device-limit-maximum').fill(String(limit));
    }
    const saving = admin.waitForResponse(response => response.request().method() === 'PUT' && response.url().endsWith('/device-limit'));
    await modal.getByRole('button', { name: 'Save', exact: true }).click();
    const response = await saving;
    assert.equal(response.status(), 200, 'Saving a device limit');
    assert.equal((await response.json()).account_limit, limit);
    await modal.waitFor({ state: 'hidden' });
    await admin.locator('[data-device-limit-saved]').waitFor();
}

async function run() {
    assert.equal(fixture.site_default, 3, 'Expected migration initial default of 3');
    const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
    const apiContext = await browser.newContext({ ignoreHTTPSErrors: true });
    const api = apiContext.request;
    try {
        const admin = await newPage(browser);
        await activeWebLogin(admin, fixture.admin);
        await go(admin, '/awesome_admin/config');
        const defaultInput = admin.locator('#site-device-login-limit');
        assert.equal(await defaultInput.inputValue(), '3');
        assert(await defaultInput.evaluate(input => input.closest('.col-12').previousElementSibling.querySelector('#rateLimitSignupHelpBlock') !== null));
        await defaultInput.locator('xpath=ancestor::div[contains(@class, "border-top")][1]').screenshot({ path: path.join(__dirname, 'privacy-security-device-limit.png') });
        await admin.locator('a[href$="/awesome_admin/user"]').filter({ hasText: 'Manage per-account limits' }).click();
        await admin.waitForURL(origin + '/awesome_admin/user');
        let options = await readUserOptions(admin, fixture.custom);
        assert(await options.evaluate(cell => {
            const edit = cell.querySelector('a:not(.d-none)');
            const limit = cell.querySelector('[data-device-limit-url]');
            return edit.nextElementSibling === limit && edit.getBoundingClientRect().right < limit.getBoundingClientRect().left;
        }), 'Device Limit is immediately to the right of Edit');
        await options.screenshot({ path: path.join(__dirname, 'manage-user-options.png') });
        let modal = await openLimit(admin, options, fixture.custom);
        assert.equal(await modal.locator('[data-device-limit-default]').innerText(), '3');
        assert(await modal.locator('input[value=default]').isChecked());
        await modal.locator('input[value=custom]').check();
        await modal.locator('#device-limit-maximum').fill('2');
        await modal.locator('.modal-content').screenshot({ path: path.join(__dirname, 'manage-user-device-limit-modal.png') });
        await modal.getByRole('button', { name: 'Cancel', exact: true }).click();
        await modal.waitFor({ state: 'hidden' });
        modal = await openLimit(admin, options, fixture.custom);
        assert(await modal.locator('input[value=default]').isChecked(), 'Cancel discards the draft');
        await saveLimit(admin, modal, 2);
        modal = await openLimit(admin, options, fixture.custom);
        assert.equal(await modal.locator('[data-device-limit-effective]').innerText(), '2');
        await modal.getByRole('button', { name: 'Cancel', exact: true }).click();
        await modal.waitFor({ state: 'hidden' });
        mark('Privacy & Security placement and isolated row modal with Save, Cancel, and persistent override');

        const inherited = await newPage(browser);
        await activeWebLogin(inherited, fixture.default);
        let result = await apiLogin(api, fixture.default);
        assert.equal(result.status(), 200, 'Second slot for a default account');
        const defaultOldApi = (await result.json()).token;
        result = await apiLogin(api, fixture.default);
        assert.equal(result.status(), 200, 'Third slot for a default account');
        const defaultOtherApi = (await result.json()).token;
        result = await apiLogin(api, fixture.default);
        assert.equal(result.status(), 409, 'Fourth login is gated by the site default');
        const gate = await result.json();
        assert.equal(gate.limit, 3);
        assert.equal(gate.required, 1);
        assert.equal(gate.devices.length, 3);
        assert.equal(gate.token, undefined);
        const oldApiId = gate.devices.filter(device => device.channel === 'api').at(-1).id;
        result = await apiLogin(api, fixture.default, [oldApiId]);
        assert.equal(result.status(), 200);
        await probeApi(api, (await result.json()).token, 200);
        const oldStatuses = [];
        for (const token of [defaultOldApi, defaultOtherApi]) {
            const response = await api.get(origin + '/api/v1/account', { headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' }, maxRedirects: 0 });
            oldStatuses.push(response.status());
        }
        assert.deepEqual(oldStatuses.sort(), [200, 401], 'Only the selected Passport token is ended');
        await probeWeb(inherited, 200);
        mark('The default account shares three slots across web and API v1, including verified API replacement');

        const priorWeb = await newPage(browser);
        await activeWebLogin(priorWeb, fixture.custom);
        result = await apiLogin(api, fixture.custom);
        assert.equal(result.status(), 200);
        const oldApi = (await result.json()).token;
        const newWeb = await newPage(browser, { viewport: { width: 320, height: 850 }, isMobile: true, hasTouch: true });
        await newWeb.addInitScript(() => { try { localStorage.setItem('theme', 'dark'); } catch {} });
        await prepareWebLogin(newWeb);
        const form = newWeb.locator('#ph-form-login-submit form');
        await form.locator('input[name=email]').fill(fixture.custom.email);
        await form.locator('input[name=password]').fill(fixture.custom.password);
        await Promise.all([
            newWeb.waitForURL(origin + '/auth/login/devices'),
            form.locator('.btn-submit-login').click(),
        ]);
        await newWeb.locator('#device-limit-title').waitFor();
        assert((await newWeb.locator('.device-limit-card header').innerText()).includes('2 of 2 active sessions'));
        await probeWeb(newWeb, 401);
        await probeApi(api, oldApi, 200);
        assert(await newWeb.locator('.device-limit-card').evaluate(card => card.scrollWidth <= card.clientWidth + 1));
        assert.equal(await newWeb.locator('html').getAttribute('data-bs-theme'), 'dark');
        const review = newWeb.locator('[data-device-review]');
        assert(await review.isDisabled());
        await newWeb.locator('.device-limit-row').filter({ hasText: 'Android' }).locator('input').check();
        await review.click();
        const confirmation = newWeb.locator('#login-device-limit-confirm');
        await confirmation.waitFor();
        await confirmation.getByRole('button', { name: 'Back', exact: true }).click();
        await confirmation.waitFor({ state: 'hidden' });
        await probeApi(api, oldApi, 200);
        await newWeb.screenshot({ path: path.join(__dirname, 'full-login-mobile-dark.png') });
        await review.click();
        await confirmation.waitFor();
        await confirmation.locator('.modal-content').screenshot({ path: path.join(__dirname, 'confirm-login-mobile-dark.png') });
        await Promise.all([newWeb.waitForURL(origin + '/dashboard'), confirmation.locator('[data-device-confirm]').click()]);
        await newWeb.getByRole('status').filter({ hasText: 'The selected devices were signed out.' }).waitFor();
        await probeWeb(newWeb, 200);
        await probeWeb(priorWeb, 200);
        await probeApi(api, oldApi, 401);
        mark('The full web login stays a guest until confirmation, then revokes only the chosen app and shows success');

        options = await readUserOptions(admin, fixture.custom);
        modal = await openLimit(admin, options, fixture.custom);
        await saveLimit(admin, modal, null);
        const third = await newPage(browser);
        await activeWebLogin(third, fixture.custom);
        mark('Returning the override to the site default opens the inherited slot');

        options = await readUserOptions(admin, fixture.race);
        modal = await openLimit(admin, options, fixture.race);
        await saveLimit(admin, modal, 2);
        const first = await newPage(browser);
        await activeWebLogin(first, fixture.race);
        const a = await newPage(browser);
        const b = await newPage(browser);
        const [tokenA, tokenB] = await Promise.all([prepareWebLogin(a), prepareWebLogin(b)]);
        const outcomes = await Promise.all([submitWebLogin(a, fixture.race, tokenA), submitWebLogin(b, fixture.race, tokenB)]);
        assert.deepEqual(outcomes.map(item => item.status).sort(), ['device_limit_reached', 'success']);
        await probeWeb(outcomes[0].status === 'success' ? a : b, 200);
        await probeWeb(outcomes[0].status === 'success' ? b : a, 401);
        await probeWeb(first, 200);
        mark('Two simultaneous candidates for the final slot produce one sign-in and one pending session');
        assert.deepEqual(errors, [], 'No uncaught browser errors');
        fs.writeFileSync(path.join(__dirname, 'hasil-browser.json'), JSON.stringify({ browser: 'Chrome', checks, errors }, null, 2));
    } finally {
        await browser.close();
    }
}

run().catch(error => {
    process.stderr.write(error.message + '\n' + error.stack?.split('\n').slice(1, 4).join('\n') + '\n');
    process.exitCode = 1;
});
