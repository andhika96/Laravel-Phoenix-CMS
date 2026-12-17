// Optional responsive overrides. Both the editor iframe and public pages use this renderer.
window.PhoenixHeaderDesign = (() => {
	const devices = ['desktop', 'tablet', 'mobile'];
	const targets = {
		container: '.ph-fe-header-container',
		brand: '.ph-fe-brand',
		group: '.ph-fe-navbar',
		links: '.ph-fe-link',
		indicator: '.ph-fe-toggle-icon',
		toggle: '.navbar-toggler',
		panel: '.ph-fe-navbar-collapse'
	};
	const states = {
		normal: '',
		active: ':is(.active, [aria-current=page])',
		hover: ':hover',
		focus: ':focus-visible',
		open: ':is(.show, [aria-expanded=true])'
	};
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	let header, design, device, style, listeners, observer;
	let collapsedAt = 0;
	let contentObserver, contentEvents, changeDevice;
	const px = value => value == null ? null : value + 'px';

	function profile(data, current, flat = false) {
		const result = {};
		for (const name of devices) {
			for (const [target, values] of Object.entries(data[name] || {})) {
				if (flat) result[target] = values;
				else {
					result[target] ??= {};
					for (const [state, fields] of Object.entries(values)) {
						Object.assign(result[target][state] ??= {}, fields);
					}
				}
			}
			if (name === current) break;
		}
		return result;
	}

	// Write individual validated declarations. Never accept a stylesheet from settings.
	function rule(selector, properties) {
		const entries = Object.entries(properties).filter(([, value]) => value != null);
		if (!entries.length) return;
		const sheet = style.sheet;
		const index = sheet.insertRule('.ph-fe-header[data-nav-device]' + selector + '{}', sheet.cssRules.length);
		const declaration = sheet.cssRules[index].style;
		for (const [key, value] of entries) declaration.setProperty(key, value, 'important');
	}

	function fontFamily(name) {
		if (!name || name === 'cms') return name ? 'var(--ph-font-family, inherit)' : null;
		if (!['Arial', 'Georgia', 'system-ui'].includes(name)) {
			const code = name.toLowerCase().replaceAll(' ', '_');
			if (!document.getElementById('nav-font-' + code)) {
				const link = document.createElement('link');
				link.id = 'nav-font-' + code;
				link.rel = 'stylesheet';
				link.href = '/storage/fonts/' + code + '/fonts.css';
				document.head.append(link);
			}
		}
		return name;
	}

	function appearance(target, state, v) {
		const phase = state.startsWith('scrolled_') ? '.is-after-scroll' : '';
		const interaction = state.replace('scrolled_', '');
		const suffix = states[interaction];
		if (suffix === undefined) return;
		const base = phase + ' ' + (targets[target] || '[data-side-id="' + CSS.escape(target) + '"]');
		const selector = base + (suffix ? ':is(' + suffix + ', [data-simulate="' + interaction + '"])' : '');
		const shadow = v.shadow === 'none' ? 'none' : v.shadow
			? [v.shadow === 'inset' ? 'inset' : '', px(v.shadow_x ?? 0), px(v.shadow_y ?? 8),
				px(v.shadow_blur ?? 24), px(v.shadow_spread ?? 0), v.shadow_color || '#28292814'].join(' ') : null;
		const blur = v.blur == null ? null : 'blur(' + v.blur + 'px)';
		const props = {
			color: v.color, 'background-color': v.background, 'border-color': v.border_color,
			'font-size': v.font_size != null ? v.font_size + (v.font_unit || 'px') : null,
			'font-weight': v.weight, 'font-family': fontFamily(v.family),
			'line-height': v.line_height, 'letter-spacing': px(v.tracking),
			'text-transform': v.transform, 'text-decoration': v.decoration,
			'padding-inline': px(v.padding_x), 'padding-block': px(v.padding_y),
			'margin-inline-start': px(v.margin_start), 'margin-inline-end': px(v.margin_end),
			'border-style': v.border_style, 'border-width': px(v.border_width),
			'border-radius': px(v.radius), 'box-shadow': shadow, 'min-height': px(v.min_height),
			'border-top-left-radius': px(v.top_left), 'border-top-right-radius': px(v.top_right),
			'border-bottom-left-radius': px(v.bottom_left), 'border-bottom-right-radius': px(v.bottom_right),
			gap: px(v.gap)
		};
		for (const side of ['top', 'bottom', 'left', 'right']) props['border-' + side + '-width'] = px(v['border_' + side]);
		if (blur && ['container', 'group'].includes(target)) {
			rule(selector + '::before', {
				content: '""', position: 'absolute', inset: '0', 'z-index': '-1', 'border-radius': 'inherit',
				'pointer-events': 'none', 'backdrop-filter': blur, '-webkit-backdrop-filter': blur
			});
			if (target === 'group') rule(selector, { position: 'relative', isolation: 'isolate' });
		} else if (blur) props['backdrop-filter'] = blur;
		if (target === 'container') {
			rule(phase, { '--ph-fe-header-height': px(v.height), '--ph-fe-container-margin-top': px(v.margin_top),
				'--ph-fe-container-margin-bottom': px(v.margin_bottom) });
			if (v.max_width != null || v.gutter != null) {
				const width = 'min(100% - ' + px((v.gutter ?? 16) * 2) + ', ' + (px(v.max_width) || '100%') + ')';
				props.width = v.gutter == null
					? 'calc(' + width + ' - var(--ph-fe-container-margin-left) - var(--ph-fe-container-margin-right))'
					: width;
				if (v.gutter != null) props.left = '0';
			}
			props.gap = px(v.brand_gap);
			rule(phase + ' .ph-fe-navbar-collapse', { gap: px(v.button_gap) });
			if (v.divider_height) rule(selector + '::after', {
				content: '""', position: 'absolute', bottom: '0', 'inset-inline': px(v.divider_inset ?? 0),
				height: px(v.divider_height), background: v.divider_color || 'currentColor', 'pointer-events': 'none'
			});
		}
		if (target === 'indicator') {
			rule(phase + ' .ph-fe-navbar .dropdown-toggle:not(.ph-fe-link-custom-caret)::after', { color: v.color, 'font-size': px(v.icon_size) });
		}
		if (target === 'brand') {
			rule(selector + ' img', { width: px(v.logo_width), 'max-height': px(v.logo_height), 'object-fit': 'contain' });
		}
		if (target === 'group' && v.separator && v.separator !== 'none') {
			const size = v.separator_size ?? 3;
			rule(selector + ' > li + li::before', {
				content: '""', position: 'absolute', 'inset-inline-start': px(-(v.gap ?? 6) / 2),
				top: '50%', transform: 'translate(-50%, -50%)', background: v.separator_color || 'currentColor',
				width: px(v.separator === 'dot' ? size : 1), height: px(size), 'border-radius': '100px'
			});
		}
		if (target === 'panel') {
			props['--nav-panel-gap'] = px(v.panel_gap);
			props['--nav-panel-inset'] = px(v.panel_inset);
			props['--nav-panel-height'] = px(v.max_height);
			if (v.backdrop) rule(':has(.navbar-collapse.show)', { '--nav-backdrop': v.backdrop });
			rule(selector + ' .ph-fe-link', { 'font-size': props['font-size'], 'font-weight': v.weight, color: v.color });
		}
		if (v.visibility === 'hide') props.display = 'none';
		if (v.button_style) {
			const solid = v.button_style === 'solid';
			props['background-color'] ??= solid ? 'var(--ph-fe-link-hover)' : 'transparent';
			props.color ??= solid ? 'var(--ph-fe-link-hover-text)' : 'var(--ph-fe-link-color)';
			props['border-color'] ??= v.button_style === 'link' ? 'transparent' : 'currentColor';
		}
		if (target === 'toggle' && v.min_height) props.width = px(v.min_height);
		if (target === 'toggle' && v.color) rule(selector + ':not([aria-expanded="true"]) .navbar-toggler-icon', {
			'background-image': 'none', background: 'currentColor', height: '2px', 'box-shadow': '0 -6px currentColor, 0 6px currentColor'
		});
		if (v.button_width) {
			props.width = v.button_width === 'full' ? '100%' : 'auto';
			props.flex = v.button_width === 'equal' ? '1 1 0' : '0 1 auto';
		}
		if (target === 'toggle' && v.color) rule(selector + '[aria-expanded="true"] .navbar-toggler-icon', { color: v.color });
		if (v.icon_position) props['flex-direction'] = v.icon_position === 'after' ? 'row-reverse' : 'row';
		rule(selector, props);
		const icon = target === 'indicator' ? selector : selector + ' :is(.ph-fe-side-icon,.ph-fe-parent-icon,.navbar-toggler-icon)';
		rule(icon, { color: v.icon_color, width: px(v.icon_size), height: px(v.icon_size), 'font-size': px(v.icon_size) });
		rule(icon + ' :is(img,svg)', { width: px(v.icon_size), height: px(v.icon_size) });
	}

	function menuRules(menu, v) {
		const id = ' #' + CSS.escape(menu.id);
		const item = id + ' :is(.ph-fe-mega-item,.ph-fe-featured-menu-item,.ph-fe-bootstrap-item)';
		const media = id + ' :is(.ph-fe-mega-media,.ph-fe-featured-media,.ph-fe-bootstrap-icon-slot)';
		const icon = id + ' :is(.ph-fe-submenu-icon,.ph-fe-featured-icon)';
		const inline = device !== 'desktop' && ['grid','list'].includes(v.mode);
		const columns = v.mode === 'list' && inline ? 1 : v.columns;
		menu.dataset.panelWidth = v.panel_width ?? '';
		rule(id, {
			'--ph-fe-dropdown-margin': px(v.menu_gap), padding: px(v.panel_padding), 'border-radius': px(v.panel_radius),
			'background-color': v.panel_background, 'border-color': v.panel_border,
			'box-shadow': { none: 'none', soft: '0 4px 14px #11182714', medium: '0 10px 28px #11182723' }[v.panel_shadow],
			width: v.panel_width ? 'min(100%, ' + px(v.panel_width) + ')' : null,
			'max-width': v.panel_width ? 'min(100vw - 32px, ' + px(v.panel_width) + ')' : null
		});
		rule(id + ' .ph-fe-mega-grid', { 'row-gap': px(v.row_gap), 'column-gap': px(v.column_gap) });
		if (columns) {
			const grid = menu.querySelector('.ph-fe-mega-grid');
			if (grid) {
				const fit = () => {
					if (!grid.clientWidth) return;
					const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
					const capacity = Math.floor((grid.clientWidth + gap) / ((v.min_card ?? 132) + gap));
					const count = Math.max(1, Math.min(columns, capacity));
					grid.style.gridTemplateColumns = 'repeat(' + count + ', minmax(0, 1fr))';
					grid.toggleAttribute('data-reduced-columns', count < columns);
				};
				grid.fitColumns = fit;
				observer.observe(grid);
				fit();
			}
		}
		rule(item, { padding: px(v.item_padding), gap: px(v.item_gap), 'border-radius': px(v.item_radius),
			'align-items': v.item_align, 'flex-direction': v.icon_position ? (v.icon_position === 'after' ? 'row-reverse' : 'row') : null });
		rule(item + ':not(:hover,:focus-visible,[aria-current],[data-preview-state])', { background: v.item_background });
		rule(id + ' .ph-fe-submenu-title', { 'font-size': px(v.title_size), 'font-weight': v.title_weight });
		rule(id + ' .ph-fe-submenu-desc', { display: v.description === 'hide' ? 'none' : null,
			'font-size': px(v.description_size), 'font-weight': v.description_weight });
		rule(media, { display: v.images === 'hide' ? 'none' : null, padding: px(v.frame_padding),
			width: px(v.frame_size), height: px(v.frame_size), 'flex-basis': px(v.frame_size),
			'border-radius': px(v.frame_radius), background: v.frame_background });
		rule(icon, { width: px(v.icon_size), height: px(v.icon_size), 'font-size': px(v.icon_size), 'object-fit': v.image_fit });
		rule(icon + ' svg', { width: px(v.icon_size), height: px(v.icon_size) });
	}

	function bindDropdown(menu, v, signal) {
		const item = menu.closest('.ph-fe-menu-item');
		const toggle = item.querySelector('.dropdown-toggle');
		const inline = device !== 'desktop' && ['grid','list'].includes(v.mode);
		if (toggle.getAttribute('href') === '#') v.parent_action = 'toggle';
		const bind = (type, fn) => item.addEventListener(type, fn, { signal });
		const instance = () => window.bootstrap?.Dropdown.getOrCreateInstance(toggle);
		item.toggleAttribute('data-inline-items', inline);
		if (inline || v.parent_action === 'split' || v.parent_action === 'navigate') {
			const label = document.createElement(v.parent_action === 'toggle' || !v.parent_action ? 'span' : 'a');
			label.className = 'ph-nav-heading';
			label.textContent = toggle.textContent.trim();
			if (label.matches('a')) label.href = toggle.href;
			toggle.before(label);
			item.dataset.action = inline ? 'inline' : v.parent_action;
			toggle.setAttribute('aria-label', label.textContent);
		}
		if (inline || v.parent_action === 'navigate') return;
		let opening, closing, animation;
		function clear() {
			clearTimeout(opening);
			clearTimeout(closing);
			animation?.cancel();
		}
		signal.addEventListener('abort', clear);
		if (v.trigger === 'hover' && device === 'desktop') {
			bind('pointerenter', event => {
				if (event.pointerType !== 'mouse') return;
				clearTimeout(closing);
				opening = setTimeout(() => {
					for (const open of header.querySelectorAll('.dropdown-toggle.show')) {
						if (open !== toggle) window.bootstrap?.Dropdown.getInstance(open)?.hide();
					}
					// Bootstrap normally moves keyboard focus to the trigger, even on hover.
					const inert = toggle.inert;
					toggle.inert = true;
					try {
						instance()?.show();
					} finally {
						toggle.inert = inert;
					}
				}, v.open_delay ?? 80);
			});
			bind('pointerleave', event => {
				if (event.pointerType !== 'mouse') return;
				clearTimeout(opening);
				closing = setTimeout(() => {
					// Keep keyboard users inside the panel, but allow a previously focused trigger to close.
					if (!item.matches(':hover') && !menu.querySelector(':focus-visible')) instance()?.hide();
				}, v.close_delay ?? 200);
			});
		}
		if (v.outside === 'no') bind('hide.bs.dropdown', e => {
			if (e.clickEvent && !header.contains(e.clickEvent.target)) e.preventDefault();
		});
		if (!v.animation || v.animation === 'none') return;
		function frames() {
			if (v.animation === 'fade') return [{ opacity: 0 }, { opacity: 1 }];
			return device === 'desktop'
				? [{ opacity: 0, translate: '0 -7px' }, { opacity: 1, translate: '0 0' }]
				: [{ opacity: 0, maxHeight: '0px', overflow: 'hidden' }, { opacity: 1, maxHeight: menu.scrollHeight + 'px', overflow: 'hidden' }];
		}
		bind('shown.bs.dropdown', () => {
			if (!reduced.matches) animation = menu.animate(frames(), { duration: v.duration ?? 180, easing: 'ease-out' });
		});
		let finishing = false;
		bind('hide.bs.dropdown', e => {
			if (e.defaultPrevented || reduced.matches || finishing || !menu.isConnected) return;
			e.preventDefault();
			animation?.cancel();
			animation = menu.animate(frames().reverse(), { duration: v.close_duration ?? 150, easing: 'ease-in' });
			animation.onfinish = () => {
				finishing = true;
				instance()?.hide();
				finishing = false;
			};
		});
	}

	function applyLogo(values) {
		if (!values?.normal?.logo && !values?.scrolled_normal?.logo) return;
		const brand = header.querySelector('.ph-fe-brand');
		const original = [...brand.childNodes];
		const image = new Image();
		image.className = 'ph-fe-brand-logo';
		image.alt = brand.querySelector('img')?.alt || brand.textContent.trim();
		image.onerror = () => brand.replaceChildren(...original);
		let previous;
		const update = () => {
			const url = (header.classList.contains('is-after-scroll') && values.scrolled_normal?.logo) || values.normal?.logo;
			if (previous === url) return;
			previous = url;
			if (url) {
				image.src = url;
				brand.replaceChildren(image);
			} else brand.replaceChildren(...original);
		};
		const changes = new MutationObserver(update);
		changes.observe(header, { attributes: true, attributeFilter: ['class'] });
		listeners.signal.addEventListener('abort', () => {
			changes.disconnect();
			brand.replaceChildren(...original);
		});
		update();
	}

	function cleanup() {
		listeners?.abort();
		observer?.disconnect();
		style?.remove();
		if (!header?.hasAttribute('data-nav-device')) return;
		for (const key of ['navDevice', 'alignment', 'placement', 'rotate']) delete header.dataset[key];
		header.querySelectorAll('.ph-nav-heading').forEach(label => label.remove());
		for (const item of header.querySelectorAll('[data-action]')) {
			item.removeAttribute('data-inline-items');
			delete item.dataset.action;
			item.querySelector('.dropdown-toggle')?.removeAttribute('aria-label');
		}
		for (const grid of header.querySelectorAll('.ph-fe-mega-grid')) {
			grid.style.removeProperty('grid-template-columns');
			grid.removeAttribute('data-reduced-columns');
			delete grid.fitColumns;
		}
		for (const menu of header.querySelectorAll('[data-panel-width]')) delete menu.dataset.panelWidth;
	}

	function apply() {
		listeners = new AbortController();
		observer = new ResizeObserver(entries => entries.forEach(({ target }) => target.fitColumns?.()));
		style = document.createElement('style');
		style.dataset.navOverrides = '';
		document.head.append(style);
		const data = profile(design, device);
		const motion = data.motion?.normal || {};
		header.dataset.navDevice = device;
		header.dataset.alignment = data.container?.normal?.alignment || '';
		header.dataset.placement = data.panel?.normal?.placement || '';
		header.dataset.rotate = motion.rotate || '';
		for (const [target, variants] of Object.entries(data)) {
			if (target === 'motion' || (device === 'desktop' && target === 'panel')) continue;
			for (const phase of ['', 'scrolled_']) {
				for (const state of Object.keys(states)) {
					const values = variants[phase + state];
					if (values) appearance(target, phase + state, values);
				}
			}
		}
		applyLogo(data.brand);
		for (const menu of header.querySelectorAll('.ph-fe-dropdown-menu')) {
			const values = profile(JSON.parse(menu.dataset.navResponsive || '{}'), device, true);
			menuRules(menu, values);
			bindDropdown(menu, { ...motion, ...values }, listeners.signal);
		}
		if (device !== 'desktop') {
			const panel = header.querySelector('.navbar-collapse');
			if (motion.animation) {
				const transition = () => {
					const speed = panel.classList.contains('show') ? motion.close_duration ?? 150 : motion.duration ?? 180;
					panel.style.transitionDuration = (reduced.matches || motion.animation === 'none' ? 0 : speed) + 'ms';
				};
				panel.addEventListener('show.bs.collapse', transition, { signal: listeners.signal });
				panel.addEventListener('hide.bs.collapse', transition, { signal: listeners.signal });
				listeners.signal.addEventListener('abort', () => panel.style.removeProperty('transition-duration'));
			}
			const collapse = () => window.bootstrap?.Collapse.getInstance(panel)?.hide();
			const signal = listeners.signal;
			document.addEventListener('keydown', e => {
				if (e.key !== 'Escape' || !panel.classList.contains('show') || panel.querySelector('.dropdown-menu.show') || e.defaultPrevented) return;
				collapse();
				header.querySelector('.navbar-toggler').focus();
			}, { signal });
			document.addEventListener('click', e => {
				if (motion.outside !== 'no' && !header.contains(e.target)) collapse();
			}, { signal });
		}
	}

	function setDevice(next, force = false) {
		if (device === next && !force) return;
		cleanup();
		if (!force && header && (header.dataset.navDesign || header.querySelector('[data-nav-responsive]'))) {
			const toggle = header.querySelector('.dropdown-toggle.show');
			if (toggle) {
				header.dataset.resizing = 'true';
				window.bootstrap?.Dropdown.getInstance(toggle)?.hide();
				delete header.dataset.resizing;
			}
			const panel = header.querySelector('.navbar-collapse.show');
			if (panel && next === 'desktop') {
				panel.classList.remove('show');
				header.querySelector('.navbar-toggler').setAttribute('aria-expanded', 'false');
			}
		}
		device = next;
		changeDevice();
		if (!header || (!header.dataset.navDesign && !header.querySelector('[data-nav-responsive]'))) return;
		apply();
		// Switching logo variants also changes the children of the brand.
		contentObserver?.takeRecords();
	}

	// The menu can wrap or overlap a side button before the viewport reaches
	// the configured breakpoint. Recheck even when the named device is unchanged.
	function needsCompactMenu() {
		const bar = header.querySelector('.ph-fe-header-container');
		const nav = bar.querySelector('.ph-fe-navbar');
		const side = bar.querySelector('.ph-fe-sidemenus:not([hidden])');
		const rects = nodes => [...nodes].filter(el => el.offsetWidth).map(el => el.getBoundingClientRect());
		const links = rects(nav.children);
		const wraps = row => row.length > 1 && row.some(r => r.top >= row[0].bottom - 1 || r.bottom <= row[0].top + 1);

		if (bar.scrollWidth > bar.clientWidth + 1 || wraps(links)) return true;
		if (side && getComputedStyle(side).flexDirection === 'row' && wraps(rects(side.children))) return true;

		const neighbours = rects(bar.querySelectorAll('.ph-fe-brand, .ph-fe-side-button'));
		return links.some(link => neighbours.some(other =>
			link.left < other.right && link.right > other.left && link.top < other.bottom && link.bottom > other.top
		));
	}

	function resize(force = false) {
		const bp = design?.breakpoints || {};
		const width = window.innerWidth;
		const wide = width >= (bp.desktop ?? 992) && width > collapsedAt;
		setDevice(wide ? 'desktop' : width >= (bp.mobile ?? 576) ? 'tablet' : 'mobile', force);
		if (wide && bp.auto === 'yes' && needsCompactMenu()) {
			collapsedAt = width;
			setDevice('tablet');
		}
	}

	function observeContent() {
		const measure = () => {
			collapsedAt = 0;
			resize();
		};
		// Observe label changes, not the layout attributes this renderer writes.
		contentObserver = new MutationObserver(measure);
		for (const label of header.querySelectorAll('.ph-fe-brand, .ph-fe-link, .ph-fe-side-label')) {
			contentObserver.observe(label, { childList: true, characterData: true, subtree: true });
		}
		document.fonts?.addEventListener('loadingdone', measure, { signal: contentEvents.signal });
	}

	return {
		refresh(element, onDeviceChange) {
			contentObserver?.disconnect();
			contentEvents?.abort();
			cleanup();
			header = element;
			changeDevice = onDeviceChange;
			design = JSON.parse(header?.dataset.navDesign || '{}');
			collapsedAt = 0;
			resize(true);
			if (design.breakpoints?.auto === 'yes') {
				contentEvents = new AbortController();
				observeContent();
			}
		},
		resize,
		get desktop() { return device === 'desktop'; },
		get mobile() { return device === 'mobile'; }
	};
})();
