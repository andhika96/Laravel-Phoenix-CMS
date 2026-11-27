import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const preview = resolve(process.argv[2] ?? fileURLToPath(new URL('../index.html', import.meta.url)));
const qa = fileURLToPath(new URL('.', import.meta.url));
const profileRoot = await realpath(fileURLToPath(new URL('../../backups/', import.meta.url)));
const profile = await mkdtemp(join(profileRoot, 'firefox-profile-menu-qa-'));
const executable = process.env.PHOENIX_PREVIEW_FIREFOX ?? 'C:/Program Files/Mozilla Firefox/firefox.exe';
const browser = spawn(executable, ['-headless', '-no-remote', '-profile', profile, '--remote-debugging-port', '0', '-url', 'about:blank'], {
    env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' },
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
});
const exit = once(browser, 'exit').catch(() => []);
const result = { file: preview, browser: null, checks: [], errors: [], screenshots: [] };
const pending = new Map();
let socket;
let context;
let commandId = 0;

function getPort() {
    return new Promise((resolvePort, reject) => {
        let log = '';
        const timer = setTimeout(() => reject(new Error('Firefox BiDi endpoint did not start')), 15000);
        const inspect = chunk => {
            log += String(chunk);
            const match = log.match(/WebDriver BiDi listening on ws:\/\/127\.0\.0\.1:(\d+)/);
            if (match) {
                clearTimeout(timer);
                resolvePort(match[1]);
            }
        };
        browser.stdout.on('data', inspect);
        browser.stderr.on('data', inspect);
        browser.once('error', error => {
            clearTimeout(timer);
            reject(error);
        });
    });
}

function send(method, params = {}) {
    return new Promise((resolveCommand, reject) => {
        const id = ++commandId;
        const timer = setTimeout(() => {
            pending.delete(id);
            reject(new Error(method + ' timed out'));
        }, 10000);
        pending.set(id, { method, resolveCommand, reject, timer });
        socket.send(JSON.stringify({ id, method, params }));
    });
}

async function operations(action, args) {
    const documentFrame = () => document.querySelector('#headerPreviewPage, #headerPreviewPageFrame')?.contentDocument;
    const field = key => document.querySelector('[data-menu-field="' + key + '"]');
    const unitField = key => document.querySelector('select[data-menu-unit="' + key + '"]');
    const visible = element => !!element?.getClientRects().length && getComputedStyle(element).visibility !== 'hidden';
    const input = element => {
        if (!element) throw new Error('Missing target');
        return element.matches('input, select, textarea') ? element : element.querySelector('input, select, textarea');
    };
    const click = element => {
        if (!visible(element) || element.disabled) throw new Error('Target is not interactive ' + (element?.id ?? 'missing'));
        element.click();
    };
    const set = (element, value) => {
        element = input(element);
        if (element.type === 'checkbox') {
            if (element.checked !== value) click(element.labels?.[0] ?? element);
        } else {
            element.value = value;
            if (element.value !== String(value)) throw new Error('Unsupported input value ' + value + ' for ' + element.outerHTML);
            element.dispatchEvent(new Event('input', { bubbles: true }));
            element.dispatchEvent(new Event('change', { bubbles: true }));
        }
    };
    const radio = (name, value) => {
        const selector = '[type="radio"][value="' + value + '"]';
        const element = document.querySelector('input[name="' + name + '"]' + selector)
            ?? field(name)?.querySelector('input' + selector)
            ?? document.querySelector('input' + selector + '[data-menu-field="' + name + '"]');
        click(element?.labels?.[0] ?? element);
    };
    switch (action) {
        case 'ready': return !!document.querySelector('#headerNavigationMenuPanel #menuParent, #menuParent');
        case 'button': {
            const button = [...document.querySelectorAll('button, a.btn, [role="button"]')].find(element => visible(element)
                && (element.textContent.trim().replace(/\s+/g, ' ').toLowerCase() === args[0].toLowerCase()
                    || element.getAttribute('aria-label')?.toLowerCase() === args[0].toLowerCase()));
            return click(button);
        }
        case 'openTab': {
            if (visible(document.querySelector('#menuParent'))) return true;
            const button = [...document.querySelectorAll('button, [role="tab"], a')].find(element => visible(element)
                && /^(menu|menu dropdowns?|dropdowns?)$/i.test(element.textContent.trim()));
            click(button);
            return true;
        }
        case 'parent': return set(document.querySelector('#menuParent'), args[0]);
        case 'type': return radio('menu-dropdown-type', args[0]);
        case 'layout': return radio('mega_layout', args[0]);
        case 'set': return set(field(args[0]), args[1]);
        case 'unit': return unitField(args[0])?.value ?? null;
        case 'setUnit': return set(unitField(args[0]), args[1]);
        case 'unitActive': return document.activeElement === unitField(args[0]);
        case 'unitPoint': {
            const unit = unitField(args[0]);
            if (!visible(unit) || unit.disabled) throw new Error('Unit selector is hidden or disabled');
            unit.scrollIntoView({ block: 'nearest' });
            const bounds = unit.getBoundingClientRect();
            const x = Math.round(bounds.left + bounds.width / 2);
            const y = Math.round(bounds.top + bounds.height / 2);
            if (document.elementFromPoint(x, y) !== unit) throw new Error('Unit selector is covered at its center point');
            return { x, y };
        }
        case 'step': {
            const stepper = field(args[0])?.closest('.number-stepper');
            return click(stepper?.querySelector('.stepper-btn[data-stepper-delta="' + args[1] + '"]'));
        }
        case 'focus': return field(args[0])?.focus();
        case 'stepper': {
            const target = field(args[0]);
            const stepper = target?.closest('.number-stepper');
            if (!stepper) throw new Error('Missing canonical number-stepper for ' + args[0]);
            const minus = stepper.querySelector('.stepper-btn[data-stepper-delta="-1"]');
            const plus = stepper.querySelector('.stepper-btn[data-stepper-delta="1"]');
            const unit = target.closest('.unit-control');
            const select = unit?.querySelector('select.sticky-offset-unit[data-menu-unit]');
            const reference = document.querySelector('#headerHeight')?.closest('.number-stepper');
            const rect = element => element?.getBoundingClientRect();
            const title = [...(target.labels ?? [])].map(label => label.textContent.trim()).join(' ');
            const labelFor = button => button?.getAttribute('aria-label') ?? '';
            const styles = properties => Object.fromEntries(properties.map(property => [
                property, [getComputedStyle(reference)[property], getComputedStyle(stepper)[property]],
            ]));
            return {
                type: target.type,
                label: title,
                minusLabel: labelFor(minus),
                plusLabel: labelFor(plus),
                min: Number(target.min),
                max: Number(target.max),
                unit: select?.value ?? null,
                enabledUnit: !!select && !select.disabled && visible(select),
                unitOptions: [...(select?.options ?? [])].map(option => option.value),
                unitLabel: select?.getAttribute('aria-label') ?? [...(select?.labels ?? [])].map(label => label.textContent.trim()).join(' '),
                styleMismatch: !reference ? { reference: 'missing' } : Object.fromEntries(Object.entries(styles([
                    'display', 'backgroundColor', 'borderTopWidth', 'borderTopStyle', 'borderTopLeftRadius',
                ])).filter(([, values]) => values[0] !== values[1])),
                box: { x: rect(stepper).x, top: rect(stepper).top, bottom: rect(stepper).bottom },
                contained: visible(stepper) && rect(minus)?.left < rect(target)?.left && rect(target)?.left < rect(plus)?.left
                    && rect(target)?.width > 0 && rect(stepper)?.left >= 0 && rect(unit ?? stepper)?.right <= window.innerWidth + 1,
            };
        }
        case 'showSection': {
            const section = field(args[0])?.closest('details');
            if (section && !section.open) click(section.querySelector('summary'));
            return true;
        }
        case 'visibility': return Object.fromEntries(args.map(key => [key, visible(field(key))]));
        case 'state': {
            const element = args[0] ? input(field(args[0])) : document.querySelector('input[name="menu-dropdown-type"]:checked');
            return element?.type === 'checkbox' ? element.checked : element?.value ?? null;
        }
        case 'trigger': return click(document.querySelector('#menuPreviewToggle'));
        case 'discard': return click(document.querySelector('#headerEditorDiscard'));
        case 'file': {
            const element = document.querySelector('#menuToggleIconFile');
            if (!visible(element)) throw new Error('Dropdown icon file input is missing or hidden');
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 12;
            const drawing = canvas.getContext('2d');
            drawing.fillStyle = '#0d614c';
            drawing.fillRect(0, 0, 12, 12);
            const image = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            const data = new DataTransfer();
            data.items.add(new File([image], 'sample-dropdown-icon.png', { type: 'image/png' }));
            element.files = data.files;
            element.dispatchEvent(new Event('change', { bubbles: true }));
            return element.files.length;
        }
        case 'hero': {
            const doc = documentFrame();
            const hero = doc.querySelector('.header-preview-hero');
            const backgrounds = [hero, doc.body].map(element => doc.defaultView.getComputedStyle(element).backgroundImage);
            const background = backgrounds.find(value => value.includes('data:image/jpeg'));
            if (!background) return { visible: visible(hero), embeddedJpeg: false };
            const source = background.match(/url\("?(data:image\/jpeg[^")]+)"?\)/)?.[1];
            const photo = new doc.defaultView.Image();
            photo.src = source;
            await photo.decode();
            return {
                visible: visible(hero),
                headline: hero.querySelector('h1')?.textContent,
                embeddedJpeg: photo.naturalWidth > 0,
                gradient: background.includes('linear-gradient('),
            };
        }
        case 'preview': {
            const doc = documentFrame();
            const select = document.querySelector('#menuParent');
            const parent = doc?.querySelector('[data-menu-preview-parent="' + select?.value + '"]');
            const menu = doc?.querySelector('.ph-fe-dropdown-menu.show');
            const device = doc?.documentElement.clientWidth;
            if (!doc) return { ready: false, open: false };
            const bounds = menu?.getBoundingClientRect();
            const menuStyle = menu ? doc.defaultView.getComputedStyle(menu) : null;
            const arrowStyle = menu ? doc.defaultView.getComputedStyle(menu, '::before') : null;
            const firstItem = menu?.querySelector('.ph-fe-mega-grid .ph-fe-mega-item');
            const title = firstItem?.querySelector('.ph-fe-submenu-title');
            const description = firstItem?.querySelector('.ph-fe-submenu-desc');
            return {
                ready: Boolean(parent),
                open: !!bounds && bounds.width > 0 && bounds.height > 0
                    && bounds.bottom > 0 && bounds.top < doc.defaultView.innerHeight
                    && menuStyle.visibility === 'visible',
                type: parent?.dataset.dropdownType ?? parent?.dataset.menuDropdownType ?? null,
                device,
                parent: select?.value,
                em: Number.parseFloat(doc.defaultView.getComputedStyle(doc.querySelector('.ph-fe-navbar .ph-fe-link') ?? doc.body).fontSize),
                rem: Number.parseFloat(doc.defaultView.getComputedStyle(doc.documentElement).fontSize),
                width: bounds?.width ?? null,
                horizontalBounds: bounds ? [bounds.left, bounds.right] : null,
                marginTop: menuStyle?.marginTop ?? null,
                navExpanded: doc.querySelector('.navbar-toggler')?.getAttribute('aria-expanded') === 'true',
                className: menu?.className ?? null,
                attributes: menu ? Object.fromEntries([...menu.attributes].map(attribute => [attribute.name, attribute.value])) : {},
                text: menu?.textContent.trim().replace(/\s+/g, ' ') ?? '',
                images: menu?.querySelectorAll('img').length ?? 0,
                customIcon: !!parent?.querySelector('.qa-dropdown-icon-marker'),
                uploadedIcon: !!parent?.querySelector('img[src^="data:image/png"], img[src^="blob:"]'),
                arrow: arrowStyle?.content === '""' ? arrowStyle.width : null,
                columns: menuStyle?.getPropertyValue('--ph-fe-mega-columns').trim() || null,
                items: menu?.querySelectorAll('.ph-fe-mega-grid > a').length ?? 0,
                featured: menu?.querySelector('.ph-fe-featured-menu-item .ph-fe-submenu-title')?.textContent ?? null,
                media: menu?.querySelectorAll('.ph-fe-mega-media, .ph-fe-featured-media').length ?? 0,
                descriptions: menu?.querySelectorAll('.ph-fe-submenu-desc').length ?? 0,
                itemClass: firstItem?.className ?? null,
                titleAlign: title ? doc.defaultView.getComputedStyle(title).textAlign : null,
                descriptionAlign: description ? doc.defaultView.getComputedStyle(description).textAlign : null,
            };
        }
        default: throw new Error('Unknown operation ' + action);
    }
}

async function operate(action, ...args) {
    const expression = '(async () => JSON.stringify((await (' + operations.toString() + ')(' + JSON.stringify(action) + ',' + JSON.stringify(args) + ')) ?? null))()';
    const response = await send('script.evaluate', { expression, target: { context }, awaitPromise: true });
    if (response.type !== 'success') throw new Error(response.exceptionDetails.text);
    return JSON.parse(response.result.value);
}

async function until(assertion, label) {
    for (let attempt = 0; attempt < 45; attempt++) {
        const actual = await assertion();
        if (actual) return actual;
        await wait(70);
    }
    throw new Error(label);
}

async function check(label, test) {
    try {
        result.checks.push({ label, passed: true, detail: await test() });
    } catch (error) {
        result.checks.push({ label, passed: false, error: error.message });
    }
}

function navigate() {
    return send('browsingContext.navigate', { context, url: pathToFileURL(preview).href, wait: 'complete' });
}

function pressKey(value) {
    return send('input.performActions', { context, actions: [{
        type: 'key', id: 'keyboard', actions: [{ type: 'keyDown', value }, { type: 'keyUp', value }],
    }] });
}

function clickPoint(point) {
    return send('input.performActions', { context, actions: [{
        type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [
            { type: 'pointerMove', origin: 'viewport', ...point },
            { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 },
        ],
    }] });
}

function assertNear(actual, expected, label) {
    assert.ok(Math.abs(Number.parseFloat(actual) - expected) <= 0.15, label + ' expected ' + expected + ', received ' + actual);
}

function viewport(width, height) {
    return send('browsingContext.setViewport', { context, viewport: { width, height }, devicePixelRatio: 1 });
}

async function ensureMenuOpen() {
    if (!(await operate('preview')).open) await operate('trigger');
    return until(async () => {
        const state = await operate('preview');
        return state.open && state;
    }, 'Dropdown did not open in the preview');
}

async function screenshot(name) {
    const capture = await send('browsingContext.captureScreenshot', { context, origin: 'viewport' });
    await writeFile(join(qa, name), Buffer.from(capture.data, 'base64'));
    result.screenshots.push(name);
}

try {
    socket = new WebSocket('ws://127.0.0.1:' + await getPort() + '/session');
    await once(socket, 'open');
    socket.addEventListener('message', event => {
        const message = JSON.parse(event.data);
        if (message.type === 'event') {
            if (message.method === 'log.entryAdded' && message.params.level === 'error') {
                result.errors.push(message.params.text);
            }
            return;
        }
        const callback = pending.get(message.id);
        if (!callback) return;
        pending.delete(message.id);
        clearTimeout(callback.timer);
        if (message.type === 'error') callback.reject(new Error(callback.method + ': ' + message.message));
        else callback.resolveCommand(message.result);
    });
    const session = await send('session.new', { capabilities: { alwaysMatch: {} } });
    result.browser = session.capabilities.browserName + ' ' + session.capabilities.browserVersion;
    context = (await send('browsingContext.getTree')).contexts[0].context;
    await viewport(1680, 1000);
    await send('session.subscribe', { events: ['log.entryAdded'] });
    await navigate();
    await until(() => operate('ready'), 'Menu controls missing in the local preview');
    await operate('openTab');
    await operate('parent', 'about');

    await check('Offline preview renders the forest hero with its gradient and local JPEG', async () => {
        await until(async () => (await operate('preview')).ready, 'Iframe header did not load');
        const hero = await operate('hero');
        assert.deepEqual(hero, { visible: true, headline: 'Room for bigger ideas.', embeddedJpeg: true, gradient: true });
        return hero;
    });

    await check('About initially shows the Bootstrap dropdown', async () => {
        assert.equal(await operate('state'), 'bootstrap');
        const state = await until(async () => {
            const current = await operate('preview');
            return current.open && current;
        }, 'Initial Bootstrap dropdown did not open');
        assert.match(String(state.className), /bootstrap/i);
        await screenshot('firefox-bootstrap-desktop.png');
        return state;
    });

    await check('None hides dropdown fields and closes the preview', async () => {
        await operate('type', 'none');
        assert.equal(await operate('state'), 'none');
        assert.deepEqual(await operate('visibility', 'bootstrap_width', 'mega_layout', 'columns'), {
            bootstrap_width: false, mega_layout: false, columns: false,
        });
        assert.equal((await operate('preview')).open, false);
    });

    await check('Bootstrap shows its controls and opens the iframe dropdown', async () => {
        await operate('type', 'bootstrap');
        assert.equal(await operate('state'), 'bootstrap');
        assert.deepEqual(await operate('visibility', 'show_arrow', 'margin_top', 'arrow_size', 'bootstrap_width', 'mega_layout'), {
            show_arrow: true, margin_top: true, arrow_size: true, bootstrap_width: true, mega_layout: false,
        });
        await operate('set', 'bootstrap_width', 360);
        await operate('set', 'margin_top', 12);
        const state = await ensureMenuOpen();
        assert.ok(state.ready && state.text.length > 0, JSON.stringify(state));
        assert.ok(Math.abs(state.width - 360) <= 2, 'Bootstrap menu computed width ' + state.width);
        return state;
    });

    await check('Escape closes the open iframe dropdown', async () => {
        await ensureMenuOpen();
        await pressKey('\uE00C');
        await until(async () => !(await operate('preview')).open, 'Escape did not close the dropdown');
    });

    await check('Mega shows its layout controls and renders a distinct dropdown', async () => {
        await operate('type', 'mega');
        assert.equal(await operate('state'), 'mega');
        await operate('showSection', 'mega_layout');
        assert.deepEqual(await operate('visibility', 'bootstrap_width', 'width_mode', 'mega_layout', 'columns', 'max_items', 'show_images', 'show_description'), {
            bootstrap_width: false, width_mode: true, mega_layout: true, columns: true, max_items: true, show_images: true, show_description: true,
        });
        const state = await ensureMenuOpen();
        assert.ok(state.ready && state.text.length > 0, JSON.stringify(state));
        assert.match(JSON.stringify([state.className, state.attributes]), /mega/i);
        return state;
    });

    await check('Mega full width is wider than container, with an independent custom width', async () => {
        const widths = {};
        for (const mode of ['container', 'full', 'custom']) {
            await operate('set', 'width_mode', mode);
            if (mode === 'custom') {
                assert.deepEqual(await operate('visibility', 'width', 'align'), { width: true, align: true });
                await operate('set', 'width', 620);
                await operate('set', 'align', 'center');
            } else {
                assert.deepEqual(await operate('visibility', 'width', 'align'), { width: false, align: false });
            }
            widths[mode] = (await ensureMenuOpen()).width;
        }
        assert.ok(widths.full > widths.container && widths.container > widths.custom, JSON.stringify(widths));
        assert.ok(Math.abs(widths.custom - 620) <= 2, JSON.stringify(widths));
        return widths;
    });

    await check('Every Mega layout renders and Featured exposes its item selector', async () => {
        const layouts = {};
        for (const layout of ['columns', 'cards', 'category_grid', 'featured']) {
            await operate('layout', layout);
            assert.equal((await operate('visibility', 'featured_index')).featured_index, layout === 'featured');
            const state = await ensureMenuOpen();
            assert.match(JSON.stringify([state.className, state.attributes]), new RegExp(layout.replace('_', '[-_]'), 'i'));
            layouts[layout] = state.className;
        }
        await screenshot('firefox-mega-featured-desktop.png');
        return layouts;
    });

    await check('Arrow, gap, columns, limits, featured item, alignment and media settings update rendered Mega menu', async () => {
        await operate('set', 'show_arrow', false);
        assert.equal((await ensureMenuOpen()).arrow, null);
        await operate('set', 'show_arrow', true);
        await operate('set', 'arrow_size', 18);
        await operate('set', 'margin_top', 23);
        await operate('set', 'columns', 2);
        await operate('set', 'max_items', 3);
        await operate('set', 'featured_index', 2);
        await operate('set', 'image_position', 'right');
        await operate('set', 'title_position', 'center');
        await operate('set', 'description_position', 'right');
        await operate('set', 'show_images', true);
        await operate('set', 'show_description', true);
        const shown = await ensureMenuOpen();
        assert.equal(shown.arrow, '18px');
        assert.equal(shown.marginTop, '23px');
        assert.equal(shown.columns, '2');
        assert.equal(shown.items, 3);
        assert.equal(shown.featured, 'Our team');
        assert.match(shown.itemClass, /ph-fe-image-right/);
        assert.equal(shown.titleAlign, 'center');
        assert.equal(shown.descriptionAlign, 'right');
        assert.equal(shown.media, 4);
        assert.equal(shown.descriptions, 4);
        await operate('set', 'show_images', false);
        await operate('set', 'show_description', false);
        const hidden = await ensureMenuOpen();
        assert.equal(hidden.media, 0);
        assert.equal(hidden.descriptions, 0);
        await operate('set', 'show_images', true);
        await operate('set', 'show_description', true);
        return { arrow: shown.arrow, gap: shown.marginTop, columns: shown.columns, items: shown.items, featured: shown.featured };
    });

    await check('All seven numeric controls use labeled canonical steppers and honor their min and max', async () => {
        const fields = [
            ['margin_top', 'Margin to menu', 0, 80, true],
            ['arrow_size', 'Arrow size', 0, 32, true],
            ['width', 'Dropdown width', 240, 1440, true],
            ['columns', 'Columns', 1, 6, false],
            ['max_items', 'Max items', 1, 24, false],
            ['featured_index', 'Featured item', 0, 23, false],
            ['bootstrap_width', 'Menu width', 160, 520, true],
        ];
        const checked = [];
        try {
            for (const [key, name, min, max, pixels] of fields) {
                if (key === 'bootstrap_width') await operate('type', 'bootstrap');
                const field = await operate('stepper', key);
                assert.equal(field.type, 'number', key);
                assert.ok(field.label.includes(name), JSON.stringify(field));
                assert.match(field.minusLabel, /^Decrease\b/i, key);
                assert.match(field.plusLabel, /^Increase\b/i, key);
                assert.deepEqual([field.min, field.max], [min, max], key);
                assert.equal(field.unit, pixels ? 'px' : null, key);
                assert.equal(field.enabledUnit, pixels, key);
                assert.deepEqual(field.unitOptions, pixels ? ['px', 'em', 'rem', 'pt'] : [], key);
                if (pixels) assert.ok(field.unitLabel.trim(), key + ' unit selector has no accessible label');
                assert.deepEqual(field.styleMismatch, {}, key);
                assert.ok(field.contained, JSON.stringify(field));
                const original = await operate('state', key);
                await operate('set', key, min);
                await operate('step', key, -1);
                assert.equal(await operate('state', key), String(min), key);
                await operate('step', key, 1);
                assert.equal(await operate('state', key), String(min + 1), key);
                await operate('set', key, max);
                await operate('step', key, 1);
                assert.equal(await operate('state', key), String(max), key);
                await operate('step', key, -1);
                assert.equal(await operate('state', key), String(max - 1), key);
                await operate('set', key, original);
                checked.push(key);
            }
        } finally {
            await operate('type', 'mega');
        }
        return checked;
    });

    await check('Keyboard steppers update the preview and remain usable on a narrow editor', async () => {
        const original = await operate('state', 'margin_top');
        try {
            const desktopMargin = (await operate('stepper', 'margin_top')).box;
            const desktopArrow = (await operate('stepper', 'arrow_size')).box;
            const desktopColumns = (await operate('stepper', 'columns')).box;
            const desktopMax = (await operate('stepper', 'max_items')).box;
            assert.ok(desktopArrow.top >= desktopMargin.bottom, 'Margin and arrow should occupy separate rows');
            assert.ok(desktopMax.x > desktopColumns.x && Math.abs(desktopMax.top - desktopColumns.top) < 2, 'Columns and max items should share a desktop row');

            await operate('set', 'margin_top', 25);
            await operate('focus', 'margin_top');
            await pressKey('\uE013');
            assert.equal(await operate('state', 'margin_top'), '26');
            assert.equal((await ensureMenuOpen()).marginTop, '26px');
            await operate('focus', 'margin_top');
            await pressKey('\uE015');
            assert.equal(await operate('state', 'margin_top'), '25');
            assert.equal((await ensureMenuOpen()).marginTop, '25px');

            await viewport(430, 900);
            await until(async () => (await operate('stepper', 'margin_top')).contained, 'Margin stepper overflows the narrow editor');
            for (const key of ['arrow_size', 'width', 'columns', 'max_items', 'featured_index']) {
                assert.ok((await operate('stepper', key)).contained, key + ' overflows the narrow editor');
            }
            const mobileColumns = (await operate('stepper', 'columns')).box;
            const mobileMax = (await operate('stepper', 'max_items')).box;
            assert.ok(mobileMax.top >= mobileColumns.bottom, 'Columns and max items should stack in the narrow editor');
        } finally {
            await viewport(1680, 1000);
            await operate('set', 'margin_top', original);
        }
    });

    await check('Unit select accepts pointer and keyboard input', async () => {
        try {
            await clickPoint(await operate('unitPoint', 'margin_top'));
            assert.equal(await operate('unitActive', 'margin_top'), true);
            await pressKey('\uE00C');
            await pressKey('\uE015');
            if (await operate('unit', 'margin_top') !== 'em') await pressKey('\uE007');
            assert.equal(await operate('unit', 'margin_top'), 'em');
        } finally {
            await operate('setUnit', 'margin_top', 'px');
        }
    });

    await check('Changing units preserves all four preview measurements and edits in the selected unit apply live', async () => {
        const cases = [
            { key: 'margin_top', rendered: 'marginTop', px: 32, unit: 'em', edit: 2.5 },
            { key: 'arrow_size', rendered: 'arrow', px: 16, unit: 'pt', edit: 18 },
            { key: 'width', rendered: 'width', px: 640, unit: 'rem', edit: 38 },
            { key: 'bootstrap_width', rendered: 'width', px: 320, unit: 'pt', edit: 270 },
        ];
        const measured = {};
        await operate('type', 'mega');
        await operate('set', 'width_mode', 'custom');
        try {
            for (const test of cases) {
                if (test.key === 'bootstrap_width') await operate('type', 'bootstrap');
                const original = await operate('state', test.key);
                await operate('set', test.key, test.px);
                try {
                    const baseline = await ensureMenuOpen();
                    const factor = test.unit === 'pt' ? 4 / 3 : baseline[test.unit];
                    const equivalent = test.px / factor;
                    assertNear(baseline[test.rendered], test.px, test.key + ' in px');
                    await operate('setUnit', test.key, test.unit);
                    assert.equal(await operate('unit', test.key), test.unit);
                    assertNear(await operate('state', test.key), equivalent, test.key + ' converted value');
                    assertNear((await ensureMenuOpen())[test.rendered], test.px, test.key + ' after unit selection');
                    await operate('set', test.key, test.edit);
                    const actual = (await ensureMenuOpen())[test.rendered];
                    assertNear(actual, test.edit * factor, test.key + ' after edit');
                    measured[test.key] = { unit: test.unit, factor, initial: test.px, converted: equivalent, afterEdit: actual };
                } finally {
                    await operate('setUnit', test.key, 'px');
                    await operate('set', test.key, original);
                }
            }
        } finally {
            await operate('type', 'mega');
        }
        return measured;
    });

    await check('Custom and uploaded dropdown icons appear in the header', async () => {
        await operate('set', 'toggle_icon_type', 'custom_input');
        assert.equal((await operate('visibility', 'toggle_icon_custom')).toggle_icon_custom, true);
        await operate('set', 'toggle_icon_custom', '<i class="fa-solid fa-angle-down qa-dropdown-icon-marker"></i>');
        await until(async () => (await operate('preview')).customIcon, 'Custom icon did not appear in the header');
        await operate('set', 'toggle_icon_type', 'upload_file');
        assert.equal((await operate('visibility', 'toggle_icon_custom')).toggle_icon_custom, false);
        assert.equal(await operate('file'), 1);
        await until(async () => (await operate('preview')).uploadedIcon, 'Uploaded PNG did not appear in the header');
        await operate('set', 'toggle_icon_type', '');
    });

    await check('Working copy keeps a separate dropdown setting for each parent', async () => {
        await operate('parent', 'articles');
        await operate('type', 'bootstrap');
        await operate('set', 'bootstrap_width', 310);
        await operate('parent', 'about');
        assert.equal(await operate('state'), 'mega');
        await operate('parent', 'cover');
        await operate('parent', 'files');
        await operate('type', 'mega');
        assert.equal((await operate('preview')).open, false);
        assert.equal((await operate('preview')).type, 'none');
        await operate('parent', 'articles');
        assert.equal(await operate('state'), 'bootstrap');
        assert.equal(await operate('state', 'bootstrap_width'), '310');
        assert.ok((await operate('preview')).ready);
        await operate('parent', 'about');
    });

    await check('Desktop, tablet and mobile resize the preview and keep the dropdown visible', async () => {
        await ensureMenuOpen();
        const widths = {};
        for (const label of ['Desktop', 'Tablet', 'Mobile']) {
            const previousWidth = (await operate('preview')).device;
            await operate('button', label);
            const state = await until(async () => {
                const current = await operate('preview');
                return current.open && (label === 'Desktop' || current.device < previousWidth) && current;
            }, label + ' dropdown did not stay visible after changing devices');
            widths[label] = state.device;
            if (label === 'Mobile') {
                assert.equal(state.navExpanded, true);
                assert.ok(state.horizontalBounds[0] >= 0 && state.horizontalBounds[1] <= state.device + 1, JSON.stringify(state.horizontalBounds));
                await screenshot('firefox-mega-mobile.png');
            }
        }
        assert.ok(widths.Desktop > widths.Tablet && widths.Tablet > widths.Mobile, JSON.stringify(widths));
        await operate('button', 'Desktop');
        return widths;
    });

    await check('Save updates this tab and Cancel discards subsequent edits', async () => {
        await operate('parent', 'about');
        await operate('type', 'mega');
        await operate('setUnit', 'margin_top', 'rem');
        await operate('set', 'margin_top', 2);
        await operate('parent', 'articles');
        assert.equal(await operate('unit', 'margin_top'), 'px');
        await operate('parent', 'about');
        assert.equal(await operate('unit', 'margin_top'), 'rem');
        assert.equal(await operate('state', 'margin_top'), '2');
        await operate('button', 'Save changes');
        await operate('setUnit', 'margin_top', 'pt');
        await operate('type', 'none');
        await operate('button', 'Cancel');
        await operate('discard');
        await operate('openTab');
        await operate('parent', 'about');
        assert.equal(await operate('state'), 'mega');
        assert.equal(await operate('unit', 'margin_top'), 'rem');
        assert.equal(await operate('state', 'margin_top'), '2');
        const saved = await ensureMenuOpen();
        assertNear(saved.marginTop, 2 * saved.rem, 'Saved margin');
        await send('browsingContext.reload', { context, wait: 'complete' });
        await until(() => operate('ready'), 'Menu controls missing after reload');
        await operate('openTab');
        await operate('parent', 'about');
        assert.equal(await operate('state'), 'bootstrap');
        assert.equal(await operate('unit', 'margin_top'), 'px');
    });
} catch (error) {
    result.failure = error.stack;
} finally {
    if (socket?.readyState === WebSocket.OPEN) {
        await Promise.race([send('browser.close').catch(() => {}), wait(1200)]);
        socket.close();
    }
    const closed = await Promise.race([exit.then(() => true), wait(1800, false)]);
    if (!closed) browser.kill();
    const processExited = closed || await Promise.race([exit.then(() => true), wait(1800, false)]);
    for (const command of pending.values()) clearTimeout(command.timer);
    const resolvedProfile = await realpath(profile);
    assert.equal(dirname(resolvedProfile), profileRoot);
    assert.match(basename(resolvedProfile), /^firefox-profile-menu-qa-/);
    if (processExited) await rm(resolvedProfile, { recursive: true, maxRetries: 3, retryDelay: 200 });
    else result.errors.push('Firefox did not exit; ignored QA profile retained');
    console.log(JSON.stringify(result, null, 2));
    if (result.failure || result.errors.length || result.checks.some(item => !item.passed)) process.exitCode = 1;
}
