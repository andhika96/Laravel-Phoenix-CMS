const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PHOENIX_QA_PLAYWRIGHT);

const mockUrl = pathToFileURL(resolve(process.argv[2] || resolve(__dirname, 'sandbox-preview.html'))).href;
const field = (frame, name) => frame.locator('#one-save-' + name);
const deviceNames = ['Desktop', 'Tablet', 'Mobile'];

async function expectWidth(frame, value, unit) {
  assert.equal(await field(frame, 'width').inputValue(), String(value));
  assert.equal(await field(frame, 'unit').inputValue(), unit);
}

async function selectDevice(frame, device) {
  const button = frame.getByRole('button', { name: device, exact: true });
  await button.click();
  assert.equal(await button.getAttribute('aria-pressed'), 'true');
}

async function expectSize(frame, width, height) {
  const actual = await field(frame, 'site-logo').evaluate(image => {
    const box = image.getBoundingClientRect();
    return [box.width, box.height];
  });
  assert.ok(Math.abs(actual[0] - width) < 0.1 && Math.abs(actual[1] - height) < 0.1,
    'Expected ' + width + ' × ' + height + ' px, got ' + actual.join(' × '));
}

async function upload(page, frame, name, width, height) {
  const data = await page.evaluate(([width, height]) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    context.fillStyle = '#573bb0';
    context.fillRect(0, 0, width, height);
    return canvas.toDataURL('image/png').split(',')[1];
  }, [width, height]);
  await field(frame, 'file').setInputFiles({ name, mimeType: 'image/png', buffer: Buffer.from(data, 'base64') });
  await frame.getByText(name, { exact: true }).waitFor();
  await field(frame, 'site-logo').evaluate(image => image.decode());
}

async function loadPreview(context, pageErrors) {
  const page = await context.newPage();
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(mockUrl);
  const frame = page.frameLocator('iframe');
  await field(frame, 'site-logo').evaluate(image => image.decode());
  return { page, frame };
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const pageErrors = [];
  try {
    const desktop = await browser.newContext({ viewport: { width: 1024, height: 820 } });
    const { page, frame } = await loadPreview(desktop, pageErrors);
    assert.equal(await frame.getByRole('button', { name: 'Simpan perubahan', exact: true }).count(), 1);
    for (const device of deviceNames) {
      await selectDevice(frame, device);
      await expectWidth(frame, 100, '%');
      await expectSize(frame, 176, 54);
    }
    await selectDevice(frame, 'Desktop');
    await page.screenshot({ path: resolve(__dirname, 'preview-desktop.png'), fullPage: true });
    console.log('PASS Default logo width is 100% in Desktop, Tablet, and Mobile. One save action.');

    await upload(page, frame, 'logo-uji-160.png', 160, 40);
    assert.equal(await field(frame, 'file-description').textContent(), '160 × 40 px');
    for (const device of deviceNames) {
      await selectDevice(frame, device);
      await expectWidth(frame, 100, '%');
      await expectSize(frame, 160, 40);
    }
    await field(frame, 'width').fill('50');
    await expectSize(frame, 80, 20);
    await upload(page, frame, 'logo-uji-120.png', 120, 40);
    await expectWidth(frame, 50, '%');
    await expectSize(frame, 60, 20);
    await selectDevice(frame, 'Tablet');
    await expectWidth(frame, 100, '%');
    await expectSize(frame, 120, 40);
    await field(frame, 'unit').selectOption('px');
    await field(frame, 'width').fill('90');
    await expectSize(frame, 90, 30);
    console.log('PASS Uploaded natural dimensions, percentage resizing, and per-device overrides.');

    const save = frame.getByRole('button', { name: 'Simpan perubahan', exact: true });
    const cancel = frame.getByRole('button', { name: 'Batal', exact: true });
    await save.click();
    await field(frame, 'width').fill('');
    await field(frame, 'width').blur();
    await expectWidth(frame, 100, '%');
    await expectSize(frame, 120, 40);
    await cancel.click();
    await expectWidth(frame, 90, 'px');
    await expectSize(frame, 90, 30);
    console.log('PASS Clearing the width restores 100%. Save and Cancel preserve device settings.');

    await selectDevice(frame, 'Desktop');
    await upload(page, frame, 'logo-lebar.png', 1024, 64);
    const desktopFit = await field(frame, 'site-logo').evaluate(image => {
      const box = image.getBoundingClientRect();
      const nav = image.closest('.site-header').querySelector('.site-nav').getBoundingClientRect();
      return { width: box.width, height: box.height, right: box.right, navLeft: nav.left };
    });
    assert.ok(desktopFit.width < 1024 && desktopFit.right < desktopFit.navLeft);
    assert.ok(Math.abs(desktopFit.height - desktopFit.width / 16) < 0.1);
    await upload(page, frame, 'logo-tinggi.png', 220, 660);
    await expectSize(frame, 64 / 3, 64);
    await expectWidth(frame, 100, '%');
    console.log('PASS Oversized wide and tall logos fit the header with their aspect ratio intact.');

    const mobile = await browser.newContext({ viewport: { width: 320, height: 820 }, isMobile: true, hasTouch: true });
    const { page: mobilePage, frame: mobileFrame } = await loadPreview(mobile, pageErrors);
    await selectDevice(mobileFrame, 'Mobile');
    await expectWidth(mobileFrame, 100, '%');
    await expectSize(mobileFrame, 176, 54);
    const overflowing = await mobileFrame.locator('#phoenix-config-one-save').evaluate(root => root.scrollWidth > root.clientWidth + 1);
    assert.equal(overflowing, false);
    await mobilePage.screenshot({ path: resolve(__dirname, 'preview-mobile.png'), fullPage: true });
    assert.deepEqual(pageErrors, []);
    console.log('PASS 320 px mobile mockup has no horizontal overflow or uncaught JavaScript errors.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
