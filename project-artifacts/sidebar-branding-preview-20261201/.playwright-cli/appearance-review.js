async (page) => {
  const frame = page.frameLocator("iframe#codex-visualization");
  const settings = frame.locator("#ph-branding-preview");
  const mode = (value) => frame.locator('input[name="ph-brand-mode"][value="' + value + '"] + span').click();
  await page.setViewportSize({ width: 768, height: 850 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await mode("icon");
  await frame.getByRole("button", { name: "Expanded" }).click();
  await settings.screenshot({ path: "preview-inline.png" });
  await page.emulateMedia({ colorScheme: "dark" });
  await mode("logo");
  await settings.screenshot({ path: "preview-logo-dark.png" });
  return { fontsLoaded: await settings.evaluate(() => document.fonts.check('700 16px "Phoenix Preview Nunito"')) };
}
