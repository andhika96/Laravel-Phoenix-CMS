import {chromium} from 'playwright-core';
const lightboxTestFile = new URL('./lightbox-browser-check.mjs', import.meta.url);
const qa=await import(lightboxTestFile);
const browser=await chromium.launch({executablePath:'C:/Users/aruna/AppData/Local/ms-playwright/chromium_headless_shell-1237/chrome-headless-shell-win64/chrome-headless-shell.exe'});
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';

try {
  const page = await qa.mountEditor(browser);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await qa.openVideo(page);
  const dialog = page.getByRole('dialog', { name: 'Media preview' });
  const close = dialog.getByRole('button', { name: 'Close lightbox' });
  const trigger = page.locator('.pb-pro-media-carousel').getByRole('button', { name: 'Play video' });
  assert.equal(await close.evaluate(button => button === document.activeElement), true);
  assert.equal(await dialog.locator('iframe').getAttribute('src'), 'https://www.youtube.com/embed/M7lc1UVf-VE');
  await dialog.frameLocator('iframe').getByText('Video uji Media Carousel').waitFor();

  const sidebar = page.locator('.side-panel');
  await sidebar.getByRole('button', { name: 'Style', exact: true }).click();
  const summary = sidebar.locator('summary').filter({ hasText: /^Lightbox$/ });
  await summary.click();
  const lightbox = summary.locator('xpath=..');
  await lightbox.locator('.pb-collapsible-body').evaluate(element => element.scrollIntoView({ block: 'end' }));
  const desktop = await qa.checkBounds(page, 'lightbox-desktop.png');
  await qa.settingsField(lightbox, 'Color').locator('input').fill('rgba(12,34,56,.8)');
  await qa.settingsField(lightbox, 'UI Color').locator('input').fill('#fde047');
  await qa.settingsField(lightbox, 'UI Hover Color').locator('input').fill('#c084fc');
  assert.equal(await dialog.evaluate(element => getComputedStyle(element).backgroundColor), 'rgba(12, 34, 56, 0.8)');
  assert.equal(await close.evaluate(element => getComputedStyle(element).color), 'rgb(253, 224, 71)');
  await close.hover();
  assert.equal(await close.evaluate(element => getComputedStyle(element).color), 'rgb(192, 132, 252)');

  const widthField = qa.settingsField(lightbox, 'Video Width');
  await widthField.locator('input[type=number]').fill('45');
  const narrowVideo = await qa.checkBounds(page);
  assert.ok(narrowVideo.video.width < desktop.video.width * 0.7);
  await widthField.locator('input[type=number]').fill('100');
  await page.getByTitle('Zoom out', { exact: true }).click();
  await page.locator('.canvas-region').evaluate(element => element.scrollTop = element.scrollHeight);
  const zoomed = await qa.checkBounds(page);
  assert.deepEqual(zoomed.preview, desktop.preview);

  await page.getByTitle('Mobile', { exact: true }).click();
  await page.setViewportSize({ width: 1280, height: 560 });
  const compact = await qa.checkBounds(page, 'lightbox-preview-mobile.png');
  assert.ok(compact.video.height <= compact.overlay.height - 108);
  await close.click();
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await trigger.evaluate(button => button === document.activeElement), true);

  await page.getByTitle('Desktop', { exact: true }).click();
  await page.setViewportSize({ width: 1680, height: 920 });
  await trigger.click();
  await close.waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await trigger.evaluate(button => button === document.activeElement), true);

  await trigger.click();
  const openAgain = await qa.checkBounds(page);
  await page.mouse.click(openAgain.overlay.left + 4, openAgain.overlay.top + 4);
  await dialog.waitFor({ state: 'hidden' });

  await sidebar.getByRole('button', { name: 'Content', exact: true }).click();
  const slide = sidebar.locator('.pb-pro-repeater__item').first();
  await qa.settingsField(slide, 'Type').locator('select').selectOption('image');
  await qa.settingsField(slide, 'Link').locator('select').selectOption('media');
  await page.locator('.pb-pro-media-carousel').getByRole('button', { name: 'Open image' }).click();
  await dialog.locator('img').waitFor();
  assert.ok(await dialog.locator('img').evaluate(img => img.complete && img.naturalWidth > 0));
  await close.click();
  await dialog.waitFor({ state: 'hidden' });
  assert.deepEqual(errors, []);

  const result = {
    desktop,
    updatedVideoWidth: narrowVideo.video.width,
    zoomed,
    compact,
    controls: ['Color', 'UI Color', 'UI Hover Color', 'Video Width'],
    closesWith: ['Close lightbox', 'Escape', 'backdrop'],
    imageLightbox: 'pass',
    pageErrors: errors,
  };
  await writeFile(new URL('browser-verification.json', lightboxTestFile), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result));
} finally {
  await browser.close();
}
