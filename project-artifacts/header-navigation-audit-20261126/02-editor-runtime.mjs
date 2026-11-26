import {
    choice, currentConfig, delayForPaint, editorPath, launch, openEditor, openPanel,
    origin, saveJson, scrollStage, setBoxLinked, setSides
} from './browser-support.mjs';

const { browser, page, errors, saves, setSaveResponse } = await launch();
const checks = [];
const byId = id => page.locator('#' + id);
const config = () => currentConfig(page);
const style = (selector, ...names) => page.locator(selector).first().evaluate((element, keys) => {
    const computed = getComputedStyle(element);
    return Object.fromEntries(keys.map(key => [key, computed.getPropertyValue(key)]));
}, names);
const check = (name, pass, actual = null) => checks.push({ name, pass, actual });
const values = async box => Promise.all(['Top', 'Right', 'Bottom', 'Left'].map(s => byId(box + s).inputValue()));
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const top = () => scrollStage(page, 0);
const chooseDevice = name => page.locator(`[data-preview-device="${name}"]`).click();
const status = () => byId('headerNavigationSaveStatus').innerText();
const settleStatus = text => page.waitForFunction(value => document.querySelector('#headerNavigationSaveStatus').textContent.includes(value), text);

async function group(name, action) {
    try {
        await action();
    } catch (error) {
        checks.push({ name, pass: null, error: error.message });
    }
}

try {
    const preview = await openEditor(page);
    const menuLinks = page.locator('#headerInner .header-menu > li > a');
    const defaultStatus = await status();
    const initialActivation = await byId('headerNavigationActive').isChecked();
    check('Load real menu labels and dropdown indicators', preview.status === 200
        && equal(await menuLinks.allTextContents(), preview.items.map(item => item.label))
        && await page.locator('#headerInner .menu-dropdown-indicator').count() === preview.items.filter(item => item.hasDropdown && item.hasArrow).length,
    { status: preview.status, items: preview.items.length });

    await group('Tab keyboard navigation and clean device switch', async () => {
        await chooseDevice('tablet');
        await chooseDevice('mobile');
        await chooseDevice('desktop');
        const currentStatus = await status();
        check('Device changes do not mark settings dirty', !currentStatus.includes('Unsaved'), [defaultStatus, currentStatus]);
        const tab = page.locator('[data-inspector-tab="layout"]');
        await tab.focus();
        await tab.press('ArrowRight');
        check('Arrow navigation changes inspector tab', await page.locator('[data-inspector-tab="style"]').getAttribute('aria-selected') === 'true');
        await openPanel(page, 'layout');
    });

    await group('Arrangement options', async () => {
        const expected = [
            ['layout-left', 'layout-menu-center', 'layout-right'],
            ['layout-logo-center-menu-left', 'layout-center', 'layout-logo-center-menu-right'],
            ['layout-left', 'layout-menu-center', 'layout-right']
        ];
        const positions = ['left', 'center', 'right'];
        for (const [row, logo] of positions.entries()) {
            for (const [col, menu] of positions.entries()) {
                await choice(page, 'logoPosition', logo);
                await choice(page, 'menuPosition', menu);
                const layout = (await config()).layout;
                const classes = await byId('headerInner').getAttribute('class');
                check(`Layout ${logo} logo / ${menu} menu`, layout.logo_position === logo && layout.menu_position === menu
                    && classes.split(' ').includes(expected[row][col])
                    && await menuLinks.count() === preview.items.length
                    && layout.logo_between_menu === (logo === 'center' && menu === 'center'), { classes, layout });
            }
        }
        await choice(page, 'logoPosition', 'left');
        await choice(page, 'menuPosition', 'left');
        await choice(page, 'containerMode', 'container');
        const boxed = await style('#headerContainer', 'width');
        await choice(page, 'containerMode', 'fluid');
        const fluid = await style('#headerContainer', 'width');
        check('Container and Fluid change preview width', parseFloat(fluid.width) > parseFloat(boxed.width), { boxed, fluid });
        await openPanel(page, 'advanced');
        await choice(page, 'headerBehavior', 'sticky');
        await byId('animateScroll').check();
        await byId('transparentStart').uncheck();
        await top();
        await openPanel(page, 'layout');
        await byId('innerBg').check();
        const innerBg = await style('#headerContainer', 'background-color');
        await byId('innerBg').uncheck();
        const outerBg = await style('#siteHeader', 'background-color');
        check('Background follows container toggle changes paint target',
            innerBg['background-color'] === outerBg['background-color'] && outerBg['background-color'] !== 'rgba(0, 0, 0, 0)',
            { innerBg, outerBg });
        await byId('innerBg').check();
    });

    await group('Sizing and responsive controls', async () => {
        await openPanel(page, 'layout', '#headerHeight');
        const height = byId('headerHeight');
        const steppers = async (target, delta) => page.locator(`[data-stepper-target="${target}"][data-stepper-delta="${delta}"], [data-box-stepper-target="${target}"][data-box-stepper-delta="${delta}"]`).click();
        const stepInputs = await page.locator('[data-stepper-delta="1"], [data-box-stepper-delta="1"]').count();
        await byId('headerHeightUnit').selectOption('px');
        await height.fill('91');
        await steppers('headerHeight', 1);
        const px = await style('#headerInner', 'min-height');
        await steppers('headerHeight', -1);
        check('Height plus/minus updates the preview and input', px['min-height'] === '92px' && await height.inputValue() === '91', { stepInputs, px });
        await byId('headerHeightUnit').selectOption('rem');
        await height.fill('6');
        const rem = await style('#headerInner', 'min-height');
        check('Height 6rem is accepted and applied in preview', (await config()).sizing.height === '6rem' && parseFloat(rem['min-height']) < 120, rem);
        await byId('headerHeightUnit').selectOption('px');
        await height.fill('92');

        await choice(page, 'linkShape', 'default');
        for (const [box, css, key, selector] of [
            ['headerRadius', 'border-radius', 'header_radius', '#headerContainer'],
            ['headerPadding', 'padding', 'header_padding', '#headerInner'],
            ['navRadius', 'border-radius', 'link_radius', '#headerInner .header-menu a'],
            ['containerMargin', 'margin-top', 'container_margin', '#headerContainer']
        ]) {
            await setBoxLinked(page, box, true);
            await byId(box + 'Unit').selectOption('px');
            await byId(box + 'Top').fill('9');
            await steppers(box + 'Top', 1);
            const linked = await values(box);
            await setBoxLinked(page, box, false);
            await setSides(page, box, [13, 14, 15, 16]);
            const desktopStyle = await style(selector, css);
            const desktop = (await config()).sizing[key].responsive.desktop;
            const trigger = page.locator(`[data-responsive-control="${box}"] [data-responsive-trigger]`);
            await trigger.click();
            const menu = page.locator(`[data-responsive-control="${box}"] [data-responsive-mode="tablet"]`);
            await menu.click();
            await byId(box + 'Unit').selectOption('em');
            await byId(box + 'Top').fill('2');
            const tablet = (await config()).sizing[key].responsive.tablet;
            await chooseDevice('mobile');
            await byId(box + 'Unit').selectOption('pt');
            await byId(box + 'Top').fill('3');
            const mobile = (await config()).sizing[key].responsive.mobile;
            await chooseDevice('desktop');
            const restored = await values(box);
            check(`${box} link, stepper, unit, device profiles and live CSS`,
                equal(linked, ['10', '10', '10', '10']) && desktop.top === '13px'
                && tablet.top === '2em' && mobile.top === '3pt' && equal(restored, ['13', '14', '15', '16'])
                && desktopStyle[css].startsWith('13px'), { linked, desktopStyle, desktop, tablet, mobile, restored });
        }
        await choice(page, 'linkShape', 'leaf');
        await choice(page, 'leafDirection', 'forward');
        const forward = await style('#headerInner .header-menu a', 'border-radius');
        await choice(page, 'leafDirection', 'reverse');
        const reverse = await style('#headerInner .header-menu a', 'border-radius');
        await choice(page, 'linkShape', 'default');
        const restoredDefault = await style('#headerInner .header-menu a', 'border-radius');
        check('Leaf Forward and Reverse apply distinct presets and restore Default',
            forward['border-radius'] !== reverse['border-radius'] && restoredDefault['border-radius'] === '13px 14px 15px 16px',
            { forward, reverse, restoredDefault });
    });

    await group('Appearance, color picker and active link shadow', async () => {
        await openPanel(page, 'style');
        await byId('headerBg').fill('#123456');
        await byId('headerText').fill('#213456');
        await byId('linkColor').fill('#314567');
        const normalLink = '#headerInner .header-menu > li > a:not(.is-active)';
        const normal = {
            header: await style('#headerContainer', 'background-color'),
            logo: await style('#headerInner .header-logo', 'color'),
            link: await style(normalLink, 'color')
        };
        check('Header background, text and normal link text render', normal.header['background-color'] === 'rgb(18, 52, 86)'
            && normal.logo.color === 'rgb(33, 52, 86)' && normal.link.color === 'rgb(49, 69, 103)', normal);
        const swatch = page.locator('.clr-field').filter({ has: byId('headerBg') }).locator('button');
        const swatchRect = await swatch.boundingBox();
        const pointerTarget = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.tagName,
            { x: swatchRect.x + swatchRect.width / 2, y: swatchRect.y + swatchRect.height / 2 });
        await page.mouse.click(swatchRect.x + swatchRect.width / 2, swatchRect.y + swatchRect.height / 2);
        const pointerOpens = await page.locator('#clr-picker').isVisible();
        if (!pointerOpens) await swatch.press('Space');
        const keyboardOpens = await page.locator('#clr-picker').isVisible();
        check('Color picker opens when the visible swatch is clicked', pointerOpens, { pointerTarget, keyboardOpens });
        await page.keyboard.press('Escape');
        if (await page.locator('#clr-picker').isVisible()) await byId('headerMenuState').click();

        for (const [mode, sample, cssColor] of [['active', '#223344', 'rgb(34, 51, 68)'],
            ['hover', '#335577', 'rgb(51, 85, 119)'], ['focus', '#446688', 'rgb(68, 102, 136)']]) {
            await byId('headerMenuState').selectOption(mode);
            const name = 'link' + mode[0].toUpperCase() + mode.slice(1);
            const match = byId(name + 'BorderLinked');
            if (await match.getAttribute('aria-pressed') !== 'true') await match.click();
            await byId(name).fill(sample);
            const linked = { disabled: await byId(name + 'Border').isDisabled(), color: await byId(name + 'Border').inputValue() };
            await match.click();
            await byId(name + 'Border').fill('#861234');
            const target = mode === 'active' ? '#headerInner .header-menu a.is-active' : normalLink;
            if (mode === 'hover') await page.locator(target).first().hover();
            if (mode === 'focus') {
                // Commit the form input change before entering the preview, which replaces the links on updates.
                await byId(name + 'Border').press('Tab');
                await page.mouse.move(5, 5);
                await page.locator('#headerInner .header-menu a.is-active').focus();
                await page.keyboard.press('Tab');
            }
            const result = await style(target, 'background-color', 'border-top-color');
            check(`Menu ${mode} renders its selected colors and linked/unlinked border`,
                linked.disabled && linked.color === sample && result['background-color'] === cssColor && result['border-top-color'] === 'rgb(134, 18, 52)',
                { linked, result });
            await page.mouse.move(5, 5);
        }
        await openPanel(page, 'style', '#linkShadowEnabled');
        await byId('linkShadowEnabled').check();
        await byId('linkShadowUnit').selectOption('px');
        for (const [name, value] of [['X', '2'], ['Y', '3'], ['Blur', '8'], ['Spread', '1'], ['Color', '#12345680']]) {
            await byId('linkShadow' + name).fill(value);
        }
        await byId('linkShadowInset').check();
        const activeShadow = await style('#headerInner .header-menu a.is-active', 'box-shadow');
        const inactiveShadow = await style(normalLink, 'box-shadow');
        check('Shadow position, blur, spread, color and inset apply to the active link only',
            activeShadow['box-shadow'].includes('2px 3px 8px 1px inset') && inactiveShadow['box-shadow'] === 'none'
            && (await config()).effects.link_shadow.value === 'inset 2px 3px 8px 1px #12345680', { activeShadow, inactiveShadow });
        await byId('linkShadowEnabled').uncheck();
        check('Disabling shadow clears active effect', (await style('#headerInner .header-menu a.is-active', 'box-shadow'))['box-shadow'] === 'none');
        await byId('linkShadowEnabled').check();
    });

    await group('Behavior and scroll preview', async () => {
        await openPanel(page, 'advanced');
        await choice(page, 'headerBehavior', 'stay');
        check('Stay disables animation and transparency controls', await byId('animateScroll').isDisabled() && await byId('transparentStart').isDisabled());
        await choice(page, 'headerBehavior', 'sticky');
        await byId('animateScroll').check();
        await byId('transparentStart').check();
        await choice(page, 'transparentColorMode', 'auto');
        await top();
        const auto = await style('#headerInner .header-logo', 'color');
        check('Transparent Auto sets readable white header text and hides custom inputs', auto.color === 'rgb(255, 255, 255)'
            && !(await byId('transparentCustomFields').isVisible()), auto);
        await choice(page, 'transparentColorMode', 'custom');
        for (const [name, value] of [['Text', '#bbccee'], ['Hover', '#ef0102'], ['Focus', '#8cd111'], ['Active', '#5010a0']]) {
            await byId('transparent' + name).fill(value);
        }
        const custom = (await config()).colors.transparent;
        const customLogo = await style('#headerInner .header-logo', 'color');
        const customActive = await style('#headerInner .header-menu a.is-active', 'background-color');
        check('Transparent Custom stores all four colors and applies them before scroll',
            custom.header_text === '#bbccee' && custom.hover === '#ef0102' && custom.focus === '#8cd111'
            && custom.active === '#5010a0' && customLogo.color === 'rgb(187, 204, 238)'
            && customActive['background-color'] === 'rgb(80, 16, 160)', { custom, customLogo, customActive });

        await openPanel(page, 'style');
        await byId('scrolledBg').fill('#345678');
        const options = page.locator('.header-preview-options > summary');
        await options.click();
        await byId('headerPreviewCondition').selectOption('50');
        await page.waitForFunction(() => document.querySelector('#siteHeader').classList.contains('is-scrolled'));
        await delayForPaint(page);
        const after = await style('#headerContainer', 'background-color');
        check('After scroll preview applies after-scroll color', after['background-color'] === 'rgb(52, 86, 120)', after);
        await byId('resetPreview').click();
        await page.waitForFunction(() => document.querySelector('#deviceStage').scrollTop === 0);
        check('Reset returns scroll and state to Page top', !(await byId('siteHeader').getAttribute('class')).includes('is-scrolled')
            && await byId('headerPreviewCondition').inputValue() === '0');
        await options.press('Escape');
        check('Escape closes Preview options', !await byId('headerPreviewCondition').isVisible());

        const stage = await byId('deviceStage').boundingBox();
        await page.mouse.move(stage.x + stage.width * .75, stage.y + stage.height / 2);
        await page.mouse.wheel(0, 210);
        await page.waitForFunction(() => document.querySelector('#deviceStage').scrollTop > 32);
        check('Physical wheel reaches after-scroll state',
            (await byId('siteHeader').getAttribute('class')).includes('is-scrolled') && await byId('headerPreviewCondition').inputValue() === '50');

        await byId('scrolledBg').fill('#11223300');
        await scrollStage(page, 150);
        const alphaZero = await style('#headerContainer', 'background-color', 'box-shadow');
        check('Zero-alpha after-scroll color also removes header shadow',
            alphaZero['background-color'] === 'rgba(17, 34, 51, 0)' && alphaZero['box-shadow'] === 'none', alphaZero);
        await byId('scrolledBg').fill('#00000000');
        await top();
        await openPanel(page, 'advanced');
        await byId('transparentStart').uncheck();
        const baseShadow = await style('#headerContainer', 'box-shadow');
        check('Transparent after-scroll color preserves regular top-state shadow',
            baseShadow['box-shadow'] !== 'none', baseShadow);

        await byId('transparentStart').check();
        await byId('animateScroll').uncheck();
        const disabledPreview = (await config()).behavior;
        check('Disabling scroll animation disables transparency in editor',
            await byId('transparentStart').isDisabled() && !(await byId('siteHeader').getAttribute('class')).includes('is-transparent'),
            disabledPreview);
        await byId('animateScroll').check();
        await byId('transparentStart').uncheck();
        await openPanel(page, 'style');
        await byId('scrolledBg').fill('#345678');
    });

    await group('Preview mobile navigation', async () => {
        const dropdown = page.locator('#headerInner .header-menu a.has-dropdown').first();
        if (await dropdown.count()) {
            await dropdown.click();
            const children = await page.locator('#siteHeader .dropdown-menu.show .dropdown-item:visible').count();
            check('Desktop dropdown can preview submenu content', children > 0 && await dropdown.getAttribute('aria-expanded') === 'true',
                { arrows: await page.locator('#siteHeader .menu-dropdown-indicator').count(), children });
            if (children > 0) {
                await dropdown.press('Escape');
                check('Escape closes the desktop preview dropdown', await dropdown.getAttribute('aria-expanded') === 'false');
            }
        }
        await top();
        await chooseDevice('mobile');
        const trigger = page.locator('#headerInner .hamburger');
        await trigger.click();
        if (await trigger.getAttribute('aria-expanded') === 'true') {
            await page.locator('#headerPreviewMobileMenu.show').waitFor({ state: 'visible' });
        }
        const afterClick = { expanded: await trigger.getAttribute('aria-expanded'),
            visibleMenus: await page.locator('#headerInner .header-menu:visible').count() };
        check('Mobile hamburger opens the preview navigation', afterClick.expanded === 'true' && afterClick.visibleMenus > 0, afterClick);
        await openPanel(page, 'layout');
        await choice(page, 'logoPosition', 'center');
        await choice(page, 'menuPosition', 'center');
        const visible = await trigger.isVisible();
        check('Split center layout renders a mobile hamburger', visible, { visible });
        await choice(page, 'logoPosition', 'left');
        await choice(page, 'menuPosition', 'left');
        await chooseDevice('desktop');
    });

    await group('Configuration JSON, activation and save lifecycle', async () => {
        await openPanel(page, 'advanced', '#jsonOutput');
        check('Configuration accordion exposes current JSON', await byId('jsonOutput').isVisible()
            && (await config()).behavior.position === 'sticky');
        await byId('headerNavigationActive').uncheck();
        await settleStatus('Unsaved changes');
        setSaveResponse(() => ({ status: 500, json: { success: false, message: 'QA simulated failure' } }));
        await byId('saveHeaderNavigation').click();
        await settleStatus('QA simulated failure');
        check('Save handles failure and re-enables save', await byId('saveHeaderNavigation').isEnabled() && saves.length === 1);
        await page.getByRole('link', { name: 'Cancel' }).click();
        check('Dirty Cancel opens confirmation', await byId('headerEditorExitDialog').isVisible());
        await byId('headerEditorKeepEditing').click();
        check('Keep editing retains changes', !await byId('headerEditorExitDialog').isVisible() && !await byId('headerNavigationActive').isChecked());
        await page.getByRole('link', { name: 'Back to CMS' }).click();
        check('Dirty Back to CMS opens same confirmation', await byId('headerEditorExitDialog').isVisible());
        await byId('headerEditorKeepEditing').click();
        const payload = { is_active: false, config_json: await config() };
        setSaveResponse(sent => ({ status: 200, json: { success: true, data: sent } }));
        await byId('saveHeaderNavigation').click();
        await settleStatus('Saved to database');
        check('Save success posts complete configuration and activation state',
            saves.length === 2 && equal(saves.at(-1), payload) && await byId('saveHeaderNavigation').isEnabled(),
            { interceptedRequests: saves.length, sentActive: saves.at(-1)?.is_active });
        await saveJson('02-payload.json', saves.at(-1));
        await page.getByRole('link', { name: 'Cancel' }).click();
        await page.waitForURL(url => url.pathname === '/awesome_admin');
        check('Clean Cancel returns to Awesome Admin after successful Save', !new URL(page.url()).pathname.includes(editorPath));

        await openEditor(page);
        await openPanel(page, 'advanced');
        const active = byId('headerNavigationActive');
        await active.setChecked(!await active.isChecked());
        await page.getByRole('link', { name: 'Back to CMS' }).click();
        await byId('headerEditorDiscard').click();
        await page.waitForURL(url => url.pathname === '/awesome_admin');
        check('Leave without saving returns to Awesome Admin without additional POST', saves.length === 2);
        await openEditor(page);
        check('Real editor activation matches original after both intercepted saves', await active.isChecked() === initialActivation);
    });
} finally {
    await saveJson('02-editor-runtime.json', { browser: browser.version(), checks, errors });
    console.log(JSON.stringify({ total: checks.length, pass: checks.filter(item => item.pass).length,
        findings: checks.filter(item => item.pass !== true), errors }, null, 2));
    await browser.close();
}
