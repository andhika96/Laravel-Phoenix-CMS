const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { chromium } = require(process.env.PHOENIX_QA_PLAYWRIGHT);

const origin = 'http://127.0.0.1:18746';
const configUrl = origin + '/awesome_admin/config';
const headerUrl = origin + '/awesome_admin/header-navigation';
const viewports = { desktop: 1440, tablet: 820, mobile: 430 };
const defaultWidth = { value: 100, unit: '%' };
const closeTo = (actual, expected, label) => {
    assert.ok(Math.abs(actual - expected) < 0.1, label + ': ' + actual + ' vs ' + expected);
};

async function png(page, width, height) {
    const data = await page.evaluate(([width, height]) => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        context.fillStyle = '#20164b';
        context.fillRect(0, 0, width, height);
        context.fillStyle = '#e9dcff';
        context.font = 'bold ' + Math.floor(Math.min(height * 0.52, width * 0.16)) + 'px sans-serif';
        context.fillText('PHOENIX', width * 0.085, height * 0.68);
        return canvas.toDataURL().split(',')[1];
    }, [width, height]);
    return Buffer.from(data, 'base64');
}

async function measure(image) {
    await image.evaluate(el => el.decode());
    return image.evaluate(el => {
        const box = el.getBoundingClientRect();
        return {
            src: el.currentSrc,
            width: box.width,
            height: box.height,
            naturalWidth: el.naturalWidth,
            naturalHeight: el.naturalHeight,
            rootSize: parseFloat(getComputedStyle(document.documentElement).fontSize),
            viewport: innerWidth,
        };
    });
}

async function run() {
    const browser = await chromium.launch({ channel: 'chrome' });
    const editor = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
    const navigation = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
    const guest = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    const configPosts = [];
    for (const page of [editor, navigation, guest]) {
        page.setDefaultTimeout(12000);
        page.on('pageerror', error => errors.push(error.message));
        await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    }
    editor.on('request', request => {
        if (request.method() === 'POST' && request.url().startsWith(configUrl)) configPosts.push(request.url());
    });

    try {
        assert.equal((await editor.goto(configUrl)).status(), 200);
        const form = editor.locator('#ph-form-config-data form');
        const save = form.locator('#saveSiteConfig');
        const status = form.locator('footer [role=status]');
        const name = form.locator('input[name=site_name]');
        const settings = form.locator('#frontendBrandingSettings');
        const logoMode = settings.locator('label.ph-mode-choice:has(input[value=logo])');
        const width = settings.locator('#frontendLogoWidth');
        const unit = settings.locator('#frontendLogoWidthUnit');
        const file = settings.locator('#frontendLogoFile');
        const sample = settings.locator('.ph-frontend-identity img');
        const selectDevice = device => settings.locator('button[data-frontend-branding-device=' + device + ']').click();
        await editor.waitForFunction(() => !document.querySelector('#saveSiteConfig').disabled);
        assert.equal(await form.locator('button[type=submit], input[type=submit]').count(), 1);
        assert.equal(await settings.locator('button[type=submit], #saveFrontendBranding').count(), 0);
        await logoMode.click();
        for (const device of Object.keys(viewports)) {
            await selectDevice(device);
            assert.equal(await width.inputValue(), '100');
            assert.equal(await unit.inputValue(), '%');
        }
        const alignedToolbar = await settings.locator('.ph-frontend-preview-controls').evaluate(row => {
            const [devices, width] = row.children;
            const center = el => { const box = el.getBoundingClientRect(); return (box.top + box.bottom) / 2; };
            return Math.abs(center(devices) - center(width)) <= 3;
        });
        assert.equal(alignedToolbar, true);
        await name.fill('Phoenix Branding QA');
        assert.equal(await settings.locator('.ph-frontend-identity').innerText(), 'Phoenix Branding QA');

        async function upload(filename, w, h) {
            await file.setInputFiles({ name: filename, mimeType: 'image/png', buffer: await png(editor, w, h) });
            await settings.getByText(filename, { exact: true }).waitFor();
            await settings.getByText(w + ' × ' + h + ' px', { exact: true }).waitFor();
            await sample.evaluate(el => el.decode());
        }

        async function persist(action = () => save.click()) {
            const postCount = configPosts.length;
            const [response] = await Promise.all([
                editor.waitForResponse(item => item.url() === configUrl && item.request().method() === 'POST'),
                action(),
            ]);
            assert.equal(response.status(), 200, (await response.text()).slice(0, 1100));
            const data = await response.json();
            assert.equal(data.status, 'success', data.message);
            await status.getByText('Perubahan tersimpan', { exact: true }).waitFor();
            assert.deepEqual(configPosts.slice(postCount), [configUrl]);
            return data.frontendBranding;
        }

        await upload('qa-branding-176.png', 176, 44);
        assert.equal(await sample.getAttribute('alt'), 'Phoenix Branding QA');
        closeTo((await measure(sample)).width, 176, 'Site Config intrinsic width');
        await selectDevice('desktop');
        await settings.screenshot({ path: resolve(__dirname, 'site-config-desktop.png') });
        const firstSave = await persist(() => width.press('Enter'));
        assert.equal(firstSave.mode, 'logo');
        assert.equal(firstSave.siteName, 'Phoenix Branding QA');
        for (const device of Object.keys(viewports)) assert.deepEqual(firstSave.widths[device], defaultWidth);
        console.log('PASS Single POST via Enter persisted Site Name and the original-width frontend logo.');

        const liveLogo = navigation.frameLocator('#headerPreviewPage').locator('header .ph-fe-brand-logo');
        const homeLogo = guest.locator('header .ph-fe-brand-logo');
        const selectLiveDevice = async device => {
            await navigation.locator('button[data-preview-device=' + device + ']').click();
            await navigation.waitForFunction(w => document.querySelector('#headerPreviewPage').contentWindow.innerWidth === w, viewports[device]);
        };
        const loadHeaders = async () => {
            assert.equal((await navigation.goto(headerUrl)).status(), 200);
            await navigation.locator('#headerPreviewPage[data-preview-state=ready]').waitFor({ state: 'attached' });
            assert.equal((await guest.goto(origin + '/home')).status(), 200);
        };
        async function compareHeaders(logo, expectedWidth, label) {
            const measurements = {};
            for (const [device, viewport] of Object.entries(viewports)) {
                await selectLiveDevice(device);
                await guest.setViewportSize({ width: viewport, height: 900 });
                const live = await measure(liveLogo);
                const home = await measure(homeLogo);
                assert.deepEqual(live, home);
                assert.equal(home.src, logo.src);
                const wanted = typeof expectedWidth[device] === 'function' ? expectedWidth[device](home) : expectedWidth[device];
                closeTo(home.width, wanted, label + ' ' + device);
                closeTo(home.width / home.height, home.naturalWidth / home.naturalHeight, label + ' aspect ' + device);
                measurements[device] = [home.width, home.height];
            }
            console.log(label + ' ' + JSON.stringify(measurements));
        }

        await loadHeaders();
        await compareHeaders(firstSave.logo, { desktop: 176, tablet: 176, mobile: 176 }, '100% original width');
        await editor.reload();
        await width.waitFor();
        await name.fill('Draft discarded');
        await width.fill('45');
        await Promise.all([editor.waitForNavigation(), form.locator('#cancelSiteConfig').click()]);
        assert.equal(await name.inputValue(), 'Phoenix Branding QA');
        assert.equal(await width.inputValue(), '100');
        assert.equal(await unit.inputValue(), '%');
        assert.equal(configPosts.length, 1);
        console.log('PASS Reload and global Cancel restore saved name and branding.');

        for (const [device, value, units] of [['desktop', '160', 'px'], ['tablet', '7', 'rem'], ['mobile', '50', '%']]) {
            await selectDevice(device);
            await unit.selectOption(units);
            await width.fill(value);
        }
        const custom = await persist();
        assert.deepEqual(custom.widths, {
            desktop: { value: 160, unit: 'px' }, tablet: { value: 7, unit: 'rem' }, mobile: { value: 50, unit: '%' },
        });
        await loadHeaders();
        const customWidths = { desktop: 160, tablet: logo => 7 * logo.rootSize, mobile: 88 };
        await compareHeaders(custom.logo, customWidths, 'Custom profiles');
        for (const [viewport, expected] of [[575, 'mobile'], [576, 'tablet'], [991, 'tablet'], [992, 'desktop']]) {
            await guest.setViewportSize({ width: viewport, height: 900 });
            const home = await measure(homeLogo);
            const width = typeof customWidths[expected] === 'function' ? customWidths[expected](home) : customWidths[expected];
            closeTo(home.width, width, 'Boundary ' + viewport);
        }

        await selectLiveDevice('mobile');
        await navigation.getByRole('tab', { name: 'Layout', exact: true }).click();
        const [draft] = await Promise.all([
            navigation.waitForResponse(item => item.url() === headerUrl + '/preview-header'),
            navigation.locator('[data-control=logoPosition] [data-value=right]').click(),
        ]);
        assert.equal(draft.status(), 200);
        await navigation.frameLocator('#headerPreviewPage').locator('header.ph-fe-layout-logo-right').waitFor({ state: 'attached' });
        closeTo((await measure(liveLogo)).width, 88, 'Re-rendered Header Navigation draft');
        await navigation.screenshot({ path: resolve(__dirname, 'header-live-preview-mobile.png') });
        console.log('PASS Breakpoint edges and a Header Navigation draft redraw retain the logo scale.');

        for (const device of Object.keys(viewports)) {
            await selectDevice(device);
            await width.fill('');
            await width.blur();
            assert.equal(await width.inputValue(), '100');
            assert.equal(await unit.inputValue(), '%');
        }
        await upload('qa-branding-large.png', 1400, 700);
        const large = await persist();
        for (const device of Object.keys(viewports)) assert.deepEqual(large.widths[device], defaultWidth);
        await loadHeaders();
        await compareHeaders(large.logo, { desktop: 128, tablet: 128, mobile: 128 }, 'Oversize logo fit');
        await guest.locator('header.ph-fe-header').screenshot({ path: resolve(__dirname, 'home-mobile-logo-fit.png') });

        await upload('qa-branding-wide.png', 1400, 70);
        const wide = await persist();
        await loadHeaders();
        await selectLiveDevice('mobile');
        await guest.setViewportSize({ width: 430, height: 900 });
        assert.deepEqual(await measure(liveLogo), await measure(homeLogo));
        await guest.setViewportSize({ width: 320, height: 900 });
        assert.equal(await homeLogo.getAttribute('src'), wide.logo.src);
        const staysInRow = await homeLogo.evaluate(logo => {
            const logoBox = logo.getBoundingClientRect();
            const toggle = logo.closest('header').querySelector('.navbar-toggler').getBoundingClientRect();
            const center = box => (box.top + box.bottom) / 2;
            return logoBox.right <= toggle.left && Math.abs(center(logoBox) - center(toggle)) < 1;
        });
        assert.equal(staysInRow, true, 'A wide logo and mobile menu stay on one line at 320 px');
        console.log('PASS Very wide logo fits alongside the navigation toggle on a 320 px public viewport.');

        await editor.setViewportSize({ width: 320, height: 1150 });
        await selectDevice('mobile');
        assert.equal(await settings.evaluate(panel => panel.scrollWidth > panel.clientWidth + 1), false);
        await settings.screenshot({ path: resolve(__dirname, 'site-config-mobile.png') });
        const stored = (await (await editor.request.get(configUrl + '/listdata')).json()).data;
        assert.equal(stored.site_brand_logo, 'qa-sidebar-logo.png');
        assert.equal(stored.site_logo, 'qa-sidebar-icon.png');
        assert.equal(stored.site_branding_type, 'name');
        await form.locator('footer:has(#saveSiteConfig)').screenshot({ path: resolve(__dirname, 'site-config-save-footer.png') });
        assert.deepEqual(errors, []);
        console.log('PASS 320 px Site Config, sidebar assets preserved, Chrome ' + browser.version() + ', no JavaScript errors.');
    } finally {
        await browser.close();
    }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
