import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { artifactDir, delayForPaint, launch, origin, saveJson } from './browser-support.mjs';

const { browser, context, page, errors } = await launch({ width: 1440, height: 880 });
const checks = [];
const check = (name, pass, actual = null) => checks.push({ name, pass, actual });
const fixtureNames = [
    'stay', 'fixed', 'sticky', 'center-split', 'equal-margin', 'zero-alpha', 'percentage', 'stay-transparent', 'inactive',
    'offset-sticky', 'offset-fixed', 'offset-stay', 'offset-inherited'
];
const headers = Object.fromEntries(await Promise.all(fixtureNames.map(async name => [
    name, await readFile(join(artifactDir, 'fixture-' + name + '.html'), 'utf8')
])));
const originalPages = new Map();
const bodyPattern = /<style>\s*(?:@media \(max-width: 991\.98px\)\s*\{\s*)?\.ph-fe-header-configured[\s\S]*?<\/style>\s*<header class="navbar navbar-expand-lg ph-header ph-fe-header\b[\s\S]*?<\/header>(?:\s*<div class="ph-fe-header-spacer" aria-hidden="true"><\/div>)?\s*<script>\s*\(function\(\)[\s\S]*?updateHeaderNavigationScrollState\(\);\s*\}\)\(\);\s*<\/script>/;

await context.route(url => url.origin === origin && fixtureNames.includes(url.searchParams.get('header-audit')), async route => {
    const url = new URL(route.request().url());
    const name = url.searchParams.get('header-audit');
    const html = originalPages.get(url.pathname);
    const matches = html?.match(bodyPattern);
    if (!matches) return route.fulfill({ status: 500, body: 'Header fixture could not locate the running partial' });
    return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html.replace(bodyPattern, () => headers[name]) });
});

function snapshot() {
    return page.evaluate(() => {
        const header = document.querySelector('.ph-fe-header');
        const container = header.querySelector('.ph-fe-header-container');
        const outerCss = getComputedStyle(header);
        const innerCss = getComputedStyle(container);
        const o = header.getBoundingClientRect();
        const i = container.getBoundingClientRect();
        const follow = document.querySelector('main');
        const heading = follow?.querySelector('h1');
        const headingRect = heading?.getBoundingClientRect();
        const round = number => Math.round(number * 10) / 10;
        return {
            active: header.dataset.headerNavigation === 'active',
            window: { width: document.documentElement.clientWidth, scroll: scrollY, maxScroll: document.documentElement.scrollHeight - innerHeight },
            classes: header.className, position: outerCss.position, scrolled: header.classList.contains('is-scrolled'),
            top: round(o.top), bottom: round(o.bottom), containerTop: round(i.top),
            innerTop: round(i.top - o.top), innerBottom: round(o.bottom - i.bottom), headerPaddingTop: outerCss.paddingTop,
            containerLeft: round(i.left), containerRight: round(document.documentElement.clientWidth - i.right), containerWidth: round(i.width),
            margins: [innerCss.marginTop, innerCss.marginRight, innerCss.marginBottom, innerCss.marginLeft],
            marginVars: ['top', 'right', 'bottom', 'left'].map(side => innerCss.getPropertyValue('--ph-fe-container-margin-' + side)),
            transform: innerCss.transform, radius: innerCss.borderRadius, padding: innerCss.padding,
            background: outerCss.backgroundColor, containerBackground: innerCss.backgroundColor,
            backdrop: outerCss.backdropFilter, nextElement: follow?.id ?? null,
            nextTop: follow ? round(follow.getBoundingClientRect().top) : null,
            heading: headingRect ? { top: round(headingRect.top), bottom: round(headingRect.bottom) } : null
        };
    });
}

async function scroll(y) {
    await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), y);
    await delayForPaint(page);
}

async function open(path, name, width = 1440) {
    await page.setViewportSize({ width, height: 880 });
    const response = await page.goto(origin + path + (name ? '?header-audit=' + name : ''), { waitUntil: 'domcontentloaded' });
    if (response.status() !== 200) throw new Error('Frontend response ' + response.status() + ' for ' + path + ' ' + (name || ''));
    if (!name) originalPages.set(path, await response.text());
    await page.locator('.ph-fe-header-container').waitFor({ state: 'visible' });
    await page.addStyleTag({ content: '.ph-fe-header, .ph-fe-header * { transition-duration: 0s !important; }' });
    await delayForPaint(page);
    return await snapshot();
}

try {
    const baseline = {};
    for (const path of ['/home', '/article']) {
        const atTop = await open(path);
        await scroll(220);
        const afterScroll = await snapshot();
        baseline[path] = { atTop, afterScroll };
    }
    const currentSticky = baseline['/article'];
    check('Real frontend article applies stored Sticky and after-scroll state',
        currentSticky.atTop.active && currentSticky.atTop.position === 'sticky' && currentSticky.afterScroll.scrolled,
        currentSticky);

    const variants = {};
    for (const mode of ['stay', 'fixed', 'sticky']) {
        const atTop = await open('/article', mode);
        await scroll(220);
        const afterScroll = await snapshot();
        variants[mode] = { atTop, afterScroll };
        const expected = { stay: 'relative', fixed: 'fixed', sticky: 'sticky' }[mode];
        check(`Frontend ${mode} uses ${expected} and expected scroll state`,
            afterScroll.position === expected && afterScroll.scrolled === (mode !== 'stay') && afterScroll.window.scroll > 32, afterScroll);
        check(`Frontend ${mode} keeps configured vertical margins`,
            atTop.margins[0] === '24px' && afterScroll.margins[0] === '24px'
            && atTop.margins[2] === '16px' && afterScroll.margins[2] === '16px' && atTop.innerTop === afterScroll.innerTop,
            { before: atTop.innerTop, after: afterScroll.innerTop, bottom: afterScroll.innerBottom });
    }
    check('Fixed header reserves the same initial space as Stay', variants.fixed.atTop.nextTop !== null
        && variants.fixed.atTop.nextTop >= variants.stay.atTop.nextTop,
        { fixedHeaderBottom: variants.fixed.atTop.bottom, fixedContentTop: variants.fixed.atTop.nextTop,
            stayContentTop: variants.stay.atTop.nextTop, fixedHeading: variants.fixed.atTop.heading, stayHeading: variants.stay.atTop.heading });

    const equalMargins = await open('/article', 'equal-margin');
    check('Fluid frontend applies equal horizontal margins to both sides', equalMargins.containerLeft >= 40 && equalMargins.containerRight >= 40,
        { left: equalMargins.containerLeft, right: equalMargins.containerRight, width: equalMargins.containerWidth, transform: equalMargins.transform });
    check('Fluid frontend applies asymmetric horizontal margins to both sides',
        variants.sticky.atTop.containerLeft >= 48 && variants.sticky.atTop.containerRight >= 32,
        { left: variants.sticky.atTop.containerLeft, right: variants.sticky.atTop.containerRight });

    const profiles = [];
    for (const [name, width, expectedTop] of [['tablet', 820, '17px'], ['mobile', 430, '12px']]) {
        const initial = await open('/article', 'sticky', width);
        await scroll(220);
        const scrolled = await snapshot();
        await page.locator('.ph-fe-header').evaluate(header => {
            for (const name of Array.from(header.style)) header.style.removeProperty(name);
        });
        const withMediaOnly = await snapshot();
        profiles.push({ name, initial, scrolled, withMediaOnly });
        check(`Frontend ${name} picks the persisted device values over desktop inline variables`,
            initial.marginVars[0] === expectedTop, { expectedTop, before: initial.marginVars, withMediaOnly: withMediaOnly.marginVars, radius: initial.radius, radiusMediaOnly: withMediaOnly.radius, paddingMediaOnly: withMediaOnly.padding });
        check(`Frontend ${name} applies horizontal margins`, withMediaOnly.containerLeft > 0 && withMediaOnly.containerRight > 0,
            { left: withMediaOnly.containerLeft, right: withMediaOnly.containerRight, transform: withMediaOnly.transform });
    }
    await open('/article', 'zero-alpha');
    await scroll(220);
    const alpha = await snapshot();
    check('Frontend recognizes any zero-alpha after-scroll color and removes blur', alpha.backdrop === 'none',
        { backdrop: alpha.backdrop, background: alpha.containerBackground, classes: alpha.classes });

    await open('/article', 'percentage');
    const percentage = await page.locator('.ph-fe-header-container').evaluate(container => ({
        height: container.getBoundingClientRect().height, viewport: innerHeight
    }));
    check('Frontend percentage height uses the visible viewport',
        Math.abs(percentage.height - percentage.viewport * .12) < 1, percentage);

    const disabledTransparency = await open('/article', 'stay-transparent');
    await scroll(220);
    const disabledTransparencyScrolled = await snapshot();
    check('Frontend suppresses transparent start for Stay and animation off as in preview',
        disabledTransparency.containerBackground === 'rgb(170, 187, 204)',
        { before: disabledTransparency.containerBackground, after: disabledTransparencyScrolled.containerBackground,
            height: disabledTransparency.bottom - disabledTransparency.top, classes: disabledTransparency.classes });

    const inactive = await open('/article', 'inactive');
    check('Inactive setting renders the base frontend header', !inactive.active && !inactive.classes.includes('ph-fe-header-configured'), inactive);
    const center = await open('/article', 'center-split');
    const arrangement = await page.locator('.ph-fe-header').evaluate(header => {
        const brand = header.querySelector('.ph-fe-brand').getBoundingClientRect();
        const container = header.querySelector('.ph-fe-header-container').getBoundingClientRect();
        const links = [...header.querySelectorAll('.ph-fe-link')];
        return { brandCenter: (brand.left + brand.right) / 2, containerCenter: (container.left + container.right) / 2,
            splitBefore: header.querySelectorAll('.ph-fe-menu-split-before').length,
            radius: getComputedStyle(links[0]).borderRadius,
            centerBlockedByLink: links.some(link => {
                const rect = link.getBoundingClientRect();
                return rect.left < brand.right && rect.right > brand.left;
            }) };
    });
    check('Frontend boxed layout, center logo split and Leaf Reverse are rendered',
        center.containerWidth < center.window.width && Math.abs(arrangement.brandCenter - arrangement.containerCenter) < 1
        && arrangement.splitBefore === 1 && arrangement.radius === '4px 20px' && !arrangement.centerBlockedByLink, arrangement);
    await open('/home', 'sticky');
    const homeLink = page.locator(`.ph-fe-link[href="${origin}/home"]`);
    const current = await homeLink.evaluate(link => ({
        href: new URL(link.getAttribute('href'), location.href).pathname, pathname: location.pathname,
        ariaCurrent: link.getAttribute('aria-current'), className: link.className,
        background: getComputedStyle(link).backgroundColor, shadow: getComputedStyle(link).boxShadow
    }));
    check('Current page link activates its color and shadow', current.href === current.pathname
        && current.shadow !== 'none' && (current.ariaCurrent === 'page' || current.className.split(' ').includes('active')), current);
    const plain = page.locator(`.ph-fe-link[href="${origin}/article"]`);
    const linkStyle = () => plain.evaluate(link => {
        const style = getComputedStyle(link);
        return { text: style.color, background: style.backgroundColor, border: style.borderTopColor };
    });
    const normal = await linkStyle();
    await plain.hover();
    const hover = await linkStyle();
    await page.mouse.move(4, 190);
    await homeLink.focus();
    await page.keyboard.press('Tab');
    const focus = await linkStyle();
    check('Frontend Normal, Hover and Focus colors apply to the real menu link',
        normal.text === 'rgb(39, 49, 66)' && hover.background === 'rgb(224, 29, 36)' && focus.background === 'rgb(196, 18, 26)',
        { normal, hover, focus });

    for (const type of ['Bootstrap', 'Mega']) {
        const trigger = page.locator('.ph-fe-header').getByRole('button', { name: type + ' menu' });
        await trigger.click();
        const menu = page.locator('.ph-fe-header .dropdown-menu.show').getByText(type + ' child', { exact: true });
        check(`Frontend ${type} dropdown opens and closes`, await menu.isVisible() && await trigger.getAttribute('aria-expanded') === 'true');
        await trigger.press('Escape');
        check(`Frontend ${type} dropdown closes with Escape`, await trigger.getAttribute('aria-expanded') === 'false');
    }

    await open('/home', 'sticky', 430);
    const toggler = page.locator('.ph-fe-header').getByRole('button', { name: 'Toggle navigation' });
    await toggler.click();
    await page.waitForFunction(() => document.querySelector('#frontendHeaderMenu').classList.contains('show'));
    check('Public mobile hamburger opens navigation', await toggler.getAttribute('aria-expanded') === 'true'
        && await page.locator('#frontendHeaderMenu .ph-fe-link').first().isVisible());

    const stickyTop = await open('/article', 'offset-sticky');
    await scroll(32);
    const beforeThreshold = await snapshot();
    await scroll(33);
    const afterThreshold = await snapshot();
    await scroll(32);
    const thresholdRestored = await snapshot();
    await scroll(220);
    const stickyScrolled = await snapshot();
    check('Sticky offset and custom margins apply on desktop at the same scroll threshold as preview',
        stickyTop.top === 12 && stickyTop.margins[0] === '24px'
        && beforeThreshold.window.scroll === 32 && beforeThreshold.margins[0] === '24px'
        && afterThreshold.window.scroll === 33 && afterThreshold.margins[0] === '6px'
        && thresholdRestored.window.scroll === 32 && thresholdRestored.margins[0] === '24px'
        && stickyScrolled.top === 12 && stickyScrolled.margins[2] === '8px'
        && stickyScrolled.containerLeft === 12 && stickyScrolled.containerRight === 14 && !stickyScrolled.scrolled,
        { stickyTop, beforeThreshold, afterThreshold, thresholdRestored, stickyScrolled });
    await page.waitForFunction(() => !document.scrollingElement.classList.contains('ph-fe-changing-header-margins'));
    check('Frontend restores normal scroll anchoring after the margin changes',
        await page.evaluate(() => getComputedStyle(document.scrollingElement).overflowAnchor) === 'auto');

    const mobileTop = await open('/article', 'offset-sticky', 430);
    await scroll(220);
    const mobileScrolled = await snapshot();
    check('Fixed-height offset and mobile margin profiles reach the frontend',
        mobileTop.top === 12 && mobileTop.margins[0] === '12px'
        && mobileScrolled.top === 12 && mobileScrolled.margins[0] === '3px'
        && mobileScrolled.margins[2] === '4px' && mobileScrolled.containerLeft === 8 && mobileScrolled.containerRight === 6,
        { mobileTop, mobileScrolled });

    await open('/article', 'offset-fixed');
    await scroll(33);
    const fixedAfterThreshold = await snapshot();
    await scroll(220);
    const fixedScrolled = await snapshot();
    check('Fixed uses the custom margin with its own top position',
        fixedAfterThreshold.window.scroll === 33 && fixedAfterThreshold.margins[0] === '6px'
        && fixedScrolled.top === 0 && fixedScrolled.position === 'fixed' && fixedScrolled.margins[0] === '6px',
        { fixedAfterThreshold, fixedScrolled });

    await open('/article', 'offset-stay');
    await scroll(220);
    const stayScrolled = await snapshot();
    check('Stay uses initial margins throughout scrolling', stayScrolled.position === 'relative' && stayScrolled.margins[0] === '24px', stayScrolled);

    await open('/article', 'offset-inherited', 430);
    await scroll(220);
    const inheritedMobile = await snapshot();
    check('Frontend inherits the initial mobile margin with the override off',
        inheritedMobile.top === 12 && inheritedMobile.margins[0] === '12px' && inheritedMobile.margins[2] === '8px', inheritedMobile);
    check('Top bar exists only in preview', await page.locator('#headerPreviewTopBar').count() === 0);

    await saveJson('04-frontend-measurements.json', { browser: browser.version(), baseline, variants, profiles, checks, errors });
    console.log(JSON.stringify({
        total: checks.length, pass: checks.filter(item => item.pass).length,
        baseline: Object.fromEntries(Object.entries(baseline).map(([path, item]) => [path, [item.atTop.position, item.afterScroll.window.scroll, item.afterScroll.scrolled]])),
        findings: checks.filter(item => !item.pass), errors
    }, null, 2));
    if (checks.some(item => !item.pass) || errors.length) process.exitCode = 1;
} catch (error) {
    await saveJson('04-frontend-partial.json', { checks, errors, error: error.message });
    throw error;
} finally {
    await browser.close();
}
