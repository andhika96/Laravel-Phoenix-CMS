(() => {
    const root = document.querySelector('#headerNavigationEditor');
    const tab = root.querySelector('#headerNavigationMenuTab');
    const panel = root.querySelector('#headerNavigationMenuPanel');
    const frame = root.querySelector('#headerPreviewPage');
    const get = id => panel.querySelector('#' + id);
    const parent = get('menuParent');
    const previewToggle = get('menuPreviewToggle');
    const controls = [...panel.querySelectorAll('[data-menu-field]')];
    const units = [...panel.querySelectorAll('select[data-menu-unit]')];
    const pixelLimits = new Map(units.map(select => {
        const input = select.closest('.unit-control').querySelector('input[type=number]');
        return [select.dataset.menuUnit, { input, min: Number(input.min), max: Number(input.max) }];
    }));
    const fileInput = get('menuToggleIconFile');
    const fileHint = get('menuUploadHint');

    const menus = {
        articles: {
            name: 'Manage Articles', category: 'Content',
            children: [
                ['All articles', 'Browse articles and manage their publication.', 'fa-newspaper'],
                ['Categories', 'Organize articles by topic.', 'fa-tags'],
                ['Article templates', 'Manage archive and detail layouts.', 'fa-columns'],
                ['Drafts', 'Return to unpublished content.', 'fa-file-alt'],
            ],
        },
        cover: {
            name: 'Manage Cover Image', category: 'Appearance',
            children: [
                ['Homepage hero', 'Manage the images shown at the top of the homepage.', 'fa-images'],
                ['Cover library', 'Browse available cover images.', 'fa-image'],
                ['Display settings', 'Review where cover images appear.', 'fa-sliders-h'],
            ],
        },
        files: { name: 'File Manager', category: '', children: [] },
        about: {
            name: 'About Us', category: 'Homepage',
            children: [
                ['About Us 1', 'Meet the people and ideas behind Phoenix CMS.', 'fa-info-circle'],
                ['About Us 2', 'Learn how the project began and where it is headed.', 'fa-feather-alt'],
                ['Our team', 'Get to know the people behind the project.', 'fa-users'],
                ['Our values', 'See the principles that guide our work.', 'fa-heart'],
                ['Contact', 'Find the right person to talk to.', 'fa-envelope'],
                ['Visit us', 'Find our location and office hours.', 'fa-map-marker-alt'],
            ],
        },
    };

    const defaults = {
        dropdown_type: 'none', show_arrow: true, margin_top: 12, arrow_size: 12,
        toggle_icon_type: '', toggle_icon_custom: '', iconData: '', iconName: '',
        bootstrap_width: 260, width_mode: 'container', width: 760, align: 'center',
        mega_layout: 'columns', columns: 3, max_items: 12, image_position: 'left',
        title_position: 'left', description_position: 'left', featured_index: 0,
        show_images: true, show_description: true,
    };

    let draft = Object.fromEntries(Object.keys(menus).map(key => [key, { ...defaults, units: {} }]));
    draft.about.dropdown_type = 'bootstrap';
    let saved = structuredClone(draft);
    let observedDocument;
    let headerObserver;
    let openParent = null;
    let fileRequest = 0;
    let initialSelection = true;

    const current = () => draft[parent.value];
    const hasDropdown = key => draft[key]?.dropdown_type !== 'none' && menus[key]?.children.length > 0;
    const customIcon = value => (value.match(/<i[^>]*\bclass=(["'])([^"']+)\1[^>]*>/i)?.[2] ?? '')
        .replace(/[^A-Za-z0-9 _-]/g, '').trim();

    function pixelsPerUnit(unit) {
        if (unit === 'px') return 1;
        if (unit === 'pt') return 4 / 3;
        const doc = frame.contentDocument;
        const reference = unit === 'em' ? doc?.querySelector('.ph-fe-navbar .ph-fe-link') : doc?.documentElement;
        return reference ? parseFloat(doc.defaultView.getComputedStyle(reference).fontSize) || 16 : 16;
    }

    function displayNumber(key, config) {
        return Number((config[key] / pixelsPerUnit(config.units[key] || 'px')).toFixed(2));
    }

    function updateToggle() {
        const open = openParent === parent.value && hasDropdown(parent.value);
        previewToggle.disabled = !hasDropdown(parent.value);
        previewToggle.setAttribute('aria-pressed', String(open));
        previewToggle.querySelector('span').textContent = open ? 'Close preview' : 'Open in preview';
    }

    function syncPanel() {
        const config = current();
        const mega = config.dropdown_type === 'mega';
        const bootstrap = config.dropdown_type === 'bootstrap';
        const count = menus[parent.value].children.length;

        const visible = config.dropdown_type === 'none' ? count : Math.min(count, config.max_items);
        get('menuSubmenuCount').textContent = (visible < count ? visible + ' of ' + count : String(count))
            + (count === 1 ? ' submenu' : ' submenus');
        get('menuSettings').hidden = !mega && !bootstrap;
        get('menuEmpty').hidden = count > 0 && config.dropdown_type !== 'none';
        get('menuEmpty').textContent = count === 0
            ? 'This parent has no submenus. It remains a regular link in the preview.'
            : 'This parent is shown as a regular link. Choose a dropdown type to display its submenus.';

        get('menuUploadGroup').hidden = config.toggle_icon_type !== 'upload_file';
        get('menuCustomIconGroup').hidden = config.toggle_icon_type !== 'custom_input';
        get('menuViewImage').hidden = !config.iconData;
        fileHint.textContent = config.iconName || 'PNG or JPEG · up to 3 MB';
        fileHint.classList.remove('menu-file-error');
        get('menuBootstrapWidth').hidden = !bootstrap;
        get('menuWidthMode').hidden = !mega;
        get('menuCustomWidth').hidden = !mega || config.width_mode !== 'custom';
        get('menuAlign').hidden = !bootstrap && !(mega && config.width_mode === 'custom');
        get('menuMegaLayout').hidden = !mega;
        get('menuFeatured').hidden = !mega || config.mega_layout !== 'featured';
        get('menuCustomIconHint').textContent = config.toggle_icon_custom && !customIcon(config.toggle_icon_custom)
            ? 'Use an icon tag such as <i class="fas fa-angle-down"></i>.'
            : 'Use a Font Awesome icon tag.';

        for (const select of units) {
            const key = select.dataset.menuUnit;
            const unit = config.units[key] || 'px';
            const { input, min, max } = pixelLimits.get(key);
            const factor = pixelsPerUnit(unit);
            select.value = unit;
            input.min = Number((min / factor).toFixed(2));
            input.max = Number((max / factor).toFixed(2));
            input.step = unit === 'px' ? '1' : '0.01';
            input.inputMode = unit === 'px' ? 'numeric' : 'decimal';
        }
        for (const input of controls) {
            const key = input.dataset.menuField;
            const value = pixelLimits.has(key) ? displayNumber(key, config) : config[key];
            if (input.type === 'checkbox') input.checked = value;
            else if (input.type === 'radio') input.checked = input.value === value;
            else if (input !== document.activeElement) input.value = value;
        }
        updateToggle();
    }

    function element(doc, tag, classes, text) {
        const node = doc.createElement(tag);
        if (classes) node.className = classes;
        if (text) node.textContent = text;
        return node;
    }

    function icon(doc, classes) {
        const node = element(doc, 'i', classes);
        node.setAttribute('aria-hidden', 'true');
        return node;
    }

    function submenuLink(doc, submenu, config, options) {
        const { simple, featured, category, slug } = options;
        const [title, description, itemIcon] = submenu;
        const classes = simple ? 'dropdown-item ph-fe-bootstrap-item'
            : featured ? 'ph-fe-featured-menu-item' : 'ph-fe-mega-item ph-fe-image-' + config.image_position;
        const link = element(doc, 'a', classes);
        link.href = '#sample-' + slug;
        link.dataset.menuSampleLink = '';
        if (simple || config.show_images) {
            const mediaClass = simple ? 'ph-fe-bootstrap-icon-slot'
                : featured ? 'ph-fe-featured-media' : 'ph-fe-mega-media';
            const media = element(doc, 'span', mediaClass);
            media.append(icon(doc, 'fas ' + itemIcon));
            link.append(media);
        }
        if (simple) {
            link.append(element(doc, 'span', '', title));
            return link;
        }
        const content = element(doc, 'span', featured ? 'ph-fe-featured-body' : 'ph-fe-mega-body');
        if (category) content.append(element(doc, 'span', 'ph-fe-category-label', category));
        content.append(element(doc, 'span', 'ph-fe-submenu-title ph-fe-text-' + config.title_position, title));
        if (config.show_description && description) {
            content.append(element(doc, 'span', 'ph-fe-submenu-desc ph-fe-text-' + config.description_position, description));
        }
        link.append(content);
        return link;
    }

    function dropdown(doc, key) {
        const config = draft[key];
        const { children, category } = menus[key];
        const simple = config.dropdown_type === 'bootstrap';
        const layout = simple ? 'ph-fe-bootstrap-dropdown'
            : 'ph-fe-mega-menu ph-fe-mega-' + config.mega_layout + ' ph-fe-mega-width-' + config.width_mode;
        const classes = 'dropdown-menu ph-fe-dropdown-menu ' + layout + ' ph-fe-dropdown-align-' + config.align
            + (config.show_arrow && config.arrow_size > 0 ? ' ph-fe-dropdown-has-arrow' : '');
        const menu = element(doc, simple ? 'ul' : 'div', classes);
        menu.id = 'menu-preview-' + key;
        menu.style.setProperty('--ph-fe-dropdown-arrow-size', config.arrow_size + 'px');
        if (simple) menu.style.setProperty('--ph-fe-bootstrap-width', config.bootstrap_width + 'px');
        else {
            menu.style.setProperty('--ph-fe-mega-custom-width', config.width + 'px');
            menu.style.setProperty('--ph-fe-mega-columns', String(config.columns));
            // The prototype shows the configured gap once for fixed-width placement.
            if (config.width_mode !== 'custom') menu.classList.add('menu-preview-viewport-mega');
        }
        const items = children.slice(0, config.max_items);
        const layoutNode = simple ? menu : element(doc, 'div', 'ph-fe-mega-grid');
        if (!simple && config.mega_layout === 'featured') {
            const featuredIndex = Math.min(items.length - 1, config.featured_index);
            menu.append(submenuLink(doc, items[featuredIndex], config, { featured: true, slug: key + '-featured' }));
        }
        items.forEach((item, index) => {
            const link = submenuLink(doc, item, config, {
                simple, slug: key + '-' + index,
                category: !simple && config.mega_layout === 'category_grid' ? category : '',
            });
            if (!simple) layoutNode.append(link);
            else {
                const li = element(doc, 'li', '');
                li.append(link);
                layoutNode.append(li);
            }
        });
        if (!simple) menu.append(layoutNode);
        return menu;
    }

    function drawHeader(doc) {
        const navbar = doc.querySelector('.ph-fe-navbar');
        if (!navbar) return;
        for (const key of Object.keys(menus)) {
            const config = draft[key];
            const item = [...navbar.children].find(entry => {
                const link = entry.querySelector(':scope > .ph-fe-link');
                return link?.dataset.menuPreviewParent === key || link?.textContent.trim() === menus[key].name;
            });
            if (!item) continue;
            const oldLink = item.querySelector(':scope > .ph-fe-link');
            const oldToggle = doc.defaultView.bootstrap?.Dropdown.getInstance(oldLink);
            const restoreFocus = doc.activeElement === oldLink;
            oldToggle?.dispose();

            const link = oldLink.cloneNode(true);
            oldLink.replaceWith(link);
            link.dataset.menuPreviewParent = key;
            link.dataset.menuDropdownType = hasDropdown(key) ? config.dropdown_type : 'none';
            link.href = '#parent-' + key;
            item.querySelector(':scope > .ph-fe-dropdown-menu')?.remove();
            link.querySelector('.ph-fe-toggle-icon')?.remove();
            link.classList.remove('show', 'dropdown-toggle', 'ph-fe-link-custom-caret');
            item.classList.remove('dropdown', 'ph-fe-mega-menu-item', 'ph-fe-mega-width-container', 'ph-fe-mega-width-full', 'ph-fe-mega-width-custom');
            for (const attr of ['role', 'data-bs-toggle', 'data-bs-display', 'aria-expanded', 'aria-controls']) link.removeAttribute(attr);
            item.style.removeProperty('--ph-fe-dropdown-margin');

            if (hasDropdown(key)) {
                item.classList.add('dropdown');
                item.style.setProperty('--ph-fe-dropdown-margin', config.margin_top + 'px');
                link.classList.add('dropdown-toggle');
                link.setAttribute('role', 'button');
                link.dataset.bsToggle = 'dropdown';
                link.setAttribute('aria-controls', 'menu-preview-' + key);
                link.setAttribute('aria-expanded', 'false');
                if (config.dropdown_type === 'mega') {
                    item.classList.add('ph-fe-mega-menu-item', 'ph-fe-mega-width-' + config.width_mode);
                    link.dataset.bsDisplay = 'static';
                }

                const custom = config.toggle_icon_type === 'custom_input' ? customIcon(config.toggle_icon_custom) : '';
                const uploaded = config.toggle_icon_type === 'upload_file' ? config.iconData : '';
                if (custom || uploaded) {
                    const slot = element(doc, 'span', 'ph-fe-toggle-icon');
                    slot.setAttribute('aria-hidden', 'true');
                    if (uploaded) {
                        const image = element(doc, 'img', '');
                        image.src = uploaded;
                        image.alt = '';
                        slot.append(image);
                    } else slot.append(icon(doc, custom));
                    link.classList.add('ph-fe-link-custom-caret');
                    link.append(slot);
                }
                item.append(dropdown(doc, key));
            }
            if (restoreFocus) link.focus({ preventScroll: true });
        }
        if (openParent && hasDropdown(openParent)) showDropdown(doc, openParent);
    }

    function showDropdown(doc, key) {
        const link = doc.querySelector('[data-menu-preview-parent="' + key + '"][data-bs-toggle="dropdown"]');
        const Bootstrap = doc.defaultView.bootstrap;
        if (!link || !Bootstrap) return;
        if (doc.defaultView.innerWidth < 992) {
            const collapse = doc.querySelector('.ph-fe-navbar-collapse');
            collapse.classList.add('show');
            doc.querySelector('.navbar-toggler')?.setAttribute('aria-expanded', 'true');
            doc.querySelector('.navbar-toggler')?.classList.remove('collapsed');
        }
        Bootstrap.Dropdown.getOrCreateInstance(link).show();
    }

    function closeDropdown() {
        const doc = frame.contentDocument;
        if (openParent && doc?.defaultView.bootstrap) {
            const link = doc.querySelector('[data-menu-preview-parent="' + openParent + '"]');
            if (link) doc.defaultView.bootstrap.Dropdown.getInstance(link)?.hide();
        }
        openParent = null;
        updateToggle();
    }

    function openDropdown(key, reveal = false) {
        if (openParent !== key) closeDropdown();
        if (!hasDropdown(key)) return;
        openParent = key;
        const doc = frame.contentDocument;
        if (reveal && doc?.querySelector('header.ph-fe-header')?.getBoundingClientRect().bottom < 1) {
            doc.defaultView.scrollTo({ top: 0, behavior: 'instant' });
        }
        if (doc) showDropdown(doc, key);
        updateToggle();
    }

    function connectFrame() {
        const doc = frame.contentDocument;
        if (!doc?.querySelector('.ph-fe-navbar') || doc === observedDocument) return;
        headerObserver?.disconnect();
        observedDocument = doc;
        const styles = element(doc, 'style', '', [
            '@media (min-width: 992px) {',
            '.menu-preview-viewport-mega.show { margin-top: 0 !important; }',
            '.ph-fe-bootstrap-dropdown { max-width: calc(100vw - 32px); }',
            '}',
            '@media (max-width: 991.98px) {',
            '.ph-fe-navbar-collapse .ph-fe-menu-item > .ph-fe-dropdown-menu.show {',
            'position: relative !important; inset: auto !important; transform: none !important;',
            'width: 100% !important; max-width: 100% !important;',
            '}',
            '}',
        ].join('\n'));
        doc.head.append(styles);

        doc.addEventListener('shown.bs.dropdown', event => {
            const key = event.target.dataset.menuPreviewParent;
            if (!key) return;
            openParent = key;
            updateToggle();
        });
        doc.addEventListener('hidden.bs.dropdown', event => {
            if (event.target.dataset.menuPreviewParent !== openParent) return;
            openParent = null;
            updateToggle();
        });
        doc.defaultView.addEventListener('resize', () => {
            if (openParent) showDropdown(doc, openParent);
            if (Object.values(current().units).some(unit => unit !== 'px')) syncPanel();
        }, { passive: true });
        doc.addEventListener('hide.bs.collapse', event => {
            if (event.target.matches('.ph-fe-navbar-collapse')) closeDropdown();
        });
        doc.addEventListener('click', event => {
            if (event.target.closest('[data-menu-sample-link], [data-menu-preview-parent]:not([data-bs-toggle])')) event.preventDefault();
        });
        doc.addEventListener('keydown', event => {
            const link = event.target.closest('[data-menu-preview-parent][data-bs-toggle]');
            if (link && event.key === ' ') {
                event.preventDefault();
                link.click();
            }
        });
        // Observe sibling header replacements done by existing header preview controls.
        headerObserver = new MutationObserver(records => {
            if (records.some(record => [...record.addedNodes].some(node => node.matches?.('header.ph-fe-header')))) drawHeader(doc);
        });
        headerObserver.observe(doc.body, { childList: true });
        drawHeader(doc);
    }

    function applyChange() {
        syncPanel();
        const doc = frame.contentDocument;
        if (doc) drawHeader(doc);
        root.dispatchEvent(new Event('header-navigation:change'));
    }

    parent.addEventListener('change', () => {
        fileInput.value = '';
        closeDropdown();
        syncPanel();
        openDropdown(parent.value, true);
    });

    panel.addEventListener('click', event => {
        const button = event.target.closest('.stepper-btn[data-stepper-delta]');
        if (!button) return;
        const input = button.closest('.number-stepper').querySelector('input[data-menu-field]');
        stepNumericInput(input, Number(button.dataset.stepperDelta));
    });

    panel.addEventListener('input', event => {
        const input = event.target;
        const key = input.dataset.menuField;
        if (!key || (input.type === 'number' && input.value === '')) return;
        const config = current();
        let value = input.type === 'checkbox' ? input.checked : input.value;
        if (input.type === 'number') {
            const limits = pixelLimits.get(key);
            const number = Number(input.value);
            value = limits
                ? Math.max(limits.min, Math.min(limits.max, Number((number * pixelsPerUnit(config.units[key] || 'px')).toFixed(2))))
                : Math.max(Number(input.min), Math.min(Number(input.max), Math.trunc(number)));
        }
        config[key] = value;
        if (key === 'dropdown_type') {
            closeDropdown();
            if (hasDropdown(parent.value)) openParent = parent.value;
        }
        applyChange();
    });
    panel.addEventListener('change', event => {
        const input = event.target;
        const config = current();
        if (input.matches('select[data-menu-unit]')) {
            const { menuUnit } = input.dataset;
            if (input.value === 'px') delete config.units[menuUnit];
            else config.units[menuUnit] = input.value;
            applyChange();
        } else if (input.matches('input[type=number][data-menu-field]')) {
            const key = input.dataset.menuField;
            input.value = pixelLimits.has(key) ? displayNumber(key, config) : config[key];
        }
    });

    fileInput.addEventListener('change', () => {
        const file = fileInput.files[0];
        if (!file) return;
        const request = ++fileRequest;
        const config = current();
        if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 3000 * 1024) {
            fileInput.value = '';
            fileHint.textContent = 'Choose a PNG or JPEG file up to 3 MB.';
            fileHint.classList.add('menu-file-error');
            return;
        }
        const reader = new FileReader();
        reader.addEventListener('load', () => {
            if (request !== fileRequest) return;
            config.iconData = reader.result;
            config.iconName = file.name;
            applyChange();
        });
        reader.readAsDataURL(file);
    });

    const dialog = element(document, 'dialog', '');
    dialog.id = 'menuImageDialog';
    dialog.setAttribute('aria-label', 'Dropdown icon');
    const image = element(document, 'img', '');
    image.alt = 'Selected dropdown icon';
    const closeIcon = element(document, 'button', 'btn btn-outline-secondary btn-sm', 'Close');
    closeIcon.type = 'button';
    closeIcon.addEventListener('click', () => dialog.close());
    dialog.append(image, closeIcon);
    document.body.append(dialog);
    get('menuViewImage').addEventListener('click', () => {
        image.src = current().iconData;
        dialog.showModal();
    });

    previewToggle.addEventListener('click', () => {
        if (openParent === parent.value) closeDropdown();
        else openDropdown(parent.value, true);
    });
    panel.addEventListener('keydown', event => {
        if (event.key === 'Escape' && openParent) closeDropdown();
    });
    tab.addEventListener('click', () => {
        if (!initialSelection) return;
        initialSelection = false;
        openDropdown(parent.value);
    });

    window.menuDropdownDraft = {
        isDirty: () => JSON.stringify(draft) !== JSON.stringify(saved),
        save() { saved = structuredClone(draft); },
        restore() {
            fileRequest++;
            draft = structuredClone(saved);
            fileInput.value = '';
            closeDropdown();
            syncPanel();
            if (frame.contentDocument) drawHeader(frame.contentDocument);
        },
    };

    frame.addEventListener('load', connectFrame);
    connectFrame();
    syncPanel();
    // Open the proposed Menu tab when the standalone prototype loads.
    tab.click();
})();
