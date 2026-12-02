const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, firefox } = require(process.argv[2]);
const engine = process.argv[3] ?? 'chromium';
const evidence = engine === 'firefox' ? path.join(__dirname, 'firefox') : __dirname;
fs.mkdirSync(evidence, { recursive: true });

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
    page.on('pageerror', error => {
        errors.push(error.message);
        process.stderr.write('Browser error at ' + new URL(page.url()).pathname + ' — ' + error.message + '\n');
    });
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

async function deviceAppearance(page, mode) {
    const appearance = await page.locator('.device-limit-screen').evaluate(screen => {
        const brand = screen.querySelector('.device-limit-brand');
        const logo = brand.querySelector('img').getBoundingClientRect();
        const name = brand.querySelector('span').getBoundingClientRect();
        const card = screen.querySelector('.device-limit-card');
        const bounds = card.getBoundingClientRect();
        const fontSize = (selector) => getComputedStyle(card.querySelector(selector)).fontSize;
        const cancel = card.querySelector('.device-limit-actions a');
        const action = card.querySelector('[data-device-review]');
        const cancelBox = cancel.getBoundingClientRect();
        const actionBox = action.getBoundingClientRect();
        const label = document.createRange();
        label.selectNodeContents(cancel);
        const cancelLabel = label.getBoundingClientRect();
        label.selectNodeContents(action);
        const actionLabel = label.getBoundingClientRect();
        const center = box => (box.top + box.bottom) / 2;
        return {
            mode: document.documentElement.dataset.bsTheme,
            theme: screen.dataset.authTheme,
            accent: getComputedStyle(screen).getPropertyValue('--auth-primary').trim(),
            background: getComputedStyle(screen).backgroundColor,
            surface: getComputedStyle(card).backgroundColor,
            logoOffset: Math.abs((logo.left + name.right) / 2 - (bounds.left + bounds.right) / 2),
            logoGap: Math.round((bounds.top - brand.getBoundingClientRect().bottom) * 10) / 10,
            logoWidth: logo.width,
            title: fontSize('h1'),
            subtitle: fontSize('.device-limit-heading p'),
            legend: fontSize('legend'),
            action: fontSize('[data-device-review]'),
            actionHeight: actionBox.height,
            cancelLabelOffset: Math.abs(center(cancelLabel) - center(cancelBox)),
            cancelLabelDifference: Math.abs(center(cancelLabel) - center(actionLabel)),
            cancelBottomDifference: Math.abs(cancelBox.bottom - actionBox.bottom),
            cancelMarginBottom: getComputedStyle(cancel).marginBottom,
            pixelRatio: devicePixelRatio,
        };
    });
    assert.equal(appearance.mode, mode);
    for (const color of [appearance.background, appearance.surface]) {
        const channels = color.match(/\d+/g).slice(0, 3).map(Number);
        assert(channels.every(value => mode === 'light' ? value > 225 : value < 80), `${mode} background ${color}`);
    }
    assert(appearance.logoOffset < 1, 'Logo and site name are centered on the card');
    assert(appearance.logoGap >= 17, 'There is space between the brand and the card');
    assert(appearance.logoWidth >= 52, 'A small theme logo has a 52px minimum on this page');
    assert.equal(appearance.title, page.viewportSize().width === 320 ? '18px' : '20px');
    assert.equal(appearance.subtitle, '13px');
    assert.equal(appearance.legend, '14px');
    assert.equal(appearance.action, '13px');
    assert(appearance.actionHeight >= 44, 'The smaller label keeps an accessible action target');
    assert(appearance.cancelLabelOffset <= 2, 'Cancel text is vertically centered');
    assert(appearance.cancelLabelDifference <= 2, 'The two action labels are aligned');
    assert(appearance.cancelBottomDifference <= 1, 'Both actions have the same bottom edge');
    assert.equal(appearance.cancelMarginBottom, '0px');
    return appearance;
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
    await modal.locator('[data-device-limit-fields]').waitFor({ timeout: 10000 });
    assert.equal((await modal.locator('#device-limit-account').textContent()).trim(), account.name);
    return modal;
}

async function phoenixNotice(page, message) {
    const toast = page.locator('.ph-notice .toast.ph-notice-toast.ph-callout-no-border.ph-callout-success.show:not(.showing)').filter({ hasText: message });
    await toast.waitFor({ timeout: 8000 });
    assert.equal(await toast.locator('.toast-header-title').innerText(), 'Notice');
    assert(await toast.evaluate(element => element.closest('.toast-container').classList.contains('position-fixed')));
    const shown = await toast.evaluate(element => new Promise(resolve => {
        const deadline = performance.now() + 1200;
        function checkFrame() {
            const box = element.getBoundingClientRect();
            const front = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
            const opacity = Number(getComputedStyle(element).opacity);
            const visible = opacity >= 0.99 && element.contains(front);
            if (visible || performance.now() >= deadline) {
                resolve({
                    visible, opacity, front: element.contains(front),
                    topLayer: front?.id || front?.className || front?.tagName,
                    rect: [box.x, box.y, box.width, box.height],
                    viewport: [innerWidth, innerHeight],
                });
            } else {
                requestAnimationFrame(checkFrame);
            }
        }
        checkFrame();
    }));
    if (!shown.visible) {
        await page.screenshot({ path: path.join(__dirname, 'diagnostics', 'toast-position', engine + '.png') });
        assert.fail('Notice visibility ' + JSON.stringify(shown));
    }
    return toast;
}

async function saveLimit(admin, modal, limit) {
    if (limit === null) {
        await modal.locator('input[value=default]').check();
    } else {
        await modal.locator('input[value=custom]').check();
        await modal.locator('#device-limit-maximum').fill(String(limit));
    }
    await admin.evaluate(() => {
        if (window.deviceLimitNoticeEvents) {
            window.deviceLimitNoticeEvents.length = 0;
            return;
        }
        window.deviceLimitNoticeEvents = [];
        for (const type of ['hidden.bs.modal', 'device-limit-saved', 'show.bs.toast', 'shown.bs.toast', 'hide.bs.toast', 'hidden.bs.toast']) {
            document.addEventListener(type, event => {
                window.deviceLimitNoticeEvents.push([type, Math.round(performance.now()), event.target.className]);
            }, true);
        }
    });
    const saving = admin.waitForResponse(response => response.request().method() === 'PUT' && response.url().endsWith('/device-limit'));
    await modal.getByRole('button', { name: 'Save', exact: true }).click();
    const response = await saving;
    assert.equal(response.status(), 200, 'Saving a device limit');
    assert.equal((await response.json()).account_limit, limit);
    await modal.waitFor({ state: 'hidden' });
    let toast;
    try {
        await admin.waitForFunction(() => window.deviceLimitNoticeEvents.some(([type, , className]) =>
            type === 'shown.bs.toast' && className.includes('ph-notice-toast')), undefined, { timeout: 8000 });
        toast = await phoenixNotice(admin, 'Device limit saved.');
    } catch (error) {
        const events = await admin.evaluate(() => window.deviceLimitNoticeEvents);
        process.stderr.write('Manage User notice events ' + JSON.stringify(events) + '\n');
        throw error;
    }
    if (limit === 2) {
        await toast.screenshot({ path: path.join(evidence, 'manage-user-notice.png') });
        await toast.getByRole('button', { name: 'Close', exact: true }).click();
        await toast.waitFor({ state: 'hidden' });
    }
}

async function run() {
    assert.equal(fixture.site_default, 3, 'Expected migration initial default of 3');
    const browser = engine === 'firefox'
        ? await firefox.launch()
        : await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
    const apiContext = await browser.newContext({ ignoreHTTPSErrors: true });
    const api = apiContext.request;
    try {
        const admin = await newPage(browser);
        await activeWebLogin(admin, fixture.admin);
        await go(admin, '/awesome_admin/config');
        const branding = admin.locator('#logoSettingsSection');
        const sizing = await branding.evaluate(section => {
            const compare = item => {
                const style = getComputedStyle(item);
                const heading = getComputedStyle(item.querySelector('h5'));
                const label = getComputedStyle(item.querySelector('legend') ?? item.querySelector('.form-label'));
                return { padding: style.padding, radius: style.borderRadius, title: heading.fontSize, label: label.fontSize, width: item.getBoundingClientRect().width };
            };
            return { branding: compare(section), privacy: compare(section.nextElementSibling) };
        });
        assert.deepEqual(sizing.branding, sizing.privacy, 'Branding Sidebar and Privacy should use the same card and heading dimensions');
        const previewPanel = branding.locator('.ph-live-panel');
        const previewSizing = await previewPanel.evaluate(panel => {
            const style = selector => getComputedStyle(panel.querySelector(selector));
            return {
                title: style('h6').fontSize,
                stagePadding: style('.ph-stage').padding,
                stageMinHeight: style('.ph-stage').minHeight,
                brandHeight: style('.ph-brand').height,
                rowHeight: style('.ph-menu-row').minHeight,
            };
        });
        assert.deepEqual(previewSizing, { title: '15px', stagePadding: '19px 13px', stageMinHeight: '322px', brandHeight: '61px', rowHeight: '32px' });
        const mode = value => branding.locator('.ph-mode-choice').filter({ has: admin.locator('input[name=site_branding_type][value="' + value + '"]') });
        const preview = branding.locator('#siteLogoSidebarPreview .ph-brand');
        await mode('name').click();
        await branding.locator('#collapsedSiteLogoPreview').click();
        assert.equal(await preview.getAttribute('data-show'), 'initial');
        await mode('logo').click();
        await branding.locator('#expandedSiteLogoPreview').click();
        assert.equal(await preview.getAttribute('data-show'), 'logo');
        await mode('icon').click();
        await branding.locator('input[name=site_branding_icon_layout][value=only]').check();
        assert.equal(await preview.getAttribute('data-show'), 'icon');
        await branding.locator('input[name=site_branding_icon_layout][value=with-name]').check();
        await branding.locator('#siteBrandingGap').fill('14');
        assert.equal(await preview.evaluate(el => getComputedStyle(el).columnGap), '14px');
        await branding.locator('#collapsedSiteLogoPreview').click();
        assert.equal(await preview.getAttribute('data-show'), 'icon');
        await previewPanel.screenshot({ path: path.join(evidence, 'sidebar-preview-collapsed.png') });
        await branding.locator('#expandedSiteLogoPreview').click();
        await branding.screenshot({ path: path.join(evidence, 'branding-sidebar-desktop.png') });
        await previewPanel.screenshot({ path: path.join(evidence, 'sidebar-preview-expanded.png') });
        await admin.setViewportSize({ width: 390, height: 850 });
        assert(await branding.evaluate(section => section.scrollWidth <= section.clientWidth + 1));
        await admin.setViewportSize({ width: 1560, height: 1000 });
        mark('The sidebar preview restores its previous proportions and the Branding Sidebar section matches Privacy');
        const defaultInput = admin.locator('#site-device-login-limit');
        assert.equal(await defaultInput.inputValue(), '3');
        assert(await defaultInput.evaluate(input => input.closest('.col-12').previousElementSibling.querySelector('#rateLimitSignupHelpBlock') !== null));
        await defaultInput.locator('xpath=ancestor::div[contains(@class, "border-top")][1]').screenshot({ path: path.join(evidence, 'privacy-security-device-limit.png') });
        await admin.locator('a[href$="/awesome_admin/user"]').filter({ hasText: 'Manage per-account limits' }).click();
        await admin.waitForURL(origin + '/awesome_admin/user');
        let options = await readUserOptions(admin, fixture.custom);
        assert(await options.evaluate(cell => {
            const edit = cell.querySelector('a:not(.d-none)');
            const limit = cell.querySelector('[data-device-limit-url]');
            return edit.nextElementSibling === limit && edit.getBoundingClientRect().right < limit.getBoundingClientRect().left;
        }), 'Device Limit is immediately to the right of Edit');
        await options.screenshot({ path: path.join(evidence, 'manage-user-options.png') });
        let modal = await openLimit(admin, options, fixture.custom);
        assert.equal(await modal.locator('[data-device-limit-default]').innerText(), '3');
        assert(await modal.locator('input[value=default]').isChecked());
        await modal.locator('input[value=custom]').check();
        await modal.locator('#device-limit-maximum').fill('2');
        await modal.locator('.modal-content').screenshot({ path: path.join(evidence, 'manage-user-device-limit-modal.png') });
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
        const defaultFull = await newPage(browser, { viewport: { width: 1422, height: 612 }, deviceScaleFactor: 1.35 });
        await defaultFull.emulateMedia({ colorScheme: 'dark' });
        const defaultLoginToken = await prepareWebLogin(defaultFull);
        const activeLogin = await defaultFull.locator('.ph-auth-modern-root').evaluate(el => ({
            theme: el.dataset.modernTheme,
            accent: getComputedStyle(el).getPropertyValue('--auth-primary').trim(),
        }));
        const defaultAttempt = await submitWebLogin(defaultFull, fixture.default, defaultLoginToken);
        assert.equal(defaultAttempt.status, 'device_limit_reached');
        await go(defaultFull, '/auth/login/devices');
        assert((await defaultFull.locator('.device-limit-card header').innerText()).includes('3 of 3 active sessions'));
        const lightGate = await deviceAppearance(defaultFull, 'light');
        assert(Math.abs(lightGate.pixelRatio - 1.35) < .02, 'Desktop screenshot matches the reference display scale');
        assert.deepEqual({ theme: lightGate.theme, accent: lightGate.accent }, activeLogin, 'Device selection keeps the configured login accent');
        await probeWeb(defaultFull, 401);
        await defaultFull.screenshot({ path: path.join(evidence, 'default-quota-full.png') });
        await defaultFull.locator('.device-limit-footer').screenshot({ path: path.join(evidence, 'device-limit-actions.png') });
        await Promise.all([
            defaultFull.waitForURL(origin + '/auth/login'),
            defaultFull.locator('.device-limit-card').getByRole('link', { name: 'Cancel', exact: true }).click(),
        ]);
        await probeApi(api, defaultOldApi, 200);
        await probeApi(api, defaultOtherApi, 200);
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
        const newWeb = await newPage(browser, { viewport: { width: 320, height: 850 }, isMobile: engine === 'chromium', hasTouch: true });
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
        const csrfProbe = await newWeb.request.post(origin + '/auth/login/devices', { form: {}, maxRedirects: 0 });
        assert.equal(csrfProbe.status(), 419, 'Device replacement needs the session CSRF token');
        await probeApi(api, oldApi, 200);
        assert(await newWeb.locator('.device-limit-card').evaluate(card => card.scrollWidth <= card.clientWidth + 1));
        const darkGate = await deviceAppearance(newWeb, 'dark');
        const review = newWeb.locator('[data-device-review]');
        assert(await review.isDisabled());
        await newWeb.locator('.device-limit-row[data-device-channel=api]').locator('input').check();
        await review.click();
        const confirmation = newWeb.locator('#login-device-limit-confirm');
        await confirmation.waitFor();
        assert.equal(await confirmation.locator('.modal-content').evaluate(body => getComputedStyle(body).backgroundColor), darkGate.surface);
        assert.equal(await confirmation.locator('.modal-title').evaluate(title => getComputedStyle(title).fontSize), '16px');
        mark('Device selection uses compact typography and a larger centered logo in light desktop and dark 320px layouts');
        mark('Cancel is vertically centered, aligned with Review selection and has no bottom margin');
        await newWeb.waitForFunction(() => document.activeElement.matches('#login-device-limit-confirm [data-bs-dismiss="modal"]'));
        await confirmation.getByRole('button', { name: 'Back', exact: true }).click();
        await confirmation.waitFor({ state: 'hidden' });
        await probeApi(api, oldApi, 200);
        await newWeb.screenshot({ path: path.join(evidence, 'full-login-mobile-dark.png') });
        await review.click();
        await confirmation.waitFor();
        await confirmation.locator('.modal-content').screenshot({ path: path.join(evidence, 'confirm-login-mobile-dark.png') });
        await Promise.all([newWeb.waitForURL(origin + '/dashboard'), confirmation.locator('[data-device-confirm]').click()]);
        await phoenixNotice(newWeb, 'The selected devices were signed out.');
        await probeWeb(newWeb, 200);
        await probeWeb(priorWeb, 200);
        await probeApi(api, oldApi, 401);
        mark('The full web login stays a guest until confirmation, then revokes only the chosen app and shows success');

        await go(priorWeb, '/account/devices');
        const priorId = await priorWeb.locator('[data-device-id]').filter({ has: priorWeb.locator('.account-device-current') })
            .getAttribute('data-device-id');
        const replacement = await newPage(browser);
        const replacementAttempt = await submitWebLogin(replacement, fixture.custom, await prepareWebLogin(replacement));
        assert.equal(replacementAttempt.status, 'device_limit_reached');
        await go(replacement, '/auth/login/devices');
        await replacement.locator('input[name="device_ids[]"][value="' + priorId + '"]').check();
        await replacement.locator('[data-device-review]').click();
        await probeWeb(priorWeb, 200);
        await Promise.all([
            replacement.waitForURL(origin + '/dashboard'),
            replacement.locator('#login-device-limit-confirm [data-device-confirm]').click(),
        ]);
        const notice = await phoenixNotice(replacement, 'The selected devices were signed out.');
        await notice.screenshot({ path: path.join(evidence, 'dashboard-success-web-replacement.png') });
        await probeWeb(priorWeb, 401);
        await go(priorWeb, '/account/devices');
        assert.equal(new URL(priorWeb.url()).pathname, '/auth/login', 'The selected browser is redirected to login');
        await probeWeb(replacement, 200);
        await probeWeb(newWeb, 200);
        mark('A selected browser session is signed out and redirected to login after the Dashboard success notice');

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
        fs.writeFileSync(path.join(evidence, 'hasil-browser.json'), JSON.stringify({
            browser: engine === 'firefox' ? 'Firefox' : 'Chrome',
            version: browser.version(),
            settingsSizing: sizing,
            previewSizing,
            deviceAppearance: { light: lightGate, dark: darkGate },
            checks,
            errors,
        }, null, 2));
    } finally {
        await browser.close();
    }
}

run().catch(error => {
    process.stderr.write(error.message + '\n' + error.stack?.split('\n').slice(1, 4).join('\n') + '\n');
    process.exitCode = 1;
});
