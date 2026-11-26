import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PHOENIX_AUDIT_PLAYWRIGHT);
const origin = 'https://laravel-13-phoenix.aruna';
const editorUrl = origin + '/awesome_admin/header-navigation';
const homepageUrl = origin + '/home';
const publicRoot = new URL('../../../public/', import.meta.url);
const qa = new URL('../qa/', import.meta.url);
const mime = {
    '.gif': 'image/gif', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp',
    '.woff2': 'font/woff2', '.mp4': 'video/mp4',
};
const omittedEditorCss = /vue-select|simplebar/;
const retainedFontWeight = new Set(['400', '500', '600', '700', '800', '900']);
const assets = new Map();

function localPath(url) {
    return new URL(url.pathname.slice(1), publicRoot);
}

async function resource(context, source) {
    const url = new URL(source);
    if (url.origin === origin) {
        try { return await readFile(localPath(url)); }
        catch (error) { if (error.code !== 'ENOENT') throw error; }
    }
    assert.ok(url.origin === origin || url.hostname === 'cdn.jsdelivr.net', 'Preview asset origin');
    const response = await context.request.get(url.href, { ignoreHTTPSErrors: url.origin === origin });
    assert.ok(response.ok(), url.pathname + ' could not be captured');
    return response.body();
}

function embedMedia(context, value, base) {
    if (!value || value.startsWith('data:') || value.startsWith('#')) return Promise.resolve(value);
    const url = new URL(value, base);
    const mediaType = mime[extname(url.pathname).toLowerCase()];
    if (!mediaType) return Promise.resolve(null);
    if (!assets.has(url.href)) {
        assets.set(url.href, resource(context, url.href).then(bytes => 'data:' + mediaType + ';base64,' + bytes.toString('base64')));
    }
    return assets.get(url.href);
}

async function inlineCss(context, css, base) {
    css = css.replace(/@font-face\s*\{([^{}]+)\}/g, (rule, body) => {
        if (/\/storage\/fonts\//.test(base)) {
            const weight = body.match(/font-weight\s*:\s*(\d+)/)?.[1];
            if (/font-style\s*:\s*italic/.test(body) || !retainedFontWeight.has(weight)) return '';
        }
        const woff2 = body.match(/url\(\s*['"]?([^\s'"()]+\.woff2)['"]?\s*\)/)?.[1];
        if (!woff2) return rule;
        const declarations = body.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\bsrc\s*:[^;]+(?:;|$)/g, '');
        return '@font-face {' + declarations + ';src:url("' + woff2 + '") format("woff2");}';
    });
    const urlPattern = /url\(\s*(['"]?)(.*?)\1\s*\)/g;
    const matches = [...css.matchAll(urlPattern)].filter(match => !/^data:|^#/.test(match[2]));
    const replacements = new Map(await Promise.all(matches.map(async ([whole, , value]) => {
        try {
            const embedded = await embedMedia(context, value, base);
            return [whole, embedded ? 'url("' + embedded + '")' : 'none'];
        } catch {
            return [whole, 'none'];
        }
    })));
    return css.replace(urlPattern, whole => replacements.get(whole) || whole);
}

async function captureCss(context, page, skip = () => false) {
    const records = await page.evaluate(() => [...document.styleSheets].map(sheet => ({
        url: sheet.href,
        body: sheet.ownerNode?.tagName === 'STYLE' ? sheet.ownerNode.textContent : null,
    })));
    return Promise.all(records.filter(entry => !skip(entry)).map(async entry => {
        const css = entry.body ?? (await resource(context, entry.url)).toString('utf8');
        return inlineCss(context, css, entry.url ?? page.url());
    }));
}

async function capture() {
    await mkdir(qa, { recursive: true });
    const browser = await chromium.launch();

    try {
        const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
        const page = await context.newPage();
        let navigation = await page.goto(editorUrl);
        if (new URL(page.url()).pathname === '/auth/login') {
            const form = page.locator('form[action$="/auth/login"]');
            await form.locator('[name="email"]').fill(process.env.PHOENIX_AUDIT_EMAIL);
            await form.locator('[name="password"]').fill(process.env.PHOENIX_AUDIT_PASSWORD);
            await form.locator('input[type="submit"]').click();
            await page.waitForURL(url => url.pathname !== '/auth/login');
            navigation = await page.goto(editorUrl);
        }
        await page.locator('#headerPreviewPage[data-preview-state="ready"]').waitFor();

        const editor = await page.evaluate(raw => {
            const source = new DOMParser().parseFromString(raw, 'text/html');
            const root = source.getElementById('headerNavigationEditor');
            const options = window.headerNavigationEditorOptions;
            root.querySelectorAll('[data-header-editor-exit]').forEach(link => link.setAttribute('href', '#'));
            root.querySelector('#headerPreviewPage').removeAttribute('data-src');
            return {
                markup: root.outerHTML,
                theme: document.body.className.replace('header-editor-open', '').trim(),
                config: options.config,
                isActive: options.isActive,
                count: root.querySelectorAll('input, select').length,
                accent: getComputedStyle(document.getElementById(root.id)).getPropertyValue('--bs-primary').trim(),
            };
        }, await navigation.text());
        editor.styles = await captureCss(context, page, entry => omittedEditorCss.test(entry.url ?? ''));

        const home = await context.newPage();
        let sliderResponse;
        home.on('response', response => {
            if (new URL(response.url()).pathname.endsWith('/splide.min.js')) sliderResponse = response;
        });
        await home.setViewportSize({ width: 1440, height: 880 });
        await home.goto(homepageUrl);
        await home.locator('#ph-app-coverimage .splide.is-initialized').waitFor({ timeout: 20000 });
        const homepage = await home.evaluate(() => {
            const header = document.querySelector('header.ph-fe-header').cloneNode(true);
            const hero = document.getElementById('ph-app-coverimage').cloneNode(true);
            hero.querySelectorAll('script, style, link, .splide__slide--clone, .splide__pagination').forEach(node => node.remove());
            hero.querySelectorAll('.splide, .splide__track, .splide__list, .splide__slide').forEach(node => {
                node.removeAttribute('style');
                node.classList.remove('is-initialized', 'is-active', 'is-visible', 'is-next', 'is-prev', 'is-overflow');
            });

            const media = [];
            for (const element of [header, hero]) {
                element.querySelectorAll('img[src], video[src], source[src]').forEach(node => {
                    const url = node.src;
                    const existing = media.indexOf(url);
                    if (existing < 0) media.push(url);
                    node.setAttribute('src', 'preview-media-' + (existing < 0 ? media.length - 1 : existing));
                    node.removeAttribute('srcset');
                });
            }
            hero.querySelectorAll('.ph-background[style]').forEach(node => {
                if (node.style.backgroundImage && node.previousElementSibling?.tagName === 'IMG') {
                    node.style.removeProperty('background-image');
                    node.setAttribute('data-preview-background', '');
                }
            });
            return {
                header: header.outerHTML,
                content: hero.outerHTML,
                media,
                theme: document.body.className,
                sliderUrl: [...document.scripts].find(node => node.src.includes('/splide.min.js'))?.src,
                hasFixedSpacer: Boolean(document.querySelector('.ph-fe-header-spacer')),
            };
        });
        homepage.styles = await captureCss(context, home, entry => (entry.body || '').includes('--ph-fe-header-background:'));
        homepage.media = await Promise.all(homepage.media.map(url => embedMedia(context, url, homepageUrl)));
        const sliderUrl = homepage.sliderUrl ?? 'https://cdn.jsdelivr.net/npm/@splidejs/splide@4.1.4/dist/js/splide.min.js';
        homepage.slider = sliderResponse?.ok() ? await sliderResponse.text() : (await resource(context, sliderUrl)).toString('utf8');
        delete homepage.sliderUrl;

        await writeFile(new URL('snapshot.json', qa), JSON.stringify({ editor, homepage }));
        console.log(JSON.stringify({
            editorInputs: editor.count,
            editorTheme: editor.theme,
            themePrimary: editor.accent,
            capturedStyles: editor.styles.length + homepage.styles.length,
            capturedMedia: homepage.media.length,
            snapshot: fileURLToPath(new URL('snapshot.json', qa)),
        }, null, 2));
    } finally {
        await browser.close();
    }
}

try {
    await capture();
} catch (error) {
    console.error(String(error.message).split('\n')[0]);
    process.exitCode = 1;
}
