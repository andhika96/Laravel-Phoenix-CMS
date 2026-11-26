const previewSides = ['top', 'right', 'bottom', 'left'];
const previewBreakpoints = { desktop: null, tablet: '991.98px', mobile: '575.98px' };

function headerStyle(config) {
    const { behavior, colors, effects, sizing } = config;
    const variables = {
        'header-background': colors.header_background,
        'scrolled-background': colors.scrolled_background,
        'header-text': colors.header_text,
        'link-color': colors.link,
        'transparent-header-text': colors.transparent.header_text,
        'transparent-link-color': colors.transparent.link,
        'header-height': sizing.height.replace(/%$/, 'dvh'),
        'sticky-offset-top': behavior.sticky_offset_top,
        'link-shadow': effects.link_shadow.value,
    };
    for (const state of ['hover', 'focus', 'active']) {
        for (const suffix of ['', '_text', '_border']) {
            const key = state + suffix;
            variables['link-' + key.replace('_', '-')] = colors['link_' + key];
            variables['transparent-' + key.replace('_', '-')] = colors.transparent[key];
        }
    }

    const style = document.createElement('style');
    style.setAttribute('data-frontend-header-styles', '');
    style.textContent = Object.entries(previewBreakpoints).map(([device, width]) => {
        const profile = box => box.responsive?.[device] ?? box.responsive?.all ?? box;
        const boxValue = box => previewSides.map(side => profile(box)[side]).join(' ');
        const build = {
            ...variables,
            'header-radius': boxValue(sizing.header_radius),
            'header-padding': boxValue(sizing.header_padding),
            'link-radius': boxValue(sizing.link_radius),
        };
        const initialMargin = profile(sizing.container_margin);
        const afterScrollMargin = profile(sizing.container_margin_after_scroll ?? sizing.container_margin);
        for (const side of previewSides) {
            build['container-margin-' + side] = initialMargin[side];
            build['container-margin-after-scroll-' + side] = afterScrollMargin[side];
        }
        const declarations = Object.entries(build).map(([name, value]) => `--ph-fe-${name}: ${value};`).join(' ');
        const rule = `.ph-fe-header-configured { ${declarations} }`;
        return width ? `@media (max-width: ${width}) { ${rule} }` : rule;
    }).join('\n');
    return style.outerHTML;
}

function localHeader(payload) {
    const { layout, behavior, sizing } = payload.config_json;
    const active = payload.is_active;
    const header = headerTemplate.content.firstElementChild.cloneNode(true);
    const container = header.querySelector('.ph-fe-header-container');
    const menu = header.querySelector('.ph-fe-navbar');
    const animation = active && behavior.position !== 'stay' && behavior.animate_on_scroll;
    const fixed = active && behavior.position === 'fixed';
    const classes = ['navbar', 'navbar-expand-lg', 'ph-header', 'ph-fe-header'];

    if (active) {
        classes.push(
            'ph-fe-header-configured',
            'ph-fe-header-position-' + behavior.position,
            'ph-fe-layout-logo-' + layout.logo_position,
            'ph-fe-layout-menu-' + layout.menu_position,
            layout.background_follows_container ? 'ph-fe-header-inner-bg' : 'ph-fe-header-full-bg',
            'ph-fe-link-shape-' + sizing.link_shape
        );
        if (sizing.link_shape === 'leaf') classes.push('ph-fe-link-leaf-' + sizing.leaf_direction);
        if (animation) classes.push('ph-fe-header-animated');
        if (animation && behavior.transparent_before_scroll) classes.push('ph-fe-header-transparent-start');
        header.setAttribute('data-header-navigation', 'active');
    } else {
        classes.push('bg-body-tertiary');
        header.removeAttribute('data-header-navigation');
        menu.querySelectorAll('.ph-fe-link.active').forEach(link => link.classList.remove('active'));
    }

    header.className = classes.join(' ');
    header.toggleAttribute('data-custom-scroll-margin', active && sizing.container_margin_after_scroll !== null);
    container.className = (active && layout.container === 'fluid' ? 'container-fluid' : 'container') + ' ph-fe-header-container';
    menu.classList.toggle('ms-auto', !active);
    const split = active && layout.logo_position === 'center' && layout.menu_position === 'center';
    [...menu.children].forEach((item, index) => {
        item.classList.toggle('ph-fe-menu-split-before', split && index === Math.floor(menu.children.length / 2));
    });

    return (active ? headerStyle(payload.config_json) : '') + header.outerHTML +
        (fixed ? '<div class="ph-fe-header-spacer" aria-hidden="true"></div>' : '');
}

async function previewTransport(endpoint, request) {
    request.signal?.throwIfAborted();
    const payload = JSON.parse(request.body);
    if (endpoint === 'preview-draft') return new Response(localHeader(payload), { headers: { 'Content-Type': 'text/html' } });
    if (endpoint === 'preview-save') return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
    throw new Error('Unknown local preview action');
}
