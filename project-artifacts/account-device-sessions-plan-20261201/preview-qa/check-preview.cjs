const { chromium, devices } = require(process.argv[2]);
const assert = require("node:assert/strict");
const { writeFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");

const url = pathToFileURL(resolve("preview-browser.html")).href;
const checks = [];
const errors = [];
const writes = [];

async function openPreview(page) {
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => { if (request.method() !== "GET") writes.push(request.method()); });
  await page.route(/^https:\/\//, (route) => route.abort());
  await page.goto(url);
  const view = page.frameLocator("iframe#codex-visualization");
  await view.locator("[data-device-list] li").first().waitFor();
  return view;
}

async function verifyDesktop(page, view) {
  const root = view.locator("#phoenix-device-preview");
  const devicesTab = view.getByRole("button", { name: "Perangkat yang login", exact: true });
  const passwordTab = view.getByRole("button", { name: "Ubah kata sandi", exact: true });
  const logoutAll = view.getByRole("button", { name: "Keluar dari semua perangkat", exact: true });
  const confirm = view.locator("[data-confirm-dialog]");
  const reauth = view.locator("[data-login-dialog]");
  const checkbox = view.getByRole("checkbox", { name: /Keluar dari semua perangkat setelah/ });
  const save = view.getByRole("button", { name: "Simpan kata sandi", exact: true });
  const feedback = view.locator("[data-password-feedback]");
  const list = view.locator("[data-device-list] li");
  const appearance = view.getByLabel("Tema", { exact: true });

  async function replay() {
    await reauth.getByRole("button", { name: "Masuk kembali", exact: true }).click();
    assert.equal(await reauth.isVisible(), false);
    await view.getByRole("button", { name: "Mulai ulang simulasi", exact: true }).click();
    assert.equal(await list.count(), 5);
  }

  await appearance.selectOption("light");
  assert.equal(await list.count(), 5);
  assert.equal(await view.locator("[data-current-device]:not([hidden])").count(), 1);
  await root.screenshot({ path: "perangkat-desktop.png", scale: "css" });
  checks.push("Lima sesi mencakup laptop, ponsel, tablet, komputer, dan klien aplikasi");

  await view.getByRole("button", { name: "Keluar dari iPhone 15", exact: true }).click();
  await confirm.getByRole("button", { name: "Batal", exact: true }).click();
  assert.equal(await list.count(), 5);
  await view.getByRole("button", { name: "Keluar dari iPhone 15", exact: true }).click();
  await confirm.getByRole("button", { name: "Keluar", exact: true }).click();
  assert.equal(await list.count(), 4);
  assert.equal(await view.getByRole("button", { name: "Keluar dari iPhone 15", exact: true }).count(), 0);
  assert.equal(await view.locator("[data-device-feedback]").textContent(), "iPhone 15 sudah keluar.");
  checks.push("Batal mempertahankan daftar dan keluar per perangkat mengakhiri satu sesi");

  await view.getByRole("button", { name: "Keluar dari Laptop Windows", exact: true }).click();
  await confirm.getByRole("button", { name: "Keluar", exact: true }).click();
  assert.equal(await reauth.isVisible(), true);
  assert.match(await view.locator("[data-signed-out-note]").textContent(), /3 sesi di perangkat lain masih aktif/);
  await replay();
  checks.push("Keluar dari perangkat ini meminta masuk kembali sambil mempertahankan perangkat lain");

  await logoutAll.click();
  await page.keyboard.press("Escape");
  assert.equal(await confirm.isVisible(), false);
  assert.equal(await list.count(), 5);
  await logoutAll.click();
  assert.match(await confirm.locator("p").textContent(), /termasuk perangkat ini/);
  await confirm.getByRole("button", { name: "Keluar semua", exact: true }).click();
  assert.equal(await reauth.isVisible(), true);
  assert.equal(await list.count(), 0);
  assert.match(await view.locator("[data-signed-out-note]").textContent(), /Semua sesi sudah berakhir/);
  const lightModal = await reauth.evaluate((node) => getComputedStyle(node).backgroundColor);
  await reauth.screenshot({ path: "modal-keluar-terang.png", scale: "css" });
  await replay();
  checks.push("Keluar semua mengakhiri lima sesi dan modal menunggu aksi masuk kembali");

  await passwordTab.click();
  assert.equal(await checkbox.isChecked(), false);
  await root.screenshot({ path: "ubah-kata-sandi.png", scale: "css" });
  const current = view.locator("[data-current-password]");
  const currentExample = await current.inputValue();
  const confirmation = view.locator("[data-confirm-password]");
  const confirmExample = await confirmation.inputValue();
  await checkbox.check();
  await current.fill("contoh-salah");
  await save.click();
  assert.match(await view.locator("[data-password-error]").textContent(), /Kata sandi saat ini tidak cocok/);
  await current.fill(currentExample);
  await confirmation.fill("tidak-cocok");
  await save.click();
  assert.match(await view.locator("[data-password-error]").textContent(), /Konfirmasi kata sandi baru belum cocok/);
  assert.equal(await view.locator("[data-transition]").isVisible(), false);
  assert.equal(await reauth.isVisible(), false);
  await devicesTab.click();
  assert.equal(await list.count(), 5);
  checks.push("Validasi kata sandi gagal mempertahankan sesi walaupun checkbox dicentang");

  await passwordTab.click();
  await confirmation.fill(confirmExample);
  await checkbox.uncheck();
  await save.click();
  assert.match(await feedback.textContent(), /Sesi perangkat tetap aktif/);
  assert.equal(await reauth.isVisible(), false);
  await devicesTab.click();
  assert.equal(await list.count(), 5);
  checks.push("Simpan tanpa checkbox mempertahankan lima sesi dan tidak membuka modal");

  await passwordTab.click();
  await appearance.selectOption("dark");
  await checkbox.check();
  const started = Date.now();
  await save.click();
  await view.locator("[data-transition]").waitFor({ state: "visible" });
  assert.equal(await list.count(), 0);
  assert.equal(await reauth.isVisible(), false);
  assert.equal(await save.isVisible(), false);
  await root.screenshot({ path: "jeda-sebelum-modal.png", scale: "css" });
  await reauth.waitFor({ state: "visible", timeout: 6500 });
  const delay = Date.now() - started;
  assert(delay >= 2950 && delay < 6500, "Jeda terlihat sekitar 3 detik");
  assert.match(await reauth.locator("h2").textContent(), /Kata sandi berhasil diganti/);
  const darkModal = await reauth.evaluate((node) => getComputedStyle(node).backgroundColor);
  assert.equal(lightModal, "rgb(255, 255, 255)");
  assert.equal(darkModal, "rgb(34, 31, 41)");
  assert.equal(await reauth.getByRole("button", { name: "Masuk kembali" }).evaluate((button) => button === document.activeElement), true);
  await reauth.screenshot({ path: "modal-masuk-ulang-gelap.png", scale: "css" });
  await replay();
  assert.equal(await appearance.inputValue(), "dark");
  checks.push("Password dengan checkbox mengakhiri semua sesi, jeda " + delay + " ms, dan modal mengikuti tema serta fokus keyboard");

  const iframe = await page.locator("iframe#codex-visualization").elementHandle();
  const browserFrame = await iframe.contentFrame();
  for (const width of [320, 390, 736, 1024]) {
    await page.setViewportSize({ width: width + 32, height: 1260 });
    await browserFrame.waitForFunction((expected) => window.innerWidth === expected, width);
    const fit = await root.evaluate((node) => ({
      width: window.innerWidth,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      cards: [...node.querySelectorAll(".pv-device")].every((row) => {
        const title = row.querySelector(".pv-device-identity").getBoundingClientRect();
        const action = row.querySelector("[data-logout-device]").getBoundingClientRect();
        return title.right <= action.left;
      })
    }));
    assert.deepEqual(fit, { width, overflow: false, cards: true });
  }
  checks.push("Daftar responsif pada 320, 390, 736, dan 1.024 px");
  return { delay, lightModal, darkModal };
}

async function verifyTouch(browser) {
  const page = await browser.newPage({
    ...devices["Pixel 7"], viewport: { width: 352, height: 1350 }, colorScheme: "dark", reducedMotion: "reduce"
  });
  const view = await openPreview(page);
  const root = view.locator("#phoenix-device-preview");
  await root.screenshot({ path: "perangkat-mobile-gelap.png", scale: "css" });
  const button = view.getByRole("button", { name: "Keluar dari Tablet Android", exact: true });
  assert((await button.boundingBox()).height >= 44);
  await button.tap();
  const dialog = view.locator("[data-confirm-dialog]");
  await dialog.getByRole("button", { name: "Keluar", exact: true }).tap();
  assert.equal(await view.locator("[data-device-list] li").count(), 4);
  await view.getByRole("button", { name: "Keluar dari semua perangkat", exact: true }).tap();
  await dialog.getByRole("button", { name: "Keluar semua", exact: true }).tap();
  const modal = view.locator("[data-login-dialog]");
  const fit = await modal.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return rect.left >= 0 && rect.right <= window.innerWidth && getComputedStyle(element).backgroundColor === "rgb(34, 31, 41)";
  });
  assert.equal(fit, true);
  checks.push("Kontrol sentuh 44 px dan modal mengikuti tema sistem gelap pada layar 320 px");
  await page.close();
}

async function run() {
  const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
  try {
    const page = await browser.newPage({ viewport: { width: 768, height: 1050 }, colorScheme: "light", reducedMotion: "reduce" });
    page.setDefaultTimeout(6500);
    const view = await openPreview(page);
    const metrics = await verifyDesktop(page, view);
    await page.close();
    await verifyTouch(browser);
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
    const results = { total: checks.length, checks, ...metrics, errors, networkWrites: writes };
    writeFileSync("hasil-uji-preview.json", JSON.stringify(results, null, 2) + "\n");
    console.log(JSON.stringify(results, null, 2));
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
