const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const catalog = [
    ['arunika_aurora', 'Arunika Aurora', '#1DA1F2'],
    ['arunika_prism', 'Arunika Prism', '#6C5CE7'],
    ['arunika_lucent', 'Arunika Lucent', '#1FA675'],
    ['arunika_equinox', 'Arunika Equinox', '#0F766E'],
    ['default', 'Default', ''],
    ['calm_green', 'Calm Green', ''],
];

const root = 'http://127.0.0.1:18734/awesome_admin/storage';
const image = name => path.join(__dirname, 'images', name + '.png');
const pageCss = path.join(__dirname, 'palette.css');

async function addDemoLinks(page) {
    await page.evaluate(() => {
        const auroraNav = document.querySelector('#sidebar-scroll-content .simplebar-content > .list-group, #sidebar-scroll-content > .list-group, .ph-sidebar .list-group');
        const classicNav = document.querySelector('.arv7-menu .ph-list-group-menu');
        const nav = auroraNav || classicNav;
        if (!nav) return;
        const list = document.createElement('div');
        list.className = 'ph-list-group-wrapper';
        const caption = document.createElement('p');
        caption.className = 'preview-nav-caption';
        caption.textContent = 'MENU CMS';
        caption.style.cssText = 'padding: 14px 12px 4px; margin: 0; font-size: 0.8em; letter-spacing: .07em; font-weight: 600; opacity: .9;';
        list.append(caption);
        for (const [label, icon] of [['Manage Articles','fa-newspaper'],['Manage Event','fa-calendar-alt'],['File Manager','fa-folder'],['Storage Settings','fa-database']]) {
            const active = label === 'Storage Settings';
            const anchor = document.createElement('a');
            anchor.href = '#';
            anchor.className = auroraNav ? 'list-group-item list-group-item-action' : 'list-group-item ph-list-group-item ph-list-group-item-with-icon list-group-item-action d-flex align-items-center';
            if (active) {
                anchor.classList.add('active');
                anchor.setAttribute('aria-current', 'page');
            }
            const symbol = document.createElement(auroraNav ? 'div' : 'span');
            symbol.className = auroraNav ? 'ph-nav-icon' : 'arv7-parent-menu-icon';
            const i = document.createElement('i');
            i.className = 'fal fa-fw ' + icon;
            symbol.append(i);
            const title = document.createElement('span');
            title.className = auroraNav ? 'ph-nav-text' : 'arv7-parent-menu-name ms-2';
            title.textContent = label;
            anchor.append(symbol, title);
            list.append(anchor);
        }
        nav.append(list);
    });
}

async function open(browser, skin, accent, mobile = false) {
    const page = await browser.newPage({
        viewport: mobile ? { width: 390, height: 844 } : { width: 1320, height: 770 },
        colorScheme: 'dark', deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile,
        reducedMotion: 'reduce',
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(accent => {
        localStorage.setItem('theme', 'dark');
        if (accent) localStorage.setItem('theme-color', accent);
    }, accent);
    await page.route('**/*', route => {
        if (new URL(route.request().url()).origin === new URL(root).origin) return route.continue();
        return route.abort();
    });
    const response = await page.goto(root + '?skin=' + skin, { waitUntil: 'load' });
    assert.equal(response.status(), 200, skin);
    await page.locator('#ph-app-storage-settings').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.locator('html').evaluate(html => html.setAttribute('data-bs-theme', 'dark'));
    await addDemoLinks(page);
    return { page, errors };
}

function rgb(text) {
    return text.match(/\d+(?:\.\d+)?/g).slice(0, 3).map(Number);
}
function luminance(color) {
    const channels = color.map(channel => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return channels.reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
}
function contrast(first, second) {
    const lum = [luminance(rgb(first)), luminance(rgb(second))].sort((a, b) => b - a);
    return Number(((lum[0] + 0.05) / (lum[1] + 0.05)).toFixed(2));
}

async function measure(page) {
    const sampled = await page.evaluate(() => {
        const css = selector => getComputedStyle(document.querySelector(selector));
        const cols = [...document.querySelectorAll('.storage-profile')].map(row => row.querySelector('.storage-status').getBoundingClientRect().left);
        return {
            text: css('.storage-summary strong').color,
            muted: css('.storage-summary .storage-location').color,
            panel: css('.storage-summary').backgroundColor,
            action: css('.storage-title-row button').color,
            fill: css('.storage-title-row button').backgroundColor,
            placeholder: getComputedStyle(document.querySelector('#storage-search'), '::placeholder').color,
            input: css('#storage-search').backgroundColor,
            font: css('#storage-search').fontSize,
            lateralOverflow: document.documentElement.scrollWidth > innerWidth + 1,
            statusColumnOffset: Math.max(...cols) - Math.min(...cols),
        };
    });
    return { ...sampled, ratios: {
        text: contrast(sampled.text, sampled.panel),
        muted: contrast(sampled.muted, sampled.panel),
        action: contrast(sampled.action, sampled.fill),
        placeholder: contrast(sampled.placeholder, sampled.input),
    } };
}

async function applyDesign(page, skin) {
    await page.addStyleTag({ path: pageCss });
    await page.locator('html').evaluate((html, skin) => html.dataset.darkPreview = skin, skin);
}

(async () => {
    const browser = await chromium.launch({ headless: true, executablePath: process.argv[3] });
    try {
        const results = [];
        for (const [skin, name, accent] of catalog) {
            const { page, errors } = await open(browser, skin, accent);
            await page.screenshot({ path: image(skin + '-before'), animations: 'disabled' });
            const before = await measure(page);
            await applyDesign(page, skin);
            await page.screenshot({ path: image(skin + '-after'), animations: 'disabled' });
            const after = await measure(page);
            assert.equal(after.lateralOverflow, false, name);
            for (const [part, ratio] of Object.entries(after.ratios)) {
                assert.ok(ratio >= 4.5, name + ' ' + part + ' ' + ratio);
            }
            results.push({ skin, name, before, after, errors });
            await page.close();
        }

        const { page: mobile, errors: mobileErrors } = await open(browser, 'arunika_aurora', '#1DA1F2', true);
        await applyDesign(mobile, 'arunika_aurora');
        assert.equal((await measure(mobile)).lateralOverflow, false);
        await mobile.screenshot({ path: image('arunika_aurora-mobile'), fullPage: true, animations: 'disabled' });
        const toggle = mobile.locator('.ph-mobile-sidebar-trigger').first();
        await toggle.click();
        await mobile.locator('body.ph-mobile-sidebar-open').waitFor();
        await mobile.screenshot({ path: image('arunika_aurora-mobile-nav'), animations: 'disabled' });
        await mobile.close();

        const { page: form } = await open(browser, 'arunika_aurora', '#1DA1F2');
        await applyDesign(form, 'arunika_aurora');
        await form.getByRole('button', { name: 'Tambah profil' }).click();
        await form.getByLabel('Tipe storage').selectOption('s3');
        await form.getByLabel('Bucket', { exact: true }).fill('phoenix-media');
        await form.screenshot({ path: image('arunika_aurora-s3-form'), animations: 'disabled' });
        await form.close();
        console.log(JSON.stringify({ layouts: results, mobileErrors }, null, 2));
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
