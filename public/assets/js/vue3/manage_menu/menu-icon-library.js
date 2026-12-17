(() => {
    const get = id => document.getElementById(id);

    function iconClasses(markup) {
        return String(markup || '').match(/<i\b[^>]*\sclass\s*=\s*(["'])([a-z0-9_\s-]+)\1/i)?.[2].trim() || '';
    }

    function fontAwesomeIcon(classes) {
        const icon = document.createElement('i');
        icon.className = classes;
        icon.setAttribute('aria-hidden', 'true');
        return icon;
    }

    const dialog = get('menuIconLibrary');
    const home = dialog.parentNode;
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
    let onInsert;
    let initialMarkup;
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
        if (limit === batchSize) grid.parentElement.scrollTop = 0;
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
            const tokens = new Set(iconClasses(initialMarkup).split(/\s+/));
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

    function open(trigger, markup, commit) {
        if (dialog.open) return;
        // Keep focus inside the Bootstrap modal when choosing a dropdown icon.
        const modal = trigger.closest('.modal.show');
        if (modal) modal.append(dialog);
        initialMarkup = markup;
        onInsert = commit;
        startingIcon = selectedIcon = null;
        group = 'all';
        limit = batchSize;
        search.value = '';
        dialog.showModal();
        loadIcons();
    }

    dialog.addEventListener('close', () => {
        if (dialog.open) return;
        ++loadId;
        onInsert = initialMarkup = null;
        if (dialog.parentNode !== home) home.append(dialog);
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
        if (!selectedIcon || !onInsert) return;
        // Reopening and confirming a legacy icon preserves its existing classes and modifiers.
        if (selectedIcon !== startingIcon) {
            onInsert('<i class="' + selectedIcon.className + '"></i>');
        }
        dialog.close();
    });

    window.PhoenixMenuIcons = { open, iconClasses };

    // Preview user input as an isolated image, never as raw HTML inside the editor.
    window.MenuIconPreview = {
        props: { markup: String },
        computed: {
            classes() {
                return iconClasses(this.markup);
            },
            image() {
                let svg = String(this.markup || '').trim();
                if (!svg.startsWith('<svg')) return '';
                if (!/^<svg[^>]*\sxmlns=/.test(svg)) svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
                return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
            }
        },
        template: `
            <img v-if="image" :src="image" alt="" style="width:1em;height:1em;vertical-align:-.125em">
            <i v-else-if="classes" :key="classes" :class="classes" aria-hidden="true"></i>`
    };

    window.MenuIconPicker = {
        props: {
            modelValue: String,
            inputId: String,
            name: String,
            required: Boolean
        },
        emits: ['update:modelValue'],
        methods: {
            choose(event) {
                open(event.currentTarget, this.modelValue, value => this.$emit('update:modelValue', value));
            }
        },
        template: `
            <div class="input-group ph-menu-icon-group">
                <input type="text" class="form-control font-size-inherit" :id="inputId" :name="name"
                    :required="required" :value="modelValue || ''" maxlength="65535"
                    placeholder="Paste SVG or icon HTML" autocomplete="off" spellcheck="false"
                    @input="$emit('update:modelValue', $event.target.value)">
                <button type="button" class="btn btn-outline-secondary ph-menu-icon-picker font-size-inherit"
                    title="Font Awesome Icon Library" aria-label="Open Font Awesome Icon Library"
                    aria-haspopup="dialog" aria-controls="menuIconLibrary" @click="choose">
                    <i class="fab fa-font-awesome-flag fa-fw" aria-hidden="true"></i>
                </button>
            </div>`
    };
})();
