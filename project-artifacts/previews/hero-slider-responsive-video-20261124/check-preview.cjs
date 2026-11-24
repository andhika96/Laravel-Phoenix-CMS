async (page) => {
  const errors = [];
  const verify = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 960, height: 820 });
  await page.reload();
  const frame = page.frameLocator('iframe');
  const root = frame.locator('#phoenix-hero-preview');
  const source = frame.locator('#hero-active-source');
  const videoFile = frame.locator('#hero-active-file');
  const viewport = name => frame.locator('.hero-view-segments label').filter({ hasText: name });
  const sourceChoice = name => frame.locator('.hero-source-segments label').filter({ hasText: name });
  await root.waitFor();
  verify(await source.textContent() === 'Video Mobile', 'Initial Mobile source');
  verify(await videoFile.textContent() === 'mgs5ev-mobile.mp4', 'Initial Mobile filename');
  verify(await frame.locator('.hero-car').evaluate(img => img.complete && img.naturalWidth > 0), 'Embedded sample media');
  await root.screenshot({ path: 'preview-mobile-settings.png' });

  await viewport('Tablet').click();
  verify(await source.textContent() === 'Video Desktop di Tablet', 'Tablet should resolve Desktop source');
  await viewport('Mobile').click();
  await frame.getByLabel('Use separate mobile video').uncheck();
  verify(!await frame.locator('#hero-mobile-fields').isVisible(), 'Override fields hidden when disabled');
  verify(await source.textContent() === 'Video Desktop di Mobile', 'Mobile should inherit Desktop when disabled');
  await frame.getByLabel('Use separate mobile video').check();
  verify(await videoFile.textContent() === 'mgs5ev-mobile.mp4', 'Toggle restores configured mobile source');
  await frame.locator('#hero-mobile-file').fill('');
  verify(await source.textContent() === 'Video Desktop di Mobile', 'Mobile should inherit Desktop when blank');
  await frame.getByRole('button', { name: 'Media Library' }).click();
  await frame.getByRole('button', { name: 'mgs5ev-mobile.mp4' }).click();
  verify(await videoFile.textContent() === 'mgs5ev-mobile.mp4', 'Sample file picker');
  await sourceChoice('Desktop').click();
  verify(await frame.locator('#hero-desktop-file').isVisible(), 'Desktop edit panel available');
  verify(!await frame.locator('#hero-mobile-file').isVisible(), 'Only selected source settings visible');
  verify(await source.textContent() === 'Video Mobile', 'Source editing leaves the canvas viewport selected');
  await viewport('Desktop').click();
  verify(await videoFile.textContent() === 'mgs5ev-desktop.mp4', 'Desktop canvas source');
  await root.screenshot({ path: 'preview-desktop-settings.png' });

  await frame.getByText('Responsive Position', { exact: true }).click();
  await viewport('Mobile').click();
  await frame.locator('#hero-position-y').focus();
  await frame.locator('#hero-position-y').press('ArrowLeft');
  verify(await frame.locator('#hero-position-y-label').textContent() === '87%', 'Mobile position keyboard step');
  verify(await frame.locator('#hero-copy').evaluate(el => el.style.top) === '87%', 'Caption stays inside frame and updates');
  await viewport('Desktop').click();
  verify(await frame.locator('#hero-position-y-label').textContent() === '86%', 'Desktop placement remains independent');
  await viewport('Mobile').click();
  verify(await frame.locator('#hero-position-y-label').textContent() === '87%', 'Mobile placement persists across view switches');

  for (const width of [1024, 736, 375, 320]) {
    await page.setViewportSize({ width, height: 950 });
    verify(await root.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'Overflow at ' + width + 'px');
    const scene = frame.locator('.hero-scene');
    verify(await scene.evaluate(el => el.clientWidth > 0), 'Canvas visible at ' + width + 'px');
  }
  verify(errors.length === 0, 'Browser errors: ' + errors.join(', '));
  return 'Passed: source switching, tablet/mobile fallback, picker, keyboard position, per-device position state, asset load, and 320–1024 px reflow.';
}