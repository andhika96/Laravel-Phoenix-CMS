async (page) => {
  const frame = page.frameLocator("iframe#codex-visualization");
  const settings = frame.locator("#ph-branding-preview");
  const logo = frame.locator('[name="ph-brand-mode"][value="logo"] + .ph-mode-face');
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 768, height: 840 });
  await logo.click();
  await frame.getByRole("button", { name: "Expanded", exact: true }).click();
  const sample = frame.locator("[data-brand-image][data-logo-example]");
  const background = await sample.evaluate((element) => getComputedStyle(element).backgroundColor);
  if (!background.includes("245, 240, 250")) throw new Error("Aset contoh belum terbaca pada tema gelap: " + background);
  await settings.screenshot({ path: "preview-logo-dark.png" });
  await page.emulateMedia({ colorScheme: "light" });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  await page.setViewportSize({ width: 352, height: 1200 });
  await frame.locator('[name="ph-brand-mode"][value="icon"] + .ph-mode-face').click();
  const touch = await settings.evaluate((element) => {
    const control = element.querySelector('[data-preview-mode="collapsed"]');
    return {
      coarse: window.matchMedia("(pointer: coarse)").matches,
      height: control.getBoundingClientRect().height,
      width: window.innerWidth,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1
    };
  });
  if (!touch.coarse || touch.height < 44 || touch.width !== 320 || touch.overflow) throw new Error("Layout sentuh: " + JSON.stringify(touch));
  await frame.getByRole("button", { name: "Collapsed", exact: true }).tap();
  const rendering = await frame.locator("[data-brand]").getAttribute("data-show");
  if (rendering !== "icon") throw new Error("Toggle sentuh tidak memperbarui preview");
  await settings.screenshot({ path: "preview-mobile-touch.png" });
  return { darkLogoBackground: background, touch };
}