const { readFileSync, writeFileSync } = require("node:fs");
const { chromium } = require(process.argv[2]);

const url = "http://127.0.0.1:17866/";

async function checkCards(page, baseline) {
  const checks = [];
  const blocked = [];
  const view = page.frameLocator("iframe#codex-visualization");
  const cards = view.locator(".ph-mode-options");
  function assert(condition, description) {
    if (!condition) throw new Error(description);
    checks.push(description);
  }

  await page.route(/^https:\/\//, (route) => {
    blocked.push(new URL(route.request().url()).hostname);
    return route.abort();
  });
  await page.setViewportSize({ width: 768, height: 1150 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto(url);
  await cards.waitFor();
  if (baseline) await cards.screenshot({ path: "kartu-sebelum-cdn-diblokir.png", scale: "css" });
  assert(await cards.locator(".ph-mode-art").count() === 3, "Tiga contoh visual tampil saat pemuat ikon eksternal diblokir");
  assert((await cards.locator(".ph-mode-art-type").textContent()).trim() === "Aa", "Nama situs memiliki contoh tipografi");

  const exampleImages = await cards.locator("img").evaluateAll(async (images) => {
    await Promise.all(images.map((image) => image.decode()));
    return images.map((image) => ({
      source: image.getAttribute("src").split(",")[0],
      aspect: image.naturalWidth / image.naturalHeight
    }));
  });
  assert(exampleImages.length === 2 && exampleImages.every((image) => image.source === "data:image/png;base64"),
    "Gambar Logo dan Ikon dimuat dari aset PNG di preview");
  assert(exampleImages[0].aspect > 2.5 && exampleImages[1].aspect < 1.05,
    "Logo memberi contoh horizontal dan Ikon memberi contoh persegi");
  assert(blocked.length > 0, "Uji memblokir permintaan eksternal dari renderer");

  for (const width of [320, 390, 666, 736, 1024]) {
    await page.setViewportSize({ width: width + 32, height: 1450 });
    const fits = await cards.locator(".ph-mode-face").evaluateAll((tiles) => tiles.every((tile) => {
      const border = tile.getBoundingClientRect();
      const art = tile.querySelector(".ph-mode-art").getBoundingClientRect();
      const radio = tile.querySelector(".ph-mode-dot").getBoundingClientRect();
      return art.left >= border.left && art.width >= 27 && art.height >= 30 &&
        art.right <= radio.left - 3 && radio.right <= border.right && art.bottom <= border.bottom;
    }));
    assert(fits, "Visual dan indikator pilihan muat pada " + width + " px");
  }

  for (const name of ["Nama situs", "Logo", "Ikon"]) {
    const control = cards.getByRole("radio", { name, exact: true });
    assert(await control.count() === 1, "Label pilihan tetap " + name);
  }
  await cards.getByRole("radio", { name: "Ikon", exact: true }).focus();
  await cards.getByRole("radio", { name: "Ikon", exact: true }).press("ArrowLeft");
  assert(await cards.getByRole("radio", { name: "Logo", exact: true }).isChecked(), "Pilihan kartu bisa diubah dengan keyboard");
  assert(await view.locator("[data-brand]").getAttribute("data-show") === "logo", "Memilih Logo tetap memperbarui sidebar langsung");
  await cards.getByRole("radio", { name: "Logo", exact: true }).press("ArrowRight");

  await page.setViewportSize({ width: 768, height: 1160 });
  await cards.screenshot({ path: "kartu-preview-desktop.png", scale: "css" });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.setViewportSize({ width: 352, height: 1450 });
  await cards.screenshot({ path: "kartu-preview-mobile-gelap.png", scale: "css" });
  return { total: checks.length, checks, blockedHosts: [...new Set(blocked)] };
}

async function run() {
  const baseline = process.argv.includes("--before");
  const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
  try {
    const results = {};
    const page = await browser.newPage();
    results.cards = await checkCards(page, baseline);
    await page.close();
    for (const suite of ["../revisi-jarak-ikon/check-icon-gap.js", "../revisi-fitur-existing/check-preview.js"]) {
      const runSuite = new Function("return (" + readFileSync(suite, "utf8") + ")")();
      const regressionPage = await browser.newPage();
      await regressionPage.goto(url);
      results[suite] = await runSuite(regressionPage);
      await regressionPage.close();
    }
    writeFileSync("hasil-uji-visual-kartu.json", JSON.stringify(results, null, 2) + "\n", "utf8");
    for (const [suite, result] of Object.entries(results)) {
      console.log(suite + " · " + result.total + " pemeriksaan lulus");
    }
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
