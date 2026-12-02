async (page) => {
    const url = 'http://127.0.0.1/phoenix-device-limit-preview-qa';
    const file = 'D:/Laragon/www/laravel-13-phoenix/project-artifacts/account-device-limit-preview-20261202/revisi-device-limit/qa/preview-browser.html';
    const directory = file.slice(0, file.lastIndexOf('/'));
    const errors = [];
    const appRequests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
        if (message.type() === 'error') errors.push(message.text());
    });
    page.on('request', request => {
        if (new URL(request.url()).hostname.endsWith('.aruna') || request.method() !== 'GET') {
            appRequests.push(request.url());
        }
    });
    await page.route(url, route => route.fulfill({ path: file, contentType: 'text/html; charset=utf-8' }));
    await page.setViewportSize({ width: 1056, height: 900 });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(url);
    const frame = page.frameLocator('#codex-visualization');
    const root = frame.locator('#phoenix-device-limit-preview');
    await root.waitFor();
    const locate = selector => root.locator(selector);
    const button = name => root.getByRole('button', { name, exact: true });
    const tabs = name => root.getByRole('navigation').getByRole('button', { name, exact: true });
    const open = name => tabs(name).click();
    const deviceLimit = account => locate('[data-limit-account=' + account + ']');
    const openLimit = account => deviceLimit(account).click();
    const closeLimit = () => locate('#dl-cancel-limit').click();
    const saveLimit = () => locate('#dl-save-override').click();
    const start = () => button('Coba login').click();
    const get = selector => locate(selector).innerText();
    const assert = (condition, description) => {
        if (!condition) throw new Error(description);
    };
    const setDefault = async value => {
        await locate('#dl-default-limit').fill(String(value));
        await button('Submit').click();
    };
    const assertFit = async width => {
        const geometry = await root.evaluate((element) => {
            const right = element.getBoundingClientRect().right;
            const clipped = [...element.querySelectorAll('button, input, select, textarea, label, small, h2')]
                .filter(child => child.getClientRects().length && child.getBoundingClientRect().right > right + 1)
                .map(child => child.id || child.textContent.trim());
            return { width: element.clientWidth, scroll: element.scrollWidth, clipped };
        });
        assert(geometry.width === width && geometry.scroll <= width + 1 && !geometry.clipped.length,
            `Expected a fitting ${width}px layout: ${JSON.stringify(geometry)}`);
    };
    const screenshot = async name => page.screenshot({ path: directory + '/' + name + '.png', fullPage: true });

    await assertFit(1024);
    assert(await locate('#dl-user-table').isVisible().catch(() => false) || await locate('.dl-user-table').isVisible(), 'Manage User is the first screen');
    for (const account of ['dina', 'raka']) {
        assert(await deviceLimit(account).evaluate((limit, account) => {
            const edit = limit.previousElementSibling;
            return edit?.dataset.editAccount === account && edit.getBoundingClientRect().right < limit.getBoundingClientRect().left;
        }, account), 'Device Limit is immediately to the right of Edit for ' + account);
    }
    await screenshot('manage-user-desktop');
    await locate('[data-edit-account=dina]').click();
    assert(await locate('#dl-edit-dialog').isVisible() && !(await locate('#dl-limit-dialog').isVisible()), 'Edit opens its own dialog');
    assert(await get('#dl-edit-name') === 'Dina Pratama', 'Edit uses the clicked row');
    await locate('#dl-close-edit').click();
    await openLimit('raka');
    assert(await locate('#dl-limit-dialog').isVisible() && !(await locate('#dl-edit-dialog').isVisible()), 'Device Limit opens its own dialog');
    assert(await get('#dl-override-account-name') === 'Raka Wijaya', 'Device Limit uses the clicked row');
    assert(await locate('#dl-rule-inherit').isChecked() && !(await locate('#dl-custom-field').isVisible()), 'The default mode does not display a custom field');
    await locate('#dl-rule-custom').check();
    await locate('#dl-custom-limit').fill('1');
    await page.keyboard.press('Escape');
    assert(!(await locate('#dl-limit-dialog').isVisible()), 'Escape closes the limit dialog');
    assert(await deviceLimit('raka').evaluate(element => document.activeElement === element), 'Focus returns to the account action');
    await openLimit('raka');
    assert(await locate('#dl-rule-inherit').isChecked(), 'Escape discards the draft override');
    await closeLimit();

    await open('Privacy & Security Settings');
    assert(await locate('#dl-menu-version').inputValue() === 'v2', 'Legacy management menu');
    assert(await locate('#dl-registration').inputValue() === 'open', 'Legacy registration setting');
    assert(await locate('#dl-maintenance').inputValue() === 'inactive', 'Legacy maintenance setting');
    assert(await locate('#dl-offline-reason').isDisabled(), 'Offline reason is disabled with maintenance inactive');
    assert(await locate('#dl-rate-window').inputValue() === '60', 'Legacy global rate window');
    assert(await locate('#dl-rate-login').isChecked() && await locate('#dl-rate-login-count').inputValue() === '7', 'Legacy login rate control');
    assert(await locate('#dl-rate-signup').isChecked() && await locate('#dl-rate-signup-count').inputValue() === '7', 'Legacy signup rate control');
    assert(await locate('#dl-rate-signup-count').evaluate(input =>
        input.closest('.dl-field').nextElementSibling.contains(document.querySelector('#dl-default-limit'))),
        'The limit is directly under Signup Rate Limit');
    assert(await locate('#dl-default-limit').inputValue() === '3', 'Demo site default is 3');
    await screenshot('settings-desktop');
    const lightSurface = await locate('#dl-config-form').evaluate(element => getComputedStyle(element).backgroundColor);
    await button('Management Menu Version information').click();
    assert(await locate('#dl-menu-dialog').isVisible(), 'Existing info dialog opens');
    await button('Close').click();
    await locate('#dl-maintenance').selectOption('active');
    assert(await locate('#dl-offline-reason').isEnabled(), 'Offline reason can be edited in maintenance mode');
    await locate('#dl-maintenance').selectOption('inactive');
    await setDefault(0);
    assert(await locate('#dl-config-error').isVisible(), 'Zero is rejected for the site default');

    await open('Simulasi login');
    assert((await get('#dl-ready-count')).startsWith('3 dari 3'), 'Invalid default did not change the quota');
    await start();
    assert(await locate('#dl-login-full').isVisible() && !(await locate('#dl-login-success').isVisible()), 'Full account hits the device gate');
    assert((await get('#dl-device-options')).includes('Lokasi tidak tersedia'), 'Device list shows the location fallback');
    assert(await button('Tinjau pilihan').isDisabled(), 'A device must be selected');
    await locate('#dl-device-options input[value=phone]').check();
    await screenshot('login-penuh-desktop');
    await button('Tinjau pilihan').click();
    assert((await get('#dl-confirm-list')).includes('Denpasar'), 'Confirmation identifies the chosen device');
    assert(await locate('#dl-cancel-confirm').evaluate(element => element === document.activeElement), 'Dialog focuses the safe action');
    await page.keyboard.press('Escape');
    assert(!(await locate('#dl-confirm-dialog').isVisible()) && await locate('#dl-device-options input[value=phone]').isChecked(), 'Escape closes confirmation and keeps the choice');
    assert(!(await locate('#dl-login-success').isVisible()), 'Cancel does not sign in');
    await button('Tinjau pilihan').click();
    await button('Keluar dan lanjut masuk').click();
    assert((await get('#dl-success-message')).includes('Sesi terpilih sudah berakhir') && (await get('#dl-success-count')).startsWith('3 dari 3'), 'A confirmed replacement fills exactly one freed slot');
    await button('Kembali ke simulasi login').click();

    await open('Privacy & Security Settings');
    await locate('#dl-default-limit').fill('4');
    await locate('#dl-default-limit').press('Enter');
    assert(await locate('#dl-config-saved').isVisible(), 'Saving a valid site limit succeeds');
    await open('Simulasi login');
    assert((await get('#dl-ready-count')).startsWith('3 dari 4'), 'An inheriting account sees the new site default');
    await start();
    assert((await get('#dl-success-count')).startsWith('4 dari 4') && !(await locate('#dl-login-full').isVisible()), 'Login goes straight through when a slot is free');

    await open('Privacy & Security Settings');
    await button('Kelola batas khusus per akun').click();
    assert(await locate('.dl-user-table').isVisible(), 'The config link opens Manage User');
    await openLimit('dina');
    await locate('#dl-rule-custom').check();
    await locate('#dl-custom-limit').fill('2.5');
    await saveLimit();
    assert(await locate('#dl-override-error').isVisible(), 'The override must be an integer');
    await locate('#dl-custom-limit').fill('2');
    await screenshot('device-limit-desktop');
    await saveLimit();
    assert(!(await locate('#dl-limit-dialog').isVisible()) &&
        (await get('#dl-override-saved')).includes('Dina Pratama'), 'A valid save closes the dialog and identifies the account');
    await openLimit('dina');
    assert((await get('#dl-override-effective')).includes('2 sessions · Custom limit'), 'Override applies to the selected account');
    await closeLimit();
    await open('Privacy & Security Settings');
    await setDefault(5);
    await open('Manage User');
    await openLimit('dina');
    assert((await get('#dl-override-effective')).includes('2 sessions · Custom limit'), 'A site default change preserves the custom limit');
    await closeLimit();
    await openLimit('raka');
    assert((await get('#dl-override-effective')).includes('5 sessions · Site default'), 'A second account inherits the new default without the first account override');
    await closeLimit();
    await open('Simulasi login');
    await button('Kembali ke simulasi login').click();
    assert((await get('#dl-ready-count')).startsWith('3 dari 2'), 'Saving a lower limit does not end the simulated prior sessions');
    await start();
    assert((await get('#dl-full-description')).includes('Pilih 2 perangkat'), 'Lowering the cap requires enough space for the replacement');
    await locate('#dl-device-options input[value=desktop]').check();
    assert(await button('Tinjau pilihan').isDisabled(), 'One removal cannot make space here');
    await locate('#dl-device-options input[value=tablet]').check();
    await button('Tinjau pilihan').click();
    assert(await locate('#dl-confirm-list li').count() === 2, 'Confirmation includes both selected sessions');
    await button('Keluar dan lanjut masuk').click();
    assert((await get('#dl-success-count')).startsWith('2 dari 2'), 'After confirmation the new session respects the custom maximum');

    await open('Manage User');
    await openLimit('dina');
    await locate('#dl-rule-inherit').check();
    await saveLimit();
    await openLimit('dina');
    assert((await get('#dl-override-effective')).includes('5 sessions · Site default'), 'Removing the override restores inheritance');
    await closeLimit();
    await open('Privacy & Security Settings');
    await setDefault(3);
    await open('Simulasi login');
    await button('Kembali ke simulasi login').click();
    await start();
    await open('Privacy & Security Settings');
    await setDefault(4);
    await open('Simulasi login');
    assert((await get('#dl-full-heading')) === 'Slot tersedia', 'A pending login detects a freed slot');
    await button('Lanjut masuk').click();
    assert((await get('#dl-success-count')).startsWith('4 dari 4') && !(await get('#dl-success-message')).includes('Sesi terpilih'), 'An available slot needs no revocation');

    await open('Privacy & Security Settings');
    await setDefault(3);
    await page.setViewportSize({ width: 768, height: 900 });
    await assertFit(736);
    await page.setViewportSize({ width: 352, height: 850 });
    await page.emulateMedia({ colorScheme: 'dark' });
    await locate('#dl-config-form').evaluate((element, light) => new Promise((resolve, reject) => {
        let attempts = 0;
        function measure() {
            if (getComputedStyle(element).backgroundColor !== light) return resolve();
            if (attempts++ > 60) return reject(new Error('Dark theme did not activate'));
            requestAnimationFrame(measure);
        }
        measure();
    }), lightSurface);
    await assertFit(320);
    await screenshot('settings-mobile-dark');
    await open('Manage User');
    await assertFit(320);
    await openLimit('dina');
    await locate('#dl-rule-custom').check();
    await assertFit(320);
    assert(await locate('#dl-limit-dialog').evaluate(element => new Promise(resolve => {
        let frames = 0;
        function measure() {
            if (element.scrollHeight <= element.clientHeight + 1) return resolve(true);
            if (frames++ > 60) return resolve(false);
            requestAnimationFrame(measure);
        }
        measure();
    })), 'The custom limit and footer fit inside the dialog on mobile');
    await screenshot('device-limit-mobile-dark');
    await closeLimit();
    await open('Simulasi login');
    await button('Kembali ke simulasi login').click();
    await assertFit(320);
    await start();
    await assertFit(320);
    await locate('#dl-device-options input[value=phone]').check();
    await button('Tinjau pilihan').click();
    await assertFit(320);
    await screenshot('konfirmasi-mobile-dark');
    await button('Kembali').click();
    await button('Batal').click();
    assert((await get('#dl-ready-count')).startsWith('3 dari 3'), 'Cancel leaves all sessions available for another attempt');

    assert(!errors.length, 'Browser errors: ' + errors.join(' | '));
    assert(!appRequests.length, 'Unexpected app requests: ' + appRequests.join(' | '));
    return 'PASS: Device Limit after Edit on both rows, separate dialogs, keyboard dismissal and focus return, row-specific settings, defaults, login simulation, 1024/736/320px and dark mode. No browser errors or app requests.';
}
