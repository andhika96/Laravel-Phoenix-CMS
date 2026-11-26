import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir, writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {openEditor, origin, delayForPaint, openPanel, choice} from '../header-navigation-full-reaudit-20261126/browser-support.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PHOENIX_AUDIT_PLAYWRIGHT);
const output = join(dirname(fileURLToPath(import.meta.url)), 'chromium-visual');
await mkdir(output);
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const context = await browser.newContext({ viewport: {width: 1780, height: 450}, ignoreHTTPSErrors: true });
const page = await context.newPage();
const report = { browser: browser.version() };

async function snapshots(name, page, frame, backgroundSelector) {
    const header = frame.locator('.ph-fe-header-configured');
    const surface = frame.locator(backgroundSelector);
    await header.evaluate(el => el.style.setProperty('--ph-fe-header-blur-before-scroll', 'blur(32px)'));
    await delayForPaint(frame);
    await header.evaluate(el => Promise.allSettled(el.getAnimations({subtree:true}).map(animation => animation.finished)));
    assert.equal(await surface.evaluate(el => getComputedStyle(el, '::before').backdropFilter), 'blur(32px)');
    await page.screenshot({ path: join(output, name + '-on.png'), animations: 'disabled' });
    await header.evaluate(el => el.style.setProperty('--ph-fe-header-blur-before-scroll', 'none'));
    await delayForPaint(frame);
    await header.evaluate(el => Promise.allSettled(el.getAnimations({subtree:true}).map(animation => animation.finished)));
    assert.equal(await surface.evaluate(el => getComputedStyle(el, '::before').backdropFilter), 'none');
    await page.screenshot({ path: join(output, name + '-off.png'), animations: 'disabled' });
    return surface.boundingBox();
}

try {
    const frame = await openEditor(page);
    await openPanel(page, 'advanced');
    await choice(page, 'headerBehavior', 'fixed');
    await page.locator('#animateScroll').setChecked(false);
    await openPanel(page, 'layout');
    await page.locator('#innerBg').setChecked(false);
    await openPanel(page, 'style');
    await page.locator('#headerBg').fill('#ffffff99');
    await page.locator('#headerBlurBefore').check();
    await page.locator('#headerBlurBeforeIntensity').evaluate(el => {
        el.value = 32;
        el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await frame.waitForFunction(() => getComputedStyle(document.querySelector('.ph-fe-header-configured')).getPropertyValue('--ph-fe-header-blur-before-scroll').trim() === 'blur(32px)');
    report.preview = await snapshots('preview', page, frame, '.ph-fe-header-full-bg');

    const home = await context.newPage({ viewport: {width:1440,height:400} });
    await home.setViewportSize({width:1440,height:400});
    await home.goto(origin + '/home?header-audit=blur-visual', {waitUntil: 'load'});
    await home.locator('#ph-app-coverimage').waitFor();
    await home.mouse.move(1250, 250);
    const header = home.locator('.ph-fe-header-configured');
    await header.evaluate(el => {
        el.classList.remove('ph-fe-header-animated', 'ph-fe-header-transparent-start');
        el.style.setProperty('--ph-fe-header-background', '#ffffff99');
    });
    const surface = await header.evaluate(el => el.classList.contains('ph-fe-header-inner-bg'))
        ? '.ph-fe-header-container' : '.ph-fe-header-full-bg';
    report.home = await snapshots('home', home, home, surface);
} finally {
    await writeFile(join(output, 'boxes.json'), JSON.stringify(report, null, 2) + '\n');
    await browser.close();
}
