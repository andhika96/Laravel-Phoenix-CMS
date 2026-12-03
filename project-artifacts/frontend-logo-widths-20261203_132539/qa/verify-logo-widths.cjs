const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { chromium } = require(process.env.PHOENIX_QA_PLAYWRIGHT);

const origin = 'http://127.0.0.1:18744';
const configPath = '/awesome_admin/config';
const settingsEndpoint = origin + configPath + '/frontend-branding';
const profiles = {
    desktop: { value: 240, unit: 'px', viewport: 1440 },
    tablet: { value: 9.5, unit: 'rem', viewport: 820 },
    mobile: { value: 28, unit: '%', viewport: 430 },
};
const closeTo = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < .08, label + ' ' + actual + ' vs ' + expected);

async function metrics(image) {
    await image.evaluate(el => el.decode());
    return image.evaluate(el => ({
        width: el.getBoundingClientRect().width,
        height: el.getBoundingClientRect().height,
        ratio: el.naturalWidth / el.naturalHeight,
        viewport: innerWidth,
        rootSize: Number.parseFloat(getComputedStyle(document.documentElement).fontSize),
        src: el.currentSrc,
    }));
}

async function verify() {
    const browser = await chromium.launch({ channel: 'chrome' });
    const editor = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
    const guest = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    for (const page of [editor, guest]) {
        page.setDefaultTimeout(12000);
        page.on('pageerror', error => errors.push(error.message));
        await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    }

    try {
        assert.equal((await editor.goto(origin + configPath)).status(), 200);
        const settings = editor.locator('#frontendBrandingSettings');
        const file = settings.locator('#frontendLogoFile');
        const save = settings.locator('#saveFrontendBranding');
        const widthField = settings.locator('.ph-live-panel #frontendLogoWidth');
        const unitField = settings.locator('.ph-live-panel #frontendLogoWidthUnit');
        const previewBox = settings.locator('#frontendBrandingWebsite');
        const sampleLogo = previewBox.locator('.ph-frontend-identity img');
        const sampleDevice = device => settings.locator('button[data-frontend-branding-device=' + device + ']');
        const sidebarMode = editor.locator('#logoSettingsSection input[value=name]');
        await settings.locator('.ph-columns').waitFor({ state: 'visible' });
        await settings.locator('label.ph-mode-choice:has(input[value=logo])').click();
        assert.equal(await sampleLogo.count(), 0);
        assert.equal(await widthField.count(), 1);
        for (const device of Object.keys(profiles)) {
            await sampleDevice(device).click();
            assert.ok(await widthField.isVisible());
            assert.equal(await widthField.inputValue(), '');
            assert.deepEqual(await unitField.locator('option').evaluateAll(options => options.map(option => option.value)), ['%', 'px', 'em', 'rem', 'pt']);
        }

        await file.setInputFiles(resolve(__dirname, '../../../public/assets/logos/laraphoenix_colored.png'));
        await sampleLogo.waitFor();
        const autoLogo = await metrics(sampleLogo);
        assert.ok(autoLogo.height <= 36 && autoLogo.width <= 160);

        for (const [device, config] of Object.entries(profiles)) {
            await sampleDevice(device).click();
            await unitField.selectOption(config.unit);
            await widthField.fill(String(config.value));
            assert.equal(await previewBox.getAttribute('data-device'), device);
            const actual = await metrics(sampleLogo);
            let expected = config.value;
            if (config.unit === 'rem') expected *= actual.rootSize;
            if (config.unit === '%') {
                expected *= (await previewBox.evaluate(el => el.clientWidth)) / 100;
            }
            closeTo(actual.width, expected, 'Site Config ' + device);
        }
        await sampleDevice('desktop').click();
        await settings.screenshot({ path: resolve(__dirname, 'site-config-width-final.png') });

        async function persist(action = () => save.click()) {
            const [response] = await Promise.all([
                editor.waitForResponse(item => item.url() === settingsEndpoint && item.request().method() === 'POST'),
                action(),
            ]);
            assert.equal(response.status(), 200, (await response.text()).slice(0, 680));
            await editor.waitForFunction(() => document.getElementById('saveFrontendBranding').disabled);
            return (await response.json()).frontendBranding;
        }

        const saved = await persist(() => widthField.press('Enter'));
        assert.equal(await sidebarMode.isChecked(), true);
        assert.equal((await editor.reload()).status(), 200);
        await settings.locator('.ph-columns').waitFor({ state: 'visible' });
        for (const [device, config] of Object.entries(profiles)) {
            await sampleDevice(device).click();
            assert.equal(await widthField.inputValue(), String(config.value));
            assert.equal(await unitField.inputValue(), config.unit);
            assert.deepEqual(saved.widths[device], { value: config.value, unit: config.unit });
        }
        await widthField.fill('40');
        await settings.locator('#cancelFrontendBranding').click();
        assert.equal(await widthField.inputValue(), '28');
        await sampleDevice('mobile').click();
        await editor.setViewportSize({ width: 320, height: 1170 });
        assert.ok(await settings.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
        await settings.screenshot({ path: resolve(__dirname, 'site-config-width-final-mobile.png') });
        await editor.setViewportSize({ width: 1440, height: 1050 });

        assert.equal((await guest.goto(origin + '/home')).status(), 200);
        assert.equal((await editor.goto(origin + '/awesome_admin/header-navigation')).status(), 200);
        await editor.locator('#headerPreviewPage[data-preview-state=ready]').waitFor({ state: 'attached' });
        const frame = editor.frameLocator('#headerPreviewPage');
        const previewLogo = frame.locator('header .ph-fe-brand-logo');
        const sharedLogo = guest.locator('header .ph-fe-brand-logo');
        const widths = {};
        const expectedWidth = (device, measured) =>
            device === 'desktop' ? 240 : device === 'tablet' ? 9.5 * measured.rootSize : .28 * measured.viewport;

        for (const [device, config] of Object.entries(profiles)) {
            await editor.locator('button[data-preview-device=' + device + ']').click();
            await guest.setViewportSize({ width: config.viewport, height: 900 });
            await editor.waitForFunction(expected => document.getElementById('headerPreviewPage').contentWindow.innerWidth === expected, config.viewport);
            const preview = await metrics(previewLogo);
            const publicHome = await metrics(sharedLogo);
            assert.deepEqual(preview, publicHome);
            assert.equal(publicHome.src, saved.logo.src);
            closeTo(publicHome.width, expectedWidth(device, publicHome), device);
            closeTo(publicHome.width / publicHome.height, publicHome.ratio, device + ' ratio');
            widths[device] = publicHome;
        }

        const breakpoints = {};
        for (const [width, expectedDevice] of [[575, 'mobile'], [576, 'tablet'], [991, 'tablet'], [992, 'desktop']]) {
            await guest.setViewportSize({ width, height: 900 });
            const home = await metrics(sharedLogo);
            closeTo(home.width, expectedWidth(expectedDevice, home), expectedDevice + ' boundary ' + width);
            breakpoints[width] = { device: expectedDevice, width: home.width };
        }

        await editor.locator('button[data-preview-device=desktop]').click();
        await editor.getByRole('tab', { name: 'Layout', exact: true }).click();
        const [draft] = await Promise.all([
            editor.waitForResponse(item => item.url() === origin + '/awesome_admin/header-navigation/preview-header'),
            editor.locator('[data-control=logoPosition] [data-value=right]').click(),
        ]);
        assert.equal(draft.status(), 200);
        await frame.locator('header.ph-fe-layout-logo-right').waitFor({ state: 'attached' });
        closeTo((await metrics(previewLogo)).width, 240, 'Header Navigation draft');

        await editor.goto(origin + configPath);
        await sampleDevice('mobile').click();
        await widthField.fill('');
        assert.equal((await persist()).widths.mobile.value, null);
        await guest.setViewportSize({ width: 430, height: 900 });
        await guest.reload();
        const reset = await metrics(sharedLogo);
        assert.ok(reset.width <= 160 && reset.height <= 36);
        const stored = (await (await editor.request.get(origin + configPath + '/listdata')).json()).data;
        assert.equal(stored.site_branding_type, 'name');
        assert.equal(stored.site_brand_logo, 'qa-sidebar-logo.png');
        assert.deepEqual(errors, []);

        console.log(JSON.stringify({
            browser: 'Chrome ' + browser.version(),
            checked: ['width and unit controls', 'live Site Config sizing', 'keyboard save and reload', 'cancel', '320px panel',
                'public and Header Navigation parity', 'draft redraw', 'adjacent breakpoints', 'per-device auto reset', 'Sidebar separation'],
            widths, breakpoints, autoMobile: reset,
        }, null, 2));
    } finally {
        await browser.close();
    }
}

verify().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
