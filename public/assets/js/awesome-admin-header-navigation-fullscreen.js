(() => {
    const root = document.getElementById('headerNavigationEditor');
    if (!root?.classList.contains('header-navigation-fullscreen')) return;

    // Escape the theme's scroll/transform containers while inheriting its font and color tokens.
    document.body.append(root);
    document.body.classList.add('header-editor-open');
    const themeShell = [...document.body.children].filter(element => element !== root && !['SCRIPT', 'STYLE', 'LINK'].includes(element.tagName) && !element.id.startsWith('clr-'));
    themeShell.forEach(element => { element.inert = true; });

    const active = root.querySelector('#headerNavigationActive');
    const saveButton = root.querySelector('#saveHeaderNavigation');
    const dialog = root.querySelector('#headerEditorExitDialog');
    const menu = window.headerNavigationMenuEditor;
    let destination = root.querySelector('[data-header-editor-exit]').href;
    let leaving = false;

    function comparable(payload) {
        const config = structuredClone(payload.config_json);
        // Device selection and effective box values are preview metadata, not edits.
        for (const box of Object.values(config.sizing || {})) {
            if (box && typeof box === 'object' && box.responsive) {
                for (const key of ['mode', 'preview_device', 'top', 'right', 'bottom', 'left', 'unit', 'linked']) delete box[key];
                for (const device of ['desktop', 'tablet', 'mobile']) {
                    if (JSON.stringify(box.responsive[device]) === JSON.stringify(box.responsive.all)) box.responsive[device] = null;
                }
            }
        }
        // Removing then restoring one override can change object insertion order.
        return JSON.stringify({ is_active: payload.is_active, config_json: config }, (_, value) =>
            value && typeof value === 'object' && !Array.isArray(value)
                ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])) : value
        );
    }
    function snapshot() {
        return comparable(headerNavigationPayload());
    }
    let saved = snapshot();
    let savedPayload = { is_active: active.checked, config_json: editorOptions.config };
    const isDirty = () => snapshot() !== saved || menu?.hasChanges();
    let wasDirty = false;
    function refreshDirtyStatus() {
        const dirty = isDirty();
        const summary = root.querySelector('#headerChangeSummary');
        if (summary) {
            const config = JSON.parse(snapshot()).config_json;
            const previous = JSON.parse(saved).config_json;
            const sections = Object.keys({ ...previous, ...config }).filter(key => JSON.stringify(config[key]) !== JSON.stringify(previous[key]));
            if (menu?.hasChanges()) sections.push('dropdowns');
            if (active.checked !== savedPayload.is_active) sections.push('activation');
            summary.textContent = sections.length ? 'Pending · ' + sections.join(', ') : 'No pending changes';
        }
        if (dirty === wasDirty || saveButton.disabled) return;
        wasDirty = dirty;
        setSaveStatus(dirty ? 'changed' : 'success', dirty ? 'Unsaved changes' : 'All changes saved');
    }
    root.addEventListener('header-navigation:saved', event => {
        savedPayload = event.detail;
        saved = comparable(savedPayload);
        wasDirty = false;
        refreshDirtyStatus();
        queuePreview();
    });
    root.querySelectorAll('[data-header-editor-exit]').forEach(link => {
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (saveButton.disabled) return;
            destination = link.href;
            if (isDirty()) dialog.showModal();
            else { leaving = true; location.assign(destination); }
        });
    });
    root.querySelector('#headerEditorKeepEditing').addEventListener('click', () => dialog.close());
    root.querySelector('#headerEditorDiscard').addEventListener('click', () => { leaving = true; location.assign(destination); });
    window.addEventListener('beforeunload', event => {
        if (!leaving && isDirty()) { event.preventDefault(); event.returnValue = ''; }
    });

    const frame = root.querySelector('#previewFrame');
    const viewport = root.querySelector('#previewViewport');
    const previewPage = root.querySelector('#headerPreviewPage');
    const previewError = root.querySelector('#headerPreviewError');
    const device = root.querySelector('#deviceMode');
    const toolbar = root.querySelector('.preview-toolbar-actions');
    const scaleStatus = root.querySelector('#previewScaleStatus');

    const options = document.createElement('details');
    options.className = 'header-preview-options';
    options.innerHTML = `
        <summary aria-controls="headerPreviewOptions" aria-expanded="false">Preview options</summary>
        <div id="headerPreviewOptions" class="header-preview-options-panel">
            <small id="headerChangeSummary">No pending changes</small>
            <label class="header-preview-condition">Width (px)
                <input type="number" id="designViewport" class="form-control form-control-sm" min="320" max="3840" placeholder="Device default">
            </label>
            <label class="header-preview-condition">Zoom
                <select id="designZoom" class="form-select form-select-sm">
                    <option value="0">Fit</option><option value="0.5">50%</option><option value="0.75">75%</option><option value="1">100%</option>
                </select>
            </label>
            <label class="header-preview-condition">Backdrop
                <select id="designBackdrop" class="form-select form-select-sm">
                    <option value="">Original</option><option value="#fafafa">Light</option><option value="#1a2040">Dark</option>
                </select>
            </label>
            <label class="header-preview-condition">First section
                <select id="headerPreviewFirstSection" class="form-select form-select-sm">
                    <option value="hero">Hero banner</option>
                    <option value="page">Page content</option>
                </select>
            </label>
            <label class="header-preview-condition">Scroll position
                <select id="headerPreviewCondition" class="form-select form-select-sm" aria-label="Preview scroll position">
                    <option value="0">Page top</option>
                    <option value="50">After scroll</option>
                </select>
            </label>
            <label class="form-check">
                <input id="headerPreviewSimulation" type="checkbox" class="form-check-input">
                <span class="form-check-label">Simulate a scrolling top bar</span>
            </label>
        </div>`;
    const condition = options.querySelector('#headerPreviewCondition');
    const firstSection = options.querySelector('#headerPreviewFirstSection');
    const simulation = options.querySelector('#headerPreviewSimulation');
    const optionSummary = options.querySelector('summary');
    options.querySelector('#headerPreviewOptions').append(root.querySelector('#resetPreview'));
    options.addEventListener('toggle', () => optionSummary.setAttribute('aria-expanded', String(options.open)));
    toolbar.append(options);
    device.closest('.header-setting-group').hidden = true;
    root.querySelectorAll('[data-preview-device]').forEach(button => {
        button.setAttribute('aria-label', button.textContent.trim() + ' preview');
    });
    document.addEventListener('click', event => {
        if (!options.contains(event.target)) options.open = false;
    });
    options.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            options.open = false;
            optionSummary.focus();
        }
    });

    const defaultWidths = { desktop: 1440, tablet: 820, mobile: 430 };

    function updatePreviewScale() {
        const points = headerDesign.breakpoints || {};
        const widths = {
            desktop: Math.max(defaultWidths.desktop, points.desktop ?? 992),
            tablet: Math.max(points.mobile ?? 576, Math.min(defaultWidths.tablet, (points.desktop ?? 992) - 1)),
            mobile: Math.min(defaultWidths.mobile, (points.mobile ?? 576) - 1)
        };
        const manual = options.querySelector('#designViewport').valueAsNumber;
        const width = manual >= 320 && manual <= 3840 ? manual : widths[device.value] || widths.desktop;
        if (!frame.clientWidth || !frame.clientHeight) return;
        const zoom = Number(options.querySelector('#designZoom').value);
        const scale = zoom || Math.min(1, frame.clientWidth / width);
        frame.style.overflow = zoom ? 'auto' : '';
        viewport.style.width = `${width}px`;
        viewport.style.height = `${Math.ceil(frame.clientHeight / scale)}px`;
        viewport.style.left = `${Math.max(0, Math.floor((frame.clientWidth - width * scale) / 2))}px`;
        viewport.style.setProperty('--preview-scale', scale);
        viewport.style.transform = scale === 1 ? 'none' : '';
        scaleStatus.textContent = `${device.options[device.selectedIndex].text} · ${width}px · ${zoom ? 'Zoom' : 'Fit'} ${Math.round(scale * 100)}%`;
    }

    let previewDocument;
    let renderedMarkup;
    let appliedDraft;
    let requestedDraft;
    let renderTimer;
    let renderRequest;
    let previewPlacement;

    function updateOuterBackgroundReadout(doc) {
        const scrollRoot = doc.scrollingElement || doc.documentElement;
        const color = doc.defaultView.getComputedStyle(scrollRoot).getPropertyValue('--ph-fe-first-section-color').trim();
        const rgb = color.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
        const display = rgb
            ? '#' + rgb.slice(1).map(channel => Number(channel).toString(16).padStart(2, '0')).join('')
            : color;
        root.querySelector('#outerBackgroundMatchSwatch').style.backgroundColor = color;
        root.querySelector('#outerBackgroundMatchColor').textContent = display.toUpperCase();
    }

    function showPreviewError(message = '') {
        previewError.textContent = message;
        previewError.hidden = !message;
        previewPage.dataset.previewState = message ? 'error' : 'ready';
    }

    function updateSideSummary(header) {
        root.dispatchEvent(new CustomEvent('header-navigation:rendered', { detail: header }));
        const names = [...header.querySelectorAll('.ph-fe-side-label')].map(label => label.textContent.trim());
        root.querySelector('#sideMenuSummary').textContent = !active.checked ? 'Header is inactive.'
            : names.length ? names.join(' · ') : 'No active buttons. Add up to two in Manage Sidemenus.';
    }

    function insertDraft(doc, html) {
        const draft = new DOMParser().parseFromString(html, 'text/html');
        const draftHeader = draft.querySelector('header.ph-fe-header');
        let header = doc.querySelector('header.ph-fe-header');
        if (!draftHeader || !header) throw new Error('Header preview is unavailable');
        const replacing = renderedMarkup !== draftHeader.innerHTML;
        const menuView = replacing ? menu?.capturePreview(header) : null;

        const draftStyles = draft.querySelector('style[data-frontend-header-styles]');
        const styles = doc.querySelector('style[data-frontend-header-styles]');
        if (draftStyles && styles) {
            styles.textContent = draftStyles.textContent;
        } else if (draftStyles) {
            header.before(doc.importNode(draftStyles, true));
        } else {
            styles?.remove();
        }

        if (replacing) {
            const replacement = doc.importNode(draftHeader, true);
            header.replaceWith(replacement);
            header = replacement;
        } else {
            header.className = draftHeader.className;
            for (const name of ['data-header-navigation', 'data-custom-scroll-margin', 'data-nav-design']) {
                if (draftHeader.hasAttribute(name)) {
                    header.setAttribute(name, draftHeader.getAttribute(name));
                } else {
                    header.removeAttribute(name);
                }
            }
        }
        renderedMarkup = draftHeader.innerHTML;
        updateSideSummary(header);

        const draftSpacer = draft.querySelector('.ph-fe-header-spacer');
        const spacer = doc.querySelector('.ph-fe-header-spacer');
        if (!draftSpacer) {
            spacer?.remove();
        } else if (!spacer) {
            header.after(doc.importNode(draftSpacer, true));
        }
        doc.dispatchEvent(new doc.defaultView.Event('frontend-header-navigation:refresh'));
        menu?.refreshPreview(doc, menuView);
        updateOuterBackgroundReadout(doc);
    }

    async function renderPreview(payload, key, doc) {
        const request = new AbortController();
        renderRequest = request;
        previewPage.dataset.previewState = 'updating';
        try {
            const response = await fetch(editorOptions.previewUrl, {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': editorOptions.csrfToken
                },
                body: JSON.stringify(payload),
                signal: request.signal
            });
            if (!response.ok) {
                const data = await response.json().catch(() => null);
                throw new Error(typeof data?.message === 'string' ? data.message : '');
            }
            const html = await response.text();
            if (request.signal.aborted || doc !== previewDocument) return;

            insertDraft(doc, html);
            appliedDraft = key;
            showPreviewError();
        } catch (error) {
            if (request.signal.aborted) return;
            requestedDraft = null;
            showPreviewError(error.message || 'Unable to update the header preview. Change a setting to retry.');
        }
    }

    function queuePreview() {
        if (!previewDocument) return;
        const payload = headerNavigationPayload();
        const headerKey = comparable(payload);
        const key = headerKey + '\n' + (menu?.revision() ?? 0);
        if (key === requestedDraft) return;
        requestedDraft = key;
        clearTimeout(renderTimer);
        renderRequest?.abort();
        if (key === appliedDraft) {
            showPreviewError();
            return;
        }

        const doc = previewDocument;
        const draft = headerKey === saved ? { ...savedPayload } : payload;
        const dropdownChanges = menu?.previewChanges();
        if (dropdownChanges?.length) draft.dropdown_changes = dropdownChanges;
        renderTimer = setTimeout(() => renderPreview(draft, key, doc), 60);
    }

    if ('BroadcastChannel' in window) {
        const channel = new BroadcastChannel('frontend-sidemenus');
        channel.addEventListener('message', event => {
            if (event.data !== 'saved') return;
            requestedDraft = appliedDraft = null;
            queuePreview();
        });
    }

    function ensureScrollSpace() {
        const doc = previewDocument;
        const scroller = doc.scrollingElement;
        if (scroller.scrollHeight - scroller.clientHeight >= 160 || doc.getElementById('headerPreviewScrollSpace')) return;

        const space = doc.createElement('div');
        space.id = 'headerPreviewScrollSpace';
        space.setAttribute('aria-hidden', 'true');
        space.style.height = `${scroller.clientHeight + 160}px`;
        doc.body.append(space);
    }

    function syncPreviewTopBarOffset(doc) {
        const bar = doc.getElementById('headerPreviewTopBar');
        const rootStyle = doc.documentElement.style;
        if (bar) {
            rootStyle.setProperty('--header-preview-top-bar-offset', `${Math.max(0, bar.getBoundingClientRect().bottom)}px`);
        } else {
            rootStyle.removeProperty('--header-preview-top-bar-offset');
        }
    }

    function resetPreview() {
        if (!previewDocument) return;
        previewDocument.defaultView.scrollTo({ top: 0, behavior: 'instant' });
        condition.value = '0';
        if (!simulation.checked) previewDocument.getElementById('headerPreviewScrollSpace')?.remove();
        syncPreviewTopBarOffset(previewDocument);
    }

    condition.addEventListener('change', () => {
        if (!previewDocument) return;
        if (condition.value === '0') {
            resetPreview();
        } else {
            ensureScrollSpace();
            const scroller = previewDocument.scrollingElement;
            const midpoint = Math.round((scroller.scrollHeight - scroller.clientHeight) / 2);
            previewDocument.defaultView.scrollTo({ top: midpoint, behavior: 'instant' });
        }
    });
    root.querySelector('#resetPreview').addEventListener('click', () => {
        options.querySelector('#designViewport').value = '';
        options.querySelector('#designZoom').value = '0';
        options.querySelector('#designInspect').checked = false;
        const backdrop = options.querySelector('#designBackdrop');
        backdrop.value = '';
        backdrop.dispatchEvent(new Event('change'));
        root.dispatchEvent(new Event('header-navigation:reset-preview'));
        updatePreviewScale();
        resetPreview();
    });
    firstSection.addEventListener('change', () => {
        if (!previewDocument) return;
        const doc = previewDocument;
        doc.body.dataset.headerPreviewFirstSection = firstSection.value;
        doc.querySelector('.header-preview-hero').hidden = firstSection.value === 'page';
        resetPreview();
        doc.dispatchEvent(new doc.defaultView.Event('frontend-header-navigation:refresh'));
        updateOuterBackgroundReadout(doc);
    });
    simulation.addEventListener('change', () => {
        if (!previewDocument) return;
        const doc = previewDocument;
        if (simulation.checked) {
            const bar = doc.createElement('div');
            bar.id = 'headerPreviewTopBar';
            bar.textContent = 'Top bar';
            bar.style.cssText = 'display:flex;align-items:center;height:80px;padding-inline:24px;background:var(--bs-tertiary-bg);color:var(--bs-body-color)';
            doc.querySelector('header.ph-fe-header').before(bar);
            doc.documentElement.style.setProperty('--ph-fe-header-prior-content-height', `${bar.offsetHeight}px`);
            ensureScrollSpace();
        } else {
            doc.getElementById('headerPreviewTopBar')?.remove();
            doc.documentElement.style.removeProperty('--ph-fe-header-prior-content-height');
        }
        resetPreview();
        doc.dispatchEvent(new doc.defaultView.Event('frontend-header-navigation:refresh'));
    });

    previewPage.addEventListener('load', () => {
        renderRequest?.abort();
        clearTimeout(renderTimer);
        previewDocument = previewPage.contentDocument;
        const header = previewDocument?.querySelector('header.ph-fe-header');
        if (!header) {
            previewDocument = null;
            showPreviewError('Unable to load the header preview.');
            return;
        }

        const doc = previewDocument;
        renderedMarkup = header.innerHTML;
        updateSideSummary(header);
        appliedDraft = null;
        requestedDraft = null;
        simulation.checked = false;
        firstSection.value = 'hero';
        condition.value = '0';
        updateOuterBackgroundReadout(doc);
        menu?.refreshPreview(doc);
        doc.documentElement.style.overflowAnchor = 'none';
        doc.defaultView.addEventListener('scroll', () => {
            // Update the offset before the shared scroll handler positions open dropdowns.
            if (simulation.checked) syncPreviewTopBarOffset(doc);
            condition.value = doc.defaultView.scrollY > 32 ? '50' : '0';
        }, { capture: true, passive: true });
        doc.addEventListener('click', event => {
            const link = event.target.closest?.('a[href]');
            if (link && !link.hasAttribute('data-bs-toggle') && !link.getAttribute('href').startsWith('#')) event.preventDefault();
        });
        queuePreview();
    });

    function updateEditorPreview() {
        const placement = headerNavigationPayload().config_json.behavior.placement;
        if (previewPlacement && placement !== previewPlacement) resetPreview();
        previewPlacement = placement;
        refreshDirtyStatus();
        updatePreviewScale();
        queuePreview();
    }

    root.addEventListener('header-navigation:change', updateEditorPreview);
    active.addEventListener('change', updateEditorPreview);
    for (const input of options.querySelectorAll('#designViewport, #designZoom')) {
        input.addEventListener('change', () => {
            const width = input.valueAsNumber;
            if (width >= 320 && width <= 3840) {
                const points = headerDesign.breakpoints || {};
                switchResponsiveBoxMode(null, width >= (points.desktop || 992) ? 'desktop' : width >= (points.mobile || 576) ? 'tablet' : 'mobile');
                updateAll();
            }
            updatePreviewScale();
        });
    }
    root.querySelectorAll('[data-preview-device]').forEach(button => {
        button.addEventListener('click', () => {
            options.querySelector('#designViewport').value = '';
            updatePreviewScale();
        });
    });
    new ResizeObserver(updatePreviewScale).observe(frame);
    updatePreviewScale();
    previewPage.src = previewPage.dataset.src;

    function addPanelToolbar(panel) {
        const tab = panel.dataset.inspectorPanel;
        const label = root.querySelector(`[data-inspector-tab="${tab}"]`).textContent.trim();
        const bar = document.createElement('div');
        bar.className = 'inspector-toolbar';
        const title = document.createElement('h2');
        title.className = 'header-inspector-heading';
        title.textContent = label + ' settings';
        const reset = document.createElement('button');
        reset.type = 'button';
        reset.dataset.resetPanel = tab;
        reset.setAttribute('aria-label', `Reset ${label} to saved settings`);
        reset.innerHTML = '<i class="far fa-undo" aria-hidden="true"></i> Reset';
        reset.addEventListener('click', () => {
            if (saveButton.disabled) return;
            closeResponsiveBoxMenu();
            if (tab === 'advanced') active.checked = savedPayload.is_active;
            applyStoredConfig(savedPayload.config_json, tab);
            window.headerDesignInspector?.reset(tab, savedPayload.config_json.design || {});
            updateAll();
            panel.closest('.inspector-content').scrollTop = 0;
        });
        bar.append(title, reset);
        panel.prepend(bar);
    }

    function primaryGroup(control) {
        const target = root.querySelector('#' + control) || root.querySelector('[data-control="' + control + '"]');
        const group = target.closest('.header-setting-group');
        addPanelToolbar(group.closest('[data-inspector-panel]'));
        group.open = true;
        return group;
    }
    primaryGroup('logoPosition');
    const colors = primaryGroup('headerBg');
    const behavior = primaryGroup('headerBehavior');
    const activation = active.closest('label');
    activation.classList.add('header-activation');
    behavior.querySelector('.header-setting-panel').prepend(activation);
    const animation = root.querySelector('#animateScroll').closest('.form-check');
    const transparency = root.querySelector('#transparentStart').closest('.form-check');
    transparency.before(animation);
    const scrollHelp = document.createElement('p');
    scrollHelp.className = 'header-setting-help';
    scrollHelp.textContent = 'Choose Fixed or Sticky, then enable scroll animation to use transparency and the after-scroll background.';
    behavior.querySelector('.header-setting-panel').append(scrollHelp);

    const stateGroup = colors.querySelector('.link-color-state-group');
    const stateList = stateGroup.querySelector('.link-color-state-list');
    const normal = root.querySelector('#linkColor').closest('.col-6');
    normal.className = 'header-property-row';
    normal.querySelector('label').textContent = 'Text';
    stateList.prepend(normal);
    const stateTitle = stateGroup.querySelector('.link-color-state-title');
    stateTitle.textContent = 'Menu';
    const stateSelect = document.createElement('select');
    stateSelect.id = 'headerMenuState';
    stateSelect.className = 'form-select form-select-sm';
    stateSelect.setAttribute('aria-label', 'Menu interaction state');
    stateSelect.innerHTML = '<option value="normal">Normal</option><option value="active">Active</option><option value="hover">Hover</option><option value="focus">Focus</option>';
    stateTitle.append(stateSelect);
    const stateHint = document.createElement('p');
    stateHint.className = 'header-setting-help';
    stateHint.setAttribute('aria-live', 'polite');
    stateList.after(stateHint);
    const hints = {
        normal: '', active: 'Style for the current page.',
        hover: 'Style when a pointer is over a menu item.', focus: 'Style when a menu item receives keyboard focus.'
    };
    const selectState = () => {
        normal.hidden = stateSelect.value !== 'normal';
        stateList.querySelectorAll('[data-link-color-state]').forEach(row => { row.hidden = row.dataset.linkColorState !== stateSelect.value; });
        stateHint.textContent = hints[stateSelect.value];
        stateHint.hidden = !stateHint.textContent;
    };
    stateSelect.addEventListener('change', selectState);
    selectState();
    for (const [id, text] of [['headerBg', 'Background'], ['scrolledBg', 'After scroll'], ['headerText', 'Text']]) {
        const input = root.querySelector('#' + id);
        input.closest('.col-6').classList.add('header-property-row');
        root.querySelector('label[for="' + id + '"]').textContent = text;
    }
    stateList.querySelectorAll('[data-link-color-state]').forEach(row => {
        row.querySelectorAll('.link-color-field').forEach((field, index) => {
            field.classList.add('header-property-row');
            const label = field.querySelector('label');
            label.textContent = index === 0 ? 'Background' : 'Border';
            label.classList.remove('visually-hidden');
        });
        const linked = row.querySelector('[data-linked-color]');
        linked.classList.add('header-color-match');
        linked.innerHTML = '<i class="fas fa-link" aria-hidden="true"></i><span>Match background</span>';
        const hint = document.createElement('p');
        hint.className = 'header-setting-help';
        hint.setAttribute('aria-live', 'polite');
        row.querySelector('.link-color-control').append(hint);
        const explainLinked = () => {
            const matches = linked.getAttribute('aria-pressed') === 'true';
            hint.textContent = matches ? 'Border follows the background. Unlink to edit.' : '';
            hint.hidden = !matches;
            linked.title = matches ? 'Unlink border from background' : 'Match border to background';
        };
        new MutationObserver(explainLinked).observe(linked, { attributes: true, attributeFilter: ['aria-pressed'] });
        explainLinked();
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    root.querySelectorAll('details.header-setting-group:not([hidden])').forEach((group, index) => {
        const summary = group.querySelector('summary');
        const panel = group.querySelector('.header-setting-panel');
        let expanded = group.open;
        let transition;
        panel.id = `headerSettingPanel${index}`;
        summary.setAttribute('aria-controls', panel.id);
        summary.setAttribute('aria-expanded', String(expanded));
        function finish() {
            group.open = expanded;
            transition?.cancel();
            transition = null;
            group.style.overflow = '';
            panel.inert = false;
        }
        summary.addEventListener('click', event => {
            event.preventDefault();
            const start = group.getBoundingClientRect().height;
            expanded = transition ? !expanded : !group.open;
            transition?.cancel();
            summary.setAttribute('aria-expanded', String(expanded));
            if (reducedMotion.matches) { finish(); return; }
            // Keep native details open until collapse finishes so its content can animate.
            group.open = true;
            const border = parseFloat(getComputedStyle(group).borderBottomWidth);
            const end = expanded ? group.getBoundingClientRect().height : summary.getBoundingClientRect().height + border;
            group.style.overflow = 'hidden';
            panel.inert = !expanded;
            transition = group.animate([{ height: `${start}px` }, { height: `${end}px` }], {
                duration: 220, easing: 'cubic-bezier(.2, 0, 0, 1)'
            });
            transition.onfinish = finish;
        });
        group.addEventListener('toggle', () => {
            if (!transition) { expanded = group.open; summary.setAttribute('aria-expanded', String(expanded)); }
        });
        reducedMotion.addEventListener('change', () => { if (reducedMotion.matches && transition) finish(); });
    });

    const tabs = [...root.querySelectorAll('[data-inspector-tab]')];
    root.querySelector('.inspector-tabs').addEventListener('keydown', event => {
        const index = tabs.indexOf(document.activeElement);
        if (index < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
            : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        selectInspectorTab(tabs[next]);
        tabs[next].focus();
    });
    root.querySelectorAll('.segmented').forEach(group => {
        group.setAttribute('role', 'group');
        group.setAttribute('aria-label', group.previousElementSibling.textContent.trim());
        const sync = () => group.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.classList.contains('is-active'))));
        group.addEventListener('click', sync);
        sync();
    });
    root.querySelector('#jsonOutput').setAttribute('tabindex', '0');
    root.querySelector('#headerNavigationSaveStatus').setAttribute('role', 'status');
    root.setAttribute('lang', 'en');
    root.classList.add('header-settings-tabbed');
    const openSidemenus = location.hash === '#sidemenus';
    const requestedTab = new URLSearchParams(location.search).get('tab');
    selectInspectorTab(!openSidemenus && ['style', 'advanced', 'menu'].includes(requestedTab) ? requestedTab : 'layout');
    if (openSidemenus) {
        const group = root.querySelector('#sidemenus');
        group.open = true;
        requestAnimationFrame(() => group.scrollIntoView({ block: 'nearest' }));
    }
})();
