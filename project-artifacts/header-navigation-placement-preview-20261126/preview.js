const find = id => document.getElementById(id);
const selected = name => document.querySelector(`input[name="${name}"]:checked`).value;
const surface = find('preview-document');
const stage = find('preview-stage');
const viewport = find('preview-viewport');
const header = find('site-header');
const firstSection = find('first-section');
const scrollPosition = find('scroll-position');
const containerToggle = find('background-follows-container');
const stickyOffset = find('sticky-offset');
const customColor = find('custom-color');
const previewOptions = find('preview-options');
const deviceButtons = [...document.querySelectorAll('[data-device]')];
const devices = {
    desktop: { label: 'Desktop', width: 1440 },
    tablet: { label: 'Tablet', width: 820 },
    mobile: { label: 'Mobile', width: 430 }
};
const tabs = [...document.querySelectorAll('[role="tab"]')];
let device = 'desktop';

function updateSize() {
    const { label, width } = devices[device];
    const scale = Math.min(1, stage.clientWidth / width);
    if (!scale) return;
    viewport.style.width = `${width}px`;
    viewport.style.height = `${Math.floor(stage.clientHeight / scale)}px`;
    viewport.style.left = `${Math.max(0, (stage.clientWidth - width * scale) / 2)}px`;
    viewport.style.transform = `scale(${scale})`;
    find('preview-size').textContent = `${label} · ${width}px · Fit ${Math.round(scale * 100)}%`;
}

function measureHeader() {
    surface.style.setProperty('--header-space', `${header.offsetHeight}px`);
}

function render() {
    const container = containerToggle.checked;
    const placement = selected('placement');
    const mode = selected('behavior');
    const outer = selected('outer');
    surface.dataset.placement = placement;
    surface.dataset.behavior = mode;
    surface.dataset.container = String(container);
    surface.dataset.firstSection = firstSection.value;
    surface.style.setProperty('--sticky-offset', `${Math.max(0, Math.min(120, stickyOffset.valueAsNumber || 0))}px`);
    surface.style.setProperty('--outer-background', outer === 'custom' ? customColor.value : 'var(--first-section-background)');
    find('preview-hero').hidden = firstSection.value === 'page';
    find('outer-settings').hidden = !container || placement !== 'above';
    find('match-color-row').hidden = outer !== 'match';
    find('custom-color-row').hidden = outer !== 'custom';
    find('sticky-offset-row').hidden = mode !== 'sticky';
    find('placement-help').textContent = placement === 'above'
        ? 'The first section starts below the header.'
        : 'The first section starts behind the header. Its text stays below the menu.';
    const sectionColor = getComputedStyle(surface).getPropertyValue('--first-section-background').trim();
    find('match-hex').textContent = sectionColor.toUpperCase();
    find('match-swatch').style.backgroundColor = sectionColor;
    find('custom-hex').value = customColor.value.toUpperCase();
    measureHeader();
}

function syncScrollPosition() {
    scrollPosition.value = viewport.scrollTop > 32 ? 'scrolled' : 'top';
}

function setScrollPosition(position) {
    const max = viewport.scrollHeight - viewport.clientHeight;
    const amount = position === 'scrolled' ? Math.min(max, header.offsetHeight + 140) : 0;
    viewport.scrollTo({ top: amount, behavior: 'instant' });
    syncScrollPosition();
}

function openTab(activeTab) {
    tabs.forEach(tab => {
        const active = tab === activeTab;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        find(tab.getAttribute('aria-controls')).hidden = !active;
    });
}

tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => openTab(tab));
    tab.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
            : (index + (event.key === 'ArrowLeft' ? -1 : 1) + tabs.length) % tabs.length;
        openTab(tabs[next]);
        tabs[next].focus();
    });
});

document.querySelector('.inspector').addEventListener('input', render);
document.querySelectorAll('input[name="placement"]').forEach(input => {
    input.addEventListener('change', () => setScrollPosition('top'));
});
firstSection.addEventListener('change', () => {
    render();
    setScrollPosition('top');
});
scrollPosition.addEventListener('change', () => setScrollPosition(scrollPosition.value));
viewport.addEventListener('scroll', syncScrollPosition, { passive: true });
find('reset-preview').addEventListener('click', () => setScrollPosition('top'));
deviceButtons.forEach(button => {
    button.addEventListener('click', () => {
        device = button.dataset.device;
        deviceButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        updateSize();
    });
});
document.addEventListener('click', event => {
    if (!previewOptions.contains(event.target)) previewOptions.open = false;
});
previewOptions.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        previewOptions.open = false;
        previewOptions.querySelector('summary').focus();
    }
});

new ResizeObserver(updateSize).observe(stage);
new ResizeObserver(measureHeader).observe(header);
updateSize();
render();
