import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { launch, openEditor, origin, editorPath } from '../header-navigation-full-reaudit-20261126/browser-support.mjs';
import { extendScrollInTest, headerFragment, readHeader, scrollTo, writeJson } from './measure.mjs';

const read = async name => JSON.parse(await readFile(new URL(name, import.meta.url), 'utf8'));
const { samples } = await read('./settings-modes.json');
const { fixtures, connection } = await read('./home-fixtures-modes.json');
const realPage = await read('./actual.json');
const { width, height } = realPage.tests.desktop.homeTop.viewport;
const { browser, context, page, errors, saves } = await launch({ width: 1820, height: 540 });
const result = { browser: browser.version(), connection, samples: [], errors, saveRequests: null };
const previewPath = editorPath + '/preview-page';

try {
    await openEditor(page);
    const storedConfig = await page.evaluate(() => window.headerNavigationEditorOptions.config);
    assert.deepEqual(storedConfig, realPage.saved.config_json, 'Stored configuration changed between runs');
    const previewHtml = await page.evaluate(async path => (await fetch(path)).text(), previewPath);
    assert.match(previewHtml, headerFragment);

    const publicContext = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const homePage = await publicContext.newPage();
    const previewPage = await context.newPage();
    await previewPage.setViewportSize({ width, height });
    for (const target of [homePage, previewPage]) target.on('pageerror', error => errors.push(error.message));

    const response = await homePage.goto(origin + '/home', { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200);
    const homeHtml = await response.text();
    assert.match(homeHtml, headerFragment);

    let current;
    await publicContext.route(url => url.pathname === '/home' && url.searchParams.has('header-read-audit'), route =>
        route.fulfill({ contentType: 'text/html; charset=UTF-8', body: current.home }));
    await context.route(url => url.pathname === previewPath && url.searchParams.has('header-read-audit'), route =>
        route.fulfill({ contentType: 'text/html; charset=UTF-8', body: current.preview }));

    for (const [index, sample] of samples.entries()) {
        const fixture = fixtures[index];
        assert.equal(sample.name, fixture.name);
        const draft = await page.evaluate(async payload => {
            const { previewUrl, csrfToken } = window.headerNavigationEditorOptions;
            const reply = await fetch(previewUrl, { method: 'POST', headers: {
                'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': csrfToken,
            }, body: JSON.stringify(payload) });
            if (!reply.ok) throw new Error('Draft render failed with HTTP ' + reply.status);
            return reply.text();
        }, sample.payload);
        current = {
            preview: previewHtml.replace(headerFragment, (_, script) => draft + script),
            home: homeHtml.replace(headerFragment, () => fixture.html),
        };
        await Promise.all([
            homePage.goto(origin + '/home?header-read-audit=' + index, { waitUntil: 'domcontentloaded' }),
            previewPage.goto(origin + previewPath + '?header-read-audit=' + index, { waitUntil: 'domcontentloaded' }),
        ]);
        const [previewTop, homeTop] = await Promise.all([readHeader(previewPage), readHeader(homePage)]);
        const addedSpace = homeTop.scroll.max < 80;
        if (addedSpace) await extendScrollInTest(homePage);
        const homeMax = await homePage.evaluate(() => document.scrollingElement.scrollHeight - innerHeight);
        const targetY = Math.min(120, homeMax, previewTop.scroll.max);
        assert.ok(targetY > 32);
        await Promise.all([scrollTo(previewPage, targetY), scrollTo(homePage, targetY)]);
        const [previewAfter, homeAfter] = await Promise.all([readHeader(previewPage), readHeader(homePage)]);
        const comparison = { name: sample.name, addedSpace, previewTop, homeTop, previewAfter, homeAfter };
        result.samples.push(comparison);

        for (const [preview, frontend] of [[previewTop, homeTop], [previewAfter, homeAfter]]) {
            assert.deepEqual(preview.margin, frontend.margin, sample.name + ' effective margin tokens');
            assert.deepEqual(preview.afterScrollMargin, frontend.afterScrollMargin, sample.name + ' configured after-scroll tokens');
            assert.equal(frontend.mode, sample.payload.config_json.behavior.position);
            assert.equal(preview.mode, frontend.mode);
            assert.deepEqual(preview.geometry, frontend.geometry, sample.name + ' header box geometry');
            assert.equal(preview.colors.normal.color, frontend.colors.normal.color, sample.name + ' normal text color');
        }
        assert.ok(previewAfter.scroll.after && homeAfter.scroll.after, sample.name + ' after-scroll state');
        const pinnedTop = sample.payload.config_json.behavior.position === 'fixed' ? 0 : parseFloat(sample.payload.config_json.behavior.sticky_offset_top);
        assert.equal(homeAfter.geometry.headerTop, pinnedTop, sample.name + ' expected offset');

        if (sample.name.endsWith('-inherit-px') || sample.name.endsWith('-custom-px')) {
            const after = sample.name.endsWith('-custom-px') ? '6px' : '16px';
            assert.deepEqual([previewTop.geometry.marginTop, homeTop.geometry.marginTop], ['16px', '16px']);
            assert.deepEqual([previewAfter.geometry.marginTop, homeAfter.geometry.marginTop], [after, after]);
        }
        if (sample.name.endsWith('-inherit-em')) assert.equal(homeAfter.geometry.marginTop, '13px');
    }
    assert.deepEqual(saves, []);
    assert.deepEqual(errors, []);
} catch (error) {
    result.failure = error.message;
    process.exitCode = 1;
} finally {
    result.saveRequests = saves.length;
    await browser.close();
    await writeJson('./variants.json', result);
    console.log(JSON.stringify({ compared: result.samples.length, connection, failure: result.failure, errors, saveRequests: result.saveRequests }, null, 2));
}
