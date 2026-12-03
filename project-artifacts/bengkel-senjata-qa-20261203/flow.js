async (page) => {
  const folder = 'D:/Laragon/www/laravel-13-phoenix/project-artifacts/bengkel-senjata-qa-20261203/verified/';
  const pageUrl = 'file:///C:/Users/aruna/Documents/Codex/2026-12-03/bengkel-senjata.html';
  const errors = [];
  const network = [];
  const assert = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  const click = (id) => page.locator('#' + id).click();
  const text = async (id) => (await page.locator('#' + id).textContent()).trim();
  const stock = (key) => text('stock-' + key);
  const fillOdds = async (weights) => {
    for (const [key, value] of Object.entries(weights)) {
      await page.locator('#odds-' + key).fill(String(value));
    }
  };
  const setOdds = async (target, weights) => {
    await click('settings');
    await page.locator('#odds-target').selectOption(target);
    await fillOdds(weights);
    await click('save-odds');
  };
  const runAttempt = async () => {
    await click('autofill');
    await click('attempt');
    await click('confirm-attempt');
  };
  const noOverflow = () => page.evaluate(() =>
    document.documentElement.scrollWidth <= document.documentElement.clientWidth
  );

  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (/^https?:/.test(request.url())) network.push(request.url());
  });

  await page.context().setOffline(true);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(pageUrl);
  assert((await page.locator('h1').textContent()) === 'Bengkel Senjata', 'Standalone page did not load');
  assert(await text('weapon-level') === '+2', 'Initial weapon level should be +2');
  assert(await text('success-value') === '70%', 'Initial odds should be 70%');
  assert(await page.locator('#attempt').isDisabled(), 'An attempt without materials must be disabled');
  assert(await page.locator('#weapon-art').evaluate((img) => img.complete && img.naturalWidth > 0), 'Embedded art did not load');
  assert(await noOverflow(), 'Desktop layout overflows');
  await page.screenshot({ path: folder + 'desktop.png', fullPage: true });

  await click('settings');
  await fillOdds({ success: 100, keep: 5, down: 0, destroy: 0 });
  assert(await page.locator('#save-odds').isDisabled(), 'Invalid 105% total can be saved');
  assert((await text('odds-total')).includes('105%'), 'The draft total should be visible');
  await fillOdds({ success: 99.99, keep: 0.01, down: 0, destroy: 0 });
  assert(await page.locator('#save-odds').isEnabled(), 'An exact 100% total with fractional odds is rejected');
  await page.screenshot({ path: folder + 'settings.png' });
  await fillOdds({ success: 100, keep: 0, down: 0, destroy: 0 });
  await click('save-odds');
  assert(await text('success-value') === '100%', 'New odds were not applied');

  await page.locator('button[data-material="prism"]').click();
  assert(await page.locator('button[data-material="prism"]').getAttribute('aria-pressed') === 'true', 'Material could not be placed individually');
  assert(await page.locator('#attempt').isDisabled(), 'A partially filled recipe can be attempted');
  await click('autofill');
  await click('attempt');
  await click('cancel-attempt');
  assert(await stock('prism') === '16', 'Cancel should preserve material stock');
  await click('attempt');
  await click('confirm-attempt');
  assert(await text('weapon-level') === '+3', 'Guaranteed success did not upgrade the weapon');
  assert(await stock('prism') === '15' && await stock('alloy') === '28' && await stock('core') === '11', 'Upgrade consumed the wrong quantities');
  assert(await page.locator('#attempt').isDisabled(), 'The completed recipe could be charged a second time');

  await setOdds('3', { success: 0, keep: 100, down: 0, destroy: 0 });
  await runAttempt();
  assert(await text('weapon-level') === '+3' && (await text('result')).includes('tetap'), 'Safe failure should leave the weapon at +3');
  assert(await stock('prism') === '14', 'A failed attempt should consume its materials');

  await setOdds('3', { success: 0, keep: 0, down: 100, destroy: 0 });
  await runAttempt();
  assert(await text('weapon-level') === '+2' && (await text('result')).includes('turun'), 'Downgrade should remove one level');

  await click('mode-combine');
  await setOdds('combine', { success: 100, keep: 0, down: 0, destroy: 0 });
  await click('autofill');
  await page.screenshot({ path: folder + 'combine.png', fullPage: true });
  await click('attempt');
  await click('confirm-attempt');
  assert((await text('weapon-name')).includes('Nova') && await text('weapon-level') === '+2', 'Combine should evolve the weapon and preserve its current level');
  assert(await stock('prism') === '11' && await stock('alloy') === '14' && await stock('seal') === '5', 'Combine consumed the wrong materials');
  assert(await page.locator('#attempt').isDisabled(), 'An evolved weapon can be evolved again');

  await page.reload();
  assert((await text('weapon-name')).includes('Nova') && await stock('prism') === '11', 'Reload did not preserve weapon state and stock');
  assert(await text('success-value') === '100%', 'Reload did not preserve the saved +2 odds');
  assert(await page.locator('#history-list > li').count() === 4, 'Reload did not preserve attempt history');

  await setOdds('2', { success: 0, keep: 0, down: 0, destroy: 100 });
  await runAttempt();
  assert((await text('result')).includes('hancur'), 'The destruction outcome was not applied');
  assert(await page.locator('#weapon option').count() === 1, 'A destroyed weapon remained in inventory');
  assert(await text('weapon-name') === 'Heliks' && await text('weapon-level') === '+0', 'The remaining weapon was not selected');

  await click('mode-combine');
  await setOdds('combine', { success: 0, keep: 0, down: 100, destroy: 0 });
  assert(await text('keep-value') === '100%' && await text('down-value') === '0%', 'At +0 the displayed odds must reflect the level floor');
  await runAttempt();
  assert(await text('weapon-level') === '+0' && (await text('result')).includes('tetap'), 'Level floor did not resolve as a safe failure');

  await setOdds('combine', { success: 0, keep: 0, down: 0, destroy: 100 });
  await runAttempt();
  assert(await page.locator('#weapon').isDisabled(), 'Empty inventory is not handled');
  assert(await page.locator('#attempt').isDisabled(), 'An attempt can start without a weapon');
  await click('settings');
  page.once('dialog', (dialog) => dialog.accept());
  await click('reset-inventory');
  assert(await page.locator('#weapon option').count() === 2 && await stock('prism') === '16', 'Restoring the demo inventory did not restore the starting stock and weapons');

  await page.evaluate(() => {
    const key = 'bengkel-senjata-v1';
    const fixture = JSON.parse(localStorage.getItem(key));
    fixture.weapons[0].level = 6;
    fixture.stock.seal = 0;
    localStorage.setItem(key, JSON.stringify(fixture));
  });
  await page.reload();
  await setOdds('6', { success: 100, keep: 0, down: 0, destroy: 0 });
  await runAttempt();
  assert(await text('weapon-level') === '+7' && await page.locator('#attempt').isDisabled(), 'Upgrade did not stop at +7');
  await click('mode-combine');
  await click('autofill');
  assert(await page.locator('#attempt').isDisabled() && (await text('attempt-hint')).includes('kurang'), 'Combine could begin with missing stock');

  for (const width of [768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    assert(await noOverflow(), 'Layout overflows at ' + width + ' px');
  }

  const mobileContext = await page.context().browser().newContext({
    offline: true, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true
  });
  try {
    const mobile = await mobileContext.newPage();
    mobile.on('pageerror', (error) => errors.push(error.message));
    await mobile.goto(pageUrl);
    await mobile.screenshot({ path: folder + 'mobile.png', fullPage: true });
    await mobile.setViewportSize({ width: 320, height: 720 });
    assert(await mobile.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth), '320px layout overflows');
    await mobile.locator('#settings').tap();
    assert(await mobile.locator('#settings-dialog').isVisible(), 'Settings do not open on touch layout');
    assert(await mobile.evaluate(() => {
      const dialog = document.querySelector('#settings-dialog');
      return dialog.getBoundingClientRect().width < innerWidth && dialog.scrollWidth <= dialog.clientWidth;
    }), 'Settings overflow at 320px');
  } finally {
    await mobileContext.close();
  }

  assert(errors.length === 0, 'Browser errors: ' + errors.join(', '));
  assert(network.length === 0, 'Page made network requests: ' + network.join(', '));
  const result = 'PASS: four outcomes, combine, material stock, cancellation, +7 cap, probability validation, persistence, offline operation, and responsive layout';
  await page.evaluate((message) => { window.bengkelQaResult = message; }, result);
  return result;
}