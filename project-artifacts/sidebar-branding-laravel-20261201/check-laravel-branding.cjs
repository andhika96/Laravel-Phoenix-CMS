const { chromium } = require(process.argv[2]);
const assert = require("node:assert/strict");
const { writeFileSync } = require("node:fs");
const path = require("node:path");

const base = "http://127.0.0.1:17868";
const settingsUrl = base + "/awesome_admin/config";
const logoFixture = path.resolve("../../public/assets/logos/laraphoenix_colored.png");
const thumbnailFixture = path.resolve("../../public/assets/logos/laraphoenix_onlybird_colored_2.png");

async function login(page) {
  await page.goto(base + "/auth/login");
  const csrf = await page.locator('meta[name="csrf-token"]').getAttribute("content");
  const response = await page.request.post(base + "/auth/login", {
    form: { email: "sidebar-qa@example.test", password: "Branding-QA-20261201!", _token: csrf },
    headers: { Accept: "application/json" }
  });
  assert.equal((await response.json()).success, true, "Login QA harus berhasil");
}

async function run() {
  const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, reducedMotion: "reduce" });
    const errors = [];
    const passed = [];
    page.on("pageerror", error => errors.push(error.message));
    const root = page.locator("#logoSettingsSection");
    const preview = root.locator(".ph-brand");
    const sidebar = page.locator("#sidebar.ph-sidebar");
    const actualBrand = sidebar.locator(":scope > .ph-sidebar-logo-container");

    async function openSettings() {
      const response = await page.goto(settingsUrl, { waitUntil: "domcontentloaded" });
      assert.equal(response.status(), 200);
      await root.locator("#siteLogoSettings:not([v-cloak])").waitFor();
    }

    async function chooseMode(mode) {
      await root.locator('input[name="site_branding_type"][value="' + mode + '"] + span').click();
    }

    async function chooseIconLayout(layout) {
      await root.locator('input[name="site_branding_icon_layout"][value="' + layout + '"]').check();
    }

    async function checkMode(mode, collapsed, display, parts) {
      await root.getByRole("button", { name: collapsed ? "Collapsed" : "Expanded", exact: true }).click();
      const sidebarIsExpanded = (await sidebar.getAttribute("class")).split(/\s+/).includes("ph-expanded");
      if (sidebarIsExpanded === collapsed) await page.evaluate(() => window.toggleSidebar());
      await page.waitForFunction(expected => document.querySelector("#sidebar").classList.contains("ph-expanded") === expected, !collapsed);
      assert.equal(await preview.getAttribute("data-show"), display);
      assert.equal(await actualBrand.getAttribute("data-site-branding"), mode);
      const visible = await Promise.all([".ph-app-logo-icon img", ".ph-app-logo-text", ".ph-app-logo-initial"]
        .map(selector => actualBrand.locator(selector).isVisible()));
      assert.deepEqual(visible, parts, mode + " / " + (collapsed ? "collapsed" : "expanded"));
      if (mode === "icon" && collapsed) {
        assert.equal(await actualBrand.locator("img").evaluate(img => img.getBoundingClientRect().width), 28);
      }
      passed.push(mode + " / " + (collapsed ? "Collapsed" : "Expanded") + " / " + display);
    }

    async function submit() {
      const responsePromise = page.waitForResponse(response => response.url() === settingsUrl && response.request().method() === "POST");
      await page.locator(".btn-submit-data").click();
      const response = await responsePromise;
      const result = await response.json();
      assert.equal(response.status(), 200, JSON.stringify(result));
      assert.equal(result.success, true, JSON.stringify(result));
      await page.locator(".btn-submit-data").waitFor();
      return result.branding;
    }

    await login(page);
    await openSettings();
    assert.equal(await root.locator(".ph-mode-art svg").count(), 3);
    assert.equal(await root.locator(".ph-mode-art img").count(), 0);
    await page.locator('input[name="site_name"]').fill("élara Phoenix QA");

    await chooseMode("logo");
    const choosingLogo = page.waitForEvent("filechooser");
    await root.getByRole("button", { name: "Pilih logo", exact: true }).click();
    await (await choosingLogo).setFiles(logoFixture);
    await root.getByText("laraphoenix_colored.png", { exact: true }).first().waitFor();
    await root.locator("#siteLogoWidthUnit").selectOption("px");
    await root.locator("#siteLogoWidthValue").fill("140");
    await checkMode("logo", false, "logo", [true, false, false]);
    await root.locator("#siteLogoWidthReadout").getByText(/140px/).waitFor();
    await checkMode("logo", true, "initial", [false, false, true]);
    assert.equal(await actualBrand.locator(".ph-app-logo-initial").textContent(), "É");

    await chooseMode("name");
    await checkMode("name", false, "name", [false, true, false]);
    await checkMode("name", true, "initial", [false, false, true]);

    await chooseMode("icon");
    await root.locator("#siteLogoDropZone").evaluate(async target => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 96;
      const context = canvas.getContext("2d");
      context.fillStyle = "#5b43ba";
      context.fillRect(0, 0, 96, 96);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp"));
      const transfer = new DataTransfer();
      transfer.items.add(new File([blob], "ikona-qa.webp", { type: blob.type }));
      target.dispatchEvent(new DragEvent("dragover", { dataTransfer: transfer, bubbles: true, cancelable: true }));
      if (!target.classList.contains("is-dragging")) await new Promise(resolve => requestAnimationFrame(resolve));
      if (!target.classList.contains("is-dragging")) throw new Error("Drag highlighting failed");
      target.dispatchEvent(new DragEvent("drop", { dataTransfer: transfer, bubbles: true, cancelable: true }));
    });
    await root.getByText("ikona-qa.webp", { exact: true }).first().waitFor();
    const iconInput = root.locator('input[type="file"][name="site_logo"]');
    await iconInput.setInputFiles({ name: "salah.txt", mimeType: "text/plain", buffer: Buffer.from("text") });
    await root.getByRole("alert").getByText("Gunakan gambar PNG, JPG, atau WebP.").waitFor();
    await iconInput.setInputFiles({ name: "kelebihan.png", mimeType: "image/png", buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
    await root.getByRole("alert").getByText("Ukuran file melebihi 5 MB.").waitFor();
    assert.match(await root.locator("#siteLogoDropZone").innerText(), /ikona-qa.webp/);

    await chooseIconLayout("only");
    await checkMode("icon", false, "icon", [true, false, false]);
    await checkMode("icon", true, "icon", [true, false, false]);
    await chooseIconLayout("with-name");
    await root.locator("#siteBrandingGap").fill("22");
    await root.locator("#siteLogoWidthValue").fill("75");
    await checkMode("icon", false, "icon-name", [true, true, false]);
    assert.equal(await actualBrand.locator(".ph-app-logo-icon").evaluate(node => getComputedStyle(node).marginInlineEnd), "22px");
    assert.equal(await preview.evaluate(node => getComputedStyle(node).gap), "22px");
    await root.locator("#siteLogoWidthReadout").getByText(/25\.5 px/).waitFor();
    await checkMode("icon", true, "icon", [true, false, false]);
    await root.getByRole("button", { name: "Expanded", exact: true }).click();
    await root.screenshot({ path: "branding-icon-before-submit.png", animations: "disabled" });

    const saved = await submit();
    assert.equal(saved.mode, "icon");
    assert.equal(saved.gap, 22);
    assert.equal(saved.assets.logo.width, 140);
    assert.equal(saved.assets.icon.width, 75);
    assert.notEqual(saved.assets.logo.name, saved.assets.icon.name);
    assert.equal((await page.request.get(saved.assets.logo.src)).status(), 200);
    assert.equal((await page.request.get(saved.assets.icon.src)).status(), 200);
    await openSettings();
    assert.equal(await root.locator("#siteBrandingGap").inputValue(), "22");
    await checkMode("icon", false, "icon-name", [true, true, false]);
    const resaved = await submit();
    assert.equal(resaved.assets.icon.name, saved.assets.icon.name);
    assert.equal(resaved.assets.logo.name, saved.assets.logo.name);
    passed.push("Submit dua slot, reload, Submit ulang tanpa unggah ulang");

    await chooseMode("logo");
    assert.equal(await root.locator("#siteLogoWidthValue").inputValue(), "140");
    assert.deepEqual(await root.locator("#siteLogoWidthUnit option").allTextContents(), ["%", "px", "em", "rem", "pt"]);
    await checkMode("logo", false, "logo", [true, false, false]);
    await root.screenshot({ path: "branding-logo-saved.png", animations: "disabled" });
    await root.getByRole("button", { name: "Hapus logo", exact: true }).click();
    assert.match(await root.locator("#siteLogoDropZone").innerText(), /Logo bawaan Phoenix/);
    await page.locator('input[type="file"][name="file"]').setInputFiles(thumbnailFixture);
    const withoutLogo = await submit();
    assert.equal(withoutLogo.assets.logo.name, null);
    assert.equal(withoutLogo.assets.icon.name, saved.assets.icon.name);
    assert.equal((await page.request.get(saved.assets.logo.src)).status(), 404);
    assert.equal((await page.request.get(saved.assets.icon.src)).status(), 200);
    passed.push("Hapus file logo, fallback, akses file ikon, dan simpan thumbnail lama");

    await page.evaluate(() => localStorage.setItem("theme", "dark"));
    await page.setViewportSize({ width: 390, height: 950 });
    await openSettings();
    await chooseMode("icon");
    const mobile = await root.evaluate(node => ({
      columns: getComputedStyle(node.querySelector(".ph-columns")).gridTemplateColumns,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      scheme: getComputedStyle(node).colorScheme
    }));
    assert.equal(mobile.overflow, false);
    assert.equal(mobile.columns.split(" ").length, 1);
    assert.equal(mobile.scheme, "dark");
    await root.screenshot({ path: "branding-mobile-dark.png", animations: "disabled" });
    assert.deepEqual(errors, []);
    passed.push("Layout gelap 390 px, tanpa JavaScript page error");
    writeFileSync("browser-results.json", JSON.stringify({ passed, errors }, null, 2) + "\n");
    console.log(JSON.stringify({ passed, errors }, null, 2));
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
