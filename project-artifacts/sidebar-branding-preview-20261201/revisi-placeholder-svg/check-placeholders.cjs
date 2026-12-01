const { readFileSync, writeFileSync } = require("node:fs");
const { chromium } = require(process.argv[2]);

const url = "http://127.0.0.1:17867/";

async function verifyPlaceholders(page) {
  const checks = [];
  const blockedHosts = new Set();
  const view = page.frameLocator("iframe#codex-visualization");
  const cards = view.locator(".ph-mode-options");

  function check(condition, description) {
    if (!condition) throw new Error(description);
    checks.push(description);
  }

  await page.route(/^https:\/\//, (route) => {
    blockedHosts.add(new URL(route.request().url()).hostname);
    return route.abort();
  });
  await page.setViewportSize({ width: 768, height: 1150 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto(url);
  await cards.waitFor();

  check(await cards.locator(".ph-mode-art svg").count() === 3, "Ketiga kartu menggunakan placeholder SVG");
  check(await cards.locator("img, svg image, svg use").count() === 0, "Kartu tidak mengambil gambar Phoenix atau gambar eksternal");

  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    for (const width of [320, 736, 1024]) {
      await page.setViewportSize({ width: width + 32, height: 1400 });
      const metrics = await cards.locator(".ph-mode-face").evaluateAll((tiles) => tiles.map((tile) => {
        const art = tile.querySelector(".ph-mode-art");
        const svg = art.querySelector("svg");
        const box = art.getBoundingClientRect();
        const dot = tile.querySelector(".ph-mode-dot").getBoundingClientRect();
        const lines = getComputedStyle(svg);
        return {
          frame: [box.width, box.height],
          glyph: [svg.getBoundingClientRect().width, svg.getBoundingClientRect().height],
          fit: box.left >= tile.getBoundingClientRect().left && box.right <= dot.left - 3,
          viewBox: svg.getAttribute("viewBox"),
          stroke: [lines.stroke, lines.strokeWidth, lines.strokeLinecap, lines.strokeLinejoin],
          fill: getComputedStyle(art).backgroundColor
        };
      }));
      const first = JSON.stringify(metrics[0]);
      check(metrics.every((metric) => JSON.stringify(metric) === first && metric.fit && metric.frame[0] === 36 &&
        metric.frame[1] === 36 && metric.glyph[0] === 22 && metric.glyph[1] === 22),
      "Bingkai, ukuran, dan garis seragam di " + colorScheme + " pada " + width + " px");
    }
  }

  for (const name of ["Nama situs", "Logo", "Ikon"]) {
    const control = cards.getByRole("radio", { name, exact: true });
    await control.focus();
    await control.press("Space");
    check(await control.isChecked(), "Kartu " + name + " bisa dipilih dengan keyboard");
  }
  check(blockedHosts.size > 0, "SVG tetap muncul saat pemuat ikon eksternal diblokir");
  await page.setViewportSize({ width: 352, height: 1400 });
  await cards.screenshot({ path: "placeholder-mobile-gelap.png", scale: "css" });
  await page.emulateMedia({ colorScheme: "light" });
  await page.setViewportSize({ width: 768, height: 1150 });
  await cards.getByRole("radio", { name: "Ikon", exact: true }).evaluate((control) => control.blur());
  await cards.screenshot({ path: "placeholder-desktop.png", scale: "css" });
  return { total: checks.length, checks, blockedHosts: [...blockedHosts] };
}

async function run() {
  const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
  try {
    const page = await browser.newPage();
    const results = { placeholders: await verifyPlaceholders(page) };
    await page.close();
    for (const suite of ["../revisi-jarak-ikon/check-icon-gap.js", "../revisi-fitur-existing/check-preview.js"]) {
      const checkSuite = new Function("return (" + readFileSync(suite, "utf8") + ")")();
      const regressionPage = await browser.newPage();
      const errors = [];
      regressionPage.on("pageerror", (error) => errors.push(error.message));
      await regressionPage.goto(url);
      results[suite] = await checkSuite(regressionPage);
      if (errors.length) throw new Error(errors.join("\n"));
      await regressionPage.close();
    }
    writeFileSync("hasil-uji-placeholder-svg.json", JSON.stringify(results, null, 2) + "\n", "utf8");
    for (const [suite, result] of Object.entries(results)) console.log(suite + " · " + result.total + " pemeriksaan lulus");
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
