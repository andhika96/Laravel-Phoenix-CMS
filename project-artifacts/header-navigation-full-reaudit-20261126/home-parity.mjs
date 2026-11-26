import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { artifactDir, delayForPaint, launch, origin, saveJson } from './browser-support.mjs';
import { readHeader } from './header-observation.mjs';

const run = process.argv[2] ?? 'final';
const homeUrl = origin + '/home';
const headerSelector = 'header.ph-fe-header';
const fragment = /(?:<style data-frontend-header-styles>[\s\S]*?<\/style>\s*)?<header class="navbar navbar-expand-lg ph-header ph-fe-header\b[\s\S]*?<\/header>\s*(?:<div class="ph-fe-header-spacer" aria-hidden="true"><\/div>\s*)?<script src="[^"\r\n]*\/frontend-header-navigation\.js[^"\r\n]*"><\/script>/;
const { browser, context, page, errors } = await launch({ width: 1440, height: 800 });
const report = { browser: browser.version(), actual: {}, comparisons: [], errors, auditScrollExtensions: 0 };

async function settle(target) {
    await target.locator(headerSelector).waitFor();
    await target.evaluate(() => document.fonts.ready.then(() => null));
    await delayForPaint(target);
    await target.evaluate(async () => {
        const animations = document.querySelector('header.ph-fe-header').getAnimations({ subtree: true });
        await Promise.allSettled(animations.map(animation => animation.finished));
    });
}

try {
    const actualResponse = await page.goto(homeUrl, { waitUntil: 'domcontentloaded' });
    assert.equal(actualResponse.status(), 200);
    const homeMarkup = await actualResponse.text();
    await settle(page);
    report.actual.desktop = await page.evaluate(readHeader);
    report.actual.page = await page.evaluate(() => {
        const header = document.querySelector('header.ph-fe-header');
        const brand = header.querySelector('.ph-fe-brand');
        const box = brand.getBoundingClientRect();
        const point = [Math.round(box.left + box.width / 2), Math.round(box.top + box.height / 2)];
        const backgrounds = document.elementsFromPoint(...point).map(element => ({
            tag: element.tagName, background: getComputedStyle(element).backgroundColor,
            image: getComputedStyle(element).backgroundImage,
        }));
        return { route: location.pathname, backgroundBehindBrand: backgrounds, scrollable: document.scrollingElement.scrollHeight - innerHeight,
            activeMenuCount: header.querySelectorAll('.ph-fe-link.active').length,
            slider: Boolean(document.querySelector('#ph-app-coverimage, .splide')) };
    });
    await page.setViewportSize({ width: 430, height: 750 });
    await settle(page);
    report.actual.mobile = await page.evaluate(readHeader);
    const toggle = page.locator(headerSelector + ' .navbar-toggler');
    await toggle.click();
    await page.locator('#frontendHeaderMenu.show').waitFor();
    report.actual.mobileMenuOpens = await toggle.getAttribute('aria-expanded') === 'true';
    if (run !== 'actual') {
        assert.match(homeMarkup, fragment, 'The real /home response must contain the current shared header and its runtime');
        const { samples } = JSON.parse(await readFile(join(artifactDir, 'settings-' + run + '.json'), 'utf8'));
        const { fixtures } = JSON.parse(await readFile(join(artifactDir, 'home-fixtures-' + run + '.json'), 'utf8'));
        assert.equal(samples.length, fixtures.length);
        await context.route(url => url.pathname === '/home' && url.searchParams.has('header-audit'), route => {
            const index = Number(new URL(route.request().url()).searchParams.get('header-audit'));
            return route.fulfill({ contentType: 'text/html; charset=UTF-8', body: homeMarkup.replace(fragment, () => fixtures[index].html) });
        });
        const tabs = await Promise.all([context.newPage(), context.newPage(), context.newPage()]);
        await Promise.all(tabs.map(async (tab, lane) => {
            tab.on('pageerror', error => errors.push(error.message));
            for (let i = lane; i < samples.length; i += tabs.length) {
                const { name, observation } = samples[i];
                assert.equal(name, fixtures[i].name);
                const [width, height] = observation.viewport;
                await tab.setViewportSize({ width, height });
                await tab.goto(homeUrl + '?header-audit=' + i, { waitUntil: 'domcontentloaded' });
                await settle(tab);
                if (observation.scroll) {
                    report.auditScrollExtensions += await tab.evaluate(() => {
                        if (document.scrollingElement.scrollHeight - innerHeight >= 160) return 0;
                        const scrollSpace = document.createElement('div');
                        scrollSpace.style.height = '100vh';
                        document.body.append(scrollSpace);
                        return 1;
                    });
                    await tab.evaluate(() => scrollTo({ top: 120, behavior: 'instant' }));
                    await tab.waitForFunction(() => scrollY > 32, undefined, { timeout: 5000 });
                    await settle(tab);
                }
                const rendered = await tab.evaluate(readHeader);
                const differences = [];
                for (const property of ['viewport', 'mode', 'classes', 'attributes', 'scroll']) {
                    if (!isDeepStrictEqual(observation[property], rendered[property])) {
                        differences.push({ property, preview: observation[property], home: rendered[property] });
                    }
                }
                for (const group of ['styles', 'variables']) {
                    for (const property of new Set([...Object.keys(observation[group]), ...Object.keys(rendered[group])])) {
                        if (!isDeepStrictEqual(observation[group][property], rendered[group][property])) {
                            differences.push({ property, preview: observation[group][property], home: rendered[group][property] });
                        }
                    }
                }
                if ((!observation.scroll || observation.mode !== 'relative') && Math.abs(observation.top - rendered.top) >= .5) {
                    differences.push({ property: 'top', preview: observation.top, home: rendered.top });
                }
                report.comparisons[i] = { name, pass: differences.length === 0, differences };
            }
        }));
        await Promise.all(tabs.map(tab => tab.close()));
    }
} catch (error) {
    report.failure = error.message;
} finally {
    await browser.close();
    await saveJson('home-parity-' + run + '.json', report);
}

const failures = report.comparisons.filter(item => !item.pass);
console.log(JSON.stringify({ comparisons: report.comparisons.length, failures: failures.length, examples: failures.slice(0, 4),
    failure: report.failure, actual: report.actual.page, extensions: report.auditScrollExtensions, errors }, null, 2));
if (failures.length || report.failure || errors.length || !report.actual.mobileMenuOpens) process.exitCode = 1;
