import { writeFile } from 'node:fs/promises';
import { delayForPaint } from '../header-navigation-full-reaudit-20261126/browser-support.mjs';

export const selector = 'header.ph-fe-header';
export const headerFragment = /(?:<style data-frontend-header-styles>[\s\S]*?<\/style>\s*)?<header class="navbar navbar-expand-lg ph-header ph-fe-header\b[\s\S]*?<\/header>\s*(?:<div class="ph-fe-header-spacer" aria-hidden="true"><\/div>\s*)?(<script src="[^"\r\n]*\/frontend-header-navigation\.js[^"\r\n]*"><\/script>)/;

export async function writeJson(name, data) {
    await writeFile(new URL(name, import.meta.url), JSON.stringify(data, null, 2) + '\n');
}

function observe() {
    const header = document.querySelector('header.ph-fe-header');
    const container = header.querySelector('.ph-fe-header-container');
    const links = [...header.querySelectorAll('.ph-fe-navbar .ph-fe-link')];
    const normal = links.find(link => !link.classList.contains('active') && link.innerText.trim() === 'Manage Cover Image') ??
        links.find(link => !link.classList.contains('active') && !link.hasAttribute('data-bs-toggle'));
    const shell = getComputedStyle(header);
    const inner = getComputedStyle(container);
    const outerBox = header.getBoundingClientRect();
    const box = container.getBoundingClientRect();
    const round = n => Math.round(n * 100) / 100;
    const variable = key => shell.getPropertyValue('--ph-fe-' + key).trim();
    const edges = ['top', 'right', 'bottom', 'left'];
    const margin = prefix => Object.fromEntries(edges.map(side => [side, variable(prefix + '-' + side)]));
    const body = getComputedStyle(document.body);
    const textBox = normal?.getBoundingClientRect();
    const stack = textBox?.width ? document.elementsFromPoint(textBox.left + textBox.width / 2, textBox.top + textBox.height / 2) : [];
    return {
        path: location.pathname,
        viewport: { width: innerWidth, height: innerHeight, clientWidth: document.documentElement.clientWidth },
        scroll: { y: scrollY, max: document.scrollingElement.scrollHeight - innerHeight, after: header.classList.contains('is-after-scroll'), animated: header.classList.contains('is-scrolled') },
        active: header.hasAttribute('data-header-navigation'),
        mode: shell.position,
        stickyOffset: variable('sticky-offset-top'),
        customAfterScroll: header.hasAttribute('data-custom-scroll-margin'),
        margin: margin('container-margin'),
        afterScrollMargin: margin('container-margin-after-scroll'),
        geometry: {
            headerTop: round(outerBox.top), boxTop: round(box.top), gapInsideHeader: round(box.top - outerBox.top),
            boxBottom: round(box.bottom), width: round(box.width),
            leftGutter: round(box.left), rightGutter: round(innerWidth - box.right),
            paddingTop: shell.paddingTop, paddingBottom: shell.paddingBottom,
            marginTop: inner.marginTop, marginBottom: inner.marginBottom,
            maxWidth: inner.maxWidth, fontSize: inner.fontSize, containerClass: container.className,
        },
        colors: {
            header: shell.backgroundColor, box: inner.backgroundColor, body: body.backgroundColor,
            bodyImage: body.backgroundImage.includes('trees-on-forest-at-daytime-1083515.jpg') ? 'forest' : body.backgroundImage,
            normal: normal ? { link: normal.textContent.trim(), color: getComputedStyle(normal).color } : null,
            normalToken: variable('link-color'), transparentToken: variable('transparent-link-color'),
            active: links.filter(link => link.classList.contains('active')).map(link => link.textContent.trim()),
            hitBackgrounds: [...new Set(stack.map(element => getComputedStyle(element).backgroundColor))],
        },
        samples: { topBar: Boolean(document.getElementById('headerPreviewTopBar')), brand: header.querySelector('.ph-fe-brand').textContent.replace(/\s+/g, ' ').trim() },
    };
}

export async function readHeader(page) {
    await page.locator(selector).waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => null));
    await delayForPaint(page);
    await page.evaluate(async () => {
        const animations = document.querySelector('header.ph-fe-header').getAnimations({ subtree: true });
        await Promise.allSettled(animations.map(animation => animation.finished));
    });
    await delayForPaint(page);
    return page.evaluate(observe);
}

export async function scrollTo(page, y) {
    await page.evaluate(value => scrollTo({ top: value, behavior: 'instant' }), y);
    await delayForPaint(page);
}

export async function extendScrollInTest(page) {
    await page.evaluate(() => {
        const space = document.createElement('div');
        space.style.height = 'calc(100vh + 160px)';
        space.setAttribute('aria-hidden', 'true');
        document.body.append(space);
    });
}
