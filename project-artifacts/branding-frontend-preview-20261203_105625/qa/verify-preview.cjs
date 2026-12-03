const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PHOENIX_QA_PLAYWRIGHT);

async function verify() {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1024, height: 900 } });
  page.setDefaultTimeout(7000);
  const errors = [];
  const passed = [];
  page.on('pageerror', error => errors.push(error.message));

  try {
    await page.goto(pathToFileURL(resolve(__dirname, 'sandbox-preview.html')).href);
    const frame = page.frameLocator('iframe');
    const app = frame.locator('#phoenix-frontend-branding-preview');
    const logo = frame.locator('#phoenix-header-logo');
    const name = frame.locator('#phoenix-header-name');
    const brand = frame.locator('#phoenix-brand-label');
    const file = frame.locator('#phoenix-logo-input');
    const error = frame.locator('#phoenix-file-error');
    const status = frame.locator('#phoenix-save-status');
    const screen = frame.locator('#phoenix-website');
    const fileName = frame.locator('#phoenix-file-name');
    const siteNameMode = frame.getByRole('radio', { name: /Nama situs/ });
    const logoMode = frame.getByRole('radio', { name: /^Logo/ });
    const desktop = frame.getByRole('button', { name: 'Desktop', exact: true });
    const tablet = frame.getByRole('button', { name: 'Tablet', exact: true });
    const mobile = frame.getByRole('button', { name: 'Mobile', exact: true });

    async function imageReady() {
      await logo.waitFor({ state: 'visible' });
      await logo.evaluate(image => image.decode());
      assert.ok(await logo.evaluate(image => image.naturalWidth > 0));
    }

    async function assertNoOverflow() {
      assert.ok(await app.evaluate(element => {
        const doc = element.ownerDocument.documentElement;
        return doc.scrollWidth <= doc.clientWidth + 1 && element.scrollWidth <= element.clientWidth + 1;
      }));
    }

    await imageReady();
    assert.ok(await logoMode.isChecked());
    assert.equal(await fileName.innerText(), 'Logo Phoenix');
    assert.equal(await status.innerText(), 'Draf simulasi');
    assert.equal(await frame.locator('.phoenix-sidebar-context').innerText(), 'Branding Sidebar\nNama situs');
    await assertNoOverflow();
    const desktopWidth = await screen.evaluate(element => element.getBoundingClientRect().width);
    await app.screenshot({ path: resolve(__dirname, 'preview-desktop.png') });
    passed.push('Logo contoh tampil pada draf awal. Branding Sidebar menampilkan Nama situs.');

    await siteNameMode.focus();
    await siteNameMode.press('Space');
    assert.ok(await siteNameMode.isChecked());
    assert.equal(await name.innerText(), 'LaraPhoenix CMS');
    assert.ok(await name.isVisible());
    assert.ok(await logo.isHidden());
    await logoMode.check();
    await imageReady();
    passed.push('Peralihan Nama situs dengan keyboard dan kembali ke Logo.');

    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      frame.getByRole('button', { name: 'Ganti logo' }).click(),
    ]);
    await chooser.setFiles({
      name: 'logo-uji.png',
      mimeType: 'image/png',
      buffer: readFileSync(resolve(__dirname, '../../../public/assets/logos/laraphoenix_onlybird_colored_2.png')),
    });
    await frame.getByText('logo-uji.png', { exact: true }).waitFor();
    await imageReady();
    assert.match(await logo.getAttribute('src'), /^blob:/);
    passed.push('Pemilih file terbuka dan PNG yang dipilih langsung tampil.');

    await file.setInputFiles({ name: 'logo.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') });
    await frame.getByText('Pilih PNG, JPG, atau WebP dengan ukuran maksimal 5 MB.').waitFor();
    assert.equal(await fileName.innerText(), 'logo-uji.png');
    await file.setInputFiles({ name: 'terlalu-besar.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
    assert.equal(await error.innerText(), 'Pilih PNG, JPG, atau WebP dengan ukuran maksimal 5 MB.');
    await file.setInputFiles({ name: 'rusak.png', mimeType: 'image/png', buffer: Buffer.from('invalid png') });
    await frame.getByText('Gambar ini tidak dapat dibuka. Pilih file lain.').waitFor();
    assert.equal(await fileName.innerText(), 'logo-uji.png');
    await imageReady();
    passed.push('File non-gambar, file di atas 5 MB, dan gambar rusak ditolak. Logo yang valid tetap tampil.');

    await frame.getByRole('button', { name: 'Simpan perubahan' }).click();
    assert.equal(await status.innerText(), 'Tersimpan di simulasi');
    await frame.getByRole('button', { name: 'Hapus logo' }).click();
    assert.ok(await name.isVisible());
    assert.ok(await logo.isHidden());
    assert.equal(await brand.innerText(), 'Nama situs');
    await frame.getByRole('button', { name: 'Batal', exact: true }).click();
    await imageReady();
    assert.equal(await fileName.innerText(), 'logo-uji.png');
    await frame.getByRole('button', { name: 'Pakai contoh' }).click();
    assert.equal(await fileName.innerText(), 'Logo Phoenix');
    passed.push('Simpan simulasi, hapus dengan fallback nama, batal, dan pakai logo contoh.');

    await tablet.click();
    assert.equal(await tablet.getAttribute('aria-pressed'), 'true');
    assert.equal(await frame.locator('#phoenix-viewport-label').innerText(), 'Tablet · 820 px');
    assert.ok(await screen.evaluate(element => element.getBoundingClientRect().width) < desktopWidth);
    await mobile.click();
    assert.equal(await screen.getAttribute('data-view'), 'mobile');
    assert.equal(await frame.locator('#phoenix-viewport-label').innerText(), 'Mobile · 430 px');
    assert.ok(await frame.locator('.phoenix-front-menu').isVisible());
    await desktop.click();
    assert.equal(await screen.getAttribute('data-view'), 'desktop');
    await mobile.click();
    await page.setViewportSize({ width: 320, height: 1100 });
    await assertNoOverflow();
    await imageReady();
    await app.screenshot({ path: resolve(__dirname, 'preview-mobile.png') });
    await page.emulateMedia({ colorScheme: 'dark' });
    await assertNoOverflow();
    await imageReady();
    assert.deepEqual(errors, []);
    passed.push('Desktop, tablet, mobile, layout 320 px, dan mode gelap tampil tanpa overflow atau error JavaScript.');

    console.log(JSON.stringify({ browser: 'Chrome ' + browser.version(), passed }, null, 2));
  } finally {
    await browser.close();
  }
}

verify().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
