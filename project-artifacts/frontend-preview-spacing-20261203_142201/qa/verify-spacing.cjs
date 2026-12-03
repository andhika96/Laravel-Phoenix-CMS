const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { chromium } = require(process.env.PHOENIX_QA_PLAYWRIGHT);

const origin = 'http://127.0.0.1:18748';
const pass = process.argv[2] || 'after';
const viewports = [
  { name: 'desktop', width: 1440, height: 1000 },
  { name: 'compact', width: 1048, height: 960 },
  { name: 'mobile', width: 320, height: 850, isMobile: true, hasTouch: true },
];

async function measure(page, viewport) {
  assert.equal((await page.goto(origin + '/awesome_admin/config')).status(), 200);
  const settings = page.locator('#frontendBrandingSettings');
  await settings.locator('label.ph-mode-choice:has(input[value=logo])').click();
  const toolbar = settings.locator('.ph-live-header');
  await toolbar.locator('#frontendLogoWidth').waitFor();
  const dimensions = await toolbar.evaluate(toolbar => {
    const box = selector => toolbar.querySelector(selector).getBoundingClientRect();
    const style = getComputedStyle(toolbar);
    const title = box('.ph-frontend-preview-heading');
    const controls = box('.ph-frontend-preview-controls');
    const devices = box('.ph-live-switch');
    const sizing = box('.ph-frontend-width-control');
    const buttons = Array.from(toolbar.querySelectorAll('.ph-live-switch > button'), el => el.getBoundingClientRect());
    const sameLine = sizing.top < devices.bottom;
    return {
      width: toolbar.getBoundingClientRect().width,
      padding: Number.parseFloat(style.paddingInlineStart),
      titleGap: controls.top - title.bottom,
      hintGap: box('#frontendLogoWidthsHint').top - controls.bottom,
      groupGap: sameLine ? sizing.left - devices.right : sizing.top - devices.bottom,
      sameLine,
      inputGap: box('#frontendLogoWidthUnit').left - box('#frontendLogoWidth').right,
      devicesOnOneLine: buttons.every(button => button.top === buttons[0].top),
      minButtonHeight: Math.min(...buttons.map(button => button.height)),
      buttonGap: buttons[1].left - buttons[0].right,
      overflow: toolbar.scrollWidth > toolbar.clientWidth + 1,
    };
  });
  await toolbar.screenshot({ path: resolve(__dirname, pass + '-' + viewport.name + '.png') });

  const device = key => toolbar.locator('button[data-frontend-branding-device=' + key + ']');
  const width = toolbar.locator('#frontendLogoWidth');
  await device('mobile').click();
  assert.equal(await width.inputValue(), '100');
  await width.fill('70');
  await device('tablet').click();
  assert.equal(await width.inputValue(), '100');
  await device('mobile').click();
  assert.equal(await width.inputValue(), '70');
  assert.equal(await toolbar.locator('#frontendLogoWidthUnit').inputValue(), '%');
  return dimensions;
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const results = {};
  const errors = [];
  const writes = [];
  try {
    for (const { name, ...viewport } of viewports) {
      const page = await browser.newPage({
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: viewport.isMobile,
        hasTouch: viewport.hasTouch,
      });
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/*', route => {
        const request = route.request();
        if (new URL(request.url()).origin !== origin) return route.abort();
        if (request.method() !== 'GET') {
          writes.push(request.method() + ' ' + request.url());
          return route.abort();
        }
        return route.continue();
      });
      results[name] = await measure(page, { name, ...viewport });
      await page.close();
    }
    console.log(JSON.stringify({ chrome: browser.version(), ...results }, null, 2));
    assert.deepEqual(writes, []);
    assert.deepEqual(errors, []);
    assert.equal(results.desktop.sameLine, true);
    for (const [device, sizes] of Object.entries(results)) {
      assert.ok(sizes.padding >= 16, device + ' panel padding');
      assert.ok(sizes.titleGap >= 12, device + ' title gap');
      assert.ok(sizes.hintGap >= 12, device + ' hint gap');
      assert.ok(sizes.groupGap >= (sizes.sameLine ? 18 : 12), device + ' controls gap');
      assert.ok(sizes.buttonGap >= 4 && sizes.devicesOnOneLine, device + ' device buttons');
      assert.ok(sizes.inputGap >= 8, device + ' unit field gap');
      assert.equal(sizes.overflow, false);
    }
    assert.ok(results.mobile.minButtonHeight >= 44, 'Mobile touch target height');
    console.log('PASS Toolbar spacing, responsive layout, per-device width controls, and read-only QA');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
