const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PHOENIX_QA_PLAYWRIGHT);

const mockUrl = pathToFileURL(resolve(__dirname, 'sandbox-preview.html')).href;
const mock = page => page.frameLocator('iframe');
const field = (frame, name) => frame.locator('#one-save-' + name);
const chooseDevice = async (frame, name, width, unit, viewport) => {
  const device = frame.getByRole('button', { name, exact: true });
  await device.click();
  assert.equal(await device.getAttribute('aria-pressed'), 'true');
  assert.equal(await field(frame, 'width').inputValue(), width);
  assert.equal(await field(frame, 'unit').inputValue(), unit);
  assert.equal(await field(frame, 'viewport').textContent(), viewport + ' px');
};

async function open(context, errors) {
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(mockUrl);
  const frame = mock(page);
  await field(frame, 'site-logo').waitFor({ state: 'visible' });
  await field(frame, 'site-logo').evaluate(img => img.decode());
  return { page, frame };
}

(async () => {
  const errors = [];
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const desktop = await browser.newContext({ viewport: { width: 1080, height: 780 } });
    const { page, frame } = await open(desktop, errors);
    const save = frame.getByRole('button', { name: 'Simpan perubahan', exact: true });
    const cancel = frame.getByRole('button', { name: 'Batal', exact: true });
    assert.equal(await save.count(), 1);
    assert.equal(await save.locator('xpath=ancestor::footer').getAttribute('class'), 'page-actions');
    assert.equal(await frame.locator('.branding-panel').getByRole('button', { name: 'Simpan perubahan' }).count(), 0);
    const controlsOnSameRow = await frame.locator('.preview-controls').evaluate(controls => {
      const [deviceSwitch, widthSettings] = controls.children;
      const devices = deviceSwitch.getBoundingClientRect();
      const width = widthSettings.getBoundingClientRect();
      return Math.abs((devices.top + devices.bottom) / 2 - (width.top + width.bottom) / 2) < 5;
    });
    assert.equal(controlsOnSameRow, true, 'Device selector and logo width share the desktop toolbar');
    await page.screenshot({ path: resolve(__dirname, 'revamp-desktop.png'), fullPage: true });
    console.log('PASS Desktop toolbar and single page-level save');

    await chooseDevice(frame, 'Tablet', '8', 'rem', 820);
    await chooseDevice(frame, 'Mobile', '105', 'px', 430);
    const logo = field(frame, 'site-logo');
    const originalWidth = await logo.evaluate(img => img.getBoundingClientRect().width);
    await field(frame, 'unit').selectOption('%');
    await field(frame, 'width').fill('38');
    const percentWidth = await logo.evaluate(img => img.getBoundingClientRect().width);
    assert.ok(percentWidth < originalWidth);
    assert.equal(await logo.evaluate(img => img.style.getPropertyValue('--brand-width')), '38cqw');
    await chooseDevice(frame, 'Desktop', '180', 'px', 1440);
    await chooseDevice(frame, 'Tablet', '8', 'rem', 820);
    await chooseDevice(frame, 'Mobile', '38', '%', 430);
    await field(frame, 'width').fill('');
    assert.equal(await logo.evaluate(img => img.style.getPropertyValue('--brand-width')), '');
    await field(frame, 'width').fill('38');
    console.log('PASS Three independent profiles, live percentage sizing, and automatic width');

    await field(frame, 'site-name').fill('Phoenix Contoh');
    assert.equal(await logo.getAttribute('alt'), 'Phoenix Contoh');
    await save.click();
    assert.equal(await field(frame, 'status').textContent(), 'Perubahan tersimpan');
    assert.equal(await save.isDisabled(), true);
    await field(frame, 'site-name').fill('Nama draf');
    await field(frame, 'width').fill('49');
    await cancel.click();
    assert.equal(await field(frame, 'site-name').inputValue(), 'Phoenix Contoh');
    assert.equal(await field(frame, 'width').inputValue(), '38');
    await frame.getByRole('radio', { name: 'Nama situs' }).check();
    assert.equal(await field(frame, 'site-text').textContent(), 'Phoenix Contoh');
    assert.equal(await field(frame, 'site-text').isVisible(), true);
    assert.equal(await field(frame, 'width').isVisible(), false);
    await cancel.click();
    await field(frame, 'width').fill('48');
    await field(frame, 'width').press('Enter');
    assert.equal(await field(frame, 'status').textContent(), 'Perubahan tersimpan');
    console.log('PASS General setting and branding share simulated Save and Cancel. Width Enter uses the same Save.');

    const file = field(frame, 'file');
    await file.setInputFiles({ name: 'fixture.txt', mimeType: 'text/plain', buffer: Buffer.from('fixture') });
    assert.match(await field(frame, 'file-error').textContent(), /Pilih PNG/);
    await file.setInputFiles(resolve(__dirname, '../../../public/assets/logos/laraphoenix_onlybird_colored_2.png'));
    await frame.getByText('laraphoenix_onlybird_colored_2.png', { exact: true }).waitFor();
    assert.match(await logo.getAttribute('src'), /^blob:/);
    await frame.getByRole('button', { name: 'Hapus', exact: true }).click();
    assert.equal(await logo.isVisible(), false);
    assert.equal(await field(frame, 'site-text').isVisible(), true);
    await frame.getByRole('button', { name: 'Pakai contoh', exact: true }).click();
    assert.match(await logo.getAttribute('src'), /^data:image\/png/);
    console.log('PASS Local file selection, invalid format feedback, and text fallback');

    const narrow = await browser.newContext({ viewport: { width: 320, height: 820 }, isMobile: true, hasTouch: true });
    const { page: mobilePage, frame: mobileFrame } = await open(narrow, errors);
    await chooseDevice(mobileFrame, 'Mobile', '105', 'px', 430);
    assert.equal(await mobileFrame.locator('#phoenix-config-one-save').evaluate(root => root.scrollWidth <= root.clientWidth + 1), true);
    assert.equal(await mobileFrame.getByRole('button', { name: 'Simpan perubahan', exact: true }).isVisible(), true);
    await mobilePage.screenshot({ path: resolve(__dirname, 'revamp-mobile.png'), fullPage: true });
    console.log('PASS 320 px preview has no horizontal overflow and the save remains reachable');
    assert.deepEqual(errors, []);
    console.log('PASS No uncaught browser errors');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
