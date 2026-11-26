import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { delayForPaint, launch, origin } from '../header-navigation-full-reaudit-20261126/browser-support.mjs';
import { headerFragment } from '../header-navigation-frontend-match-20261126/measure.mjs';

const read = async name => JSON.parse(await readFile(new URL(name, import.meta.url), 'utf8'));
const { samples } = await read('settings-margin.json');
const { fixtures } = await read('home-fixtures-margin.json');
const { browser, context, page, errors, saves } = await launch({ width: 1440, height: 360 });
const report = { browser: browser.version(), cases: [], errors, saved: null };
const zero = ['0px', '0px', '0px', '0px'];

async function observe(y) {
    await page.evaluate(value => scrollTo({ top: value, behavior: 'instant' }), y);
    await delayForPaint(page);
    return page.evaluate(() => {
        const header = document.querySelector('.ph-fe-header-configured');
        const box = header.querySelector('.ph-fe-header-container');
        const css = getComputedStyle(header);
        const hero = document.querySelector('[data-frontend-header-hero]');
        return { mode: css.position, scroll: scrollY, after: header.classList.contains('is-after-scroll'),
            headerTop: header.getBoundingClientRect().top, heroTop: hero.getBoundingClientRect().top + scrollY,
            headerHeight: header.offsetHeight, boxTop: box.getBoundingClientRect().top,
            margins: ['top','right','bottom','left'].map(side => css.getPropertyValue('--ph-fe-container-margin-' + side).trim()) };
    });
}

try {
    const response = await page.goto(origin + '/home', { waitUntil: 'domcontentloaded' });
    const html = await response.text();
    assert.match(html, headerFragment);
    await context.route(url => url.pathname === '/home' && url.searchParams.has('header-margin-fixture'), route => {
        const index = Number(new URL(route.request().url()).searchParams.get('header-margin-fixture'));
        return route.fulfill({ contentType: 'text/html; charset=UTF-8', body: html.replace(headerFragment, () => fixtures[index].html) });
    });
    for (const [index, sample] of samples.entries()) {
        assert.equal(sample.name, fixtures[index].name);
        await page.goto(origin + '/home?header-margin-fixture=' + index, { waitUntil: 'domcontentloaded' });
        await page.locator('.splide__pagination__page.is-active').waitFor();
        const start = await observe(0);
        const scrolled = await observe(50);
        report.cases.push({ name: sample.name, start, scrolled });
        const mode = sample.payload.config_json.behavior.position;
        const isOff = sample.name.endsWith('-off');
        assert.deepEqual(start.margins, ['1rem', '2rem', '3rem', '4rem']);
        assert.deepEqual(scrolled.margins, mode === 'stay' ? start.margins : isOff ? zero : ['1rem', '0.5rem', '0.25rem', '0.75rem']);
        assert.equal(scrolled.after, mode !== 'stay');
        assert.equal(scrolled.scroll, 50);
        const behind = mode === 'fixed' || sample.payload.config_json.behavior.transparent_before_scroll;
        assert.equal(start.heroTop, behind ? 0 : start.headerHeight);
        assert.equal(scrolled.heroTop, behind ? 0 : scrolled.headerHeight);
        if (mode === 'sticky') assert.equal(scrolled.boxTop, isOff ? 12 : 28);
        if (mode === 'fixed') assert.equal(scrolled.boxTop, isOff ? 0 : 16);
        if (mode === 'stay') assert.ok(scrolled.headerTop < 0);
    }
    assert.deepEqual(saves, []);
    assert.deepEqual(errors, []);
    report.passed = true;
} catch (error) {
    report.failure = error.stack;
    process.exitCode = 1;
} finally {
    report.saved = saves.length;
    await browser.close();
    await writeFile(new URL('./frontend.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify({ compared: report.cases.map(test => test.name), saves: report.saved, errors, passed: report.passed,
        failure: report.failure?.split('\n').slice(0, 5).join('\n') }, null, 2));
}
