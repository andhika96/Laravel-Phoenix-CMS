const assert = require('node:assert/strict');
const { chromium } = require(process.env.PHOENIX_QA_PLAYWRIGHT);

async function run() {
    const origin = 'http://127.0.0.1:18742';
    const browser = await chromium.launch({ channel: 'chrome' });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.setDefaultTimeout(10000);
    try {
        const configResponse = await page.goto(origin + '/awesome_admin/config');
        assert.equal(configResponse.status(), 200);
        const branding = JSON.parse(await page.locator('#siteLogoSettings').getAttribute('data-branding'));
        const expectedSrc = branding.assets.logo.src;
        assert.equal(expectedSrc, origin + '/awesome_admin/config/logo/qa-wordmark.png');

        const imageResponse = page.waitForResponse(response => response.url() === expectedSrc);
        const editor = await page.goto(origin + '/awesome_admin/header-navigation');
        assert.equal(editor.status(), 200);
        assert.equal((await imageResponse).status(), 200);
        const frame = await page.locator('#headerPreviewPage').contentFrame();
        const upload = frame.locator('header .ph-fe-brand img');
        await page.locator('#headerPreviewPage[data-preview-state=ready]').waitFor({ state: 'attached' });

        async function readImage(width) {
            await upload.evaluate(image => image.decode());
            const metrics = await upload.evaluate(image => {
                const size = image.getBoundingClientRect();
                return {
                    viewport: innerWidth, src: image.currentSrc, alt: image.alt,
                    width: size.width, height: size.height,
                    naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
                };
            });
            assert.equal(metrics.src, expectedSrc);
            assert.equal(metrics.alt, branding.siteName);
            assert.equal(metrics.viewport, width);
            assert.ok(metrics.width > 0 && metrics.width <= Math.min(160, width * .4));
            assert.ok(metrics.height > 0 && metrics.height <= 36);
            assert.ok(Math.abs(metrics.width / metrics.height - metrics.naturalWidth / metrics.naturalHeight) < .01);
            return metrics;
        }

        const sizes = {};
        for (const [device, width] of [['desktop', 1440], ['tablet', 820], ['mobile', 430]]) {
            await page.locator('button[data-preview-device=' + device + ']').click();
            await upload.evaluate((image, target) => new Promise((resolve, reject) => {
                const win = image.ownerDocument.defaultView;
                if (win.innerWidth === target) return resolve();
                const onResize = () => {
                    if (win.innerWidth !== target) return;
                    win.removeEventListener('resize', onResize);
                    resolve();
                };
                win.addEventListener('resize', onResize);
                win.setTimeout(() => reject(new Error('Preview width did not reach ' + target)), 3000);
            }), width);
            sizes[device] = await readImage(width);
        }

        await page.locator('button[data-preview-device=desktop]').click();
        await page.getByRole('tab', { name: 'Layout', exact: true }).click();
        const position = page.locator('[data-control=logoPosition]');
        const [draftResponse] = await Promise.all([
            page.waitForResponse(response => response.url().endsWith('/header-navigation/preview-header')),
            position.getByRole('button', { name: 'Right', exact: true }).click(),
        ]);
        assert.equal(draftResponse.status(), 200);
        assert.ok((await draftResponse.text()).includes(expectedSrc));
        await frame.locator('.ph-fe-header.ph-fe-layout-logo-right').waitFor({ state: 'attached' });
        const afterDraft = await readImage(1440);
        await page.locator('#headerPreviewPage').screenshot({ path: 'preview-desktop.png' });
        console.log(JSON.stringify({ browser: 'Chrome ' + browser.version(), fixture: 'SQLite in memory', sizes, draft: afterDraft }, null, 2));
    } finally {
        await browser.close();
    }
}

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
