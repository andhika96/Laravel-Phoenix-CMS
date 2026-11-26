import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { choice, currentConfig, delayForPaint, launch, openEditor, openPanel, scrollStage, setBoxLinked } from '../header-navigation-full-reaudit-20261126/browser-support.mjs';
import { readHeader } from '../header-navigation-full-reaudit-20261126/header-observation.mjs';

const saveJson = (name, value) => writeFile(new URL(name, import.meta.url), JSON.stringify(value, null, 2) + '\n');

const { browser, page, errors, saves, setSaveResponse } = await launch({ width: 1700, height: 910 });
const run = process.argv[2] ?? 'baseline';
const checks = [];
const samples = [];
const covered = new Set();
const sides = ['Top', 'Right', 'Bottom', 'Left'];
const modes = ['desktop', 'tablet', 'mobile'];
const byId = id => page.locator('#' + id);
const optionSummary = page.locator('.header-preview-options > summary');
const editor = selector => page.locator('#headerNavigationEditor ' + selector);
const choose = (control, value) => choice(page, control, value);
const panel = (name, field) => openPanel(page, name, field ? '#' + field : undefined);
const field = (id, value) => byId(id).fill(String(value));
const select = (id, value) => byId(id).selectOption(value);
const check = (name, pass, detail) => checks.push({ name, pass: Boolean(pass), detail });
const touch = (...ids) => ids.forEach(id => covered.add(id));
const device = name => page.locator('[data-preview-device="' + name + '"]').click();
const status = () => byId('headerNavigationSaveStatus').innerText();
const settleStatus = text => page.waitForFunction(value => document.getElementById('headerNavigationSaveStatus').textContent.includes(value), text);
let frame;

async function settle() {
    await sleep(95);
    await page.locator('#headerPreviewPage[data-preview-state="ready"]').waitFor();
    await delayForPaint(frame);
}

async function capture(name, ids = []) {
    await settle();
    // Color transitions are useful in the app but need to finish before comparing the two canvases.
    await frame.evaluate(async () => {
        const transitions = document.querySelector('header.ph-fe-header').getAnimations({ subtree: true });
        await Promise.allSettled(transitions.map(animation => animation.finished));
    });
    const observation = await frame.evaluate(readHeader);
    const payload = await page.evaluate(() => structuredClone(headerNavigationPayload()));
    samples.push({ name, controls: ids, payload, observation });
    touch(...ids);
    return observation;
}

async function varCheck(name, ids, key, expected) {
    const observed = await capture(name, ids);
    check(name, observed.variables['--ph-fe-' + key] === expected, {
        expected, observed: observed.variables['--ph-fe-' + key],
    });
    return observed;
}

async function section(name, task) {
    try { await task(); }
    catch (error) { checks.push({ name, pass: false, error: String(error.message) }); }
}

async function optionsOpen(open = true) {
    if ((await optionSummary.evaluate(summary => summary.parentElement.open)) !== open) await optionSummary.click();
}

async function stepper(id) {
    const get = delta => page.locator(`[data-stepper-target="${id}"][data-stepper-delta="${delta}"], [data-box-stepper-target="${id}"][data-box-stepper-delta="${delta}"]`);
    const previous = Number(await byId(id).inputValue());
    const step = Number(await byId(id).getAttribute('step')) || 1;
    await get(1).click();
    const added = Number(await byId(id).inputValue());
    await get(-1).click();
    check('Stepper ' + id, Math.abs(added - previous - step) < .001 && Number(await byId(id).inputValue()) === previous);
}

async function localDevice(box, name) {
    const scope = page.locator('[data-responsive-control="' + box + '"]');
    await scope.locator('[data-responsive-trigger]').click();
    await scope.locator('[data-responsive-mode="' + name + '"]').click();
    return scope;
}

async function testBox(box, key, variable, distinct, afterScroll = false) {
    await device('desktop');
    await setBoxLinked(page, box, false);
    await select(box + 'Unit', 'px');
    const fields = distinct.map((_, index) => box + sides[index]);
    for (const [index, id] of fields.entries()) {
        await field(id, distinct[index]);
        await stepper(id);
        const configured = (await currentConfig(page)).sizing[key].responsive.desktop[sides[index].toLowerCase()];
        const expected = distinct[index] + 'px';
        check(id + ' saves independently', configured === expected, { configured, expected });
        if (afterScroll || box === 'containerMargin') {
            await varCheck(id + ' displayed', [id], variable + '-' + sides[index].toLowerCase(), expected);
        }
    }
    if (!afterScroll && box !== 'containerMargin') {
        await varCheck(box + ' CSS for all four sides', fields, variable, distinct.map(value => value + 'px').join(' '));
    }
    await setBoxLinked(page, box, true);
    await field(box + 'Top', 9);
    check(box + ' link synchronizes all sides',
        (await Promise.all(fields.map(id => byId(id).inputValue()))).every(value => value === '9'));
    touch(box + 'Linked');
    await setBoxLinked(page, box, false);
    for (const [index, id] of fields.entries()) await field(id, distinct[index]);
    await localDevice(box, 'tablet');
    await select(box + 'Unit', 'em');
    await field(box + 'Top', 1);
    let current = await capture(box + ' Tablet unit and local device selector', [box + 'Unit', 'deviceMode']);
    check(box + ' Tablet profile', current.viewport[0] === 820 &&
        (await currentConfig(page)).sizing[key].responsive.tablet.top === '1em');
    await localDevice(box, 'mobile');
    await select(box + 'Unit', 'pt');
    await field(box + 'Top', 6);
    current = await capture(box + ' Mobile unit and local device selector', [box + 'Unit']);
    check(box + ' Mobile profile', current.viewport[0] === 430 &&
        (await currentConfig(page)).sizing[key].responsive.mobile.top === '6pt');
    await device('desktop');
    check(box + ' Desktop values survived both device changes',
        (await Promise.all(fields.map(id => byId(id).inputValue()))).join(',') === distinct.join(','));
    await capture(box + ' Desktop profile restored', fields);
}

try {
    frame = await openEditor(page);
    assert.ok(frame);
    const initial = await currentConfig(page);
    const initialActive = await byId('headerNavigationActive').isChecked();
    const inventory = await editor('input[id], select[id]').evaluateAll(fields => fields.map(field => field.id));
    const segments = await editor('.segmented[data-control]').evaluateAll(nodes => nodes.map(node => node.dataset.control));
    const linkedButtons = await editor('button.box-link-toggle[id]').evaluateAll(nodes => nodes.map(node => node.id));
    await section('Kanvas dan toolbar', async () => {
        check('Hero hutan dan isi journal lama', await frame.locator('.header-preview-hero h1').innerText() === 'Room for bigger ideas.' &&
            await frame.locator('.header-preview-note').count() === 3 && await frame.locator('.header-preview-journal-footer').count() === 1 &&
            await frame.locator('.splide, #ph-app-coverimage').count() === 0);
        check('Top bar is opt-in', !await byId('headerPreviewSimulation').isChecked() &&
            await frame.locator('#headerPreviewTopBar').count() === 0);
        await optionsOpen();
        await byId('headerPreviewSimulation').uncheck();
        check('Simulation can be turned off', await frame.locator('#headerPreviewTopBar').count() === 0);
        touch('headerPreviewSimulation');
        await optionSummary.press('Escape');
        check('Escape closes options and restores its keyboard focus',
            !await byId('headerPreviewCondition').isVisible() && await optionSummary.evaluate(el => document.activeElement === el));
        for (const [name, width] of [['tablet', 820], ['mobile', 430], ['desktop', 1440]]) {
            await device(name);
            await frame.waitForFunction(value => innerWidth === value, width);
            check('Toolbar ' + name, (await byId('deviceMode').inputValue()) === name &&
                (await byId('previewScaleStatus').innerText()).includes(width + 'px'));
        }
        check('Changing preview width alone leaves settings clean', !(await status()).includes('Unsaved'));
        const layoutTab = editor('[data-inspector-tab="layout"]');
        await layoutTab.focus();
        await layoutTab.press('ArrowRight');
        check('Arrow key selects Appearance tab', await editor('[data-inspector-tab="style"]').getAttribute('aria-selected') === 'true');
    });

    if (!initialActive) await byId('headerNavigationActive').check();
    await section('Layout dan sizing', async () => {
        await panel('advanced');
        await choose('headerBehavior', 'sticky');
        await byId('animateScroll').check();
        await byId('transparentStart').uncheck();
        await panel('layout');
        for (const logo of ['left', 'center', 'right']) for (const menu of ['left', 'center', 'right']) {
            await choose('logoPosition', logo);
            await choose('menuPosition', menu);
            const observed = await capture('Logo ' + logo + ', menu ' + menu, ['logoPosition', 'menuPosition']);
            const collision = await frame.evaluate(() => {
                const brand = document.querySelector('.ph-fe-brand').getBoundingClientRect();
                return [...document.querySelectorAll('header .ph-fe-link')].some(link => {
                    const box = link.getBoundingClientRect();
                    return box.left < brand.right && box.right > brand.left && box.top < brand.bottom && box.bottom > brand.top;
                });
            });
            check('Layout ' + logo + '/' + menu, observed.classes.includes('ph-fe-layout-logo-' + logo) &&
                observed.classes.includes('ph-fe-layout-menu-' + menu) && !collision);
        }
        await choose('logoPosition', 'left');
        await choose('menuPosition', 'left');
        await choose('containerMode', 'container');
        await capture('Container layout', ['containerMode']);
        const contained = await frame.locator('.ph-fe-header-container').evaluate(el => el.offsetWidth);
        await choose('containerMode', 'fluid');
        await capture('Fluid layout', ['containerMode']);
        check('Fluid expands the container', await frame.locator('.ph-fe-header-container').evaluate(el => el.offsetWidth) > contained);
        for (const enabled of [true, false, true]) {
            await byId('innerBg').setChecked(enabled);
            const observed = await capture('Background follows container ' + enabled, ['innerBg']);
            check('Correct paint target for background follows container ' + enabled,
                observed.styles.outer[0] === (enabled ? 'rgba(0, 0, 0, 0)' : observed.styles.inner[0]) ||
                (!enabled && observed.styles.inner[0] === 'rgba(0, 0, 0, 0)' && observed.styles.outer[0] !== observed.styles.inner[0]));
        }
        await panel('layout', 'headerHeight');
        for (const [unit, value, expected] of [['px', 92, '92px'], ['%', 12, '12dvh'], ['em', 6, '6em'], ['rem', 5, '5rem'], ['pt', 60, '60pt']]) {
            await select('headerHeightUnit', unit);
            await field('headerHeight', value);
            await varCheck('Height ' + unit, ['headerHeight', 'headerHeightUnit'], 'header-height', expected);
        }
        await select('headerHeightUnit', 'px');
        await field('headerHeight', 92);
        await stepper('headerHeight');
        await testBox('headerRadius', 'header_radius', 'header-radius', [12, 13, 14, 15]);
        await testBox('headerPadding', 'header_padding', 'header-padding', [6, 8, 10, 12]);
        await testBox('navRadius', 'link_radius', 'link-radius', [2, 3, 4, 5]);
        await testBox('containerMargin', 'container_margin', 'container-margin', [20, 16, 12, 8]);
        await choose('linkShape', 'leaf');
        await choose('leafDirection', 'forward');
        const forward = await capture('Leaf Forward', ['linkShape', 'leafDirection']);
        await choose('leafDirection', 'reverse');
        const reverse = await capture('Leaf Reverse', ['leafDirection']);
        await choose('linkShape', 'default');
        const restored = await capture('Default link shape', ['linkShape']);
        check('Leaf directions and Default radius profiles', forward.variables['--ph-fe-link-radius'] !== reverse.variables['--ph-fe-link-radius'] &&
            restored.variables['--ph-fe-link-radius'] === '2px 3px 4px 5px');
    });

    await section('Appearance', async () => {
        await panel('style');
        for (const [id, key, color] of [
            ['headerBg','header-background','#173b5e'], ['headerText','header-text','#152733'],
            ['linkColor','link-color','#345678'], ['scrolledBg','scrolled-background','#abcdee'],
        ]) {
            await field(id, color);
            await varCheck(id, [id], key, color);
        }
        const swatch = page.locator('.clr-field').filter({ has: byId('headerBg') }).locator('button');
        // Coloris paints the swatch above the input and intentionally passes pointer events to it.
        await swatch.scrollIntoViewIfNeeded();
        const swatchBox = await swatch.boundingBox();
        await page.mouse.click(swatchBox.x + swatchBox.width / 2, swatchBox.y + swatchBox.height / 2);
        check('Coloris opens through the visible swatch', await byId('clr-picker').isVisible());
        await byId('clr-picker').locator('.clr-swatches button').nth(2).click();
        await varCheck('Selecting a preset color updates the canvas', ['headerBg'], 'header-background', '#273142');
        await page.keyboard.press('Escape');
        for (const [state, name, color, rgb] of [
            ['active','linkActive','#234567','rgb(35, 69, 103)'],
            ['hover','linkHover','#345678','rgb(52, 86, 120)'],
            ['focus','linkFocus','#456789','rgb(69, 103, 137)'],
        ]) {
            await select('headerMenuState', state);
            const border = byId(name + 'Border');
            const linked = byId(name + 'BorderLinked');
            if ((await linked.getAttribute('aria-pressed')) !== 'true') await linked.click();
            await field(name, color);
            await varCheck(state + ' linked background and border', [name, 'headerMenuState', name + 'BorderLinked'], 'link-' + state + '-border', color);
            check(state + ' linked border disabled', await border.isDisabled() && await border.inputValue() === color);
            await linked.click();
            await field(name + 'Border', '#775533');
            await varCheck(state + ' independent border', [name + 'Border'], 'link-' + state + '-border', '#775533');
            const target = frame.locator(state === 'active' ? '.ph-fe-link.active' : '.ph-fe-link:not(.active):not([data-bs-toggle])').first();
            if (state === 'hover') await target.hover();
            if (state === 'focus') await target.focus();
            await frame.waitForFunction(([stateName, color]) => {
                const target = document.querySelector(stateName === 'active' ? '.ph-fe-link.active' : '.ph-fe-link:' + stateName);
                return target && getComputedStyle(target).backgroundColor === color && getComputedStyle(target).borderTopColor === 'rgb(119, 85, 51)';
            }, [state, rgb]);
            check(state + ' paints the selected background and independent border', true);
            await target.evaluate(element => element.blur());
            await page.mouse.move(2, 2);
        }
        await select('headerMenuState', 'normal');
        check('Normal restores the foreground-only field', await byId('linkColor').isVisible());
        await panel('style', 'linkShadowEnabled');
        await byId('linkShadowEnabled').check();
        await select('linkShadowUnit', 'px');
        for (const [suffix, value] of [['X', 2], ['Y', 3], ['Blur', 8], ['Spread', 1]]) {
            const id = 'linkShadow' + suffix;
            await field(id, value);
            await stepper(id);
            await capture(id, [id]);
        }
        await field('linkShadowColor', '#12345680');
        await byId('linkShadowInset').check();
        await varCheck('Active shadow values', ['linkShadowEnabled', 'linkShadowColor', 'linkShadowInset', 'linkShadowUnit'],
            'link-shadow', 'inset 2px 3px 8px 1px #12345680');
        check('Active shadow visibly renders', (await frame.locator('.ph-fe-link.active').first().evaluate(el => getComputedStyle(el).boxShadow)).includes('2px 3px 8px 1px inset'));
        await select('linkShadowUnit', 'em');
        await varCheck('Shadow unit changes all lengths', ['linkShadowUnit'], 'link-shadow', 'inset 2em 3em 8em 1em #12345680');
        await byId('linkShadowEnabled').uncheck();
        await varCheck('Shadow disabled', ['linkShadowEnabled'], 'link-shadow', 'none');
    });

    await section('Behavior dan scroll', async () => {
        await panel('advanced');
        await choose('headerBehavior', 'sticky');
        await field('stickyOffsetTop', 17);
        await stepper('stickyOffsetTop');
        await varCheck('Sticky Offset', ['stickyOffsetTop'], 'sticky-offset-top', '17px');
        await byId('animateScroll').check();
        await byId('transparentStart').check();
        await choose('transparentColorMode', 'auto');
        await varCheck('Transparent Auto', ['animateScroll', 'transparentStart', 'transparentColorMode'], 'transparent-header-text', '#ffffff');
        check('Auto hides the Custom fields', !await byId('transparentCustomFields').isVisible());
        await choose('transparentColorMode', 'custom');
        for (const [suffix, key, color] of [['Text','header-text','#e1efff'], ['Hover','hover','#123a5b'],
            ['Focus','focus','#29476a'], ['Active','active','#382174']]) {
            const id = 'transparent' + suffix;
            await field(id, color);
            await varCheck('Transparent Custom ' + suffix, [id], 'transparent-' + key, color);
        }
        await optionsOpen();
        await select('headerPreviewCondition', '50');
        await frame.waitForFunction(() => scrollY > 32);
        const scrolled = await capture('After scroll', ['headerPreviewCondition', 'headerBehavior']);
        check('Sticky after scroll uses configured 17px and inner background without outside blur',
            scrolled.top === 17 && scrolled.styles.outer[1] === 'none' && scrolled.styles.inner[0] === 'rgb(171, 205, 238)', scrolled.styles);
        await optionsOpen(false);
        await byId('marginAfterScrollEnabled').uncheck();
        await varCheck('After-scroll margin inherits the initial margin', ['marginAfterScrollEnabled'], 'container-margin-top', '20px');
        await byId('marginAfterScrollEnabled').check();
        await testBox('containerMarginAfterScroll','container_margin_after_scroll','container-margin-after-scroll',[4, 5, 6, 7],true);
        let current = await capture('Sticky custom after-scroll margin');
        check('Custom after-scroll margin has physical effect', current.styles.inner[2] && current.styles.inner[3] === '4px', current.styles);
        await byId('animateScroll').uncheck();
        current = await capture('After-scroll margin with animation off', ['animateScroll']);
        check('Turning off animation preserves the margin switch and disables transparency',
            !current.classes.includes('is-scrolled') && current.classes.includes('is-after-scroll') &&
            current.styles.inner[3] === '4px' && await byId('transparentStart').isDisabled());
        await byId('animateScroll').check();
        await choose('headerBehavior', 'fixed');
        current = await capture('Fixed after scroll', ['headerBehavior']);
        check('Fixed position with margin', current.mode === 'fixed' && current.top === 0 && current.styles.inner[3] === '4px');
        await choose('headerBehavior', 'stay');
        current = await capture('Stay after scroll', ['headerBehavior']);
        check('Stay uses initial margin and disables offset and scroll controls',
            current.mode === 'relative' && current.top < 0 && current.styles.inner[3] === '20px' &&
            await byId('animateScroll').isDisabled() && await byId('marginAfterScrollEnabled').isDisabled() &&
            !await byId('stickyOffsetTop').isVisible());
        await choose('headerBehavior', 'sticky');
        await optionsOpen();
        await byId('resetPreview').click();
        await frame.waitForFunction(() => scrollY === 0);
        touch('resetPreview');
        check('Reset goes to Page top', await byId('headerPreviewCondition').inputValue() === '0');
        await byId('headerPreviewSimulation').check();
        await scrollStage(page, 25);
        await settle();
        check('Sticky follows the moving top bar at 25px', (await frame.evaluate(readHeader)).top === 55);
        await choose('headerBehavior', 'fixed');
        await settle();
        check('Fixed holds top position at 25px', (await frame.evaluate(readHeader)).top === 0);
        await optionsOpen();
        await byId('headerPreviewSimulation').uncheck();
        await optionSummary.press('Escape');
        await choose('headerBehavior', 'sticky');
        await panel('advanced', 'jsonOutput');
        check('Configuration shows the current payload', await byId('jsonOutput').isVisible() &&
            JSON.stringify(await currentConfig(page)) === JSON.stringify(await page.evaluate(() => headerNavigationPayload().config_json)));
        touch('jsonOutput');
    });

    await section('Dropdown dan perangkat', async () => {
        const dropdown = frame.locator('.ph-fe-link[data-bs-toggle="dropdown"]').first();
        await dropdown.click();
        check('Desktop opens a real submenu', await frame.locator('.ph-fe-dropdown-menu.show').count() > 0);
        await dropdown.press('Escape');
        check('Escape closes dropdown', await frame.locator('.ph-fe-dropdown-menu.show').count() === 0);
        await device('mobile');
        await frame.waitForFunction(() => innerWidth === 430);
        const toggle = frame.locator('.navbar-toggler');
        await toggle.click();
        await frame.locator('#frontendHeaderMenu.show').waitFor();
        check('Mobile toggle opens the existing navigation', await toggle.getAttribute('aria-expanded') === 'true');
        await toggle.click();
        await device('desktop');
    });

    await section('Activation dan Save', async () => {
        await panel('advanced');
        await byId('headerNavigationActive').uncheck();
        const off = await capture('Activation off', ['headerNavigationActive']);
        check('Activation off uses frontend defaults', !off.classes.includes('ph-fe-header-configured'));
        await byId('headerNavigationActive').check();
        check('Activation on restores configured header', (await capture('Activation on', ['headerNavigationActive'])).classes.includes('ph-fe-header-configured'));

        setSaveResponse(() => ({ status: 500, json: { success: false, message: 'QA simulated failure' } }));
        await byId('saveHeaderNavigation').click();
        await settleStatus('QA simulated failure');
        touch('saveHeaderNavigation');
        check('Save failure keeps changes and unlocks the button', await byId('saveHeaderNavigation').isEnabled());
        for (const name of ['Cancel', 'Back to CMS']) {
            await page.getByRole('link', { name, exact: true }).click();
            check(name + ' asks before discarding edits', await byId('headerEditorExitDialog').isVisible());
            await byId('headerEditorKeepEditing').click();
        }
        await panel('style');
        setSaveResponse(async sent => {
            await sleep(800);
            return { status: 200, json: { success: true, data: sent } };
        });
        await byId('saveHeaderNavigation').click();
        await page.waitForFunction(() => document.getElementById('saveHeaderNavigation').disabled);
        await field('headerBg', '#162c43');
        await page.waitForFunction(() => !document.getElementById('saveHeaderNavigation').disabled);
        const raced = await status();
        check('Edits made during Save still show Unsaved changes', raced.includes('Unsaved'),
            { status: raced, sentColor: saves.at(-1)?.config_json.colors.header_background, liveColor: (await currentConfig(page)).colors.header_background });
        setSaveResponse(sent => ({ status: 200, json: { success: true, data: sent } }));
        await byId('saveHeaderNavigation').click();
        await settleStatus('Saved to database');
        check('Regular Save sends the complete editor configuration',
            JSON.stringify(saves.at(-1)?.config_json) === JSON.stringify(await currentConfig(page)));
        await field('headerBg', '#1a3047');
        await page.getByRole('link', { name: 'Cancel', exact: true }).click();
        await byId('headerEditorDiscard').click();
        await page.waitForURL(url => url.pathname === '/awesome_admin');
        await openEditor(page);
        check('Discard and reload restores the actual stored configuration',
            (await currentConfig(page)).colors.header_background === initial.colors.header_background &&
            await byId('headerNavigationActive').isChecked() === initialActive);
    });

    for (const id of [...inventory, ...segments, ...linkedButtons]) {
        if (!covered.has(id)) check('Coverage for ' + id, false, 'No recorded interaction');
    }
} finally {
    await saveJson('settings-' + run + '.json', { browser: browser.version(), checks, covered: [...covered].sort(), samples, errors,
        interceptedSaveCount: saves.length });
    console.log(JSON.stringify({ checks: checks.length, cases: samples.length, controls: covered.size,
        failures: checks.filter(item => !item.pass), errors }, null, 2));
    if (checks.some(item => !item.pass) || errors.length) process.exitCode = 1;
    await browser.close();
}
