import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const artifact = name => fileURLToPath(new URL(name, import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PHOENIX_AUDIT_PLAYWRIGHT);
const origin = 'https://laravel-13-phoenix.aruna';
const editPath = '/awesome_admin/header-navigation';
const journalPath = editPath + '/preview-page';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1840, height: 1040 }, reducedMotion: 'reduce' });
const page = await context.newPage();
const errors = [];
const draftStatus = [];
const saves = [];
const report = { pixels: [], checks: {} };
page.on('pageerror', error => errors.push(error.message));
page.on('response', response => {
    if (new URL(response.url()).pathname === editPath + '/preview-header') draftStatus.push(response.status());
});
await context.route(origin + editPath, route => {
    if (route.request().method() !== 'POST') return route.continue();
    saves.push(route.request().postDataJSON());
    return route.fulfill({ json: { success: true } });
});

const byId = id => page.locator('#' + id);
const dev = name => page.locator(`[data-preview-device="${name}"]`).click();
const choice = (name, value) => page.locator(`[data-control="${name}"] [data-value="${value}"]`).click();
const panel = async (tab, control) => {
    await page.locator(`[data-inspector-tab="${tab}"]`).click();
    if (!control) return;
    const group = page.locator(`[data-inspector-panel="${tab}"] details.header-setting-group`).filter({ has: byId(control) });
    if (await group.count() && await group.getAttribute('open') === null) await group.locator(':scope > summary').click();
};
const waitColor = (frame, key, value) => frame.waitForFunction(([property, expected]) =>
    getComputedStyle(document.querySelector('header.ph-fe-header')).getPropertyValue(property).trim() === expected,
[key, value]);
const paint = scope => scope.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
});
const state = scope => scope.evaluate(() => {
    const header = document.querySelector('header.ph-fe-header');
    const box = header.querySelector('.ph-fe-header-container');
    const h = getComputedStyle(header);
    const c = getComputedStyle(box);
    return {
        viewport: [innerWidth, innerHeight], y: scrollY, position: h.position,
        name: header.querySelector('.ph-fe-brand').textContent.trim(),
        classes: header.className.split(/\s+/).filter(Boolean).sort(),
        links: [...header.querySelectorAll('.ph-fe-link')].map(link => [link.textContent.trim(), link.getAttribute('href'), link.getAttribute('aria-current')]),
        geometry: [header.getBoundingClientRect().top, header.offsetWidth, header.offsetHeight, box.offsetWidth, box.offsetHeight],
        margin: [c.marginTop, c.marginBottom], radius: c.borderRadius, padding: c.padding,
        colors: [h.backgroundColor, c.backgroundColor],
        sheet: [...document.styleSheets].map(sheet => sheet.href).find(href => href?.includes('/frontend-menu-dropdown.css'))?.split('?')[0],
    };
});

try {
    await page.goto(origin + editPath, { waitUntil: 'domcontentloaded' });
    if (new URL(page.url()).pathname === '/auth/login') {
        const form = page.locator('form[action$="/auth/login"]');
        await form.locator('input[name="email"]').fill(process.env.PHOENIX_AUDIT_EMAIL);
        await form.locator('input[name="password"]').fill(process.env.PHOENIX_AUDIT_PASSWORD);
        await form.locator('input[type="submit"]').click();
        await page.waitForURL(url => url.pathname !== '/auth/login');
        if (new URL(page.url()).pathname !== editPath) await page.goto(origin + editPath, { waitUntil: 'domcontentloaded' });
    }
    await page.locator('#headerPreviewPage[data-preview-state="ready"]').waitFor({ timeout: 30000 });
    const frame = page.frame({ url: origin + journalPath });
    assert.ok(frame, 'The iframe contains the restored sample page');
    await frame.locator('header.ph-fe-header').waitFor();
    await frame.locator('.header-preview-hero').getByRole('heading', { name: 'Room for bigger ideas.' }).waitFor();
    assert.equal(await frame.locator('.header-preview-note').count(), 3);
    assert.equal(await frame.locator('.header-preview-journal-footer').count(), 1);
    assert.equal(await frame.locator('.splide, #ph-app-coverimage').count(), 0);
    const sampleLink = frame.locator('.ph-fe-navbar > .ph-fe-menu-item > .ph-fe-link').first();
    assert.match(await sampleLink.getAttribute('class'), /\bactive\b/, 'The first sample menu item demonstrates the Active state');
    assert.equal(await frame.evaluate(async () => {
        const body = getComputedStyle(document.body);
        if (!body.backgroundImage.includes('trees-on-forest-at-daytime-1083515.jpg')) return false;
        const source = body.backgroundImage.match(/url\("?([^"\)]+)"?\)/)?.[1];
        const image = new Image();
        image.src = source;
        await image.decode();
        return image.naturalWidth > 0;
    }), true);
    report.checks.restoredForestJournal = true;
    const publicHome = await context.newPage();
    const heading = '[data-preview-device]';
    for (const [device, width] of [['desktop', 1440], ['tablet', 820], ['mobile', 430]]) {
        await dev(device);
        await frame.waitForFunction(expected => innerWidth === expected, width);
        const height = await frame.evaluate(() => innerHeight);
        await publicHome.setViewportSize({ width, height });
        await publicHome.goto(origin + '/home', { waitUntil: 'load' });
        await Promise.all([paint(frame), paint(publicHome)]);
        const [previewState, publicState] = await Promise.all([state(frame), state(publicHome)]);
        const linksWithoutCurrentPage = state => state.links.map(([label, href]) => [label, href]);
        assert.deepEqual({ ...previewState, links: linksWithoutCurrentPage(previewState) }, {
            ...publicState, links: linksWithoutCurrentPage(publicState),
        }, device + ' shared header geometry and links');
        assert.equal(await publicHome.locator('.header-preview-journal').count(), 0);
        assert.equal(await publicHome.locator('#ph-app-coverimage').count(), 1);
        if (device === 'mobile') {
            const icon = await frame.locator('.navbar-toggler-icon').evaluate(element => {
                const style = getComputedStyle(element);
                return { background: style.backgroundColor, color: style.color, mask: style.maskImage };
            });
            assert.equal(icon.background, icon.color, 'The mobile menu icon uses the transparent text color against the forest');
            assert.notEqual(icon.mask, 'none');
            assert.equal(await publicHome.locator('.navbar-toggler-icon').evaluate(element => getComputedStyle(element).maskImage), 'none');
            report.checks.mobileIconContrast = true;
        }
        await page.screenshot({ path: artifact(device + '-editor.png'), animations: 'disabled' });
        const previewImage = await frame.locator('header.ph-fe-header').screenshot({ path: artifact(device + '-preview.png'), animations: 'disabled' });
        const actualImage = await publicHome.locator('header.ph-fe-header').screenshot({ path: artifact(device + '-home.png'), animations: 'disabled' });
        report.pixels.push({ device, width, height, equal: previewImage.equals(actualImage), previewHash: digest(previewImage), publicHash: digest(actualImage), sharedStyle: previewState.sheet });
    }
    report.checks.devices = await page.locator(heading).count();
    await dev('desktop');
    await panel('advanced');
    await byId('headerNavigationActive').check();
    await choice('headerBehavior', 'sticky');
    await byId('animateScroll').uncheck();
    await byId('stickyOffsetTop').fill('12');
    await waitColor(frame, '--ph-fe-sticky-offset-top', '12px');
    await frame.waitForFunction(() => document.querySelector('header.ph-fe-header').getBoundingClientRect().top === 12);

    await panel('layout', 'containerMarginTop');
    await choice('containerMode', 'fluid');
    const linkMargins = byId('containerMarginLinked');
    if (await linkMargins.getAttribute('aria-pressed') === 'true') await linkMargins.click();
    await byId('containerMarginUnit').selectOption('px');
    await byId('containerMarginTop').fill('24');
    await waitColor(frame, '--ph-fe-container-margin-top', '24px');
    await frame.locator('header .ph-fe-header-container.container-fluid').waitFor();
    assert.equal((await state(frame)).margin[0], '24px');
    await byId('headerHeightUnit').selectOption('px');
    await byId('headerHeight').fill('96');
    await byId('headerPaddingUnit').selectOption('px');
    await byId('headerPaddingTop').fill('12');
    await byId('headerRadiusUnit').selectOption('px');
    await byId('headerRadiusTop').fill('14');
    await waitColor(frame, '--ph-fe-header-height', '96px');
    await frame.waitForFunction(() => {
        const box = getComputedStyle(document.querySelector('.ph-fe-header-container'));
        return box.paddingTop === '12px' && box.borderTopLeftRadius === '14px';
    });
    await choice('logoPosition', 'center');
    await choice('menuPosition', 'center');
    await frame.locator('header.ph-fe-layout-logo-center.ph-fe-layout-menu-center .ph-fe-menu-split-before').waitFor();
    await choice('logoPosition', 'left');
    await choice('menuPosition', 'left');
    await choice('linkShape', 'leaf');
    await choice('leafDirection', 'reverse');
    await frame.locator('header.ph-fe-link-leaf-reverse').waitFor();
    report.checks.layoutAndSizing = true;
    report.checks.arrangements = [];
    for (const logo of ['left', 'center', 'right']) {
        for (const menu of ['left', 'center', 'right']) {
            await choice('logoPosition', logo);
            await choice('menuPosition', menu);
            await frame.locator('header.ph-fe-layout-logo-' + logo + '.ph-fe-layout-menu-' + menu).waitFor();
            const geometry = await frame.evaluate(() => {
                const brand = document.querySelector('.ph-fe-brand').getBoundingClientRect();
                const links = [...document.querySelectorAll('header .ph-fe-link')].map(link => {
                    const box = link.getBoundingClientRect();
                    return { label: link.textContent.trim(), left: box.left, right: box.right, top: box.top, bottom: box.bottom };
                });
                return { brandLeft: brand.left, brandRight: brand.right,
                    intersections: links.filter(link => link.left < brand.right && link.right > brand.left && link.top < brand.bottom && link.bottom > brand.top).map(link => link.label),
                    menuLeft: links[0].left, menuRight: links.at(-1).right };
            });
            report.checks.arrangements.push({ logo, menu, ...geometry });
        }
    }
    await choice('logoPosition', 'right');
    await choice('menuPosition', 'left');
    await frame.locator('header.ph-fe-layout-logo-right.ph-fe-layout-menu-left').waitFor();
    const screenshotLayout = report.checks.arrangements.find(item => item.logo === 'right' && item.menu === 'left');
    assert.ok(screenshotLayout.menuRight < screenshotLayout.brandLeft, 'Right logo and left menu match the reported layout');
    for (const arrangement of report.checks.arrangements) {
        assert.deepEqual(arrangement.intersections, [], arrangement.logo + ' logo with ' + arrangement.menu + ' menu');
    }
    await choice('logoPosition', 'left');
    await choice('menuPosition', 'left');

    await panel('style');
    await byId('headerBg').fill('#214c65');
    await waitColor(frame, '--ph-fe-header-background', '#214c65');
    await byId('linkColor').fill('#303e50');
    await byId('headerMenuState').selectOption('hover');
    await byId('linkHover').fill('#355c42');
    await waitColor(frame, '--ph-fe-link-hover', '#355c42');
    const normalLink = frame.locator('header .ph-fe-link:not([data-bs-toggle]):not(.active)').first();
    await normalLink.hover();
    await frame.waitForFunction(() => {
        const link = document.querySelector('header .ph-fe-link:hover');
        return link && getComputedStyle(link).backgroundColor === 'rgb(53, 92, 66)';
    });
    await byId('headerMenuState').selectOption('active');
    await byId('linkActive').fill('#165d76');
    await waitColor(frame, '--ph-fe-link-active', '#165d76');
    await frame.waitForFunction(() => {
        const link = document.querySelector('header .ph-fe-link.active');
        return link && getComputedStyle(link).backgroundColor === 'rgb(22, 93, 118)';
    });
    await panel('style', 'linkShadowEnabled');
    await byId('linkShadowEnabled').check();
    await waitColor(frame, '--ph-fe-link-shadow', (JSON.parse(await byId('jsonOutput').textContent())).effects.link_shadow.value);
    await frame.waitForFunction(() => {
        const link = document.querySelector('header .ph-fe-link.active');
        return link && getComputedStyle(link).boxShadow !== 'none';
    });
    report.checks.activeSample = true;
    const menu = frame.locator('.ph-fe-menu-item.dropdown').first();
    await menu.locator('[data-bs-toggle="dropdown"]').click();
    await menu.locator('.dropdown-menu.show').waitFor();
    await byId('headerBg').fill('#153a58');
    await waitColor(frame, '--ph-fe-header-background', '#153a58');
    assert.equal(await menu.locator('.dropdown-menu.show').count(), 1);
    await menu.locator('[data-bs-toggle="dropdown"]').press('Escape');
    report.checks.dropdownAndLiveColor = true;

    await panel('advanced');
    await byId('marginAfterScrollEnabled').check();
    if (await byId('containerMarginAfterScrollLinked').getAttribute('aria-pressed') === 'true') await byId('containerMarginAfterScrollLinked').click();
    await byId('containerMarginAfterScrollTop').fill('6');
    await waitColor(frame, '--ph-fe-container-margin-after-scroll-top', '6px');
    await page.locator('.header-preview-options > summary').click();
    await byId('headerPreviewCondition').selectOption('50');
    await frame.waitForFunction(() => scrollY > 32 && getComputedStyle(document.querySelector('.ph-fe-header-container')).marginTop === '6px');
    assert.equal((await state(frame)).position, 'sticky');
    report.checks.afterScroll = await state(frame);
    await byId('resetPreview').click();
    assert.equal((await state(frame)).y, 0);
    await byId('headerPreviewSimulation').check();
    assert.equal(await frame.locator('#headerPreviewTopBar').count(), 1);
    await frame.evaluate(() => scrollTo({ top: 25, behavior: 'instant' }));
    assert.equal((await state(frame)).geometry[0], 55);
    await choice('headerBehavior', 'fixed');
    await frame.waitForFunction(() => getComputedStyle(document.querySelector('header.ph-fe-header')).position === 'fixed');
    assert.equal((await state(frame)).geometry[0], 0);
    report.checks.topBarSimulation = true;
    await page.locator('.header-preview-options > summary').click();
    await byId('headerPreviewSimulation').uncheck();
    assert.equal(await frame.locator('#headerPreviewTopBar').count(), 0);

    await choice('headerBehavior', 'sticky');
    await byId('animateScroll').check();
    await byId('transparentStart').check();
    await frame.locator('header.ph-fe-header-transparent-start').waitFor();
    await panel('style');
    await byId('scrolledBg').fill('#425a36');
    await waitColor(frame, '--ph-fe-scrolled-background', '#425a36');
    await page.locator('.header-preview-options > summary').click();
    await byId('headerPreviewCondition').selectOption('50');
    await frame.waitForFunction(() => document.querySelector('header.ph-fe-header').classList.contains('is-scrolled'));
    await byId('resetPreview').click();
    await page.locator('.header-preview-options > summary').press('Escape');
    report.checks.transparentAndScrolledAppearance = true;

    await panel('advanced');
    await choice('headerBehavior', 'stay');
    await frame.locator('header.ph-fe-header-position-stay').waitFor();
    for (const field of ['animateScroll', 'transparentStart', 'marginAfterScrollEnabled']) {
        assert.ok(await byId(field).isDisabled(), field + ' stays disabled when asking the header to stay in normal flow');
    }
    assert.equal(await frame.locator('header.ph-fe-header-transparent-start').count(), 0);
    const normalText = await frame.locator('header .ph-fe-brand').evaluate(element => getComputedStyle(element).color);
    assert.equal(normalText, 'rgb(16, 24, 40)');
    await frame.evaluate(() => scrollTo({ top: 160, behavior: 'instant' }));
    assert.ok((await state(frame)).geometry[0] < 0, 'Stay scrolls out of view with the page');
    await frame.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await choice('headerBehavior', 'sticky');
    await frame.locator('header.ph-fe-header-position-sticky.ph-fe-header-transparent-start').waitFor();
    assert.ok(await byId('animateScroll').isChecked());
    assert.ok(await byId('transparentStart').isChecked());
    assert.ok(await byId('marginAfterScrollEnabled').isChecked());
    report.checks.stayAndRestoreSticky = true;

    await dev('mobile');
    await panel('layout', 'containerMarginTop');
    await byId('containerMarginUnit').selectOption('px');
    await byId('containerMarginTop').fill('11');
    await waitColor(frame, '--ph-fe-container-margin-top', '11px');
    await dev('desktop');
    await waitColor(frame, '--ph-fe-container-margin-top', '24px');
    report.checks.responsiveDraft = true;

    await panel('advanced');
    await byId('headerNavigationActive').uncheck();
    await frame.locator('header.ph-fe-header.bg-body-tertiary').waitFor();
    assert.equal(await frame.locator('style[data-frontend-header-styles]').count(), 0);
    await byId('headerNavigationActive').check();
    await frame.locator('header.ph-fe-header[data-header-navigation="active"]').waitFor();
    await waitColor(frame, '--ph-fe-header-background', '#153a58');
    report.checks.activation = true;

    assert.equal(saves.length, 0);
    await publicHome.setViewportSize({ width: 1440, height: 880 });
    await publicHome.goto(origin + '/home', { waitUntil: 'load' });
    const publicColor = await publicHome.locator('header.ph-fe-header').evaluate(el => getComputedStyle(el).getPropertyValue('--ph-fe-header-background'));
    assert.notEqual(publicColor.trim(), '#153a58');
    assert.equal(await frame.evaluate(() => location.pathname), journalPath);
    report.checks.databaseUnchangedBeforeSave = true;
    await byId('saveHeaderNavigation').click();
    await page.waitForFunction(() => document.getElementById('headerNavigationSaveStatus').textContent.includes('Saved to database'));
    assert.equal(saves.length, 1);
    assert.equal(saves[0].config_json.colors.header_background, '#153a58');
    assert.equal(saves[0].config_json.sizing.container_margin_after_scroll.responsive.desktop.top, '6px');
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ pixels: report.pixels, checks: Object.keys(report.checks), draftResponses: draftStatus.length, interceptedSaves: saves.length, errors }, null, 2));
} finally {
    await writeFile(artifact('live-preview.json'), JSON.stringify({ ...report, draftStatus, errors, interceptedSaves: saves.length }, null, 2) + '\n');
    await browser.close();
}
