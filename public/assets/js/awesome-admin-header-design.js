// Shared inspector for optional overrides. Legacy controls remain the base values.
(() => {
	const schema = editorOptions.designSchema;
	const menu = window.headerNavigationMenuEditor;
	const devices = ['desktop', 'tablet', 'mobile'];
	const page = document.getElementById('headerPreviewPage');
	const inspect = document.getElementById('designInspect');
	const backdrop = document.getElementById('designBackdrop');
	const panels = {};
	const deviceSelects = {};
	const warning = document.createElement('small');
	warning.className = 'design-warning';
	warning.setAttribute('role', 'status');
	document.getElementById('previewScaleStatus').after(warning);
	const buttons = new Map(Object.entries(editorOptions.sideButtons || {}));
	const targets = { layout: 'container', style: 'links', advanced: 'motion' };
	const titles = { layout: 'Responsive layout', style: 'Element styles', advanced: 'Collapse & interaction', menu: 'Responsive dropdown' };
	const labels = {
		alignment: 'Menu alignment', available: 'Center in gap', center: 'Center', start: 'Start', end: 'End',
		desktop: 'Desktop from', mobile: 'Tablet from', family: 'Font family',
		cms: 'CMS default', gap: 'Item gap', color: 'Text color', height: 'Min. height', padding_x: 'Padding X',
		padding_y: 'Padding Y', logo: 'Logo path', trigger: 'Open on', hover: 'Hover + click',
		mode: 'Submenu model', grid: 'Inline grid', list: 'Inline list', split: 'Link + toggle',
		outside: 'Click outside', rotate: 'Rotate indicator', tracking: 'Letter spacing', transform: 'Text case',
		icon_position: 'Icon position', panel_inset: 'Panel inset', parent_action: 'Parent link', max_width: 'Max width',
		min_card: 'Min. card width', top_left: 'Top left', bottom_left: 'Bottom left', top_right: 'Top right', bottom_right: 'Bottom right'
	};
	const title = key => labels[key] || key.replaceAll('_', ' ').replace(/^./, c => c.toUpperCase());
	const deviceName = key => key[0].toUpperCase() + key.slice(1);
	const layoutGroups = {
		'Size & position': ['alignment', 'max_width', 'height', 'gutter', 'visibility', 'button_width', 'button_style', 'min_height', 'logo_width', 'logo_height', 'placement', 'panel_gap', 'panel_inset', 'max_height', 'backdrop'],
		'Spacing': ['gap', 'brand_gap', 'button_gap', 'padding_x', 'padding_y', 'margin_top', 'margin_bottom', 'margin_start', 'margin_end'],
		'Separator': ['separator', 'separator_size', 'separator_color'],
		'Icon': ['icon_size', 'icon_position']
	};
	const fieldLabel = key => key === 'auto' ? 'Auto collapse' : title(key);
	const node = (tag, name, text) => {
		const el = document.createElement(tag);
		if (name) el.className = name;
		if (text != null) el.textContent = text;
		return el;
	};
	const button = (text, action) => {
		const el = node('button', 'btn btn-sm btn-outline-secondary', text);
		el.type = 'button';
		el.addEventListener('click', action);
		return el;
	};
	const optionList = (el, list, selected) => {
		el.replaceChildren(...Object.entries(list).map(([value, text]) => new Option(text, value)));
		el.value = selected;
	};
	const typeOf = key => schema.targets[key] ? key : 'button';
	let device = controls.deviceMode.value;
	let state = 'normal';
	let phase = '';
	let menuDraft;
	let dropdownModel;
	const menuSnapshots = new WeakMap();
	let snapshot;

	function supportsPhase(tab) {
		return tab === 'style' || (tab === 'layout' && ['container', 'brand'].includes(targets.layout));
	}

	function variant(tab) {
		if (tab === 'style') return phase + state;
		return supportsPhase(tab) ? phase + 'normal' : 'normal';
	}

	function values(tab, profile = device, key = targets[tab]) {
		if (tab === 'menu') return menu.responsive()?.[profile];
		if (tab === 'points') return headerDesign.breakpoints;
		return headerDesign[profile]?.[key]?.[variant(tab)];
	}

	function change(tab, field, value) {
		if ((values(tab)?.[field] ?? null) === value) return;
		const source = tab === 'menu' ? menu.responsive() : headerDesign;
		const path = tab === 'points' ? ['breakpoints'] : tab === 'menu' ? [device]
			: [device, targets[tab], variant(tab)];
		const parents = [source];
		for (const key of path) parents.push(parents.at(-1)[key] ??= {});
		if (value == null) {
			delete parents.at(-1)[field];
			for (let i = path.length; i && !Object.keys(parents[i]).length; i--) delete parents[i - 1][path[i - 1]];
		} else {
			parents.at(-1)[field] = value;
		}
		if (tab === 'menu') menu.updateResponsive();
		else updateAll();
	}

	function inheritance(tab, field) {
		if (tab === 'points') return { value: { desktop: 992, mobile: 576, auto: 'no' }[field], source: 'Base' };
		for (let i = devices.indexOf(device) - 1; i >= 0; i--) {
			const value = values(tab, devices[i])?.[field];
			if (value != null) return { value, source: deviceName(devices[i]) };
		}
		if (supportsPhase(tab) && variant(tab) !== 'normal') {
			for (let i = devices.indexOf(device); i >= 0; i--) {
				const value = headerDesign[devices[i]]?.[targets[tab]]?.normal?.[field];
				if (value != null) return { value, source: 'Normal' };
			}
		}
		return { value: null, source: 'Base' };
	}

	async function chooseLogo(input) {
		try {
			if (!window.CKFinder) await new Promise((resolve, reject) => {
				const script = document.createElement('script');
				script.src = editorOptions.iconBrowser;
				script.onload = resolve;
				script.onerror = reject;
				document.head.append(script);
			});
			window.CKFinder.modal({
				chooseFiles: true,
				width: 850,
				height: 600,
				onInit: finder => finder.on('files:choose', event => {
					const url = new URL(event.data.files.first().getUrl(), location.href);
					if (url.origin !== location.origin || !/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(url.pathname)) {
						setSaveStatus('failed', 'Choose a local logo image.');
						return;
					}
					input.value = url.pathname;
					input.dispatchEvent(new Event('change'));
				})
			});
		} catch {
			setSaveStatus('failed', 'File Manager is unavailable. Enter a local image path.');
		}
	}

	function fieldRow(tab, field) {
		const spec = schema.fields[field];
		const own = values(tab)?.[field];
		const { value: fallback, source } = inheritance(tab, field);
		const row = node('div', 'design-row');
		const label = node('label', '', fieldLabel(field));
		const group = node('div', 'design-value');
		const numeric = typeof spec[0] === 'number';
		const color = spec[0] === 'color';
		const image = spec[0] === 'image';
		let alpha;
		const input = node(numeric || color || image ? 'input' : 'select', numeric || color || image ? 'form-control form-control-sm' : 'form-select form-select-sm');
		input.id = 'design-' + tab + '-' + field;
		label.htmlFor = input.id;
		const reset = button('↶', () => {
			if (tab === 'points' && field !== 'auto') {
				input.value = '';
				input.dispatchEvent(new Event('change'));
				if (!input.validity.valid) return;
			} else change(tab, field, null);
			render(tab === 'points' ? 'advanced' : tab);
			document.getElementById(input.id)?.focus();
		});
		reset.title = 'Use inherited value · ' + fieldLabel(field);
		reset.setAttribute('aria-label', reset.title);
		input.title = fallback == null ? 'Uses base settings' : 'Inherited from ' + source + ' · ' + fallback;
		const hint = node('small', 'design-source', source);
		const syncSource = custom => {
			reset.disabled = !custom;
			hint.hidden = custom || source === 'Base';
			row.classList.toggle('is-custom', custom);
		};
		label.append(hint);
		syncSource(own != null);
		if (numeric) {
			input.type = 'number';
			[input.min, input.max, input.step] = [spec[0], spec[1], spec[2] || 1];
			const unit = /delay|duration/.test(field) ? 'ms' : /weight|columns|line_height/.test(field) ? ''
				: field === 'font_size' ? (values(tab)?.font_unit ?? inheritance(tab, 'font_unit').value ?? 'px') : 'px';
			group.append(input);
			if (unit) group.append(node('span', 'design-unit', unit));
		} else if (color) {
			const swatch = node('input', 'design-color');
			swatch.type = 'color';
			swatch.setAttribute('aria-label', 'Pick ' + title(field));
			const hex = own ?? fallback;
			swatch.value = /^#[0-9a-f]{6}/i.test(hex) ? hex.slice(0, 7) : '#ffffff';
			if (field === 'background' || field === 'panel_background') {
				alpha = node('input', 'form-control form-control-sm design-alpha');
				alpha.type = 'number';
				alpha.min = 0;
				alpha.max = 100;
				alpha.setAttribute('aria-label', 'Background opacity in percent');
				alpha.title = 'Background opacity (%)';
				alpha.onchange = () => {
					if (!alpha.reportValidity()) return;
					const opacity = alpha.value === '' ? 100 : Number(alpha.value);
					input.value = swatch.value + (opacity === 100 ? '' : Math.round(opacity * 255 / 100).toString(16).padStart(2, '0'));
					input.dispatchEvent(new Event('change'));
				};
			}
			swatch.oninput = () => {
				input.value = swatch.value + (alpha && alpha.value !== '' && Number(alpha.value) < 100
					? Math.round(Number(alpha.value) * 255 / 100).toString(16).padStart(2, '0') : '');
				input.dispatchEvent(new Event('change'));
			};
			input.pattern = '#[a-fA-F0-9]{6}([a-fA-F0-9]{2})?|transparent';
			input.title = 'Hex, hex with alpha or transparent';
			group.append(swatch, input);
			if (alpha) {
				row.classList.add('design-background');
				group.append(alpha, node('span', 'design-unit', '%'));
			}
		} else if (image) {
			input.pattern = '/(assets|storage)/.+';
			const browse = button('…', () => chooseLogo(input));
			browse.setAttribute('aria-label', 'Choose logo from File Manager');
			group.append(browse);
			input.title = 'Local image from File Manager · /storage/…';
			group.append(input);
		} else {
			input.add(new Option(fallback == null ? 'Default' : title(fallback), ''));
			for (const value of spec) {
				if (field === 'mode' && value === 'grid' && dropdownModel === 'bootstrap') continue;
				input.add(new Option(title(value), value));
			}
			group.append(input);
		}
		input.placeholder = fallback ?? (image ? '/storage/…' : 'Default');
		input.value = own ?? '';
		const syncAlpha = () => {
			const value = input.value || fallback;
			if (!alpha) return;
			alpha.disabled = !value || !value.startsWith('#');
			alpha.value = value === 'transparent' ? '0' : alpha.disabled ? ''
				: value.length === 9 ? Math.round(parseInt(value.slice(-2), 16) * 100 / 255) : 100;
		};
		syncAlpha();
		input.onchange = () => {
			input.setCustomValidity('');
			const val = input.value.trim();
			if (tab === 'points' && numeric) {
				const bp = headerDesign.breakpoints || {};
				const lower = field === 'mobile' ? Number(val || 576) : bp.mobile ?? 576;
				const upper = field === 'desktop' ? Number(val || 992) : bp.desktop ?? 992;
				if (lower >= upper) input.setCustomValidity('Tablet must start below Desktop.');
			}
			if (!input.reportValidity()) return;
			change(tab, field, val === '' ? null : numeric ? Number(val) : val);
			syncSource(val !== '');
			if (color) {
				const hex = val || fallback;
				group.firstChild.value = hex?.startsWith('#') ? hex.slice(0, 7) : '#ffffff';
				syncAlpha();
			}
			if (['font_unit', 'shadow', 'animation', 'trigger', 'placement', 'separator', 'description', 'images', 'mode'].includes(field)) {
				updateConditions(tab);
			}
			if (tab === 'style') contrast();
		};
		input.oninput = () => {
			input.setCustomValidity('');
			if (numeric && tab !== 'points' && input.value && input.validity.valid) {
				change(tab, field, Number(input.value));
				syncSource(true);
			}
		};
		group.append(reset);
		row.append(label, group);
		row.dataset.field = field;
		return row;
	}

	function selectRow(parent, label, list, selected, callback) {
		const row = node('label', 'design-row design-selector', label);
		if (label === 'Edit') row.classList.add('design-target');
		const el = node('select', 'form-select form-select-sm');
		el.setAttribute('aria-label', label);
		optionList(el, list, selected);
		el.onchange = () => callback(el.value);
		row.append(el);
		parent.append(row);
	}

	function groupSides(parent, name, keys, captions) {
		const box = node('div', 'design-sides');
		box.setAttribute('role', 'group');
		box.setAttribute('aria-label', name);
		const legend = node('div', 'design-side-title', name + ' (px)');
		const clear = button('Reset', () => {
			for (const key of keys) change('style', key, null);
			render('style');
		});
		clear.setAttribute('aria-label', 'Reset ' + name);
		legend.append(clear);
		box.append(legend);
		for (const [i, key] of keys.entries()) {
			const row = parent.querySelector('[data-field="' + key + '"]');
			const label = row.querySelector('label');
			const input = row.querySelector('input');
			input.placeholder = inheritance('style', key).value ?? '—';
			label.textContent = captions[i];
			row.replaceChildren(input, label);
			box.append(row);
		}
		parent.append(box);
	}

	function section(parent, tab, name, fields, expanded) {
		const el = node('details', 'design-section');
		el.open = expanded;
		el.append(node('summary', 'header-setting-summary', name));
		for (const field of fields) el.append(fieldRow(tab, field));
		if (name === 'Individual sides') {
			groupSides(el, 'Border widths', ['border_top','border_right','border_bottom','border_left'], ['Top','Right','Bottom','Left']);
			groupSides(el, 'Corner radius', ['top_left','top_right','bottom_right','bottom_left'], ['Top left','Top right','Bottom right','Bottom left']);
		}
		if (tab === 'layout' && name === 'Size & position' && targets.layout === 'container') {
			el.append(node('small', 'design-guide', 'Leave a value empty to use the base settings. Use ↶ to clear an override.'));
		}
		parent.append(el);
	}

	function contrast() {
		const message = panels.style.querySelector('.design-contrast');
		const v = values('style') || {};
		if (!message) return;
		message.textContent = '';
		if (!v.color && !v.background) return;
		const foreground = parseCssColor(v.color || 'transparent');
		const background = parseCssColor(v.background || 'transparent');
		if (foreground.a < 1 || background.a < 1) {
			message.textContent = 'Check contrast against the visible background.';
			return;
		}
		const ratio = contrastRatio(relativeLuminance(foreground), relativeLuminance(background));
		message.textContent = 'Contrast ' + ratio.toFixed(2) + '∶1' + (ratio < 4.5 ? ' · Consider a higher contrast for small text.' : '');
	}

	function render(tab) {
		renderFields(tab);
		updateConditions(tab);
	}

	function updateConditions(tab) {
		const panel = panels[tab];
		const get = key => values(tab)?.[key] ?? inheritance(tab, key).value;
		const masked = new Set();
		const hide = (...fields) => fields.forEach(key => masked.add(key));
		if (get('animation') === 'none') hide('duration', 'close_duration');
		if (get('trigger') !== 'hover') hide('open_delay', 'close_delay');
		if (!get('shadow') || get('shadow') === 'none') hide('shadow_x', 'shadow_y', 'shadow_blur', 'shadow_spread', 'shadow_color');
		if (!get('separator') || get('separator') === 'none') hide('separator_size', 'separator_color');
		if (get('placement') !== 'detached') hide('panel_gap', 'panel_inset', 'backdrop');
		if (get('description') === 'hide') hide('description_size', 'description_weight');
		if (get('images') === 'hide') hide('icon_size', 'frame_size', 'frame_padding', 'frame_radius', 'frame_background', 'image_fit', 'icon_position');
		if (get('mode') === 'list' && device !== 'desktop') hide('columns', 'min_card', 'column_gap');
		if (tab === 'style' && state !== 'normal') hide('logo');
		for (const row of panel.querySelectorAll('[data-field]')) {
			row.hidden = masked.has(row.dataset.field);
			if (row.dataset.field === 'font_size') row.querySelector('.design-unit').textContent = get('font_unit') || 'px';
		}
	}

	function renderFields(tab) {
		const panel = panels[tab];
		const body = panel.lastChild;
		const expanded = new Map([...body.querySelectorAll('.design-section')].map(el => [el.firstChild.textContent, el.open]));
		const addSection = (name, fields, initial, scope = tab) => section(body, scope, name, fields, expanded.get(name) ?? initial);
		body.replaceChildren();
		const picker = deviceSelects[tab];
		picker.value = device;
		picker.previousElementSibling.className = responsiveModeMeta(device).icon;
		picker.title = 'Edit ' + deviceName(device) + ' settings';
		if (tab === 'advanced') {
			addSection('Breakpoints · all devices', ['desktop', 'mobile', 'auto'], true, 'points');
			addSection('Dropdown interaction', schema.motion, true);
			return;
		}
		if (tab === 'menu') {
			menuDraft = menu.responsive();
			dropdownModel = menu.model();
			if (!menuDraft) return;
			const actions = node('div', 'design-presets');
			const apply = button('Two-column product grid', () => {
				menuSnapshots.set(menuDraft, structuredClone(menuDraft));
				window.PhoenixHeaderPatterns.productGrid(menuDraft);
				menu.updateResponsive();
				render('menu');
			});
			const undo = button('Undo', () => {
				const before = menuSnapshots.get(menuDraft);
				for (const key of devices) delete menuDraft[key];
				Object.assign(menuDraft, before);
				menuSnapshots.delete(menuDraft);
				menu.updateResponsive();
				render('menu');
			});
			undo.disabled = !menuSnapshots.has(menuDraft);
			actions.append(apply, undo);
			if (dropdownModel === 'columns') body.append(actions);
			const megaOnly = ['columns', 'min_card', 'column_gap', 'row_gap', 'title_size', 'title_weight', 'description', 'description_size', 'description_weight'];
			for (const [name, fields] of Object.entries(schema.menu)) {
				const options = dropdownModel === 'bootstrap' ? fields.filter(key => !megaOnly.includes(key)) : fields;
				addSection(name, options, name === 'Display');
			}
			return;
		}

		const list = { ...schema.targets };
		for (const [id, name] of buttons) list[id] = 'Button · ' + name;
		if (tab === 'layout') delete list.indicator;
		if (!list[targets[tab]]) targets[tab] = 'container';
		selectRow(body, 'Edit', list, targets[tab], target => {
			targets[tab] = target;
			if (target !== 'indicator') {
				const other = tab === 'layout' ? 'style' : 'layout';
				targets[other] = target;
				render(other);
			}
			render(tab);
			simulate();
		});
		const type = typeOf(targets[tab]);
		if (supportsPhase(tab)) {
			selectRow(body, 'Scroll', { '': 'Default', scrolled_: 'After scroll' }, phase, value => {
				phase = value;
				const scroll = document.getElementById('headerPreviewCondition');
				scroll.value = phase ? '50' : '0';
				scroll.dispatchEvent(new Event('change'));
				render('layout');
				render('style');
			});
		}
		if (tab === 'layout') {
			let first = true;
			for (const [group, fields] of Object.entries(layoutGroups)) {
				const visible = fields.filter(key => schema.layout[type].includes(key));
				if (!visible.length) continue;
				addSection(group, visible, first);
				first = false;
			}
		} else {
			selectRow(body, 'State', { normal: 'Normal', hover: 'Hover', focus: 'Focus', active: 'Active', open: 'Open' }, state, value => {
				state = value;
				render(tab);
				simulate();
			});
			body.append(node('small', 'design-contrast'));
			contrast();
			for (const [name, fields] of Object.entries(schema.appearance[type])) {
				addSection(name, fields, ['Colors', 'Indicator'].includes(name));
			}
		}
		if (type === 'panel') body.prepend(node('small', '', 'Used when the navigation is collapsed.'));
		if (type === 'button' && tab === 'style' && state === 'normal') {
			body.prepend(node('small', '', 'Custom colors override the automatic button colors.'));
		}
	}

	function reset(tab, saved) {
		clearUndo();
		const was = structuredClone(headerDesign);
		if (tab === 'advanced') {
			delete headerDesign.breakpoints;
			if (saved.breakpoints) headerDesign.breakpoints = structuredClone(saved.breakpoints);
		}
		for (const d of devices) {
			const keys = new Set([...Object.keys(was[d] || {}), ...Object.keys(saved[d] || {})]);
			for (const target of keys) {
				const type = typeOf(target);
				const fields = tab === 'layout' ? schema.layout[type] || [] : tab === 'style'
					? Object.values(schema.appearance[type]).flat() : schema.motion;
				if ((target === 'motion') !== (tab === 'advanced')) continue;
				const group = (headerDesign[d] ??= {})[target] ??= {};
				for (const k of new Set([...Object.keys(group), ...Object.keys(saved[d]?.[target] || {})])) {
					const original = saved[d]?.[target]?.[k] || {};
					const values = group[k] ??= {};
					for (const field of fields) {
						if (field in original) values[field] = original[field];
						else delete values[field];
					}
					if (!Object.keys(values).length) delete group[k];
				}
				if (!Object.keys(group).length) delete headerDesign[d][target];
				if (!Object.keys(headerDesign[d]).length) delete headerDesign[d];
			}
		}
		render(tab);
	}

	const patterns = editor.querySelector('#headerLayoutPatterns');
	const undo = patterns.querySelector('[data-undo-layout]');

	function clearUndo() {
		snapshot = null;
		undo.disabled = true;
	}

	undo.addEventListener('click', () => {
		if (!snapshot) return;
		applyStoredConfig(snapshot.config, 'layout');
		for (const key of Object.keys(headerDesign)) delete headerDesign[key];
		Object.assign(headerDesign, snapshot.design);
		clearUndo();
		refresh();
	});

	patterns.addEventListener('click', event => {
		const choice = event.target.closest('[data-layout-pattern]');
		if (!choice) return;
		snapshot = { config: structuredClone(headerNavigationPayload().config_json), design: structuredClone(headerDesign) };
		const config = structuredClone(snapshot.config);
		window.PhoenixHeaderPatterns.layout(choice.dataset.layoutPattern, config, headerDesign, buttons);
		applyStoredConfig(config, 'layout');
		targets.layout = 'container';
		phase = '';
		state = 'normal';
		const scroll = document.getElementById('headerPreviewCondition');
		scroll.value = '0';
		scroll.dispatchEvent(new Event('change'));
		undo.disabled = false;
		refresh();
	});

	function refresh() {
		for (const tab of Object.keys(panels)) render(tab);
		updateAll();
	}

	function simulate() {
		const doc = page.contentDocument;
		if (!doc) return;
		doc.querySelectorAll('[data-simulate]').forEach(el => delete el.dataset.simulate);
		if (state === 'normal' || !panels.style.open || panels.style.closest('[data-inspector-panel]').hidden) return;
		const selector = { brand: '.ph-fe-brand', container: '.ph-fe-header-container', links: '.ph-fe-link',
			toggle: '.navbar-toggler', group: '.ph-fe-navbar', panel: '.navbar-collapse', indicator: '.ph-fe-toggle-icon' };
		const item = doc.querySelector(selector[targets.style] || '[data-side-id="' + CSS.escape(targets.style) + '"]');
		if (item) item.dataset.simulate = state;
	}

	function showTarget(tab, key, section) {
		if (key && key !== 'motion') {
			targets[tab] = key;
			if (key !== 'indicator') {
				const other = tab === 'layout' ? 'style' : 'layout';
				targets[other] = key;
				render(other);
			}
		}
		selectInspectorTab(tab);
		render(tab);
		const panel = panels[tab];
		panel.open = true;
		for (const group of panel.querySelectorAll('.design-section')) {
			if (section && section === group.firstChild.textContent) group.open = true;
		}
		const scroll = panel.closest('.inspector-content');
		const toolbar = panel.closest('[data-inspector-panel]').querySelector('.menu-toolbar, .inspector-toolbar');
		scroll.scrollTop += panel.getBoundingClientRect().top - toolbar.getBoundingClientRect().bottom;
		simulate();
	}

	function selectElement(event) {
		if (!inspect.checked || !event.target.closest('.ph-fe-header')) return;
		event.preventDefault();
		event.stopImmediatePropagation();
		const el = event.target;
		const item = el.closest('[data-frontend-menu-parent]');
		if (item && el.closest('.ph-fe-dropdown-menu')) {
			selectInspectorTab('menu');
			const parent = document.getElementById('menuParent');
			parent.value = item.dataset.frontendMenuParent;
			parent.dispatchEvent(new Event('change'));
			const icon = el.closest('.ph-fe-mega-media, .ph-fe-featured-media, .ph-fe-bootstrap-icon-slot, .ph-fe-submenu-icon');
			showTarget('menu', null, icon ? 'Icon & image' : 'Menu item');
			const field = panels.menu.querySelector(icon ? '#design-menu-icon_size' : '#design-menu-item_padding');
			field?.scrollIntoView({ block: 'center' });
			return;
		}
		const button = el.closest('[data-side-id]');
		const target = button?.dataset.sideId || [
			['.ph-fe-toggle-icon', 'indicator'], ['.ph-fe-brand', 'brand'], ['.navbar-toggler', 'toggle'],
			['.ph-fe-link', 'links'], ['.ph-fe-navbar', 'group'], ['.navbar-collapse', 'panel']
		].find(([selector]) => el.closest(selector))?.[1] || 'container';
		showTarget('style', target, 'Colors');
	}

	function checkRoom(doc) {
		const header = doc.querySelector('.ph-fe-header');
		if (!header) return;
		const reduced = header.querySelector('[data-reduced-columns]');
		const narrow = header.dataset.navDevice && header.dataset.navDevice !== device;
		const overflow = header.scrollWidth > header.clientWidth + 1;
		warning.textContent = reduced ? 'Fewer columns to fit available space' : narrow ? 'Navigation collapsed to fit'
			: overflow ? 'Header exceeds the viewport' : '';
	}

	function exitInspection(event) {
		if (event.key === 'Escape' && inspect.checked) {
			inspect.checked = false;
			previewTools();
		}
	}

	function previewTools() {
		const doc = page.contentDocument;
		if (!doc) return;
		let css = doc.getElementById('inspectStyles');
		if (!css) {
			css = doc.createElement('style');
			css.id = 'inspectStyles';
			doc.head.append(css);
			doc.addEventListener('click', selectElement, true);
			doc.addEventListener('keydown', exitInspection, true);
			const measure = () => requestAnimationFrame(() => checkRoom(doc));
			new MutationObserver(measure).observe(doc.body, {
				subtree: true, attributes: true, attributeFilter: ['data-reduced-columns', 'data-nav-device']
			});
			doc.defaultView.addEventListener('resize', measure);
			doc.addEventListener('shown.bs.dropdown', measure);
		}
		checkRoom(doc);
		const accent = getComputedStyle(editor).getPropertyValue('--editor-accent').trim() || '#6756d7';
		css.textContent = (inspect.checked ? '.ph-fe-header :is(.ph-fe-link,.ph-fe-side-button,.ph-fe-brand,.navbar-toggler,.ph-fe-mega-item,.ph-fe-bootstrap-item,.ph-fe-submenu-icon):hover{outline:2px solid ' + accent + ';outline-offset:2px;cursor:crosshair}' : '')
			+ (backdrop.value ? '.header-preview-hero{background:' + backdrop.value + '!important}' : '');
		simulate();
	}

	for (const [tab, name] of Object.entries(titles)) {
		const panel = panels[tab] = node('details', 'design-inspector');
		const summary = node('summary', 'header-setting-summary', name);
		const control = node('label', 'design-device', 'Device');
		const trigger = node('span', 'design-device-icon');
		const icon = node('i');
		icon.setAttribute('aria-hidden', 'true');
		const picker = deviceSelects[tab] = controls.deviceMode.cloneNode(true);
		picker.removeAttribute('id');
		picker.className = 'design-device-select';
		picker.setAttribute('aria-label', name + ' device');
		picker.onchange = () => editor.querySelector('[data-preview-device="' + picker.value + '"]').click();
		trigger.append(icon, picker);
		control.append(trigger);
		panel.append(summary, control, node('div', 'design-body'));
		panel.addEventListener('toggle', simulate);

		if (tab === 'menu') document.getElementById('menuSettings').prepend(panel);
		else if (tab === 'layout') patterns.after(panel);
		else editor.querySelector('[data-inspector-panel="' + tab + '"] .inspector-toolbar').after(panel);
		render(tab);
	}
	editor.addEventListener('header-navigation:change', () => {
		if (device === controls.deviceMode.value) return;
		device = controls.deviceMode.value;
		for (const tab of Object.keys(panels)) render(tab);
	});
	editor.addEventListener('header-navigation:menu-sync', () => {
		if (menuDraft !== menu.responsive() || dropdownModel !== menu.model()) render('menu');
	});
	editor.addEventListener('header-navigation:rendered', e => {
		const next = new Map([...e.detail.querySelectorAll('[data-side-id]')].map(el => [el.dataset.sideId, el.textContent.trim()]));
		if (e.detail.hasAttribute('data-header-navigation') && JSON.stringify([...next]) !== JSON.stringify([...buttons])) {
			buttons.clear();
			next.forEach((value, key) => buttons.set(key, value));
			render('layout');
			render('style');
		}
		requestAnimationFrame(previewTools);
	});
	editor.addEventListener('header-navigation:tab-selected', simulate);
	editor.addEventListener('header-navigation:reset-preview', () => {
		phase = '';
		state = 'normal';
		render('layout');
		render('style');
		simulate();
	});
	editor.addEventListener('header-navigation:saved', clearUndo);
	page.addEventListener('load', previewTools);
	inspect.addEventListener('change', previewTools);
	backdrop.addEventListener('change', previewTools);
	document.addEventListener('keydown', exitInspection);
	if (location.hash !== '#sidemenus') panels.layout.open = true;
	window.headerDesignInspector = { reset, showTarget, fieldLabel, buttons };
})();
