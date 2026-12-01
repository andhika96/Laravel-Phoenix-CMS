const { readFileSync, writeFileSync } = require("node:fs");
const { chromium } = require(process.argv[2]);

async function runChecks() {
  const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
  const baselineOnly = process.argv.includes("--before");
  const suites = baselineOnly ? ["check-icon-gap.js"] : ["check-icon-gap.js", "../revisi-fitur-existing/check-preview.js"];
  const results = {};
  try {
    for (const suite of suites) {
      const execute = new Function("return (" + readFileSync(suite, "utf8") + ")")();
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto("http://127.0.0.1:17865/");
      results[suite] = await execute(page);
      if (errors.length) throw new Error(errors.join("\n"));
      await page.close();
      console.log(suite + " · " + results[suite].total + " pemeriksaan lulus");
    }
    if (!baselineOnly) writeFileSync("hasil-uji-jarak-ikon.json", JSON.stringify(results, null, 2) + "\n", "utf8");
  } finally {
    await browser.close();
  }
}

runChecks().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
