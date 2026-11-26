export function readHeader() {
    const header = document.querySelector('header.ph-fe-header');
    const container = header.querySelector('.ph-fe-header-container');
    const brand = header.querySelector('.ph-fe-brand');
    const normal = header.querySelector('.ph-fe-link:not(.active):not([data-bs-toggle])');
    const shell = getComputedStyle(header);
    const inner = getComputedStyle(container);
    const round = value => Math.round(value * 1000) / 1000;
    const variables = Object.fromEntries([...shell].filter(key => key.startsWith('--ph-fe-')).sort()
        .map(key => [key, shell.getPropertyValue(key).trim()]));
    return {
        viewport: [innerWidth, innerHeight],
        mode: shell.position,
        classes: header.className.split(/\s+/).filter(Boolean).sort(),
        attributes: [header.getAttribute('data-header-navigation'), header.hasAttribute('data-custom-scroll-margin')],
        scroll: scrollY > 32,
        top: round(header.getBoundingClientRect().top),
        styles: {
            outer: [shell.backgroundColor, shell.backdropFilter],
            inner: [inner.backgroundColor, inner.padding, inner.borderRadius, inner.marginTop, inner.marginBottom],
            brand: getComputedStyle(brand).color,
            normal: normal ? getComputedStyle(normal).color : null,
            minimumHeight: shell.minHeight,
        },
        variables,
    };
}
