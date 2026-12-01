async (page) => {
  const view = page.frameLocator("iframe#codex-visualization");
  const preview = view.locator("#ph-branding-preview");
  const branding = view.locator("[data-brand]");
  const gap = view.getByRole("spinbutton", { name: "Jarak ikon dan teks" });
  const fileWidth = view.locator("#ph-logo-size");
  const checks = [];

  function assert(condition, description) {
    if (!condition) throw new Error(description);
    checks.push(description);
  }

  function switchMode(mode) {
    return view.locator('input[name="ph-brand-mode"][value="' + mode + '"] + span').click();
  }

  function sidebar(label) {
    return view.getByRole("button", { name: label, exact: true }).click();
  }

  function measuredGap() {
    return branding.evaluate((node) => {
      const icon = node.querySelector("[data-brand-image]").getBoundingClientRect();
      const name = node.querySelector("[data-brand-name]").getBoundingClientRect();
      return name.left - icon.right;
    });
  }

  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 768, height: 1100 });
  await switchMode("icon");
  await view.getByRole("radio", { name: "Ikon + nama situs", exact: true }).check();
  await sidebar("Expanded");
  assert(await gap.isVisible(), "Kontrol Jarak ikon dan teks tampil untuk Ikon + nama situs");
  assert(await gap.inputValue() === "10" && await measuredGap() === 10, "Nilai awal 10 px sesuai jarak Aurora");

  await gap.fill("22");
  assert(await measuredGap() === 22, "Perubahan langsung menghasilkan jarak 22 px");
  await gap.fill("0");
  assert(await measuredGap() === 0 && await gap.inputValue() === "0", "Jarak 0 px berlaku tanpa kembali ke default");
  await gap.fill("36");
  await gap.press("Tab");
  assert(await measuredGap() === 32 && await gap.inputValue() === "32", "Nilai di atas batas dibatasi ke 32 px");
  await gap.fill("-5");
  await gap.press("Tab");
  assert(await measuredGap() === 0 && await gap.inputValue() === "0", "Nilai negatif dibatasi ke 0 px");

  await gap.fill("18");
  await fileWidth.fill("75");
  assert(await measuredGap() === 18, "Jarak tetap 18 px setelah lebar ikon berubah");
  await sidebar("Collapsed");
  assert(await gap.isVisible() && !(await view.locator("[data-brand-name]").isVisible()) && await branding.getAttribute("data-show") === "icon",
    "Collapsed tetap ikon saja dan pengaturan jarak bisa disiapkan untuk Expanded");
  await gap.fill("19");
  await sidebar("Expanded");
  assert(await measuredGap() === 19, "Jarak yang diatur saat Collapsed terlihat ketika Expanded");

  await view.getByRole("radio", { name: "Ikon saja", exact: true }).check();
  assert(!(await gap.isVisible()), "Kontrol jarak tersembunyi saat Ikon saja");
  await switchMode("logo");
  assert(!(await gap.isVisible()), "Kontrol jarak tersembunyi pada Logo");
  await switchMode("name");
  assert(!(await gap.isVisible()), "Kontrol jarak tersembunyi pada Nama situs");
  await switchMode("icon");
  await view.getByRole("radio", { name: "Ikon + nama situs", exact: true }).check();
  assert(await measuredGap() === 19 && await gap.inputValue() === "19",
    "Jarak diingat selama sesi setelah berpindah tipe branding");
  await view.getByRole("button", { name: "Submit", exact: true }).click();
  const saved = await view.locator("[data-save-message]").textContent();
  assert(saved.includes("tersimpan untuk sesi preview") && await measuredGap() === 19,
    "Submit simulasi mempertahankan jarak yang dipilih");
  await preview.screenshot({ path: "preview-jarak-desktop.png" });

  await page.setViewportSize({ width: 352, height: 1400 });
  await gap.fill("32");
  const layout = await preview.evaluate(() => ({
    width: window.innerWidth,
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1
  }));
  assert(layout.width === 320 && !layout.overflow && await measuredGap() === 32, "Jarak maksimum muat di layar 320 px");
  return { total: checks.length, checks };
}
