async (page) => {
    const origin = 'https://laravel-13-phoenix.aruna';
    const loginPath = '/auth/login';
    const previewPath = '/awesome_admin/header-navigation/preview-header';
    const writes = [];
    const allowedWrites = new Set([loginPath, previewPath]);
    const check = (value, message) => {
        if (!value) throw new Error(message);
    };

    await page.context().route('**/*', route => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.origin !== origin) return route.abort();
        if (['GET', 'HEAD', 'OPTIONS'].includes(request.method())) return route.continue();
        const allowed = request.method() === 'POST' && allowedWrites.has(url.pathname);
        writes.push({ method: request.method(), path: url.pathname, allowed });
        return allowed ? route.continue() : route.abort();
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(origin + loginPath);
    if (new URL(page.url()).pathname === loginPath) {
        const email = process.env.PHOENIX_PREVIEW_QA_EMAIL;
        const password = process.env.PHOENIX_PREVIEW_QA_PASSWORD;
        check(email && password, 'Missing browser test login environment');
        check(new URL(page.url()).origin === origin, 'Unexpected login origin');
        const form = page.locator('form[action$="/auth/login"]');
        await form.locator('input[name=email]').fill(email);
        await form.locator('input[name=password]').fill(password);
        const [login] = await Promise.all([
            page.waitForResponse(response => response.url() === origin + loginPath && response.request().method() === 'POST'),
            form.locator('button[type=submit], input[type=submit]').first().click(),
        ]);
        check(login.ok(), 'Login HTTP status ' + login.status());
        const result = await login.json().catch(() => ({}));
        check(result.success !== false, 'Login failed or needs an additional step');
    }

    await page.goto(origin + '/awesome_admin/config');
    const branding = JSON.parse(await page.locator('#siteLogoSettings').getAttribute('data-branding', { timeout: 10000 }));
    const wordmark = branding.assets.logo.src;
    const expectedSrc = wordmark ?? branding.assets.icon.src ?? branding.defaultSrc;

    await page.goto(origin + '/awesome_admin/header-navigation');
    const frame = page.frameLocator('#headerPreviewPage');
    const brand = frame.locator('header .ph-fe-brand');
    const logo = brand.locator('img.ph-fe-preview-logo');
    await page.locator('#headerPreviewPage[data-preview-state=ready]').waitFor({ state: 'attached', timeout: 15000 });

    async function measure(width) {
        await logo.waitFor();
        await logo.evaluate(image => image.decode());
        const actual = await logo.evaluate(image => {
            const bounds = image.getBoundingClientRect();
            return {
                src: image.currentSrc,
                alt: image.alt,
                naturalWidth: image.naturalWidth,
                viewportWidth: innerWidth,
                width: bounds.width,
                height: bounds.height,
                pageFits: document.documentElement.scrollWidth <= innerWidth + 1,
            };
        });
        check(actual.src === expectedSrc, 'Preview image differs from Site Config');
        check(actual.naturalWidth > 0 && actual.width > 0, 'Preview image failed to load');
        check(actual.alt === (wordmark ? branding.siteName : ''), 'Incorrect accessible name');
        check((await brand.innerText()).trim() === (wordmark ? '' : branding.siteName), 'Incorrect brand text');
        check(actual.viewportWidth === width && actual.pageFits, 'Preview layout exceeds its viewport');
        check(actual.height <= 36 && actual.width <= (wordmark ? Math.min(160, width * .4) : 36), 'Logo exceeds header limits');
        return actual;
    }

    const sizes = {};
    for (const [device, width] of [['desktop', 1440], ['tablet', 820], ['mobile', 430]]) {
        const button = page.locator('button[data-preview-device=' + device + ']');
        await button.click();
        await logo.evaluate((image, expected) => new Promise((resolve, reject) => {
            const window = image.ownerDocument.defaultView;
            if (window.innerWidth === expected) return resolve();
            const listener = () => {
                if (window.innerWidth !== expected) return;
                window.removeEventListener('resize', listener);
                resolve();
            };
            window.addEventListener('resize', listener);
            window.setTimeout(() => reject(new Error('Preview did not resize to ' + expected)), 4000);
        }), width);
        sizes[device] = await measure(width);
    }

    await page.locator('button[data-preview-device=desktop]').click();
    const control = page.locator('[data-control=logoPosition]');
    const layout = page.locator('details').filter({ has: control });
    if (await layout.getAttribute('open') === null) await layout.locator('summary').click();
    const button = control.locator('button:not(.is-active)').first();
    const position = await button.getAttribute('data-value');
    const [draft] = await Promise.all([
        page.waitForResponse(response => response.url() === origin + previewPath && response.request().method() === 'POST'),
        button.click(),
    ]);
    check(draft.ok(), 'Draft preview HTTP status ' + draft.status());
    await frame.locator('.ph-fe-header.ph-fe-layout-logo-' + position).waitFor({ state: 'attached' });
    const afterDraft = await measure(1440);
    await page.locator('#headerPreviewPage').screenshot({ path: 'preview-desktop.png' });

    const home = await page.context().newPage();
    try {
        const response = await home.goto(origin + '/home');
        check(response.ok(), 'Frontend HTTP status ' + response.status());
        const publicBrand = home.locator('header .ph-fe-brand');
        check((await publicBrand.innerText()).trim() === branding.siteName, 'Unexpected frontend brand text');
        check(await publicBrand.locator('img.ph-fe-preview-logo').count() === 0, 'Preview logo leaked into the frontend');
    } finally {
        await home.close();
    }
    check(writes.every(request => request.allowed), 'Unexpected changes attempted during the check');
    return { source: wordmark ? 'logo' : branding.assets.icon.src ? 'icon' : 'default', sizes, draftStatus: draft.status(), afterDraft, publicFrontend: 'ok', writes };
}
