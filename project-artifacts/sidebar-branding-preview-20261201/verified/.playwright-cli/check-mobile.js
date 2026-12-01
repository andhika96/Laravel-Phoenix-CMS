async (page) => {
  const frame = page.frameLocator("iframe#codex-visualization");
  const settings = frame.locator("#ph-branding-preview");
  await page.setViewportSize({ width: 352, height: 1200 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await frame.locator('[name="ph-brand-mode"][value="icon"] + .ph-mode-face').tap();
  const touch = await settings.evaluate((element) => {
    const control = element.querySelector('[data-preview-mode="collapsed"]');
    return {
      coarse: window.matchMedia("(pointer: coarse)").matches,
      buttonHeight: control.getBoundingClientRect().height,
      width: window.innerWidth,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1
    };
  });
  if (!touch.coarse || touch.buttonHeight < 44 || touch.width !== 320 || touch.overflow) throw new Error("Layout sentuh: " + JSON.stringify(touch));
  await frame.getByRole("button", { name: "Collapsed", exact: true }).tap();
  if (await frame.locator("[data-brand]").getAttribute("data-show") !== "icon") throw new Error("Toggle sentuh tidak memperbarui preview");
  await settings.screenshot({ path: "preview-mobile-touch.png" });
  return touch;
}