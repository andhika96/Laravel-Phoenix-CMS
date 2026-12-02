const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const origin = 'https://laravel-13-phoenix.aruna';
const fixture = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).a;
const locations = JSON.parse(fs.readFileSync(path.join(__dirname, 'location-fixture-expectations.json'), 'utf8'));
const errors = [];

async function run() {
    const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
    try {
        const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
        await context.route('**/*', route => {
            const url = route.request().url();
            if (new URL(url).hostname === 'placehold.co') {
                return route.fulfill({
                    contentType: 'image/svg+xml',
                    body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#6C5CE7"/><text x="20" y="26" fill="#fff" text-anchor="middle" font-family="sans-serif" font-size="17">D</text></svg>',
                });
            }
            return url.startsWith(origin + '/') || url.startsWith('data:') ? route.continue() : route.abort();
        });
        const page = await context.newPage();
        page.on('pageerror', error => errors.push(error.message));
        assert.equal((await page.goto(origin + '/auth/login')).status(), 200);
        const csrf = await page.locator('meta[name=csrf-token]').getAttribute('content');
        const login = await page.request.post(origin + '/auth/login', {
            form: { email: fixture.email, password: fixture.password, _token: csrf },
            headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        });
        assert.equal((await login.json()).success, true);
        assert.equal((await page.goto(origin + '/account/devices')).status(), 200);
        await page.locator('#account-devices-title').waitFor();

        const displayed = (await page.locator('[data-device-location]').allTextContents()).map(value => value.trim());
        assert.deepEqual(displayed.sort(), [
            'Approx. ' + locations.city,
            'Approx. ' + locations.city,
            'Approx. ' + locations.regionFixture,
            'Approx. ' + locations.country,
            'Location unavailable',
        ].sort());
        const current = page.locator('.account-device-row').filter({ hasText: 'This device' });
        const app = page.locator('[data-device-channel="api"] [data-device-location]');
        assert.equal((await current.locator('[data-device-location]').textContent()).trim(), 'Location unavailable');
        assert.equal((await app.textContent()).trim(), 'Approx. ' + locations.city);
        await page.screenshot({ path: path.join(__dirname, 'lokasi-desktop.png'), animations: 'disabled' });

        await page.setViewportSize({ width: 320, height: 880 });
        await page.evaluate(() => localStorage.setItem('theme', 'dark'));
        assert.equal((await page.reload()).status(), 200);
        await page.locator('#account-devices-title').waitFor();
        assert.equal(await page.locator('.account-devices').evaluate(el => el.scrollWidth <= el.clientWidth + 1), true);
        assert.equal(await page.locator('html').getAttribute('data-bs-theme'), 'dark');
        await page.screenshot({ path: path.join(__dirname, 'lokasi-320-gelap.png'), animations: 'disabled', fullPage: true });
        assert.deepEqual(errors, []);
        fs.writeFileSync(path.join(__dirname, 'hasil-browser-lokasi.json'), JSON.stringify({
            checked: ['GeoIP city in web and Passport rows', 'region fixture', 'country-only GeoIP', 'loopback fallback', '320px dark layout'],
            displayed, apiLocationStored: locations.apiLocationStored, errors,
        }, null, 2));
        console.log('Passed browser checks for city, region, country, loopback, and dark 320px layout.');
    } finally {
        await browser.close();
    }
}

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
