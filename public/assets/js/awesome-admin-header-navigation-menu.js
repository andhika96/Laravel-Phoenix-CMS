(() => {
    const root = document.getElementById('headerNavigationEditor');
    const panel = root?.querySelector('#headerNavigationMenuPanel');
    if (!panel || !editorOptions.previewDataUrl) return;

    const inspector = panel.closest('.inspector-content');
    const get = id => panel.querySelector('#' + id);
    const parent = get('menuParent');
    const tab = root.querySelector('#headerNavigationMenuTab');
    const previewToggle = get('menuPreviewToggle');
    const fileInput = get('menuToggleIconFile');
    const fileHint = get('menuUploadHint');
    const customIconInput = panel.querySelector('[data-menu-field="toggle_icon_custom"]');
    const frame = root.querySelector('#headerPreviewPage');
    const controls = [...panel.querySelectorAll('[data-menu-field]')];
    const units = [...panel.querySelectorAll('[data-menu-unit]')];
    const pointerModes = [...panel.querySelectorAll('[data-menu-pointer-mode]')].map(select => {
        const key = select.dataset.menuPointerMode;
        const picker = panel.querySelector(`[data-menu-pointer-picker="${key}"]`);
        return { key, select, picker, input: picker.querySelector('input') };
    });
    const lengthFields = new Map(units.map(select => {
        const input = select.closest('.unit-control').querySelector('input[type=number]');
        return [select.dataset.menuUnit, { input, min: Number(input.min), max: Number(input.max), step: Number(input.step) }];
    }));
    const spacingSection = get('menuBootstrapSpacing');
    const verticalSpacingPair = ['top', 'bottom'];
    const horizontalSpacingPair = ['right', 'left'];
    const spacingLinkGroups = {
        all: [['top', 'right', 'bottom', 'left']],
        vertical: [verticalSpacingPair],
        horizontal: [horizontalSpacingPair],
        pairs: [verticalSpacingPair, horizontalSpacingPair],
        none: [],
    };
    const spacingGroups = [...spacingSection.querySelectorAll('[data-menu-spacing]')].map(group => ({
        group,
        key: group.dataset.menuSpacing,
        unit: group.querySelector('[data-menu-spacing-unit]'),
        reset: group.querySelector('[data-menu-spacing-reset]'),
        link: group.querySelector('[data-menu-spacing-link]'),
        linkMenu: group.querySelector('[data-menu-spacing-link-menu]'),
        linkStatus: group.querySelector('[data-menu-spacing-link-status]'),
        linkOptions: [...group.querySelectorAll('[data-menu-spacing-link-option]')],
        linkIcons: [...group.querySelectorAll('[data-menu-spacing-link-icon]')],
        sides: [...group.querySelectorAll('[data-menu-spacing-side]')].map(input => ({
            input, side: input.dataset.menuSpacingSide, max: Number(input.max), label: input.closest('label'),
        })),
    }));
    const dropdownFields = new Set([
        'show_arrow', 'margin_top', 'arrow_size', 'width', 'width_mode', 'align', 'toggle_icon_type', 'toggle_icon_custom',
        'arrow_color', 'arrow_border_color', 'arrow_border_width',
    ]);
    const menuItemSelector = '[data-frontend-menu-parent]';
    const toggleSelector = '[data-bs-toggle="dropdown"]';
    const focusable = 'a, button, input, [tabindex]';
    const query = new URLSearchParams(location.search);
    const records = new Map();
    let loading = false;
    let loaded = false;
    let openParent = null;
    let openSpacingLink = null;
    let observedDocument;
    let revision = 0;

    const selected = () => records.get(parent.value);
    const hasDropdown = record => record?.item.submenu_count > 0 && record.draft.dropdown_type !== 'none';
    const uploadSelected = record => record.draft.config_json.dropdown.toggle_icon_type === 'upload_file';
    const iconSource = record => record.iconPreview || record.item.toggle_icon_url || '';
    const dirty = record => JSON.stringify(record.draft) !== record.saved || Boolean(uploadSelected(record) && record.file);
    const hasPendingIcon = () => [...records.values()].some(record => uploadSelected(record) && record.pending);
    const changed = () => {
        revision++;
        root.dispatchEvent(new Event('header-navigation:change'));
    };

    function field(draft, key) {
        if (key === 'dropdown_type' || key === 'mega_layout') return [draft, key];
        if (key === 'bootstrap_width') return [draft.config_json.bootstrap, 'width'];
        if (key === 'bootstrap_model') return [draft.config_json.bootstrap, 'model'];
        return [dropdownFields.has(key) ? draft.config_json.dropdown : draft.config_json.mega, key];
    }

    function pixelsPerUnit(unit) {
        if (unit === 'px') return 1;
        if (unit === 'pt') return 4 / 3;
        const doc = frame.contentDocument;
        const reference = unit === 'em' ? doc?.querySelector('.ph-fe-navbar .ph-fe-link') : doc?.documentElement;
        return reference ? parseFloat(doc.defaultView.getComputedStyle(reference).fontSize) || 16 : 16;
    }

    function displayNumber(draft, key, value) {
        return Number((value / pixelsPerUnit(draft.config_json.units[key] || 'px')).toFixed(2));
    }

    function iconClasses(markup) {
        return String(markup || '').match(/<i\b[^>]*\sclass\s*=\s*(["'])([a-z0-9_\s-]+)\1/i)?.[2].trim() || '';
    }

    function fontAwesomeIcon(classes) {
        const icon = document.createElement('i');
        icon.className = classes;
        icon.setAttribute('aria-hidden', 'true');
        return icon;
    }

    function syncIconButton(markup) {
        const classes = iconClasses(markup);
        const preview = get('menuDropdownIconPreview');
        if (preview.dataset.iconClass === classes) return;
        preview.dataset.iconClass = classes;
        preview.replaceChildren(fontAwesomeIcon(classes || 'fas fa-icons'));
        const name = classes.split(/\s+/).find(token => token.startsWith('fa-'))?.slice(3);
        get('menuDropdownIconName').textContent = name
            ? name.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
            : 'Choose an icon';
    }

    const spacingLinkMode = (record, key) => record.draft.config_json.bootstrap.spacing_link_modes[key];
    const linkedSpacingGroup = (mode, side) => spacingLinkGroups[mode].find(group => group.includes(side));

    function syncSpacingLink(record, { group, key, link, linkStatus, linkOptions, linkIcons, sides }) {
        const mode = spacingLinkMode(record, key);
        if (group.dataset.menuSpacingLinkMode === mode) return;

        group.dataset.menuSpacingLinkMode = mode;
        const selectedOption = linkOptions.find(option => option.dataset.menuSpacingLinkOption === mode);
        link.setAttribute('aria-label', link.dataset.menuSpacingLinkLabel + ', ' + selectedOption.getAttribute('aria-label'));
        linkStatus.textContent = selectedOption.dataset.menuSpacingLinkMessage;
        for (const option of linkOptions) option.setAttribute('aria-checked', String(option === selectedOption));
        for (const icon of linkIcons) icon.hidden = icon.dataset.menuSpacingLinkIcon !== mode;
        for (const { label, side } of sides) {
            const pair = linkedSpacingGroup(mode, side);
            label.dataset.menuSpacingLinked = String(Boolean(pair));
            label.dataset.menuSpacingLinkPair = mode === 'pairs' && pair === horizontalSpacingPair ? 'horizontal' : '';
        }
    }

    function closeSpacingLinkMenu(returnFocus = false) {
        if (!openSpacingLink) return;
        const { link, linkMenu } = openSpacingLink;
        openSpacingLink = null;
        linkMenu.hidePopover?.();
        linkMenu.hidden = true;
        link.setAttribute('aria-expanded', 'false');
        if (returnFocus) link.focus({ preventScroll: true });
    }

    function positionSpacingLinkMenu() {
        if (!openSpacingLink) return;
        const { group, link, linkMenu } = openSpacingLink;
        const pane = inspector.getBoundingClientRect();
        const anchor = link.getBoundingClientRect();
        const viewportTop = Math.max(0, pane.top);
        const viewportBottom = Math.min(document.documentElement.clientHeight, pane.bottom);
        if (anchor.bottom <= viewportTop || anchor.top >= viewportBottom) {
            closeSpacingLinkMenu();
            return;
        }

        const box = group.getBoundingClientRect();
        const gap = 8;
        const above = Math.max(0, anchor.top - viewportTop - gap);
        const below = Math.max(0, viewportBottom - anchor.bottom - gap);
        linkMenu.style.maxWidth = `${box.width}px`;
        const menuHeight = linkMenu.scrollHeight + linkMenu.offsetHeight - linkMenu.clientHeight;
        const opensAbove = above >= menuHeight || above >= below;

        linkMenu.style.maxHeight = `${opensAbove ? above : below}px`;
        linkMenu.style.left = `${Math.max(box.left, anchor.right - linkMenu.offsetWidth)}px`;
        const top = opensAbove ? anchor.top - gap - linkMenu.getBoundingClientRect().height : anchor.bottom + gap;
        linkMenu.style.top = `${top}px`;
    }

    function showSpacingLinkMenu(spacing) {
        closeSpacingLinkMenu();
        openSpacingLink = spacing;
        spacing.linkMenu.hidden = false;
        spacing.linkMenu.showPopover?.();
        spacing.link.setAttribute('aria-expanded', 'true');
        positionSpacingLinkMenu();
        if (openSpacingLink === spacing) spacing.linkMenu.querySelector('[aria-checked="true"]').focus();
    }

    const isSpacingLinkControl = ({ link, linkMenu }, target) => link.contains(target) || linkMenu.contains(target);

    function syncSpacing(record) {
        const bootstrap = record.draft.config_json.bootstrap;
        for (const spacing of spacingGroups) {
            const { key, unit, reset, sides } = spacing;
            const box = bootstrap.spacing?.[key] || {};
            syncSpacingLink(record, spacing);
            unit.value = box.unit || 'px';
            reset.disabled = !bootstrap.spacing?.[key];
            const factor = pixelsPerUnit(unit.value);
            for (const { input, side, max } of sides) {
                input.max = Number((max / factor).toFixed(2));
                input.step = unit.value === 'px' ? '1' : '0.01';
                if (input !== document.activeElement) {
                    input.value = box[side] == null ? '' : Number((box[side] / factor).toFixed(2));
                }
            }
        }
    }

    function updateSpacing(record, key, box) {
        const bootstrap = record.draft.config_json.bootstrap;
        const current = bootstrap.spacing?.[key] || {};
        if (JSON.stringify(current) === JSON.stringify(box)) return;
        const spacing = bootstrap.spacing;
        if (Object.keys(box).length) spacing[key] = box;
        else delete spacing[key];
        syncSpacing(record);
        if (hasDropdown(record) && openParent !== parent.value) showDropdown(parent.value, true);
        changed();
    }

    function updateToggle() {
        const canOpen = hasDropdown(selected());
        const isOpen = canOpen && openParent === parent.value;
        previewToggle.disabled = !canOpen;
        previewToggle.setAttribute('aria-pressed', String(isOpen));
        previewToggle.querySelector('span').textContent = isOpen ? 'Close preview' : 'Open in preview';
    }

    function syncPanel() {
        const record = selected();
        get('menuDropdownType').disabled = !record;
        get('menuDropdownType').hidden = !record;
        if (!record) {
            get('menuSettings').hidden = true;
            get('menuSubmenuCount').textContent = '';
            get('menuEmpty').hidden = true;
            updateToggle();
            return;
        }

        const draft = record.draft;
        const { dropdown, mega: megaSettings } = draft.config_json;
        const mega = draft.dropdown_type === 'mega';
        const bootstrap = draft.dropdown_type === 'bootstrap';
        const count = Number(record.item.submenu_count);
        const visible = mega || bootstrap ? Math.min(count, megaSettings.max_items) : count;
        get('menuSubmenuCount').textContent = (visible < count ? visible + ' of ' + count : String(count))
            + (count === 1 ? ' submenu' : ' submenus');
        get('menuSettings').hidden = !mega && !bootstrap;
        get('menuEmpty').hidden = count > 0 && draft.dropdown_type !== 'none';
        get('menuEmpty').textContent = count === 0
            ? 'This parent has no submenus. It remains a regular link in the preview.'
            : 'This parent is shown as a regular link. Choose a dropdown type to display its submenus.';
        get('menuUploadGroup').hidden = !uploadSelected(record);
        get('menuCustomIconGroup').hidden = dropdown.toggle_icon_type !== 'custom_input';
        get('menuViewImage').hidden = !iconSource(record);
        fileHint.textContent = record.fileError || (record.pending ? 'Preparing icon preview…' : record.file?.name) || 'PNG or JPEG · up to 3 MB';
        fileHint.classList.toggle('menu-file-error', Boolean(record.fileError));
        get('menuBootstrapModel').hidden = !bootstrap || count === 0;
        spacingSection.hidden = !bootstrap || count === 0;
        spacingSection.querySelector('[data-menu-spacing="divider_margin"]').hidden =
            draft.config_json.bootstrap.model !== 'divided' || visible < 2;
        if (bootstrap) syncSpacing(record);
        get('menuBootstrapWidth').hidden = !bootstrap;
        get('menuWidthMode').hidden = !mega;
        get('menuCustomWidth').hidden = !mega || dropdown.width_mode !== 'custom';
        get('menuAlign').hidden = !bootstrap && !(mega && dropdown.width_mode === 'custom');
        get('menuMegaLayout').hidden = !mega;
        get('menuFeatured').hidden = !mega || draft.mega_layout !== 'featured';
        get('menuPointerAppearance').hidden = !dropdown.show_arrow;
        for (const { key, select, picker } of pointerModes) {
            select.value = dropdown[key] ? 'custom' : 'match';
            picker.hidden = select.value === 'match';
        }
        syncIconButton(dropdown.toggle_icon_custom);

        for (const select of units) {
            const key = select.dataset.menuUnit;
            const unit = draft.config_json.units[key] || 'px';
            const { input, min, max, step } = lengthFields.get(key);
            const factor = pixelsPerUnit(unit);
            select.value = unit;
            input.min = Number((min / factor).toFixed(2));
            input.max = Number((max / factor).toFixed(2));
            input.step = unit === 'px' ? step : '0.01';
            input.inputMode = unit === 'px' && step === 1 ? 'numeric' : 'decimal';
        }
        for (const input of controls) {
            const key = input.dataset.menuField;
            const [target, property] = field(draft, key);
            const value = target[property];
            if (input.type === 'checkbox') input.checked = value;
            else if (input.type === 'radio') input.checked = input.value === value;
            else if (input.hasAttribute('data-coloris')) {
                if (input !== document.activeElement) input.value = value ?? input.defaultValue;
                updateColorisThumbnail(input);
            }
            else if (input !== document.activeElement) input.value = lengthFields.has(key) ? displayNumber(draft, key, value) : value;
        }
        updateToggle();
    }

    function setCatalog(items, selectedCode) {
        closeSpacingLinkMenu();
        records.clear();
        for (const item of items) {
            const draft = structuredClone(item.dropdown_config);
            const config = draft.config_json;
            config.units = { ...config.units };
            config.bootstrap.spacing = { ...config.bootstrap.spacing };
            const modes = config.bootstrap.spacing_link_modes;
            config.bootstrap.spacing_link_modes = Object.fromEntries(spacingGroups.map(({ key }) => [key, modes?.[key] ?? 'all']));
            for (const key of ['toggle_icon_path', 'toggle_icon_url', 'toggle_icon_html']) delete config.dropdown[key];
            records.set(item.parent_code, {
                item, draft, saved: JSON.stringify(draft), iconRequest: 0,
            });
        }
        parent.replaceChildren(...items.map(item => new Option(item.parent_name, item.parent_code)));
        const defaultItem = items.find(item => hasDropdown(records.get(item.parent_code)))
            || items.find(item => item.submenu_count > 0)
            || items[0];
        parent.value = records.has(selectedCode) ? selectedCode : defaultItem?.parent_code || '';
        parent.disabled = records.size === 0;
        fileInput.value = '';
        syncPanel();
    }

    async function loadCatalog() {
        if (loaded || loading) return;
        loading = true;
        const status = get('menuCatalogStatus');
        const retry = get('menuCatalogRetry');
        status.textContent = 'Loading frontend menus…';
        status.hidden = false;
        retry.hidden = true;
        try {
            const response = await fetch(editorOptions.previewDataUrl, { headers: { Accept: 'application/json' }, cache: 'no-store' });
            const result = await response.json();
            if (!response.ok || !result.success || !Array.isArray(result.data)) throw new Error('Menu catalog unavailable');
            setCatalog(result.data, query.get('tab') === 'menu' ? query.get('parent') : null);
            loaded = true;
            status.hidden = records.size > 0;
            status.textContent = records.size ? '' : 'There are no frontend parent menus to configure.';
            if (tab.getAttribute('aria-selected') === 'true' && hasDropdown(selected())) showDropdown(parent.value, true);
        } catch {
            status.textContent = 'Unable to load frontend menus.';
            retry.hidden = false;
        } finally {
            loading = false;
        }
    }

    function itemIn(doc, code) {
        return code && doc?.querySelector(menuItemSelector + '[data-frontend-menu-parent="' + CSS.escape(code) + '"]');
    }

    function closeDropdown() {
        const doc = frame.contentDocument;
        const toggle = itemIn(doc, openParent)?.querySelector(toggleSelector);
        if (toggle) doc.defaultView.bootstrap?.Dropdown.getInstance(toggle)?.hide();
        openParent = null;
        updateToggle();
    }

    function updatePreviewDropdown(toggle, update, restoreFocus) {
        const active = document.activeElement;
        if (active === frame || !root.contains(active)) {
            update();
            restoreFocus?.();
            return;
        }

        // Bootstrap focuses the toggle when showing or hiding a dropdown.
        const wasInert = toggle.inert;
        toggle.inert = true;
        try {
            update();
        } finally {
            toggle.inert = wasInert;
        }
    }

    function showDropdown(code, reveal = false, restoreFocus) {
        const doc = frame.contentDocument;
        const target = itemIn(doc, code)?.querySelector(toggleSelector);
        if (!hasDropdown(records.get(code)) && (loaded || !target)) {
            restoreFocus?.();
            return;
        }
        openParent = code;
        const win = doc?.defaultView;
        const bootstrap = win?.bootstrap;
        if (target && bootstrap) {
            const show = () => updatePreviewDropdown(target, () => {
                bootstrap.Dropdown.getOrCreateInstance(target).show();
            }, restoreFocus);
            const header = target.closest('.ph-fe-header');
            const rect = header.getBoundingClientRect();
            if (reveal && (rect.bottom <= 0 || rect.top >= win.innerHeight)) win.scrollTo({ top: 0, behavior: 'instant' });
            const collapse = header.querySelector('.navbar-collapse');
            if (collapse && (collapse.classList.contains('collapsing') || win.getComputedStyle(collapse).display === 'none')) {
                collapse.addEventListener('shown.bs.collapse', () => {
                    if (openParent === code && target.isConnected) show();
                }, { once: true });
                bootstrap.Collapse.getOrCreateInstance(collapse, { toggle: false }).show();
            } else {
                show();
            }
        } else {
            restoreFocus?.();
        }
        updateToggle();
    }

    function capturePreview(header) {
        const active = frame === document.activeElement ? header.ownerDocument.activeElement : null;
        const item = active?.closest(menuItemSelector);
        const view = {
            expanded: header.querySelector('.navbar-collapse')?.classList.contains('show'),
            code: item?.dataset.frontendMenuParent,
            focusIndex: item ? [...item.querySelectorAll(focusable)].indexOf(active) : -1,
            focusTarget: active?.closest('.navbar-toggler') ? '.navbar-toggler' : active?.closest('.ph-fe-brand') ? '.ph-fe-brand' : null,
        };
        const open = openParent;
        const Dropdown = header.ownerDocument.defaultView.bootstrap?.Dropdown;
        header.querySelectorAll(toggleSelector).forEach(toggle => {
            const instance = Dropdown?.getInstance(toggle);
            if (!instance) return;
            updatePreviewDropdown(toggle, () => instance.hide());
            instance.dispose();
        });
        openParent = open;
        return view;
    }

    function refreshPreview(doc, view) {
        if (doc !== observedDocument) {
            observedDocument = doc;
            doc.addEventListener('shown.bs.dropdown', event => {
                const item = event.target.closest(menuItemSelector);
                if (item) openParent = item.dataset.frontendMenuParent;
                updateToggle();
            });
            doc.addEventListener('hide.bs.dropdown', event => {
                if (event.target.closest(menuItemSelector)?.dataset.frontendMenuParent === openParent) {
                    openParent = null;
                    updateToggle();
                }
            });
            doc.addEventListener('hide.bs.collapse', event => {
                if (event.target.id === 'frontendHeaderMenu') closeDropdown();
            });
            doc.defaultView.addEventListener('resize', () => {
                if (openParent) showDropdown(openParent);
                if (selected()) syncPanel();
            });
        }

        const collapse = doc.querySelector('#frontendHeaderMenu');
        const bootstrap = doc.defaultView.bootstrap;
        if (view?.expanded && collapse && bootstrap) bootstrap.Collapse.getOrCreateInstance(collapse, { toggle: false }).show();
        const restoreFocus = () => {
            if (document.activeElement !== frame && document.activeElement !== document.body) return;
            if (view?.focusTarget) doc.querySelector('header.ph-fe-header ' + view.focusTarget)?.focus({ preventScroll: true });
            if (view?.code) {
                const item = itemIn(doc, view.code);
                (item?.querySelectorAll(focusable)[view.focusIndex] || item?.querySelector(focusable))?.focus({ preventScroll: true });
            }
        };
        if (openParent) showDropdown(openParent, false, restoreFocus);
        else restoreFocus();
        if (selected()) syncPanel();
    }

    function changes(includePreview) {
        return [...records.values()].filter(dirty).map(record => {
            const change = { parent_code: record.item.parent_code, ...record.draft, version: record.item.dropdown_version };
            if (includePreview && uploadSelected(record) && record.iconPreview) change.icon_preview = record.iconPreview;
            return change;
        });
    }

    function saveForm(payload) {
        const dropdownChanges = changes(false);
        if (!dropdownChanges.length) return null;
        const form = new FormData();
        form.append('payload', JSON.stringify({ ...payload, dropdown_changes: dropdownChanges }));
        dropdownChanges.forEach(({ parent_code }, index) => {
            const record = records.get(parent_code);
            if (uploadSelected(record) && record.file) form.append('dropdown_icons[' + index + ']', record.file);
        });
        return form;
    }

    async function readIcon(file) {
        if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 3000 * 1024 || !file.size) throw new Error('Invalid image');
        const signature = [...new Uint8Array(await file.slice(0, 8).arrayBuffer())];
        const bytes = file.type === 'image/png' ? [137, 80, 78, 71, 13, 10, 26, 10] : [255, 216, 255];
        if (!bytes.every((byte, index) => signature[index] === byte)) throw new Error('Invalid image');
        const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.addEventListener('load', () => resolve(reader.result));
            reader.addEventListener('error', reject);
            reader.readAsDataURL(file);
        });
        const image = new Image();
        image.src = dataUrl;
        await image.decode();
        return dataUrl;
    }

    fileInput.addEventListener('change', async () => {
        const record = selected();
        const file = fileInput.files[0];
        if (!file || !record) return;
        const request = ++record.iconRequest;
        record.pending = true;
        record.fileError = '';
        syncPanel();
        root.dispatchEvent(new Event('header-navigation:change'));
        try {
            const image = await readIcon(file);
            if (request !== record.iconRequest || records.get(record.item.parent_code) !== record) return;
            record.file = file;
            record.iconPreview = image;
        } catch {
            if (request !== record.iconRequest || records.get(record.item.parent_code) !== record) return;
            if (selected() === record) fileInput.value = '';
            record.fileError = 'Choose a valid PNG or JPEG file up to 3 MB.';
        } finally {
            if (request === record.iconRequest && records.get(record.item.parent_code) === record) {
                record.pending = false;
                syncPanel();
                changed();
            }
        }
    });

    panel.addEventListener('click', event => {
        const button = event.target.closest('.stepper-btn[data-stepper-delta]');
        if (button) stepNumericInput(button.closest('.number-stepper').querySelector('input'), Number(button.dataset.stepperDelta));
    });
    document.addEventListener('pointerdown', event => {
        if (openSpacingLink && !isSpacingLinkControl(openSpacingLink, event.target)) closeSpacingLinkMenu();
    });
    document.addEventListener('scroll', event => {
        if (openSpacingLink && event.target.contains(panel)) positionSpacingLinkMenu();
    }, true);
    window.addEventListener('resize', positionSpacingLinkMenu);
    for (const spacing of spacingGroups) {
        const { group, key, unit, reset, link, linkMenu, linkOptions, sides } = spacing;
        const readBox = record => ({ ...record.draft.config_json.bootstrap.spacing?.[key] });
        link.addEventListener('click', () => {
            if (!selected()) return;
            if (openSpacingLink === spacing) closeSpacingLinkMenu(true);
            else showSpacingLinkMenu(spacing);
        });
        linkMenu.addEventListener('click', event => {
            const option = event.target.closest('[data-menu-spacing-link-option]');
            const record = selected();
            if (!option || !record) return;
            const mode = option.dataset.menuSpacingLinkOption;
            if (mode !== spacingLinkMode(record, key)) {
                record.draft.config_json.bootstrap.spacing_link_modes[key] = mode;
                syncSpacingLink(record, spacing);
                root.dispatchEvent(new Event('header-navigation:change'));
            }
            closeSpacingLinkMenu(true);
        });
        group.addEventListener('focusout', event => {
            if (openSpacingLink === spacing && isSpacingLinkControl(spacing, event.target)
                && !isSpacingLinkControl(spacing, event.relatedTarget)) closeSpacingLinkMenu();
        });
        group.addEventListener('keydown', event => {
            if (!isSpacingLinkControl(spacing, event.target)) return;
            if (event.key === 'Escape' && openSpacingLink === spacing) {
                event.preventDefault();
                event.stopPropagation();
                closeSpacingLinkMenu(true);
                return;
            }
            if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault();
            if (openSpacingLink !== spacing) {
                showSpacingLinkMenu(spacing);
                return;
            }
            const index = linkOptions.indexOf(document.activeElement);
            let next = 0;
            if (event.key === 'End' || (event.key === 'ArrowUp' && index < 0)) next = linkOptions.length - 1;
            else if (event.key !== 'Home') {
                const step = event.key === 'ArrowUp' ? -1 : 1;
                next = (index + step + linkOptions.length) % linkOptions.length;
            }
            linkOptions[next].focus();
        });
        unit.addEventListener('change', () => {
            const record = selected();
            if (!record) return;
            const box = readBox(record);
            if (unit.value === 'px') delete box.unit;
            else box.unit = unit.value;
            updateSpacing(record, key, box);
        });
        reset.addEventListener('click', () => {
            const record = selected();
            if (!record) return;
            unit.focus();
            updateSpacing(record, key, {});
        });
        for (const { input, side, max } of sides) {
            input.addEventListener('input', () => {
                const record = selected();
                if (!record || input.validity.badInput) return;
                const box = readBox(record);
                const value = input.value === ''
                    ? null
                    : Math.min(max, Math.max(0, Number((input.valueAsNumber * pixelsPerUnit(unit.value)).toFixed(2))));
                const linked = linkedSpacingGroup(spacingLinkMode(record, key), side);
                for (const target of linked ?? [side]) {
                    if (value === null) delete box[target];
                    else box[target] = value;
                }
                updateSpacing(record, key, box);
            });
            input.addEventListener('change', () => {
                const record = selected();
                if (!record) return;
                const value = readBox(record)[side];
                input.value = value == null ? '' : Number((value / pixelsPerUnit(unit.value)).toFixed(2));
            });
        }
    }
    panel.addEventListener('input', event => {
        const input = event.target;
        const key = input.dataset.menuField;
        const record = selected();
        if (!key || !record || (input.type === 'number' && input.value === '')) return;
        const draft = record.draft;
        const [target, property] = field(draft, key);
        let value = input.type === 'checkbox' ? input.checked : input.value;
        if (input.hasAttribute('data-coloris')) {
            value = value.trim() || 'transparent';
            const accepted = /^(?:#[0-9a-f]{6}(?:[0-9a-f]{2})?|rgba?\([0-9\s.,%/+-]+\)|hsla?\([0-9\s.,%/+-]+\)|transparent)$/i;
            if (!accepted.test(value) || !CSS.supports('color', value)) return;
        }
        if (input.type === 'number') {
            const limits = lengthFields.get(key);
            const number = Number(input.value);
            value = limits
                ? Math.min(limits.max, Math.max(limits.min, Number((number * pixelsPerUnit(draft.config_json.units[key] || 'px')).toFixed(2))))
                : Math.min(Number(input.max), Math.max(Number(input.min), Math.trunc(number)));
        }
        if (target[property] === value) return;
        target[property] = value;
        if (key === 'dropdown_type') {
            closeDropdown();
            if (hasDropdown(record)) showDropdown(parent.value, true);
        } else if (key === 'bootstrap_model' && hasDropdown(record) && openParent !== parent.value) {
            showDropdown(parent.value, true);
        }
        syncPanel();
        changed();
    });
    panel.addEventListener('change', event => {
        const input = event.target;
        const draft = selected()?.draft;
        if (!draft) return;
        if (input.dataset.menuUnit) {
            const key = input.dataset.menuUnit;
            if (input.value === 'px') delete draft.config_json.units[key];
            else draft.config_json.units[key] = input.value;
            syncPanel();
            changed();
        } else if (input.hasAttribute('data-coloris') && input.dataset.menuField) {
            input.value = draft.config_json.dropdown[input.dataset.menuField] ?? input.defaultValue;
            updateColorisThumbnail(input);
        } else if (input.matches('input[type=number][data-menu-field]')) {
            const key = input.dataset.menuField;
            const [target, property] = field(draft, key);
            input.value = lengthFields.has(key) ? displayNumber(draft, key, target[property]) : target[property];
        }
    });
    for (const { key, select, input } of pointerModes) {
        select.addEventListener('change', () => {
            const draft = selected()?.draft;
            if (!draft) return;
            draft.config_json.dropdown[key] = select.value === 'custom' ? input.defaultValue : null;
            syncPanel();
            changed();
        });
    }
    parent.addEventListener('change', () => {
        closeSpacingLinkMenu();
        fileInput.value = '';
        closeDropdown();
        syncPanel();
        if (hasDropdown(selected())) showDropdown(parent.value, true);
    });
    previewToggle.addEventListener('click', () => {
        if (openParent === parent.value) closeDropdown();
        else showDropdown(parent.value, true);
    });
    panel.addEventListener('keydown', event => {
        if (event.key === 'Escape' && openParent) closeDropdown();
    });
    get('menuViewImage').addEventListener('click', () => {
        get('menuIconPreview').src = iconSource(selected());
        get('menuImageDialog').showModal();
    });
    setupIconLibrary();

    function setupIconLibrary() {
        const dialog = get('menuIconLibrary');
        const trigger = get('menuOpenIconLibrary');
        const groups = get('menuIconLibraryGroups');
        const search = get('menuIconLibrarySearch');
        const grid = get('menuIconLibraryGrid');
        const more = get('menuIconLibraryMore');
        const retry = get('menuIconLibraryRetry');
        const status = get('menuIconLibraryStatus');
        const insert = get('menuIconLibraryInsert');
        const selection = get('menuIconLibrarySelected');
        const batchSize = 72;
        let catalogPromise;
        let catalog;
        let record;
        let startingIcon;
        let selectedIcon;
        let group;
        let limit;
        let loadId = 0;

        function iconButton(icon, label) {
            const button = document.createElement('button');
            const name = document.createElement('span');
            button.type = 'button';
            name.textContent = label;
            button.append(fontAwesomeIcon(icon), name);
            return button;
        }

        function renderSelection() {
            insert.disabled = !selectedIcon;
            selection.textContent = selectedIcon
                ? selectedIcon.label + ' · ' + catalog.FONT_AWESOME_ICON_GROUPS.find(entry => entry.key === selectedIcon.style)?.label
                : 'Select an icon';
            for (const button of grid.children) {
                button.setAttribute('aria-pressed', String(button.dataset.iconId === selectedIcon?.id));
            }
        }

        function renderIcons() {
            if (!catalog) return;
            const { items, total } = catalog.filterIconLibrary(catalog.icons, { group, query: search.value, limit });
            if (group === 'all' && search.value === '' && startingIcon && !items.some(icon => icon.id === startingIcon.id)) {
                items.unshift(startingIcon);
            }
            grid.replaceChildren(...items.map(icon => {
                const button = iconButton(icon.className, icon.label);
                button.dataset.iconId = icon.id;
                button.title = icon.className;
                return button;
            }));
            status.hidden = total > 0;
            status.textContent = 'No icons match this filter.';
            more.hidden = total <= limit;
            renderSelection();
        }

        async function loadIcons() {
            const request = ++loadId;
            groups.replaceChildren();
            grid.replaceChildren();
            more.hidden = retry.hidden = true;
            status.hidden = false;
            status.textContent = 'Loading Font Awesome icons…';
            renderSelection();
            try {
                catalogPromise ??= import(dialog.dataset.catalogModule).then(async module => {
                    const icons = await module.loadFontAwesomeIconLibrary();
                    return { ...module, icons, byId: new Map(icons.map(icon => [icon.id, icon])) };
                }).catch(error => {
                    catalogPromise = undefined;
                    throw error;
                });
                catalog = await catalogPromise;
                if (!dialog.open || request !== loadId) return;
                const tokens = new Set(iconClasses(record.draft.config_json.dropdown.toggle_icon_custom).split(/\s+/));
                if (tokens.has('fa')) tokens.add('fas');
                startingIcon = catalog.icons.find(icon => icon.className.split(' ').every(token => tokens.has(token)));
                selectedIcon = startingIcon;
                groups.replaceChildren(...catalog.FONT_AWESOME_ICON_GROUPS.map(entry => {
                    const button = iconButton(entry.icon, entry.label);
                    button.dataset.iconGroup = entry.key;
                    button.setAttribute('aria-pressed', String(entry.key === group));
                    return button;
                }));
                renderIcons();
            } catch {
                if (!dialog.open || request !== loadId) return;
                status.textContent = 'The Font Awesome library could not be loaded.';
                retry.hidden = false;
            }
        }

        trigger.addEventListener('click', () => {
            record = selected();
            if (!record) return;
            startingIcon = selectedIcon = null;
            group = 'all';
            limit = batchSize;
            search.value = '';
            dialog.showModal();
            loadIcons();
        });
        retry.addEventListener('click', loadIcons);
        for (const id of ['menuIconLibraryDismiss', 'menuIconLibraryClose']) {
            get(id).addEventListener('click', () => dialog.close());
        }
        dialog.addEventListener('keydown', event => {
            if (event.key === 'Escape') event.stopPropagation();
        });
        search.addEventListener('input', () => {
            limit = batchSize;
            renderIcons();
        });
        groups.addEventListener('click', event => {
            const clicked = event.target.closest('[data-icon-group]');
            if (!clicked) return;
            group = clicked.dataset.iconGroup;
            for (const button of groups.children) button.setAttribute('aria-pressed', String(button === clicked));
            limit = batchSize;
            renderIcons();
        });
        grid.addEventListener('click', event => {
            const clicked = event.target.closest('[data-icon-id]');
            if (!clicked) return;
            selectedIcon = catalog.byId.get(clicked.dataset.iconId);
            renderSelection();
        });
        grid.addEventListener('dblclick', event => {
            if (event.target.closest('[data-icon-id]')) insert.click();
        });
        more.addEventListener('click', () => {
            const previousCount = grid.childElementCount;
            limit += batchSize;
            renderIcons();
            grid.children[previousCount]?.focus({ preventScroll: true });
        });
        insert.addEventListener('click', () => {
            if (!selectedIcon || selected() !== record) return;
            // Reopening and confirming a legacy icon preserves its existing classes and modifiers.
            if (selectedIcon !== startingIcon) {
                customIconInput.value = '<i class="' + selectedIcon.className + '"></i>';
                customIconInput.dispatchEvent(new Event('input', { bubbles: true }));
            }
            dialog.close();
        });
    }
    root.addEventListener('header-navigation:tab-selected', event => {
        if (event.detail === 'menu') loadCatalog();
        else closeSpacingLinkMenu();
    });
    get('menuCatalogRetry').addEventListener('click', loadCatalog);

    window.headerNavigationMenuEditor = {
        revision: () => revision,
        hasChanges: () => hasPendingIcon() || [...records.values()].some(dirty),
        hasPendingIcon,
        setSaving: saving => { panel.inert = saving; },
        saveForm,
        acceptSaved(items) {
            if (!Array.isArray(items)) throw new Error('Unable to refresh the saved dropdown settings.');
            setCatalog(items, parent.value);
            revision++;
        },
        previewChanges: () => changes(true),
        capturePreview,
        refreshPreview,
    };
})();
