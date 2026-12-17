(async function () {
	'use strict';
	console.log('[PB] app.js loaded v3-refactor - ' + new Date().toISOString());

	// Pola dari builder lama yang sudah terbukti bekerja:
	// 1. Sidebar: <draggable pull="clone" put=false :clone="cloneItem">
	// 2. Canvas root: <draggable group="pb-root">
	// 3. Container children: <draggable group="{name:'pb-container', put:...}" @add="onAddContainer">
	// 4. Flexbox memakai node.children; Grid memakai column slots dengan col.children.
	// 5. TIDAK ADA native drag event di node canvas
	// Testing

	const { createApp, ref, computed, defineAsyncComponent, watch, onMounted, onBeforeUnmount, nextTick } = Vue;
	const draggable = window.vuedraggable;
	const loader    = window['vue3-sfc-loader'];
	const widgetRegistry = window.PageBuilderElementorV24Widgets || null;
	function moduleDefinition(type) {
		return widgetRegistry?.get(String(type || '').trim()) || null;
	}
	function moduleCapabilities(type) {
		const capabilities = moduleDefinition(type)?.capabilities;
		return Array.isArray(capabilities) ? capabilities : [];
	}
	function hasModuleCapability(type, capability) {
		return moduleCapabilities(type).includes(capability);
	}
	function moduleTypeForCapability(capability) {
		return widgetRegistry?.all().find((definition) => moduleCapabilities(definition.type).includes(capability))?.type || '';
	}
	function defaultContainerType() { return moduleTypeForCapability('structure-container'); }
	function defaultGridType() { return moduleTypeForCapability('structure-grid'); }
	const LEFT_SIDEBAR_COLLAPSED_STORAGE_KEY = 'phoenix.pagebuilder.v24.leftCollapsed';
	function readLeftSidebarCollapsedPreference() {
		try {
			return window.localStorage.getItem(LEFT_SIDEBAR_COLLAPSED_STORAGE_KEY) === '1';
		} catch (_) {
			return false;
		}
	}
	function writeLeftSidebarCollapsedPreference(collapsed) {
		try {
			window.localStorage.setItem(LEFT_SIDEBAR_COLLAPSED_STORAGE_KEY, collapsed ? '1' : '0');
		} catch (_) {
			// Storage may be unavailable in private or restricted browser contexts.
		}
	}

	const sfcOptions = {
		moduleCache: { vue: Vue },
		getFile(url) {
			const requestUrl = url + (url.includes('?') ? '&' : '?') + 'pbv=20260802-tabs-ui-2';
			return fetch(requestUrl, { cache: 'no-store' }).then(r => {
				if (!r.ok) throw new Error(url);
				return r.text();
			});
		},
		addStyle(css) {
			const s = Object.assign(document.createElement('style'), { textContent: css });
			document.head.insertBefore(s, document.head.querySelector('style'));
		},
		log(type, msg, detail) {
			const writer = typeof console[type] === 'function' ? console[type] : console.log;
			if (detail === undefined) writer.call(console, msg);
			else writer.call(console, msg, detail);
		},
	};
	const _sfcModulePromises = {};
	const _sfcResolvedModules = {};
	function loadSfcModule(path) {
		if (!_sfcModulePromises[path]) {
			_sfcModulePromises[path] = loader.loadModule(path, sfcOptions)
				.then(component => {
					_sfcResolvedModules[path] = component;
					return component;
				})
				.catch(error => {
					delete _sfcModulePromises[path];
					throw error;
				});
		}
		return _sfcModulePromises[path];
	}

	const sharedControlPaths = Object.freeze({
		advanced: '/pagebuilder-elementor/v2.4/shared-assets/advanced.vue',
		typography: '/pagebuilder-elementor/v2.4/shared-assets/typography.vue',
		link: '/pagebuilder-elementor/v2.4/shared-assets/link.vue',
		dynamicTag: '/pagebuilder-elementor/v2.4/shared-assets/dynamic-tag.vue',
		cssFilter: '/pagebuilder-elementor/v2.4/shared-assets/css-filter.vue',
		textStroke: '/pagebuilder-elementor/v2.4/shared-assets/text-stroke.vue',
		textShadow: '/pagebuilder-elementor/v2.4/shared-assets/text-shadow.vue',
		gridColumnStyle: '/pagebuilder-elementor/v2.4/shared-assets/grid-column-style.vue',
	});
	const WidgetAdvancedControls = defineAsyncComponent(() => loadSfcModule(sharedControlPaths.advanced));
	const TypographyControl = defineAsyncComponent(() => loadSfcModule(sharedControlPaths.typography));
	const LinkControl = defineAsyncComponent(() => loadSfcModule(sharedControlPaths.link));
	const DynamicTagControl = defineAsyncComponent(() => loadSfcModule(sharedControlPaths.dynamicTag));
	const CssFilterControl = defineAsyncComponent(() => loadSfcModule(sharedControlPaths.cssFilter));
	const TextStrokeControl = defineAsyncComponent(() => loadSfcModule(sharedControlPaths.textStroke));
	const TextShadowControl = defineAsyncComponent(() => loadSfcModule(sharedControlPaths.textShadow));
	const GridColumnStyleControls = defineAsyncComponent(() => loadSfcModule(sharedControlPaths.gridColumnStyle));

	const WidgetSettingsLoading = {
		name: 'WidgetSettingsLoading',
		template: `
			<div class="pb-widget-settings-loading" role="status" aria-live="polite">
				<span class="pb-widget-settings-loading__spinner" aria-hidden="true"></span>
				<span>Loading widget settings...</span>
			</div>
		`,
	};
	const WidgetSettingsError = {
		name: 'WidgetSettingsError',
		template: `
			<div class="pb-widget-settings-error" role="alert">
				<i class="bi bi-exclamation-circle" aria-hidden="true"></i>
				<span>Unable to load widget settings.</span>
			</div>
		`,
	};

	const _wcache = {};
	function loadWidget(type) {
		if (!_wcache[type]) {
			const path = widgetRegistry?.get(type)?.canvas;
			_wcache[type] = path
				? defineAsyncComponent(() => loadSfcModule(path))
				: { template: '<div style="color:red">??' + type + '</div>' };
		}
		return _wcache[type];
	}

	const _settingsCache = {};
	function loadWidgetSettings(type) {
		const path = widgetRegistry?.get(type)?.settings;
		if (!_settingsCache[type]) {
			_settingsCache[type] = path
				? defineAsyncComponent({
					loader: () => loadSfcModule(path),
					loadingComponent: WidgetSettingsLoading,
					errorComponent: WidgetSettingsError,
					delay: 0,
				})
				: { template: '<div class="pb-form-note">Settings module is unavailable for this widget.</div>' };
		}
		return _settingsCache[type];
	}

	function warmWidgetModules(type) {
		const definition = widgetRegistry?.get(type);
		const paths = [definition?.canvas, definition?.settings].filter(Boolean);
		paths.forEach(path => {
			if (_sfcResolvedModules[path]) return;
			loadSfcModule(path).catch(() => {});
		});
	}

	function hasRegisteredWidget(type) {
		return !!widgetRegistry?.get(type);
	}

	function nodeContainsDescendantId(node, id) {
		const targetId = String(id || '').trim();
		if (!node || !targetId) return false;
		const lists = [
			node.children,
			...(Array.isArray(node.columns) ? node.columns.map(column => column && column.children) : []),
			...(Array.isArray(node.tabItems) ? node.tabItems.map(item => item && item.children) : []),
			...(Array.isArray(node.accordionItems) ? node.accordionItems.map(item => item && item.children) : []),
		];
		return lists.some(list => Array.isArray(list) && list.some(child => child && (child.id === targetId || nodeContainsDescendantId(child, targetId))));
	}

	// V24_CONTEXT_TARGET_HELPERS_START
	function contextTargetNode(target) {
		return target && ['gridColumn', 'formField'].includes(target.kind) ? target.node : target;
	}
	function isContextMenuClickInsideMenu(event) {
		return !!event?.target?.closest?.('.pb-context-menu');
	}
	function resolveContextMenuTarget(event, target) {
		if (target?.kind === 'gridColumn' || target?.kind === 'formField') return target;
		const node = contextTargetNode(target);
		if (!node || !hasModuleCapability(node.type, 'form-fields')) return target;
		const itemElement = event?.target?.closest?.('[data-form-item-id]') || null;
		const fieldElement = event?.target?.closest?.('[data-pro-form-field]')
			|| itemElement?.querySelector?.('[data-pro-form-field]')
			|| null;
		if (!fieldElement && !itemElement) return target;
		const ownerElement = itemElement?.closest?.('[data-node-id]') || fieldElement?.closest?.('[data-node-id]');
		const ownerId = String(ownerElement?.dataset?.nodeId || '').trim();
		if (ownerId && ownerId !== String(node.id)) return target;
		const fieldId = String(fieldElement?.dataset?.proFormField || '').trim();
		const itemId = String(itemElement?.dataset?.formItemId
			|| fieldElement?.closest?.('[data-form-item-id]')?.dataset?.formItemId
			|| '').trim();
		if (!fieldId && !itemId) return target;
		return { kind: 'formField', node, fieldId, itemId };
	}
	function findFormFieldRecord(node, target = {}) {
		const itemId = String(target.itemId || '').trim();
		const fieldId = String(target.fieldId || '').trim();
		for (const step of node?.settings?.rowGrid?.steps || []) {
			for (const row of step?.rows || []) {
				for (const column of row?.columns || []) {
					const index = (column?.items || []).findIndex((item) => item?.kind === 'field' && (
						(itemId && String(item.id) === itemId)
						|| (fieldId && String(item.field?.id) === fieldId)
					));
					if (index >= 0) return { step, row, column, item: column.items[index], index };
				}
			}
		}
		return null;
	}
	// V24_CONTEXT_TARGET_HELPERS_END

	function uid(p)       { return p + '_' + Math.random().toString(36).slice(2, 9); }
	function jclone(v)    { return JSON.parse(JSON.stringify(v)); }
	const CONTEXT_CLIPBOARD_SOURCE = 'phoenix-pagebuilder-v24';
	const CONTEXT_CLIPBOARD_VERSION = 1;
	const CONTEXT_CLIPBOARD_MAX_CHARS = 1024 * 1024;
	const CONTEXT_CLIPBOARD_MAX_NODES = 50;
	// V24_CONTEXT_CLIPBOARD_HELPERS_START
	function contextClipboardPayload(node) {
		return JSON.stringify({
			source: CONTEXT_CLIPBOARD_SOURCE,
			version: CONTEXT_CLIPBOARD_VERSION,
			kind: 'node',
			node,
		});
	}
	function contextClipboardNodeShape(node) {
		return !!node
			&& typeof node === 'object'
			&& typeof node.type === 'string'
			&& node.type.trim().length > 0
			&& !!node.settings
			&& typeof node.settings === 'object'
			&& !Array.isArray(node.settings);
	}
	function parseContextClipboardPayload(raw) {
		const text = String(raw ?? '').trim();
		if (!text) return { nodes: [], reason: 'empty' };
		if (text.length > CONTEXT_CLIPBOARD_MAX_CHARS) return { nodes: [], reason: 'too-large' };
		let parsed;
		try {
			parsed = JSON.parse(text);
		} catch (_) {
			return { nodes: [], reason: 'invalid-json' };
		}
		if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { nodes: [], reason: 'invalid' };
		if (parsed.source !== CONTEXT_CLIPBOARD_SOURCE || Number(parsed.version) !== CONTEXT_CLIPBOARD_VERSION) {
			return { nodes: [], reason: 'unsupported' };
		}
		const nodes = Array.isArray(parsed.nodes) ? parsed.nodes : (parsed.node ? [parsed.node] : []);
		if (!nodes.length || nodes.length > CONTEXT_CLIPBOARD_MAX_NODES || nodes.some((node) => !contextClipboardNodeShape(node))) {
			return { nodes: [], reason: 'invalid' };
		}
		return { nodes, reason: '' };
	}
	// V24_CONTEXT_CLIPBOARD_HELPERS_END
	function isCont(t)    { return hasModuleCapability(t, 'structure-container'); }
	function isGrid(t)    { return hasModuleCapability(t, 'structure-grid'); }
	function isTabs(t)    { return hasModuleCapability(t, 'nested-tabs'); }
	function isAccordion(t) { return hasModuleCapability(t, 'nested-accordion'); }
	function isWgt(t)     { return !isCont(t) && !isGrid(t); }
	function isFormLayoutDrag(value) {
		const group = typeof value === 'string'
			? value
			: value?.options?.group?.name || value?.dataset?.formLayoutGroup || '';
		return String(group).startsWith('pb-form-grid:');
	}
	// V24_CHILD_CONTAINER_HELPERS_START
	function validCanonicalId(value) {
		return /^[A-Za-z0-9_-]+$/.test(String(value || '').trim());
	}

	function createLegacyContainerMigrationState(nodes) {
		const nodeIdCounts = new Map();
		const columnIdCounts = new Map();
		const seen = new WeakSet();
		const visit = (list) => {
			(Array.isArray(list) ? list : []).forEach((node) => {
				if (!node || typeof node !== 'object' || seen.has(node)) return;
				seen.add(node);
				const nodeId = String(node.id || '').trim();
				if (validCanonicalId(nodeId)) nodeIdCounts.set(nodeId, (nodeIdCounts.get(nodeId) || 0) + 1);
				(Array.isArray(node.columns) ? node.columns : []).forEach((column) => {
					const columnId = String(column && column.id || '').trim();
					if (validCanonicalId(columnId)) columnIdCounts.set(columnId, (columnIdCounts.get(columnId) || 0) + 1);
					visit(column && column.children);
				});
				visit(node.children);
				(Array.isArray(node.tabItems) ? node.tabItems : []).forEach((item) => visit(item && item.children));
				(Array.isArray(node.accordionItems) ? node.accordionItems : []).forEach((item) => visit(item && item.children));
			});
		};
		visit(nodes);
		return { nodeIdCounts, columnIdCounts, claimedIds: new Set(), preclaimedIds: new Set(), generated: 0, migrated: false };
	}

	function uniqueCanonicalId(state, base) {
		const safeBase = validCanonicalId(base) ? String(base).trim() : 'node';
		let candidate = safeBase;
		let suffix = 2;
		while (state.claimedIds.has(candidate)) candidate = safeBase + '-' + suffix++;
		state.claimedIds.add(candidate);
		return candidate;
	}

	function uniqueLegacyContainerId(state, base) {
		const safeBase = validCanonicalId(base) ? String(base).trim() : 'container-child';
		let candidate = safeBase;
		let suffix = 2;
		while (state.claimedIds.has(candidate) || state.nodeIdCounts.has(candidate)) candidate = safeBase + '-' + suffix++;
		state.claimedIds.add(candidate);
		state.preclaimedIds.add(candidate);
		return candidate;
	}

	function claimCanonicalNodeId(state, rawId, prefix = 'node') {
		const requested = String(rawId || '').trim();
		if (state.preclaimedIds.has(requested)) {
			state.preclaimedIds.delete(requested);
			return requested;
		}
		if (validCanonicalId(requested) && !state.claimedIds.has(requested)) return uniqueCanonicalId(state, requested);
		state.generated += 1;
		return uniqueCanonicalId(state, prefix + '-' + state.generated);
	}

	function migrateLegacyContainerColumns(node, state, createContainer) {
		if (!node || !isCont(node.type) || (node.settings?.displayType || 'flex') === 'grid' || !Array.isArray(node.columns)) return false;
		const legacyColumns = node.columns;
		const parentId = String(node.id || 'container');
		const existingChildren = Array.isArray(node.children) ? node.children : [];
		const migratedChildren = legacyColumns.map((rawColumn, index) => {
			const column = rawColumn && typeof rawColumn === 'object' ? rawColumn : {};
			const requestedId = String(column.id || '').trim();
			const canReuse = validCanonicalId(requestedId)
				&& (state.columnIdCounts.get(requestedId) || 0) === 1
				&& !state.nodeIdCounts.has(requestedId)
				&& !state.claimedIds.has(requestedId);
			const child = createContainer();
			child.id = uniqueLegacyContainerId(state, canReuse ? requestedId : parentId + '-child-container-' + (index + 1));
			child.type = defaultContainerType() || child.type;
			child.settings = child.settings && typeof child.settings === 'object' ? child.settings : {};
			child.settings.displayType = child.settings.displayType || 'flex';
			child.settings.direction = 'column';
			child.settings.contentWidth = 'full';
			child.settings.containerWidth = String(column.flexBasis || child.settings.containerWidth || '100%');
			child.settings.containerWidthTablet = String(column.flexBasisTablet || child.settings.containerWidthTablet || '');
			child.settings.containerWidthMobile = String(column.flexBasisMobile || child.settings.containerWidthMobile || '');
			child.children = (Array.isArray(column.children) ? column.children : []).filter((nested) => nested && typeof nested === 'object');
			delete child.columns;
			return child;
		});
		node.children = existingChildren.concat(migratedChildren);
		delete node.columns;
		state.migrated = true;
		return true;
	}

	function createChildContainerNode(createContainer, width = '100%', children = []) {
		const child = createContainer();
		child.type = defaultContainerType() || child.type;
		child.settings = child.settings && typeof child.settings === 'object' ? child.settings : {};
		child.settings.displayType = child.settings.displayType || 'flex';
		child.settings.direction = 'column';
		child.settings.contentWidth = 'full';
		child.settings.containerWidth = String(width || '100%');
		child.settings.containerWidthTablet = String(child.settings.containerWidthTablet || '');
		child.settings.containerWidthMobile = String(child.settings.containerWidthMobile || '');
		child.children = Array.isArray(children) ? children : [];
		delete child.columns;
		return child;
	}

	function presetChildContainers(createContainer, preset) {
		const count = Math.max(1, Number(preset && preset.cols) || 1);
		const widths = Array.isArray(preset && preset.flexWidths) ? preset.flexWidths : [];
		const equalWidth = (100 / count).toFixed(4).replace(/0+$/, '').replace(/\.$/, '') + '%';
		return Array.from({ length: count }, (_, index) => createChildContainerNode(createContainer, widths[index] || equalWidth));
	}

	function parseContainerPercent(value) {
		const match = String(value || '').trim().match(/^(\d+(?:\.\d+)?)%$/);
		return match ? Math.max(0, Number(match[1])) : null;
	}

	function formatContainerPercent(value) {
		return (Math.round((Number(value) + Number.EPSILON) * 10) / 10).toFixed(1).replace(/\.0$/, '') + '%';
	}

	function containerWidthKey(device) {
		if (device === 'tablet') return 'containerWidthTablet';
		if (device === 'mobile') return 'containerWidthMobile';
		return 'containerWidth';
	}

	function responsiveContainerWidth(settings, device, fallback = '100%') {
		const source = settings || {};
		if (device === 'mobile') return source.containerWidthMobile || source.containerWidthTablet || source.containerWidth || fallback;
		if (device === 'tablet') return source.containerWidthTablet || source.containerWidth || fallback;
		return source.containerWidth || fallback;
	}

	function containerPercentages(children, device) {
		const list = Array.isArray(children) ? children : [];
		if (!list.length) return [];
		const values = list.map((child) => parseContainerPercent(responsiveContainerWidth(child && child.settings, device, '')));
		const specified = values.reduce((sum, value) => sum + (value == null ? 0 : value), 0);
		const missing = values.filter((value) => value == null).length;
		const share = missing ? Math.max(0, 100 - specified) / missing : 0;
		return values.map((value) => value == null ? share : value);
	}

	function applyAdjacentContainerWidths(children, index, nextPercent, device, options = {}) {
		const list = Array.isArray(children) ? children : [];
		if (index < 0 || index >= list.length - 1) return null;
		const percentages = containerPercentages(list, device);
		const total = percentages[index] + percentages[index + 1];
		const minimum = Math.max(4, Number(options.minPercent) || 4);
		const current = Math.min(Math.max(Number(nextPercent) || 0, minimum), total - minimum);
		const next = total - current;
		list[index].settings[containerWidthKey(device)] = formatContainerPercent(current);
		list[index + 1].settings[containerWidthKey(device)] = formatContainerPercent(next);
		return {
			current: Math.round(current * 10) / 10,
			next: Math.round(next * 10) / 10,
			total: Math.round(total * 10) / 10,
		};
	}

	function appendChildContainer(parent, createContainer) {
		if (!parent || typeof parent !== 'object') return null;
		if (!Array.isArray(parent.children)) parent.children = [];
		const existing = parent.children.filter((child) => child && isCont(child.type));
		const previous = existing.map((child) => parseContainerPercent(child.settings && child.settings.containerWidth));
		const fallback = existing.length ? 100 / existing.length : 100;
		const resolved = previous.map((value) => value == null ? fallback : value);
		const previousTotal = resolved.reduce((sum, value) => sum + value, 0) || 100;
		const newShare = 100 / (existing.length + 1);
		const scale = (100 - newShare) / previousTotal;
		existing.forEach((child, index) => {
			child.settings.containerWidth = formatContainerPercent(resolved[index] * scale);
		});
		const child = createChildContainerNode(createContainer, formatContainerPercent(newShare));
		parent.children.push(child);
		return child;
	}

	function gridColumnStyleDefaults() {
		const defaults = {
			borderType: 'none',
			borderColor: 'transparent',
			borderWidthTop: '0px', borderWidthRight: '0px', borderWidthBottom: '0px', borderWidthLeft: '0px',
			borderRadiusTL: '0px', borderRadiusTR: '0px', borderRadiusBR: '0px', borderRadiusBL: '0px',
			borderWidthLinked: true,
			borderRadiusLinked: true,
			bgType: 'none', bgColor: '#ffffff', bgOpacity: 1,
			bgGradientType: 'linear', bgGradientAngle: 90, bgGradientStart: '#ffffff', bgGradientEnd: '#000000', bgGradientPosition: 50,
			bgImage: '', bgSize: 'cover', bgPosition: 'center center', bgRepeat: 'no-repeat', bgAttachment: 'scroll',
		};
		[
			'borderType', 'borderColor',
			'borderWidthTop', 'borderWidthRight', 'borderWidthBottom', 'borderWidthLeft',
			'borderRadiusTL', 'borderRadiusTR', 'borderRadiusBR', 'borderRadiusBL',
			'bgType', 'bgColor', 'bgOpacity', 'bgGradientType', 'bgGradientAngle', 'bgGradientStart', 'bgGradientEnd', 'bgGradientPosition',
			'bgImage', 'bgSize', 'bgPosition', 'bgRepeat', 'bgAttachment',
		].forEach((key) => {
			defaults[key + 'Tablet'] = '';
			defaults[key + 'Mobile'] = '';
		});
		return defaults;
	}

	function normalizeGridColumnStyle(source, sparse = false) {
		const input = source && typeof source === 'object' && !Array.isArray(source) ? source : {};
		const defaults = gridColumnStyleDefaults();
		const output = sparse ? {} : { ...defaults };
		const borderTypes = ['none', 'solid', 'double', 'dotted', 'dashed', 'groove'];
		const backgroundTypes = ['none', 'color', 'gradient', 'image'];

		Object.keys(defaults).forEach((key) => {
			if (!Object.prototype.hasOwnProperty.call(input, key)) return;
			const raw = input[key];
			if (sparse && (raw === '' || raw === null || raw === undefined)) return;
			if (!sparse && (raw === '' || raw === null || raw === undefined)) {
				output[key] = defaults[key];
				return;
			}
			if (key.startsWith('borderType')) {
				output[key] = borderTypes.includes(String(raw || '').trim().toLowerCase()) ? String(raw).trim().toLowerCase() : (sparse ? 'none' : defaults[key]);
				return;
			}
			if (key.startsWith('bgType')) {
				output[key] = backgroundTypes.includes(String(raw || '').trim().toLowerCase()) ? String(raw).trim().toLowerCase() : (sparse ? 'none' : defaults[key]);
				return;
			}
			if (key.endsWith('Opacity') || key === 'bgOpacity' || key === 'bgOpacityTablet' || key === 'bgOpacityMobile') {
				const opacity = Number(raw);
				output[key] = Number.isFinite(opacity) ? Math.min(1, Math.max(0, opacity)) : (sparse ? 1 : defaults[key]);
				return;
			}
			if (key.startsWith('bgGradientAngle') || key.startsWith('bgGradientPosition')) {
				const numeric = Number(raw);
				output[key] = Number.isFinite(numeric) ? numeric : (sparse ? raw : defaults[key]);
				return;
			}
			output[key] = typeof raw === 'string' ? raw.trim() : raw;
		});

		return output;
	}

	function gridColumnResponsiveValue(source, key, device = 'desktop', fallback = undefined) {
		const settings = source && typeof source === 'object' ? source : {};
		const suffix = device === 'tablet' ? 'Tablet' : (device === 'mobile' ? 'Mobile' : '');
		const responsive = settings[key + suffix];
		if (responsive !== '' && responsive !== null && responsive !== undefined) return responsive;
		const base = settings[key];
		return base !== '' && base !== null && base !== undefined ? base : fallback;
	}

	function reconcileGridColumnStyles(node, trackCount) {
		if (!node || typeof node !== 'object') return [];
		const count = Math.min(12, Math.max(1, Math.floor(Number(trackCount) || 1)));
		const current = Array.isArray(node.columnStyles) ? node.columnStyles : [];
		node.columnStyles = Array.from({ length: count }, (_, index) => normalizeGridColumnStyle(current[index], false));
		return node.columnStyles;
	}

	function resolveGridColumnStyle(trackStyle, cellOverrides, device = 'desktop') {
		const track = normalizeGridColumnStyle(trackStyle, false);
		const cell = normalizeGridColumnStyle(cellOverrides, true);
		const defaults = gridColumnStyleDefaults();
		const baseKeys = Object.keys(defaults).filter((key) => !key.endsWith('Tablet') && !key.endsWith('Mobile'));
		const resolved = {};

		baseKeys.forEach((key) => {
			const cellValue = gridColumnResponsiveValue(cell, key, device, undefined);
			resolved[key] = cellValue === undefined ? gridColumnResponsiveValue(track, key, device, defaults[key]) : cellValue;
		});

		return resolved;
	}

	function resetGridColumnStyleOverrides(cell) {
		if (!cell || typeof cell !== 'object') return;
		cell.styleOverrides = {};
	}

	function gridColumnCountForNode(node) {
		const settings = node && node.settings && typeof node.settings === 'object' ? node.settings : {};
		const raw = isCont(node && node.type) && (settings.displayType || 'flex') === 'grid'
			? settings.gridColumns
			: settings.columns;
		return Math.min(12, Math.max(1, Math.floor(Number(raw) || 1)));
	}

	function gridColumnStyleSafeMediaUrl(value) {
		const url = String(value == null ? '' : value).trim();
		if (!url || /[\u0000-\u001f\u007f"'()]/.test(url) || /^(?:javascript|vbscript|data):/i.test(url) || url.startsWith('//')) return '';
		return /^(?:https?:\/\/|\/)/i.test(url) ? url : '';
	}

	function gridColumnStyleSafeColor(value, fallback = 'transparent') {
		const color = String(value == null ? '' : value).trim();
		if (!color || /[;{}]/.test(color)) return fallback;
		return /^(?:#[0-9a-f]{3,8}|(?:rgb|rgba|hsl|hsla)\([^(){};]+\)|[a-z]+)$/i.test(color) ? color : fallback;
	}

	function gridColumnStyleToCss(style) {
		const source = style && typeof style === 'object' ? style : gridColumnStyleDefaults();
		const borderType = ['none', 'solid', 'double', 'dotted', 'dashed', 'groove'].includes(String(source.borderType || '').toLowerCase())
			? String(source.borderType).toLowerCase()
			: 'none';
		const css = {
			boxSizing: 'border-box',
			borderStyle: borderType,
			borderWidth: borderType === 'none' ? '0' : [source.borderWidthTop, source.borderWidthRight, source.borderWidthBottom, source.borderWidthLeft].map((value) => cssSize(value, '0')).join(' '),
			borderRadius: [source.borderRadiusTL, source.borderRadiusTR, source.borderRadiusBR, source.borderRadiusBL].map((value) => cssSize(value, '0')).join(' '),
		};
		if (borderType !== 'none') css.borderColor = gridColumnStyleSafeColor(source.borderColor, 'transparent');

		if (source.bgType === 'color') {
			css.backgroundColor = colorWithOpacity(gridColumnStyleSafeColor(source.bgColor, '#ffffff'), source.bgOpacity == null ? 1 : source.bgOpacity);
			css['--pb-grid-column-background'] = css.backgroundColor;
		} else if (source.bgType === 'gradient') {
			const start = gridColumnStyleSafeColor(source.bgGradientStart, '#ffffff');
			const end = gridColumnStyleSafeColor(source.bgGradientEnd, '#000000');
			const position = Number(source.bgGradientPosition == null ? 50 : source.bgGradientPosition);
			css.backgroundImage = source.bgGradientType === 'radial'
				? 'radial-gradient(circle, ' + start + ' 0%, ' + end + ' ' + position + '%)'
				: 'linear-gradient(' + (Number(source.bgGradientAngle) || 90) + 'deg, ' + start + ' 0%, ' + end + ' ' + position + '%)';
			css['--pb-grid-column-background'] = css.backgroundImage;
		} else if (source.bgType === 'image') {
			const imageUrl = gridColumnStyleSafeMediaUrl(source.bgImage);
			if (imageUrl) {
				css.backgroundImage = 'url("' + imageUrl + '")';
				css.backgroundSize = source.bgSize === 'stretch' ? '100% 100%' : (source.bgSize || 'cover');
				css.backgroundPosition = source.bgPosition || 'center center';
				css.backgroundRepeat = source.bgRepeat || 'no-repeat';
				css.backgroundAttachment = source.bgAttachment || 'scroll';
				css['--pb-grid-column-background'] = css.backgroundImage;
				css['--pb-grid-column-background-size'] = css.backgroundSize;
				css['--pb-grid-column-background-position'] = css.backgroundPosition;
				css['--pb-grid-column-background-repeat'] = css.backgroundRepeat;
				css['--pb-grid-column-background-attachment'] = css.backgroundAttachment;
			}
		}

		return css;
	}

	function gridSlotCount(columns, rows) {
		const columnCount = Math.min(12, Math.max(1, Math.floor(Number(columns) || 1)));
		const rowMatch = String(rows == null ? '' : rows).trim().match(/^(\d+)/);
		const rowCount = Math.min(12, Math.max(1, Math.floor(Number(rowMatch && rowMatch[1]) || 1)));
		return columnCount * rowCount;
	}

	function nodeHasNestedContent(node) {
		if (!node || typeof node !== 'object') return false;
		if (Array.isArray(node.children) && node.children.length) return true;
		if (Array.isArray(node.columns) && node.columns.some((column) => Array.isArray(column && column.children) && column.children.length)) return true;
		if (Array.isArray(node.tabItems) && node.tabItems.some((item) => Array.isArray(item && item.children) && item.children.length)) return true;
		if (Array.isArray(node.accordionItems) && node.accordionItems.some((item) => Array.isArray(item && item.children) && item.children.length)) return true;
		return false;
	}

	function gridColumnTrackRemovalImpact(node, trackIndex) {
		const settings = node && node.settings && typeof node.settings === 'object' ? node.settings : {};
		const isContainerGrid = isCont(node && node.type)
			&& (settings.displayType || 'flex') === 'grid';
		const rawColumns = isContainerGrid ? settings.gridColumns : settings.columns;
		const columnCount = Math.min(12, Math.max(1, Math.floor(Number(rawColumns) || 1)));
		const rowMatch = String(settings.gridRows == null ? '' : settings.gridRows).trim().match(/^(\d+)/);
		const rowCount = Math.min(12, Math.max(1, Math.floor(Number(rowMatch && rowMatch[1]) || 1)));
		const safeTrackIndex = Math.floor(Number(trackIndex));
		const canRemove = columnCount > 1 && safeTrackIndex >= 0 && safeTrackIndex < columnCount;
		const columns = Array.isArray(node && node.columns) ? node.columns : [];
		const removedIndexes = canRemove
			? Array.from({ length: rowCount }, (_, rowIndex) => (rowIndex * columnCount) + safeTrackIndex)
				.filter((columnIndex) => columnIndex < columns.length)
			: [];
		const itemCount = removedIndexes.reduce((total, columnIndex) => {
			const children = columns[columnIndex] && Array.isArray(columns[columnIndex].children)
				? columns[columnIndex].children
				: [];
			return total + children.length;
		}, 0);
		return {
			canRemove,
			columnCount,
			rowCount,
			trackIndex: safeTrackIndex,
			removedIndexes,
			itemCount,
		};
	}

	function removeGridColumnTrack(node, trackIndex) {
		const impact = gridColumnTrackRemovalImpact(node, trackIndex);
		if (!impact.canRemove) return false;
		const removedIndexes = new Set(impact.removedIndexes);
		node.columns = (Array.isArray(node.columns) ? node.columns : [])
			.filter((column, columnIndex) => !removedIndexes.has(columnIndex))
			.map((column) => ({
				...(column && typeof column === 'object' ? column : {}),
				styleOverrides: normalizeGridColumnStyle(column && column.styleOverrides, true),
			}));
		if (Array.isArray(node.columnStyles)) node.columnStyles.splice(impact.trackIndex, 1);
		if (!node.settings || typeof node.settings !== 'object') node.settings = {};
		if (isCont(node.type) && (node.settings.displayType || 'flex') === 'grid') {
			node.settings.gridColumns = impact.columnCount - 1;
		} else {
			node.settings.columns = impact.columnCount - 1;
		}
		return true;
	}

	function reconcileGridColumns(node, columns, rows, createColumnId) {
		if (!node || typeof node !== 'object') return [];
		const isValidId = (value) => /^[A-Za-z0-9_-]+$/.test(String(value || '').trim());
		const generateId = typeof createColumnId === 'function'
			? createColumnId
			: () => 'c_' + Math.random().toString(36).slice(2, 9);
		const usedIds = new Set();
		const nextId = (requested) => {
			const raw = String(requested || '').trim();
			if (isValidId(raw) && !usedIds.has(raw)) {
				usedIds.add(raw);
				return raw;
			}
			let generated = '';
			do generated = String(generateId() || '').trim();
			while (!isValidId(generated) || usedIds.has(generated));
			usedIds.add(generated);
			return generated;
		};
		const current = Array.isArray(node.columns) ? node.columns : [];
		let slots = current.map((rawColumn) => {
			const column = rawColumn && typeof rawColumn === 'object' ? rawColumn : {};
			return {
				...column,
				id: nextId(column.id),
				children: Array.isArray(column.children) ? column.children : [],
				styleOverrides: normalizeGridColumnStyle(column.styleOverrides, true),
			};
		});
		const targetCount = gridSlotCount(columns, rows);
		while (slots.length < targetCount) slots.push({ id: nextId(''), children: [], styleOverrides: {} });
		if (slots.length > targetCount) {
			const kept = slots.slice(0, targetCount);
			const finalSlot = kept[targetCount - 1];
			slots.slice(targetCount).forEach((column) => {
				(Array.isArray(column.children) ? column.children : []).forEach((child) => finalSlot.children.push(child));
			});
			slots = kept;
		}
		node.columns = slots;
		return slots;
	}

	function claimCanonicalGridColumnIds(node, state) {
		if (!node || !state || !Array.isArray(node.columns)) return false;
		let changed = false;
		const nextGeneratedId = () => {
			let candidate = 'grid-cell';
			let suffix = 2;
			while (state.claimedIds.has(candidate) || state.nodeIdCounts.has(candidate)) candidate = 'grid-cell-' + suffix++;
			state.claimedIds.add(candidate);
			return candidate;
		};
		node.columns = node.columns.map((rawColumn) => {
			const column = rawColumn && typeof rawColumn === 'object' ? rawColumn : {};
			const requested = String(column.id || '').trim();
			const canReuse = validCanonicalId(requested)
				&& (state.columnIdCounts.get(requested) || 0) === 1
				&& !state.nodeIdCounts.has(requested)
				&& !state.claimedIds.has(requested);
			const id = canReuse ? requested : nextGeneratedId();
			if (canReuse) state.claimedIds.add(id);
			if (id !== requested) changed = true;
			return { ...column, id, children: Array.isArray(column.children) ? column.children : [] };
		});
		if (changed) state.migrated = true;
		return changed;
	}

	function gridColumnHasContent(column, ignoreNodeId) {
		const ignored = String(ignoreNodeId || '').trim();
		return (Array.isArray(column && column.children) ? column.children : [])
			.some((child) => child && (!ignored || String(child.id || '') !== ignored));
	}

	function isGridColumnLockedSequentially(node, columnOrIndex, ignoreNodeId) {
		const columns = Array.isArray(node && node.columns) ? node.columns : [];
		const requestedId = columnOrIndex && typeof columnOrIndex === 'object' ? String(columnOrIndex.id || '') : '';
		const index = requestedId
			? columns.findIndex((column) => String(column && column.id || '') === requestedId)
			: Number(columnOrIndex);
		if (!Number.isFinite(index) || index <= 0 || index >= columns.length) return false;
		if (gridColumnHasContent(columns[index], ignoreNodeId)) return false;
		return columns.slice(0, index).some((column) => !gridColumnHasContent(column, ignoreNodeId));
	}

	function moveLooseGridChildrenIntoColumns(node) {
		const looseChildren = Array.isArray(node && node.children) ? node.children : [];
		const columns = Array.isArray(node && node.columns) ? node.columns : [];
		if (!looseChildren.length || !columns.length) return false;
		looseChildren.forEach((child, index) => {
			const column = columns[Math.min(index, columns.length - 1)];
			const isFlexChildContainer = child
				&& isCont(child.type)
				&& (child.settings?.displayType || 'flex') === 'flex';
			if (isFlexChildContainer && !column.children.length && !column.flexSourceContainer) {
				const sourceContainer = { ...child };
				delete sourceContainer.children;
				delete sourceContainer.columns;
				column.flexSourceContainer = sourceContainer;
				(Array.isArray(child.children) ? child.children : []).forEach((nested) => column.children.push(nested));
				return;
			}
			column.children.push(child);
		});
		node.children = [];
		return true;
	}

	function restoreGridColumnsAsFlexChildren(node, createContainer, prepareChild) {
		const columns = Array.isArray(node && node.columns) ? node.columns : [];
		if (!columns.length || typeof createContainer !== 'function') return false;
		const width = formatContainerPercent(100 / columns.length);
		const converted = columns.map((column) => {
			const contents = Array.isArray(column && column.children) ? column.children : [];
			const source = column && column.flexSourceContainer;
		if (source && isCont(source.type)) {
				return { ...source, children: contents };
			}
			if (contents.length === 1 && isCont(contents[0]?.type)) return contents[0];
			const child = createChildContainerNode(createContainer, width, contents);
			if (typeof prepareChild === 'function') prepareChild(child);
			return child;
		});
		node.children = (Array.isArray(node.children) ? node.children : []).concat(converted);
		delete node.columns;
		return true;
	}

	function canMoveNodeIntoContainer(draggedNode, targetNodeId) {
		const target = String(targetNodeId || '').trim();
		if (!draggedNode || !target) return true;
		if (String(draggedNode.id || '') === target) return false;
		const lists = [
			draggedNode.children,
			...(Array.isArray(draggedNode.columns) ? draggedNode.columns.map((column) => column && column.children) : []),
			...(Array.isArray(draggedNode.tabItems) ? draggedNode.tabItems.map((item) => item && item.children) : []),
			...(Array.isArray(draggedNode.accordionItems) ? draggedNode.accordionItems.map((item) => item && item.children) : []),
		];
		return !lists.some((list) => (Array.isArray(list) ? list : []).some((child) => child && !canMoveNodeIntoContainer(child, target)));
	}

	function nestedOwnerBlocksAncestorCapture(fromDropzone, targetDropzone, originalEvent) {
		if (!fromDropzone || !targetDropzone || !originalEvent) return false;
		const owner = typeof fromDropzone.closest === 'function'
			? fromDropzone.closest('.pb-node[data-node-type="tabs"], .pb-node[data-node-type="accordion"]')
			: null;
		if (!owner || typeof targetDropzone.contains !== 'function' || !targetDropzone.contains(owner)) return false;
		const point = originalEvent.touches?.[0] || originalEvent.changedTouches?.[0] || originalEvent;
		const x = Number(point.clientX);
		const y = Number(point.clientY);
		if (!Number.isFinite(x) || !Number.isFinite(y) || typeof owner.getBoundingClientRect !== 'function') return false;
		const rect = owner.getBoundingClientRect();
		return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
	}

	function canonicalLayoutForSave(nodes) {
		if (!Array.isArray(nodes)) return [];
		const visit = (list) => (Array.isArray(list) ? list : []).map((node) => {
			if (!node || typeof node !== 'object') return node;
				const isContainerGrid = isCont(node.type)
				&& (node.settings?.displayType || 'flex') === 'grid';
				if (isCont(node.type) && !isContainerGrid) delete node.columns;
			if (Array.isArray(node.children)) node.children = visit(node.children);
			if (Array.isArray(node.columns)) {
				node.columns = node.columns.map((column) => ({
					...(column && typeof column === 'object' ? column : {}),
					styleOverrides: normalizeGridColumnStyle(column && column.styleOverrides, true),
					children: visit(column && column.children),
				}));
			}
			['tabItems', 'accordionItems'].forEach((key) => {
				if (!Array.isArray(node[key])) return;
				node[key] = node[key].map((item) => {
					if (item && typeof item === 'object' && Array.isArray(item.children)) item.children = visit(item.children);
					return item;
				});
			});
			return node;
		});
		return visit(JSON.parse(JSON.stringify(nodes)));
	}

	function normalizeLegacyContainerSnapshot(nodes, createContainer) {
		const migrationState = createLegacyContainerMigrationState(nodes);
		const normalize = (list) => (Array.isArray(list) ? list : [])
			.filter((node) => node && typeof node === 'object')
			.map((rawNode) => {
				const node = structuredClone(rawNode);
				node.id = claimCanonicalNodeId(migrationState, node.id, 'node');
				const isContainerGrid = isCont(node.type)
					&& (node.settings?.displayType || 'flex') === 'grid';
				if (isCont(node.type) && !isContainerGrid) {
					migrateLegacyContainerColumns(node, migrationState, createContainer);
				}
				if (isContainerGrid || isGrid(node.type)) {
					const previousCount = Array.isArray(node.columns) ? node.columns.length : 0;
					claimCanonicalGridColumnIds(node, migrationState);
					const columnCount = isContainerGrid ? (node.settings?.gridColumns || 3) : (node.settings?.columns || 3);
					const rowCount = node.settings?.gridRows || 1;
					reconcileGridColumns(node, columnCount, rowCount, () => uniqueCanonicalId(migrationState, 'grid-cell'));
					if (moveLooseGridChildrenIntoColumns(node) || node.columns.length !== previousCount) migrationState.migrated = true;
				}
				if (Array.isArray(node.children)) node.children = normalize(node.children);
				if (Array.isArray(node.columns)) {
					node.columns = node.columns.map((column) => ({
					...(column && typeof column === 'object' ? column : {}),
					children: normalize(column && column.children),
				}));
				}
				['tabItems', 'accordionItems'].forEach((key) => {
					if (!Array.isArray(node[key])) return;
					node[key] = node[key].map((item) => ({
						...(item && typeof item === 'object' ? item : {}),
						children: normalize(item && item.children),
					}));
				});
				return node;
			});
		return { nodes: normalize(nodes), migrationState };
	}
	// V24_CHILD_CONTAINER_HELPERS_END
	// V24_CONTEXTUAL_PROPERTY_HELPERS_START
	function propertyTabsForNodeType(type) {
		const definition = moduleDefinition(type);
		if (definition?.advanced?.profile === 'layout') {
			return [
				{ id: 'layout', label: 'Layout' },
				{ id: 'style', label: 'Style' },
				{ id: 'advanced', label: 'Advanced' },
			];
		}
		if (hasModuleCapability(type, 'content-only-settings')) {
			return [
				{ id: 'content', label: 'Content' },
				{ id: 'advanced', label: 'Advanced' },
			];
		}
		return [
			{ id: 'content', label: 'Content' },
			{ id: 'style', label: 'Style' },
			{ id: 'advanced', label: 'Advanced' },
		];
	}
	function propertyKindForNodeType(type) {
		if (isCont(type)) return 'Container';
		if (isGrid(type)) return 'Grid';
		return 'Widget';
	}
	function resetPropertiesPanelScroll(doc = document) {
		const panel = doc.querySelector('.side-panel.left-panel .panel-body');
		if (panel) panel.scrollTop = 0;
	}
	// V24_CONTEXTUAL_PROPERTY_HELPERS_END
	function normalizeVideoSourceType(value) {
		const raw = String(value || '').trim().toLowerCase();
		if (raw === 'file') return 'self_hosted';
		return ['youtube', 'vimeo', 'dailymotion', 'self_hosted', 'videopress'].includes(raw) ? raw : 'youtube';
	}
	function isHostedVideoSourceType(value) {
		const source = normalizeVideoSourceType(value);
		return source === 'self_hosted' || source === 'videopress';
	}
	const FONT_AWESOME_5_ICON_METADATA_URL = '/assets/plugins/fontawesome/5.15.3/metadata/icons.json';
	const FONT_AWESOME_5_ICON_GROUPS = Object.freeze([
		{ key: 'all', label: 'All Icons', style: null, icon: 'fas fa-bars' },
		{ key: 'regular', label: 'Font Awesome - Regular', style: 'regular', icon: 'far fa-image' },
		{ key: 'solid', label: 'Font Awesome - Solid', style: 'solid', icon: 'fas fa-star' },
		{ key: 'brands', label: 'Font Awesome - Brands', style: 'brands', icon: 'fab fa-font-awesome-flag' },
		{ key: 'light', label: 'Font Awesome - Light', style: 'light', icon: 'fal fa-star' },
		{ key: 'duotone', label: 'Font Awesome - Duotone', style: 'duotone', icon: 'fad fa-star' },
	]);
	const FONT_AWESOME_5_STYLE_LABELS = Object.freeze({
		regular: 'Regular',
		solid: 'Solid',
		brands: 'Brands',
		light: 'Light',
		duotone: 'Duotone',
	});
	const ICON_WIDGET_VIEW_OPTIONS = Object.freeze([
		{ value: 'default', label: 'Default' },
		{ value: 'stacked', label: 'Stacked' },
		{ value: 'framed', label: 'Framed' },
	]);
	const ICON_WIDGET_SHAPE_OPTIONS = Object.freeze([
		{ value: 'circle', label: 'Circle' },
		{ value: 'rounded', label: 'Rounded' },
		{ value: 'square', label: 'Square' },
	]);
	const TABS_WIDGET_BREAKPOINT_OPTIONS = Object.freeze([
		{ value: 'none', label: 'None' },
		{ value: 'mobile', label: 'Mobile Portrait (>767px)' },
		{ value: 'tablet', label: 'Tablet Portrait (>1024px)' },
	]);
	const TABS_WIDGET_WIDTH_UNITS = Object.freeze(['px', '%']);
	function fontAwesomeStylePrefix(style) {
		if (style === 'brands') return 'fab';
		if (style === 'light') return 'fal';
		if (style === 'duotone') return 'fad';
		if (style === 'solid') return 'fas';
		return 'far';
	}
	function fontAwesomeStyleLabel(style) {
		return FONT_AWESOME_5_STYLE_LABELS[String(style || '').trim().toLowerCase()] || 'Regular';
	}
	function humanizeIconName(name) {
		const raw = String(name || '').trim();
		if (!raw) return 'Star';
		return raw
			.split('-')
			.filter(Boolean)
			.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
			.join(' ');
	}
	function iconWidgetDefaults() {
		return {
			iconStyle: 'regular',
			iconName: 'star',
			iconClass: 'far fa-star',
			view: 'default',
			shape: 'circle',
			link: '',
			openInNewWindow: false,
			nofollow: false,
			attributes: [],
			cssClass: '',
		};
	}
	function parseIconWidgetClassParts(iconClass) {
		const tokens = String(iconClass || '').trim().split(/\s+/).filter(Boolean);
		let style = '';
		let name = '';
		tokens.forEach((token) => {
			if (token === 'fas') style = 'solid';
			else if (token === 'far') style = 'regular';
			else if (token === 'fab') style = 'brands';
			else if (token === 'fal') style = 'light';
			else if (token === 'fad') style = 'duotone';
			else if (token.startsWith('fa-')) name = token.slice(3);
		});
		return { style, name };
	}
	function iconWidgetClassName(style, name) {
		const iconName = String(name || '').trim() || 'star';
		return fontAwesomeStylePrefix(style) + ' fa-' + iconName;
	}
	function normalizeIconWidgetSettings(settings) {
		if (!settings || typeof settings !== 'object') return;
		const defaults = iconWidgetDefaults();
		Object.keys(defaults).forEach((key) => {
			if (settings[key] === undefined) settings[key] = cloneSettingValue(defaults[key]);
		});
		const parsed = parseIconWidgetClassParts(settings.iconClass);
		const style = String(settings.iconStyle || parsed.style || defaults.iconStyle).trim().toLowerCase();
		const allowedStyle = ['regular', 'solid', 'brands', 'light', 'duotone'].includes(style) ? style : defaults.iconStyle;
		const name = String(settings.iconName || parsed.name || defaults.iconName).trim().toLowerCase().replace(/^fa-/, '') || defaults.iconName;
		const view = String(settings.view || defaults.view).trim().toLowerCase();
		const shape = String(settings.shape || defaults.shape).trim().toLowerCase();
		settings.iconStyle = allowedStyle;
		settings.iconName = name;
		settings.iconClass = iconWidgetClassName(allowedStyle, name);
		settings.view = ['default', 'stacked', 'framed'].includes(view) ? view : defaults.view;
		settings.shape = ['circle', 'rounded', 'square'].includes(shape) ? shape : defaults.shape;
		settings.link = String(settings.link || '').trim();
		settings.openInNewWindow = !!settings.openInNewWindow;
		settings.nofollow = !!settings.nofollow;
		settings.attributes = normalizeAttributes(settings.attributes);
		settings.cssClass = String(settings.cssClass || '').trim();
	}
	function normalizeButtonIconSettings(settings) {
		if (!settings || typeof settings !== 'object') return;
		const parsed = parseIconWidgetClassParts(settings.iconClass);
		const rawSource = String(settings.iconSource || '').trim().toLowerCase();
		const rawClass = String(settings.iconClass || '').trim();
		const rawSvg = String(settings.iconSvg || '').trim();
		const source = rawSource === 'svg' && rawSvg.startsWith('<svg')
			? 'svg'
			: (rawSource === 'library' && /^(?:fas|far|fab|fal|fad)\s+fa-[a-z0-9-]+$/i.test(rawClass)
				? 'library'
				: (rawSource === 'none' && rawClass && /^(?:fas|far|fab|fal|fad)\s+fa-[a-z0-9-]+$/i.test(rawClass) ? 'library' : (rawSvg.startsWith('<svg') ? 'svg' : 'none')));
		const style = String(settings.iconStyle || parsed.style || 'regular').trim().toLowerCase();
		const safeStyle = ['regular', 'solid', 'brands', 'light', 'duotone'].includes(style) ? style : 'regular';
		const name = String(settings.iconName || parsed.name || 'star').trim().toLowerCase().replace(/^fa-/, '').replace(/[^a-z0-9-]/g, '') || 'star';
		settings.iconSource = source;
		settings.iconStyle = safeStyle;
		settings.iconName = name;
		settings.iconClass = source === 'library' ? iconWidgetClassName(safeStyle, name) : '';
		settings.iconSvg = source === 'svg' && typeof sanitizeAccordionSvgMarkup === 'function' ? sanitizeAccordionSvgMarkup(rawSvg) : '';
		if (source === 'svg' && !settings.iconSvg) settings.iconSource = 'none';
		settings.buttonIconPosition = ['row', 'row-reverse'].includes(settings.buttonIconPosition) ? settings.buttonIconPosition : 'row';
		['buttonIconSpacing', 'buttonIconSpacingTablet', 'buttonIconSpacingMobile'].forEach((key) => {
			const value = String(settings[key] ?? '').trim();
			settings[key] = value === '' && key !== 'buttonIconSpacing' ? '' : (/^-?\d+(?:\.\d+)?(?:px|em|rem)$/i.test(value) ? value : (key === 'buttonIconSpacing' ? '8px' : ''));
		});
	}
	function buildFontAwesomeIconLibrary(metadata) {
		const out = [];
		if (!metadata || typeof metadata !== 'object') return out;
		Object.entries(metadata).forEach(([name, meta]) => {
			if (!meta || typeof meta !== 'object') return;
			const styles = Array.isArray(meta.styles) ? meta.styles : [];
			styles.forEach((style) => {
				const safeStyle = String(style || '').trim().toLowerCase();
				if (!['regular', 'solid', 'brands', 'light', 'duotone'].includes(safeStyle)) return;
				const safeName = String(name || '').trim().toLowerCase();
				if (!safeName) return;
				const label = String(meta.label || '').trim() || humanizeIconName(safeName);
				out.push({
					id: safeStyle + ':' + safeName,
					style: safeStyle,
					name: safeName,
					label,
					className: iconWidgetClassName(safeStyle, safeName),
					searchText: (label + ' ' + safeName + ' ' + safeStyle).toLowerCase(),
				});
			});
		});
		return out.sort((a, b) => {
			if (a.label === b.label) return a.style.localeCompare(b.style);
			return a.label.localeCompare(b.label);
		});
	}
	function tabsItemDefaults(index = 0) {
		return {
			id: uid('tab'),
			title: 'Tab #' + (index + 1),
			iconSource: 'none',
			iconClass: '',
			iconSvg: '',
			activeIconClass: '',
			cssId: '',
			dynamicBindings: { title: '', cssId: '' },
			children: [],
		};
	}
	function tabsWidgetDefaultItems() {
		return [tabsItemDefaults(0), tabsItemDefaults(1), tabsItemDefaults(2)];
	}
	function tabsWidgetDefaults() {
		return {
			...widgetAdvancedDefaults(),
			direction: 'row',
			directionTablet: '',
			directionMobile: '',
			justify: 'flex-start',
			justifyTablet: '',
			justifyMobile: '',
			alignTitle: 'center',
			alignTitleTablet: '',
			alignTitleMobile: '',
			tabWidth: '',
			tabWidthUnit: 'px',
			horizontalScroll: false,
			horizontalScrollTablet: '',
			horizontalScrollMobile: '',
			breakpoint: 'mobile',
			activeTabId: '',
			tabsGap: '8px', tabsGapTablet: '', tabsGapMobile: '',
			tabsContentDistance: '16px', tabsContentDistanceTablet: '', tabsContentDistanceMobile: '',
			tabsNavBorderType: 'none',
			tabsNavBorderWidth: '0px',
			tabsNavBorderColor: 'transparent',
			tabsNormalTextColor: '#4f5f78',
			tabsNormalTextShadow: 'none', tabsNormalTextStrokeWidth: '0px', tabsNormalTextStrokeColor: '#4f5f78', tabsNormalIconColor: '#4f5f78',
			tabsNormalBackgroundType: 'classic', tabsNormalGradientColorOne: '#f3f5fa', tabsNormalGradientColorTwo: '#ffffff', tabsNormalGradientType: 'linear', tabsNormalGradientAngle: 180, tabsNormalGradientPosition: 'center center',
			tabsNormalBoxShadowEnabled: false, tabsNormalBoxShadowColor: 'rgba(0,0,0,.2)', tabsNormalBoxShadowX: '0px', tabsNormalBoxShadowY: '0px', tabsNormalBoxShadowBlur: '0px', tabsNormalBoxShadowSpread: '0px', tabsNormalBoxShadowInset: false,
			tabsNormalBackgroundColor: '#f3f5fa',
			tabsNormalBorderType: 'solid',
			tabsNormalBorderWidth: '1px',
			tabsNormalBorderColor: '#dde3ef',
			tabsNormalBorderRadius: '0px',
			tabsNormalPadding: '14px 20px',
			tabsHoverTextColor: '#4f5ec9',
			tabsHoverTextShadow: 'none', tabsHoverTextStrokeWidth: '0px', tabsHoverTextStrokeColor: '#4f5ec9', tabsHoverIconColor: '#4f5ec9',
			tabsHoverBackgroundType: 'classic', tabsHoverGradientColorOne: '#eef1ff', tabsHoverGradientColorTwo: '#ffffff', tabsHoverGradientType: 'linear', tabsHoverGradientAngle: 180, tabsHoverGradientPosition: 'center center',
			tabsHoverBoxShadowEnabled: false, tabsHoverBoxShadowColor: 'rgba(0,0,0,.2)', tabsHoverBoxShadowX: '0px', tabsHoverBoxShadowY: '0px', tabsHoverBoxShadowBlur: '0px', tabsHoverBoxShadowSpread: '0px', tabsHoverBoxShadowInset: false,
			tabsHoverBackgroundColor: '#eef1ff',
			tabsHoverBorderType: 'solid',
			tabsHoverBorderWidth: '1px',
			tabsHoverBorderColor: '#c9d3f3',
			tabsHoverBorderRadius: '0px',
			tabsHoverPadding: '14px 20px',
			tabsActiveTextColor: '#ffffff',
			tabsActiveTextShadow: 'none', tabsActiveTextStrokeWidth: '0px', tabsActiveTextStrokeColor: '#ffffff', tabsActiveIconColor: '#ffffff',
			tabsActiveBackgroundType: 'classic', tabsActiveGradientColorOne: '#4f5ec9', tabsActiveGradientColorTwo: '#7c8cff', tabsActiveGradientType: 'linear', tabsActiveGradientAngle: 180, tabsActiveGradientPosition: 'center center',
			tabsActiveBoxShadowEnabled: false, tabsActiveBoxShadowColor: 'rgba(0,0,0,.2)', tabsActiveBoxShadowX: '0px', tabsActiveBoxShadowY: '0px', tabsActiveBoxShadowBlur: '0px', tabsActiveBoxShadowSpread: '0px', tabsActiveBoxShadowInset: false,
			tabsActiveBackgroundColor: '#4f5ec9',
			tabsActiveBorderType: 'solid',
			tabsActiveBorderWidth: '1px',
			tabsActiveBorderColor: '#4f5ec9',
			tabsActiveBorderRadius: '0px',
			tabsActivePadding: '14px 20px',
			tabsTitleFontFamily: 'inherit',
			tabsTitleFontSize: '14px',
			tabsTitleFontWeight: '500',
			tabsTitleTextTransform: 'none',
			tabsTitleFontStyle: 'normal',
			tabsTitleTextDecoration: 'none',
			tabsTitleLineHeight: '1.3em',
			tabsTitleLetterSpacing: '0px',
			tabsTitleWordSpacing: '0px',
			tabsIconSize: '14px',
			tabsIconSizeTablet: '', tabsIconSizeMobile: '',
			tabsIconSpacing: '10px',
			tabsIconSpacingTablet: '', tabsIconSpacingMobile: '',
			tabsIconPosition: 'row', tabsIconPositionTablet: '', tabsIconPositionMobile: '',
			tabsContentBackgroundType: 'classic', tabsContentGradientColorOne: '#ffffff', tabsContentGradientColorTwo: '#f3f5fa', tabsContentGradientType: 'linear', tabsContentGradientAngle: 180, tabsContentGradientPosition: 'center center',
			tabsContentBackgroundColor: 'transparent',
			tabsContentTextColor: 'inherit',
			tabsContentBorderType: 'none',
			tabsContentBorderWidth: '0px',
			tabsContentBorderColor: 'transparent',
			tabsContentBorderRadius: '0px',
			tabsContentPadding: '0px',
			tabsContentFontFamily: 'inherit',
			tabsContentFontSize: '16px',
			tabsContentFontWeight: 'inherit',
			tabsContentTextTransform: 'none',
			tabsContentFontStyle: 'normal',
			tabsContentTextDecoration: 'none',
			tabsContentLineHeight: '1.5em',
			tabsContentLetterSpacing: '0px',
			tabsContentWordSpacing: '0px',
			cssClass: '',
		};
	}
	function accordionItemDefaults(index = 0) {
		return {
			id: uid('accordion_item'),
			title: 'Item #' + (index + 1),
			cssId: '',
			children: [],
		};
	}
	function accordionWidgetDefaultItems() {
		return [accordionItemDefaults(0), accordionItemDefaults(1), accordionItemDefaults(2)];
	}
	function isFullBleedValue(value) {
		const normalized = String(value ?? '').trim().toLowerCase();
		return value === true || value === 1 || normalized === '1' || normalized === 'true' || normalized === 'full';
	}
	function widgetAdvancedDefaults() { return widgetRegistry.advancedDefaults(); }
	function normalizeWidgetAdvancedSettings(settings) { return widgetRegistry.normalizeAdvanced(settings); }
	function widgetAdvancedPreviewStyle(settings, device) {
		const s = settings || {};
		const safeDevice = device === 'tablet' || device === 'mobile' ? device : 'desktop';
		const cascadeDevices = safeDevice === 'mobile' ? ['mobile', 'tablet', 'desktop'] : (safeDevice === 'tablet' ? ['tablet', 'desktop'] : ['desktop']);
		const get = (base, fallback = '') => {
			for (const candidateDevice of cascadeDevices) {
				const value = s[responsiveKey(base, candidateDevice)];
				if (value !== '' && value != null) return value;
			}
			return fallback;
		};
		const style = {
			marginTop: cssSpace(get('marginTop', '0px'), '0'), marginRight: cssSpace(get('marginRight', '0px'), '0'),
			marginBottom: cssSpace(get('marginBottom', '0px'), '0'), marginLeft: cssSpace(get('marginLeft', '0px'), '0'),
			paddingTop: cssSpace(get('paddingTop', '0px'), '0'), paddingRight: cssSpace(get('paddingRight', '0px'), '0'),
			paddingBottom: cssSpace(get('paddingBottom', '0px'), '0'), paddingLeft: cssSpace(get('paddingLeft', '0px'), '0'),
			alignSelf: get('alignSelf', 'auto'),
			gridColumn: get('gridColumnSpan', 1) > 1 ? `span ${Math.min(12, Math.max(1, Number(get('gridColumnSpan', 1)) || 1))}` : 'auto',
			gridRow: get('gridRowSpan', 1) > 1 ? `span ${Math.min(12, Math.max(1, Number(get('gridRowSpan', 1)) || 1))}` : 'auto',
			borderRadius: cssSize(get('advancedBorderRadius', '0px'), '0'),
			transition: `background ${Number(s.advancedBackgroundHoverDuration) || 0.3}s ease, border ${Number(s.advancedBorderHoverDuration) || 0.3}s ease, box-shadow ${Number(s.advancedBorderHoverDuration) || 0.3}s ease, transform ${Number(s.transformHoverDuration) || 0.3}s ease`,
		};
		const hidden = safeDevice === 'desktop' ? s.hideDesktop : (safeDevice === 'tablet' ? s.hideTablet : s.hideMobile);
		if (hidden === true || hidden === 'true' || hidden === 1 || hidden === '1') style.display = 'none';
		const rawWidthMode = get('widthMode', 'default');
		const widthMode = ['default', 'full', 'inline', 'custom'].includes(rawWidthMode) ? rawWidthMode : 'default';
		if (widthMode === 'full') style.width = '100%';
		else if (widthMode === 'inline') style.width = 'fit-content';
		else if (widthMode === 'custom') style.width = cssSize(get('customWidth', ''), 'auto');
		else style.width = '100%';
		const fullBleed = isFullBleedValue(get('fullBleed', false));
		if (fullBleed) {
			style.width = '100%';
			style.maxWidth = '100%';
			style.alignSelf = 'stretch';
		}
		const orderMode = get('orderMode', 'default');
		if (orderMode === 'start') style.order = -9999;
		if (orderMode === 'end') style.order = 9999;
		if (orderMode === 'custom' && Number.isFinite(Number(get('order', '')))) style.order = Number(get('order'));
		const sizeMode = get('sizeMode', 'none');
		if (sizeMode === 'grow') style.flex = '1 1 0';
		if (sizeMode === 'shrink') style.flex = '0 1 auto';
		if (sizeMode === 'custom') style.flex = `${Number(get('flexGrow', 0)) || 0} ${Number(get('flexShrink', 1)) || 1} auto`;
		if (['absolute', 'fixed'].includes(s.position)) {
			style.position = s.position;
			style[s.horizontalOrientation === 'right' ? 'right' : 'left'] = cssSpace(get('positionX', '0px'), '0');
			style[s.verticalOrientation === 'bottom' ? 'bottom' : 'top'] = cssSpace(get('positionY', '0px'), '0');
		}
		if (s.sticky === 'top' || s.sticky === 'bottom') {
			style.position = 'sticky';
			style[s.sticky] = cssSpace(get('stickyOffset', '0px'), '0');
		}
		if (get('zIndex', '') !== '') style.zIndex = Number(get('zIndex')) || 0;
		const backgroundPositions = ['center center', 'top center', 'bottom center', 'center left', 'center right', 'top left', 'top right', 'bottom left', 'bottom right'];
		const backgroundPosition = (value) => {
			const candidate = String(value || '').trim().toLowerCase();
			return backgroundPositions.includes(candidate) ? candidate : 'center center';
		};
		const emptyBackground = () => ({
			color: '',
			image: 'none',
			position: 'center center',
			attachment: 'scroll',
			repeat: 'no-repeat',
			size: 'auto',
			value: 'none',
		});
		const backgroundValue = (hover = false) => {
			const suffix = hover ? 'Hover' : '';
			const type = s['advancedBackgroundType' + suffix] || 'none';
			if (type === 'classic') {
				const color = String(s['advancedBackgroundColor' + suffix] || 'transparent');
				const image = String(s['advancedBackgroundImage' + suffix] || '').trim();
				if (image) {
					const safeImage = image.replace(/["\\]/g, '');
					const position = s['advancedBackgroundPosition' + suffix] === 'custom'
						? `${cssSize(s['advancedBackgroundPositionX' + suffix], '50%')} ${cssSize(s['advancedBackgroundPositionY' + suffix], '50%')}`
						: backgroundPosition(s['advancedBackgroundPosition' + suffix]);
					const attachment = s['advancedBackgroundAttachment' + suffix] === 'fixed' ? 'fixed' : 'scroll';
					const repeat = ['no-repeat', 'repeat', 'repeat-x', 'repeat-y'].includes(s['advancedBackgroundRepeat' + suffix]) ? s['advancedBackgroundRepeat' + suffix] : 'no-repeat';
					const size = s['advancedBackgroundSize' + suffix] === 'custom'
						? cssSize(s['advancedBackgroundCustomSize' + suffix], '100%')
						: (['auto', 'cover', 'contain'].includes(s['advancedBackgroundSize' + suffix]) ? s['advancedBackgroundSize' + suffix] : 'cover');
					const imageValue = `url("${safeImage}")`;
					return {
						color,
						image: imageValue,
						position,
						attachment,
						repeat,
						size,
						value: `${imageValue} ${position} / ${size} ${repeat} ${attachment} ${color}`,
					};
				}
				return { ...emptyBackground(), color, value: color };
			}
			if (type === 'gradient') {
				const one = s['advancedGradientColorOne' + suffix] || '#fff';
				const two = s['advancedGradientColorTwo' + suffix] || '#000';
				const oneLoc = clamp(Number(s['advancedGradientLocationOne' + suffix]) || 0, 0, 100);
				const twoLoc = clamp(Number(s['advancedGradientLocationTwo' + suffix]) || 100, 0, 100);
				const image = s['advancedGradientType' + suffix] === 'radial'
					? `radial-gradient(circle, ${one} ${oneLoc}%, ${two} ${twoLoc}%)`
					: `linear-gradient(${clamp(Number(s['advancedGradientAngle' + suffix]) || 180, 0, 360)}deg, ${one} ${oneLoc}%, ${two} ${twoLoc}%)`;
				return { ...emptyBackground(), image, value: image };
			}
			return emptyBackground();
		};
		const normalBackground = backgroundValue(false);
		if (normalBackground.color) style.backgroundColor = normalBackground.color;
		if (normalBackground.image !== 'none') {
			style.backgroundImage = normalBackground.image;
			style.backgroundPosition = normalBackground.position;
			style.backgroundAttachment = normalBackground.attachment;
			style.backgroundRepeat = normalBackground.repeat;
			style.backgroundSize = normalBackground.size;
		}
		style['--pb-advanced-hover-background'] = backgroundValue(true).value;
		const borderType = ['solid', 'double', 'dotted', 'dashed', 'groove'].includes(s.advancedBorderType) ? s.advancedBorderType : 'none';
		style.borderStyle = borderType;
		const borderWidth = String(s.advancedBorderWidth || '1px').trim().split(/\s+/).slice(0, 4).map((value) => cssSize(value, '1px')).join(' ');
		style.borderWidth = borderType === 'none' ? '0' : borderWidth;
		style.borderColor = String(s.advancedBorderColor || 'transparent');
		if (s.advancedBoxShadowEnabled) style.boxShadow = `${cssSize(s.advancedBoxShadowX, '0')} ${cssSize(s.advancedBoxShadowY, '0')} ${cssSize(s.advancedBoxShadowBlur, '0')} ${cssSize(s.advancedBoxShadowSpread, '0')} ${s.advancedBoxShadowColor || 'rgba(0,0,0,.2)'}${s.advancedBoxShadowInset ? ' inset' : ''}`;
		const transform = [
			`perspective(${cssSize(get('transformPerspective', '0px'), '0px')})`, `translate(${cssSpace(get('transformOffsetX', '0px'), '0')}, ${cssSpace(get('transformOffsetY', '0px'), '0')})`,
			`rotate(${cssSize(get('transformRotate', '0deg'), '0deg')})`, `rotateX(${cssSize(get('transformRotateX', '0deg'), '0deg')})`, `rotateY(${cssSize(get('transformRotateY', '0deg'), '0deg')})`,
			`scale(${Number(get('transformScale', 1)) || 1})`, `skew(${cssSize(get('transformSkewX', '0deg'), '0deg')}, ${cssSize(get('transformSkewY', '0deg'), '0deg')})`,
			get('transformFlipHorizontal', false) ? 'scaleX(-1)' : '', get('transformFlipVertical', false) ? 'scaleY(-1)' : '',
		].filter(Boolean).join(' ');
		style['--pb-advanced-transform'] = transform;
		style.transform = 'var(--pb-advanced-transform)';
		const hoverTransform = [
			`perspective(${cssSize(get('transformPerspectiveHover', '0px'), '0px')})`, `translate(${cssSpace(get('transformOffsetXHover', '0px'), '0')}, ${cssSpace(get('transformOffsetYHover', '0px'), '0')})`,
			`rotate(${cssSize(get('transformRotateHover', '0deg'), '0deg')})`, `rotateX(${cssSize(get('transformRotateXHover', '0deg'), '0deg')})`, `rotateY(${cssSize(get('transformRotateYHover', '0deg'), '0deg')})`,
			`scale(${Number(get('transformScaleHover', 1)) || 1})`, `skew(${cssSize(get('transformSkewXHover', '0deg'), '0deg')}, ${cssSize(get('transformSkewYHover', '0deg'), '0deg')})`,
			get('transformFlipHorizontalHover', false) ? 'scaleX(-1)' : '', get('transformFlipVerticalHover', false) ? 'scaleY(-1)' : '',
		].filter(Boolean).join(' ');
		style['--pb-advanced-hover-transform'] = hoverTransform;
		style['--pb-advanced-hover-border-style'] = ['solid', 'double', 'dotted', 'dashed', 'groove'].includes(s.advancedBorderTypeHover) ? s.advancedBorderTypeHover : 'none';
		style['--pb-advanced-hover-border-width'] = cssSize(s.advancedBorderWidthHover, '0');
		style['--pb-advanced-hover-border-color'] = String(s.advancedBorderColorHover || 'transparent');
		style.transformOrigin = `${s.transformOriginX || 'center'} ${s.transformOriginY || 'center'}`;
		if (s.maskEnabled) {
			const maskImage = s.maskShape === 'custom' && s.maskCustomImage ? `url("${String(s.maskCustomImage).replace(/["\\]/g, '')}")` : 'radial-gradient(circle, #000 60%, transparent 61%)';
			style.maskImage = maskImage; style.WebkitMaskImage = maskImage;
			const maskSize = get('maskSize', 'fit');
			style.maskSize = style.WebkitMaskSize = maskSize === 'fill' ? 'cover' : (maskSize === 'custom' ? `${Number(get('maskScale', 100)) || 100}%` : 'contain');
			style.maskPosition = style.WebkitMaskPosition = get('maskPosition', 'center center') === 'custom' ? `${get('maskPositionX', '50%')} ${get('maskPositionY', '50%')}` : get('maskPosition', 'center center');
			style.maskRepeat = style.WebkitMaskRepeat = get('maskRepeat', 'no-repeat');
		}
		return style;
	}
	function accordionWidgetDefaults() {
		return {
			...widgetAdvancedDefaults(),
			itemPosition: 'stretch',
			itemPositionTablet: '',
			itemPositionMobile: '',
			iconPosition: 'start',
			iconPositionTablet: '',
			iconPositionMobile: '',
			expandIconSource: 'library',
			expandIconClass: 'fas fa-plus',
			expandIconSvg: '',
			collapseIconSource: 'library',
			collapseIconClass: 'fas fa-minus',
			collapseIconSvg: '',
			titleTag: 'div',
			faqSchema: false,
			defaultState: 'first-expanded',
			maxExpanded: 'one',
			animationDuration: 400,
			accordionItemGap: '0px',
			accordionItemGapTablet: '',
			accordionItemGapMobile: '',
			accordionContentDistance: '0px',
			accordionContentDistanceTablet: '',
			accordionContentDistanceMobile: '',
			accordionBorderRadius: '0px',
			accordionBorderRadiusTablet: '',
			accordionBorderRadiusMobile: '',
			accordionPadding: '0px',
			accordionPaddingTablet: '',
			accordionPaddingMobile: '',
			headerFontFamily: 'inherit',
			headerFontSizeMode: 'auto',
			headerFontSize: '16px',
			headerFontSizeTablet: '',
			headerFontSizeMobile: '',
			headerFontWeight: '600',
			headerLineHeight: '1.4em',
			headerLineHeightTablet: '',
			headerLineHeightMobile: '',
			headerLetterSpacing: '0px',
			headerLetterSpacingTablet: '',
			headerLetterSpacingMobile: '',
			headerWordSpacing: '0px',
			headerWordSpacingTablet: '',
			headerWordSpacingMobile: '',
			headerTextTransform: 'none',
			headerFontStyle: 'normal',
			headerTextDecoration: 'none',
			headerIconSize: '15px',
			headerIconSizeTablet: '',
			headerIconSizeMobile: '',
			headerIconSpacing: '10px',
			headerIconSpacingTablet: '',
			headerIconSpacingMobile: '',
			contentBackgroundType: 'classic',
			contentBackgroundColor: '#ffffff',
			contentGradientColorOne: '#ffffff',
			contentGradientLocationOne: 0,
			contentGradientColorTwo: '#f4f6f8',
			contentGradientLocationTwo: 100,
			contentGradientType: 'linear',
			contentGradientAngle: 180,
			contentGradientPosition: 'center center',
			contentBorderType: 'default',
			contentBorderWidth: '0px',
			contentBorderColor: '#d5dae3',
			contentBorderRadius: '0px',
			contentBorderRadiusTablet: '',
			contentBorderRadiusMobile: '',
			contentPadding: '0px',
			contentPaddingTablet: '',
			contentPaddingMobile: '',
			cssClass: '',
			...accordionStateDefaults('Normal', '#ffffff', '#1f2937', '#667085'),
			...accordionStateDefaults('Hover', '#f8fafc', '#344054', '#475467'),
			...accordionStateDefaults('Active', '#f2f4f7', '#101828', '#344054'),
		};
	}
	function imageBoxFilterDefaults() {
		return { blur: 0, brightness: 100, contrast: 100, saturation: 100, hue: 0 };
	}
	function basicImageWidgetDefaults() {
		return {
			...widgetAdvancedDefaults(),
			src: 'https://placehold.co/640x360', imageSource: 'ckfinder', alt: 'Image',
			imageResolution: 'large', customImageWidth: '', customImageHeight: '', attachmentCaption: '',
			captionType: 'none', customCaption: '',
			linkType: 'none', customLinkUrl: '', linkTarget: '', linkNofollow: false, linkCustomAttributes: [], lightbox: 'default',
			dynamicBindings: {},
			alignment: 'center', alignmentTablet: '', alignmentMobile: '',
			width: '100%', widthTablet: '', widthMobile: '', maxWidth: '100%', maxWidthTablet: '', maxWidthMobile: '',
			height: 'auto', heightTablet: '', heightMobile: '', objectFit: 'default', objectFitTablet: '', objectFitMobile: '',
			objectPosition: 'center center', objectPositionTablet: '', objectPositionMobile: '',
			imageNormalFilter: imageBoxFilterDefaults(), imageHoverFilter: imageBoxFilterDefaults(), imageNormalOpacity: 1, imageHoverOpacity: 1,
			imageHoverTransition: 0.3, imageHoverAnimation: 'none', imageBorderType: 'default',
			imageBorderWidth: '1px', imageBorderWidthTablet: '', imageBorderWidthMobile: '', imageBorderColor: '#000000',
			imageBorderRadius: '0px', imageBorderRadiusTablet: '', imageBorderRadiusMobile: '',
			imageBoxShadowEnabled: false, imageBoxShadowColor: 'rgba(0,0,0,.25)', imageBoxShadowX: '0px', imageBoxShadowY: '0px', imageBoxShadowBlur: '10px', imageBoxShadowSpread: '0px',
			captionAlignment: 'center', captionAlignmentTablet: '', captionAlignmentMobile: '', captionColor: '', captionBackgroundColor: '',
			captionFontFamily: 'inherit', captionFontSize: '16px', captionFontSizeTablet: '', captionFontSizeMobile: '', captionFontWeight: '400',
			captionLineHeight: '1.5em', captionLineHeightTablet: '', captionLineHeightMobile: '', captionLetterSpacing: '0px', captionLetterSpacingTablet: '', captionLetterSpacingMobile: '',
			captionWordSpacing: '0px', captionWordSpacingTablet: '', captionWordSpacingMobile: '', captionTextTransform: 'none', captionFontStyle: 'normal', captionTextDecoration: 'none',
			captionTextShadow: 'none', captionSpacing: '8px', captionSpacingTablet: '', captionSpacingMobile: '',
		};
	}
	function imageBoxWidgetDefaults() {
		return {
			...widgetAdvancedDefaults(),
			imageUrl: '',
			imageAlt: '',
			imageResolution: 'full',
			customImageWidth: 150,
			customImageHeight: 150,
			title: 'This is the heading',
			description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut elit tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo.',
			linkUrl: '',
			linkTarget: '',
			linkNofollow: false,
			linkCustomAttributes: [],
			titleTag: 'h3',
			titleFontSizeMode: 'auto',
			dynamicBindings: {},
			imagePosition: 'top',
			imagePositionTablet: '',
			imagePositionMobile: '',
			alignment: 'center',
			alignmentTablet: '',
			alignmentMobile: '',
			imageSpacing: '15px',
			imageSpacingTablet: '',
			imageSpacingMobile: '',
			contentSpacing: '0px',
			contentSpacingTablet: '',
			contentSpacingMobile: '',
			imageWidth: '30%',
			imageWidthTablet: '',
			imageWidthMobile: '',
			imageBorderType: 'none',
			imageBorderWidth: '1px',
			imageBorderColor: '#000000',
			imageBorderRadius: '0px',
			imageBorderRadiusTablet: '',
			imageBorderRadiusMobile: '',
			imageNormalFilter: imageBoxFilterDefaults(),
			imageHoverFilter: imageBoxFilterDefaults(),
			imageNormalOpacity: 1,
			imageHoverOpacity: 1,
			imageHoverTransition: 0.3,
			titleColor: '',
			titleFontFamily: 'inherit',
			titleFontSize: '29px',
			titleFontSizeTablet: '',
			titleFontSizeMobile: '',
			titleFontWeight: '400',
			titleLineHeight: '1.2em',
			titleLineHeightTablet: '',
			titleLineHeightMobile: '',
			titleLetterSpacing: '0px',
			titleLetterSpacingTablet: '',
			titleLetterSpacingMobile: '',
			titleWordSpacing: '0px',
			titleWordSpacingTablet: '',
			titleWordSpacingMobile: '',
			titleTextTransform: 'none',
			titleFontStyle: 'normal',
			titleTextDecoration: 'none',
			titleTextStrokeWidth: '0px',
			titleTextStrokeWidthTablet: '',
			titleTextStrokeWidthMobile: '',
			titleTextStrokeColor: '#000000',
			titleTextShadow: 'none',
			descriptionColor: '',
			descriptionFontFamily: 'inherit',
			descriptionFontSize: '16px',
			descriptionFontSizeTablet: '',
			descriptionFontSizeMobile: '',
			descriptionFontWeight: '400',
			descriptionLineHeight: '1.5em',
			descriptionLineHeightTablet: '',
			descriptionLineHeightMobile: '',
			descriptionLetterSpacing: '0px',
			descriptionLetterSpacingTablet: '',
			descriptionLetterSpacingMobile: '',
			descriptionWordSpacing: '0px',
			descriptionWordSpacingTablet: '',
			descriptionWordSpacingMobile: '',
			descriptionTextTransform: 'none',
			descriptionFontStyle: 'normal',
			descriptionTextDecoration: 'none',
			descriptionTextShadow: 'none',
		};
	}
	const imageBoxResolutionOptions = Object.freeze(['thumbnail', 'medium', 'medium_large', 'large', '1536x1536', '2048x2048', 'full', 'custom']);
	const imageBoxTitleTagOptions = Object.freeze(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'span', 'p']);
	const IMAGE_BOX_TEXT_DYNAMIC_TAGS = Object.freeze(['page_title', 'page_excerpt', 'page_url', 'site_title', 'site_url', 'user_display_name']);
	const IMAGE_BOX_IMAGE_DYNAMIC_TAGS = Object.freeze(['featured_image']);
	const IMAGE_BOX_LINK_DYNAMIC_TAGS = Object.freeze(['page_url', 'site_url']);
	const imageBoxPositionOptions = Object.freeze(['top', 'left', 'right']);
	const imageBoxAlignmentOptions = Object.freeze(['left', 'center', 'right', 'justify']);
	const imageBoxBorderTypeOptions = Object.freeze(['none', 'solid', 'double', 'dotted', 'dashed', 'groove']);
	function normalizeImageBoxFilter(value) {
		const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
		return {
			blur: clamp(Number(source.blur) || 0, 0, 100),
			brightness: clamp(Number(source.brightness == null ? 100 : source.brightness) || 0, 0, 200),
			contrast: clamp(Number(source.contrast == null ? 100 : source.contrast) || 0, 0, 200),
			saturation: clamp(Number(source.saturation == null ? 100 : source.saturation) || 0, 0, 200),
			hue: clamp(Number(source.hue) || 0, 0, 360),
		};
	}
	const basicImageResolutionOptions = Object.freeze(['thumbnail', 'medium', 'medium_large', 'large', '1536x1536', '2048x2048', 'full', 'custom']);
	const basicImageHoverAnimations = Object.freeze(['none', 'grow', 'shrink', 'pulse', 'pulse-grow', 'pulse-shrink', 'push', 'pop', 'bounce-in', 'bounce-out', 'rotate', 'grow-rotate', 'float', 'sink', 'bob', 'hang', 'skew', 'skew-forward', 'skew-backward', 'wobble-vertical', 'wobble-horizontal', 'wobble-to-bottom-right', 'wobble-to-top-right', 'wobble-top', 'wobble-bottom', 'wobble-skew', 'buzz', 'buzz-out']);
	function normalizeBasicImageSettings(settings) {
		if (!settings || typeof settings !== 'object') return settings;
		const defaults = basicImageWidgetDefaults();
		Object.keys(defaults).forEach((key) => {
			if (settings[key] === undefined) settings[key] = cloneSettingValue(defaults[key]);
		});
		settings.imageSource = settings.imageSource === 'url' ? 'url' : 'ckfinder';
		settings.imageResolution = basicImageResolutionOptions.includes(settings.imageResolution) ? settings.imageResolution : 'large';
		['customImageWidth', 'customImageHeight'].forEach((key) => {
			const raw = String(settings[key] ?? '').trim();
			settings[key] = raw === '' ? '' : clamp(Math.round(Number(raw) || 1), 1, 4096);
		});
		settings.captionType = ['none', 'attachment', 'custom'].includes(settings.captionType) ? settings.captionType : 'none';
		settings.linkType = ['none', 'media', 'custom'].includes(settings.linkType) ? settings.linkType : 'none';
		settings.lightbox = ['default', 'yes', 'no'].includes(settings.lightbox) ? settings.lightbox : 'default';
		settings.alignment = ['left', 'center', 'right'].includes(settings.alignment) ? settings.alignment : 'center';
		['alignmentTablet', 'alignmentMobile'].forEach((key) => { settings[key] = settings[key] === '' || ['left', 'center', 'right'].includes(settings[key]) ? settings[key] : ''; });
		settings.objectFit = ['default', 'fill', 'cover', 'contain', 'scale-down'].includes(settings.objectFit) ? settings.objectFit : 'default';
		['objectFitTablet', 'objectFitMobile'].forEach((key) => { settings[key] = settings[key] === '' || ['default', 'fill', 'cover', 'contain', 'scale-down'].includes(settings[key]) ? settings[key] : ''; });
		const positions = ['center center', 'center left', 'center right', 'top center', 'top left', 'top right', 'bottom center', 'bottom left', 'bottom right'];
		settings.objectPosition = positions.includes(settings.objectPosition) ? settings.objectPosition : 'center center';
		['objectPositionTablet', 'objectPositionMobile'].forEach((key) => { settings[key] = settings[key] === '' || positions.includes(settings[key]) ? settings[key] : ''; });
		settings.imageNormalFilter = normalizeImageBoxFilter(settings.imageNormalFilter);
		settings.imageHoverFilter = normalizeImageBoxFilter(settings.imageHoverFilter);
		settings.imageNormalOpacity = clamp(Number(settings.imageNormalOpacity), 0, 1);
		settings.imageHoverOpacity = clamp(Number(settings.imageHoverOpacity), 0, 1);
		settings.imageHoverTransition = clamp(Number(settings.imageHoverTransition) || 0.3, 0, 10);
		settings.imageHoverAnimation = basicImageHoverAnimations.includes(settings.imageHoverAnimation) ? settings.imageHoverAnimation : 'none';
		settings.imageBorderType = ['default', 'none', 'solid', 'double', 'dotted', 'dashed', 'groove'].includes(settings.imageBorderType) ? settings.imageBorderType : 'default';
		settings.imageBoxShadowEnabled = !!settings.imageBoxShadowEnabled;
		settings.captionAlignment = ['left', 'center', 'right', 'justify'].includes(settings.captionAlignment) ? settings.captionAlignment : 'center';
		['captionAlignmentTablet', 'captionAlignmentMobile'].forEach((key) => { settings[key] = settings[key] === '' || ['left', 'center', 'right', 'justify'].includes(settings[key]) ? settings[key] : ''; });
		settings.linkTarget = settings.linkTarget === '_blank' ? '_blank' : '';
		settings.linkNofollow = !!settings.linkNofollow;
		settings.linkCustomAttributes = normalizeAttributes(settings.linkCustomAttributes);
		settings.dynamicBindings = settings.dynamicBindings && typeof settings.dynamicBindings === 'object' && !Array.isArray(settings.dynamicBindings) ? { ...settings.dynamicBindings } : {};
		normalizeWidgetAdvancedSettings(settings);
		return settings;
	}
	function normalizeImageBoxSettings(settings) {
		if (!settings || typeof settings !== 'object') return settings;
		const hadTitleFontSizeMode = settings.titleFontSizeMode !== undefined;
		const legacyTitleFontSize = String(settings.titleFontSize ?? '').trim();
		const defaults = imageBoxWidgetDefaults();
		Object.keys(defaults).forEach((key) => {
			if (settings[key] === undefined) settings[key] = cloneSettingValue(defaults[key]);
		});
		settings.imageResolution = imageBoxResolutionOptions.includes(settings.imageResolution) ? settings.imageResolution : 'full';
		settings.customImageWidth = clamp(Math.round(Number(settings.customImageWidth) || 150), 1, 4096);
		settings.customImageHeight = clamp(Math.round(Number(settings.customImageHeight) || 150), 1, 4096);
		settings.titleTag = imageBoxTitleTagOptions.includes(settings.titleTag) ? settings.titleTag : 'h3';
		settings.titleFontSizeMode = hadTitleFontSizeMode
			? (['auto', 'custom'].includes(settings.titleFontSizeMode) ? settings.titleFontSizeMode : 'auto')
			: (legacyTitleFontSize && legacyTitleFontSize !== '29px' ? 'custom' : 'auto');
		settings.imagePosition = imageBoxPositionOptions.includes(settings.imagePosition) ? settings.imagePosition : 'top';
		settings.alignment = imageBoxAlignmentOptions.includes(settings.alignment) ? settings.alignment : 'center';
		['imagePositionTablet', 'imagePositionMobile'].forEach((key) => {
			settings[key] = settings[key] === '' || imageBoxPositionOptions.includes(settings[key]) ? settings[key] : '';
		});
		['alignmentTablet', 'alignmentMobile'].forEach((key) => {
			settings[key] = settings[key] === '' || imageBoxAlignmentOptions.includes(settings[key]) ? settings[key] : '';
		});
		settings.imageBorderType = imageBoxBorderTypeOptions.includes(settings.imageBorderType) ? settings.imageBorderType : 'none';
		settings.imageNormalFilter = normalizeImageBoxFilter(settings.imageNormalFilter);
		settings.imageHoverFilter = normalizeImageBoxFilter(settings.imageHoverFilter);
		settings.imageNormalOpacity = clamp(Number(settings.imageNormalOpacity), 0, 1);
		settings.imageHoverOpacity = clamp(Number(settings.imageHoverOpacity), 0, 1);
		settings.imageHoverTransition = clamp(Number(settings.imageHoverTransition) || 0.3, 0, 10);
		settings.linkTarget = settings.linkTarget === '_blank' ? '_blank' : '';
		settings.linkNofollow = !!settings.linkNofollow;
		settings.linkCustomAttributes = normalizeAttributes(settings.linkCustomAttributes);
		settings.dynamicBindings = settings.dynamicBindings && typeof settings.dynamicBindings === 'object' && !Array.isArray(settings.dynamicBindings)
			? { ...settings.dynamicBindings }
			: {};
		['imageUrl', 'imageAlt', 'title', 'description', 'linkUrl'].forEach((key) => {
			settings[key] = String(settings[key] == null ? '' : settings[key]);
		});
		normalizeWidgetAdvancedSettings(settings);
		return settings;
	}
	function imageCarouselWidgetDefaults() {
		return {
			...widgetAdvancedDefaults(),
			carouselName: 'Image Carousel', images: [], imageResolution: 'thumbnail', customImageWidth: 150, customImageHeight: 150,
			slidesToShow: 'default', slidesToShowTablet: '', slidesToShowMobile: '', slidesToScroll: 'default', slidesToScrollTablet: '', slidesToScrollMobile: '',
			imageStretch: false, navigation: 'arrows_dots', previousArrowIcon: 'fas fa-chevron-left', previousArrowIconSource: 'library', previousArrowIconSvg: '', nextArrowIcon: 'fas fa-chevron-right', nextArrowIconSource: 'library', nextArrowIconSvg: '',
			linkType: 'none', customLinkUrl: '', linkTarget: '', linkNofollow: false, linkCustomAttributes: [], lightbox: 'default', captionType: 'none',
			lazyload: false, autoplay: true, pauseOnHover: true, pauseOnInteraction: true, autoplaySpeed: 5000, infiniteLoop: true, animationSpeed: 500, direction: 'left',
			arrowPosition: 'inside', arrowPositionTablet: '', arrowPositionMobile: '', arrowEdgeOffset: '8px', arrowEdgeOffsetTablet: '', arrowEdgeOffsetMobile: '',
			arrowButtonSize: '28px', arrowButtonSizeTablet: '', arrowButtonSizeMobile: '', arrowIconSize: '16px', arrowIconSizeTablet: '', arrowIconSizeMobile: '', arrowSize: '16px', arrowSizeTablet: '', arrowSizeMobile: '',
			arrowColor: '', arrowBackground: 'rgba(255,255,255,.88)', arrowHoverColor: '', arrowHoverBackground: 'rgba(255,255,255,.88)',
			arrowRadiusTop: '50%', arrowRadiusRight: '50%', arrowRadiusBottom: '50%', arrowRadiusLeft: '50%',
			paginationPosition: 'outside', dotSpacing: '8px', dotSpacingTablet: '', dotSpacingMobile: '', dotSize: '8px', dotSizeTablet: '', dotSizeMobile: '', dotColor: '#c4c7cf', dotActiveColor: '#69727d',
			imageVerticalAlign: 'center', imageVerticalAlignTablet: '', imageVerticalAlignMobile: '', imageSpacingMode: 'default', imageSpacing: '20px', imageSpacingTablet: '', imageSpacingMobile: '',
			imageBorderType: 'default', imageBorderWidthTop: '0px', imageBorderWidthRight: '0px', imageBorderWidthBottom: '0px', imageBorderWidthLeft: '0px', imageBorderColor: '',
			imageBorderRadiusTop: '0px', imageBorderRadiusRight: '0px', imageBorderRadiusBottom: '0px', imageBorderRadiusLeft: '0px',
			captionAlignment: 'center', captionAlignmentTablet: '', captionAlignmentMobile: '', captionColor: '',
			captionFontFamily: 'inherit', captionFontSize: '16px', captionFontSizeTablet: '', captionFontSizeMobile: '', captionFontWeight: '400',
			captionLineHeight: '1.5em', captionLineHeightTablet: '', captionLineHeightMobile: '', captionLetterSpacing: '0px', captionLetterSpacingTablet: '', captionLetterSpacingMobile: '',
			captionWordSpacing: '0px', captionWordSpacingTablet: '', captionWordSpacingMobile: '', captionTextTransform: 'none', captionFontStyle: 'normal', captionTextDecoration: 'none',
			captionTextShadow: 'none', captionSpacing: '8px', captionSpacingTablet: '', captionSpacingMobile: '',
		};
	}
	const imageCarouselResolutionOptions = Object.freeze(['thumbnail', 'medium', 'medium_large', 'large', '1536x1536', '2048x2048', 'full', 'custom']);
	const imageCarouselNavigationOptions = Object.freeze(['arrows_dots', 'arrows', 'dots', 'none']);
	const imageCarouselLinkOptions = Object.freeze(['none', 'media', 'custom']);
	const imageCarouselCaptionOptions = Object.freeze(['none', 'title', 'caption', 'description']);
	const imageCarouselBorderOptions = Object.freeze(['default', 'none', 'solid', 'double', 'dotted', 'dashed', 'groove']);
	function normalizeImageCarouselSlideCount(value, fallback = 'default') {
		const raw = String(value ?? '').trim().toLowerCase();
		if (raw === '' && fallback === '') return '';
		if (raw === 'default') return 'default';
		const number = Number(raw);
		return Number.isInteger(number) && number >= 1 && number <= 10 ? String(number) : fallback;
	}
	function normalizeImageCarouselImage(item, index) {
		const source = item && typeof item === 'object' && !Array.isArray(item) ? item : {};
		const url = String(source.url || '').trim();
		return {
			id: String(source.id || uid('carousel-image-' + index)).replace(/[^A-Za-z0-9_-]/g, '') || uid('carousel-image'),
			url,
			alt: String(source.alt || ''), title: String(source.title || ''), caption: String(source.caption || ''), description: String(source.description || ''),
			attachmentUrl: String(source.attachmentUrl || ''),
		};
	}
	function normalizeImageCarouselSettings(settings) {
		if (!settings || typeof settings !== 'object') return settings;
		const legacyArrow = (value, addition, fallback) => {
			const match = String(value || '').trim().match(/^(\d+(?:\.\d+)?)px$/i);
			return match ? `${Number(match[1]) + addition}px` : fallback;
		};
		const legacyArrowSizes = { desktop: settings.arrowSize, tablet: settings.arrowSizeTablet, mobile: settings.arrowSizeMobile };
		const missingArrowContract = { button: settings.arrowButtonSize === undefined, icon: settings.arrowIconSize === undefined, edge: settings.arrowEdgeOffset === undefined };
		const defaults = imageCarouselWidgetDefaults();
		Object.keys(defaults).forEach((key) => { if (settings[key] === undefined) settings[key] = cloneSettingValue(defaults[key]); });
		if (missingArrowContract.button) settings.arrowButtonSize = legacyArrow(legacyArrowSizes.desktop, 12, '28px');
		if (missingArrowContract.icon) settings.arrowIconSize = String(legacyArrowSizes.desktop || '16px');
		if (missingArrowContract.edge) settings.arrowEdgeOffset = settings.arrowPosition === 'outside' ? '0px' : '8px';
		[['Tablet', 'tablet'], ['Mobile', 'mobile']].forEach(([suffix, device]) => {
			if (settings['arrowButtonSize' + suffix] === '' && legacyArrowSizes[device]) settings['arrowButtonSize' + suffix] = legacyArrow(legacyArrowSizes[device], 12, '');
			if (settings['arrowIconSize' + suffix] === '' && legacyArrowSizes[device]) settings['arrowIconSize' + suffix] = String(legacyArrowSizes[device]);
		});
		const seenIds = new Set();
		settings.images = (Array.isArray(settings.images) ? settings.images : []).map(normalizeImageCarouselImage).filter((item) => {
			if (!item.url || seenIds.has(item.id)) return false;
			seenIds.add(item.id); return true;
		});
		settings.imageResolution = imageCarouselResolutionOptions.includes(settings.imageResolution) ? settings.imageResolution : 'thumbnail';
		settings.customImageWidth = clamp(Math.round(Number(settings.customImageWidth) || 150), 1, 4096);
		settings.customImageHeight = clamp(Math.round(Number(settings.customImageHeight) || 150), 1, 4096);
		settings.slidesToShow = normalizeImageCarouselSlideCount(settings.slidesToShow, 'default');
		settings.slidesToScroll = normalizeImageCarouselSlideCount(settings.slidesToScroll, 'default');
		['slidesToShowTablet', 'slidesToShowMobile', 'slidesToScrollTablet', 'slidesToScrollMobile'].forEach((key) => { settings[key] = normalizeImageCarouselSlideCount(settings[key], ''); });
		settings.navigation = imageCarouselNavigationOptions.includes(settings.navigation) ? settings.navigation : 'arrows_dots';
		settings.linkType = imageCarouselLinkOptions.includes(settings.linkType) ? settings.linkType : 'none';
		settings.captionType = imageCarouselCaptionOptions.includes(settings.captionType) ? settings.captionType : 'none';
		settings.lightbox = ['default', 'yes', 'no'].includes(settings.lightbox) ? settings.lightbox : 'default';
		settings.linkTarget = settings.linkTarget === '_blank' ? '_blank' : '';
		settings.linkNofollow = !!settings.linkNofollow;
		settings.linkCustomAttributes = normalizeAttributes(settings.linkCustomAttributes);
		settings.direction = settings.direction === 'right' ? 'right' : 'left';
		settings.arrowPosition = settings.arrowPosition === 'outside' ? 'outside' : 'inside';
		['arrowPositionTablet', 'arrowPositionMobile'].forEach((key) => { settings[key] = settings[key] === '' || ['inside', 'outside'].includes(settings[key]) ? settings[key] : ''; });
		settings.paginationPosition = settings.paginationPosition === 'inside' ? 'inside' : 'outside';
		settings.imageSpacingMode = settings.imageSpacingMode === 'custom' ? 'custom' : 'default';
		settings.imageBorderType = imageCarouselBorderOptions.includes(settings.imageBorderType) ? settings.imageBorderType : 'default';
		settings.imageVerticalAlign = ['start', 'center', 'end'].includes(settings.imageVerticalAlign) ? settings.imageVerticalAlign : 'center';
		settings.captionAlignment = ['left', 'center', 'right', 'justify'].includes(settings.captionAlignment) ? settings.captionAlignment : 'center';
		['imageVerticalAlignTablet', 'imageVerticalAlignMobile'].forEach((key) => { settings[key] = settings[key] === '' || ['start', 'center', 'end'].includes(settings[key]) ? settings[key] : ''; });
		['captionAlignmentTablet', 'captionAlignmentMobile'].forEach((key) => { settings[key] = settings[key] === '' || ['left', 'center', 'right', 'justify'].includes(settings[key]) ? settings[key] : ''; });
		['imageStretch', 'lazyload', 'autoplay', 'pauseOnHover', 'pauseOnInteraction', 'infiniteLoop'].forEach((key) => { settings[key] = !!settings[key]; });
		settings.autoplaySpeed = clamp(Math.round(Number(settings.autoplaySpeed) || 5000), 100, 60000);
		settings.animationSpeed = clamp(Math.round(Number(settings.animationSpeed) || 500), 0, 10000);
		settings.carouselName = String(settings.carouselName || 'Image Carousel').trim() || 'Image Carousel';
		settings.customLinkUrl = String(settings.customLinkUrl || '').trim();
		['previousArrowIcon', 'nextArrowIcon'].forEach((key) => {
			settings[key] = String(settings[key] || (key === 'previousArrowIcon' ? 'fas fa-chevron-left' : 'fas fa-chevron-right')).trim();
			settings[key + 'Source'] = settings[key + 'Source'] === 'svg' && String(settings[key + 'Svg'] || '').trim() ? 'svg' : 'library';
			settings[key + 'Svg'] = settings[key + 'Source'] === 'svg' ? String(settings[key + 'Svg'] || '').trim() : '';
		});
		normalizeWidgetAdvancedSettings(settings);
		return settings;
	}
	function basicGalleryWidgetDefaults() {
		return {
			...widgetAdvancedDefaults(),
			images: [], imageResolution: 'thumbnail', customImageWidth: 150, customImageHeight: 150,
			columns: '4', columnsTablet: '2', columnsMobile: '1',
			captionType: 'caption', linkType: 'media', lightbox: 'default', orderBy: 'default',
			gapMode: 'default', gap: '10px', gapTablet: '', gapMobile: '',
			imageBorderType: 'default', imageBorderWidthTop: '0px', imageBorderWidthRight: '0px', imageBorderWidthBottom: '0px', imageBorderWidthLeft: '0px', imageBorderColor: '',
			imageBorderRadiusTop: '0px', imageBorderRadiusRight: '0px', imageBorderRadiusBottom: '0px', imageBorderRadiusLeft: '0px',
			imageBorderRadiusTopTablet: '', imageBorderRadiusRightTablet: '', imageBorderRadiusBottomTablet: '', imageBorderRadiusLeftTablet: '',
			imageBorderRadiusTopMobile: '', imageBorderRadiusRightMobile: '', imageBorderRadiusBottomMobile: '', imageBorderRadiusLeftMobile: '',
			captionAlignment: 'center', captionAlignmentTablet: '', captionAlignmentMobile: '', captionColor: '',
			captionFontFamily: 'inherit', captionFontSize: '16px', captionFontSizeTablet: '', captionFontSizeMobile: '', captionFontWeight: '400',
			captionLineHeight: '1.5em', captionLineHeightTablet: '', captionLineHeightMobile: '', captionLetterSpacing: '0px', captionLetterSpacingTablet: '', captionLetterSpacingMobile: '',
			captionWordSpacing: '0px', captionWordSpacingTablet: '', captionWordSpacingMobile: '', captionTextTransform: 'none', captionFontStyle: 'normal', captionTextDecoration: 'none',
			captionTextShadow: 'none', captionSpacing: '8px', captionSpacingTablet: '', captionSpacingMobile: '',
		};
	}
	function normalizeBasicGalleryColumnCount(value, fallback) {
		const number = Number(String(value ?? '').trim());
		return Number.isInteger(number) && number >= 1 && number <= 10 ? String(number) : fallback;
	}
	function normalizeBasicGallerySettings(settings) {
		if (!settings || typeof settings !== 'object') return settings;
		const defaults = basicGalleryWidgetDefaults();
		Object.keys(defaults).forEach((key) => { if (settings[key] === undefined) settings[key] = cloneSettingValue(defaults[key]); });
		const seenIds = new Set();
		settings.images = (Array.isArray(settings.images) ? settings.images : []).map(normalizeImageCarouselImage).filter((item) => {
			if (!item.url || seenIds.has(item.id)) return false;
			seenIds.add(item.id); return true;
		});
		settings.imageResolution = imageCarouselResolutionOptions.includes(settings.imageResolution) ? settings.imageResolution : 'thumbnail';
		settings.customImageWidth = clamp(Math.round(Number(settings.customImageWidth) || 150), 1, 4096);
		settings.customImageHeight = clamp(Math.round(Number(settings.customImageHeight) || 150), 1, 4096);
		settings.columns = normalizeBasicGalleryColumnCount(settings.columns, '4');
		settings.columnsTablet = normalizeBasicGalleryColumnCount(settings.columnsTablet, '2');
		settings.columnsMobile = normalizeBasicGalleryColumnCount(settings.columnsMobile, '1');
		settings.captionType = ['none', 'caption'].includes(settings.captionType) ? settings.captionType : 'caption';
		settings.linkType = ['none', 'media', 'attachment'].includes(settings.linkType) ? settings.linkType : 'media';
		settings.lightbox = ['default', 'yes', 'no'].includes(settings.lightbox) ? settings.lightbox : 'default';
		settings.orderBy = settings.orderBy === 'random' ? 'random' : 'default';
		settings.gapMode = ['default', 'no_gap', 'narrow', 'extended', 'wide', 'custom'].includes(settings.gapMode) ? settings.gapMode : 'default';
		settings.imageBorderType = imageCarouselBorderOptions.includes(settings.imageBorderType) ? settings.imageBorderType : 'default';
		settings.captionAlignment = ['left', 'center', 'right', 'justify'].includes(settings.captionAlignment) ? settings.captionAlignment : 'center';
		['captionAlignmentTablet', 'captionAlignmentMobile'].forEach((key) => { settings[key] = settings[key] === '' || ['left', 'center', 'right', 'justify'].includes(settings[key]) ? settings[key] : ''; });
		normalizeWidgetAdvancedSettings(settings);
		return settings;
	}
	function featureShowcaseMetricDefaults(index = 0) {
		const presets = [
			{ label: 'Wheelbase', value: '2680', unit: 'MM' },
			{ label: 'Max Horsepower', value: '114', unit: 'PS' },
			{ label: 'Max Torque', value: '150', unit: 'NM' },
		];
		return { ...(presets[index] || presets[0]) };
	}
	function featureShowcaseImageDefaults() {
		return { imageSource: 'ckfinder', url: '', alt: '' };
	}
	function featureShowcaseWidgetDefaults() {
		return {
			...widgetAdvancedDefaults(),
			template: 'specifications_metrics',
			title: '', subtitle: '', description: '',
			metrics: [0, 1, 2].map((index) => featureShowcaseMetricDefaults(index)),
			images: [featureShowcaseImageDefaults(), featureShowcaseImageDefaults(), featureShowcaseImageDefaults()],
			textPosition: 'left', textPositionTablet: '', textPositionMobile: '',
			imagePosition: 'right', imagePositionTablet: '', imagePositionMobile: '',
			textAlign: 'left', textAlignTablet: '', textAlignMobile: '',
			verticalAlign: 'center', verticalAlignTablet: '', verticalAlignMobile: '',
			horizontalAlign: 'center', horizontalAlignTablet: '', horizontalAlignMobile: '',
			metricColumns: '2', metricColumnsTablet: '', metricColumnsMobile: '',
			contentWidth: '42%', contentWidthTablet: '', contentWidthMobile: '',
			imageWidth: '58%', imageWidthTablet: '', imageWidthMobile: '',
			imageHeight: '420px', imageHeightTablet: '340px', imageHeightMobile: '220px',
			threeMetricPosition: 'left', threeMetricPositionTablet: '', threeMetricPositionMobile: '',
			featuredImagePosition: '1', featuredImagePositionTablet: '', featuredImagePositionMobile: '',
			tallImagePosition: 'left', tallImagePositionTablet: '', tallImagePositionMobile: '',
			mediaOrder: ['1', '2', '3'],
			containerWidth: '1140px', containerWidthTablet: '', containerWidthMobile: '', gap: '24px', gapTablet: '', gapMobile: '', imageRadius: '45px', imageRadiusTablet: '', imageRadiusMobile: '',
			backgroundColor: '#ffffff', performanceBackgroundColor: '#212529',
			headingGradientStart: '#0099d5', headingGradientEnd: '#2be581',
			titleColor: '', subtitleColor: '', descriptionColor: '', metricLabelColor: '', metricValueColor: '', metricUnitColor: '',
			titleFontFamily: 'inherit', titleFontSize: '48px', titleFontSizeTablet: '', titleFontSizeMobile: '', titleFontWeight: '700', titleLineHeight: '1.2em', titleLineHeightTablet: '', titleLineHeightMobile: '', titleLetterSpacing: '0px', titleLetterSpacingTablet: '', titleLetterSpacingMobile: '', titleWordSpacing: '0px', titleWordSpacingTablet: '', titleWordSpacingMobile: '', titleTextTransform: 'none', titleFontStyle: 'normal', titleTextDecoration: 'none', titleTextShadow: 'none',
			descriptionFontFamily: 'inherit', descriptionFontSize: '16px', descriptionFontSizeTablet: '', descriptionFontSizeMobile: '', descriptionFontWeight: '400', descriptionLineHeight: '1.5em', descriptionLineHeightTablet: '', descriptionLineHeightMobile: '', descriptionLetterSpacing: '0px', descriptionLetterSpacingTablet: '', descriptionLetterSpacingMobile: '', descriptionWordSpacing: '0px', descriptionWordSpacingTablet: '', descriptionWordSpacingMobile: '', descriptionTextTransform: 'none', descriptionFontStyle: 'normal', descriptionTextDecoration: 'none', descriptionTextShadow: 'none',
			subtitleFontFamily: 'inherit', subtitleFontSize: '20px', subtitleFontSizeTablet: '', subtitleFontSizeMobile: '', subtitleFontWeight: '400', subtitleLineHeight: '1.5em', subtitleLineHeightTablet: '', subtitleLineHeightMobile: '', subtitleLetterSpacing: '0px', subtitleLetterSpacingTablet: '', subtitleLetterSpacingMobile: '', subtitleWordSpacing: '0px', subtitleWordSpacingTablet: '', subtitleWordSpacingMobile: '', subtitleTextTransform: 'none', subtitleFontStyle: 'normal', subtitleTextDecoration: 'none', subtitleTextShadow: 'none',
			metricLabelFontFamily: 'inherit', metricLabelFontSize: '20px', metricLabelFontSizeTablet: '', metricLabelFontSizeMobile: '', metricLabelFontWeight: '400', metricLabelLineHeight: '1.3em', metricLabelLineHeightTablet: '', metricLabelLineHeightMobile: '', metricLabelLetterSpacing: '0px', metricLabelLetterSpacingTablet: '', metricLabelLetterSpacingMobile: '', metricLabelWordSpacing: '0px', metricLabelWordSpacingTablet: '', metricLabelWordSpacingMobile: '', metricLabelTextTransform: 'none', metricLabelFontStyle: 'normal', metricLabelTextDecoration: 'none', metricLabelTextShadow: 'none',
			metricValueFontFamily: 'inherit', metricValueFontSize: '74px', metricValueFontSizeTablet: '', metricValueFontSizeMobile: '', metricValueFontWeight: '700', metricValueLineHeight: '1em', metricValueLineHeightTablet: '', metricValueLineHeightMobile: '', metricValueLetterSpacing: '0px', metricValueLetterSpacingTablet: '', metricValueLetterSpacingMobile: '', metricValueWordSpacing: '0px', metricValueWordSpacingTablet: '', metricValueWordSpacingMobile: '', metricValueTextTransform: 'none', metricValueFontStyle: 'normal', metricValueTextDecoration: 'none', metricValueTextShadow: 'none',
			metricUnitFontFamily: 'inherit', metricUnitFontSize: '20px', metricUnitFontSizeTablet: '', metricUnitFontSizeMobile: '', metricUnitFontWeight: '400', metricUnitLineHeight: '1em', metricUnitLineHeightTablet: '', metricUnitLineHeightMobile: '', metricUnitLetterSpacing: '0px', metricUnitLetterSpacingTablet: '', metricUnitLetterSpacingMobile: '', metricUnitWordSpacing: '0px', metricUnitWordSpacingTablet: '', metricUnitWordSpacingMobile: '', metricUnitTextTransform: 'none', metricUnitFontStyle: 'normal', metricUnitTextDecoration: 'none', metricUnitTextShadow: 'none',
		};
	}
	function normalizeFeatureShowcaseMediaUrl(value) {
		const url = String(value == null ? '' : value).trim();
		if (!url || /[\u0000-\u001f\u007f]/.test(url) || /^(?:javascript|vbscript|data):/i.test(url) || url.startsWith('//')) return '';
		return /^(?:https?:\/\/|\/)/i.test(url) ? url : '';
	}
	function normalizeFeatureShowcaseMedia(item) {
		const source = item && typeof item === 'object' && !Array.isArray(item) ? item : {};
		return { imageSource: source.imageSource === 'url' ? 'url' : 'ckfinder', url: normalizeFeatureShowcaseMediaUrl(source.url), alt: String(source.alt == null ? '' : source.alt).trim() };
	}
	function normalizeFeatureShowcaseLength(value, fallback) {
		const raw = String(value == null ? '' : value).trim();
		return /^(?:\d+(?:\.\d+)?)(?:px|%|rem|em|vw|vh|auto)$/i.test(raw) ? raw : fallback;
	}
	function normalizeFeatureShowcaseSettings(settings) {
		if (!settings || typeof settings !== 'object') return settings;
		const defaults = featureShowcaseWidgetDefaults();
		Object.keys(defaults).forEach((key) => { if (settings[key] === undefined) settings[key] = cloneSettingValue(defaults[key]); });
		const templates = ['specifications_metrics', 'specifications_hero', 'performance_collage', 'exterior_gallery', 'feature_image'];
		const positions = ['top', 'bottom', 'left', 'right'];
		const alignments = ['left', 'center', 'right'];
		const verticalAlignments = ['start', 'center', 'end'];
		settings.template = templates.includes(settings.template) ? settings.template : 'specifications_metrics';
		settings.title = String(settings.title == null ? '' : settings.title);
		settings.subtitle = String(settings.subtitle == null ? '' : settings.subtitle);
		settings.description = String(settings.description == null ? '' : settings.description);
		settings.metrics = (Array.isArray(settings.metrics) ? settings.metrics : []).slice(0, 4).map((metric) => {
			const source = metric && typeof metric === 'object' && !Array.isArray(metric) ? metric : {};
			return { label: String(source.label == null ? '' : source.label), value: String(source.value == null ? '' : source.value), unit: String(source.unit == null ? '' : source.unit) };
		});
		if (settings.metrics.length === 0) settings.metrics = [0, 1, 2].map((index) => featureShowcaseMetricDefaults(index));
		while (settings.metrics.length < 1) settings.metrics.push(featureShowcaseMetricDefaults(settings.metrics.length));
		settings.images = (Array.isArray(settings.images) ? settings.images : []).slice(0, 3).map(normalizeFeatureShowcaseMedia);
		while (settings.images.length < 3) settings.images.push(featureShowcaseImageDefaults());
		settings.textPosition = positions.includes(settings.textPosition) ? settings.textPosition : defaults.textPosition;
		['textPositionTablet', 'textPositionMobile'].forEach((responsiveKey) => { settings[responsiveKey] = settings[responsiveKey] === '' || positions.includes(settings[responsiveKey]) ? settings[responsiveKey] : ''; });
		settings.imagePosition = positions.includes(settings.imagePosition) ? settings.imagePosition : defaults.imagePosition;
		settings.imagePositionTablet = settings.imagePositionTablet === '' || positions.includes(settings.imagePositionTablet) ? settings.imagePositionTablet : '';
		const mobileImagePosition = settings.imagePositionMobile;
		settings.imagePositionMobile = mobileImagePosition === ''
			? ''
			: (mobileImagePosition === 'left' ? 'top' : (mobileImagePosition === 'right' ? 'bottom' : (['top', 'bottom'].includes(mobileImagePosition) ? mobileImagePosition : '')));
		settings.textAlign = alignments.includes(settings.textAlign) ? settings.textAlign : 'left';
		settings.verticalAlign = verticalAlignments.includes(settings.verticalAlign) ? settings.verticalAlign : 'center';
		settings.horizontalAlign = alignments.includes(settings.horizontalAlign) ? settings.horizontalAlign : 'center';
		['textAlign', 'verticalAlign', 'horizontalAlign'].forEach((key) => {
			const allowed = ['textAlign', 'horizontalAlign'].includes(key) ? alignments : verticalAlignments;
			[`${key}Tablet`, `${key}Mobile`].forEach((responsiveKey) => { settings[responsiveKey] = settings[responsiveKey] === '' || allowed.includes(settings[responsiveKey]) ? settings[responsiveKey] : ''; });
		});
		settings.metricColumns = ['1', '2'].includes(String(settings.metricColumns)) ? String(settings.metricColumns) : '2';
		['metricColumnsTablet', 'metricColumnsMobile'].forEach((key) => { settings[key] = settings[key] === '' || ['1', '2'].includes(String(settings[key])) ? String(settings[key]) : ''; });
		settings.threeMetricPosition = ['left', 'center'].includes(settings.threeMetricPosition) ? settings.threeMetricPosition : 'left';
		['threeMetricPositionTablet', 'threeMetricPositionMobile'].forEach((key) => { settings[key] = settings[key] === '' || ['left', 'center'].includes(settings[key]) ? settings[key] : ''; });
		settings.featuredImagePosition = ['1', '2', '3'].includes(String(settings.featuredImagePosition)) ? String(settings.featuredImagePosition) : '1';
		settings.tallImagePosition = ['left', 'right'].includes(settings.tallImagePosition) ? settings.tallImagePosition : 'left';
		['featuredImagePositionTablet', 'featuredImagePositionMobile'].forEach((key) => { settings[key] = settings[key] === '' || ['1', '2', '3'].includes(String(settings[key])) ? String(settings[key]) : ''; });
		['tallImagePositionTablet', 'tallImagePositionMobile'].forEach((key) => { settings[key] = settings[key] === '' || ['left', 'right'].includes(settings[key]) ? settings[key] : ''; });
		const order = Array.isArray(settings.mediaOrder) ? settings.mediaOrder.map((value) => String(value)) : [];
		settings.mediaOrder = [...new Set(order.filter((value) => ['1', '2', '3'].includes(value)))];
		['1', '2', '3'].forEach((value) => { if (!settings.mediaOrder.includes(value)) settings.mediaOrder.push(value); });
		settings.containerWidth = normalizeFeatureShowcaseLength(settings.containerWidth, '1140px');
		settings.gap = normalizeFeatureShowcaseLength(settings.gap, '24px');
		settings.imageRadius = normalizeFeatureShowcaseLength(settings.imageRadius, '45px');
		settings.imageHeight = normalizeFeatureShowcaseLength(settings.imageHeight, defaults.imageHeight);
		['imageHeightTablet', 'imageHeightMobile'].forEach((responsiveKey) => { settings[responsiveKey] = settings[responsiveKey] === '' ? '' : normalizeFeatureShowcaseLength(settings[responsiveKey], defaults[responsiveKey]); });
		['contentWidth', 'imageWidth'].forEach((key) => {
			settings[key] = normalizeFeatureShowcaseLength(settings[key], defaults[key]);
			[`${key}Tablet`, `${key}Mobile`].forEach((responsiveKey) => { settings[responsiveKey] = settings[responsiveKey] === '' ? '' : normalizeFeatureShowcaseLength(settings[responsiveKey], ''); });
		});
		['backgroundColor', 'performanceBackgroundColor', 'headingGradientStart', 'headingGradientEnd', 'titleColor', 'subtitleColor', 'descriptionColor', 'metricLabelColor', 'metricValueColor', 'metricUnitColor'].forEach((key) => { settings[key] = String(settings[key] == null ? defaults[key] || '' : settings[key]).trim(); });
		normalizeWidgetAdvancedSettings(settings);
		return settings;
	}
	function iconListWidgetDefaults() {
		return {
			...widgetAdvancedDefaults(),
			layout: 'traditional',
			items: [
				{ id: uid('ili'), text: 'List Item #1', iconStyle: 'solid', iconName: 'check', iconClass: 'fas fa-check', linkUrl: '', linkTarget: '', linkNofollow: false, linkCustomAttributes: [] },
				{ id: uid('ili'), text: 'List Item #2', iconStyle: 'solid', iconName: 'times', iconClass: 'fas fa-times', linkUrl: '', linkTarget: '', linkNofollow: false, linkCustomAttributes: [] },
				{ id: uid('ili'), text: 'List Item #3', iconStyle: 'solid', iconName: 'dot-circle', iconClass: 'fas fa-dot-circle', linkUrl: '', linkTarget: '', linkNofollow: false, linkCustomAttributes: [] },
			],
			applyLinkOn: 'full_width',
			spaceBetween: '15px', spaceBetweenTablet: '', spaceBetweenMobile: '',
			alignment: 'start', alignmentTablet: '', alignmentMobile: '',
			divider: false, dividerStyle: 'solid', dividerWeight: '1px', dividerWidth: '100%', dividerHeight: '100%', dividerColor: '#dddddd',
			iconColor: '', iconColorHover: '', iconTransitionDuration: 0.3,
			iconSize: '14px', iconSizeTablet: '', iconSizeMobile: '', iconGap: '20px', iconGapTablet: '', iconGapMobile: '',
			iconHorizontalAlignment: '', iconHorizontalAlignmentTablet: '', iconHorizontalAlignmentMobile: '', iconVerticalAlignment: '', iconVerticalAlignmentTablet: '', iconVerticalAlignmentMobile: '',
			iconVerticalOffset: '0px', iconVerticalOffsetTablet: '', iconVerticalOffsetMobile: '',
			textColor: '', textColorHover: '', textTransitionDuration: 0.3,
			textFontFamily: 'inherit', textFontSize: '16px', textFontSizeTablet: '', textFontSizeMobile: '', textFontWeight: '400',
			textLineHeight: '1.5em', textLineHeightTablet: '', textLineHeightMobile: '', textLetterSpacing: '0px', textLetterSpacingTablet: '', textLetterSpacingMobile: '',
			textWordSpacing: '0px', textWordSpacingTablet: '', textWordSpacingMobile: '', textTextTransform: 'none', textFontStyle: 'normal', textTextDecoration: 'none', textTextShadow: 'none',
		};
	}
	function normalizeIconListSettings(settings) {
		if (!settings || typeof settings !== 'object') return settings;
		const defaults = iconListWidgetDefaults();
		Object.keys(defaults).forEach((key) => { if (settings[key] === undefined) settings[key] = cloneSettingValue(defaults[key]); });
		settings.layout = ['traditional', 'inline'].includes(settings.layout) ? settings.layout : 'traditional';
		settings.applyLinkOn = ['full_width', 'inline'].includes(settings.applyLinkOn) ? settings.applyLinkOn : 'full_width';
		const seenIds = new Set();
		settings.items = (Array.isArray(settings.items) ? settings.items : defaults.items).map((item, index) => {
			const source = item && typeof item === 'object' ? item : {};
			let id = String(source.id || '').trim().replace(/[^A-Za-z0-9_-]/g, '');
			if (!id || seenIds.has(id)) id = uid('ili');
			seenIds.add(id);
			const parsed = parseIconWidgetClassParts(source.iconClass);
			const style = ['regular', 'solid', 'brands', 'light', 'duotone'].includes(source.iconStyle) ? source.iconStyle : (parsed.style || 'solid');
			const name = String(source.iconName || parsed.name || 'check').trim().toLowerCase().replace(/^fa-/, '').replace(/[^a-z0-9-]/g, '') || 'check';
			return { id, text: String(source.text == null ? ('List Item #' + (index + 1)) : source.text), iconStyle: style, iconName: name, iconClass: iconWidgetClassName(style, name), linkUrl: String(source.linkUrl || '').trim(), linkTarget: source.linkTarget === '_blank' ? '_blank' : '', linkNofollow: !!source.linkNofollow, linkCustomAttributes: normalizeAttributes(source.linkCustomAttributes) };
		});
		if (!settings.items.length) settings.items = cloneSettingValue(defaults.items);
		settings.alignment = ['start', 'center', 'end'].includes(settings.alignment) ? settings.alignment : 'start';
		['alignmentTablet', 'alignmentMobile'].forEach((key) => { settings[key] = settings[key] === '' || ['start', 'center', 'end'].includes(settings[key]) ? settings[key] : ''; });
		settings.divider = !!settings.divider;
		settings.dividerStyle = ['solid', 'double', 'dotted', 'dashed'].includes(settings.dividerStyle) ? settings.dividerStyle : 'solid';
		settings.iconHorizontalAlignment = ['', 'left', 'center', 'right'].includes(settings.iconHorizontalAlignment) ? settings.iconHorizontalAlignment : '';
		settings.iconVerticalAlignment = ['', 'flex-start', 'center', 'flex-end'].includes(settings.iconVerticalAlignment) ? settings.iconVerticalAlignment : '';
		['iconHorizontalAlignmentTablet', 'iconHorizontalAlignmentMobile'].forEach((key) => { settings[key] = ['', 'left', 'center', 'right'].includes(settings[key]) ? settings[key] : ''; });
		['iconVerticalAlignmentTablet', 'iconVerticalAlignmentMobile'].forEach((key) => { settings[key] = ['', 'flex-start', 'center', 'flex-end'].includes(settings[key]) ? settings[key] : ''; });
		settings.iconTransitionDuration = clamp(Number(settings.iconTransitionDuration) || 0, 0, 10);
		settings.textTransitionDuration = clamp(Number(settings.textTransitionDuration) || 0, 0, 10);
		normalizeWidgetAdvancedSettings(settings);
		return settings;
	}
	function iconBoxWidgetDefaults() {
		return {
			...widgetAdvancedDefaults(),
			iconStyle: 'regular', iconName: 'star', iconClass: 'far fa-star', view: 'default', shape: 'circle',
			title: 'This is the heading',
			description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut elit tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo.',
			linkUrl: '', linkTarget: '', linkNofollow: false, linkCustomAttributes: [], titleTag: 'h3', titleFontSizeMode: 'auto', dynamicBindings: {},
			iconPosition: 'top', iconPositionTablet: '', iconPositionMobile: '',
			alignment: 'center', alignmentTablet: '', alignmentMobile: '',
			iconSpacing: '15px', iconSpacingTablet: '', iconSpacingMobile: '',
			contentSpacing: '0px', contentSpacingTablet: '', contentSpacingMobile: '',
			primaryColor: '#69727d', primaryColorHover: '', secondaryColor: '#ffffff', secondaryColorHover: '',
			iconSize: '50px', iconSizeTablet: '', iconSizeMobile: '',
			iconPadding: '0px', iconPaddingTablet: '', iconPaddingMobile: '',
			iconRotate: '0deg', iconRotateTablet: '', iconRotateMobile: '',
			iconBorderWidthTop: '1px', iconBorderWidthRight: '1px', iconBorderWidthBottom: '1px', iconBorderWidthLeft: '1px',
			iconBorderWidthTopTablet: '', iconBorderWidthRightTablet: '', iconBorderWidthBottomTablet: '', iconBorderWidthLeftTablet: '',
			iconBorderWidthTopMobile: '', iconBorderWidthRightMobile: '', iconBorderWidthBottomMobile: '', iconBorderWidthLeftMobile: '',
			iconBorderRadiusTop: '0px', iconBorderRadiusRight: '0px', iconBorderRadiusBottom: '0px', iconBorderRadiusLeft: '0px',
			iconBorderRadiusTopTablet: '', iconBorderRadiusRightTablet: '', iconBorderRadiusBottomTablet: '', iconBorderRadiusLeftTablet: '',
			iconBorderRadiusTopMobile: '', iconBorderRadiusRightMobile: '', iconBorderRadiusBottomMobile: '', iconBorderRadiusLeftMobile: '',
			hoverAnimation: 'none',
			titleColor: '', titleFontFamily: 'inherit', titleFontSize: '29px', titleFontSizeTablet: '', titleFontSizeMobile: '', titleFontWeight: '400',
			titleLineHeight: '1.2em', titleLineHeightTablet: '', titleLineHeightMobile: '', titleLetterSpacing: '0px', titleLetterSpacingTablet: '', titleLetterSpacingMobile: '',
			titleWordSpacing: '0px', titleWordSpacingTablet: '', titleWordSpacingMobile: '', titleTextTransform: 'none', titleFontStyle: 'normal', titleTextDecoration: 'none',
			titleTextStrokeWidth: '0px', titleTextStrokeWidthTablet: '', titleTextStrokeWidthMobile: '', titleTextStrokeColor: '#000000', titleTextShadow: 'none',
			descriptionColor: '', descriptionFontFamily: 'inherit', descriptionFontSize: '16px', descriptionFontSizeTablet: '', descriptionFontSizeMobile: '', descriptionFontWeight: '400',
			descriptionLineHeight: '1.5em', descriptionLineHeightTablet: '', descriptionLineHeightMobile: '', descriptionLetterSpacing: '0px', descriptionLetterSpacingTablet: '', descriptionLetterSpacingMobile: '',
			descriptionWordSpacing: '0px', descriptionWordSpacingTablet: '', descriptionWordSpacingMobile: '', descriptionTextTransform: 'none', descriptionFontStyle: 'normal', descriptionTextDecoration: 'none', descriptionTextShadow: 'none',
		};
	}
	const iconBoxHoverAnimations = Object.freeze(['none', 'grow', 'shrink', 'pulse', 'pulse-grow', 'pulse-shrink', 'push', 'pop', 'bounce-in', 'bounce-out', 'rotate', 'grow-rotate', 'float', 'sink', 'bob', 'hang', 'skew', 'skew-forward', 'skew-backward', 'wobble-vertical', 'wobble-horizontal', 'wobble-to-bottom-right', 'wobble-to-top-right', 'wobble-top', 'wobble-bottom', 'wobble-skew', 'buzz', 'buzz-out']);
	function normalizeIconBoxSettings(settings) {
		if (!settings || typeof settings !== 'object') return settings;
		const hadTitleFontSizeMode = settings.titleFontSizeMode !== undefined;
		const legacyTitleFontSize = String(settings.titleFontSize ?? '').trim();
		const defaults = iconBoxWidgetDefaults();
		Object.keys(defaults).forEach((key) => { if (settings[key] === undefined) settings[key] = cloneSettingValue(defaults[key]); });
		const parsed = parseIconWidgetClassParts(settings.iconClass);
		const style = String(settings.iconStyle || parsed.style || 'regular').trim().toLowerCase();
		settings.iconStyle = ['regular', 'solid', 'brands', 'light', 'duotone'].includes(style) ? style : 'regular';
		settings.iconName = String(settings.iconName || parsed.name || 'star').trim().toLowerCase().replace(/^fa-/, '').replace(/[^a-z0-9-]/g, '') || 'star';
		settings.iconClass = iconWidgetClassName(settings.iconStyle, settings.iconName);
		settings.view = ['default', 'stacked', 'framed'].includes(settings.view) ? settings.view : 'default';
		settings.shape = ['circle', 'rounded', 'square'].includes(settings.shape) ? settings.shape : 'circle';
		settings.titleTag = imageBoxTitleTagOptions.includes(settings.titleTag) ? settings.titleTag : 'h3';
		settings.titleFontSizeMode = hadTitleFontSizeMode
			? (['auto', 'custom'].includes(settings.titleFontSizeMode) ? settings.titleFontSizeMode : 'auto')
			: (legacyTitleFontSize && legacyTitleFontSize !== '29px' ? 'custom' : 'auto');
		settings.iconPosition = imageBoxPositionOptions.includes(settings.iconPosition) ? settings.iconPosition : 'top';
		settings.alignment = imageBoxAlignmentOptions.includes(settings.alignment) ? settings.alignment : 'center';
		['iconPositionTablet', 'iconPositionMobile'].forEach((key) => { settings[key] = settings[key] === '' || imageBoxPositionOptions.includes(settings[key]) ? settings[key] : ''; });
		['alignmentTablet', 'alignmentMobile'].forEach((key) => { settings[key] = settings[key] === '' || imageBoxAlignmentOptions.includes(settings[key]) ? settings[key] : ''; });
		settings.hoverAnimation = iconBoxHoverAnimations.includes(settings.hoverAnimation) ? settings.hoverAnimation : 'none';
		settings.linkTarget = settings.linkTarget === '_blank' ? '_blank' : '';
		settings.linkNofollow = !!settings.linkNofollow;
		settings.linkCustomAttributes = normalizeAttributes(settings.linkCustomAttributes);
		settings.dynamicBindings = settings.dynamicBindings && typeof settings.dynamicBindings === 'object' && !Array.isArray(settings.dynamicBindings) ? { ...settings.dynamicBindings } : {};
		['title', 'description', 'linkUrl'].forEach((key) => { settings[key] = String(settings[key] == null ? '' : settings[key]); });
		normalizeWidgetAdvancedSettings(settings);
		return settings;
	}
	function accordionStateDefaults(suffix, backgroundColor, titleColor, iconColor) {
		return {
			['accordionBackgroundType' + suffix]: 'classic',
			['accordionBackgroundColor' + suffix]: backgroundColor,
			['accordionGradientColorOne' + suffix]: backgroundColor,
			['accordionGradientLocationOne' + suffix]: 0,
			['accordionGradientColorTwo' + suffix]: '#eef2f6',
			['accordionGradientLocationTwo' + suffix]: 100,
			['accordionGradientType' + suffix]: 'linear',
			['accordionGradientAngle' + suffix]: 180,
			['accordionGradientPosition' + suffix]: 'center center',
			['accordionBorderType' + suffix]: 'default',
			['accordionBorderWidth' + suffix]: '1px',
			['accordionBorderColor' + suffix]: '#d5dae3',
			['accordionBoxShadowEnabled' + suffix]: false,
			['accordionBoxShadowColor' + suffix]: 'rgba(0,0,0,.2)',
			['accordionBoxShadowX' + suffix]: '0px',
			['accordionBoxShadowY' + suffix]: '0px',
			['accordionBoxShadowBlur' + suffix]: '0px',
			['accordionBoxShadowSpread' + suffix]: '0px',
			['accordionBoxShadowInset' + suffix]: false,
			['headerTitleColor' + suffix]: titleColor,
			['headerTextShadow' + suffix]: 'none',
			['headerTextStrokeWidth' + suffix]: '0px',
			['headerTextStrokeColor' + suffix]: titleColor,
			['headerIconColor' + suffix]: iconColor,
		};
	}
	const ACCORDION_STYLE_STATES = Object.freeze([
		{ value: 'normal', label: 'Normal' },
		{ value: 'hover', label: 'Hover' },
		{ value: 'active', label: 'Active' },
	]);
	const ACCORDION_BORDER_TYPES = Object.freeze(['default', 'none', 'solid', 'double', 'dotted', 'dashed', 'groove']);
	const ACCORDION_GRADIENT_TYPES = Object.freeze(['linear', 'radial']);
	function normalizeTabsDirection(value) {
		const raw = String(value || '').trim().toLowerCase();
		return ['row', 'row-reverse', 'column', 'column-reverse'].includes(raw) ? raw : 'row';
	}
	function normalizeTabsJustify(value) {
		const raw = String(value || '').trim().toLowerCase();
		return ['flex-start', 'center', 'flex-end', 'stretch'].includes(raw) ? raw : 'flex-start';
	}
	function normalizeTabsAlignTitle(value) {
		const raw = String(value || '').trim().toLowerCase();
		return ['left', 'center', 'right'].includes(raw) ? raw : 'center';
	}
	function normalizeTabsBreakpoint(value) {
		const raw = String(value || '').trim().toLowerCase();
		return ['mobile', 'tablet', 'none'].includes(raw) ? raw : 'mobile';
	}
	function normalizeTabsWidthUnit(value) {
		const raw = String(value || '').trim().toLowerCase();
		return raw === '%' ? '%' : 'px';
	}
	function normalizeTabsItemClass(value) {
		return String(value || '').trim();
	}
	function normalizeTabsCssId(value) {
		return String(value || '').trim().replace(/\s+/g, '-');
	}
	function normalizeTabsWidthValue(value) {
		if (value === '' || value === null || value === undefined) return '';
		const num = Number(value);
		if (!Number.isFinite(num) || num <= 0) return '';
		return String(Math.round(num * 100) / 100);
	}
	function tabsRowDirection(value) {
		const direction = normalizeTabsDirection(value);
		return direction === 'row' || direction === 'row-reverse';
	}
	function tabsIconClassForItem(item, active = false) {
		if (!item || typeof item !== 'object') return '';
		if (active && String(item.activeIconClass || '').trim()) return String(item.activeIconClass || '').trim();
		return String(item.iconClass || '').trim();
	}
	function isInteractiveCanvasTarget(target) {
		if (!target || typeof target.closest !== 'function') return false;
		return !!target.closest('[data-pb-interactive="true"]');
	}
	function isNestedCanvasDropTarget(target) {
		if (!target || typeof target.closest !== 'function') return false;
		return !!target.closest('[data-pb-nested-dropzone="true"]');
	}
	function findNestedCanvasDropTargetFromEvent(event, parentEl = null) {
		const target = event && event.target && typeof event.target.closest === 'function'
			? event.target.closest('[data-pb-nested-dropzone="true"]')
			: null;
		if (target && (!parentEl || (target !== parentEl && parentEl.contains(target)))) return target;

		const x = Number(event && event.clientX);
		const y = Number(event && event.clientY);
		if (!Number.isFinite(x) || !Number.isFinite(y) || !document.elementsFromPoint) return null;

		const elements = document.elementsFromPoint(x, y);
		for (const el of elements) {
			if (!el || el === parentEl || typeof el.closest !== 'function') continue;
			const nested = el.closest('[data-pb-nested-dropzone="true"]');
			if (!nested || nested === parentEl) continue;
			if (!parentEl || parentEl.contains(nested)) return nested;
		}
		return null;
	}
	function clamp(v, min, max) {
		return Math.min(max, Math.max(min, v));
	}
	function cssSize(value, fallback = '') {
		if (value === null || value === undefined || value === '') return fallback;
		if (typeof value === 'number') return value === 0 ? '0' : value + 'px';
		const out = String(value).trim();
		if (!out) return fallback;
		if (/^-?\d+(\.\d+)?$/.test(out)) return out === '0' ? '0' : out + 'px';
		return out;
	}
	function cssSpace(value, fallback = '0') {
		if (value === null || value === undefined || value === '') return fallback;
		const out = String(value).trim();
		if (!out) return fallback;
		if (out.toLowerCase() === 'auto') return 'auto';
		return cssSize(out, fallback);
	}
	function colorWithOpacity(color, opacity) {
		const raw = String(color || '').trim();
		if (!raw) return 'transparent';
		const alpha = Number(opacity);
		if (!Number.isFinite(alpha) || alpha >= 1) return raw;
		if (raw.startsWith('rgba(')) return raw.replace(/rgba\((.+),\s*[\d.]+\)/, 'rgba($1, ' + alpha + ')');
		if (raw.startsWith('rgb(')) return raw.replace('rgb(', 'rgba(').replace(')', ', ' + alpha + ')');
		const hex = raw.replace('#', '');
		const full = hex.length === 3 ? hex.split('').map(part => part + part).join('') : hex;
		if (/^[0-9a-fA-F]{6}$/.test(full)) {
			const r = parseInt(full.slice(0, 2), 16);
			const g = parseInt(full.slice(2, 4), 16);
			const b = parseInt(full.slice(4, 6), 16);
			return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
		}
		return raw;
	}
	function borderRadiusValue(settings) {
		if (settings.borderRadius) return cssSize(settings.borderRadius, '0');
		return [
			cssSize(settings.borderRadiusTL, '0'),
			cssSize(settings.borderRadiusTR, '0'),
			cssSize(settings.borderRadiusBR, '0'),
			cssSize(settings.borderRadiusBL, '0'),
		].join(' ');
	}
	function shadowValue(settings) {
		if (settings.shadowEnabled) {
			return [
				cssSize(settings.shadowH, '0'),
				cssSize(settings.shadowV, '0'),
				cssSize(settings.shadowBlur, '0'),
				cssSize(settings.shadowSpread, '0'),
				colorWithOpacity(settings.shadowColor || '#000000', settings.shadowOpacity == null ? 0.15 : settings.shadowOpacity),
			].join(' ');
		}
		return settings.boxShadow || 'none';
	}
	function gridRowsTemplate(value) {
		const out = String(value == null ? '' : value).trim();
		if (!out || out.toLowerCase() === 'auto') return '';
		if (/^\d+$/.test(out)) return 'repeat(' + Math.max(1, Number(out)) + ', minmax(0, auto))';
		return out;
	}
	function containerGridRowsTemplate(value) {
		const out = String(value == null ? '' : value).trim();
		if (!out || out.toLowerCase() === 'auto') return '';
		if (/^\d+$/.test(out)) return 'repeat(' + Math.max(1, Number(out)) + ', minmax(68px, auto))';
		const legacyFr = out.match(/^(\d+(?:\.\d+)?)fr$/i);
		if (legacyFr) return 'repeat(' + Math.max(1, Number(legacyFr[1])) + ', minmax(68px, auto))';
		return out;
	}
	function containerGridRowsCount(value) {
		const raw = String(value == null ? '' : value).trim();
		if (!raw || raw.toLowerCase() === 'auto') return 1;
		const repeatMatch = raw.match(/^repeat\(\s*(\d+)\s*,/i);
		if (repeatMatch) return clamp(Number(repeatMatch[1]), 1, 12);
		const frMatch = raw.match(/^(\d+(?:\.\d+)?)fr$/i);
		if (frMatch) return clamp(Number(frMatch[1]), 1, 12);
		const numericMatch = raw.match(/^(\d+(?:\.\d+)?)/);
		if (numericMatch) return clamp(Number(numericMatch[1]), 1, 12);
		return 1;
	}
	function normalizeAttributes(attrs) {
		if (!Array.isArray(attrs)) return [];
		return attrs
			.map(attr => ({
				name: String(attr && (attr.name || attr.key) ? (attr.name || attr.key) : '').trim(),
				value: attr && attr.value != null ? String(attr.value) : '',
			}))
			.filter(attr => attr.name);
	}
	function responsiveSuffix(device) {
		if (device === 'tablet') return 'Tablet';
		if (device === 'mobile') return 'Mobile';
		return '';
	}
	function responsiveKey(base, device) {
		return base + responsiveSuffix(device);
	}
	function cloneSettingValue(value) {
		if (Array.isArray(value) || (value && typeof value === 'object')) return jclone(value);
		return value;
	}
	function seedResponsiveSettings(settings, force = false) {
		if (!settings || typeof settings !== 'object') return;
		const bases = new Set();
		Object.keys(settings).forEach((key) => {
			if (key.endsWith('Tablet')) bases.add(key.slice(0, -6));
			if (key.endsWith('Mobile')) bases.add(key.slice(0, -6));
		});
		bases.forEach((base) => {
			if (!Object.prototype.hasOwnProperty.call(settings, base)) return;
			const baseValue = settings[base];
			['Tablet', 'Mobile'].forEach((suffix) => {
				const key = base + suffix;
				if (!Object.prototype.hasOwnProperty.call(settings, key)) return;
				const current = settings[key];
				if (force || current === '' || current === null || current === undefined) {
					settings[key] = cloneSettingValue(baseValue);
				}
			});
		});
	}

	

	

	function baseNodeLabel(type, fallback = 'Widget') { return moduleDefinition(type)?.label || fallback; }

	function displayNodeLabel(node) {
		if (!node) return '';
		const isGridContainer = isCont(node.type) && (node.settings?.displayType || 'flex') === 'grid';
		const base = isGridContainer ? 'Grid' : baseNodeLabel(node.type, String(node.label || 'Widget').trim() || 'Widget');
		const suffix = String(node.labelSuffix || '').trim();
		return suffix ? (base + ' ' + suffix) : base;
	}

	// Context menu: satu shell visual dipakai bersama, tetapi susunan item tetap
	// dipisahkan per target agar parity widget/layout tidak tercampur.
	const contextMenuDefinitions = Object.freeze({
		widget: Object.freeze([
			{ id: 'edit', label: 'Edit' },
			{ id: 'duplicate', label: 'Duplicate', shortcut: 'Ctrl + D' },
			{ id: 'separator-duplicate', separator: true },
			{ id: 'copy', label: 'Copy', shortcut: 'Ctrl + C' },
			{ id: 'paste', label: 'Paste', shortcut: 'Ctrl + V' },
			{ id: 'pasteStyle', label: 'Paste style', shortcut: 'Ctrl + Shift + V' },
			{ id: 'pasteExternal', label: 'Paste from other site' },
			{ id: 'resetStyle', label: 'Reset style' },
			{ id: 'separator-global', separator: true },
			{ id: 'saveGlobal', label: 'Save as global' },
			{ id: 'separator-structure', separator: true },
			{ id: 'structure', label: 'Structure', shortcut: 'Ctrl + I' },
			{ id: 'separator-inspect', separator: true },
			{ id: 'inspect', label: 'Inspect element' },
			{ id: 'separator-delete', separator: true },
			{ id: 'delete', label: 'Delete', shortcut: 'Delete', danger: true },
		]),
		container: Object.freeze([
			{ id: 'edit', label: 'Edit Container' },
			{ id: 'duplicate', label: 'Duplicate', shortcut: 'Ctrl + D' },
			{ id: 'separator-add', separator: true },
			{ id: 'addContainer', label: 'Add New Container' },
			{ id: 'separator-clipboard', separator: true },
			{ id: 'copy', label: 'Copy', shortcut: 'Ctrl + C' },
			{ id: 'paste', label: 'Paste', shortcut: 'Ctrl + V' },
			{ id: 'pasteStyle', label: 'Paste style', shortcut: 'Ctrl + Shift + V' },
			{ id: 'pasteExternal', label: 'Paste from other site' },
			{ id: 'resetStyle', label: 'Reset style' },
			{ id: 'separator-template', separator: true },
			{ id: 'saveTemplate', label: 'Save as Template' },
			{ id: 'separator-structure', separator: true },
			{ id: 'structure', label: 'Structure', shortcut: 'Ctrl + I' },
			{ id: 'separator-inspect', separator: true },
			{ id: 'inspect', label: 'Inspect element' },
			{ id: 'separator-delete', separator: true },
			{ id: 'delete', label: 'Delete', shortcut: 'Delete', danger: true },
		]),
		grid: Object.freeze([
			{ id: 'edit', label: 'Edit Grid' },
			{ id: 'duplicate', label: 'Duplicate', shortcut: 'Ctrl + D' },
			{ id: 'separator-add', separator: true },
			{ id: 'addContainer', label: 'Add New Container' },
			{ id: 'separator-clipboard', separator: true },
			{ id: 'copy', label: 'Copy', shortcut: 'Ctrl + C' },
			{ id: 'paste', label: 'Paste', shortcut: 'Ctrl + V' },
			{ id: 'pasteStyle', label: 'Paste style', shortcut: 'Ctrl + Shift + V' },
			{ id: 'pasteExternal', label: 'Paste from other site' },
			{ id: 'resetStyle', label: 'Reset style' },
			{ id: 'separator-template', separator: true },
			{ id: 'saveTemplate', label: 'Save as Template' },
			{ id: 'separator-structure', separator: true },
			{ id: 'structure', label: 'Structure', shortcut: 'Ctrl + I' },
			{ id: 'separator-inspect', separator: true },
			{ id: 'inspect', label: 'Inspect element' },
			{ id: 'separator-delete', separator: true },
			{ id: 'delete', label: 'Delete', shortcut: 'Delete', danger: true },
		]),
		gridColumn: Object.freeze([
			{ id: 'edit', label: 'Edit Grid' },
			{ id: 'duplicate', label: 'Duplicate', shortcut: 'Ctrl + D' },
			{ id: 'separator-add', separator: true },
			{ id: 'addContainer', label: 'Add New Container' },
			{ id: 'separator-clipboard', separator: true },
			{ id: 'copy', label: 'Copy', shortcut: 'Ctrl + C' },
			{ id: 'paste', label: 'Paste', shortcut: 'Ctrl + V' },
			{ id: 'pasteStyle', label: 'Paste style', shortcut: 'Ctrl + Shift + V' },
			{ id: 'pasteExternal', label: 'Paste from other site' },
			{ id: 'resetStyle', label: 'Reset style' },
			{ id: 'separator-template', separator: true },
			{ id: 'saveTemplate', label: 'Save as Template' },
			{ id: 'separator-structure', separator: true },
			{ id: 'structure', label: 'Structure', shortcut: 'Ctrl + I' },
			{ id: 'separator-inspect', separator: true },
			{ id: 'inspect', label: 'Inspect element' },
			{ id: 'separator-delete', separator: true },
			{ id: 'delete', label: 'Delete', shortcut: 'Delete', danger: true },
		]),
		formField: Object.freeze([
			{ id: 'edit', label: 'Edit Field' },
			{ id: 'duplicate', label: 'Duplicate Field', shortcut: 'Ctrl + D' },
			{ id: 'copy', label: 'Copy Field', shortcut: 'Ctrl + C' },
			{ id: 'separator-inspect', separator: true },
			{ id: 'inspect', label: 'Inspect element' },
			{ id: 'separator-delete', separator: true },
			{ id: 'delete', label: 'Delete Field', shortcut: 'Delete', danger: true },
		]),
	});

	function nodeLabelIcon(nodeOrType) {
		const node = nodeOrType && typeof nodeOrType === 'object' ? nodeOrType : null;
		if (node && isCont(node.type) && (node.settings?.displayType || 'flex') === 'grid') {
			return moduleDefinition(defaultGridType())?.icon || moduleDefinition(node.type)?.icon || 'fas fa-cube';
		}
		const type = node ? node.type : nodeOrType;
		return moduleDefinition(type)?.icon || 'fas fa-cube';
	}

	function makeNode(type) {
		const id = uid('n');
		const registeredDefinition = widgetRegistry?.get(type);
		if (registeredDefinition) {
			const node = {
				id,
				type,
				label: registeredDefinition.label,
				labelSuffix: '',
				settings: registeredDefinition.defaults(),
			};
			return typeof registeredDefinition.createNode === 'function' ? registeredDefinition.createNode(node) : node;
		}

		switch (type) {
			default: return null;
		}
	}

	// cloneItem untuk :clone prop pada sidebar draggable (persis pola builder lama)
	function cloneItem(origin) {
		const item = jclone(origin);
		item.id = uid('n');
		if (isCont(item.type) || isGrid(item.type)) {
			item.children = [];
			delete item.columns;
		}
		return item;
	}

	// ── CkEditorField ─────────────────────────────────────────────────────────
	const CkEditorField = {
		name: 'CkEditorField',
		props: { modelValue: { type: String, default: '' } },
		emits: ['update:modelValue'],
		setup(props, ctx) {
			const elId = uid('cke');
			let inst = null;
			onMounted(() => {
				const el = document.getElementById(elId);
				if (!el || !window.ClassicEditor) return;
				window.ClassicEditor.create(el, {
					toolbar: {
						items: [
							'heading', '|', 'bold', 'italic', 'link', 'bulletedList', 'numberedList', 'todoList',
							'|', 'outdent', 'indent', 'alignment', 'undo', 'redo', '|', 'CKFinder', 'imageUpload',
							'imageInsert', 'blockQuote', 'insertTable', 'removeFormat', 'underline', 'fontFamily',
							'fontSize', 'fontColor', 'highlight', 'selectAll',
						],
          shouldNotGroupWhenFull: false,
					},
					language: 'en',
					image: {
						styles: ['alignCenter', 'alignLeft', 'alignRight'],
						resizeOptions: [
							{ name: 'resizeImage:original', label: 'Default image width', value: null },
							{ name: 'resizeImage:25', label: '25% page width', value: '25' },
							{ name: 'resizeImage:50', label: '50% page width', value: '50' },
							{ name: 'resizeImage:75', label: '75% page width', value: '75' },
							{ name: 'resizeImage:100', label: '100% page width', value: '100' },
						],
						toolbar: [
							'imageTextAlternative', 'toggleImageCaption', '|', 'imageStyle:inline',
							'imageStyle:wrapText', 'imageStyle:breakText', 'imageStyle:side', '|', 'resizeImage', 'linkImage',
						],
					},
					table: {
						contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells', 'tableCellProperties', 'tableProperties'],
					},
					ckfinder: {
						openerMethod: 'modal',
						uploadUrl: new URL('/assets/plugins/ckfinder/core/connector/php/connector.php?command=QuickUpload&type=Images&responseType=json', window.location.origin).toString(),
					},
					licenseKey: '',
				}).then(ed => {
					inst = ed;
					ed.setData(props.modelValue || '');
					ed.model.document.on('change:data', () => ctx.emit('update:modelValue', ed.getData()));
				}).catch(console.error);
			});
			watch(() => props.modelValue, v => { if (inst && v !== inst.getData()) inst.setData(v || ''); });
			onBeforeUnmount(() => { if (inst) { inst.destroy(); inst = null; } });
			return { elId };
		},
		template: '<textarea :id="elId"></textarea>',
	};

	// ── BuilderNode ───────────────────────────────────────────────────────────
	const BuilderNode = {
		name: 'BuilderNode',
		components: { draggable },
		props: {
			node:        { type: Object,   required: true },
			parentNode: { type: Object, default: null },
			siblingIndex: { type: Number, default: -1 },
			selectedId:  { type: String,   default: '' },
			hoveredId:   { type: String,   default: '' },
			responsiveDevice: { type: String, default: 'desktop' },
			dynamicContext: { type: Object, default: () => ({}) },
			editorServices: { type: Object, default: () => ({}) },
			// Handlers dari app
			onAddContainer: { type: Function, required: true },
			onAddCol:       { type: Function, required: true },
			onSelect:       { type: Function, required: true },
			onSetHover:     { type: Function, required: true },
			onClearHover:   { type: Function, required: true },
			onRemove:       { type: Function, required: true },
			onDuplicate:    { type: Function, required: true },
			onDragStart:    { type: Function, required: true },
			onDragEnd:      { type: Function, required: true },
			onCanMoveCanvasNode: { type: Function, required: true },
			onStartContainerEdgeResize: { type: Function, required: true },
			onOpenModal:    { type: Function, required: true },
			onShowToolbox:  { type: Function, required: true },
			onContextMenu:  { type: Function, required: true },
			pendingInsertTarget: { type: Object, default: null },
			onAccordionRuntimeForNode: { type: Function, default: null },
			onToggleAccordionItem: { type: Function, default: null },
		},
		emits: [],
		data() {
			return {
				outOfFlowShellHeight: 0,
				outOfFlowShellTarget: null,
				outOfFlowShellObserver: null,
				outOfFlowShellRaf: 0,
			};
		},
		mounted() {
			this.syncOutOfFlowShellPlaceholder();
		},
		updated() {
			this.$nextTick(() => {
				this.syncOutOfFlowShellPlaceholder();
			});
		},
		beforeUnmount() {
			this.teardownOutOfFlowShellPlaceholder();
		},
		computed: {
			isCont()  { return isCont(this.node.type); },
			isGrid()  { return isGrid(this.node.type); },
			isTabsNode() { return isTabs(this.node.type); },
			isAccordionNode() { return isAccordion(this.node.type); },
			hasSharedAdvancedControls() { return !!moduleDefinition(this.node.type)?.advanced; },
		hasNewGeneralAdvancedControls() { return this.hasSharedAdvancedControls; },
			isWidgetNode() { return !isCont(this.node.type) && !isGrid(this.node.type); },
			label()   {
				return displayNodeLabel(this.node);
			},
		labelIcon() {
				return nodeLabelIcon(this.node);
			},
			isVisualActive() {
				const hovered = String(this.hoveredId || '').trim();
				if (hovered && hovered !== this.node.id) return false;
				return this.selectedId === this.node.id;
			},
			isAncestorVisualActive() {
				return this.selectedId !== this.node.id && nodeContainsDescendantId(this.node, this.selectedId);
			},
			isHoveredDescendant() {
				return !!this.hoveredId
					&& this.hoveredId !== this.node.id
					&& nodeContainsDescendantId(this.node, this.hoveredId);
			},
			isToolbarVisible() {
				if (this.selectedId === this.node.id) return !this.isHoveredDescendant;
				const focusId = this.hoveredId || this.selectedId || '';
				return focusId === this.node.id || (!this.hoveredId && this.isAncestorVisualActive);
			},
			showContainerEdgeResizeHandle() {
				const parent = this.parentNode;
				const siblings = Array.isArray(parent && parent.children) ? parent.children : [];
				const current = siblings[this.siblingIndex];
				const next = siblings[this.siblingIndex + 1];
				const settings = parent && parent.settings ? parent.settings : {};
				const activeValue = (base, fallback) => {
					const key = responsiveKey(base, this.responsiveDevice || 'desktop');
					const value = settings[key];
					return value === '' || value == null ? (settings[base] || fallback) : value;
				};
				return isCont(parent && parent.type)
					&& isCont(current && current.type)
					&& isCont(next && next.type)
					&& (settings.displayType || 'flex') === 'flex'
					&& activeValue('direction', 'row') === 'row'
					&& activeValue('flexWrap', 'nowrap') === 'nowrap';
			},
			isOutOfFlowLayoutNode() {
				const settings = this.node && this.node.settings ? this.node.settings : {};
				const stickyMode = String(settings.sticky || 'none').trim().toLowerCase();
				const chosenPosition = String(settings.position || 'default').trim().toLowerCase();
				return (this.isCont || this.isGrid)
					&& stickyMode === 'none'
					&& (chosenPosition === 'absolute' || chosenPosition === 'fixed');
			},
			nodeShellId() {
				const raw = String(this.node?.settings?.cssId || '').trim();
                if (this.hasSharedAdvancedControls && /^[A-Za-z][A-Za-z0-9_-]*$/.test(raw)) return raw;
                if (this.hasNewGeneralAdvancedControls && /^[A-Za-z][A-Za-z0-9_-]*$/.test(raw)) return raw;
				if (!this.isCont) return null;
				return raw || null;
			},
			nodeAdvancedClasses() {
                if (!this.hasNewGeneralAdvancedControls) {
                    if (!this.hasSharedAdvancedControls) return [];
                }
				const s = this.node.settings || {};
				const classes = ['pb-has-advanced'];
				String(s.cssClass || '').trim().split(/\s+/).filter(Boolean).forEach((token) => {
					const safe = token.replace(/[^A-Za-z0-9_-]/g, '');
					if (safe) classes.push(safe);
				});
				if (s.entranceAnimation) classes.push('pb-advanced-entrance', 'pb-anim-' + String(s.entranceAnimation).replace(/[^A-Za-z0-9_-]/g, ''));
				if (s.scrollingEffects) classes.push('pb-motion-scroll');
				if (s.mouseEffects) classes.push('pb-motion-mouse');
				const fullBleed = this.nodeResponsiveValue('fullBleed', false);
				if (isFullBleedValue(fullBleed)) classes.push('pb-full-bleed');
				return classes;
			},
			nodeShellStyle() {
				const s = this.node.settings || {};
				const device = this.responsiveDevice || 'desktop';
                if (this.isWidgetNode && this.hasNewGeneralAdvancedControls) return widgetAdvancedPreviewStyle(s, device);
				if (!this.isCont) return {};
				const currentHideValue = device === 'tablet'
					? s.hideTablet
					: (device === 'mobile' ? s.hideMobile : s.hideDesktop);
				const isCurrentDeviceHidden = currentHideValue === true
					|| currentHideValue === 'true'
					|| currentHideValue === 1
					|| currentHideValue === '1';
				const style = {
					marginTop: cssSpace(this.nodeResponsiveValue('marginTop', s.marginTop), '0'),
					marginRight: cssSpace(this.nodeResponsiveValue('marginRight', s.marginRight), '0'),
					marginBottom: cssSpace(this.nodeResponsiveValue('marginBottom', s.marginBottom), '0'),
					marginLeft: cssSpace(this.nodeResponsiveValue('marginLeft', s.marginLeft), '0'),
				};

				if (isCurrentDeviceHidden) {
					style.display = 'none';
					return style;
				}

				const alignSelf = this.nodeResponsiveValue('alignSelf', s.alignSelf || 'auto');
				if (alignSelf && alignSelf !== 'auto') {
					style.alignSelf = alignSelf;
				}

				const orderValue = this.nodeResponsiveValue('order', s.order ?? '');
				if (orderValue !== '' && orderValue != null) {
					const order = Number(orderValue);
					if (Number.isFinite(order)) {
						style.order = order;
					}
				}

				const sizeMode = this.nodeResponsiveValue('sizeMode', s.sizeMode || 'default');
				if (sizeMode === 'grow') {
					style.flex = '1 1 0';
				} else if (sizeMode === 'shrink') {
					style.flex = '0 1 auto';
				} else if (sizeMode === 'custom') {
					const customBasis = this.nodeResponsiveValue('containerWidth', s.containerWidth)
						|| this.nodeResponsiveValue('maxWidth', s.maxWidth);
					style.flex = '0 0 ' + cssSize(customBasis, 'auto');
				}
				const parentSettings = this.parentNode && this.parentNode.settings ? this.parentNode.settings : {};
				if (isCont(this.node.type) && isCont(this.parentNode && this.parentNode.type) && (parentSettings.displayType || 'flex') === 'flex') {
					const directionKey = responsiveKey('direction', this.responsiveDevice || 'desktop');
					const direction = parentSettings[directionKey] || parentSettings.direction || 'row';
					if (direction === 'row' || direction === 'row-reverse') {
						const width = responsiveContainerWidth(this.node.settings || {}, this.responsiveDevice, '100%');
						style.flex = '0 1 ' + width;
						style.flexBasis = width;
						style.width = width;
						style.minWidth = this.responsiveDevice === 'mobile' ? '56px' : (this.responsiveDevice === 'tablet' ? '72px' : '96px');
					} else {
						style.flex = '0 0 auto';
						style.width = '100%';
						style.minWidth = '0';
					}
				} else if (this.parentNode && isCont(this.parentNode.type) && (parentSettings.displayType || 'flex') === 'flex') {
					style.flex = '1 1 auto';
					style.width = '100%';
					style.maxWidth = '100%';
					style.minWidth = '0';
				}

				return style;
			},
			contentShellStyle() {
				if (!this.isOutOfFlowLayoutNode || !(this.outOfFlowShellHeight > 0)) return {};
				return {
					minHeight: this.outOfFlowShellHeight + 'px',
				};
			},
			widgetPreviewShellStyle() {
				if (!this.isWidgetNode) return {};
				const fullBleed = this.nodeResponsiveValue('fullBleed', false);
				const enabled = isFullBleedValue(fullBleed);
				return { '--pb-preview-padding': enabled ? '0px' : '6px' };
			},
			gridCols() { return this.node.settings?.gridTemplateColumns || 'repeat(' + clamp(Number(this.node.settings?.columns || 2), 1, 12) + ', minmax(0, 1fr))'; },
			gridStyle() {
				const s = this.node.settings || {};
				const columnGap = this.nodeResponsiveValue('columnGap', s.columnGap || s.gap || '');
				const rowGap = this.nodeResponsiveValue('rowGap', s.rowGap || s.gap || '');
				const autoFlow = this.nodeResponsiveValue('autoFlow', s.autoFlow || 'row') || 'row';
				const rowsValue = this.nodeResponsiveValue('gridRows', s.gridRows);
				const style = {
					gridTemplateColumns: this.gridCols,
					columnGap: cssSize(columnGap, '20px'),
					rowGap: cssSize(rowGap, '20px'),
					gridAutoFlow: autoFlow,
				};
				const rows = gridRowsTemplate(rowsValue);
				if (rows) style.gridTemplateRows = rows;
				if (s.gridAutoHeight === false || s.gridAutoHeight === 'false' || s.gridAutoHeight === 0) {
					style.gridAutoRows = '1fr';
				}
				return style;
			},
			// Shared group for canonical child Container dropzones.
			contGroup() {
				const owner = this;
				return {
					name: 'pb-container',
					put(to, from, element) {
						const fromGroup = from?.options?.group?.name;
						if (isFormLayoutDrag(from) || isFormLayoutDrag(to) || isFormLayoutDrag(element)) return false;
						const draggedType = String(element?.dataset?.nodeType || '').trim();
						const hasChildContainers = (Array.isArray(owner.node?.children) ? owner.node.children : [])
						.some((child) => isCont(child?.type));
					const isLayoutNode = isCont(draggedType) || isGrid(draggedType)
							|| (fromGroup === 'pb-root' && !draggedType);
						if (hasChildContainers && !isLayoutNode) return false;
						if (fromGroup === 'pb-col') {
							return to?.el?.dataset?.pbNestedDropzone === 'true';
						}
						return true;
					},
				};
			},
			colGroup() {
				const owner = this;
				return {
					name: 'pb-col',
					put(to, from, element) {
						if (isFormLayoutDrag(from) || isFormLayoutDrag(to) || isFormLayoutDrag(element)) return false;
						const targetIndex = owner.getTargetColumnIndexFromDropzone(to);
						return targetIndex < 0 || !owner.isSequentialColumnLocked(targetIndex);
					},
				};
			},
			// Style kolom untuk Container (flex/grid/block)
			contColumnsStyle() {
				const s = this.node.settings || {};
				const dt = s.displayType || 'flex';
				if (dt === 'grid') {
					const responsiveCols = clamp(Number(this.nodeResponsiveValue('gridColumns', s.gridColumns || 3) || (s.gridColumns || 3)), 1, 12);
					const useTemplate = (this.responsiveDevice || 'desktop') === 'desktop' && String(s.gridTemplateColumns || '').trim() !== '';
					const cols = useTemplate ? s.gridTemplateColumns : ('repeat(' + responsiveCols + ', minmax(0, 1fr))');
					const gridColumnGap = this.nodeResponsiveValue('gridColumnGap', s.gridColumnGap);
					const gridRowGap = this.nodeResponsiveValue('gridRowGap', s.gridRowGap);
					const autoFlow = this.nodeResponsiveValue('autoFlow', s.autoFlow || 'row') || 'row';
					const justifyItems = this.nodeResponsiveValue('gridJustifyItems', s.gridJustifyItems || 'stretch') || 'stretch';
					const alignItems = this.nodeResponsiveValue('gridAlignItems', s.gridAlignItems || 'start') || 'start';
					const rowsValue = this.nodeResponsiveValue('gridRows', s.gridRows);
					const style = {
						display: 'grid',
						gridTemplateColumns: cols,
						columnGap: cssSize(gridColumnGap, '20px'),
						rowGap: cssSize(gridRowGap, '20px'),
						gridAutoFlow: autoFlow,
						justifyItems,
						alignItems,
						width: '100%',
					};
					const rows = containerGridRowsTemplate(rowsValue); if (rows) style.gridTemplateRows = rows;
					return style;
				}
			if (dt === 'flex') {
				const direction = this.nodeResponsiveValue('direction', s.direction || 'row') || 'row';
				const flexWrap = this.nodeResponsiveValue('flexWrap', s.flexWrap || 'nowrap') || 'nowrap';
				const justifyContent = this.nodeResponsiveValue('justifyContent', s.justifyContent || 'flex-start') || 'flex-start';
				const requestedAlignItems = this.nodeResponsiveValue('alignItems', s.alignItems || 'flex-start') || 'flex-start';
				const isRowDir = direction === 'row' || direction === 'row-reverse';
				const alignItems = isRowDir ? 'stretch' : requestedAlignItems;
				const alignContent = this.nodeResponsiveValue('alignContent', s.alignContent || 'stretch') || 'stretch';
				const rowGap = this.nodeResponsiveValue('flexRowGap', s.flexRowGap || s.gap || '0');
				const columnGap = this.nodeResponsiveValue('flexColumnGap', s.flexColumnGap || s.gap || '0');
				const style = { display:'flex', flexDirection:direction, flexWrap,
					justifyContent, alignItems, alignContent,
					gap:cssSize(s.gap,'0'), rowGap:cssSize(rowGap,'0'), columnGap:cssSize(columnGap,'0'), width:'100%' };
				style['--pb-flex-column-gap'] = cssSize(columnGap, '0');
				style['--pb-container-resizer-size'] = '28px';
				style.height = '100%';
					return style;
				}
				return { display:'block', width:'100%' };
			},
		},
		methods: {
			gridColumnTrackIndex(cellIndex) {
				return Math.max(0, Number(cellIndex) || 0) % gridColumnCountForNode(this.node);
			},
			gridColumnCellStyle(column, cellIndex) {
				const trackIndex = this.gridColumnTrackIndex(cellIndex);
				const trackStyle = Array.isArray(this.node.columnStyles) ? this.node.columnStyles[trackIndex] : null;
				return gridColumnStyleToCss(resolveGridColumnStyle(trackStyle, column && column.styleOverrides, this.responsiveDevice || 'desktop'));
			},
			gridColumnHasCustomBorder(column, cellIndex) {
				const trackIndex = this.gridColumnTrackIndex(cellIndex);
				const trackStyle = Array.isArray(this.node.columnStyles) ? this.node.columnStyles[trackIndex] : null;
				return resolveGridColumnStyle(trackStyle, column && column.styleOverrides, this.responsiveDevice || 'desktop').borderType !== 'none';
			},
			gridColumnHasCustomBackground(column, cellIndex) {
				const trackIndex = this.gridColumnTrackIndex(cellIndex);
				const trackStyle = Array.isArray(this.node.columnStyles) ? this.node.columnStyles[trackIndex] : null;
				return resolveGridColumnStyle(trackStyle, column && column.styleOverrides, this.responsiveDevice || 'desktop').bgType !== 'none';
			},
			queueOutOfFlowShellMeasure() {
				if (this.outOfFlowShellRaf) cancelAnimationFrame(this.outOfFlowShellRaf);
				this.outOfFlowShellRaf = requestAnimationFrame(() => {
					this.outOfFlowShellRaf = 0;
					this.measureOutOfFlowShellHeight();
				});
			},
			teardownOutOfFlowShellPlaceholder() {
				if (this.outOfFlowShellRaf) {
					cancelAnimationFrame(this.outOfFlowShellRaf);
					this.outOfFlowShellRaf = 0;
				}
				if (this.outOfFlowShellObserver) {
					this.outOfFlowShellObserver.disconnect();
					this.outOfFlowShellObserver = null;
				}
				this.outOfFlowShellTarget = null;
				this.outOfFlowShellHeight = 0;
			},
			resolveOutOfFlowShellTarget() {
				if (!this.$el || typeof this.$el.querySelector !== 'function') return null;
				return this.$el.querySelector('.pb-node-content > .el-layout-container, .pb-node-content > .el-layout-container-fluid, .pb-node-content > .el-layout-grid, .pb-node-content > .el-layout-row-grid');
			},
			measureOutOfFlowShellHeight() {
				if (!this.isOutOfFlowLayoutNode) {
					this.outOfFlowShellHeight = 0;
					return;
				}
				const target = this.resolveOutOfFlowShellTarget();
				if (!target) return;
				const rect = typeof target.getBoundingClientRect === 'function' ? target.getBoundingClientRect() : null;
				const height = Math.max(
					rect ? rect.height : 0,
					target.offsetHeight || 0,
					target.scrollHeight || 0
				);
				this.outOfFlowShellHeight = Math.max(0, Math.ceil(height));
			},
			syncOutOfFlowShellPlaceholder() {
				if (!this.isOutOfFlowLayoutNode) {
					if (this.outOfFlowShellObserver) {
						this.outOfFlowShellObserver.disconnect();
						this.outOfFlowShellObserver = null;
					}
					this.outOfFlowShellTarget = null;
					this.outOfFlowShellHeight = 0;
					return;
				}
				const target = this.resolveOutOfFlowShellTarget();
				if (!target) return;
				if (target !== this.outOfFlowShellTarget) {
					if (this.outOfFlowShellObserver) {
						this.outOfFlowShellObserver.disconnect();
						this.outOfFlowShellObserver = null;
					}
					this.outOfFlowShellTarget = target;
					if (typeof ResizeObserver === 'function') {
						this.outOfFlowShellObserver = new ResizeObserver(() => this.queueOutOfFlowShellMeasure());
						this.outOfFlowShellObserver.observe(target);
					}
				}
				this.queueOutOfFlowShellMeasure();
			},
			tabsItemsList() {
				return Array.isArray(this.node.tabItems) ? this.node.tabItems : [];
			},
			activeTabsItem() {
				const items = this.tabsItemsList();
				if (!items.length) return null;
				const previewId = this.editorServices.tabsPreviewId?.(this.node);
				const activeId = String(this.node?.settings?.activeTabId || '').trim();
				return items.find((item) => item && String(item.id || '') === previewId)
					|| items.find((item) => item && String(item.id || '') === activeId)
					|| items[0];
			},
			activeTabsChildren() {
				const item = this.activeTabsItem();
				return item && Array.isArray(item.children) ? item.children : [];
			},
			accordionItemsList() {
				return Array.isArray(this.node.accordionItems) ? this.node.accordionItems : [];
			},
			accordionExpandedItemIds() {
				if (!this.onAccordionRuntimeForNode) return [];
				const runtime = this.onAccordionRuntimeForNode(this.node);
				return Array.isArray(runtime?.expandedItemIds) ? runtime.expandedItemIds : [];
			},
			accordionItemChildren(itemId) {
				const item = this.accordionItemsList().find((entry) => String(entry?.id || '') === String(itemId || ''));
				return item && Array.isArray(item.children) ? item.children : [];
			},
			onNodeContentClick(node, event) {
				if (isInteractiveCanvasTarget(event && event.target)) return;
				this.onSelect(node);
			},
			passdown() {
				return {
					selectedId:     this.selectedId,
					hoveredId:      this.hoveredId,
					responsiveDevice: this.responsiveDevice,
					dynamicContext: this.dynamicContext,
					editorServices: this.editorServices,
					onAddContainer: this.onAddContainer,
					onAddCol:       this.onAddCol,
					onSelect:       this.onSelect,
					onSetHover:     this.onSetHover,
					onClearHover:   this.onClearHover,
					onRemove:       this.onRemove,
					onDuplicate:    this.onDuplicate,
					onDragStart:    this.onDragStart,
					onDragEnd:      this.onDragEnd,
					onCanMoveCanvasNode: this.onCanMoveCanvasNode,
					onStartContainerEdgeResize: this.onStartContainerEdgeResize,
					onOpenModal:    this.onOpenModal,
					onShowToolbox:  this.onShowToolbox,
					onContextMenu:  this.onContextMenu,
					pendingInsertTarget: this.pendingInsertTarget,
					onAccordionRuntimeForNode: this.onAccordionRuntimeForNode,
					onToggleAccordionItem: this.onToggleAccordionItem,
					onTrackDropzonePointer: this.onTrackDropzonePointer,
				};
			},
			columnHasChildren(column, ignoreNodeId = '') {
				return gridColumnHasContent(column, ignoreNodeId);
			},
			isSequentialColumnLocked(columnIndex, ignoreNodeId = '') {
				return isGridColumnLockedSequentially(this.node, columnIndex, ignoreNodeId);
			},
			contDropzoneStyle(col) {
				const settings = this.node.settings || {};
				if ((settings.displayType || 'flex') !== 'grid') return {};
				if (!Array.isArray(col?.children) || col.children.length === 0) return {};

				const mainAxis = {
					start: 'flex-start',
					center: 'center',
					end: 'flex-end',
					stretch: 'flex-start',
				};
				const alignItems = String(this.nodeResponsiveValue('gridAlignItems', settings.gridAlignItems || 'start') || 'start').toLowerCase();
				return { flex: '1 1 auto', justifyContent: mainAxis[alignItems] || 'flex-start' };
			},
			contGridNodeStyle(col, childNode = null) {
				const settings = this.node.settings || {};
				if ((settings.displayType || 'flex') !== 'grid') return {};

				const justifyItems = String(this.nodeResponsiveValue('gridJustifyItems', settings.gridJustifyItems || 'stretch') || 'stretch').toLowerCase();
				const style = {
					maxWidth: '100%',
					minWidth: '0',
					marginTop: '0',
					marginBottom: '0',
				};
				const isWidgetChild = !!childNode && !isCont(childNode.type) && !isGrid(childNode.type);

				if (isWidgetChild) {
					const shellJustify = {
						start: 'flex-start',
						center: 'center',
						end: 'flex-end',
						stretch: 'flex-start',
					};
					const stretchContent = justifyItems === 'stretch' || !hasModuleCapability(childNode.type, 'shrinkable-inline');
					style.width = '100%';
					style.marginLeft = '0';
					style.marginRight = '0';
					style.alignSelf = 'stretch';
					style['--pb-widget-shell-justify'] = shellJustify[justifyItems] || 'flex-start';
					style['--pb-widget-inner-width'] = stretchContent ? '100%' : 'fit-content';
					style['--pb-widget-content-width'] = stretchContent ? '100%' : 'fit-content';
				} else if (justifyItems === 'center') {
					style.width = 'fit-content';
					style.marginLeft = 'auto';
					style.marginRight = 'auto';
				} else if (justifyItems === 'end') {
					style.width = 'fit-content';
					style.marginLeft = 'auto';
					style.marginRight = '0';
				} else if (justifyItems === 'start') {
					style.width = 'fit-content';
					style.marginLeft = '0';
					style.marginRight = 'auto';
				} else {
					style.width = '100%';
					style.marginLeft = '0';
					style.marginRight = '0';
				}

				const alignItems = String(this.nodeResponsiveValue('gridAlignItems', settings.gridAlignItems || 'start') || 'start').toLowerCase();
				const childCount = Array.isArray(col?.children) ? col.children.length : 0;
				if (childCount <= 1 && alignItems === 'center') {
					style.marginTop = 'auto';
					style.marginBottom = 'auto';
				} else if (childCount <= 1 && alignItems === 'end') {
					style.marginTop = 'auto';
					style.marginBottom = '0';
				}

				return style;
			},
			contChildNodeStyle(col, childNode = null) {
				return (this.node.settings?.displayType || 'flex') === 'grid'
					? this.contGridNodeStyle(col, childNode)
					: {};
			},
			getTargetColumnIndexFromDropzone(sortableRef) {
				const el = sortableRef && sortableRef.el ? sortableRef.el : null;
				if (!el) return -1;
				const raw = Number(el.dataset?.colIndex ?? el.closest?.('[data-col-index]')?.dataset?.colIndex);
				return Number.isFinite(raw) ? raw : -1;
			},
			onAddActiveTabChild(evt) {
				const children = this.activeTabsChildren();
				this.onAddContainer(evt, { children });
			},
			onAddAccordionItemChild(evt, item) {
				const children = this.accordionItemChildren(item?.id);
				this.onAddContainer(evt, { children });
			},
			toggleAccordionItemFromPreview(itemId) {
				if (this.onToggleAccordionItem) this.onToggleAccordionItem(this.node, itemId);
			},
			nodeResponsiveValue(base, fallback = '') {
				const s = this.node.settings || {};
				const device = this.responsiveDevice || 'desktop';
				const key = responsiveKey(base, device);
				const value = s[key];
				if (device !== 'desktop' && (value === '' || value === null || value === undefined)) {
					const desktopValue = s[base];
					return (desktopValue === null || desktopValue === undefined || desktopValue === '') ? fallback : desktopValue;
				}
				if (value === null || value === undefined || value === '') return fallback;
				return value;
			},
			hasSingleCompactChild(children) {
				return Array.isArray(children)
					&& children.length === 1
					&& hasModuleCapability(children[0]?.type, 'compact-single-column');
			},
			defaultContainerType,
			loadWidget,
		},
		template: `
<div
	class="pb-node"
	:id="nodeShellId || null"
	:class="['pb-node-' + node.type, nodeAdvancedClasses, {
		active: isVisualActive,
		selected: isVisualActive && (isCont || isGrid),
		'selected-widget': isVisualActive && isWidgetNode,
		'ancestor-active': isAncestorVisualActive && (isCont || isGrid),
		'ancestor-widget': isAncestorVisualActive && isWidgetNode,
		'canvas-section': isCont || isGrid,
		'canvas-widget': isWidgetNode,
		'is-toolbar-visible': isToolbarVisible,
		'pb-grid-outline-enabled': !!node.settings?.gridOutline,
		'pb-node-widget': isWidgetNode
	}]"
	:style="nodeShellStyle"
	:data-hover-label="label"
	:data-node-type="node.type"
	:data-node-id="node.id"
	@mouseenter.stop="onSetHover(node.id)"
	@mouseleave.stop="onClearHover(node.id, $event)"
	@contextmenu.stop.prevent="onContextMenu($event, node)"
>
	<div class="pb-node-toolbar" @click.stop>
		<button type="button" class="pb-node-label" :class="isCont || isGrid ? 'container-handle' : 'widget-label'" @click.stop="onSelect(node, { revealPanel: true })"><i :class="labelIcon"></i> {{ label }}</button>
		<div class="pb-node-actions" :class="{ 'section-toolbar': isCont || isGrid }" @click.stop="onSelect(node)">
			<button v-if="isCont" class="pb-node-btn" @click.stop="onOpenModal(node.type, 'root', { containerNode: node, list: [] })" title="Structure"><i class="fas fa-columns"></i></button>
			<button class="pb-node-btn" @click.stop="onDuplicate(node.id)" title="Duplicate"><i class="far fa-copy"></i></button>
			<button class="pb-node-btn remove" @click.stop="onRemove(node.id)" title="Delete"><i class="fas fa-trash"></i></button>
		</div>
	</div>
	<button
		v-if="showContainerEdgeResizeHandle"
		type="button"
		class="pb-container-edge-resizer"
		title="Drag to resize containers"
		@click.stop
		@mousedown.stop.prevent="onStartContainerEdgeResize($event, parentNode, siblingIndex)"
	>
		<i class="fas fa-arrows-alt-h"></i>
	</button>

	<div class="pb-node-content" :style="contentShellStyle" @click.stop="onNodeContentClick(node, $event)">

		<!-- CONTAINER -->
		<template v-if="isCont">
			<component :is="loadWidget(node.type)" :item="node" :responsive-device="responsiveDevice" :fill-editor-shell="!!parentNode">
				<div v-if="(node.settings?.displayType || 'flex') === 'grid'" class="el-cont-columns" :style="contColumnsStyle">
					<div v-for="(col, ci) in node.columns" :key="col.id" class="el-grid-col pb-grid-col" :style="gridColumnCellStyle(col, ci)" :data-col-index="ci" :data-pb-grid-track="gridColumnTrackIndex(ci)" :data-pb-grid-cell="col.id" :data-pb-grid-custom-border="gridColumnHasCustomBorder(col, ci) ? 'true' : null" :data-pb-grid-custom-background="gridColumnHasCustomBackground(col, ci) ? 'true' : null" @contextmenu.stop.prevent="onContextMenu($event, { kind: 'gridColumn', node: node, column: col, columnIndex: ci })">
						<draggable
							v-model="col.children"
							item-key="id"
							:group="colGroup"
							:move="onCanMoveCanvasNode"
							:fallback-on-body="true"
							:dragover-bubble="false"
							:swap-threshold="0.65"
							:empty-insert-threshold="30"
							data-pb-interactive="true"
							data-pb-nested-dropzone="true"
							:data-col-index="ci"
							:data-parent-node-id="node.id"
							:data-parent-node-type="node.type"
							:style="contDropzoneStyle(col)"
							:class="['pb-dropzone', 'pb-dropzone-col', {
								'is-empty': !col.children || col.children.length === 0,
								'has-single-heading': hasSingleCompactChild(col.children),
								'is-sequential-locked': isSequentialColumnLocked(ci),
								'is-pending-insert-target': pendingInsertTarget && pendingInsertTarget.type === 'column' && pendingInsertTarget.nodeId === node.id && pendingInsertTarget.colId === col.id
							}]"
							ghost-class="pb-ghost"
							dragover-class="is-drop-hover"
							@add="(event) => onAddCol(event, col, ci, node)"
							@start="onDragStart"
							@end="onDragEnd"
						>
							<template #item="{ element, index }">
								<BuilderNode :node="element" :parent-node="node" :sibling-index="index" :style="contChildNodeStyle(col, element)" v-bind="passdown()" />
							</template>
							<template #footer>
								<div v-if="!col.children || col.children.length === 0" class="pb-dropzone-empty pb-grid-col-empty-hint">
									<button v-if="!isSequentialColumnLocked(ci)" type="button" class="pb-inline-add" data-pb-interactive="true" @click.stop.prevent="onShowToolbox({ type: 'column', nodeId: node.id, colId: col.id })">
										<i class="fas fa-plus"></i><span>Add</span>
									</button>
									<div v-else class="pb-dropzone-lock-text">Fill previous column first</div>
									<div class="pb-dropzone-empty-text">{{ isSequentialColumnLocked(ci) ? 'Locked' : 'Drop here' }}</div>
								</div>
							</template>
						</draggable>
					</div>
				</div>
				<draggable
					v-else
					v-model="node.children"
					item-key="id"
					:group="contGroup"
					:move="onCanMoveCanvasNode"
					:fallback-on-body="true"
					:dragover-bubble="false"
					:swap-threshold="0.65"
					:empty-insert-threshold="30"
					data-pb-interactive="true"
					data-pb-nested-dropzone="true"
					:data-parent-node-id="node.id"
					:data-parent-node-type="node.type"
					class="pb-dropzone pb-dropzone-container-children"
					:style="contColumnsStyle"
					ghost-class="pb-ghost"
					dragover-class="is-drop-hover"
					@add="(event) => onAddContainer(event, node, parentNode)"
					@start="onDragStart"
					@end="onDragEnd"
				>
					<template #item="{ element, index }">
						<BuilderNode :node="element" :parent-node="node" :sibling-index="index" v-bind="passdown()" />
					</template>
					<template #footer>
						<div v-if="!node.children || node.children.length === 0" class="pb-dropzone-empty pb-container-empty-hint">
							<button type="button" class="pb-inline-add" data-pb-interactive="true" @click.stop.prevent="onShowToolbox({ type: 'children', nodeId: node.id })">
								<i class="fas fa-plus"></i><span>Add</span>
							</button>
							<div class="pb-dropzone-empty-text">Drop here</div>
						</div>
					</template>
				</draggable>
			</component>
		</template>

		<!-- GRID -->
		<template v-else-if="isGrid">
			<component :is="loadWidget(node.type)" :item="node">
				<div class="el-grid-columns" :style="gridStyle">
					<div v-for="(col, ci) in node.columns" :key="col.id" class="el-grid-col pb-grid-col" :style="gridColumnCellStyle(col, ci)" :data-col-index="ci" :data-pb-grid-track="gridColumnTrackIndex(ci)" :data-pb-grid-cell="col.id" :data-pb-grid-custom-border="gridColumnHasCustomBorder(col, ci) ? 'true' : null" :data-pb-grid-custom-background="gridColumnHasCustomBackground(col, ci) ? 'true' : null" @contextmenu.stop.prevent="onContextMenu($event, { kind: 'gridColumn', node: node, column: col, columnIndex: ci })">
						<draggable
							v-model="col.children"
							item-key="id"
							:group="colGroup"
							:move="onCanMoveCanvasNode"
							:fallback-on-body="true"
							:dragover-bubble="false"
							:swap-threshold="0.65"
							:empty-insert-threshold="30"
							data-pb-interactive="true"
							data-pb-nested-dropzone="true"
							:data-col-index="ci"
							:data-parent-node-id="node.id"
							:data-parent-node-type="node.type"
							:class="['pb-dropzone', 'pb-dropzone-col', {
								'is-empty': !col.children || col.children.length === 0,
								'has-single-heading': hasSingleCompactChild(col.children),
								'is-sequential-locked': isSequentialColumnLocked(ci),
								'is-pending-insert-target': pendingInsertTarget && pendingInsertTarget.type === 'column' && pendingInsertTarget.nodeId === node.id && pendingInsertTarget.colId === col.id
							}]"
							ghost-class="pb-ghost"
							dragover-class="is-drop-hover"
							@add="(event) => onAddCol(event, col, ci, node)"
							@start="onDragStart"
							@end="onDragEnd"
						>
							<template #item="{ element, index }">
								<BuilderNode :node="element" :parent-node="node" :sibling-index="index" v-bind="passdown()" />
							</template>
							<template #footer>
								<div v-if="!col.children || col.children.length === 0" class="pb-dropzone-empty pb-grid-col-empty-hint">
									<button v-if="!isSequentialColumnLocked(ci)" type="button" class="pb-inline-add" data-pb-interactive="true" @click.stop.prevent="onShowToolbox({ type: 'column', nodeId: node.id, colId: col.id })">
										<i class="fas fa-plus"></i><span>Add</span>
									</button>
									<div v-else class="pb-dropzone-lock-text">Fill previous column first</div>
									<div class="pb-dropzone-empty-text">{{ isSequentialColumnLocked(ci) ? 'Locked' : 'Drop here' }}</div>
								</div>
							</template>
						</draggable>
					</div>
				</div>
			</component>
		</template>

		<!-- TABS -->
		<template v-else-if="isTabsNode">
			<div class="pb-preview pb-preview-tabs">
				<div class="pb-preview-inner">
					<component
						:is="loadWidget(node.type)"
						:item="node"
						:responsive-device="responsiveDevice"
						:preview-tab-id="String(activeTabsItem()?.id || '')"
						@activate-tab="editorServices.selectTabsPreviewItem?.(node, $event)"
					>
						<draggable
							:list="activeTabsChildren()"
							item-key="id"
							:group="contGroup"
							:move="onCanMoveCanvasNode"
							:fallback-on-body="true"
							:dragover-bubble="false"
							:swap-threshold="0.65"
							:empty-insert-threshold="30"
							:data-parent-node-type="node.type"
							:class="['pb-dropzone', 'pb-dropzone-tab', {
								'is-empty': activeTabsChildren().length === 0,
								'is-pending-insert-target': pendingInsertTarget && pendingInsertTarget.type === 'tab' && pendingInsertTarget.nodeId === node.id && pendingInsertTarget.tabId === (activeTabsItem() ? activeTabsItem().id : null)
							}]"
							ghost-class="pb-ghost"
							dragover-class="is-drop-hover"
							@add="onAddActiveTabChild"
							@start="onDragStart"
							@end="onDragEnd"
						>
							<template #item="{ element }">
								<BuilderNode :node="element" v-bind="passdown()" />
							</template>
							<template #footer>
								<div v-if="activeTabsChildren().length === 0" class="pb-dropzone-empty pb-tabs-empty-hint">
									<button type="button" class="pb-inline-add" data-pb-interactive="true" @click.stop.prevent="onOpenModal(defaultContainerType(), 'tabs', activeTabsChildren())">
										<i class="fas fa-plus"></i>
										<span>Add</span>
									</button>
									<div class="pb-dropzone-empty-text">Drop here</div>
								</div>
							</template>
						</draggable>
					</component>
				</div>
			</div>
		</template>

		<!-- ACCORDION -->
		<template v-else-if="isAccordionNode">
			<div class="pb-preview pb-preview-accordion">
				<div class="pb-preview-inner">
					<component
						:is="loadWidget(node.type)"
						:item="node"
						:expanded-item-ids="accordionExpandedItemIds()"
						:responsive-device="responsiveDevice"
						@toggle-item="toggleAccordionItemFromPreview"
					>
						<template #panel="{ item }">
							<draggable
								:list="accordionItemChildren(item.id)"
								item-key="id"
								:group="contGroup"
								:move="onCanMoveCanvasNode"
								:fallback-on-body="true"
								:dragover-bubble="false"
								:swap-threshold="0.65"
								:empty-insert-threshold="30"
								:data-parent-node-type="node.type"
								:data-parent-node-id="node.id"
								:data-accordion-item-id="item.id"
								:class="['pb-dropzone', 'pb-dropzone-accordion', {
									'is-empty': accordionItemChildren(item.id).length === 0,
									'is-pending-insert-target': pendingInsertTarget && pendingInsertTarget.type === 'nested-accordion' && pendingInsertTarget.nodeId === node.id && pendingInsertTarget.itemId === item.id
								}]"
								ghost-class="pb-ghost"
								dragover-class="is-drop-hover"
								@add="(event) => onAddAccordionItemChild(event, item)"
								@start="onDragStart"
								@end="onDragEnd"
							>
								<template #item="{ element }">
									<BuilderNode :node="element" v-bind="passdown()" />
								</template>
								<template #footer>
									<div v-if="accordionItemChildren(item.id).length === 0" class="pb-dropzone-empty pb-accordion-empty-hint">
									<button type="button" class="pb-inline-add" data-pb-interactive="true" @click.stop.prevent="onShowToolbox({ type: 'nested-accordion', nodeId: node.id, itemId: item.id })">
											<i class="fas fa-plus"></i>
											<span>Add</span>
										</button>
										<div class="pb-dropzone-empty-text">Drop here</div>
									</div>
								</template>
							</draggable>
						</template>
					</component>
				</div>
			</div>
		</template>

		<!-- WIDGET -->
		<template v-else>
			<div class="pb-preview" :style="widgetPreviewShellStyle">
				<div class="pb-preview-inner">
					<component :is="loadWidget(node.type)" :item="node" :responsive-device="responsiveDevice" :dynamic-context="dynamicContext" :editor="editorServices" />
				</div>
			</div>
		</template>

	</div>
</div>
		`,
	};

	// ── App ────────────────────────────────────────────────────────────────────
	// Module-specific defaults and normalizers are owned by their module definitions.

	const PBC = window.PAGE_BUILDER_ELEMENTOR_V24_CONTEXT || {};


	createApp({
		components: { draggable, BuilderNode, CkEditorField, WidgetAdvancedControls, TypographyControl, LinkControl, DynamicTagControl, CssFilterControl },
		setup() {
			const mode       = ref(PBC.mode || 'create');
			const saveUrl    = ref(PBC.saveUrl || '');
			const pd         = PBC.pageData || null;
			const pageName   = ref(pd?.page_name || 'Untitled Page');
			const dynamicPreviewContext = computed(() => ({ ...(PBC.dynamicPreviewContext || {}), page_title: pageName.value }));
			const pageStatus = ref(pd?.status || 'draft');
			const customCss  = ref(pd?.custom_css || '');
			const customJs = ref(String(pd?.custom_js || ''));
			const customJsModes = Object.freeze({
				disabled: 'Disabled',
				published: 'Published frontend',
			});
			const hasInitialCustomJs = String(pd?.custom_js || '').trim() !== '';
			const initialCustomJsMode = hasInitialCustomJs && ['disabled', 'published'].includes(pd?.custom_js_mode)
				? pd.custom_js_mode
				: 'disabled';
			const customJsMode = ref(initialCustomJsMode);
			const customJsSavedCode = ref(String(pd?.custom_js || ''));
			const customJsSavedMode = ref(initialCustomJsMode);
			const customJsDiagnostics = ref([]);
			const showJsEditor = ref(false);
			const jsEditorFullscreen = ref(false);
			const customJsPublishAcknowledged = ref(false);
			const customJsEditorTextarea = ref(null);
			const customJsEditorGutter = ref(null);
			const customJsGotoLine = ref('');
			const customJsSearchQuery = ref('');
			const customJsActiveLine = ref(0);
			const pageSettingsOpen = ref(false);
			const automaticCompiledNativeFileInput = ref(null);
			const automaticCompiledNativeState = ref({
				visible: false,
				status: 'idle',
				file: null,
				fileName: '',
				framework: 'auto',
				source: null,
				viewports: [],
				measurement: null,
				sectionIndex: null,
				layoutBlueprint: null,
				phoenixLayout: null,
				stage: 'review',
				mapping: {},
				mappingSuggestions: {},
				assetManifest: [],
				assetMappings: {},
				mappingExpanded: {},
				selectedMappingBlockId: '',
				targetNodes: [],
				targetReport: null,
				applyMode: 'append',
				applied: false,
				selectedSectionId: '',
				selectedViewport: 'desktop',
				corrections: [],
				error: '',
			});
			const showCssEditor = ref(false);
			const cssEditorFullscreen = ref(false);
			const showTextEditorModal = ref(false);
			const textEditorModalFullscreen = ref(false);
			const customCssEditorTextarea = ref(null);
			const customCssEditorGutter = ref(null);
			const customCssGotoLine = ref('');
			const customCssSearchQuery = ref('');
			const customCssActiveLine = ref(0);
			const saveState  = ref('idle');
			const saveMsg    = ref('');
			const toastVisible = ref(false);
			const responseStatusToast = ref('ph-callout-success');
			const isArrayMessageAfterSubmit = ref(0);
			const responseMessageAfterSubmit = ref('');
			let toastTimer = null;
			let windowScrollLockFrame = 0;
			let customCssSearchTimer = null;

			function lockWindowScrollPosition() {
				if (windowScrollLockFrame) cancelAnimationFrame(windowScrollLockFrame);
				windowScrollLockFrame = requestAnimationFrame(() => {
					windowScrollLockFrame = 0;
					if (window.scrollX !== 0 || window.scrollY !== 0) {
						window.scrollTo(0, 0);
					}
				});
			}
			function keepFocusedEditorControlInPanel(event) {
				const target = event && event.target;
				const panel = document.querySelector('.side-panel.left-panel .panel-body');
				if (!(target instanceof HTMLElement) || !panel || !panel.contains(target)) {
					lockWindowScrollPosition();
					return;
				}
				requestAnimationFrame(() => {
					const targetRect = target.getBoundingClientRect();
					const panelRect = panel.getBoundingClientRect();
					if (targetRect.top < panelRect.top) {
						panel.scrollTop -= (panelRect.top - targetRect.top) + 16;
					} else if (targetRect.bottom > panelRect.bottom) {
						panel.scrollTop += (targetRect.bottom - panelRect.bottom) + 16;
					}
					lockWindowScrollPosition();
				});
			}

			function collectMessageLines(payload, bucket) {
				if (payload === null || payload === undefined) return;
				if (Array.isArray(payload)) {
					payload.forEach(item => collectMessageLines(item, bucket));
					return;
				}
				if (typeof payload === 'object') {
					Object.values(payload).forEach(item => collectMessageLines(item, bucket));
					return;
				}
				const line = String(payload).trim();
				if (line) bucket.push(line);
			}
			function normalizeNoticeMessage(payload) {
				const lines = [];
				collectMessageLines(payload, lines);
				if (lines.length === 0) return { isArray: 0, message: 'Request failed.' };
				if (lines.length === 1) return { isArray: 0, message: lines[0] };
				return { isArray: 1, message: lines };
			}
			function closeToast() {
				toastVisible.value = false;
				if (toastTimer) {
					clearTimeout(toastTimer);
					toastTimer = null;
				}
			}
			function showSaveToast(status, payload) {
				const normalized = normalizeNoticeMessage(payload);
				responseStatusToast.value = status === 'success'
					? 'ph-callout-success'
					: status === 'info'
						? 'ph-callout-info'
						: 'ph-callout-danger';
				isArrayMessageAfterSubmit.value = normalized.isArray;
				responseMessageAfterSubmit.value = normalized.message;
				toastVisible.value = true;
				if (toastTimer) clearTimeout(toastTimer);
				toastTimer = setTimeout(() => {
					toastVisible.value = false;
					toastTimer = null;
				}, 3500);
			}
			function showUnsupportedControlNotice(label, detail = '') {
				const message = detail || (label + ' belum didukung di builder ini.');
				showSaveToast('info', message);
			}
			function customCssLines() {
				return String(customCss.value || '').split('\n');
			}
			const customCssCharCount = computed(() => String(customCss.value || '').length);
			const customCssLineCount = computed(() => customCssLines().length);
			const customCssLineNumbers = computed(() => Array.from({ length: customCssLineCount.value }, (_, index) => index + 1));
			const customCssSummary = computed(() => {
				if (!customCssCharCount.value) return 'Empty';
				return customCssCharCount.value + ' chars / ' + customCssLineCount.value + ' lines';
			});
			function syncCustomCssEditorScroll() {
				const textarea = customCssEditorTextarea.value;
				const gutter = customCssEditorGutter.value;
				if (!textarea || !gutter) return;
				gutter.scrollTop = textarea.scrollTop;
			}
			function customCssLineStartIndex(lineNumber) {
				const lines = customCssLines();
				const safeLine = Math.max(1, Math.min(Number(lineNumber) || 1, lines.length));
				let index = 0;
				for (let i = 0; i < safeLine - 1; i++) {
					index += lines[i].length + 1;
				}
				return index;
			}
			function customCssLineEndIndex(lineNumber) {
				const lines = customCssLines();
				const safeLine = Math.max(1, Math.min(Number(lineNumber) || 1, lines.length));
				return customCssLineStartIndex(safeLine) + lines[safeLine - 1].length;
			}
			function customCssLineFromIndex(index) {
				const before = String(customCss.value || '').slice(0, Math.max(0, index));
				return before.split('\n').length;
			}
			function selectCustomCssRange(start, end, lineNumber) {
				const textarea = customCssEditorTextarea.value;
				customCssActiveLine.value = Number(lineNumber) || 0;
				if (!textarea) return;
				nextTick(() => {
					const lineHeight = parseFloat(window.getComputedStyle(textarea).lineHeight) || 21;
					const targetScroll = Math.max(0, (customCssActiveLine.value - 1) * lineHeight - (textarea.clientHeight / 2) + (lineHeight * 2));
					textarea.focus();
					textarea.scrollTop = targetScroll;
					textarea.setSelectionRange(start, Math.max(start, end));
					syncCustomCssEditorScroll();
				});
			}
			function goToCustomCssLine() {
				const requested = Number.parseInt(String(customCssGotoLine.value || '').trim(), 10);
				if (!Number.isFinite(requested) || requested < 1 || requested > customCssLineCount.value) {
					customCssActiveLine.value = 0;
					showSaveToast('info', 'Line code tidak ditemukan. Total line: ' + customCssLineCount.value + '.');
					return;
				}
				selectCustomCssRange(customCssLineStartIndex(requested), customCssLineEndIndex(requested), requested);
			}
			function searchCustomCssCode(showNotFoundNotice = true) {
				const query = String(customCssSearchQuery.value || '');
				if (!query.trim()) {
					customCssActiveLine.value = 0;
					return;
				}
				const source = String(customCss.value || '');
				const index = source.toLowerCase().indexOf(query.toLowerCase());
				if (index < 0) {
					customCssActiveLine.value = 0;
					if (showNotFoundNotice) showSaveToast('info', 'Kode "' + query + '" tidak ditemukan di Custom CSS.');
					return;
				}
				const line = customCssLineFromIndex(index);
				selectCustomCssRange(index, index + query.length, line);
			}
			function scheduleCustomCssSearch(showNotFoundNotice = true) {
				if (customCssSearchTimer) clearTimeout(customCssSearchTimer);
				customCssSearchTimer = setTimeout(() => {
					customCssSearchTimer = null;
					searchCustomCssCode(showNotFoundNotice);
				}, 500);
			}
			function openCustomCssEditor() {
				closePageSettings();
				showCssEditor.value = true;
				nextTick(() => {
					if (customCssEditorTextarea.value && typeof customCssEditorTextarea.value.focus === 'function') {
						customCssEditorTextarea.value.focus();
					}
					syncCustomCssEditorScroll();
				});
			}
			function closeCustomCssEditor() {
				showCssEditor.value = false;
			}
			function openPageSettings() {
				pageSettingsOpen.value = true;
				nextTick(() => document.querySelector('.page-settings-popover input')?.focus());
			}
			function closePageSettings() {
				pageSettingsOpen.value = false;
				closeContextMenu();
			}
			function automaticCompiledNativeSectionMappingNodes(section) {
				const normalized = section?.normalizedBlocks;
				if (Array.isArray(normalized?.mappingNodes)) return normalized.mappingNodes;
				const rootId = String(section?.sourceId || section?.id || '');
				return (section?.nodes || []).filter((node) => String(node.sourceId) !== rootId);
			}
			const automaticCompiledNativeSections = computed(() => {
				const state = automaticCompiledNativeState.value;
				return state.layoutBlueprint?.sections || state.sectionIndex?.sections || [];
			});
			const automaticCompiledNativeSelectedSection = computed(() => automaticCompiledNativeSections.value.find((section) => String(section.id) === String(automaticCompiledNativeState.value.selectedSectionId)) || automaticCompiledNativeSections.value[0] || null);
			const automaticCompiledNativeSelectedLayout = computed(() => {
				const section = automaticCompiledNativeSelectedSection.value;
				const viewport = automaticCompiledNativeState.value.selectedViewport || 'desktop';
				return section?.layoutByViewport?.[viewport] || section?.layoutByViewport?.desktop || null;
			});
			const automaticCompiledNativeSelectedSourceNode = computed(() => {
				const section = automaticCompiledNativeSelectedSection.value;
				const sourceId = section?.sourceId || section?.id || '';
				return automaticCompiledNativeState.value.measurement?.nodes?.find((node) => String(node.sourceId) === String(sourceId)) || null;
			});
			const automaticCompiledNativeSelectedSourceBlocks = computed(() => {
				const section = automaticCompiledNativeSelectedSection.value;
				return automaticCompiledNativeSectionMappingNodes(section);
			});
			const automaticCompiledNativeSelectedMappingRows = computed(() => {
				const section = automaticCompiledNativeSelectedSection.value;
				const nodes = automaticCompiledNativeSectionMappingNodes(section);
				const byId = new Map(nodes.map((node) => [String(node.sourceId), node]));
				const roots = Array.isArray(section?.normalizedBlocks?.mappingRoots)
					? section.normalizedBlocks.mappingRoots.map(String).filter((id) => byId.has(id))
					: nodes.filter((node) => !byId.has(String(node.parentMappingId))).map((node) => String(node.sourceId));
				const rows = [];
				const visit = (sourceId, depth) => {
					const node = byId.get(String(sourceId));
					if (!node) return;
					const childIds = Array.isArray(node.childMappingIds) ? node.childMappingIds.map(String).filter((id) => byId.has(id)) : [];
					rows.push({ ...node, depth, hasMappingChildren: childIds.length > 0, expanded: automaticCompiledNativeState.value.mappingExpanded?.[node.sourceId] !== false });
					if (rows.at(-1).expanded) childIds.forEach((childId) => visit(childId, depth + 1));
				};
				roots.forEach((sourceId) => visit(sourceId, 0));
				return rows;
			});
			const automaticCompiledNativeSelectedMappingBlock = computed(() => {
				const selectedId = String(automaticCompiledNativeState.value.selectedMappingBlockId || '');
				return automaticCompiledNativeSelectedSourceBlocks.value.find((block) => String(block.sourceId) === selectedId)
					|| automaticCompiledNativeSelectedSourceBlocks.value[0]
					|| null;
			});
			const automaticCompiledNativeMappableSections = computed(() => automaticCompiledNativeSections.value.filter((section) => section.kind !== 'header' && section.kind !== 'footer' && section.compile !== false));
			const automaticCompiledNativeWidgetOptions = computed(() => {
				const groups = ['layout', 'basic', 'general', 'pro', 'advanced'];
				return groups.flatMap((group) => (toolbox[group] || []).map((item) => ({ ...item, group })));
			});
			const automaticCompiledNativeMappingComplete = computed(() => {
				const sections = automaticCompiledNativeSections.value.filter((section) => section.kind !== 'header' && section.kind !== 'footer' && section.compile !== false);
				const blocks = sections.flatMap((section) => automaticCompiledNativeSectionMappingNodes(section));
				return blocks.every((block) => {
					const type = String(automaticCompiledNativeState.value.mapping?.[block.sourceId] || '').trim();
					return type !== '' && hasRegisteredWidget(type);
				});
			});
			const automaticCompiledNativeMissingBlockCount = computed(() => {
				const sections = automaticCompiledNativeSections.value.filter((section) => section.kind !== 'header' && section.kind !== 'footer' && section.compile !== false);
				return sections.flatMap((section) => automaticCompiledNativeSectionMappingNodes(section))
					.filter((block) => !hasRegisteredWidget(automaticCompiledNativeState.value.mapping?.[block.sourceId] || '')).length;
			});
			const automaticCompiledNativeMappedBlockCount = computed(() => Object.values(automaticCompiledNativeState.value.mapping || {}).filter((type) => type && hasRegisteredWidget(type)).length);
			const automaticCompiledNativeTargetPreview = computed(() => automaticCompiledNativeState.value.targetNodes || []);
			const automaticCompiledNativeTargetReport = computed(() => automaticCompiledNativeState.value.targetReport || { canApply: false, structuralErrors: [], reviewNotes: [], assetWarnings: [], pendingAssets: [], mappedBlocks: 0, targetSections: 0 });
			const automaticCompiledNativeReviewCssNotes = computed(() => {
				const notes = automaticCompiledNativeTargetReport.value?.reviewNotes;
				return (Array.isArray(notes) ? notes : []).filter((note) => note && note.cssPatch);
			});
			const automaticCompiledNativeLocalAssets = computed(() => {
				const assets = automaticCompiledNativeState.value.assetManifest;
				return (Array.isArray(assets) ? assets : []).filter((asset) => asset
					&& asset.available
					&& !/^(?:https?:|\/|#|data:)/i.test(String(asset.sourcePath || '')));
			});
			const automaticCompiledNativePendingAssetCount = computed(() => {
				const assets = automaticCompiledNativeTargetReport.value?.pendingAssets;
				return Array.isArray(assets) ? assets.length : 0;
			});
			const automaticCompiledNativeApplyLabel = computed(() => automaticCompiledNativePendingAssetCount.value
				? `Apply partial · ${automaticCompiledNativePendingAssetCount.value} asset${automaticCompiledNativePendingAssetCount.value === 1 ? '' : 's'} pending`
				: 'Apply to Canvas');
			const automaticCompiledNativeCanCompile = computed(() => {
				const state = automaticCompiledNativeState.value;
				return state.stage === 'target' && state.targetReport?.canApply === true;
			});
			const automaticCompiledNativeSourceDoc = computed(() => {
				const source = automaticCompiledNativeState.value.source || {};
				let html = String(source.html || '');
				const css = String(source.css || '').trim();
				const selector = String(automaticCompiledNativeSelectedSection.value?.sourceSelector || '').trim();
				if (selector && typeof DOMParser === 'function') {
					try {
						const document = new DOMParser().parseFromString(html, 'text/html');
						const selected = document.querySelector(selector);
						if (selected) html = '<!doctype html><html><head></head><body>' + selected.outerHTML + '</body></html>';
					} catch (_) {
						// Keep the complete source preview when a selector is not queryable.
					}
				}
				html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/\s+on[a-z]+\s*=\s*(["']).*?\1/gi, '');
				if (css) {
					const style = '<style data-pb-automatic-compiled-native="true">' + css + '</style>';
					const withHead = html.replace(/<\/head>/i, style + '</head>');
					html = withHead === html ? style + html : withHead;
				}
				return html;
			});
			function resetAutomaticCompiledNativeState() {
				automaticCompiledNativeState.value = {
					...automaticCompiledNativeState.value,
					status: 'idle', file: null, fileName: '', source: null, viewports: [], measurement: null,
					sectionIndex: null, layoutBlueprint: null, phoenixLayout: null,
					stage: 'review', mapping: {}, mappingSuggestions: {}, assetManifest: [], assetMappings: {}, mappingExpanded: {}, selectedMappingBlockId: '', targetNodes: [], targetReport: null, applyMode: 'append', applied: false,
					selectedSectionId: '', selectedViewport: 'desktop', corrections: [], error: '',
				};
			}
			function openAutomaticCompiledNativeImport() {
				closePageSettings();
				resetAutomaticCompiledNativeState();
				automaticCompiledNativeState.value.visible = true;
				nextTick(() => automaticCompiledNativeFileInput.value?.click());
			}
			function closeAutomaticCompiledNativeImport() {
				automaticCompiledNativeState.value.visible = false;
			}
			function selectAutomaticCompiledNativeSection(section) {
				if (!section) return;
				automaticCompiledNativeState.value.selectedSectionId = String(section.id || section.sourceId || '');
				const nodes = automaticCompiledNativeSectionMappingNodes(section);
				automaticCompiledNativeState.value.selectedMappingBlockId = String(section.normalizedBlocks?.mappingRoots?.[0] || nodes[0]?.sourceId || '');
			}
			function onAutomaticCompiledNativeFileChange(event) {
				const file = event?.target?.files?.[0];
				if (file) analyzeAutomaticCompiledNative(file);
				if (event?.target) event.target.value = '';
			}
			async function analyzeAutomaticCompiledNative(file) {
				const state = automaticCompiledNativeState.value;
				state.status = 'loading';
				state.file = file;
				state.fileName = file.name;
				state.error = '';
				const form = new FormData();
				form.append('source', file);
				form.append('framework', state.framework || 'auto');
				try {
					const response = await axios.post(PBC.automaticCompiledNativeAnalyzeUrl || '', form, {
						headers: { 'X-CSRF-TOKEN': PBC.csrfToken, 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json' },
						timeout: 180000,
					});
					const payload = response.data || {};
					state.status = 'ready';
					state.source = { html: payload.html || '', css: payload.css || '', entry: payload.entry || file.name, framework: payload.framework || 'plain_css' };
					state.viewports = payload.viewports || [];
					state.measurement = payload.measurement || null;
					state.sectionIndex = payload.sectionIndex || null;
					state.layoutBlueprint = payload.layoutBlueprint || null;
					state.phoenixLayout = payload.phoenixLayout || null;
					state.assetManifest = Array.isArray(payload.assetManifest) ? payload.assetManifest : [];
					state.assetMappings = Object.fromEntries(state.assetManifest.map((asset) => [String(asset.mappingId || ''), String(asset.targetUrl || '')]).filter(([id]) => id));
					state.stage = 'review';
					state.mapping = {};
					state.mappingSuggestions = {};
					state.mappingExpanded = {};
					state.selectedMappingBlockId = '';
					state.targetNodes = [];
					state.targetReport = null;
					state.applyMode = 'append';
					state.applied = false;
					(state.layoutBlueprint?.sections || []).forEach((section) => {
						if (section.kind === 'header' || section.kind === 'footer' || section.compile === false) return;
						automaticCompiledNativeSectionMappingNodes(section).forEach((node) => {
							const suggestion = node.candidateWidgets?.[0] || null;
							state.mappingSuggestions[node.sourceId] = suggestion;
							const suggestionType = String(suggestion?.type || '');
							const suggestionScore = Number(suggestion?.score || 0);
							state.mapping[node.sourceId] = suggestionScore >= 0.6 && hasRegisteredWidget(suggestionType) ? suggestionType : '';
						});
					(section.normalizedBlocks?.mappingRoots || []).forEach((sourceId) => { state.mappingExpanded[String(sourceId)] = true; });
					});
					state.corrections = [];
					state.selectedSectionId = String(payload.layoutBlueprint?.sections?.find((section) => section.kind === 'section')?.id || payload.layoutBlueprint?.sections?.[0]?.id || '');
					const selectedSection = (state.layoutBlueprint?.sections || []).find((section) => String(section.id) === state.selectedSectionId);
					state.selectedMappingBlockId = String(selectedSection?.normalizedBlocks?.mappingRoots?.[0] || automaticCompiledNativeSectionMappingNodes(selectedSection)[0]?.sourceId || '');
					state.selectedViewport = 'desktop';
					if (Array.isArray(payload.diagnostics) && payload.diagnostics.length) showSaveToast('info', payload.diagnostics.map((item) => item.message || item.code || item).join(' '));
				} catch (error) {
					state.status = 'error';
					state.error = normalizeNoticeMessage(error?.response?.data?.message || error?.message || 'Automatic measurement failed.').message;
					showSaveToast('failed', state.error);
				}
			}
			function onAutomaticCompiledNativeFrameworkChange() {
				const file = automaticCompiledNativeState.value.file;
				if (file && automaticCompiledNativeState.value.status !== 'loading') analyzeAutomaticCompiledNative(file);
			}
			function startAutomaticCompiledNativeMapping() {
				if (!automaticCompiledNativeState.value.layoutBlueprint) return;
				automaticCompiledNativeState.value.stage = 'mapping';
				if (!automaticCompiledNativeState.value.selectedMappingBlockId) {
					automaticCompiledNativeState.value.selectedMappingBlockId = String(automaticCompiledNativeSelectedSourceBlocks.value[0]?.sourceId || '');
				}
				automaticCompiledNativeState.value.targetNodes = [];
				automaticCompiledNativeState.value.targetReport = null;
			}
			function backToAutomaticCompiledNativeReview() {
				automaticCompiledNativeState.value.stage = 'review';
			}
			function backToAutomaticCompiledNativeMapping() {
				automaticCompiledNativeState.value.stage = 'mapping';
			}
			function automaticCompiledNativeMappingValue(sourceId) {
				return String(automaticCompiledNativeState.value.mapping?.[sourceId] || '');
			}
			function automaticCompiledNativeSourceBlockCount(section) {
				return automaticCompiledNativeSectionMappingNodes(section).length;
			}
			function automaticCompiledNativeMappingNode(sourceId) {
				const targetId = String(sourceId || '');
				return automaticCompiledNativeSections.value.flatMap((section) => automaticCompiledNativeSectionMappingNodes(section)).find((node) => String(node.sourceId) === targetId) || null;
			}
			function automaticCompiledNativeMappingChildren(sourceId) {
				const node = automaticCompiledNativeMappingNode(sourceId);
				return Array.isArray(node?.childMappingIds) ? node.childMappingIds.map(String) : [];
			}
			function selectAutomaticCompiledNativeMappingBlock(block) {
				if (!block) return;
				automaticCompiledNativeState.value.selectedMappingBlockId = String(block.sourceId || '');
			}
			function toggleAutomaticCompiledNativeMappingNode(block) {
				if (!block?.sourceId) return;
				const expanded = automaticCompiledNativeState.value.mappingExpanded || {};
				automaticCompiledNativeState.value.mappingExpanded = { ...expanded, [block.sourceId]: expanded[block.sourceId] === false };
			}
			function setAutomaticCompiledNativeWidget(sourceId, eventOrType) {
				const type = typeof eventOrType === 'string' ? eventOrType : String(eventOrType?.target?.value || '');
				if (type !== '' && !hasRegisteredWidget(type)) return;
				automaticCompiledNativeState.value.mapping[sourceId] = type;
				automaticCompiledNativeState.value.targetNodes = [];
				automaticCompiledNativeState.value.targetReport = null;
			}
			function automaticCompiledNativeFindSourceNode(sourceId) {
				const targetId = String(sourceId || '');
				return automaticCompiledNativeState.value.measurement?.nodes?.find((node) => String(node.sourceId) === targetId)
					|| automaticCompiledNativeSections.value.flatMap((section) => section.nodes || []).find((node) => String(node.sourceId) === targetId)
					|| null;
			}
			function automaticCompiledNativeSourceStyle(sourceNode, viewport = 'desktop') {
				const styles = sourceNode?.computedStyleByViewport || {};
				return styles[viewport] || styles.desktop || sourceNode?.computedStyle || {};
			}
			function automaticCompiledNativeSourceAttribute(sourceNode, name) {
				const attribute = (sourceNode?.attributes || []).find((item) => String(item?.name || '').toLowerCase() === name.toLowerCase());
				return String(attribute?.value || '');
			}
			function automaticCompiledNativeSafeSourceUrl(value, fallback = '') {
				const url = String(value || '').trim();
				if (!url || /^(?:javascript|vbscript):/i.test(url) || /^data:text\//i.test(url)) return fallback;
				return url;
			}
			function automaticCompiledNativeAssetForUrl(value) {
				const url = String(value || '').trim();
				return (automaticCompiledNativeState.value.assetManifest || []).find((asset) => String(asset?.url || '').trim() === url || String(asset?.sourcePath || '').trim() === url) || null;
			}
			function automaticCompiledNativeResolvedAssetUrl(value) {
				const url = automaticCompiledNativeSafeSourceUrl(value);
				if (!url || /^(?:https?:|\/|#|data:image\/)/i.test(url)) return url;
				const asset = automaticCompiledNativeAssetForUrl(url);
				return automaticCompiledNativeSafeSourceUrl(automaticCompiledNativeState.value.assetMappings?.[asset?.mappingId] || '');
			}
			function setAutomaticCompiledNativeAssetMapping(mappingId, eventOrValue) {
				const targetUrl = typeof eventOrValue === 'string' ? eventOrValue : String(eventOrValue?.target?.value || '');
				automaticCompiledNativeState.value.assetMappings[String(mappingId || '')] = automaticCompiledNativeSafeSourceUrl(targetUrl);
				automaticCompiledNativeState.value.targetNodes = [];
				automaticCompiledNativeState.value.targetReport = null;
			}
			function automaticCompiledNativeEscapeHtml(value) {
				return String(value || '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[character]);
			}
			function automaticCompiledNativeSourceChildren(sourceId) {
				const sourceNode = automaticCompiledNativeFindSourceNode(sourceId);
				if (Array.isArray(sourceNode?.children) && sourceNode.children.length) return sourceNode.children.map(String);
				return (automaticCompiledNativeState.value.measurement?.nodes || []).filter((node) => String(node.parentSourceId || '') === String(sourceId)).map((node) => String(node.sourceId));
			}
			function automaticCompiledNativeInferColumns(sourceNode) {
				const style = automaticCompiledNativeSourceStyle(sourceNode);
				const rawTracks = String(style.gridTemplateColumns || '').trim();
				const repeat = rawTracks.match(/^repeat\(\s*(\d+)\s*,/i);
				if (repeat) return Math.max(1, Math.min(12, Number(repeat[1])));
				if (rawTracks && rawTracks !== 'none' && rawTracks !== 'auto') {
					const tokens = rawTracks.match(/(?:[^\s(]+\([^)]*\)|[^\s]+)/g) || [];
					if (tokens.length > 0) return Math.max(1, Math.min(12, tokens.length));
				}
				const positions = automaticCompiledNativeSourceChildren(sourceNode?.sourceId).map((id) => {
					const child = automaticCompiledNativeFindSourceNode(id);
					const rect = child?.rectByViewport?.desktop;
					return rect && Number(rect.width) > 0 && Number(rect.height) > 0 ? Number(rect.x) : null;
				}).filter((position) => position !== null).sort((left, right) => left - right);
				const clusters = [];
				positions.forEach((position) => {
					if (!clusters.length || Math.abs(position - clusters[clusters.length - 1]) > 3) clusters.push(position);
				});
				return Math.max(1, Math.min(12, clusters.length || 1));
			}
			function automaticCompiledNativeApplySourceStyle(settings, style, type = '') {
				const internalSurface = type === 'button' || type === 'image';
				const spacingKeys = ['marginTop', 'marginRight', 'marginBottom', 'marginLeft'];
				if (type !== 'button') spacingKeys.push('paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft');
				spacingKeys.forEach((key) => {
					if (style[key] !== undefined && style[key] !== '') settings[key] = String(style[key]);
				});
				if (style.borderRadius) {
					const radius = String(style.borderRadius).trim().split(/\s+/);
					const values = radius.length === 1 ? [radius[0], radius[0], radius[0], radius[0]] : radius.length === 2 ? [radius[0], radius[1], radius[0], radius[1]] : radius.length === 3 ? [radius[0], radius[1], radius[2], radius[1]] : radius;
					['borderRadiusTL', 'borderRadiusTR', 'borderRadiusBR', 'borderRadiusBL'].forEach((key, index) => { settings[key] = values[index] || '0'; });
					if (!internalSurface && !isCont(type) && !isGrid(type)) settings.advancedBorderRadius = values[0] || '0';
				}
				const borderType = ['solid', 'double', 'dotted', 'dashed', 'groove'].includes(String(style.borderTopStyle || '').toLowerCase()) ? String(style.borderTopStyle).toLowerCase() : 'none';
				if (isCont(type) || isGrid(type)) {
					settings.borderType = borderType;
					settings.borderWidth = borderType === 'none' ? '0' : (style.borderTopWidth || '0');
					settings.borderColor = style.borderTopColor || '#000000';
				} else if (!internalSurface) {
					settings.advancedBorderType = borderType;
					settings.advancedBorderWidth = borderType === 'none' ? '0' : (style.borderTopWidth || '0');
					settings.advancedBorderColor = style.borderTopColor || 'transparent';
				}
				if (type === 'image') {
					settings.imageBorderType = borderType;
					settings.imageBorderWidth = borderType === 'none' ? '0' : (style.borderTopWidth || '0');
					settings.imageBorderColor = style.borderTopColor || '#000000';
					settings.imageBorderRadius = style.borderRadius || '0';
				}
				const backgroundColor = String(style.backgroundColor || '').trim();
				if (!internalSurface && backgroundColor && !['transparent', 'rgba(0, 0, 0, 0)'].includes(backgroundColor.toLowerCase())) {
					if (isCont(type) || isGrid(type)) {
						settings.bgType = 'classic';
						settings.bgColor = backgroundColor;
					} else {
						settings.advancedBackgroundType = 'classic';
						settings.advancedBackgroundColor = backgroundColor;
					}
				}
				const backgroundImage = String(style.backgroundImage || '').trim();
				const backgroundMatch = backgroundImage.match(/^url\((?:"([^"]+)"|'([^']+)'|([^\)]+))\)$/i);
				const backgroundUrl = backgroundMatch ? String(backgroundMatch[1] || backgroundMatch[2] || backgroundMatch[3] || '').trim() : '';
				if (backgroundUrl && !/^file:/i.test(backgroundUrl)) {
					if (isCont(type) || isGrid(type)) {
						settings.bgType = 'classic';
						settings.bgImage = automaticCompiledNativeSafeSourceUrl(backgroundUrl);
					} else {
						settings.advancedBackgroundType = 'classic';
						settings.advancedBackgroundImage = automaticCompiledNativeSafeSourceUrl(backgroundUrl);
					}
				}
				if (!isCont(type) && !isGrid(type) && style.width && !['auto', '100%'].includes(String(style.width).trim().toLowerCase())) {
					settings.widthMode = 'custom';
					settings.customWidth = String(style.width);
				}
			}
			function automaticCompiledNativeLayoutRelationshipFor(sourceId) {
				const targetId = String(sourceId || '');
				for (const section of automaticCompiledNativeSections.value) {
					const relationships = section?.layoutRelationships;
					const layer = Array.isArray(relationships?.positionedLayers)
						? relationships.positionedLayers.find((item) => String(item?.sourceId || '') === targetId)
						: null;
					if (layer) return { section, relationships, layer };
				}
				return null;
			}
			function automaticCompiledNativeHasPositionedChild(sourceId) {
				return automaticCompiledNativeSections.value.some((section) => (section?.layoutRelationships?.positionedLayers || []).some((layer) => String(layer?.containingBlockId || '') === String(sourceId || '')));
			}
			function automaticCompiledNativeApplyPositionedLayerSettings(settings, sourceNode) {
				const relationship = automaticCompiledNativeLayoutRelationshipFor(sourceNode?.sourceId);
				if (!relationship?.layer) {
					if (automaticCompiledNativeHasPositionedChild(sourceNode?.sourceId) && String(settings.position || 'default') === 'default') settings.position = 'relative';
					return;
				}
				const layer = relationship.layer;
				const records = layer.positionByViewport || {};
				const apply = (record, suffix = '') => {
					if (!record) return;
					const position = String(record.position || 'absolute');
					const rect = record.relativeRect || {};
					settings.position = position;
					if (position === 'absolute' || position === 'fixed') {
						settings.horizontalOrientation = 'left';
						settings.verticalOrientation = 'top';
						settings['positionX' + suffix] = `${Number(rect.x || 0)}px`;
						settings['positionY' + suffix] = `${Number(rect.y || 0)}px`;
					}
					if (record.zIndex !== 0 && record.zIndex !== undefined) settings['zIndex' + suffix] = Number(record.zIndex);
					if (rect.width !== undefined) {
						settings['widthMode' + suffix] = 'custom';
						settings['customWidth' + suffix] = `${Number(rect.width || 0)}px`;
					}
				};
				apply(records.desktop || records[Object.keys(records)[0]] || null);
				apply(records.tablet || null, 'Tablet');
				apply(records.mobile || null, 'Mobile');
			}
			function automaticCompiledNativeMappingMemberNodes(mappingNode, sourceNode) {
				const ids = [mappingNode?.sourceId, ...(Array.isArray(mappingNode?.memberSourceIds) ? mappingNode.memberSourceIds : [])].filter(Boolean).map(String);
				const memberNodes = ids.map((sourceId) => automaticCompiledNativeFindSourceNode(sourceId)).filter(Boolean).filter((node, index, nodes) => nodes.findIndex((item) => String(item.sourceId) === String(node.sourceId)) === index);
				return memberNodes.length ? memberNodes : [sourceNode].filter(Boolean);
			}
			function automaticCompiledNativeMemberText(nodes, tags = []) {
				const allowed = tags.length ? nodes.filter((node) => tags.includes(String(node.tag || '').toLowerCase())) : nodes;
				return String(allowed.find((node) => String(node.textContent || '').trim())?.textContent || '').trim();
			}
			function automaticCompiledNativeMapWidget(sourceNode, type, mappingNode = null) {
				const node = makeNode(type);
				if (!node || !sourceNode) return null;
				const settings = node.settings || {};
				const style = automaticCompiledNativeSourceStyle(sourceNode);
				const memberNodes = automaticCompiledNativeMappingMemberNodes(mappingNode, sourceNode);
				const text = String(sourceNode.textContent || '').trim();
				const tag = String(sourceNode.tag || 'div').toLowerCase();
				const innerHTML = String(sourceNode.innerHTML || '').trim();
				const imageSrc = automaticCompiledNativeResolvedAssetUrl(automaticCompiledNativeSourceAttribute(sourceNode, 'src'));
				const href = automaticCompiledNativeSafeSourceUrl(automaticCompiledNativeSourceAttribute(sourceNode, 'href'), '#');
				const memberImage = memberNodes.find((member) => ['img', 'video'].includes(String(member.tag || '').toLowerCase()));
				const memberIcon = memberNodes.find((member) => ['i', 'svg'].includes(String(member.tag || '').toLowerCase()));
				const memberImageSrc = automaticCompiledNativeResolvedAssetUrl(automaticCompiledNativeSourceAttribute(memberImage, 'src'));
				const memberImageAlt = automaticCompiledNativeSourceAttribute(memberImage, 'alt');
				const memberTitle = automaticCompiledNativeMemberText(memberNodes, ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'dt']);
				const memberDescription = automaticCompiledNativeMemberText(memberNodes, ['p', 'dd']);
				if (type === 'icon_box') {
					settings.title = memberTitle || text || settings.title;
					settings.description = memberDescription || (memberTitle && text !== memberTitle ? text : settings.description);
					settings.titleTag = /^h[1-6]$/.test(String(memberNodes.find((member) => /^h[1-6]$/.test(String(member.tag || '').toLowerCase()))?.tag || '')) ? String(memberNodes.find((member) => /^h[1-6]$/.test(String(member.tag || '').toLowerCase())).tag).toLowerCase() : settings.titleTag;
					settings.alignment = ['left', 'center', 'right', 'justify'].includes(style.textAlign) ? style.textAlign : settings.alignment;
					const iconClass = automaticCompiledNativeSourceAttribute(memberIcon, 'class');
					if (/^(?:fas|far|fab|fal|fad)\s+fa-[a-z0-9-]+$/i.test(iconClass)) {
						settings.iconSource = 'library';
						settings.iconClass = iconClass;
					}
				} else if (type === 'image_box') {
					settings.imageUrl = memberImageSrc || imageSrc;
					settings.imageAlt = memberImageAlt || automaticCompiledNativeSourceAttribute(sourceNode, 'alt') || '';
					settings.title = memberTitle || text || settings.title;
					settings.description = memberDescription || (memberTitle && text !== memberTitle ? text : settings.description);
					const memberHeading = memberNodes.find((member) => /^h[1-6]$/.test(String(member.tag || '').toLowerCase()));
					if (memberHeading) settings.titleTag = String(memberHeading.tag).toLowerCase();
					settings.alignment = ['left', 'center', 'right', 'justify'].includes(style.textAlign) ? style.textAlign : settings.alignment;
					settings.imagePosition = 'top';
					settings.imageWidth = '100%';
				}
				if (type === 'heading') {
					settings.text = text || 'Heading';
					settings.tag = /^h[1-6]$/.test(tag) ? tag : 'h2';
					settings.color = style.color || settings.color;
					settings.headingFontFamily = style.fontFamily || settings.headingFontFamily;
					settings.headingFontSize = style.fontSize || settings.headingFontSize;
					settings.headingFontSizeMode = 'custom';
					settings.headingFontWeight = style.fontWeight || settings.headingFontWeight;
					settings.headingLineHeight = style.lineHeight || settings.headingLineHeight;
					settings.headingLetterSpacing = style.letterSpacing || settings.headingLetterSpacing;
					settings.headingWordSpacing = style.wordSpacing || settings.headingWordSpacing;
					settings.headingTextTransform = style.textTransform || settings.headingTextTransform;
					settings.headingFontStyle = style.fontStyle || settings.headingFontStyle;
					settings.headingTextDecoration = style.textDecoration || settings.headingTextDecoration;
					settings.headingTextShadow = style.textShadow || settings.headingTextShadow;
					settings.align = ['left', 'center', 'right', 'justify'].includes(style.textAlign) ? style.textAlign : settings.align;
				} else if (type === 'text_editor') {
					settings.html = innerHTML || (text ? '<p>' + automaticCompiledNativeEscapeHtml(text) + '</p>' : settings.html);
					settings.textEditorTextColor = style.color || settings.textEditorTextColor;
					settings.textEditorFontFamily = style.fontFamily || settings.textEditorFontFamily;
					settings.textEditorFontSize = style.fontSize || settings.textEditorFontSize;
					settings.textEditorFontWeight = style.fontWeight || settings.textEditorFontWeight;
					settings.textEditorLineHeight = style.lineHeight || settings.textEditorLineHeight;
					settings.textEditorLetterSpacing = style.letterSpacing || settings.textEditorLetterSpacing;
					settings.textEditorWordSpacing = style.wordSpacing || settings.textEditorWordSpacing;
					settings.textEditorTextTransform = style.textTransform || settings.textEditorTextTransform;
					settings.textEditorFontStyle = style.fontStyle || settings.textEditorFontStyle;
					settings.textEditorTextDecoration = style.textDecoration || settings.textEditorTextDecoration;
					settings.textEditorTextShadow = style.textShadow || settings.textEditorTextShadow;
					settings.align = ['left', 'center', 'right', 'justify'].includes(style.textAlign) ? style.textAlign : settings.align;
				} else if (type === 'image') {
					settings.src = imageSrc;
					settings.imageSource = imageSrc ? 'url' : settings.imageSource;
					settings.alt = automaticCompiledNativeSourceAttribute(sourceNode, 'alt') || text || settings.alt;
					settings.width = style.width || settings.width;
					settings.height = style.height || settings.height;
					settings.maxWidth = style.maxWidth || settings.maxWidth;
					settings.objectFit = ['fill', 'cover', 'contain', 'scale-down'].includes(style.objectFit) ? style.objectFit : settings.objectFit;
					settings.objectPosition = style.objectPosition || settings.objectPosition;
				} else if (type === 'button') {
					settings.text = text || 'Button';
					settings.url = href;
					settings.newTab = automaticCompiledNativeSourceAttribute(sourceNode, 'target') === '_blank';
					settings.buttonTextColor = style.color || settings.buttonTextColor;
					settings.buttonFontFamily = style.fontFamily || settings.buttonFontFamily;
					settings.buttonFontSize = style.fontSize || settings.buttonFontSize;
					settings.buttonFontWeight = style.fontWeight || settings.buttonFontWeight;
					settings.buttonLineHeight = style.lineHeight || settings.buttonLineHeight;
					settings.buttonLetterSpacing = style.letterSpacing || settings.buttonLetterSpacing;
					settings.buttonWordSpacing = style.wordSpacing || settings.buttonWordSpacing;
					settings.buttonTextTransform = style.textTransform || settings.buttonTextTransform;
					settings.buttonFontStyle = style.fontStyle || settings.buttonFontStyle;
					settings.buttonTextDecoration = style.textDecoration || settings.buttonTextDecoration;
					settings.buttonTextShadow = style.textShadow || settings.buttonTextShadow;
					const buttonBorderType = ['none', 'solid', 'double', 'dotted', 'dashed', 'groove'].includes(String(style.borderTopStyle || '').toLowerCase()) ? String(style.borderTopStyle).toLowerCase() : 'none';
					settings.buttonBorderType = buttonBorderType;
					settings.buttonBorderWidth = buttonBorderType === 'none' ? '0' : (style.borderTopWidth || settings.buttonBorderWidth);
					settings.buttonBorderColor = style.borderTopColor || settings.buttonBorderColor;
					settings.buttonBorderRadius = style.borderRadius || settings.buttonBorderRadius;
					settings.buttonBackgroundType = 'classic';
					settings.buttonBackgroundColor = style.backgroundColor || settings.buttonBackgroundColor;
					settings.buttonPadding = [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft].filter((value) => value !== undefined && value !== '').join(' ') || settings.buttonPadding;
				}
				['tablet', 'mobile'].forEach((viewport) => {
					const suffix = viewport[0].toUpperCase() + viewport.slice(1);
					const responsiveStyle = automaticCompiledNativeSourceStyle(sourceNode, viewport);
					const responsiveSpacingKeys = ['marginTop', 'marginRight', 'marginBottom', 'marginLeft'];
					if (type !== 'button') responsiveSpacingKeys.push('paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft');
					responsiveSpacingKeys.forEach((key) => {
						if (responsiveStyle[key] !== undefined && responsiveStyle[key] !== '') settings[key + suffix] = String(responsiveStyle[key]);
					});
					if (type === 'heading') {
						settings['headingFontSize' + suffix] = responsiveStyle.fontSize || '';
						settings['headingLineHeight' + suffix] = responsiveStyle.lineHeight || '';
						settings['headingLetterSpacing' + suffix] = responsiveStyle.letterSpacing || '';
						settings['headingWordSpacing' + suffix] = responsiveStyle.wordSpacing || '';
						settings['headingFontStyle' + suffix] = responsiveStyle.fontStyle || '';
						settings['headingTextDecoration' + suffix] = responsiveStyle.textDecoration || '';
						settings['headingTextShadow' + suffix] = responsiveStyle.textShadow || '';
						settings['align' + suffix] = ['left', 'center', 'right', 'justify'].includes(responsiveStyle.textAlign) ? responsiveStyle.textAlign : '';
					} else if (type === 'text_editor') {
						settings['textEditorFontSize' + suffix] = responsiveStyle.fontSize || '';
						settings['textEditorLineHeight' + suffix] = responsiveStyle.lineHeight || '';
						settings['textEditorLetterSpacing' + suffix] = responsiveStyle.letterSpacing || '';
						settings['textEditorWordSpacing' + suffix] = responsiveStyle.wordSpacing || '';
						settings['textEditorTextTransform' + suffix] = responsiveStyle.textTransform || '';
						settings['textEditorFontStyle' + suffix] = responsiveStyle.fontStyle || '';
						settings['textEditorTextDecoration' + suffix] = responsiveStyle.textDecoration || '';
						settings['textEditorTextShadow' + suffix] = responsiveStyle.textShadow || '';
						settings['align' + suffix] = ['left', 'center', 'right', 'justify'].includes(responsiveStyle.textAlign) ? responsiveStyle.textAlign : '';
					} else if (type === 'image') {
						settings['width' + suffix] = responsiveStyle.width || '';
						settings['height' + suffix] = responsiveStyle.height || '';
						settings['maxWidth' + suffix] = responsiveStyle.maxWidth || '';
						settings['objectFit' + suffix] = ['fill', 'cover', 'contain', 'scale-down'].includes(responsiveStyle.objectFit) ? responsiveStyle.objectFit : '';
						settings['objectPosition' + suffix] = responsiveStyle.objectPosition || '';
					}
					if (type === 'button') {
						settings['buttonLineHeight' + suffix] = responsiveStyle.lineHeight || '';
						settings['buttonLetterSpacing' + suffix] = responsiveStyle.letterSpacing || '';
						settings['buttonWordSpacing' + suffix] = responsiveStyle.wordSpacing || '';
						settings['buttonPadding' + suffix] = [responsiveStyle.paddingTop, responsiveStyle.paddingRight, responsiveStyle.paddingBottom, responsiveStyle.paddingLeft].filter((value) => value !== undefined && value !== '').join(' ');
					}
				});
				if (isCont(type) || isGrid(type)) {
					const display = String(style.display || 'block').toLowerCase();
					if (isCont(type)) {
						settings.displayType = display === 'grid' ? 'grid' : display === 'flex' || display === 'inline-flex' ? 'flex' : 'block';
						settings.direction = style.flexDirection || settings.direction;
						settings.flexWrap = style.flexWrap || settings.flexWrap;
						settings.gap = style.gap || settings.gap;
						settings.flexRowGap = style.rowGap || settings.flexRowGap;
						settings.flexColumnGap = style.columnGap || settings.flexColumnGap;
					}
					if (isGrid(type) || settings.displayType === 'grid') {
						const columns = automaticCompiledNativeInferColumns(sourceNode);
						settings.columns = columns;
						settings.gridTemplateColumns = style.gridTemplateColumns && style.gridTemplateColumns !== 'none' ? style.gridTemplateColumns : settings.gridTemplateColumns;
						settings.columnGap = style.columnGap || settings.columnGap;
						settings.rowGap = style.rowGap || settings.rowGap;
					}
				}
				automaticCompiledNativeApplySourceStyle(settings, style, type);
				automaticCompiledNativeApplyPositionedLayerSettings(settings, sourceNode);
				node.settings = settings;
				node.label = text ? text.slice(0, 70) : (type + ' · ' + String(sourceNode.tag || 'source'));
				node.labelSuffix = 'Source ' + String(sourceNode.sourceId);
				node.sourceId = String(sourceNode.sourceId);
				node.sourceTag = String(sourceNode.tag || 'div');
				node.sourceTextContent = text;
				node.sourceRectByViewport = jclone(sourceNode.rectByViewport || {});
				node.sourceAttributes = jclone(sourceNode.attributes || []);
				node.sourceMemberIds = Array.isArray(mappingNode?.memberSourceIds) ? jclone(mappingNode.memberSourceIds) : [];
				moduleDefinition(type)?.normalize?.(node);
				return node;
			}
			function automaticCompiledNativeEnsureGridColumns(node, count) {
				const safeCount = Math.max(1, Math.min(12, Number(count) || 1));
				node.columns = Array.from({ length: safeCount }, (_, index) => ({
					id: node.columns?.[index]?.id || uid('compiled-cell'),
					children: [],
					styleOverrides: {},
				}));
				if (node.settings) {
					node.settings.columns = safeCount;
					node.settings.gridColumns = safeCount;
				}
			}
			function automaticCompiledNativeSourceColumn(sourceId, parentSourceId, count) {
				if (count <= 1) return 0;
				const siblings = automaticCompiledNativeSourceChildren(parentSourceId).map((id) => automaticCompiledNativeFindSourceNode(id)).filter(Boolean);
				const positions = siblings.map((node) => Number(node.rectByViewport?.desktop?.x)).filter(Number.isFinite).sort((left, right) => left - right);
				const clusters = [];
				positions.forEach((position) => { if (!clusters.length || Math.abs(position - clusters[clusters.length - 1]) > 3) clusters.push(position); });
				const child = automaticCompiledNativeFindSourceNode(sourceId);
				const x = Number(child?.rectByViewport?.desktop?.x);
				let closest = 0;
				let distance = Number.POSITIVE_INFINITY;
				clusters.forEach((position, index) => { if (Math.abs(x - position) < distance) { closest = index; distance = Math.abs(x - position); } });
				return Math.max(0, Math.min(count - 1, closest));
			}
			function automaticCompiledNativeBuildSourceBlock(sourceId, activePath = new Set()) {
				const id = String(sourceId);
				if (activePath.has(id)) return null;
				const type = automaticCompiledNativeMappingValue(id);
				const sourceNode = automaticCompiledNativeFindSourceNode(id);
				if (!type || !sourceNode) return null;
				const target = automaticCompiledNativeMapWidget(sourceNode, type, automaticCompiledNativeMappingNode(id));
				if (!target) return null;
				const nextPath = new Set(activePath);
				nextPath.add(id);
				const children = automaticCompiledNativeMappingChildren(id).map((childId) => automaticCompiledNativeBuildSourceBlock(childId, nextPath)).filter(Boolean);
				if (isGrid(target.type) || (isCont(target.type) && target.settings?.displayType === 'grid')) {
					const count = automaticCompiledNativeInferColumns(sourceNode);
					automaticCompiledNativeEnsureGridColumns(target, count);
					children.forEach((child) => {
						const childColumn = automaticCompiledNativeSourceColumn(child.sourceId, id, count);
						target.columns[childColumn].children.push(child);
					});
				} else if (isCont(target.type)) {
					target.children = children;
				} else if (children.length) {
					target.sourceChildIds = children.map((child) => child.sourceId);
				}
				return target;
			}
			function automaticCompiledNativeUniqueNodeId(preferred, used) {
				let id = String(preferred || uid('compiled'));
				while (used.has(id)) id = uid('compiled');
				used.add(id);
				return id;
			}
			function automaticCompiledNativeCollectNodeIds(nodes, used = new Set()) {
				(nodes || []).forEach((node) => {
					if (!node || typeof node !== 'object') return;
					if (node.id) used.add(String(node.id));
					automaticCompiledNativeCollectNodeIds(node.children, used);
					(node.columns || []).forEach((column) => automaticCompiledNativeCollectNodeIds(column?.children, used));
				});
				return used;
			}
			function automaticCompiledNativeSyncTargetRoot(target, section) {
				const layouts = section?.layoutByViewport || {};
				const desktop = layouts.desktop || Object.values(layouts)[0] || {};
				const desiredType = desktop.mode === 'grid' ? 'grid' : 'container';
				if (target.type !== desiredType) {
					const replacement = makeNode(desiredType);
					target = { ...(replacement || {}), ...target, type: desiredType, settings: { ...(replacement?.settings || {}), ...(target.settings || {}) } };
				}
				if (!target.settings) target.settings = {};
				if (desktop.mode === 'flex') target.settings.displayType = 'flex';
				if (desktop.mode === 'stack') target.settings.displayType = 'block';
				if (desktop.mode === 'grid') {
					target.settings.columns = Math.max(1, Number(desktop.columns) || 1);
					target.settings.gridColumns = target.settings.columns;
					target.settings.gridTemplateColumns = (desktop.tracks || []).join(' ');
					automaticCompiledNativeEnsureGridColumns(target, Math.max(...Object.values(layouts).map((layout) => Number(layout?.columns) || 1), target.settings.columns));
				} else {
					delete target.columns;
				}
				['tablet', 'mobile'].forEach((viewport) => {
					const layout = layouts[viewport];
					if (!layout) return;
					const suffix = viewport[0].toUpperCase() + viewport.slice(1);
					if (desiredType === 'grid') target.settings['columns' + suffix] = Math.max(1, Number(layout.columns) || 1);
					if (desiredType === 'container' && desktop.mode === 'flex') {
						target.settings['direction' + suffix] = target.settings['direction' + suffix] || '';
						target.settings['flexWrap' + suffix] = target.settings['flexWrap' + suffix] || '';
					}
				});
				return target;
			}
			function automaticCompiledNativeBuildTarget() {
				const state = automaticCompiledNativeState.value;
				const blueprintSections = automaticCompiledNativeSections.value.filter((section) => section.kind !== 'header' && section.kind !== 'footer' && section.compile !== false);
				const phoenixNodes = state.phoenixLayout?.nodes || [];
				const used = automaticCompiledNativeCollectNodeIds(rootNodes.value);
				const targetNodes = [];
				const errors = [];
				const reviewNotes = [];
				const assetWarnings = [];
				const pendingAssets = [];
				const addPendingAsset = (issue) => {
					const key = [issue.sectionId || '', issue.sourceId || '', issue.reasonCode || issue.code || 'asset-mapping'].join('|');
					if (pendingAssets.some((item) => [item.sectionId || '', item.sourceId || '', item.reasonCode || item.code || 'asset-mapping'].join('|') === key)) return;
					const warning = { ...issue, severity: 'warning', blocking: false, surface: 'asset-mapping' };
					pendingAssets.push(warning);
					assetWarnings.push(warning);
				};
				blueprintSections.forEach((section) => {
					const sectionId = String(section.sourceId || section.id || '');
					const mappedRoot = phoenixNodes.find((node) => String(node.sourceSectionId) === sectionId);
					const representabilityFindings = Array.isArray(mappedRoot?.unsupported) ? mappedRoot.unsupported : [];
					representabilityFindings.forEach((finding) => {
						const pendingAsset = finding.code === 'background-image-local-asset';
						const findingLabel = pendingAsset || finding.blocking === false ? 'Review note' : 'Blocking';
						const findingSurface = pendingAsset ? ' [asset-mapping]' : (finding.surface ? ` [${finding.surface}]` : '');
						const issue = {
							...finding,
							code: 'target-layout-unsupported',
							reasonCode: finding.code,
							sectionId,
							cssPatch: finding.cssPatch || '',
							message: `${findingLabel}${findingSurface}: ${finding.message || 'The measured section has a representability finding.'}${pendingAsset ? ' Apply partial will keep the background image pending until its asset is mapped.' : ''}`,
						};
						if (pendingAsset) addPendingAsset(issue);
						else if (finding.blocking === false) reviewNotes.push(issue);
						else errors.push(issue);
					});
					let target = jclone(mappedRoot || makeNode(defaultContainerType()));
					if (!target) {
						errors.push({ code: 'target-root-missing', sectionId, message: 'No target layout root was created for this section.' });
						return;
					}
					target = automaticCompiledNativeSyncTargetRoot(target, section);
					if (automaticCompiledNativeHasPositionedChild(sectionId) && String(target.settings?.position || 'default') === 'default') target.settings.position = 'relative';
					target.id = automaticCompiledNativeUniqueNodeId(target.id || ('compiled-' + sectionId), used);
					target.sourceSectionId = sectionId;
					target.sourceSelector = section.sourceSelector || '';
					target.children = [];
					if (Array.isArray(target.columns)) target.columns.forEach((column) => { column.children = []; });
					const normalized = section.normalizedBlocks || {};
					const directChildren = Array.isArray(normalized.mappingRoots) && normalized.mappingRoots.length
						? normalized.mappingRoots.map(String)
						: automaticCompiledNativeSourceChildren(sectionId);
					const childTargets = directChildren.map((childId) => automaticCompiledNativeBuildSourceBlock(childId)).filter(Boolean);
					if (target.type === 'grid' || (isCont(target.type) && target.settings?.displayType === 'grid')) {
						const count = Math.max(1, Number(target.settings?.columns || target.settings?.gridColumns || 1));
						automaticCompiledNativeEnsureGridColumns(target, Math.max(count, target.columns?.length || 0));
						childTargets.forEach((child) => target.columns[automaticCompiledNativeSourceColumn(child.sourceId, sectionId, target.columns.length)].children.push(child));
					} else {
						target.children = childTargets;
					}
					target.sourceBlockIds = automaticCompiledNativeSectionMappingNodes(section).map((node) => String(node.sourceId));
					target.sourceBlocks = automaticCompiledNativeSectionMappingNodes(section);
					targetNodes.push(target);
				});
				const mappingErrors = [];
				blueprintSections.forEach((section) => {
					const sectionId = String(section.sourceId || section.id || '');
					automaticCompiledNativeSectionMappingNodes(section).forEach((node) => {
						const type = automaticCompiledNativeMappingValue(node.sourceId);
						if (!type || !hasRegisteredWidget(type)) mappingErrors.push({ code: 'widget-mapping-missing', sectionId, sourceId: node.sourceId, message: 'Every source block requires an explicit registered widget.' });
						if (type === 'image' || type === 'image_box') {
							const rawImageUrl = automaticCompiledNativeRawSourceUrlForMapping(node);
							const imageUrl = automaticCompiledNativeSourceUrlForMapping(node);
							const asset = automaticCompiledNativeAssetForUrl(rawImageUrl);
							if (!rawImageUrl) addPendingAsset({ code: 'image-source-missing', reasonCode: 'image-source-missing', sectionId, sourceId: node.sourceId, mappingId: asset?.mappingId || '', message: 'Review note [asset-mapping]: The selected image widget has no source URL; Apply partial will use the empty-image placeholder.', remediation: 'Provide an image URL in Canvas after Apply or map a persistent asset.' });
							else if (!imageUrl || !/^(?:https?:|\/|#|data:image\/)/i.test(imageUrl)) addPendingAsset({ code: 'image-source-needs-asset', reasonCode: 'image-source-needs-asset', sectionId, sourceId: node.sourceId, mappingId: asset?.mappingId || '', sourcePath: asset?.sourcePath || rawImageUrl, message: 'Review note [asset-mapping]: The image source is local to the import package and remains pending asset mapping; Apply partial will use the empty-image placeholder.', remediation: 'Choose a persistent File Manager/public URL now or complete the image in Canvas after Apply.' });
						}
					});
					Object.entries(section.layoutByViewport || {}).forEach(([viewport, layout]) => {
						if (!layout?.evidence || layout.mode === 'unclassified') {
							const reasonCode = layout.mode === 'unclassified' ? 'layout-unclassified' : 'layout-evidence-missing';
							const alreadyReported = errors.some((item) => item.sectionId === sectionId && item.viewport === viewport && item.reasonCode === reasonCode);
							if (!alreadyReported) mappingErrors.push({ code: 'layout-not-applyable', reasonCode, severity: 'blocking', blocking: true, surface: 'layout', sectionId, viewport, message: `Blocking [layout]: ${layout.diagnostics?.[0]?.message || 'The section layout still needs an explicit valid correction.'}`, remediation: 'Correct the measured layout or provide valid layout evidence before Apply.' });
						}
					});
				});
				return {
					nodes: targetNodes,
					report: {
						canApply: errors.length === 0 && mappingErrors.length === 0 && targetNodes.length === blueprintSections.length,
						structuralErrors: [...errors, ...mappingErrors, ...assetWarnings, ...reviewNotes],
						reviewNotes,
						assetWarnings,
						pendingAssets,
						assetMappings: { ...(state.assetMappings || {}) },
						mappedBlocks: Object.values(state.mapping || {}).filter(Boolean).length,
						targetSections: targetNodes.length,
						canApplyComplete: errors.length === 0 && mappingErrors.length === 0 && pendingAssets.length === 0 && targetNodes.length === blueprintSections.length,
					},
				};
			}
			function automaticCompiledNativeSourceUrlForMapping(mappingNode) {
				return automaticCompiledNativeResolvedAssetUrl(automaticCompiledNativeRawSourceUrlForMapping(mappingNode));
			}
			function automaticCompiledNativeRawSourceUrlForMapping(mappingNode) {
				const ids = [mappingNode?.sourceId, ...(Array.isArray(mappingNode?.memberSourceIds) ? mappingNode.memberSourceIds : [])].filter(Boolean).map(String);
				for (const sourceId of ids) {
					const source = automaticCompiledNativeFindSourceNode(sourceId);
					const url = automaticCompiledNativeSourceAttribute(source, 'src');
					if (url) return url;
				}
				return '';
			}
			function automaticCompiledNativeCanvasPayload(nodes) {
				const metadata = ['sourceId', 'sourceTag', 'sourceTextContent', 'sourceRectByViewport', 'sourceAttributes', 'sourceMemberIds', 'sourceSectionId', 'sourceSelector', 'sourceBlockIds', 'sourceBlocks', 'normalizedBlocks', 'layoutByViewport', 'compileStatus', 'unsupported'];
				return jclone(nodes || []).map((node) => {
					if (!node || typeof node !== 'object') return node;
					metadata.forEach((key) => { delete node[key]; });
					if (Array.isArray(node.children)) node.children = automaticCompiledNativeCanvasPayload(node.children);
					if (Array.isArray(node.columns)) node.columns = node.columns.map((column) => {
						const cleanColumn = { ...(column || {}) };
						delete cleanColumn.sourceBlockIds;
						cleanColumn.children = automaticCompiledNativeCanvasPayload(column?.children || []);
						return cleanColumn;
					});
					return node;
				});
			}
			function buildAutomaticCompiledNativeTarget() {
				if (!automaticCompiledNativeMappingComplete.value) {
					showSaveToast('info', 'Pilih widget secara manual untuk setiap source block terlebih dahulu.');
					return;
				}
				const built = automaticCompiledNativeBuildTarget();
				automaticCompiledNativeState.value.targetNodes = norm(built.nodes);
				automaticCompiledNativeState.value.targetReport = built.report;
				automaticCompiledNativeState.value.stage = 'target';
			}
			function applyAutomaticCompiledNativeToCanvas() {
				const state = automaticCompiledNativeState.value;
				if (!state.targetReport?.canApply) {
					showSaveToast('info', 'Target belum boleh diterapkan. Selesaikan mapping atau koreksi yang ditampilkan.');
					return;
				}
				const pendingAssetCount = Array.isArray(state.targetReport.pendingAssets) ? state.targetReport.pendingAssets.length : 0;
				const target = automaticCompiledNativeCanvasPayload(state.targetNodes || []);
				if (state.applyMode === 'replace' && rootNodes.value.length && !window.confirm('Replace the current Canvas tree with this compiled layout?')) return;
				if (state.applyMode === 'replace') rootNodes.value = target;
				else rootNodes.value = rootNodes.value.concat(target);
				scheduleSnap();
				selectedId.value = target.at(-1)?.id || '';
				saveState.value = 'dirty';
				saveMsg.value = pendingAssetCount
					? `Compiled Native partial layout applied. ${pendingAssetCount} asset${pendingAssetCount === 1 ? '' : 's'} still need mapping. Click Save to persist.`
					: 'Compiled Native layout applied. Click Save to persist.';
				state.applied = true;
				state.visible = false;
				state.stage = 'review';
				showSaveToast('success', pendingAssetCount
					? `Compiled Native partial layout berhasil dimasukkan ke Canvas. ${pendingAssetCount} asset masih perlu dipetakan.`
					: 'Compiled Native layout berhasil dimasukkan ke Canvas. Klik Save untuk menyimpan.');
			}
			function overrideAutomaticLayout(sectionId, viewport, patch) {
				const blueprint = automaticCompiledNativeState.value.layoutBlueprint;
				const section = blueprint?.sections?.find((item) => String(item.id) === String(sectionId));
				if (!section) return;
				if (!section.layoutByViewport) section.layoutByViewport = {};
				const current = section.layoutByViewport[viewport] || { mode: 'unclassified', columns: 1, tracks: ['1fr'], evidence: {} };
				const next = { ...current, ...patch, evidence: { ...(current.evidence || {}), rule: 'user.override', rules: ['user.override'], originalRule: current.evidence?.rule || '' } };
				if (next.mode === 'stack') {
					next.columns = 1;
					next.tracks = ['1fr'];
				}
				if (Number(next.columns) < 1) next.columns = 1;
				if (!Array.isArray(next.tracks) || next.tracks.length !== Number(next.columns)) next.tracks = Array.from({ length: Number(next.columns) }, () => '1fr');
				section.layoutByViewport[viewport] = next;
				automaticCompiledNativeState.value.corrections.push({ sectionId: String(sectionId), viewport, patch: { ...patch } });
			}
			function automaticCompiledNativeOverrideMode(event) {
				overrideAutomaticLayout(automaticCompiledNativeState.value.selectedSectionId, automaticCompiledNativeState.value.selectedViewport, { mode: event.target.value });
			}
			function automaticCompiledNativeOverrideColumns(event) {
				const columns = Math.max(1, Math.min(12, Number.parseInt(event.target.value, 10) || 1));
				overrideAutomaticLayout(automaticCompiledNativeState.value.selectedSectionId, automaticCompiledNativeState.value.selectedViewport, { columns });
			}
			function automaticCompiledNativeOverrideTracks(event) {
				const tracks = String(event.target.value || '').trim().split(/\s+/).filter(Boolean);
				const current = automaticCompiledNativeSelectedLayout.value;
				if (!tracks.length || tracks.length !== Number(current?.columns || 1)) return;
				overrideAutomaticLayout(automaticCompiledNativeState.value.selectedSectionId, automaticCompiledNativeState.value.selectedViewport, { tracks });
			}
			function automaticCompiledNativeFormatStyle(style) {
				return JSON.stringify(style || {}, null, 2);
			}
			function handlePageSettingsKeydown(event) {
				if (event.key === 'Escape') closePageSettings();
			}
			function normalizeCustomCssBeforeApply(source) {
				const original = String(source || '');
				let value = original;
				const notices = [];
				if (/\b1important\b/i.test(value)) {
					value = value.replace(/\b1important\b/gi, '!important');
					notices.push('Typo CSS diperbaiki: gunakan "!important", bukan "1important".');
				}
				if (/\!\s+important\b/i.test(value)) {
					value = value.replace(/\!\s+important\b/gi, '!important');
					notices.push('Spasi pada "!important" dirapikan otomatis.');
				}
				return {
					value,
					changed: value !== original,
					notices,
				};
			}
			function applyCustomCssEditorChanges() {
				const normalized = normalizeCustomCssBeforeApply(customCss.value);
				if (normalized.changed) {
					customCss.value = normalized.value;
				}
				closeCustomCssEditor();
				if (normalized.notices.length) {
					showSaveToast('info', normalized.notices.join(' '));
				}
			}
			function clearCustomCss() {
				customCss.value = '';
				customCssActiveLine.value = 0;
				nextTick(() => {
					if (customCssEditorTextarea.value && typeof customCssEditorTextarea.value.focus === 'function') {
						customCssEditorTextarea.value.focus();
					}
				});
			}
			function handleCustomCssTab(event) {
				const textarea = event && event.target;
				if (!textarea || typeof textarea.selectionStart !== 'number') return;
				const start = textarea.selectionStart;
				const end = textarea.selectionEnd;
				const insert = '  ';
				customCss.value = String(customCss.value || '').slice(0, start) + insert + String(customCss.value || '').slice(end);
				nextTick(() => {
					textarea.selectionStart = textarea.selectionEnd = start + insert.length;
					syncCustomCssEditorScroll();
				});
			}
			function normalizeCustomJsEditorValue(source) {
				return String(source || '').replace(/\r\n?/g, '\n').trim();
			}
			function customJsLines() {
				return String(customJs.value || '').split('\n');
			}
			function customJsByteLength(source) {
				const value = String(source || '');
				if (typeof TextEncoder === 'function') return new TextEncoder().encode(value).length;
				if (typeof Blob === 'function') return new Blob([value]).size;
				return value.length;
			}
			const customJsCharCount = computed(() => String(customJs.value || '').length);
			const customJsByteCount = computed(() => customJsByteLength(customJs.value));
			const customJsLineCount = computed(() => customJsLines().length);
			const customJsLineNumbers = computed(() => Array.from({ length: customJsLineCount.value }, (_, index) => index + 1));
			const customJsModeLabel = computed(() => customJsModes[customJsMode.value] || customJsModes.disabled);
			const customJsDirty = computed(() => String(customJs.value || '') !== customJsSavedCode.value || customJsMode.value !== customJsSavedMode.value);
			const customJsSummary = computed(() => {
				if (!customJsCharCount.value) return customJsMode.value === 'disabled' ? 'Disabled' : 'No code · Disabled';
				return customJsModeLabel.value + ' · ' + customJsCharCount.value + ' chars';
			});
			const customJsDiagnosticsCount = computed(() => customJsDiagnostics.value.length);
			const customJsHasBlockingDiagnostic = computed(() => customJsDiagnostics.value.some(item => item.severity === 'blocked'));
			const customJsBlockedPatterns = [
				{ key: 'script-wrapper', pattern: /<\s*\/?\s*script\b/i, message: 'Gunakan kode JavaScript saja, tanpa wrapper script.' },
				{ key: 'external-script', pattern: /<\s*script\b[^>]*\bsrc\s*=|\bsrc\s*=\s*["']https?:/i, message: 'External script tag tidak diperbolehkan pada field ini.' },
				{ key: 'javascript-url', pattern: /\bjavascript\s*:/i, message: 'javascript URL tidak diperbolehkan.' },
				{ key: 'eval', pattern: /\beval\s*\(/i, message: 'Dynamic code evaluation diblokir oleh policy.' },
				{ key: 'new-function', pattern: /\bnew\s+Function\s*\(/i, message: 'Dynamic function constructor diblokir oleh policy.' },
			];
			const customJsWarningPatterns = [
				{ key: 'document.cookie', pattern: /\bdocument\s*\.\s*cookie\b/i, message: 'Kode membaca cookie browser.' },
				{ key: 'localStorage', pattern: /\blocalStorage\b/i, message: 'Kode mengakses localStorage.' },
				{ key: 'sessionStorage', pattern: /\bsessionStorage\b/i, message: 'Kode mengakses sessionStorage.' },
				{ key: 'fetch', pattern: /\bfetch\s*\(/i, message: 'Kode dapat mengirim browser request dengan fetch.' },
				{ key: 'XMLHttpRequest', pattern: /\bXMLHttpRequest\b/i, message: 'Kode dapat membuat XMLHttpRequest.' },
				{ key: 'WebSocket', pattern: /\bWebSocket\s*\(/i, message: 'Kode dapat membuka WebSocket.' },
				{ key: 'window.open', pattern: /\bwindow\s*\.\s*open\s*\(/i, message: 'Kode dapat mencoba membuka window baru.' },
				{ key: 'form submission', pattern: /\b(?:form|document)\s*\.\s*submit\s*\(|\bsubmit\b/i, message: 'Kode dapat mengirim form browser.' },
				{ key: 'timers', pattern: /\b(?:setTimeout|setInterval|requestAnimationFrame)\s*\(/i, message: 'Kode menggunakan timer atau animation frame.' },
				{ key: 'DOM mutation', pattern: /\b(?:appendChild|insertBefore|removeChild|innerHTML|outerHTML|classList)\b/i, message: 'Kode dapat mengubah DOM halaman.' },
				{ key: 'cross-origin URL', pattern: /https?:\/\//i, message: 'Kode memuat URL absolut yang mungkin lintas origin.' },
			];
			function analyzeCustomJavaScript(source = customJs.value) {
				const value = normalizeCustomJsEditorValue(source);
				const diagnostics = [];
				if (!value) {
					customJsDiagnostics.value = diagnostics;
					return diagnostics;
				}
				if (customJsByteLength(value) > 102400) {
					diagnostics.push({ severity: 'blocked', key: 'max-size', message: 'Kode melebihi batas 100 KB.' });
				}
				customJsBlockedPatterns.forEach(item => {
					if (item.pattern.test(value)) diagnostics.push({ severity: 'blocked', key: item.key, message: item.message });
				});
				customJsWarningPatterns.forEach(item => {
					if (item.pattern.test(value)) diagnostics.push({ severity: 'warning', key: item.key, message: item.message });
				});
				customJsDiagnostics.value = diagnostics.filter((item, index, all) => all.findIndex(candidate => candidate.key === item.key) === index);
				return customJsDiagnostics.value;
			}
			function syncCustomJsEditorScroll() {
				const textarea = customJsEditorTextarea.value;
				const gutter = customJsEditorGutter.value;
				if (textarea && gutter) gutter.scrollTop = textarea.scrollTop;
			}
			function customJsLineStartIndex(lineNumber) {
				const lines = customJsLines();
				const safeLine = Math.max(1, Math.min(Number(lineNumber) || 1, lines.length));
				let index = 0;
				for (let i = 0; i < safeLine - 1; i++) index += lines[i].length + 1;
				return index;
			}
			function customJsLineEndIndex(lineNumber) {
				const lines = customJsLines();
				const safeLine = Math.max(1, Math.min(Number(lineNumber) || 1, lines.length));
				return customJsLineStartIndex(safeLine) + lines[safeLine - 1].length;
			}
			function customJsLineFromIndex(index) {
				return String(customJs.value || '').slice(0, Math.max(0, index)).split('\n').length;
			}
			function selectCustomJsRange(start, end, lineNumber) {
				const textarea = customJsEditorTextarea.value;
				customJsActiveLine.value = Number(lineNumber) || 0;
				if (!textarea) return;
				nextTick(() => {
					const lineHeight = parseFloat(window.getComputedStyle(textarea).lineHeight) || 21;
					textarea.focus();
					textarea.scrollTop = Math.max(0, (customJsActiveLine.value - 1) * lineHeight - (textarea.clientHeight / 2) + (lineHeight * 2));
					textarea.setSelectionRange(start, Math.max(start, end));
					syncCustomJsEditorScroll();
				});
			}
			function goToCustomJsLine() {
				const requested = Number.parseInt(String(customJsGotoLine.value || '').trim(), 10);
				if (!Number.isFinite(requested) || requested < 1 || requested > customJsLineCount.value) {
					customJsActiveLine.value = 0;
					showSaveToast('info', 'Line code tidak ditemukan. Total line: ' + customJsLineCount.value + '.');
					return;
				}
				selectCustomJsRange(customJsLineStartIndex(requested), customJsLineEndIndex(requested), requested);
			}
			function searchCustomJsCode() {
				const query = String(customJsSearchQuery.value || '').trim();
				if (!query) return;
				const index = String(customJs.value || '').toLowerCase().indexOf(query.toLowerCase());
				if (index < 0) {
					showSaveToast('info', 'Kode tidak ditemukan di Custom JavaScript.');
					return;
				}
				selectCustomJsRange(index, index + query.length, customJsLineFromIndex(index));
			}
			function handleCustomJsTab(event) {
				const textarea = event && event.target;
				if (!textarea || typeof textarea.selectionStart !== 'number') return;
				const start = textarea.selectionStart;
				const end = textarea.selectionEnd;
				const insert = '  ';
				customJs.value = String(customJs.value || '').slice(0, start) + insert + String(customJs.value || '').slice(end);
				nextTick(() => { textarea.selectionStart = textarea.selectionEnd = start + insert.length; });
			}
			function onCustomJsModeChange() {
				if (customJsMode.value === 'published') customJsPublishAcknowledged.value = false;
				analyzeCustomJavaScript();
			}
			function openCustomJsEditor() {
				closePageSettings();
				showJsEditor.value = true;
				customJsPublishAcknowledged.value = false;
				analyzeCustomJavaScript();
				nextTick(() => {
					if (customJsEditorTextarea.value && typeof customJsEditorTextarea.value.focus === 'function') customJsEditorTextarea.value.focus();
					syncCustomJsEditorScroll();
				});
			}
			function closeCustomJsEditor() {
				showJsEditor.value = false;
				jsEditorFullscreen.value = false;
			}
			function clearCustomJs() {
				customJs.value = '';
				customJsMode.value = 'disabled';
				customJsPublishAcknowledged.value = false;
				analyzeCustomJavaScript();
			}
			function trapCustomJsModalFocus(event) {
				if (event.key !== 'Tab' || event.target === customJsEditorTextarea.value) return;
				const panel = event.currentTarget?.querySelector?.('.pb-js-editor-panel');
				const focusable = panel ? Array.from(panel.querySelectorAll('button, input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(element => !element.disabled) : [];
				if (!focusable.length) return;
				const currentIndex = focusable.indexOf(document.activeElement);
				const nextIndex = event.shiftKey
					? (currentIndex <= 0 ? focusable.length - 1 : currentIndex - 1)
					: (currentIndex === focusable.length - 1 ? 0 : currentIndex + 1);
				event.preventDefault();
				focusable[nextIndex]?.focus();
			}
			function applyCustomJsEditorChanges() {
				customJs.value = normalizeCustomJsEditorValue(customJs.value);
				const diagnostics = analyzeCustomJavaScript();
				if (diagnostics.some(item => item.severity === 'blocked')) {
					showSaveToast('failed', 'Custom JavaScript belum dapat diterapkan. Periksa diagnostic yang diblokir.');
					return;
				}
				if (customJsMode.value === 'published' && !customJsPublishAcknowledged.value) {
					showSaveToast('info', 'Centang konfirmasi Published frontend sebelum menerapkan kode.');
					return;
				}
				if (!customJs.value) customJsMode.value = 'disabled';
				closeCustomJsEditor();
				if (diagnostics.some(item => item.severity === 'warning')) showSaveToast('info', 'Custom JavaScript diterapkan dengan warning. Periksa kembali sebelum Save.');
			}
			function initColorisPlugin() {
				if (typeof window.Coloris !== 'function') return;
				window.Coloris({
					el: '.pb-coloris-input',
					theme: 'pill',
					formatToggle: true,
					closeButton: true,
					clearButton: true,
				});
			}
			function scheduleColorisInit() {
				nextTick(() => {
					initColorisPlugin();
				});
			}
			watch(customCssSearchQuery, () => scheduleCustomCssSearch(true));
			watch(customCss, () => {
				nextTick(syncCustomCssEditorScroll);
				if (String(customCssSearchQuery.value || '').trim()) scheduleCustomCssSearch(false);
			});
			watch(customJs, () => {
				analyzeCustomJavaScript();
				nextTick(syncCustomJsEditorScroll);
				if (customJsDirty.value) saveState.value = 'dirty';
			});
			watch(customJsMode, () => {
				analyzeCustomJavaScript();
				if (customJsDirty.value) saveState.value = 'dirty';
			});
			onMounted(() => {
				lockWindowScrollPosition();
				window.addEventListener('scroll', lockWindowScrollPosition, { passive: true });
				window.addEventListener('focusin', keepFocusedEditorControlInPanel);
				document.addEventListener('keydown', handlePageSettingsKeydown);
				bindHistoryInteractionListeners();
				scheduleColorisInit();
			});
			onBeforeUnmount(() => {
				if (toastTimer) clearTimeout(toastTimer);
				if (customCssSearchTimer) clearTimeout(customCssSearchTimer);
				if (windowScrollLockFrame) cancelAnimationFrame(windowScrollLockFrame);
				if (typeof activeContainerResizeCleanup === 'function') activeContainerResizeCleanup();
				window.removeEventListener('scroll', lockWindowScrollPosition);
				window.removeEventListener('focusin', keepFocusedEditorControlInPanel);
				document.removeEventListener('keydown', handlePageSettingsKeydown);
				unbindHistoryInteractionListeners();
			});
			const selectedId  = ref('');
			const hoveredId   = ref('');
			const settingsTab = ref('layout'); // 'layout' | 'style' | 'advanced'
			const imageBoxImageState = ref('normal');
			const iconBoxIconState = ref('normal');
			const responsiveDevice = ref('desktop');
			const canvasZoom = ref(100);
			const showCanvasGrid = ref(true);
			const leftCollapsed = ref(readLeftSidebarCollapsedPreference());
			watch(leftCollapsed, (collapsed) => writeLeftSidebarCollapsedPreference(collapsed));
			const previewMode = ref(false);
			watch(previewMode, (enabled) => {
				if (enabled) closePageSettings();
			});
			const desktopPreviewWidth = ref('1180');
			const widthPreviewMenuOpen = ref(false);
			const suppressHistory = ref(false);
			const containerResizeOverlay = ref({ visible: false, text: '', x: 0, y: 0 });
			const pendingInsertTarget = ref(null);
			const selectedGridColumnStyleTarget = ref(null);
			const tabsPreviewIds = Vue.reactive(new WeakMap());
			const accordionRuntimeState = ref({});
			const accordionStyleState = ref('normal');
			const accordionTitleStyleState = ref('normal');
			const accordionIconStyleState = ref('normal');
			const accordionBoxLinks = ref({});
			let activeContainerResizeCleanup = null;
			const rootNodes   = ref([]);
			function emptyContextMenuState() {
				return {
					visible: false,
					x: 0,
					y: 0,
					scope: '',
					target: null,
					items: [],
				};
			}
			const contextMenu = ref(emptyContextMenuState());
			const contextClipboard = ref(null);
			const contextStyleClipboard = ref(null);
			const formFieldClipboard = ref(null);
			const formFieldEditRequest = ref({ nodeId: '', fieldId: '', itemId: '', requestId: 0 });
			let formFieldEditRequestId = 0;
			let inspectedElement = null;
			let inspectHighlightTimer = null;
			onBeforeUnmount(() => {
				if (inspectHighlightTimer) clearTimeout(inspectHighlightTimer);
				inspectedElement?.classList?.remove('pb-inspect-target');
			});
			const responsiveDevices = [
				{ value: 'desktop', label: 'Desktop', menuLabel: 'Desktop', icon: 'fas fa-desktop' },
				{ value: 'tablet', label: 'Tablet', menuLabel: 'Tablet Portrait', icon: 'fas fa-tablet-alt' },
				{ value: 'mobile', label: 'Mobile', menuLabel: 'Mobile Portrait', icon: 'fas fa-mobile-alt' },
			];
			const fontFamilies = Array.isArray(window.PB_ELEMENTOR_V24_FONT_FAMILIES)
				? window.PB_ELEMENTOR_V24_FONT_FAMILIES
				: [];
			const desktopPreviewWidths = [
				{ value: '1140', label: '1140px' },
				{ value: '1180', label: '1180px' },
				{ value: '1320', label: '1320px' },
				{ value: '1440', label: '1440px' },
				{ value: '1600', label: '1600px' },
				{ value: '1920', label: '1920px' },
				{ value: '2560', label: '2560px' },
				{ value: '3840', label: '3840px (4K)' },
			];
			const controlResponsiveMenu = ref('');
			function normalizeResponsiveDevice(device = 'desktop') {
				return (device === 'tablet' || device === 'mobile') ? device : 'desktop';
			}
			function normalizeDesktopPreviewWidth(value = '1180') {
				const normalized = String(value);
				return desktopPreviewWidths.some((option) => option.value === normalized) ? normalized : '1180';
			}
			function responsiveMeta(device = responsiveDevice.value) {
				return responsiveDevices.find((entry) => entry.value === device) || responsiveDevices[0];
			}
			function responsiveDeviceIcon(device = responsiveDevice.value) {
				return responsiveMeta(device).icon;
			}
			function responsiveDeviceLabel(device = responsiveDevice.value) {
				const meta = responsiveMeta(device);
				return meta.menuLabel || meta.label || '';
			}
			function responsiveCanvasLabel(device = responsiveDevice.value) {
				return responsiveMeta(device).label || 'Desktop';
			}
			function previewCanvasWidthLabel() {
				if (responsiveDevice.value === 'tablet') return '768px';
				if (responsiveDevice.value === 'mobile') return '390px';
				return normalizeDesktopPreviewWidth(desktopPreviewWidth.value) + 'px';
			}
			function previewCanvasStyle() {
				const style = {
					transform: 'scale(' + canvasZoom.value / 100 + ')',
				};
				if (responsiveDevice.value === 'desktop') {
					style.width = normalizeDesktopPreviewWidth(desktopPreviewWidth.value) + 'px';
				}
				return style;
			}
			function changeCanvasZoom(delta) {
				canvasZoom.value = clamp(canvasZoom.value + Number(delta || 0), 50, 110);
			}
			function toggleWidthPreviewMenu() {
				if (responsiveDevice.value !== 'desktop') return;
				widthPreviewMenuOpen.value = !widthPreviewMenuOpen.value;
			}
			function closeWidthPreviewMenu() {
				widthPreviewMenuOpen.value = false;
			}
			function selectDesktopPreviewWidth(value) {
				desktopPreviewWidth.value = normalizeDesktopPreviewWidth(value);
				widthPreviewMenuOpen.value = false;
			}
			function deviceOptionLabel(device) {
				if (!device || typeof device !== 'object') return '';
				return device.menuLabel || device.label || '';
			}
			function openControlResponsiveMenu(key) {
				const safeKey = String(key || '');
				controlResponsiveMenu.value = controlResponsiveMenu.value === safeKey ? '' : safeKey;
			}
			function closeControlResponsiveMenu() {
				controlResponsiveMenu.value = '';
			}
			function isControlResponsiveMenuOpen(key) {
				return controlResponsiveMenu.value === String(key || '');
			}
			function setResponsiveDevice(device) {
				const safeDevice = normalizeResponsiveDevice(device);
				if (safeDevice !== 'desktop') closeWidthPreviewMenu();
				if (responsiveDevice.value !== safeDevice) {
					responsiveDevice.value = safeDevice;
				}
				canvasZoom.value = safeDevice === 'desktop' ? 100 : (safeDevice === 'tablet' ? 82 : 90);
			}
			function applyResponsiveDevice(key, device) {
				setResponsiveDevice(device);
				closeControlResponsiveMenu();
			}

			// ── History ───────────────────────────────────────────────────────
			const hist    = ref([]);
			const histIdx = ref(-1);
			const traveling = ref(false);
			let snapTimer = null;

			function snap() {
				if (traveling.value || suppressHistory.value) return;
				const s = JSON.stringify(rootNodes.value);
				if (histIdx.value >= 0 && hist.value[histIdx.value] === s) return;
				hist.value = hist.value.slice(0, histIdx.value + 1);
				hist.value.push(s);
				histIdx.value = hist.value.length - 1;
			}
			function cancelScheduledSnap() {
				if (snapTimer !== null) {
					clearTimeout(snapTimer);
					snapTimer = null;
				}
			}
			function scheduleSnap() {
				cancelScheduledSnap();
				if (traveling.value || suppressHistory.value) return;
				snapTimer = setTimeout(() => {
					snapTimer = null;
					snap();
				}, 120);
			}
			const historyInteractionEventTypes = Object.freeze([
				'input', 'change', 'click', 'keydown', 'pointerup', 'drop', 'dragend', 'compositionend',
			]);
			function scheduleHistorySnapshotFromEvent(event) {
				if (traveling.value || suppressHistory.value) return;
				const appRoot = document.getElementById('pbElementorV24App');
				const target = event && event.target;
				if (!appRoot || !target || typeof appRoot.contains !== 'function' || !appRoot.contains(target)) return;
				scheduleSnap();
			}
			function bindHistoryInteractionListeners() {
				historyInteractionEventTypes.forEach((type) => {
					document.addEventListener(type, scheduleHistorySnapshotFromEvent, true);
				});
			}
			function unbindHistoryInteractionListeners() {
				historyInteractionEventTypes.forEach((type) => {
					document.removeEventListener(type, scheduleHistorySnapshotFromEvent, true);
				});
			}
			onBeforeUnmount(cancelScheduledSnap);
			function undo() {
				if (histIdx.value <= 0) return;
				cancelScheduledSnap();
				traveling.value = true; histIdx.value--;
				rootNodes.value = norm(JSON.parse(hist.value[histIdx.value]));
				selectedId.value = '';
				nextTick(() => traveling.value = false);
			}
			function redo() {
				if (histIdx.value >= hist.value.length - 1) return;
				cancelScheduledSnap();
				traveling.value = true; histIdx.value++;
				rootNodes.value = norm(JSON.parse(hist.value[histIdx.value]));
				selectedId.value = '';
				nextTick(() => traveling.value = false);
			}
			const canUndo = computed(() => histIdx.value > 0);
			const canRedo = computed(() => histIdx.value < hist.value.length - 1);

			// ── Tree ─────────────────────────────────────────────────────────
			const parsedLayout = parse(pd?.vars);
			const initialLegacySnapshot = normalizeLegacyContainerSnapshot(parsedLayout, () => makeNode(defaultContainerType()));

			function norm(nodes, legacyMigrationState = createLegacyContainerMigrationState(nodes)) {
				return (nodes || []).map(n => {
					const c = jclone(n);
					c.id = claimCanonicalNodeId(legacyMigrationState, c.id, 'node');
					const baseLabel = baseNodeLabel(c.type, '');
					const legacyLabel = String(c.label || '').trim();
					let suffix = String(c.labelSuffix || '').trim();
					if (!suffix && baseLabel && legacyLabel && legacyLabel !== baseLabel) {
						const prefix = baseLabel + ' ';
						if (legacyLabel.toLowerCase().startsWith(prefix.toLowerCase())) {
							suffix = legacyLabel.slice(prefix.length).trim();
						} else {
							suffix = legacyLabel;
						}
					}
					if (baseLabel) c.label = baseLabel;
					if (suffix) c.labelSuffix = suffix;
					else c.labelSuffix = '';
					const registeredDefinition = widgetRegistry?.get(c.type);
					if (registeredDefinition) registeredDefinition.normalize(c);
					if (isGrid(c.type)) {
						if (c.settings.customCss && !c.settings.cssClass) c.settings.cssClass = c.settings.customCss;
						c.settings.animateWithAI = false;
						if (c.settings.gap && !c.settings.columnGap) c.settings.columnGap = c.settings.gap;
						if (c.settings.gap && !c.settings.rowGap) c.settings.rowGap = c.settings.gap;
						if (c.settings.bgGradientStartPos != null || c.settings.bgGradientEndPos != null) {
							const startPos = Number(c.settings.bgGradientStartPos == null ? 0 : c.settings.bgGradientStartPos);
							const endPos = Number(c.settings.bgGradientEndPos == null ? 100 : c.settings.bgGradientEndPos);
							if (c.settings.bgGradientPosition == null || c.settings.bgGradientPosition === '') {
								c.settings.bgGradientPosition = clamp(Math.round((startPos + endPos) / 2), 0, 100);
							}
						}
						if (c.settings.borderRadius && !c.settings.borderRadiusTL && !c.settings.borderRadiusTR && !c.settings.borderRadiusBR && !c.settings.borderRadiusBL) {
							c.settings.borderRadiusTL = c.settings.borderRadius;
							c.settings.borderRadiusTR = c.settings.borderRadius;
							c.settings.borderRadiusBR = c.settings.borderRadius;
							c.settings.borderRadiusBL = c.settings.borderRadius;
						}
						c.settings.attributes = normalizeAttributes(c.settings.attributes);
						const targetCols = clamp(Number(c.settings.columns || (Array.isArray(c.columns) ? c.columns.length : 3) || 3), 1, 12);
						c.settings.columns = targetCols;
						claimCanonicalGridColumnIds(c, legacyMigrationState);
						reconcileGridColumns(c, targetCols, c.settings.gridRows || 'auto', () => uid('c'));
						if (moveLooseGridChildrenIntoColumns(c)) legacyMigrationState.migrated = true;
					}
					if (isCont(c.type)) {
						if (hasModuleCapability(c.type, 'fluid-content')) c.settings.contentWidth = 'fluid';
						const legacyContRows = String(c.settings.gridRows == null ? '' : c.settings.gridRows).trim().match(/^(\d+(?:\.\d+)?)fr$/i);
						if (legacyContRows) c.settings.gridRows = String(clamp(Number(legacyContRows[1]) || 1, 1, 12));
						if ((c.settings.displayType || 'flex') === 'flex' && c.settings.alignItems === 'stretch') c.settings.alignItems = 'flex-start';
						if ((c.settings.displayType || 'flex') === 'grid' && c.settings.gridAlignItems === 'stretch') c.settings.gridAlignItems = 'start';
						if (c.settings.customCss && !c.settings.cssClass) c.settings.cssClass = c.settings.customCss;
						c.settings.animateWithAI = false;
						if (c.settings.gap && !c.settings.flexRowGap) c.settings.flexRowGap = c.settings.rowGap || c.settings.gap;
						if (c.settings.gap && !c.settings.flexColumnGap) c.settings.flexColumnGap = c.settings.columnGap || c.settings.gap;
						if (c.settings.columnGap && !c.settings.gridColumnGap) c.settings.gridColumnGap = c.settings.columnGap;
						if (c.settings.rowGap && !c.settings.gridRowGap) c.settings.gridRowGap = c.settings.rowGap;
						if (c.settings.bgGradientStartPos != null || c.settings.bgGradientEndPos != null) {
							const startPos = Number(c.settings.bgGradientStartPos == null ? 0 : c.settings.bgGradientStartPos);
							const endPos = Number(c.settings.bgGradientEndPos == null ? 100 : c.settings.bgGradientEndPos);
							if (c.settings.bgGradientPosition == null || c.settings.bgGradientPosition === '') {
								c.settings.bgGradientPosition = clamp(Math.round((startPos + endPos) / 2), 0, 100);
							}
						}
						if (c.settings.borderRadius && !c.settings.borderRadiusTL && !c.settings.borderRadiusTR && !c.settings.borderRadiusBR && !c.settings.borderRadiusBL) {
							c.settings.borderRadiusTL = c.settings.borderRadius;
							c.settings.borderRadiusTR = c.settings.borderRadius;
							c.settings.borderRadiusBR = c.settings.borderRadius;
							c.settings.borderRadiusBL = c.settings.borderRadius;
						}
						if (!Array.isArray(c.children)) c.children = [];
						if ((c.settings.displayType || 'flex') === 'grid') {
							claimCanonicalGridColumnIds(c, legacyMigrationState);
							reconcileGridColumns(c, c.settings.gridColumns || 3, c.settings.gridRows || 1, () => uid('c'));
							if (moveLooseGridChildrenIntoColumns(c)) legacyMigrationState.migrated = true;
						}
						c.settings.attributes = normalizeAttributes(c.settings.attributes);
					}
				if (isTabs(c.type)) {
							c.settings = { ...tabsWidgetDefaults(), ...(c.settings || {}) };
							normalizeWidgetAdvancedSettings(c.settings);
							const tabsAdvancedBackgroundTypes = ['none', 'classic', 'gradient'];
							['advancedBackgroundType', 'advancedBackgroundTypeHover'].forEach((key) => {
								if (!tabsAdvancedBackgroundTypes.includes(c.settings[key])) c.settings[key] = 'none';
							});
							c.settings.direction = normalizeTabsDirection(c.settings.direction);
						['directionTablet', 'directionMobile'].forEach((key) => { c.settings[key] = c.settings[key] === '' ? '' : normalizeTabsDirection(c.settings[key]); });
						c.settings.justify = normalizeTabsJustify(c.settings.justify);
						['justifyTablet', 'justifyMobile'].forEach((key) => { c.settings[key] = c.settings[key] === '' ? '' : normalizeTabsJustify(c.settings[key]); });
						c.settings.alignTitle = normalizeTabsAlignTitle(c.settings.alignTitle);
						['alignTitleTablet', 'alignTitleMobile'].forEach((key) => { c.settings[key] = c.settings[key] === '' ? '' : normalizeTabsAlignTitle(c.settings[key]); });
						c.settings.tabWidth = normalizeTabsWidthValue(c.settings.tabWidth);
						c.settings.tabWidthUnit = normalizeTabsWidthUnit(c.settings.tabWidthUnit);
						c.settings.horizontalScroll = !!c.settings.horizontalScroll;
						['horizontalScrollTablet', 'horizontalScrollMobile'].forEach((key) => { c.settings[key] = c.settings[key] === '' ? '' : !!c.settings[key]; });
						c.settings.breakpoint = normalizeTabsBreakpoint(c.settings.breakpoint);
						c.settings.cssClass = String(c.settings.cssClass || '').trim();
						const rawItems = Array.isArray(c.tabItems) && c.tabItems.length
							? c.tabItems
							: tabsWidgetDefaultItems();
						c.tabItems = rawItems.map((item, index) => ({
							id: item && item.id ? item.id : uid('tab'),
							title: String(item && item.title ? item.title : ('Tab #' + (index + 1))).trim() || ('Tab #' + (index + 1)),
							iconSource: ['none', 'library', 'svg'].includes(String(item && item.iconSource || '')) ? String(item.iconSource) : (String(item && item.iconClass || '').trim() ? 'library' : 'none'),
							iconClass: normalizeTabsItemClass(item && item.iconClass),
							iconSvg: normalizeTabsItemClass(item && item.iconSvg),
							activeIconClass: normalizeTabsItemClass(item && item.activeIconClass),
							cssId: normalizeTabsCssId(item && item.cssId),
							dynamicBindings: {
								title: normalizeTabsItemClass(item && item.dynamicBindings && item.dynamicBindings.title),
								cssId: normalizeTabsItemClass(item && item.dynamicBindings && item.dynamicBindings.cssId),
							},
							children: norm((item && item.children) || [], legacyMigrationState),
						}));
						if (!c.tabItems.length) {
							c.tabItems = [tabsItemDefaults(0)];
						}
						const activeTabId = String(c.settings.activeTabId || '').trim();
						c.settings.activeTabId = c.tabItems.some((item) => String(item.id || '') === activeTabId)
							? activeTabId
							: c.tabItems[0].id;
					}
			if (isAccordion(c.type)) {
						c.settings = { ...accordionWidgetDefaults(), ...(c.settings || {}) };
						normalizeWidgetAdvancedSettings(c.settings);
						c.settings.faqSchema = !!c.settings.faqSchema;
						c.settings.defaultState = c.settings.defaultState === 'all-collapsed' ? 'all-collapsed' : 'first-expanded';
						c.settings.maxExpanded = c.settings.maxExpanded === 'multiple' ? 'multiple' : 'one';
						c.settings.animationDuration = clamp(Number(c.settings.animationDuration) || 400, 0, 5000);
						c.settings.titleTag = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'span', 'p'].includes(String(c.settings.titleTag || '').toLowerCase()) ? String(c.settings.titleTag).toLowerCase() : 'div';
						const defaultAccordionHeaderSize = '16px';
						const hasLegacyAccordionHeaderSize = ['headerFontSize', 'headerFontSizeTablet', 'headerFontSizeMobile'].some((key) => c.settings[key] !== '' && c.settings[key] !== defaultAccordionHeaderSize);
						c.settings.headerFontSizeMode = ['auto', 'custom'].includes(c.settings.headerFontSizeMode) ? c.settings.headerFontSizeMode : (hasLegacyAccordionHeaderSize ? 'custom' : 'auto');
						c.settings.cssClass = String(c.settings.cssClass || '').trim();
						const rawItems = Array.isArray(c.accordionItems) && c.accordionItems.length
							? c.accordionItems
							: accordionWidgetDefaultItems();
						c.accordionItems = rawItems.map((rawItem, index) => {
							const item = {
								id: rawItem && rawItem.id ? rawItem.id : uid('accordion_item'),
								title: String(rawItem && rawItem.title ? rawItem.title : ('Item #' + (index + 1))).trim() || ('Item #' + (index + 1)),
								cssId: normalizeTabsCssId(rawItem && rawItem.cssId),
								children: (rawItem && rawItem.children) || [],
							};
							item.children = norm(item.children || [], legacyMigrationState);
							return item;
						});
						if (!c.accordionItems.length) c.accordionItems = [accordionItemDefaults(0)];
					}
					if (c.settings && typeof c.settings === 'object') {
						seedResponsiveSettings(c.settings);
					}
					if (isCont(c.type) && (c.settings?.displayType || 'flex') !== 'grid') migrateLegacyContainerColumns(c, legacyMigrationState, () => makeNode(defaultContainerType()));
					if (Array.isArray(c.children)) c.children = norm(c.children, legacyMigrationState);
					if (Array.isArray(c.columns)) {
						c.columns = c.columns.map((column) => ({
							...(column && typeof column === 'object' ? column : {}),
							children: norm(column && column.children, legacyMigrationState),
						}));
					}
					return c;
				});
			}
			function parse(raw) {
				if (!raw) return [];
				if (Array.isArray(raw)) return raw;
				try { const p = JSON.parse(raw); return Array.isArray(p) ? p : []; } catch { return []; }
			}

			rootNodes.value = norm(initialLegacySnapshot.nodes);
			const legacyMigrationPending = ref(initialLegacySnapshot.migrationState.migrated);
			if (legacyMigrationPending.value) {
				saveState.value = 'dirty';
				saveMsg.value = 'Legacy layout ready to save';
			}
			snap();
			watch(rootNodes, scheduleSnap, { flush: 'post' });

			// ── Find ─────────────────────────────────────────────────────────
			function findById(nodes, id) {
				for (const n of nodes) {
					if (n.id === id) return n;
					if (n.children) { const r = findById(n.children, id); if (r) return r; }
					if (n.columns) for (const column of n.columns) { const r = findById(column.children||[], id); if (r) return r; }
					if (n.tabItems) for (const item of n.tabItems) { const r = findById(item.children||[], id); if (r) return r; }
					if (n.accordionItems) for (const item of n.accordionItems) { const r = findById(item.children||[], id); if (r) return r; }
				}
				return null;
			}
			function isGridLayoutNode(node) {
				return !!node && (isGrid(node.type) || (isCont(node.type) && (node.settings?.displayType || 'flex') === 'grid'));
			}
			function contextMenuScopeFor(node, target = null) {
				if (target && target.kind === 'formField') return 'formField';
				if (target && target.kind === 'gridColumn') return 'gridColumn';
				if (isGridLayoutNode(node)) return 'grid';
				if (isCont(node && node.type)) return 'container';
				return 'widget';
			}
			function contextMenuNodeFromTarget(target) {
				return contextTargetNode(target);
			}
			function contextMenuMetaFor(target) {
				const node = contextMenuNodeFromTarget(target);
				if (!node || !node.id) return null;
				const scope = contextMenuScopeFor(node, target);
				return {
					nodeId: String(node.id),
					nodeType: String(node.type || ''),
					scope,
					columnId: target && target.kind === 'gridColumn' ? String(target.column?.id || '') : '',
					columnIndex: target && target.kind === 'gridColumn' ? Number(target.columnIndex) : -1,
					fieldId: target && target.kind === 'formField' ? String(target.fieldId || '') : '',
					itemId: target && target.kind === 'formField' ? String(target.itemId || '') : '',
				};
			}
			function contextMenuEditLabel(scope, node, meta = {}) {
				if (scope === 'formField') {
					const record = findFormFieldRecord(node, meta);
					return 'Edit ' + String(record?.item?.field?.label || record?.item?.field?.id || 'Field');
				}
				if (scope === 'widget') return 'Edit ' + displayNodeLabel(node);
				if (scope === 'grid' || scope === 'gridColumn') return 'Edit Grid';
				return 'Edit Container';
			}
			function contextMenuItemsFor(scope, node, meta = {}) {
				const definitions = contextMenuDefinitions[scope] || contextMenuDefinitions.widget;
				return definitions.map((item) => item.separator
					? { ...item }
					: { ...item, label: item.id === 'edit' ? contextMenuEditLabel(scope, node, meta) : item.label });
			}
			function contextMenuPosition(event, itemCount = 12) {
				const gutter = 12;
				const menuWidth = 344;
				const estimatedHeight = Math.min(560, Math.max(180, itemCount * 42));
				const viewportWidth = Math.max(Number(window.innerWidth) || 0, menuWidth + gutter * 2);
				const viewportHeight = Math.max(Number(window.innerHeight) || 0, estimatedHeight + gutter * 2);
				const clientX = Number(event?.clientX) || gutter;
				const clientY = Number(event?.clientY) || gutter;
				return {
					x: clamp(clientX, gutter, Math.max(gutter, viewportWidth - menuWidth - gutter)),
					y: clamp(clientY, gutter, Math.max(gutter, viewportHeight - estimatedHeight - gutter)),
				};
			}
			function closeContextMenu() {
				contextMenu.value = emptyContextMenuState();
			}
			function closeContextMenuFromOutside(event) {
				if (!isContextMenuClickInsideMenu(event)) closeContextMenu();
			}
			function openContextMenu(event, target) {
				const resolvedTarget = resolveContextMenuTarget(event, target);
				const meta = contextMenuMetaFor(resolvedTarget);
				if (!event || !meta) return;
				const node = findById(rootNodes.value, meta.nodeId) || contextMenuNodeFromTarget(resolvedTarget);
				if (!node || !node.id) return;
				event.preventDefault();
				event.stopPropagation();
				selectNode(node);
				const items = contextMenuItemsFor(meta.scope, node, meta);
				const position = contextMenuPosition(event, items.length);
				contextMenu.value = {
					visible: true,
					x: position.x,
					y: position.y,
					scope: meta.scope,
					target: meta,
					items,
				};
			}
			function onCanvasContextMenu(event) {
				const columnElement = event?.target?.closest?.('.pb-grid-col');
				if (!columnElement) return;
				const nodeElement = columnElement.closest?.('[data-node-id]');
				const nodeId = columnElement.dataset?.parentNodeId || nodeElement?.dataset?.nodeId || '';
				const node = findById(rootNodes.value, nodeId);
				const columnIndex = Number(columnElement.dataset?.colIndex);
				const column = node && Array.isArray(node.columns) ? node.columns[columnIndex] : null;
				if (node && column) openContextMenu(event, { kind: 'gridColumn', node, column, columnIndex });
			}
			function contextMenuTargetNode(meta = contextMenu.value.target) {
				return meta && meta.nodeId ? findById(rootNodes.value, meta.nodeId) : null;
			}
			function findNodeLocation(nodes, id, parentNode = null, zone = 'root', column = null) {
				if (!Array.isArray(nodes)) return null;
				for (let index = 0; index < nodes.length; index++) {
					const node = nodes[index];
					if (!node) continue;
					if (String(node.id) === String(id)) return { list: nodes, index, node, parentNode, zone, column };
					const nested = findNodeLocation(node.children, id, node, 'children');
					if (nested) return nested;
					for (const ownerColumn of Array.isArray(node.columns) ? node.columns : []) {
						const nestedColumn = findNodeLocation(ownerColumn?.children, id, node, 'column', ownerColumn);
						if (nestedColumn) return nestedColumn;
					}
					for (const item of Array.isArray(node.tabItems) ? node.tabItems : []) {
						const nestedTab = findNodeLocation(item?.children, id, node, 'tab', item);
						if (nestedTab) return nestedTab;
					}
					for (const item of Array.isArray(node.accordionItems) ? node.accordionItems : []) {
						const nestedAccordion = findNodeLocation(item?.children, id, node, 'accordion', item);
						if (nestedAccordion) return nestedAccordion;
					}
				}
				return null;
			}
			function contextPasteDestination(meta, node) {
				if (!node) return null;
				if (meta?.scope === 'gridColumn') {
					if (!Array.isArray(node.columns)) ensureNodeGridColumns(node);
					const columnIndex = Number.isFinite(meta.columnIndex) && meta.columnIndex >= 0
						? meta.columnIndex
						: (node.columns || []).findIndex((column) => String(column?.id || '') === String(meta.columnId || ''));
					const column = node.columns?.[columnIndex];
					if (!column) return null;
					if (isGridColumnLockedSequentially(node, columnIndex)) return { blocked: true };
					if (!Array.isArray(column.children)) column.children = [];
					return { list: column.children, index: column.children.length };
				}
				if (isGridLayoutNode(node)) {
					ensureNodeGridColumns(node);
					const column = node.columns?.[0];
					if (!column) return null;
					if (!Array.isArray(column.children)) column.children = [];
					return { list: column.children, index: column.children.length };
				}
				if (isCont(node.type)) {
					if (!Array.isArray(node.children)) node.children = [];
					return { list: node.children, index: node.children.length };
				}
				const location = findNodeLocation(rootNodes.value, node.id);
			return location ? { list: location.list, index: location.index + 1 } : null;
			}
			function contextStyleFamily(type) {
				if (isCont(type)) return 'container';
				if (isGrid(type)) return 'grid';
				return String(type || 'widget');
			}
			function contextClipboardNodeSupported(node, depth = 0) {
				if (depth > 100 || !contextClipboardNodeShape(node)) return false;
				if (!isCont(node.type) && !isGrid(node.type) && !hasRegisteredWidget(node.type)) return false;
				const arrayProperty = (key) => !Object.prototype.hasOwnProperty.call(node, key) || Array.isArray(node[key]);
				if (!arrayProperty('children') || !arrayProperty('columns') || !arrayProperty('tabItems') || !arrayProperty('accordionItems')) return false;
				if (Array.isArray(node.children) && node.children.some((child) => !contextClipboardNodeSupported(child, depth + 1))) return false;
				if (Array.isArray(node.columns) && node.columns.some((column) => (
					!column
					|| typeof column !== 'object'
					|| Array.isArray(column)
					|| !Array.isArray(column.children)
					|| column.children.some((child) => !contextClipboardNodeSupported(child, depth + 1))
				))) return false;
				for (const key of ['tabItems', 'accordionItems']) {
					if (Array.isArray(node[key]) && node[key].some((item) => (
						!item
						|| typeof item !== 'object'
						|| Array.isArray(item)
						|| !Array.isArray(item.children)
						|| item.children.some((child) => !contextClipboardNodeSupported(child, depth + 1))
					))) return false;
				}
				return true;
			}
			function normalizeExternalContextNode(raw) {
				if (!contextClipboardNodeSupported(raw)) return null;
				const node = jclone(raw);
				regenIds(node);
				if (isGrid(node.type) || (isCont(node.type) && (node.settings.displayType || 'flex') === 'grid')) {
					ensureNodeGridColumns(node);
				}
				return node;
			}
			async function copyContextTarget(node) {
				if (!node) return;
				const label = displayNodeLabel(node);
				contextClipboard.value = { node: jclone(node), type: node.type, label };
				contextStyleClipboard.value = { settings: jclone(node.settings || {}), type: node.type, family: contextStyleFamily(node.type), label };
				const clipboard = window.navigator?.clipboard;
				if (!clipboard || typeof clipboard.writeText !== 'function') {
					showSaveToast('info', label + ' copied untuk sesi editor ini. Clipboard browser tidak tersedia.');
					return;
				}
				try {
					await clipboard.writeText(contextClipboardPayload(node));
					showSaveToast('success', label + ' copied ke clipboard.');
				} catch (_) {
					showSaveToast('info', label + ' copied untuk sesi editor ini. Akses clipboard browser ditolak.');
				}
			}
			function pasteContextClipboard(meta, node) {
				const clipboard = contextClipboard.value;
				if (!clipboard?.node || !node) {
					showSaveToast('info', 'Belum ada element yang bisa di-paste.');
					return;
				}
				const destination = contextPasteDestination(meta, node);
				if (destination?.blocked) {
					showSaveToast('info', 'Kolom ini masih terkunci. Isi kolom sebelumnya terlebih dahulu.');
					return;
				}
				if (!destination?.list) {
					showSaveToast('info', 'Target paste tidak tersedia.');
					return;
				}
				const item = jclone(clipboard.node);
				regenIds(item);
				if (isGrid(item.type)) ensureNodeGridColumns(item);
				destination.list.splice(destination.index, 0, item);
				selectedId.value = item.id;
				showSaveToast('success', displayNodeLabel(item) + ' pasted.');
			}
			async function pasteExternalContextClipboard(meta, node) {
				if (!node) return;
				const clipboard = window.navigator?.clipboard;
				if (!clipboard || typeof clipboard.readText !== 'function') {
					showSaveToast('info', 'Clipboard browser tidak tersedia untuk Paste from other site.');
					return;
				}
				let raw;
				try {
					raw = await clipboard.readText();
				} catch (_) {
					showSaveToast('info', 'Akses clipboard browser ditolak. Izinkan clipboard lalu coba lagi.');
					return;
				}
				const parsed = parseContextClipboardPayload(raw);
				if (parsed.reason === 'unsupported') {
					showSaveToast('info', 'Format clipboard tidak kompatibel. Saat ini hanya payload Phoenix Page Builder v2.4 yang didukung.');
					return;
				}
				if (parsed.reason === 'too-large') {
					showSaveToast('info', 'Payload clipboard terlalu besar untuk ditempel.');
					return;
				}
				if (!parsed.nodes.length) {
					showSaveToast('info', 'Clipboard tidak berisi element Phoenix v2.4 yang valid.');
					return;
				}
				const imported = parsed.nodes.map(normalizeExternalContextNode);
				if (imported.some((item) => !item)) {
					showSaveToast('info', 'Clipboard berisi widget atau layout yang belum didukung v2.4.');
					return;
				}
				const destination = contextPasteDestination(meta, node);
				if (destination?.blocked) {
					showSaveToast('info', 'Kolom ini masih terkunci. Isi kolom sebelumnya terlebih dahulu.');
					return;
				}
				if (!destination?.list) {
					showSaveToast('info', 'Target paste tidak tersedia.');
					return;
				}
				imported.forEach((item, index) => destination.list.splice(destination.index + index, 0, item));
				selectedId.value = imported[imported.length - 1].id;
				const message = imported.length === 1
					? displayNodeLabel(imported[0]) + ' pasted from clipboard.'
					: imported.length + ' elements pasted from clipboard.';
				showSaveToast('success', message);
			}
			function pasteContextStyle(node) {
				const clipboard = contextStyleClipboard.value;
				if (!clipboard?.settings || !node) {
					showSaveToast('info', 'Belum ada style yang bisa di-paste.');
					return;
				}
				if (clipboard.family !== contextStyleFamily(node.type)) {
					showSaveToast('info', 'Paste style hanya tersedia untuk tipe element yang sekelompok.');
					return;
				}
				node.settings = jclone(clipboard.settings);
				showSaveToast('success', 'Style berhasil di-paste ke ' + displayNodeLabel(node) + '.');
			}
			function resetContextStyle(node) {
				if (!node) return;
				const fresh = makeNode(node.type);
				if (!fresh || !fresh.settings) {
					showUnsupportedControlNotice('Reset style');
					return;
				}
				node.settings = jclone(fresh.settings);
				if (isCont(node.type)) seedResponsiveSettings(node.settings, true);
				showSaveToast('success', displayNodeLabel(node) + ' style di-reset.');
			}
			function addContextContainer(node) {
				if (!node || (!isCont(node.type) && !isGrid(node.type))) return;
				selectNode(node);
				if (isGridLayoutNode(node)) {
					ensureNodeGridColumns(node);
					const column = node.columns?.[0];
					if (!column) {
						showSaveToast('info', 'Grid belum memiliki column yang bisa dipakai.');
						return;
					}
					showToolboxPanel({ type: 'column', nodeId: node.id, colId: column.id });
					return;
				}
				showToolboxPanel({ type: 'children', nodeId: node.id });
			}
			function openContextStructure(node) {
				if (isGrid(node?.type)) {
				openModal(defaultGridType(), 'root', { containerNode: node, list: [] });
					return;
				}
				if (isCont(node?.type)) {
					openModal(node.type, 'root', { containerNode: node, list: [] });
					return;
				}
				showUnsupportedControlNotice('Structure', 'Structure untuk widget akan memakai Navigator pada tahap berikutnya.');
			}
			function syncContextFormFields(node) {
				const api = window.PageBuilderElementorV24FormRowGrid;
				if (!node?.settings?.rowGrid || typeof api?.projectFields !== 'function') return false;
				node.settings.fields = api.projectFields(node.settings.rowGrid);
				scheduleSnap();
				return true;
			}
			function requestContextFormFieldEdit(node, meta = {}) {
				const record = findFormFieldRecord(node, meta);
				if (!record) return false;
				selectNode(node, { revealPanel: true });
				settingsTab.value = 'content';
				formFieldEditRequest.value = {
					nodeId: String(node.id),
					fieldId: String(record.item.field?.id || ''),
					itemId: String(record.item.id || ''),
					requestId: ++formFieldEditRequestId,
				};
				nextTick(resetPropertiesPanelScroll);
				return true;
			}
			function duplicateContextFormField(node, meta = {}) {
				const api = window.PageBuilderElementorV24FormRowGrid;
				const record = findFormFieldRecord(node, meta);
				if (!record || typeof api?.fieldItem !== 'function') return false;
				const field = jclone(record.item.field || {});
				field.id = uid((String(field.id || 'field') + '_copy').replace(/[^A-Za-z0-9_-]/g, '_'));
				const item = api.fieldItem(field);
				record.column.items.splice(record.index + 1, 0, item);
				syncContextFormFields(node);
				requestContextFormFieldEdit(node, { fieldId: item.field?.id, itemId: item.id });
				showSaveToast('success', String(item.field?.label || 'Field') + ' duplicated.');
				return true;
			}
			async function copyContextFormField(node, meta = {}) {
				const record = findFormFieldRecord(node, meta);
				if (!record) return false;
				const field = jclone(record.item.field || {});
				formFieldClipboard.value = { field, label: String(field.label || field.id || 'Field') };
				const clipboard = window.navigator?.clipboard;
				if (!clipboard || typeof clipboard.writeText !== 'function') {
					showSaveToast('info', formFieldClipboard.value.label + ' copied untuk sesi editor ini.');
					return true;
				}
				try {
					await clipboard.writeText(JSON.stringify({
						source: CONTEXT_CLIPBOARD_SOURCE,
						version: CONTEXT_CLIPBOARD_VERSION,
						kind: 'form-field',
						field,
					}));
					showSaveToast('success', formFieldClipboard.value.label + ' copied ke clipboard.');
				} catch (_) {
					showSaveToast('info', formFieldClipboard.value.label + ' copied untuk sesi editor ini. Akses clipboard browser ditolak.');
				}
				return true;
			}
			function deleteContextFormField(node, meta = {}) {
				const api = window.PageBuilderElementorV24FormRowGrid;
				const record = findFormFieldRecord(node, meta);
				if (!record) return false;
				const removed = typeof api?.removeItem === 'function'
					? api.removeItem(node.settings.rowGrid, record.item.id)
					: Boolean(record.column.items.splice(record.index, 1).length);
				if (!removed) return false;
				syncContextFormFields(node);
				showSaveToast('success', String(record.item.field?.label || 'Field') + ' deleted.');
				return true;
			}
			function contextTargetElement(meta = {}) {
				const nodeElement = Array.from(document.querySelectorAll('.pb-node[data-node-id]'))
					.find((element) => String(element.dataset?.nodeId || '') === String(meta.nodeId || ''));
				if (!nodeElement) return null;
				if (meta.scope === 'formField') {
					return Array.from(nodeElement.querySelectorAll('[data-pro-form-field]'))
						.find((element) => String(element.dataset?.proFormField || '') === String(meta.fieldId || ''))
						|| nodeElement;
				}
				if (meta.scope === 'gridColumn') {
					return Array.from(nodeElement.querySelectorAll('.pb-grid-col[data-pb-grid-cell]'))
						.find((element) => String(element.dataset?.pbGridCell || '') === String(meta.columnId || ''))
						|| nodeElement;
				}
				return nodeElement;
			}
			function contextTargetSelector(meta = {}) {
				const quoted = (value) => String(value || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
				const nodeSelector = `[data-node-id="${quoted(meta.nodeId)}"]`;
				if (meta.scope === 'formField') return `${nodeSelector} [data-pro-form-field="${quoted(meta.fieldId)}"]`;
				if (meta.scope === 'gridColumn') return `${nodeSelector} [data-pb-grid-cell="${quoted(meta.columnId)}"]`;
				return nodeSelector;
			}
			function inspectContextTarget(meta, node) {
				const element = contextTargetElement(meta);
				if (!element) {
					showSaveToast('info', 'Element target tidak ditemukan di canvas.');
					return false;
				}
				if (inspectHighlightTimer) clearTimeout(inspectHighlightTimer);
				inspectedElement?.classList?.remove('pb-inspect-target');
				inspectedElement = element;
				element.classList.add('pb-inspect-target');
				window.__PB_INSPECTED_ELEMENT__ = element;
				window.__PB_INSPECTED_META__ = { ...meta, nodeType: String(node?.type || '') };
				const selector = contextTargetSelector(meta);
				console.groupCollapsed('[Page Builder] Inspect element');
				console.info('Selector:', selector);
				console.info('Metadata:', window.__PB_INSPECTED_META__);
				console.dir(element);
				console.groupEnd();
				window.navigator?.clipboard?.writeText?.(selector)?.catch?.(() => {});
				inspectHighlightTimer = setTimeout(() => {
					element.classList.remove('pb-inspect-target');
					if (inspectedElement === element) inspectedElement = null;
					inspectHighlightTimer = null;
				}, 5000);
				showSaveToast('info', 'Element ditandai. Buka DevTools lalu gunakan window.__PB_INSPECTED_ELEMENT__.');
				return true;
			}
			function runContextMenuAction(item) {
				const meta = contextMenu.value.target;
				const node = contextMenuTargetNode(meta);
				closeContextMenu();
				if (!item || !node) return;
				if (item.id === 'inspect') {
					inspectContextTarget(meta, node);
					return;
				}
				if (meta?.scope === 'formField') {
					switch (item.id) {
						case 'edit': requestContextFormFieldEdit(node, meta); break;
						case 'duplicate': duplicateContextFormField(node, meta); break;
						case 'copy': copyContextFormField(node, meta); break;
						case 'delete': deleteContextFormField(node, meta); break;
						default: break;
					}
					return;
				}
				switch (item.id) {
					case 'edit':
						selectNode(node, { revealPanel: true });
						break;
					case 'duplicate':
						dupNode(node.id);
						break;
					case 'copy':
						copyContextTarget(node);
						break;
					case 'paste':
						pasteContextClipboard(meta, node);
						break;
					case 'pasteStyle':
						pasteContextStyle(node);
						break;
					case 'pasteExternal':
						pasteExternalContextClipboard(meta, node);
						break;
					case 'resetStyle':
						resetContextStyle(node);
						break;
					case 'saveGlobal':
						showUnsupportedControlNotice('Save as global', 'Global widget belum memiliki persistence/backend di v2.4.');
						break;
					case 'saveTemplate':
						showUnsupportedControlNotice('Save as Template', 'Template belum memiliki persistence/backend di v2.4.');
						break;
					case 'structure':
						openContextStructure(node);
						break;
					case 'addContainer':
						addContextContainer(node);
						break;
					case 'delete':
						removeNode(node.id);
						break;
					default:
						break;
				}
			}
			function canMoveCanvasNode(event, originalEvent) {
				if (isFormLayoutDrag(event?.from) || isFormLayoutDrag(event?.to) || isFormLayoutDrag(event?.dragged)) return false;
				if (nestedOwnerBlocksAncestorCapture(event?.from, event?.to, originalEvent)) return false;
				const draggedId = String(event && event.dragged && event.dragged.dataset && event.dragged.dataset.nodeId || '').trim();
				const targetDropzone = event && event.to;
				const targetOwner = targetDropzone && typeof targetDropzone.closest === 'function'
					? targetDropzone.closest('[data-node-id]')
					: null;
				const targetId = String(targetOwner && targetOwner.dataset && targetOwner.dataset.nodeId || '').trim();
				if (!draggedId || !targetId) return true;
				return canMoveNodeIntoContainer(findById(rootNodes.value, draggedId), targetId);
			}
			function startContainerEdgeResize(event, parent, index) {
				const children = Array.isArray(parent && parent.children) ? parent.children : [];
				const current = children[index];
				const next = children[index + 1];
				const settings = parent && parent.settings ? parent.settings : {};
				const direction = getResponsiveSetting(settings, 'direction', settings.direction || 'row') || 'row';
				const wrap = getResponsiveSetting(settings, 'flexWrap', settings.flexWrap || 'nowrap') || 'nowrap';
				if (!event || !isCont(parent && parent.type) || !isCont(current && current.type) || !isCont(next && next.type)) return;
				if ((settings.displayType || 'flex') !== 'flex' || direction !== 'row' || wrap !== 'nowrap') return;

				const currentEl = event.currentTarget && event.currentTarget.closest('.pb-node');
				const nextEl = currentEl && currentEl.nextElementSibling;
				if (!currentEl || !nextEl || !nextEl.classList.contains('pb-node')) return;
				const currentRect = currentEl.getBoundingClientRect();
				const nextRect = nextEl.getBoundingClientRect();
				const pairWidth = currentRect.width + nextRect.width;
				if (!(pairWidth > 0)) return;

				const percentages = containerPercentages(children, responsiveDevice.value);
				const pairTotal = percentages[index] + percentages[index + 1];
				const startX = Number(event.clientX) || 0;
				const startWidth = currentRect.width;
				const minPx = Math.max(48, Math.min(160, pairWidth * 0.18, (pairWidth / 2) - 24));
				const minPercent = Math.max(4, (minPx / pairWidth) * pairTotal);
				let finished = false;

				selectNode(current);
				suppressHistory.value = true;
				document.body.classList.add('pb-is-resizing-containers');
				setContainerResizeOverlay(true, formatContainerPercent(percentages[index]), startX + 18, currentRect.top + 24);

				const stop = () => {
					if (finished) return;
					finished = true;
					window.removeEventListener('mousemove', onMove);
					window.removeEventListener('mouseup', stop);
					window.removeEventListener('blur', stop);
					activeContainerResizeCleanup = null;
					suppressHistory.value = false;
					document.body.classList.remove('pb-is-resizing-containers');
					setContainerResizeOverlay(false);
					snap();
				};
				const onMove = (moveEvent) => {
					const delta = (Number(moveEvent.clientX) || 0) - startX;
					const nextWidth = Math.min(Math.max(startWidth + delta, minPx), pairWidth - minPx);
					const requested = (nextWidth / pairWidth) * pairTotal;
					const result = applyAdjacentContainerWidths(children, index, requested, responsiveDevice.value, { minPercent });
					if (result) setContainerResizeOverlay(true, formatContainerPercent(result.current), (Number(moveEvent.clientX) || 0) + 18, currentRect.top + 24);
				};

				activeContainerResizeCleanup = stop;
				window.addEventListener('mousemove', onMove);
				window.addEventListener('mouseup', stop);
				window.addEventListener('blur', stop);
			}

			const selectedNode = computed(() => selectedId.value ? findById(rootNodes.value, selectedId.value) : null);
			const selectedType = computed(() => selectedNode.value?.type || '');
			const selectedSupportsRichTextModal = computed(() => hasModuleCapability(selectedType.value, 'rich-text-modal'));
			const activeSettingsTabs = computed(() => propertyTabsForNodeType(selectedType.value));
			const selectedNodeKind = computed(() => {
				const node = selectedNode.value;
				return node && isCont(node.type) && (node.settings?.displayType || 'flex') === 'grid'
					? 'Grid'
					: propertyKindForNodeType(selectedType.value);
			});
			const textEditorModalSummary = computed(() => {
				const html = selectedSupportsRichTextModal.value ? String(selectedNode.value?.settings?.html || '') : '';
				const text = html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
				if (!text.length) return 'Empty';
				return text.length + ' chars';
			});
		function setTextEditorHtml(value) {
		if (!selectedSupportsRichTextModal.value || !selectedNode.value) return;
				if (!selectedNode.value.settings) selectedNode.value.settings = {};
				selectedNode.value.settings.html = value || '';
				scheduleSnap();
			}
			function openTextEditorModal() {
				if (!selectedSupportsRichTextModal.value) return;
				showTextEditorModal.value = true;
			}
			function closeTextEditorModal() {
				showTextEditorModal.value = false;
				textEditorModalFullscreen.value = false;
			}
			watch(selectedType, (type) => {
				if (!hasModuleCapability(type, 'rich-text-modal') && showTextEditorModal.value) closeTextEditorModal();
				if (!hasModuleCapability(type, 'icon-source')) iconLinkOptionsOpenFor.value = '';
			});
			function tabsItemsForNode(node = selectedNode.value) {
				if (!node || !isTabs(node.type)) return [];
				if (!Array.isArray(node.tabItems) || !node.tabItems.length) {
					node.tabItems = tabsWidgetDefaultItems();
				}
				const activeTabId = String(node.settings?.activeTabId || '').trim();
				if (!node.tabItems.some((item) => String(item.id || '') === activeTabId)) {
					if (!node.settings || typeof node.settings !== 'object') node.settings = {};
					node.settings.activeTabId = node.tabItems[0].id;
				}
				return node.tabItems;
			}
			function tabsActiveItem(node = selectedNode.value) {
				const items = tabsItemsForNode(node);
				if (!items.length) return null;
				const activeTabId = String(node?.settings?.activeTabId || '').trim();
				return items.find((item) => String(item.id || '') === activeTabId) || items[0];
			}
			function clearPendingInsertTarget() {
				pendingInsertTarget.value = null;
			}
			function addContainerChild(node) {
				if (!node || !isCont(node.type) || (node.settings?.displayType || 'flex') !== 'flex') return null;
				const child = appendChildContainer(node, () => makeNode(defaultContainerType()));
				if (!child) return null;
				seedResponsiveSettings(child.settings, true);
				selectedId.value = child.id;
				clearPendingInsertTarget();
				return child;
			}
			function setPendingInsertTarget(target = null) {
				pendingInsertTarget.value = target && typeof target === 'object' ? jclone(target) : null;
			}
			function findColumnById(node, columnId) {
				if (!node || !Array.isArray(node.columns)) return null;
				return node.columns.find((column) => String(column && column.id || '') === String(columnId || '')) || null;
			}
			function insertToolIntoPendingTarget(toolDef, target = pendingInsertTarget.value) {
				if (!toolDef || !target) return false;
				const item = toolClone(toolDef);
				if (!item) return false;
				if (target.type === 'children') {
					const ownerNode = findById(rootNodes.value, target.nodeId);
					if (!ownerNode || !isCont(ownerNode.type)) return false;
					if (!Array.isArray(ownerNode.children)) ownerNode.children = [];
					if (isGrid(item.type)) ensureNodeGridColumns(item);
					ownerNode.children.push(item);
					selectedId.value = item.id;
					clearPendingInsertTarget();
					return true;
				}
				if (target.type === 'column') {
					const ownerNode = findById(rootNodes.value, target.nodeId);
					const column = findColumnById(ownerNode, target.colId);
					const columnIndex = Array.isArray(ownerNode && ownerNode.columns)
						? ownerNode.columns.findIndex((entry) => String(entry && entry.id || '') === String(target.colId || ''))
						: -1;
					if (!ownerNode || !column || !Array.isArray(column.children) || columnIndex < 0) return false;
					if (isGridColumnLockedSequentially(ownerNode, columnIndex)) return false;
					if (isGrid(item.type)) ensureNodeGridColumns(item);
					if (isCont(item.type)) {
						item.settings.displayType = item.settings.displayType || 'flex';
						item.children = Array.isArray(item.children) ? item.children : [];
						seedResponsiveSettings(item.settings, true);
					}
					column.children.push(item);
					selectedId.value = item.id;
					clearPendingInsertTarget();
					return true;
				}
				if (target.type === 'tab') {
					const tabsNode = findById(rootNodes.value, target.nodeId);
					if (!tabsNode || !isTabs(tabsNode.type) || !Array.isArray(tabsNode.tabItems)) return false;
					const targetTab = tabsNode.tabItems.find((tab) => String(tab && tab.id || '') === String(target.tabId || ''));
					if (!targetTab || !Array.isArray(targetTab.children)) return false;
					selectTabsPreviewItem(tabsNode, targetTab.id);
					targetTab.children.push(item);
					selectedId.value = item.id;
					clearPendingInsertTarget();
					return true;
				}
				if (target.type === 'nested-accordion') {
					const accordionNode = findById(rootNodes.value, target.nodeId);
					if (!accordionNode || !isAccordion(accordionNode.type) || !Array.isArray(accordionNode.accordionItems)) return false;
					const targetItem = accordionNode.accordionItems.find((entry) => String(entry?.id || '') === String(target.itemId || ''));
					if (!targetItem || !Array.isArray(targetItem.children)) return false;
					const runtime = accordionRuntimeForNode(accordionNode);
					if (!runtime.expandedItemIds.includes(String(targetItem.id))) {
						runtime.expandedItemIds = accordionNode.settings?.maxExpanded === 'multiple'
							? runtime.expandedItemIds.concat(String(targetItem.id))
							: [String(targetItem.id)];
					}
					targetItem.children.push(item);
					selectedId.value = item.id;
					clearPendingInsertTarget();
					return true;
				}
				return false;
			}
			function insertToolAtRoot(toolDef) {
				const item = toolClone(toolDef);
				if (!item) return false;
				if (isWgt(item.type)) {
					const container = makeNode(defaultContainerType());
					if (!container) return false;
					container.settings.displayType = 'flex';
					container.settings.direction = 'column';
					seedResponsiveSettings(container.settings, true);
					container.children = [item];
					delete container.columns;
					rootNodes.value.push(container);
					selectedId.value = item.id;
					return true;
				}
				rootNodes.value.push(item);
				selectedId.value = item.id;
				onRootAdd({
					newIndex: rootNodes.value.length - 1,
					item: { _underlying_vm_: item },
				});
				return true;
			}
			function onToolboxItemClick(toolDef) {
				if (pendingInsertTarget.value) return insertToolIntoPendingTarget(toolDef, pendingInsertTarget.value);
				return insertToolAtRoot(toolDef);
			}
			function selectTabsPreviewItem(node, itemId) {
				const id = String(itemId || '').trim();
				if (id && node?.tabItems?.some((item) => String(item.id || '') === id)) tabsPreviewIds.set(node, id);
			}
			function selectTabsItem(node, itemId) {
				if (!node || !isTabs(node.type)) return;
				const items = tabsItemsForNode(node);
				const match = items.find((item) => String(item.id || '') === String(itemId || ''));
				if (!match) return;
				if (!node.settings || typeof node.settings !== 'object') node.settings = {};
				node.settings.activeTabId = match.id;
				tabsPreviewIds.delete(node);
			}
			function addTabsItem(node = selectedNode.value) {
				if (!node || !isTabs(node.type)) return;
				const items = tabsItemsForNode(node);
				const next = tabsItemDefaults(items.length);
				items.push(next);
				selectTabsItem(node, next.id);
			}
			function duplicateTabsItem(node = selectedNode.value, itemId = '') {
				if (!node || !isTabs(node.type)) return;
				const items = tabsItemsForNode(node);
				const index = items.findIndex((item) => String(item.id || '') === String(itemId || ''));
				if (index < 0) return;
				const copy = jclone(items[index]);
				copy.id = uid('tab');
				copy.title = String(copy.title || ('Tab #' + (index + 1))).trim() || ('Tab #' + (index + 1));
				copy.children = norm(copy.children || []);
				(copy.children || []).forEach(regenIds);
				items.splice(index + 1, 0, copy);
				selectTabsItem(node, copy.id);
			}
			function removeTabsItem(node = selectedNode.value, itemId = '') {
				if (!node || !isTabs(node.type)) return;
				const items = tabsItemsForNode(node);
				if (items.length <= 1) return;
				const index = items.findIndex((item) => String(item.id || '') === String(itemId || ''));
				if (index < 0) return;
				items.splice(index, 1);
				const fallbackIndex = Math.max(0, index - 1);
				selectTabsItem(node, items[fallbackIndex].id);
			}
			function tabsItemSummary(item, index) {
				if (!item) return 'Tab #' + (index + 1);
				return String(item.title || '').trim() || ('Tab #' + (index + 1));
			}
			function tabsSelectedRowDirection(node = selectedNode.value) {
				return tabsRowDirection(node?.settings?.direction);
			}
			function accordionItemsForNode(node = selectedNode.value) {
				if (!node || !isAccordion(node.type)) return [];
				if (!Array.isArray(node.accordionItems) || !node.accordionItems.length) {
					node.accordionItems = [accordionItemDefaults(0)];
				}
				return node.accordionItems;
			}
			function sameStringArray(left, right) {
				if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false;
				return left.every((value, index) => String(value || '') === String(right[index] || ''));
			}
			function accordionRuntimeForNode(node) {
				if (!node || !isAccordion(node.type)) {
					return { editingItemId: '', expandedItemIds: [], transitioningItemIds: [] };
				}
				const items = accordionItemsForNode(node);
				const validIds = items.map((item) => String(item.id || '')).filter(Boolean);
				let runtime = accordionRuntimeState.value[node.id];
				if (!runtime) {
					runtime = {
						editingItemId: validIds[0] || '',
						expandedItemIds: node.settings?.defaultState === 'all-collapsed' ? [] : validIds.slice(0, 1),
						transitioningItemIds: [],
					};
					accordionRuntimeState.value[node.id] = runtime;
				}
				runtime.editingItemId = validIds.includes(String(runtime.editingItemId || ''))
					? String(runtime.editingItemId)
					: (validIds[0] || '');
				let normalizedExpandedItemIds = (Array.isArray(runtime.expandedItemIds) ? runtime.expandedItemIds : [])
					.map((id) => String(id || ''))
					.filter((id, index, ids) => validIds.includes(id) && ids.indexOf(id) === index);
				if (node.settings?.maxExpanded !== 'multiple' && normalizedExpandedItemIds.length > 1) {
					normalizedExpandedItemIds = normalizedExpandedItemIds.slice(-1);
				}
				if (!sameStringArray(runtime.expandedItemIds, normalizedExpandedItemIds)) {
					runtime.expandedItemIds = normalizedExpandedItemIds;
				}
				const normalizedTransitioningItemIds = (Array.isArray(runtime.transitioningItemIds) ? runtime.transitioningItemIds : [])
					.filter((id) => validIds.includes(String(id || '')));
				if (!sameStringArray(runtime.transitioningItemIds, normalizedTransitioningItemIds)) {
					runtime.transitioningItemIds = normalizedTransitioningItemIds;
				}
				return runtime;
			}
			function selectAccordionItem(node, itemId) {
				const items = accordionItemsForNode(node);
				const match = items.find((item) => String(item.id || '') === String(itemId || ''));
				if (!match) return;
				accordionRuntimeForNode(node).editingItemId = match.id;
			}
			function toggleAccordionItem(node, itemId) {
				const items = accordionItemsForNode(node);
				const match = items.find((item) => String(item.id || '') === String(itemId || ''));
				if (!match) return;
				const runtime = accordionRuntimeForNode(node);
				const safeId = String(match.id);
				if (runtime.expandedItemIds.includes(safeId)) {
					runtime.expandedItemIds = runtime.expandedItemIds.filter((id) => id !== safeId);
					return;
				}
				runtime.expandedItemIds = node.settings?.maxExpanded === 'multiple'
					? runtime.expandedItemIds.concat(safeId)
					: [safeId];
			}
			function resetAccordionRuntimeFromDefaults(node = selectedNode.value) {
				if (!node || !isAccordion(node.type)) return;
				const items = accordionItemsForNode(node);
				const runtime = accordionRuntimeForNode(node);
				runtime.expandedItemIds = node.settings?.defaultState === 'all-collapsed' || !items.length
					? []
					: [items[0].id];
			}
			function addAccordionItem(node = selectedNode.value) {
				if (!node || !isAccordion(node.type)) return;
				const items = accordionItemsForNode(node);
				const next = accordionItemDefaults(items.length);
				items.push(next);
				accordionRuntimeForNode(node).editingItemId = next.id;
			}
			function duplicateAccordionItem(node = selectedNode.value, itemId = '') {
				if (!node || !isAccordion(node.type)) return;
				const items = accordionItemsForNode(node);
				const index = items.findIndex((item) => String(item.id || '') === String(itemId || ''));
				if (index < 0) return;
				const copy = jclone(items[index]);
				copy.id = uid('accordion_item');
				copy.children = norm(copy.children || []);
				copy.children.forEach(regenIds);
				items.splice(index + 1, 0, copy);
				accordionRuntimeForNode(node).editingItemId = copy.id;
			}
			function removeAccordionItem(node = selectedNode.value, itemId = '') {
				if (!node || !isAccordion(node.type)) return;
				const items = accordionItemsForNode(node);
				if (items.length <= 1) return;
				const index = items.findIndex((item) => String(item.id || '') === String(itemId || ''));
				if (index < 0) return;
				items.splice(index, 1);
				const runtime = accordionRuntimeForNode(node);
				runtime.editingItemId = items[Math.max(0, index - 1)].id;
				runtime.expandedItemIds = runtime.expandedItemIds.filter((id) => String(id) !== String(itemId));
			}
			function accordionEditingItem(node = selectedNode.value) {
				const items = accordionItemsForNode(node);
				const editingId = accordionRuntimeForNode(node).editingItemId;
				return items.find((item) => String(item.id || '') === String(editingId || '')) || items[0] || null;
			}
			function iconListItemsForNode(node = selectedNode.value) {
				if (!node || !hasModuleCapability(node.type, 'repeater-icon-list')) return [];
				if (!node.settings || typeof node.settings !== 'object') node.settings = iconListWidgetDefaults();
				normalizeIconListSettings(node.settings);
				return node.settings.items;
			}
			function addIconListItem(node = selectedNode.value) {
				const items = iconListItemsForNode(node);
				if (!node || !hasModuleCapability(node.type, 'repeater-icon-list')) return;
				const index = items.length + 1;
				items.push({ id: uid('ili'), text: 'List Item #' + index, iconStyle: 'solid', iconName: 'check', iconClass: 'fas fa-check', linkUrl: '', linkTarget: '', linkNofollow: false, linkCustomAttributes: [] });
			}
			function duplicateIconListItem(itemId, node = selectedNode.value) {
				const items = iconListItemsForNode(node);
				const index = items.findIndex((item) => String(item.id) === String(itemId));
				if (index < 0) return;
				const duplicate = jclone(items[index]);
				duplicate.id = uid('ili');
				duplicate.text = String(duplicate.text || 'List Item') + ' Copy';
				items.splice(index + 1, 0, duplicate);
			}
			function removeIconListItem(itemId, node = selectedNode.value) {
				const items = iconListItemsForNode(node);
				if (items.length <= 1) return;
				const index = items.findIndex((item) => String(item.id) === String(itemId));
				if (index >= 0) items.splice(index, 1);
			}
			function iconListItemSummary(item, index) {
				return String(item?.text || '').trim() || ('List Item #' + (index + 1));
			}
			function accordionItemSummary(item, index) {
				return String(item?.title || '').trim() || ('Item #' + (index + 1));
			}
			function tabsWidthUnit(node = selectedNode.value) {
				return TABS_WIDGET_WIDTH_UNITS.includes(node?.settings?.tabWidthUnit) ? node.settings.tabWidthUnit : 'px';
			}
			function tabsWidthMax(node = selectedNode.value) {
				return tabsWidthUnit(node) === '%' ? 100 : 1200;
			}
			function tabsWidthStep(node = selectedNode.value) {
				return tabsWidthUnit(node) === '%' ? 1 : 1;
			}
			function tabsWidthValue(node = selectedNode.value) {
				const raw = normalizeTabsWidthValue(node?.settings?.tabWidth);
				if (raw === '') return tabsWidthUnit(node) === '%' ? 25 : 180;
				return clamp(Number(raw), 1, tabsWidthMax(node));
			}
			function setTabsWidthValue(node = selectedNode.value, next = '') {
				if (!node || !isTabs(node.type)) return;
				if (!node.settings || typeof node.settings !== 'object') node.settings = {};
				const num = Number(next);
				node.settings.tabWidth = Number.isFinite(num) ? String(clamp(num, 1, tabsWidthMax(node))) : '';
			}
			function onTabsWidthInput(node, event) {
				if (!event || !event.target) return;
				setTabsWidthValue(node, event.target.value);
				nextTick(() => {
					event.target.value = String(tabsWidthValue(node));
				});
			}
			function setTabsWidthUnit(node = selectedNode.value, unit = 'px') {
				if (!node || !isTabs(node.type)) return;
				if (!node.settings || typeof node.settings !== 'object') node.settings = {};
				const safe = TABS_WIDGET_WIDTH_UNITS.includes(unit) ? unit : 'px';
				node.settings.tabWidthUnit = safe;
				setTabsWidthValue(node, tabsWidthValue(node));
			}
			const iconLibraryGroups = FONT_AWESOME_5_ICON_GROUPS;
			const showIconLibraryModal = ref(false);
			const iconLibraryGroup = ref('all');
			const iconLibrarySearch = ref('');
			const iconLibraryIcons = ref([]);
			const iconLibrarySelected = ref(null);
			const iconLibraryTargetNodeId = ref('');
			const iconLibraryTargetSettingKey = ref('');
			const iconLibraryTargetItemId = ref('');
			const iconLibraryLoading = ref(false);
			const iconLibraryLoaded = ref(false);
			const iconLibraryError = ref('');
			const iconLinkOptionsOpenFor = ref('');
			const filteredIconLibraryIcons = computed(() => {
				const query = String(iconLibrarySearch.value || '').trim().toLowerCase();
				const groupKey = String(iconLibraryGroup.value || 'all').trim().toLowerCase();
				return iconLibraryIcons.value.filter((item) => {
					if (!item || typeof item !== 'object') return false;
					if (groupKey !== 'all' && item.style !== groupKey) return false;
					if (!query) return true;
					return String(item.searchText || '').includes(query);
				});
			});
			function iconWidgetUsesShape(node = selectedNode.value) {
				const view = String(node?.settings?.view || 'default').trim().toLowerCase();
				return view === 'stacked' || view === 'framed';
			}
			function iconWidgetCurrentLabel(node = selectedNode.value) {
				const settings = node && node.settings ? node.settings : {};
				return humanizeIconName(settings.iconName || parseIconWidgetClassParts(settings.iconClass).name || 'star');
			}
			function iconWidgetCurrentStyleLabel(node = selectedNode.value) {
				const settings = node && node.settings ? node.settings : {};
				const parsed = parseIconWidgetClassParts(settings.iconClass);
				return fontAwesomeStyleLabel(settings.iconStyle || parsed.style || 'regular');
			}
			function isIconLinkOptionsOpen(node = selectedNode.value) {
				return !!node && String(iconLinkOptionsOpenFor.value || '') === String(node.id || '');
			}
			function toggleIconLinkOptions(node = selectedNode.value) {
				if (!node || !hasModuleCapability(node.type, 'icon-link-options')) return;
				iconLinkOptionsOpenFor.value = isIconLinkOptionsOpen(node) ? '' : String(node.id || '');
			}
			async function ensureIconLibraryLoaded() {
				if (iconLibraryLoaded.value || iconLibraryLoading.value) return;
				iconLibraryLoading.value = true;
				iconLibraryError.value = '';
				try {
					const response = await fetch(FONT_AWESOME_5_ICON_METADATA_URL, { cache: 'no-store' });
					if (!response.ok) throw new Error('HTTP ' + response.status);
					const payload = await response.json();
					iconLibraryIcons.value = buildFontAwesomeIconLibrary(payload);
					iconLibraryLoaded.value = true;
				} catch (error) {
					console.error('[PB] failed to load icon library metadata', error);
					iconLibraryIcons.value = [];
					iconLibraryError.value = 'Icon library tidak berhasil dimuat dari paket lokal Font Awesome.';
				} finally {
					iconLibraryLoading.value = false;
				}
			}
		function isIconLibraryWidgetNode(node) {
            return !!node && hasModuleCapability(node.type, 'primary-icon');
		}
		function normalizeIconLibraryWidgetSettings(node) {
			if (!isIconLibraryWidgetNode(node)) return;
			moduleDefinition(node.type)?.normalize?.(node);
			}
			function syncIconLibrarySelectionFromNode(node) {
				if (!isIconLibraryWidgetNode(node)) {
					iconLibrarySelected.value = null;
					return;
				}
				normalizeIconLibraryWidgetSettings(node);
				const targetStyle = String(node.settings.iconStyle || '').trim().toLowerCase();
				const targetName = String(node.settings.iconName || '').trim().toLowerCase();
				iconLibrarySelected.value = iconLibraryIcons.value.find((item) => item.style === targetStyle && item.name === targetName) || null;
			}
			async function openIconLibrary(node = selectedNode.value) {
				if (!isIconLibraryWidgetNode(node)) return;
				await ensureIconLibraryLoaded();
				iconLibraryTargetNodeId.value = String(node.id || '');
				iconLibraryTargetSettingKey.value = '';
				iconLibraryTargetItemId.value = '';
				iconLibraryGroup.value = 'all';
				iconLibrarySearch.value = '';
				syncIconLibrarySelectionFromNode(node);
				showIconLibraryModal.value = true;
			}
			function resolveProIconTarget(targetKey, itemId, node = selectedNode.value) {
				if (!node || !hasModuleCapability(node.type, 'pro-icon-targets')) return null;
				const target = moduleDefinition(node.type)?.editor?.iconTargets?.[String(targetKey || '')];
				if (!target) return null;
				let entry = node.settings || (node.settings = {});
				if (target.collection) {
					const items = String(target.collection).split('.').reduce(
						(value, key) => value && typeof value === 'object' ? value[key] : null,
						entry,
					);
					if (!Array.isArray(items)) return null;
					entry = items.find((item) => String(item.id) === String(itemId));
				}
				if (!entry) return null;
				return { entry, prefix: target.prefix };
			}
			async function openProIconLibrary(targetKey, itemId = '', node = selectedNode.value) {
				const target = resolveProIconTarget(targetKey, itemId, node);
				if (!target) return;
				await ensureIconLibraryLoaded();
				const parsed = parseIconWidgetClassParts(target.entry[target.prefix + 'Class'] || '');
				iconLibraryTargetNodeId.value = String(node.id || '');
				iconLibraryTargetSettingKey.value = 'proIcon';
				iconLibraryTargetItemId.value = JSON.stringify({ targetKey, itemId: String(itemId || '') });
				iconLibraryGroup.value = 'all';
				iconLibrarySearch.value = '';
				iconLibrarySelected.value = iconLibraryIcons.value.find((entry) => entry.style === parsed.style && entry.name === parsed.name) || null;
				showIconLibraryModal.value = true;
			}
			async function openSocialIconLibrary(itemId, node = selectedNode.value) {
				if (!node || !hasModuleCapability(node.type, 'social-icon-items')) return;
				const items = Array.isArray(node.settings?.items) ? node.settings.items : [];
				const item = items.find((entry) => String(entry.id) === String(itemId));
				if (!item) return;
				await ensureIconLibraryLoaded();
				const parsed = parseIconWidgetClassParts(item.iconClass || '');
				iconLibraryTargetNodeId.value = String(node.id || '');
				iconLibraryTargetSettingKey.value = 'socialIconItem';
				iconLibraryTargetItemId.value = String(item.id);
				iconLibraryGroup.value = 'all';
				iconLibrarySearch.value = '';
				iconLibrarySelected.value = iconLibraryIcons.value.find((entry) => entry.style === parsed.style && entry.name === parsed.name) || null;
				showIconLibraryModal.value = true;
			}
			async function openAlertIconLibrary(node = selectedNode.value) {
				if (!node || !hasModuleCapability(node.type, 'dismiss-icon')) return;
				await ensureIconLibraryLoaded();
				const parsed = parseIconWidgetClassParts(node.settings?.dismissIconClass || 'fas fa-times');
				iconLibraryTargetNodeId.value = String(node.id || '');
				iconLibraryTargetSettingKey.value = 'alertDismissIcon';
				iconLibraryTargetItemId.value = '';
				iconLibraryGroup.value = 'all';
				iconLibrarySearch.value = '';
				iconLibrarySelected.value = iconLibraryIcons.value.find((entry) => entry.style === parsed.style && entry.name === parsed.name) || null;
				showIconLibraryModal.value = true;
			}
			function closeIconLibrary() {
				showIconLibraryModal.value = false;
				iconLibraryGroup.value = 'all';
				iconLibrarySearch.value = '';
				iconLibrarySelected.value = null;
				iconLibraryTargetNodeId.value = '';
				iconLibraryTargetSettingKey.value = '';
				iconLibraryTargetItemId.value = '';
			}
			async function openIconListItemIconLibrary(itemId, node = selectedNode.value) {
				if (!node || !hasModuleCapability(node.type, 'icon-list-items')) return;
				normalizeIconListSettings(node.settings || (node.settings = {}));
				const item = node.settings.items.find((entry) => String(entry.id) === String(itemId));
				if (!item) return;
				await ensureIconLibraryLoaded();
				const parsed = parseIconWidgetClassParts(item.iconClass);
				iconLibraryTargetNodeId.value = String(node.id || '');
				iconLibraryTargetSettingKey.value = 'iconListItem';
				iconLibraryTargetItemId.value = String(item.id);
				iconLibraryGroup.value = 'all';
				iconLibrarySearch.value = '';
				iconLibrarySelected.value = iconLibraryIcons.value.find((entry) => entry.style === parsed.style && entry.name === parsed.name) || null;
				showIconLibraryModal.value = true;
			}
			async function openTabsItemIconLibrary(itemId, settingKey, node = selectedNode.value) {
				if (!node || !isTabs(node.type) || settingKey !== 'iconClass') return;
				const item = tabsItemsForNode(node).find((entry) => String(entry.id) === String(itemId));
				if (!item) return;
				await ensureIconLibraryLoaded();
				const parsed = parseIconWidgetClassParts(item[settingKey]);
				iconLibraryTargetNodeId.value = String(node.id || '');
				iconLibraryTargetSettingKey.value = settingKey;
				iconLibraryTargetItemId.value = String(item.id);
				iconLibraryGroup.value = 'all';
				iconLibrarySearch.value = '';
				iconLibrarySelected.value = iconLibraryIcons.value.find((entry) => entry.style === parsed.style && entry.name === parsed.name) || null;
				showIconLibraryModal.value = true;
			}
			async function openAccordionIconLibrary(role, node = selectedNode.value) {
				if (!node || !isAccordion(node.type) || !['expand', 'collapse'].includes(role)) return;
				await ensureIconLibraryLoaded();
				const settingKey = role + 'IconClass';
				const parsed = parseIconWidgetClassParts(node.settings?.[settingKey]);
				iconLibraryTargetNodeId.value = String(node.id || '');
				iconLibraryTargetSettingKey.value = settingKey;
				iconLibraryTargetItemId.value = '';
				iconLibraryGroup.value = 'all';
				iconLibrarySearch.value = '';
				iconLibrarySelected.value = iconLibraryIcons.value.find((item) => item.style === parsed.style && item.name === parsed.name) || null;
				showIconLibraryModal.value = true;
			}
			async function openImageCarouselArrowIconLibrary(settingKey, node = selectedNode.value) {
				if (!node || !hasModuleCapability(node.type, 'carousel-arrow-icons') || !['previousArrowIcon', 'nextArrowIcon'].includes(settingKey)) return;
				await ensureIconLibraryLoaded();
				const parsed = parseIconWidgetClassParts(node.settings?.[settingKey]);
				iconLibraryTargetNodeId.value = String(node.id || '');
				iconLibraryTargetSettingKey.value = settingKey;
				iconLibraryTargetItemId.value = '';
				iconLibraryGroup.value = 'all';
				iconLibrarySearch.value = '';
				iconLibrarySelected.value = iconLibraryIcons.value.find((item) => item.style === parsed.style && item.name === parsed.name) || null;
				showIconLibraryModal.value = true;
			}
			function selectIconLibraryItem(item) {
				iconLibrarySelected.value = item || null;
			}
			function insertSelectedIcon() {
				if (!iconLibrarySelected.value) return;
				const nodeId = String(iconLibraryTargetNodeId.value || '');
				const node = nodeId ? findById(rootNodes.value, nodeId) : selectedNode.value;
				const settingKey = String(iconLibraryTargetSettingKey.value || '');
				const itemId = String(iconLibraryTargetItemId.value || '');
				if (node && settingKey === 'proIcon') {
					let descriptor = null;
					try { descriptor = JSON.parse(itemId); } catch (_) { return; }
					const target = resolveProIconTarget(descriptor?.targetKey, descriptor?.itemId, node);
					if (!target) return;
					target.entry[target.prefix + 'Class'] = iconLibrarySelected.value.className;
					target.entry[target.prefix + 'Name'] = iconLibrarySelected.value.name;
					target.entry[target.prefix + 'Style'] = iconLibrarySelected.value.style;
					target.entry[target.prefix + 'Source'] = 'library';
					target.entry[target.prefix + 'Svg'] = '';
					closeIconLibrary();
					return;
				}
				if (node && hasModuleCapability(node.type, 'icon-list-items') && settingKey === 'iconListItem' && itemId) {
					normalizeIconListSettings(node.settings || (node.settings = {}));
					const item = node.settings.items.find((entry) => String(entry.id) === itemId);
					if (!item) return;
					item.iconStyle = iconLibrarySelected.value.style;
					item.iconName = iconLibrarySelected.value.name;
					item.iconClass = iconLibrarySelected.value.className;
					closeIconLibrary();
					return;
				}
				if (node && isTabs(node.type) && settingKey === 'iconClass' && itemId) {
					const item = tabsItemsForNode(node).find((entry) => String(entry.id) === itemId);
					if (!item) return;
					item.iconClass = iconLibrarySelected.value.className;
					item.iconSource = 'library';
					item.iconSvg = '';
					closeIconLibrary();
					return;
				}
				if (node && hasModuleCapability(node.type, 'social-icon-items') && settingKey === 'socialIconItem' && itemId) {
					const item = (Array.isArray(node.settings?.items) ? node.settings.items : []).find((entry) => String(entry.id) === itemId);
					if (!item) return;
					item.iconClass = iconLibrarySelected.value.className;
					item.iconName = iconLibrarySelected.value.name;
					item.iconStyle = iconLibrarySelected.value.style;
					item.iconSource = 'library';
					item.iconSvg = '';
					closeIconLibrary();
					return;
				}
				if (node && hasModuleCapability(node.type, 'dismiss-icon') && settingKey === 'alertDismissIcon') {
					if (!node.settings || typeof node.settings !== 'object') node.settings = {};
					node.settings.dismissIconClass = iconLibrarySelected.value.className;
					node.settings.dismissIconName = iconLibrarySelected.value.name;
					node.settings.dismissIconStyle = iconLibrarySelected.value.style;
					node.settings.dismissIconSource = 'library';
					node.settings.dismissIconSvg = '';
					closeIconLibrary();
					return;
				}
				if (node && isAccordion(node.type) && ['expandIconClass', 'collapseIconClass'].includes(settingKey)) {
					if (!node.settings || typeof node.settings !== 'object') node.settings = {};
					node.settings[settingKey] = iconLibrarySelected.value.className;
					node.settings[settingKey.replace('Class', 'Source')] = 'library';
					closeIconLibrary();
					return;
				}
				if (node && hasModuleCapability(node.type, 'carousel-arrow-icons') && ['previousArrowIcon', 'nextArrowIcon'].includes(settingKey)) {
					if (!node.settings || typeof node.settings !== 'object') node.settings = {};
					node.settings[settingKey] = iconLibrarySelected.value.className;
					node.settings[settingKey + 'Source'] = 'library';
					node.settings[settingKey + 'Svg'] = '';
					closeIconLibrary();
					return;
				}
				if (!isIconLibraryWidgetNode(node)) return;
				if (!node.settings || typeof node.settings !== 'object') node.settings = {};
				node.settings.iconSource = 'library';
				node.settings.iconStyle = iconLibrarySelected.value.style;
				node.settings.iconName = iconLibrarySelected.value.name;
				node.settings.iconClass = iconLibrarySelected.value.className;
				node.settings.iconSvg = '';
				normalizeIconLibraryWidgetSettings(node);
				closeIconLibrary();
			}
			function sanitizeAccordionSvgMarkup(value) {
				const source = String(value || '').trim();
				if (!source || typeof DOMParser !== 'function') return '';
				const doc = new DOMParser().parseFromString(source, 'image/svg+xml');
				const root = doc.documentElement;
				if (!root || root.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) return '';
				const allowed = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'title', 'desc']);
				Array.from(root.querySelectorAll('*')).forEach((element) => {
					if (!allowed.has(element.nodeName.toLowerCase())) {
						element.remove();
						return;
					}
					Array.from(element.attributes).forEach((attribute) => {
						const name = attribute.name.toLowerCase();
						if (name.startsWith('on') || name === 'style' || name.includes('href')) element.removeAttribute(attribute.name);
					});
				});
				Array.from(root.attributes).forEach((attribute) => {
					const name = attribute.name.toLowerCase();
					if (name.startsWith('on') || name === 'style' || name.includes('href')) root.removeAttribute(attribute.name);
				});
				return new XMLSerializer().serializeToString(root);
			}
			function chooseAccordionSvg(role, node = selectedNode.value) {
				if (!node || !isAccordion(node.type) || !['expand', 'collapse'].includes(role)) return;
				const markup = window.prompt('Paste trusted SVG markup', String(node.settings?.[role + 'IconSvg'] || ''));
				if (markup === null) return;
				const sanitized = sanitizeAccordionSvgMarkup(markup);
				if (!sanitized) {
					showSaveToast('error', 'SVG tidak valid atau mengandung markup yang tidak didukung.');
					return;
				}
				node.settings[role + 'IconSvg'] = sanitized;
				node.settings[role + 'IconSource'] = 'svg';
			}
			function chooseTabsItemSvg(itemId, node = selectedNode.value) {
				if (!node || !isTabs(node.type)) return;
				const item = tabsItemsForNode(node).find((entry) => String(entry.id) === String(itemId));
				if (!item) return;
				const markup = window.prompt('Paste trusted SVG markup', String(item.iconSvg || ''));
				if (markup === null) return;
				const sanitized = sanitizeAccordionSvgMarkup(markup);
				if (!sanitized) {
					showSaveToast('error', 'SVG tidak valid atau mengandung markup yang tidak didukung.');
					return;
				}
				item.iconSvg = sanitized;
				item.iconSource = 'svg';
				item.iconClass = '';
			}
			function chooseSocialIconSvg(itemId, node = selectedNode.value) {
				if (!node || !hasModuleCapability(node.type, 'social-icon-items')) return;
				const item = (Array.isArray(node.settings?.items) ? node.settings.items : []).find((entry) => String(entry.id) === String(itemId));
				if (!item) return;
				const markup = window.prompt('Paste trusted SVG markup', String(item.iconSvg || ''));
				if (markup === null) return;
				const sanitized = sanitizeAccordionSvgMarkup(markup);
				if (!sanitized) {
					showSaveToast('error', 'SVG tidak valid atau mengandung markup yang tidak didukung.');
					return;
				}
				item.iconSvg = sanitized;
				item.iconSource = 'svg';
				item.iconClass = '';
			}
			function chooseAlertIconSvg(node = selectedNode.value) {
				if (!node || !hasModuleCapability(node.type, 'dismiss-icon')) return;
				const markup = window.prompt('Paste trusted SVG markup', String(node.settings?.dismissIconSvg || ''));
				if (markup === null) return;
				const sanitized = sanitizeAccordionSvgMarkup(markup);
				if (!sanitized) {
					showSaveToast('error', 'SVG tidak valid atau mengandung markup yang tidak didukung.');
					return;
				}
				node.settings.dismissIconSvg = sanitized;
				node.settings.dismissIconSource = 'svg';
				node.settings.dismissIconClass = '';
			}
			function chooseRatingSvg(node = selectedNode.value) {
				if (!node || !hasModuleCapability(node.type, 'rating-icon')) return;
				const markup = window.prompt('Paste trusted SVG markup', String(node.settings?.iconSvg || ''));
				if (markup === null) return;
				const sanitized = sanitizeAccordionSvgMarkup(markup);
				if (!sanitized) {
					showSaveToast('error', 'SVG tidak valid atau mengandung markup yang tidak didukung.');
					return;
				}
				node.settings.iconSvg = sanitized;
				node.settings.iconSource = 'svg';
				node.settings.iconClass = '';
			}
			function chooseProIconSvg(targetKey, itemId = '', node = selectedNode.value) {
				const target = resolveProIconTarget(targetKey, itemId, node);
				if (!target) return;
				const svgKey = target.prefix + 'Svg';
				const markup = window.prompt('Paste trusted SVG markup', String(target.entry[svgKey] || ''));
				if (markup === null) return;
				const sanitized = sanitizeAccordionSvgMarkup(markup);
				if (!sanitized) {
					showSaveToast('error', 'SVG tidak valid atau mengandung markup yang tidak didukung.');
					return;
				}
				target.entry[svgKey] = sanitized;
				target.entry[target.prefix + 'Source'] = 'svg';
				target.entry[target.prefix + 'Class'] = '';
			}
			function chooseImageCarouselArrowSvg(settingKey, node = selectedNode.value) {
				if (!node || !hasModuleCapability(node.type, 'carousel-arrow-icons') || !['previousArrowIcon', 'nextArrowIcon'].includes(settingKey)) return;
				const markup = window.prompt('Paste trusted SVG markup', String(node.settings?.[settingKey + 'Svg'] || ''));
				if (markup === null) return;
				const sanitized = sanitizeAccordionSvgMarkup(markup);
				if (!sanitized) {
					showSaveToast('error', 'SVG tidak valid atau mengandung markup yang tidak didukung.');
					return;
				}
				node.settings[settingKey + 'Svg'] = sanitized;
				node.settings[settingKey + 'Source'] = 'svg';
			}
			function chooseButtonSvg(node = selectedNode.value) {
				if (!node || !hasModuleCapability(node.type, 'primary-icon')) return;
				const markup = window.prompt('Paste trusted SVG markup', String(node.settings?.iconSvg || ''));
				if (markup === null) return;
				const sanitized = sanitizeAccordionSvgMarkup(markup);
				if (!sanitized) {
					showSaveToast('error', 'SVG tidak valid atau mengandung markup yang tidak didukung.');
					return;
				}
				if (!node.settings || typeof node.settings !== 'object') node.settings = {};
				node.settings.iconSvg = sanitized;
				node.settings.iconSource = 'svg';
				node.settings.iconClass = '';
			}
			function accordionStateKey(base, state = accordionStyleState.value) {
				const safeState = ['normal', 'hover', 'active'].includes(state) ? state : 'normal';
				return base + safeState.charAt(0).toUpperCase() + safeState.slice(1);
			}
			function activeResponsiveKey(base) {
				return responsiveKey(base, normalizeResponsiveDevice(responsiveDevice.value));
			}
			function getResponsiveSettingForDevice(settings, base, device = 'desktop', fallback = '') {
				if (!settings) return fallback;
				const safeDevice = (device === 'tablet' || device === 'mobile') ? device : 'desktop';
				const key = responsiveKey(base, safeDevice);
				const value = settings[key];
				if (safeDevice !== 'desktop' && (value === '' || value === null || value === undefined)) {
					const desktopValue = settings[base];
					return (desktopValue === '' || desktopValue === null || desktopValue === undefined) ? fallback : desktopValue;
				}
				if (value === '' || value === null || value === undefined) return fallback;
				return value;
			}
			function getResponsiveSetting(settings, base, fallback = '') {
				if (!settings) return fallback;
				return getResponsiveSettingForDevice(settings, base, normalizeResponsiveDevice(responsiveDevice.value), fallback);
			}
			function setResponsiveSetting(settings, base, value) {
				if (!settings) return;
				settings[activeResponsiveKey(base)] = value;
			}
			function containerResponsiveValue(settings, base, fallback = '') {
				return getResponsiveSetting(settings, base, fallback);
			}
			function setContainerResponsiveSetting(settings, base, value) {
				setResponsiveSetting(settings, base, value);
			}
			function syncResponsiveSides(settings, base, side, linked) {
				if (!linked) return;
				const sourceKey = activeResponsiveKey(base + side);
				const value = settings[sourceKey];
				['Top', 'Right', 'Bottom', 'Left'].forEach(targetSide => {
					if (targetSide !== side) settings[activeResponsiveKey(base + targetSide)] = value;
				});
			}
			function syncGridGap(settings, source) {
				if (!settings.gapLinked) return;
				if (source === 'columnGap') settings[activeResponsiveKey('rowGap')] = settings[activeResponsiveKey('columnGap')];
				if (source === 'rowGap') settings[activeResponsiveKey('columnGap')] = settings[activeResponsiveKey('rowGap')];
			}
			function parseNumberUnit(raw, fallbackUnit, allowedUnits) {
				const out = String(raw == null ? '' : raw).trim();
				if (!out || out.toLowerCase() === 'auto') {
					return { value: '', unit: fallbackUnit };
				}
				const match = out.match(/^(-?\d+(?:\.\d+)?)([a-z%]*)$/i);
				if (!match) {
					return { value: '', unit: fallbackUnit };
				}
				const value = Number(match[1]);
				const parsedUnit = (match[2] || fallbackUnit).toLowerCase();
				const unit = allowedUnits.includes(parsedUnit) ? parsedUnit : fallbackUnit;
				return { value, unit };
			}
			function toSizeToken(value, unit, emptyValue = 'auto') {
				const num = Number(value);
				if (!Number.isFinite(num) || num <= 0) return emptyValue;
				return String(num) + unit;
			}
			function setContainerResizeOverlay(visible, text = '', x = 0, y = 0) {
				containerResizeOverlay.value = { visible, text, x, y };
			}
			function containerWidthSource(node) {
				if (!node || !node.settings) return '';
				const s = node.settings;
				const boxedMode = s.contentWidth === 'boxed';
				return boxedMode ? getResponsiveSetting(s, 'maxWidth', '') : getResponsiveSetting(s, 'containerWidth', '');
			}
			const sizeControlUnits = ['px', 'pt', 'em', 'rem', '%'];
			const videoAspectRatioOptions = [
				{ value: '16/9', label: '16:9 (Widescreen)' },
				{ value: '4/3', label: '4:3 (Standard)' },
				{ value: '1/1', label: '1:1 (Square)' },
				{ value: '3/2', label: '3:2 (Photo)' },
				{ value: '21/9', label: '21:9 (Ultrawide)' },
				{ value: '9/16', label: '9:16 (Vertical)' },
				{ value: '4/5', label: '4:5 (Portrait)' },
			];
			const videoAspectRatioValues = new Set(videoAspectRatioOptions.map((option) => option.value));
			function normalizeVideoAspectRatio(value) {
				const ratio = String(value || '').trim();
				return videoAspectRatioValues.has(ratio) ? ratio : '16/9';
			}
			function videoAspectRatioValue(node) {
				if (!node || !node.settings) return '16/9';
				return normalizeVideoAspectRatio(getResponsiveSetting(node.settings, 'ratio', node.settings.ratio || '16/9'));
			}
			function setVideoAspectRatioValue(node, value) {
				if (!node || !node.settings) return;
				setResponsiveSetting(node.settings, 'ratio', normalizeVideoAspectRatio(value));
			}
			const videoSourceOptions = [
				{ value: 'youtube', label: 'YouTube' },
				{ value: 'vimeo', label: 'Vimeo' },
				{ value: 'dailymotion', label: 'Dailymotion' },
				{ value: 'self_hosted', label: 'Self Hosted' },
				{ value: 'videopress', label: 'VideoPress' },
			];
			const videoSuggestedVideoOptions = [
				{ value: 'current_channel', label: 'Current Video Channel' },
				{ value: 'any_video', label: 'Any Video' },
			];
			const videoPreloadOptions = [
				{ value: 'metadata', label: 'Metadata' },
				{ value: 'auto', label: 'Auto' },
				{ value: 'none', label: 'None' },
			];
			const videoToggleOptionsBySource = {
				youtube: [
					{ key: 'autoplay', label: 'Autoplay', state: 'on_off' },
					{ key: 'mute', label: 'Mute', state: 'on_off' },
					{ key: 'loop', label: 'Loop', state: 'on_off' },
					{ key: 'playerControls', label: 'Player Controls', state: 'show_hide' },
					{ key: 'captions', label: 'Captions', state: 'on_off' },
					{ key: 'privacyMode', label: 'Privacy Mode', state: 'on_off' },
					{ key: 'lazyLoad', label: 'Lazy Load', state: 'on_off' },
				],
				vimeo: [
					{ key: 'autoplay', label: 'Autoplay', state: 'on_off' },
					{ key: 'mute', label: 'Mute', state: 'on_off' },
					{ key: 'loop', label: 'Loop', state: 'on_off' },
					{ key: 'privacyMode', label: 'Privacy Mode', state: 'on_off' },
					{ key: 'introTitle', label: 'Intro Title', state: 'show_hide' },
					{ key: 'introPortrait', label: 'Intro Portrait', state: 'show_hide' },
					{ key: 'introByline', label: 'Intro Byline', state: 'show_hide' },
				],
				dailymotion: [
					{ key: 'autoplay', label: 'Autoplay', state: 'on_off' },
					{ key: 'mute', label: 'Mute', state: 'on_off' },
					{ key: 'playerControls', label: 'Player Controls', state: 'show_hide' },
					{ key: 'videoInfo', label: 'Video Info', state: 'show_hide' },
					{ key: 'logo', label: 'Logo', state: 'show_hide' },
				],
				self_hosted: [
					{ key: 'autoplay', label: 'Autoplay', state: 'on_off' },
					{ key: 'mute', label: 'Mute', state: 'on_off' },
					{ key: 'loop', label: 'Loop', state: 'on_off' },
					{ key: 'playerControls', label: 'Player Controls', state: 'show_hide' },
					{ key: 'downloadButton', label: 'Download Button', state: 'show_hide' },
				],
				videopress: [
					{ key: 'autoplay', label: 'Autoplay', state: 'on_off' },
					{ key: 'mute', label: 'Mute', state: 'on_off' },
					{ key: 'loop', label: 'Loop', state: 'on_off' },
					{ key: 'playerControls', label: 'Player Controls', state: 'show_hide' },
				],
			};
			function normalizeVideoNodeSettings(node) {
				if (!node?.settings || typeof node.settings !== 'object') return;
				const definition = moduleDefinition(node.type);
				if (typeof definition?.normalize !== 'function') return;
				const settings = node.settings;
				const normalized = definition.normalize({ ...node, settings: { ...settings } });
				const nextSettings = normalized?.settings || {};
				Object.keys(settings).forEach((key) => delete settings[key]);
				Object.assign(settings, nextSettings);
			}
			function videoCurrentSource(node) {
				return normalizeVideoSourceType(node?.settings?.sourceType);
			}
			function setVideoSourceType(node, value) {
				if (!node || !node.settings) return;
				node.settings.sourceType = normalizeVideoSourceType(value);
				normalizeVideoNodeSettings(node);
			}
			function videoLinkField(node) {
				const source = videoCurrentSource(node);
				if (source === 'youtube') return { key: 'youtubeUrl', label: 'Link', placeholder: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' };
				if (source === 'vimeo') return { key: 'vimeoUrl', label: 'Link', placeholder: 'https://vimeo.com/235215203' };
				if (source === 'dailymotion') return { key: 'dailymotionUrl', label: 'Link', placeholder: 'https://www.dailymotion.com/video/x84sh87' };
				if (isHostedVideoSourceType(source) && node?.settings?.externalUrl) {
					return { key: 'fileUrl', label: 'External URL', placeholder: 'https://example.com/video.mp4' };
				}
				return null;
			}
			function videoUsesHostedPicker(node) {
				return isHostedVideoSourceType(videoCurrentSource(node));
			}
			function videoShowsEndTime(node) {
				const source = videoCurrentSource(node);
				return source === 'youtube' || source === 'self_hosted';
			}
			function videoShowsPoster(node) {
				return videoCurrentSource(node) === 'self_hosted';
			}
			function videoShowsOverlay(node) {
				const source = videoCurrentSource(node);
				return source === 'youtube' || source === 'vimeo' || source === 'dailymotion' || source === 'self_hosted' || source === 'videopress';
			}
			function videoUsesControlsColor(node) {
				const source = videoCurrentSource(node);
				return source === 'vimeo' || source === 'dailymotion';
			}
			function videoToggleOptions(node) {
				return videoToggleOptionsBySource[videoCurrentSource(node)] || videoToggleOptionsBySource.youtube;
			}
			function videoSelectOptions(node) {
				const source = videoCurrentSource(node);
				if (source === 'youtube') {
					return [
						{ key: 'suggestedVideos', label: 'Suggested Videos', options: videoSuggestedVideoOptions },
					];
				}
				if (source === 'self_hosted') {
					return [
						{ key: 'preload', label: 'Preload', options: videoPreloadOptions },
					];
				}
				return [];
			}
			function videoToggleStateLabel(option, value) {
				if (option?.state === 'show_hide') return value ? 'Show' : 'Hide';
				return value ? 'On' : 'Off';
			}
			const spacingControlUnits = ['px', '%', 'em', 'rem', 'vw'];
			const sizeControlLegacyUnits = ['px', 'pt', 'em', 'rem', '%', 'vw'];
			const spacingSides = ['Top', 'Right', 'Bottom', 'Left'];
			function normalizeSpacingUnit(unit) {
				const safe = String(unit || '').trim().toLowerCase();
				return spacingControlUnits.includes(safe) ? safe : 'px';
			}
			function spacingRawUnit(node, base) {
				if (!node || !node.settings) return '';
				return String(getResponsiveSetting(node.settings, base + 'Unit', '') || '').trim().toLowerCase();
			}
			function spacingUnit(node, base) {
				if (!node || !node.settings) return 'px';
				const rawUnit = spacingRawUnit(node, base);
				if (rawUnit !== '') return normalizeSpacingUnit(rawUnit);
				for (const side of spacingSides) {
					const parsed = parseNumberUnit(getResponsiveSetting(node.settings, base + side, ''), 'px', spacingControlUnits);
					if (parsed.value !== '') return normalizeSpacingUnit(parsed.unit);
				}
				return 'px';
			}
			function spacingToken(value, unit) {
				const raw = String(value ?? '').trim();
				if (raw === '') return '';
				const num = Number(raw);
				if (!Number.isFinite(num)) return '';
				return String(num) + normalizeSpacingUnit(unit);
			}
			function spacingSideValue(node, base, side) {
				if (!node || !node.settings) return '';
				const parsed = parseNumberUnit(getResponsiveSetting(node.settings, base + side, ''), spacingUnit(node, base), spacingControlUnits);
				return parsed.value === '' ? '' : parsed.value;
			}
			function setSpacingSideValue(node, base, side, value) {
				if (!node || !node.settings) return;
				const token = spacingToken(value, spacingUnit(node, base));
				setResponsiveSetting(node.settings, base + side, token);
				if (node.settings[base + 'Linked']) {
					spacingSides.forEach((targetSide) => {
						if (targetSide !== side) setResponsiveSetting(node.settings, base + targetSide, token);
					});
				}
			}
			function onSpacingSideInput(node, base, side, event) {
				if (!event || !event.target) return;
				setSpacingSideValue(node, base, side, event.target.value);
				nextTick(() => {
					event.target.value = String(spacingSideValue(node, base, side));
				});
			}
			function setSpacingUnit(node, base, unit) {
				if (!node || !node.settings) return;
				const safe = normalizeSpacingUnit(unit);
				const currentValues = {};
				spacingSides.forEach((side) => {
					currentValues[side] = spacingSideValue(node, base, side);
				});
				setResponsiveSetting(node.settings, base + 'Unit', safe);
				spacingSides.forEach((side) => {
					if (currentValues[side] !== '') {
						setResponsiveSetting(node.settings, base + side, spacingToken(currentValues[side], safe));
					}
				});
			}
			function sizeControlMaxForUnit(unit) {
				if (unit === '%' || unit === 'vw') return 100;
				if (unit === 'em' || unit === 'rem') return 30;
				if (unit === 'pt') return 720;
				if (unit === 'deg') return 360;
				return 1600;
			}
			function sizeControlStepForUnit(unit) {
				return unit === 'em' || unit === 'rem' ? 0.1 : 1;
			}
			function sizeControlSource(node, base, fallback = '') {
				if (!node || !node.settings) return fallback;
				return getResponsiveSetting(node.settings, base, node.settings[base] || fallback);
			}
			function sizeControlParsed(node, base, fallback = '', fallbackUnit = 'px', allowedUnits = sizeControlUnits) {
				return parseNumberUnit(sizeControlSource(node, base, fallback), fallbackUnit, allowedUnits);
			}
			function normalizedSizeControlValue(value, unit, emptyValue = '') {
				if (value === '' || value === null || value === undefined) return emptyValue;
				const num = Number(value);
				if (!Number.isFinite(num)) return emptyValue;
				return clamp(num, 0, sizeControlMaxForUnit(unit));
			}
			function sizeControlAllowedUnits(options = {}) {
				const requested = Array.isArray(options.allowedUnits)
					? options.allowedUnits.map((unit) => String(unit || '').trim().toLowerCase()).filter(Boolean)
					: [];
				return requested.length ? [...new Set(requested)] : sizeControlUnits;
			}
			function sizeControlFallbackUnit(options = {}, allowedUnits = sizeControlUnits) {
				const requested = String(options.fallbackUnit || '').trim().toLowerCase();
				return allowedUnits.includes(requested) ? requested : (allowedUnits[0] || 'px');
			}
			function sizeControlDisplayValue(node, base, fallback = '', options = {}) {
				const allowedUnits = sizeControlAllowedUnits(options);
				const fallbackUnit = sizeControlFallbackUnit(options, allowedUnits);
				const parsed = sizeControlParsed(
					node,
					base,
					fallback,
					fallbackUnit,
					allowedUnits
				);
				if (parsed.value === '') return '';
				return normalizedSizeControlValue(parsed.value, parsed.unit, '');
			}
			function sizeControlUnit(node, base, fallback = '', options = {}) {
				const allowedUnits = sizeControlAllowedUnits(options);
				const fallbackUnit = sizeControlFallbackUnit(options, allowedUnits);
				const parsed = sizeControlParsed(
					node,
					base,
					fallback,
					fallbackUnit,
					allowedUnits
				);
				return allowedUnits.includes(parsed.unit) ? parsed.unit : fallbackUnit;
			}
			function sizeControlMax(node, base, fallback = '', options = {}) {
				return sizeControlMaxForUnit(sizeControlUnit(node, base, fallback, options));
			}
			function sizeControlStep(node, base, fallback = '', options = {}) {
				return sizeControlStepForUnit(sizeControlUnit(node, base, fallback, options));
			}
			function sizeControlToken(value, unit, emptyToken = 'auto') {
				if (value === '' || value === null || value === undefined) return emptyToken;
				const num = Number(value);
				if (!Number.isFinite(num)) return emptyToken;
				if (num <= 0) return '0' + unit;
				return String(num) + unit;
			}
			function setSizeControlValue(node, base, next, options = {}) {
				if (!node || !node.settings) return;
				const allowEmpty = !!options.allowEmpty;
				const emptyToken = options.emptyToken || 'auto';
				const raw = String(next ?? '').trim();
				if (allowEmpty && raw === '') {
					setResponsiveSetting(node.settings, base, emptyToken);
					return;
				}
				const unit = sizeControlUnit(node, base, options.fallback || '', options);
				const value = normalizedSizeControlValue(raw, unit, allowEmpty ? '' : 0);
				if (allowEmpty && value === '') {
					setResponsiveSetting(node.settings, base, emptyToken);
					return;
				}
				setResponsiveSetting(node.settings, base, sizeControlToken(value, unit, emptyToken));
			}
			function onSizeControlInput(node, base, event, options = {}) {
				if (!event || !event.target) return;
				setSizeControlValue(node, base, event.target.value, options);
				nextTick(() => {
					event.target.value = String(sizeControlDisplayValue(node, base, options.fallback || '', options));
				});
			}
			function setSizeControlUnit(node, base, unit, options = {}) {
				if (!node || !node.settings) return;
				const allowedUnits = sizeControlAllowedUnits(options);
				const fallbackUnit = sizeControlFallbackUnit(options, allowedUnits);
				const safe = allowedUnits.includes(unit) ? unit : fallbackUnit;
				const current = sizeControlDisplayValue(node, base, options.fallback || '', options);
				if (current === '' && options.allowEmpty) {
					setResponsiveSetting(node.settings, base, options.emptyToken || 'auto');
					return;
				}
				const value = normalizedSizeControlValue(current, safe, options.allowEmpty ? '' : 0);
				setResponsiveSetting(node.settings, base, sizeControlToken(value, safe, options.emptyToken || 'auto'));
			}
			function accordionResponsiveSource(node, key, fallback = '') {
				const settings = node?.settings;
				if (!settings) return fallback;
				let source = settings[key];
				if ((source === '' || source == null) && /(?:Tablet|Mobile)$/.test(key)) {
					source = settings[key.replace(/(?:Tablet|Mobile)$/, '')];
				}
				return source === '' || source == null ? fallback : source;
			}
			function accordionDimensionParsed(node, key, fallback = '0px') {
				const source = accordionResponsiveSource(node, key, fallback);
				const fallbackUnit = parseNumberUnit(fallback, 'px', sizeControlUnits).unit || 'px';
				return parseNumberUnit(source, fallbackUnit, sizeControlUnits);
			}
			function accordionDimensionUnit(node, key, fallback = '0px') {
				const parsed = accordionDimensionParsed(node, key, fallback);
				return sizeControlUnits.includes(parsed.unit) ? parsed.unit : 'px';
			}
			function accordionDimensionValue(node, key, fallback = '0px') {
				const parsed = accordionDimensionParsed(node, key, fallback);
				return parsed.value === '' ? 0 : normalizedSizeControlValue(parsed.value, parsed.unit, 0);
			}
			function accordionDimensionMax(node, key, fallback = '0px') {
				return sizeControlMaxForUnit(accordionDimensionUnit(node, key, fallback));
			}
			function accordionDimensionStep(node, key, fallback = '0px') {
				return sizeControlStepForUnit(accordionDimensionUnit(node, key, fallback));
			}
			function onAccordionDimensionInput(node, key, event, fallback = '0px') {
				if (!node?.settings || !event?.target) return;
				const unit = accordionDimensionUnit(node, key, fallback);
				const value = normalizedSizeControlValue(event.target.value, unit, 0);
				node.settings[key] = sizeControlToken(value, unit, '0' + unit);
			}
			function setAccordionDimensionUnit(node, key, unit, fallback = '0px') {
				if (!node?.settings) return;
				const safeUnit = sizeControlUnits.includes(unit) ? unit : 'px';
				const value = normalizedSizeControlValue(accordionDimensionValue(node, key, fallback), safeUnit, 0);
				node.settings[key] = sizeControlToken(value, safeUnit, '0' + safeUnit);
			}
			function accordionBoxTokens(node, key, fallback = '0px') {
				const source = String(accordionResponsiveSource(node, key, fallback)).trim() || fallback;
				const raw = source.split(/\s+/).slice(0, 4);
				const expanded = raw.length === 1
					? [raw[0], raw[0], raw[0], raw[0]]
					: (raw.length === 2
						? [raw[0], raw[1], raw[0], raw[1]]
						: (raw.length === 3 ? [raw[0], raw[1], raw[2], raw[1]] : raw));
				return expanded.map((token) => parseNumberUnit(token, 'px', sizeControlUnits));
			}
			function accordionBoxUnit(node, key, fallback = '0px') {
				const unit = accordionBoxTokens(node, key, fallback)[0]?.unit;
				return sizeControlUnits.includes(unit) ? unit : 'px';
			}
			function accordionBoxSideValue(node, key, sideIndex, fallback = '0px') {
				const parsed = accordionBoxTokens(node, key, fallback)[sideIndex] || { value: 0, unit: 'px' };
				return parsed.value === '' ? 0 : normalizedSizeControlValue(parsed.value, parsed.unit, 0);
			}
			function accordionBoxLinked(key) {
				return accordionBoxLinks.value[key] !== false;
			}
			function toggleAccordionBoxLink(key) {
				accordionBoxLinks.value = { ...accordionBoxLinks.value, [key]: !accordionBoxLinked(key) };
			}
			function writeAccordionBox(node, key, values, unit) {
				if (!node?.settings) return;
				node.settings[key] = values.map((value) => sizeControlToken(value, unit, '0' + unit)).join(' ');
			}
			function onAccordionBoxSideInput(node, key, sideIndex, event, fallback = '0px') {
				if (!node?.settings || !event?.target) return;
				const unit = accordionBoxUnit(node, key, fallback);
				const value = normalizedSizeControlValue(event.target.value, unit, 0);
				const values = [0, 1, 2, 3].map((index) => accordionBoxSideValue(node, key, index, fallback));
				if (accordionBoxLinked(key)) values.fill(value);
				else values[sideIndex] = value;
				writeAccordionBox(node, key, values, unit);
			}
			function setAccordionBoxUnit(node, key, unit, fallback = '0px') {
				const safeUnit = sizeControlUnits.includes(unit) ? unit : 'px';
				const values = [0, 1, 2, 3].map((index) => accordionBoxSideValue(node, key, index, fallback));
				writeAccordionBox(node, key, values, safeUnit);
			}
			const containerWidthUnits = sizeControlLegacyUnits;
			function containerWidthMaxForUnit(unit) {
				return sizeControlMaxForUnit(unit);
			}
			function containerWidthValue(node) {
				const parsed = parseNumberUnit(containerWidthSource(node), '%', containerWidthUnits);
				if (parsed.value === '') return 100;
				return normalizedContainerWidthValue(parsed.value, parsed.unit);
			}
			function containerWidthUnit(node) {
				const parsed = parseNumberUnit(containerWidthSource(node), '%', containerWidthUnits);
				return sizeControlUnits.includes(parsed.unit) ? parsed.unit : '%';
			}
			function containerWidthMax(node) {
				return containerWidthMaxForUnit(containerWidthUnit(node));
			}
			function containerWidthStep(node) {
				return sizeControlStepForUnit(containerWidthUnit(node));
			}
			function normalizedContainerWidthValue(value, unit) {
				const num = Number(value);
				if (!Number.isFinite(num)) return '';
				return clamp(num, 0, containerWidthMaxForUnit(unit));
			}
			function containerWidthToken(value, unit, emptyValue) {
				return toSizeToken(normalizedContainerWidthValue(value, unit), unit, emptyValue);
			}
			function setContainerWidthValue(node, next) {
				if (!node || !node.settings) return;
				const s = node.settings;
				const unit = containerWidthUnit(node);
				const token = containerWidthToken(next, unit, s.contentWidth === 'boxed' ? 'auto' : '100%');
				if (s.contentWidth === 'boxed') setResponsiveSetting(s, 'maxWidth', token);
				else setResponsiveSetting(s, 'containerWidth', token);
			}
			function onContainerWidthInput(node, event) {
				if (!event || !event.target) return;
				setContainerWidthValue(node, event.target.value);
				nextTick(() => {
					event.target.value = String(containerWidthValue(node));
				});
			}
			function setContainerWidthUnit(node, unit) {
				if (!node || !node.settings) return;
				const safe = containerWidthUnits.includes(unit) ? unit : '%';
				const value = normalizedContainerWidthValue(containerWidthValue(node), safe);
				if (node.settings.contentWidth === 'boxed') {
					setResponsiveSetting(node.settings, 'maxWidth', containerWidthToken(value, safe, 'auto'));
				} else {
					setResponsiveSetting(node.settings, 'containerWidth', containerWidthToken(value, safe, '100%'));
				}
			}
			function onContainerContentWidthChange(node) {
				if (!node || !node.settings) return;
				const s = node.settings;
				if (s.contentWidth === 'boxed') {
					const maxWidth = getResponsiveSetting(s, 'maxWidth', '');
					if (!maxWidth || String(maxWidth).trim() === '') {
						setResponsiveSetting(s, 'maxWidth', getResponsiveSetting(s, 'containerWidth', '100%') || '100%');
					}
					return;
				}
				const containerWidth = getResponsiveSetting(s, 'containerWidth', '');
				if (!containerWidth || String(containerWidth).trim() === '' || containerWidth === 'auto') {
					const maxWidth = getResponsiveSetting(s, 'maxWidth', '');
					setResponsiveSetting(s, 'containerWidth', (maxWidth && maxWidth !== 'auto') ? maxWidth : '100%');
				}
			}
			const shapeDividerTypeOptions = [
				{ value: 'none', label: 'None' },
				{ value: 'mountains', label: 'Mountains' },
				{ value: 'drops', label: 'Drops' },
				{ value: 'clouds', label: 'Clouds' },
				{ value: 'zigzag', label: 'Zigzag' },
				{ value: 'pyramids', label: 'Pyramids' },
				{ value: 'triangle', label: 'Triangle' },
				{ value: 'triangle-asymmetrical', label: 'Triangle Asymmetrical' },
				{ value: 'tilt', label: 'Tilt' },
				{ value: 'opacity-tilt', label: 'Tilt Opacity' },
				{ value: 'opacity-fan', label: 'Fan Opacity' },
				{ value: 'curve', label: 'Curve' },
				{ value: 'curve-asymmetrical', label: 'Curve Asymmetrical' },
				{ value: 'waves', label: 'Waves' },
				{ value: 'wave-brush', label: 'Waves Brush' },
				{ value: 'waves-pattern', label: 'Waves Pattern' },
				{ value: 'arrow', label: 'Arrow' },
				{ value: 'split', label: 'Split' },
				{ value: 'book', label: 'Book' },
			];
			const shapeDividerWidthTypes = new Set(['mountains', 'zigzag', 'pyramids', 'triangle', 'triangle-asymmetrical', 'opacity-tilt', 'opacity-fan', 'curve', 'curve-asymmetrical', 'waves', 'wave-brush', 'waves-pattern', 'arrow', 'split', 'book']);
			const shapeDividerFlipTypes = new Set(['mountains', 'drops', 'clouds', 'pyramids', 'triangle-asymmetrical', 'tilt', 'opacity-tilt', 'curve-asymmetrical', 'waves', 'wave-brush', 'waves-pattern']);
			const shapeDividerInvertTypes = new Set(['drops', 'clouds', 'pyramids', 'triangle', 'triangle-asymmetrical', 'curve', 'curve-asymmetrical', 'waves', 'arrow', 'split', 'book']);
			function normalizeShapeDividerType(type) {
				const raw = String(type || 'none').trim();
				if (!raw || raw === 'none') return 'none';
				if (raw === 'tilt-opacity') return 'opacity-tilt';
				if (raw === 'fan-opacity') return 'opacity-fan';
				if (raw === 'waves-brush') return 'wave-brush';
				return raw;
			}
			function shapeDividerPrefix(node) {
				const side = node?.settings?.shapeDividerSide === 'bottom' ? 'Bottom' : 'Top';
				return 'shapeDivider' + side;
			}
			function shapeDividerSetting(node, suffix, fallback = '') {
				if (!node || !node.settings) return fallback;
				const key = shapeDividerPrefix(node) + suffix;
				const value = node.settings[key];
				return value === '' || value === null || value === undefined ? fallback : value;
			}
			function setShapeDividerSetting(node, suffix, value) {
				if (!node || !node.settings) return;
				node.settings[shapeDividerPrefix(node) + suffix] = value;
			}
			function shapeDividerActiveType(node) {
				return normalizeShapeDividerType(shapeDividerSetting(node, 'Type', 'none'));
			}
			function shapeDividerHasWidth(node) {
				return shapeDividerWidthTypes.has(shapeDividerActiveType(node));
			}
			function shapeDividerHasFlip(node) {
				return shapeDividerFlipTypes.has(shapeDividerActiveType(node));
			}
			function shapeDividerHasInvert(node) {
				return shapeDividerInvertTypes.has(shapeDividerActiveType(node));
			}
			function shapeDividerWidthValue(node) {
				const parsed = parseNumberUnit(shapeDividerSetting(node, 'Width', '100%'), '%', ['%']);
				return parsed.value === '' ? 100 : clamp(Number(parsed.value) || 0, 0, 300);
			}
			function shapeDividerWidthUnit() {
				return '%';
			}
			function setShapeDividerWidthValue(node, next) {
				const value = clamp(Number(next) || 0, 0, 300);
				setShapeDividerSetting(node, 'Width', value + '%');
			}
			function setShapeDividerWidthUnit(node) {
				setShapeDividerWidthValue(node, shapeDividerWidthValue(node));
			}
			function shapeDividerHeightValue(node) {
				const parsed = parseNumberUnit(shapeDividerSetting(node, 'Height', '60px'), 'px', ['px']);
				return parsed.value === '' ? 60 : clamp(Number(parsed.value) || 0, 0, 500);
			}
			function shapeDividerHeightUnit() {
				return 'px';
			}
			function setShapeDividerHeightValue(node, next) {
				const value = clamp(Number(next) || 0, 0, 500);
				setShapeDividerSetting(node, 'Height', value + 'px');
			}
			function setShapeDividerHeightUnit(node) {
				setShapeDividerHeightValue(node, shapeDividerHeightValue(node));
			}
			function minHeightValue(node) {
				if (!node || !node.settings) return '';
				const parsed = parseNumberUnit(getResponsiveSetting(node.settings, 'minHeight', ''), 'px', ['px', 'vh']);
				return parsed.value;
			}
			function minHeightUnit(node) {
				if (!node || !node.settings) return 'px';
				const parsed = parseNumberUnit(getResponsiveSetting(node.settings, 'minHeight', ''), 'px', ['px', 'vh']);
				return parsed.unit;
			}
			function setMinHeightValue(node, next) {
				if (!node || !node.settings) return;
				const unit = minHeightUnit(node);
				setResponsiveSetting(node.settings, 'minHeight', toSizeToken(next, unit, 'auto'));
			}
			function setMinHeightUnit(node, unit) {
				if (!node || !node.settings) return;
				const safe = ['px', 'vh'].includes(unit) ? unit : 'px';
				const value = minHeightValue(node);
				setResponsiveSetting(node.settings, 'minHeight', toSizeToken(value, safe, 'auto'));
			}
			const spacerHeightUnits = sizeControlUnits;
			function spacerHeightMaxForUnit(unit) {
				return sizeControlMaxForUnit(unit);
			}
			function spacerHeightSource(node) {
				if (!node || !node.settings) return '32px';
				return getResponsiveSetting(node.settings, 'height', node.settings.height || '32px');
			}
			function normalizedSpacerHeightValue(value, unit) {
				const num = Number(value);
				if (!Number.isFinite(num)) return 32;
				return clamp(num, 0, spacerHeightMaxForUnit(unit));
			}
			function spacerHeightValue(node) {
				const parsed = parseNumberUnit(spacerHeightSource(node), 'px', spacerHeightUnits);
				if (parsed.value === '') return 32;
				return normalizedSpacerHeightValue(parsed.value, parsed.unit);
			}
			function spacerHeightUnit(node) {
				const parsed = parseNumberUnit(spacerHeightSource(node), 'px', spacerHeightUnits);
				return parsed.unit;
			}
			function spacerHeightMax(node) {
				return spacerHeightMaxForUnit(spacerHeightUnit(node));
			}
			function spacerHeightStep(node) {
				return sizeControlStepForUnit(spacerHeightUnit(node));
			}
			function spacerHeightToken(value, unit) {
				const num = Number(value);
				if (!Number.isFinite(num)) return '32px';
				if (num <= 0) return '0' + unit;
				return String(num) + unit;
			}
			function setSpacerHeightValue(node, next) {
				if (!node || !node.settings) return;
				const unit = spacerHeightUnit(node);
				const value = normalizedSpacerHeightValue(next, unit);
				setResponsiveSetting(node.settings, 'height', spacerHeightToken(value, unit));
			}
			function onSpacerHeightInput(node, event) {
				if (!event || !event.target) return;
				setSpacerHeightValue(node, event.target.value);
				nextTick(() => {
					event.target.value = String(spacerHeightValue(node));
				});
			}
			function setSpacerHeightUnit(node, unit) {
				if (!node || !node.settings) return;
				const safe = spacerHeightUnits.includes(unit) ? unit : 'px';
				const value = normalizedSpacerHeightValue(spacerHeightValue(node), safe);
				setResponsiveSetting(node.settings, 'height', spacerHeightToken(value, safe));
			}
			function containerGridColumnsValue(node) {
				if (!node || !node.settings) return 1;
				const current = containerResponsiveValue(node.settings, 'gridColumns', node.settings.gridColumns || 3);
				return clamp(Number(current) || Number(node.settings.gridColumns) || 3, 1, 12);
			}
			function ensureNodeGridColumns(node) {
				if (!node || !node.settings) return [];
				if (isCont(node.type) && (node.settings.displayType || 'flex') === 'grid') {
					const slots = reconcileGridColumns(node, node.settings.gridColumns || 3, node.settings.gridRows || 1, () => uid('c'));
					reconcileGridColumnStyles(node, node.settings.gridColumns || 3);
					return slots;
				}
				if (isGrid(node.type)) {
					const slots = reconcileGridColumns(node, node.settings.columns || 3, node.settings.gridRows || 1, () => uid('c'));
					reconcileGridColumnStyles(node, node.settings.columns || 3);
					return slots;
				}
				return [];
			}
			function setContainerGridColumnsValue(node, next) {
				if (!node || !node.settings) return;
				const device = normalizeResponsiveDevice(responsiveDevice.value);
				const value = clamp(Number(next) || 1, 1, 12);
				node.settings[responsiveKey('gridColumns', device)] = value;
				if (device === 'desktop') ensureNodeGridColumns(node);
			}
			function containerGridRowsValue(node) {
				if (!node || !node.settings) return 1;
				const current = containerResponsiveValue(node.settings, 'gridRows', node.settings.gridRows || '1');
				return containerGridRowsCount(current);
			}
			function setContainerGridRowsValue(node, next) {
				if (!node || !node.settings) return;
				const value = clamp(Number(next) || 1, 1, 12);
				setContainerResponsiveSetting(node.settings, 'gridRows', String(value));
				if (normalizeResponsiveDevice(responsiveDevice.value) === 'desktop') ensureNodeGridColumns(node);
			}
			function gridColumnsValue(node) {
				if (!node || !node.settings) return 1;
				const current = getResponsiveSetting(node.settings, 'columns', node.settings.columns || 3);
				return clamp(Number(current) || Number(node.settings.columns) || 3, 1, 12);
			}
			function setGridColumnsValue(node, next) {
				if (!node || !node.settings || !isGrid(node.type)) return;
				const device = normalizeResponsiveDevice(responsiveDevice.value);
				node.settings[responsiveKey('columns', device)] = clamp(Number(next) || 1, 1, 12);
				if (device === 'desktop') ensureNodeGridColumns(node);
			}
			function gridRowsValue(node) {
				if (!node || !node.settings) return 1;
				return containerGridRowsCount(getResponsiveSetting(node.settings, 'gridRows', node.settings.gridRows || 1));
			}
			function setGridRowsValue(node, next) {
				if (!node || !node.settings || !isGrid(node.type)) return;
				const device = normalizeResponsiveDevice(responsiveDevice.value);
				node.settings[responsiveKey('gridRows', device)] = String(clamp(Number(next) || 1, 1, 12));
				if (device === 'desktop') ensureNodeGridColumns(node);
			}
			function syncContainerGap(settings, source) {
				if (!settings || !settings.containerGapLinked) return;
				if (source === 'column') setResponsiveSetting(settings, 'flexRowGap', getResponsiveSetting(settings, 'flexColumnGap', settings.flexColumnGap || ''));
				if (source === 'row') setResponsiveSetting(settings, 'flexColumnGap', getResponsiveSetting(settings, 'flexRowGap', settings.flexRowGap || ''));
				if (source === 'gridColumn') setResponsiveSetting(settings, 'gridRowGap', getResponsiveSetting(settings, 'gridColumnGap', settings.gridColumnGap || ''));
				if (source === 'gridRow') setResponsiveSetting(settings, 'gridColumnGap', getResponsiveSetting(settings, 'gridRowGap', settings.gridRowGap || ''));
			}
			function bgStateSuffix(node) {
				const state = String(node?.settings?.bgState || 'normal').toLowerCase();
				return state === 'hover' ? 'Hover' : '';
			}
			function bgStateKey(node, base) {
				return base + bgStateSuffix(node);
			}
			function setBgStateValue(node, base, value) {
				if (!node || !node.settings) return;
				node.settings[bgStateKey(node, base)] = value;
			}
			function initContainerHoverStyleState(node) {
				if (!node || !node.settings) return;
				const settings = node.settings;
				if (!settings.borderHoverInitialized) {
					settings.borderTypeHover = String(settings.borderType || 'none');
					settings.borderWidthHover = String(settings.borderWidth ?? '1');
					settings.borderColorHover = String(settings.borderColor || '#000000');
					settings.borderHoverInitialized = true;
				}
				if (!settings.shadowHoverInitialized) {
					settings.shadowEnabledHover = !!settings.shadowEnabled;
					settings.shadowHHover = String(settings.shadowH ?? '0');
					settings.shadowVHover = String(settings.shadowV ?? '0');
					settings.shadowBlurHover = String(settings.shadowBlur ?? '0');
					settings.shadowSpreadHover = String(settings.shadowSpread ?? '0');
					settings.shadowColorHover = String(settings.shadowColor || '#000000');
					settings.shadowOpacityHover = settings.shadowOpacity == null ? 0.3 : settings.shadowOpacity;
					settings.shadowHoverInitialized = true;
				}
			}
			function setBgState(node, state) {
				if (!node || !node.settings) return;
				node.settings.bgState = String(state || 'normal').toLowerCase() === 'hover' ? 'hover' : 'normal';
				if (node.settings.bgState === 'hover') {
					initContainerHoverStyleState(node);
				}
			}
			function isBgHoverState(node) {
				return bgStateSuffix(node) === 'Hover';
			}
			function setBgTypeForState(node, type) {
				if (!node || !node.settings) return;
				const key = bgStateKey(node, 'bgType');
				const current = String(node.settings[key] || 'none');
				const next = String(type || 'none');
				if (isBgHoverState(node) && current === next) {
					node.settings[key] = 'none';
					return;
				}
				node.settings[key] = next;
			}
			function setBgOverlayTypeForState(node, type) {
				if (!node || !node.settings) return;
				node.settings[bgStateKey(node, 'bgOverlayType')] = type;
			}
			function firstGapValue(...candidates) {
				for (const candidate of candidates) {
					const v = String(candidate == null ? '' : candidate).trim();
					if (v) return v;
				}
				return '';
			}
			function onContainerDisplayTypeChange(node) {
				if (!node || !isCont(node.type) || !node.settings) return;
				const s = node.settings;
				const dt = s.displayType || 'flex';

				if (dt === 'flex') {
					if (Array.isArray(node.columns) && node.columns.length) {
						restoreGridColumnsAsFlexChildren(
							node,
							() => makeNode(defaultContainerType()),
							(child) => seedResponsiveSettings(child.settings, true)
						);
					}
					const nextRow = firstGapValue(
						getResponsiveSetting(s, 'gridRowGap', ''),
						s.rowGap,
						getResponsiveSetting(s, 'gridColumnGap', ''),
						s.columnGap,
						s.gap,
						'0'
					);
					const nextCol = firstGapValue(
						getResponsiveSetting(s, 'gridColumnGap', ''),
						s.columnGap,
						getResponsiveSetting(s, 'gridRowGap', ''),
						s.rowGap,
						s.gap,
						nextRow,
						'0'
					);

					// Selalu sinkron saat switch mode agar user melihat value yang konsisten.
					setResponsiveSetting(s, 'flexRowGap', nextRow);
					setResponsiveSetting(s, 'flexColumnGap', nextCol);
					s.rowGap = nextRow;
					s.columnGap = nextCol;
					s.gap = nextRow === nextCol ? nextCol : '0';
					return;
				}

				if (dt === 'grid') {
					const nextRow = firstGapValue(
						getResponsiveSetting(s, 'flexRowGap', ''),
						s.rowGap,
						s.gap,
						getResponsiveSetting(s, 'flexColumnGap', ''),
						'10px'
					);
					const nextCol = firstGapValue(
						getResponsiveSetting(s, 'flexColumnGap', ''),
						s.columnGap,
						s.gap,
						getResponsiveSetting(s, 'flexRowGap', ''),
						nextRow,
						'10px'
					);

					// Selalu sinkron saat switch mode agar user melihat value yang konsisten.
					setResponsiveSetting(s, 'gridRowGap', nextRow);
					setResponsiveSetting(s, 'gridColumnGap', nextCol);
					s.rowGap = nextRow;
					s.columnGap = nextCol;
					ensureNodeGridColumns(node);
					moveLooseGridChildrenIntoColumns(node);
				}
			}
			watch(responsiveDevice, () => {
				closeWidthPreviewMenu();
			});
			watch(settingsTab, scheduleColorisInit);
			watch(
				() => [
					selectedType.value,
					selectedNode.value?.settings?.bgType,
					selectedNode.value?.settings?.bgOverlayType,
					selectedNode.value?.settings?.bgState,
					selectedNode.value?.settings?.shapeDividerTopType,
					selectedNode.value?.settings?.shapeDividerBottomType,
				],
				scheduleColorisInit
			);
			watch(selectedId, (nextId) => {
				const type = selectedNode.value?.type;
				settingsTab.value = type && !isCont(type) && !isGrid(type) ? 'content' : 'layout';
				if (!nextId || selectedGridColumnStyleTarget.value?.nodeId !== String(nextId)) clearGridColumnStyleTarget();
				nextTick(resetPropertiesPanelScroll);
				closeControlResponsiveMenu();
				closeWidthPreviewMenu();
				scheduleColorisInit();
			});

			// ── Remove / Dup ──────────────────────────────────────────────────
			function delFrom(nodes, id) {
				for (let i=0; i<nodes.length; i++) {
					if (nodes[i].id === id) { nodes.splice(i,1); return true; }
					const n = nodes[i];
					if (n.children && delFrom(n.children, id)) return true;
					if (n.columns) for (const column of n.columns) if (delFrom(column.children||[], id)) return true;
					if (n.tabItems) for (const item of n.tabItems) if (delFrom(item.children||[], id)) return true;
					if (n.accordionItems) for (const item of n.accordionItems) if (delFrom(item.children||[], id)) return true;
				}
				return false;
			}
			function childContainersFor(node) {
				return (Array.isArray(node && node.children) ? node.children : [])
					.filter((child) => child && isCont(child.type));
			}
			function nestedItemCount(node) {
				if (!node || typeof node !== 'object') return 0;
				let total = 0;
				const countNodes = (nodes) => {
					(Array.isArray(nodes) ? nodes : []).forEach((child) => {
						total += 1;
						countNodes(child && child.children);
						(Array.isArray(child && child.columns) ? child.columns : []).forEach((column) => countNodes(column && column.children));
						(Array.isArray(child && child.tabItems) ? child.tabItems : []).forEach((item) => countNodes(item && item.children));
						(Array.isArray(child && child.accordionItems) ? child.accordionItems : []).forEach((item) => countNodes(item && item.children));
					});
				};
				countNodes(node.children);
				(Array.isArray(node.columns) ? node.columns : []).forEach((column) => countNodes(column && column.children));
				(Array.isArray(node.tabItems) ? node.tabItems : []).forEach((item) => countNodes(item && item.children));
				(Array.isArray(node.accordionItems) ? node.accordionItems : []).forEach((item) => countNodes(item && item.children));
				return total;
			}
			function gridColumnTracks(node) {
				const impact = gridColumnTrackRemovalImpact(node, 0);
				return Array.from({ length: impact.columnCount }, (_, index) => {
					const currentImpact = gridColumnTrackRemovalImpact(node, index);
					return {
						index,
						label: 'Column ' + (index + 1),
						itemCount: currentImpact.itemCount,
						canRemove: currentImpact.canRemove,
						hasOverride: gridColumnTrackCells(node, index).some((cell) => cell.hasOverride),
					};
				});
			}
			function gridColumnTrackCells(node, trackIndex) {
				const columnCount = gridColumnCountForNode(node);
				const settings = node && node.settings && typeof node.settings === 'object' ? node.settings : {};
				const rawRows = String(settings.gridRows == null ? '' : settings.gridRows).trim().match(/^(\d+)/);
				const rowCount = Math.min(12, Math.max(1, Math.floor(Number(rawRows && rawRows[1]) || 1)));
				const safeTrackIndex = Math.min(columnCount - 1, Math.max(0, Math.floor(Number(trackIndex) || 0)));
				const columns = Array.isArray(node && node.columns) ? node.columns : [];

				return Array.from({ length: rowCount }, (_, rowIndex) => {
					const cellIndex = (rowIndex * columnCount) + safeTrackIndex;
					const cell = columns[cellIndex] && typeof columns[cellIndex] === 'object' ? columns[cellIndex] : { id: '', children: [] };
					const overrides = cell.styleOverrides && typeof cell.styleOverrides === 'object' ? cell.styleOverrides : {};
					return {
						rowIndex,
						cellIndex,
						label: 'Row ' + (rowIndex + 1),
						itemCount: Array.isArray(cell.children) ? cell.children.length : 0,
						hasOverride: Object.keys(overrides).length > 0,
						cell,
					};
				});
			}
			function clearGridColumnStyleTarget() {
				selectedGridColumnStyleTarget.value = null;
			}
			function selectGridColumnStyleTarget(node, trackIndex, cellIndex = -1) {
				if (!node || !node.id) return;
				const columnCount = gridColumnCountForNode(node);
				const safeTrackIndex = Math.min(columnCount - 1, Math.max(0, Math.floor(Number(trackIndex) || 0)));
				const safeCellIndex = Number.isFinite(Number(cellIndex)) && Number(cellIndex) >= 0 ? Math.floor(Number(cellIndex)) : -1;
				selectedGridColumnStyleTarget.value = { nodeId: String(node.id), trackIndex: safeTrackIndex, cellIndex: safeCellIndex };
				settingsTab.value = 'style';
				nextTick(() => {
					resetPropertiesPanelScroll();
					scheduleColorisInit();
				});
			}
			function gridColumnStyleTargetFor(node) {
				const target = selectedGridColumnStyleTarget.value;
				if (!node || !target || String(target.nodeId) !== String(node.id)) return null;
				return target;
			}
			function gridColumnStyleTargetLabel(node) {
				const target = gridColumnStyleTargetFor(node);
				if (!target) return '';
				const columnLabel = 'Column ' + (target.trackIndex + 1);
				return target.cellIndex >= 0 ? 'Cell Override — ' + columnLabel + ' / Row ' + (Math.floor(target.cellIndex / gridColumnCountForNode(node)) + 1) : 'Column Style — ' + columnLabel;
			}
			function gridColumnStyleTargetIsCell(node) {
				return !!(gridColumnStyleTargetFor(node) && gridColumnStyleTargetFor(node).cellIndex >= 0);
			}
			function gridColumnStyleTargetSettings(node) {
				const target = gridColumnStyleTargetFor(node);
				if (!target) return null;
				reconcileGridColumnStyles(node, gridColumnCountForNode(node));
				if (target.cellIndex >= 0) {
					const cell = Array.isArray(node.columns) ? node.columns[target.cellIndex] : null;
					if (!cell) return null;
					if (!cell.styleOverrides || typeof cell.styleOverrides !== 'object') cell.styleOverrides = {};
					return cell.styleOverrides;
				}
				return node.columnStyles[target.trackIndex] || null;
			}
			function gridColumnStyleValue(node, key) {
				const target = gridColumnStyleTargetFor(node);
				if (!target) return '';
				const track = Array.isArray(node.columnStyles) ? node.columnStyles[target.trackIndex] : null;
				const cell = target.cellIndex >= 0 && Array.isArray(node.columns) ? node.columns[target.cellIndex]?.styleOverrides : null;
				return resolveGridColumnStyle(track, cell, responsiveDevice.value)[key];
			}
			function setGridColumnStyleValue(node, key, value) {
				const targetSettings = gridColumnStyleTargetSettings(node);
				if (!targetSettings) return;
				const activeKey = key.endsWith('Linked') ? key : responsiveKey(key, normalizeResponsiveDevice(responsiveDevice.value));
				targetSettings[activeKey] = value;
				scheduleSnap();
			}
			function resetSelectedGridColumnStyle(node) {
				const target = gridColumnStyleTargetFor(node);
				if (!target || target.cellIndex < 0) return;
				const cell = Array.isArray(node.columns) ? node.columns[target.cellIndex] : null;
				resetGridColumnStyleOverrides(cell);
				scheduleSnap();
			}
			function chooseGridColumnBgImage(node) {
				const targetSettings = gridColumnStyleTargetSettings(node);
				if (!targetSettings) return;
				chooseMedia(targetSettings, responsiveKey('bgImage', normalizeResponsiveDevice(responsiveDevice.value)), 'Paste image URL');
			}
			function clearGridColumnBgImage(node) {
				const targetSettings = gridColumnStyleTargetSettings(node);
				if (!targetSettings) return;
				targetSettings[responsiveKey('bgImage', normalizeResponsiveDevice(responsiveDevice.value))] = '';
				scheduleSnap();
			}
			function emptyDeleteConfirmation() {
				return {
					visible: false,
					kind: '',
					nodeId: '',
					trackIndex: -1,
					title: '',
					message: '',
					confirmLabel: 'Delete',
				};
			}
			const deleteConfirmation = ref(emptyDeleteConfirmation());
			function closeDeleteConfirmation() {
				deleteConfirmation.value = emptyDeleteConfirmation();
			}
			function clearStaleCanvasSelection() {
				if (selectedId.value && !findById(rootNodes.value, selectedId.value)) selectedId.value = '';
				if (hoveredId.value && !findById(rootNodes.value, hoveredId.value)) hoveredId.value = '';
			}
			function finalizeNodeRemoval(id) {
				const removed = delFrom(rootNodes.value, id);
				if (removed) clearStaleCanvasSelection();
				return removed;
			}
			function requestGridColumnRemoval(node, trackIndex) {
				if (!node || !node.id) return false;
				ensureNodeGridColumns(node);
				const impact = gridColumnTrackRemovalImpact(node, trackIndex);
				if (!impact.canRemove) return false;
				if (impact.itemCount > 0) {
					deleteConfirmation.value = {
						visible: true,
						kind: 'grid-column',
						nodeId: node.id,
						trackIndex: impact.trackIndex,
						title: 'Delete Column ' + (impact.trackIndex + 1) + '?',
						message: 'This column contains ' + impact.itemCount + ' item' + (impact.itemCount === 1 ? '' : 's') + '. Deleting it will also delete everything inside it.',
						confirmLabel: 'Delete Column',
					};
					return false;
				}
				const removed = removeGridColumnTrack(node, impact.trackIndex);
				if (removed) clearStaleCanvasSelection();
				return removed;
			}
			function confirmPendingDeletion() {
				const pending = { ...deleteConfirmation.value };
				if (!pending.visible) return false;
				let removed = false;
				if (pending.kind === 'node') {
					removed = finalizeNodeRemoval(pending.nodeId);
				} else if (pending.kind === 'grid-column') {
					const node = findById(rootNodes.value, pending.nodeId);
					removed = !!node && removeGridColumnTrack(node, pending.trackIndex);
					if (removed) clearStaleCanvasSelection();
				}
				closeDeleteConfirmation();
				return removed;
			}
			function regenIds(node) {
				node.id = uid('n');
				if (node.children) node.children.forEach(regenIds);
				if (node.columns) node.columns.forEach((column) => { column.id = uid('c'); (column.children||[]).forEach(regenIds); });
				if (node.tabItems) node.tabItems.forEach((item, index) => {
					item.id = uid('tab');
					if (!item.title) item.title = 'Tab #' + (index + 1);
					(item.children || []).forEach(regenIds);
				});
				(node.accordionItems || []).forEach((item, index) => {
					item.id = uid('accordion_item');
					if (!item.title) item.title = 'Item #' + (index + 1);
					(item.children || []).forEach(regenIds);
				});
				if (isTabs(node.type) && node.settings) {
					const firstItem = Array.isArray(node.tabItems) && node.tabItems.length ? node.tabItems[0] : null;
					node.settings.activeTabId = firstItem ? firstItem.id : '';
				}
			}
			function dupIn(nodes, id) {
				for (let i=0; i<nodes.length; i++) {
					if (nodes[i].id === id) {
						const c = jclone(nodes[i]); regenIds(c);
						nodes.splice(i+1, 0, c); selectedId.value = c.id; return true;
					}
					const n = nodes[i];
					if (n.children && dupIn(n.children, id)) return true;
					if (n.columns) for (const column of n.columns) if (dupIn(column.children||[], id)) return true;
					if (n.tabItems) for (const item of n.tabItems) if (dupIn(item.children||[], id)) return true;
					if (n.accordionItems) for (const item of n.accordionItems) if (dupIn(item.children||[], id)) return true;
				}
				return false;
			}
			function resolveRelatedHoverNodeId(event) {
				const nextTarget = event && event.relatedTarget;
				if (!nextTarget || typeof nextTarget.closest !== 'function') return '';
				const nextNode = nextTarget.closest('[data-node-id]');
				return nextNode ? String(nextNode.getAttribute('data-node-id') || '').trim() : '';
			}
			function setHoveredNode(id) {
				hoveredId.value = String(id || '').trim();
			}
			function clearHoveredNode(id, event) {
				if (hoveredId.value !== String(id || '').trim()) return;
				hoveredId.value = resolveRelatedHoverNodeId(event);
			}
			function removeNode(id) {
				const node = findById(rootNodes.value, id);
				if (!node) return false;
				if ((isCont(node.type) || isGrid(node.type)) && nodeHasNestedContent(node)) {
					const label = displayNodeLabel(node);
					deleteConfirmation.value = {
						visible: true,
						kind: 'node',
						nodeId: node.id,
						trackIndex: -1,
						title: 'Delete ' + label + '?',
						message: 'This ' + label.toLowerCase() + ' contains nested content. Deleting it will also delete everything inside it.',
						confirmLabel: 'Delete ' + label,
					};
					return false;
				}
				return finalizeNodeRemoval(id);
			}
			function dupNode(id)    { dupIn(rootNodes.value, id); }
			function selectNode(n, options = {}) {
				clearPendingInsertTarget();
				selectedId.value = n.id;
				if (options.revealPanel) leftCollapsed.value = false;
			}
			function clearSel()     { clearPendingInsertTarget(); selectedId.value = ''; }
			function clearCurrentSelection() {
				clearSel();
			}
			function selectSettingsTab(tabId) {
				settingsTab.value = tabId;
				nextTick(resetPropertiesPanelScroll);
			}
			function showToolboxPanel(target = null) {
				selectedId.value = '';
				leftCollapsed.value = false;
				previewMode.value = false;
				setPendingInsertTarget(target);
				closeControlResponsiveMenu();
				nextTick(() => {
					const leftPanel = document.querySelector('.side-panel.left-panel .panel-body');
					if (!leftPanel) return;
					leftPanel.scrollTo({ top: 0, behavior: 'smooth' });
					const titles = Array.from(leftPanel.querySelectorAll('.pb-panel-title'));
					const layoutTitle = titles.find((el) => String(el.textContent || '').trim().toLowerCase() === 'layout');
					if (layoutTitle) {
						layoutTitle.scrollIntoView({ behavior: 'smooth', block: 'center' });
					}
				});
			}
			function openCkFinder(targetObj, propName) {
				if (!targetObj || !propName) return false;
				const ckf = window.CKFinder;
				if (!ckf || typeof ckf.popup !== 'function') return false;
				const safeKey = String(propName);
				const basePath = new URL('/assets/plugins/ckfinder/', window.location.origin).toString();
				const connectorPath = new URL('/assets/plugins/ckfinder/core/connector/php/connector.php', window.location.origin).toString();
				const setUrl = (url) => {
					targetObj[safeKey] = String(url || '').trim();
					scheduleSnap();
				};
				ckf.popup({
					basePath,
					connectorPath,
					chooseFiles: true,
					onInit: (finder) => {
						finder.on('files:choose', (evt) => {
							const file = evt?.data?.files?.first ? evt.data.files.first() : null;
							if (!file || typeof file.getUrl !== 'function') return;
							setUrl(file.getUrl());
						});
						finder.on('file:choose:resizedImage', (evt) => {
							const resizedUrl = evt?.data?.resizedUrl;
							if (resizedUrl) setUrl(resizedUrl);
						});
					},
				});
				return true;
			}
			function chooseMedia(targetObj, propName, promptLabel = 'Paste image URL') {
				if (!targetObj || !propName) return;
				const safeKey = String(propName);
				if (openCkFinder(targetObj, safeKey)) return;
				const current = String(targetObj[safeKey] || '').trim();
				const nextUrl = window.prompt(promptLabel, current);
				if (nextUrl === null) return;
				targetObj[safeKey] = String(nextUrl).trim();
				scheduleSnap();
			}
			function chooseMediaGallery(targetObj, propName) {
				if (!targetObj || !propName) return;
				const safeKey = String(propName);
				const ckf = window.CKFinder;
				const appendFiles = (files) => {
					const existing = Array.isArray(targetObj[safeKey]) ? targetObj[safeKey].map((item, index) => normalizeImageCarouselImage(item, index)) : [];
					const seenUrls = new Set(existing.map((item) => item.url));
					const additions = (Array.isArray(files) ? files : []).map((file, index) => {
						if (!file || typeof file.getUrl !== 'function') return null;
						const url = String(file.getUrl() || '').trim();
						if (!url || seenUrls.has(url)) return null;
						seenUrls.add(url);
						const name = typeof file.get === 'function' ? String(file.get('name') || '') : '';
						const title = name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
						return normalizeImageCarouselImage({ id: uid('carousel-image'), url, alt: title, title, caption: '', description: '' }, existing.length + index);
					}).filter(Boolean);
					targetObj[safeKey] = [...existing, ...additions];
					scheduleSnap();
				};
				if (!ckf || typeof ckf.popup !== 'function') {
					const nextUrl = window.prompt('Paste image URL');
					if (nextUrl) appendFiles([{ getUrl: () => String(nextUrl).trim(), get: () => '' }]);
					return;
				}
				const basePath = new URL('/assets/plugins/ckfinder/', window.location.origin).toString();
				const connectorPath = new URL('/assets/plugins/ckfinder/core/connector/php/connector.php', window.location.origin).toString();
				ckf.popup({
					basePath, connectorPath, chooseFiles: true,
					onInit: (finder) => {
						finder.on('files:choose', (evt) => {
							const collection = evt?.data?.files;
							let files = collection && typeof collection.toArray === 'function' ? collection.toArray() : [];
							if (!files.length && collection && typeof collection.first === 'function') {
								const first = collection.first();
								if (first) files = [first];
							}
							appendFiles(files);
						});
					},
				});
			}
			function removeMediaGalleryItem(targetObj, propName, itemId) {
				if (!targetObj || !propName) return;
				const safeKey = String(propName);
				targetObj[safeKey] = (Array.isArray(targetObj[safeKey]) ? targetObj[safeKey] : []).filter((item) => String(item?.id || '') !== String(itemId || ''));
				scheduleSnap();
			}
			function moveMediaGalleryItem(targetObj, propName, itemId, offset) {
				if (!targetObj || !propName) return;
				const safeKey = String(propName);
				const items = Array.isArray(targetObj[safeKey]) ? [...targetObj[safeKey]] : [];
				const index = items.findIndex((item) => String(item?.id || '') === String(itemId || ''));
				const targetIndex = index + (Number(offset) < 0 ? -1 : 1);
				if (index < 0 || targetIndex < 0 || targetIndex >= items.length) return;
				[items[index], items[targetIndex]] = [items[targetIndex], items[index]];
				targetObj[safeKey] = items;
				scheduleSnap();
			}
			function clearMedia(targetObj, propName) {
				if (!targetObj || !propName) return;
				targetObj[String(propName)] = '';
				scheduleSnap();
			}
			function chooseBgImage(node, key = 'bgImage') {
				if (!node || !node.settings) return;
				chooseMedia(node.settings, String(key || 'bgImage'), 'Paste image URL');
			}
			function clearBgImage(node, key = 'bgImage') {
				if (!node || !node.settings) return;
				clearMedia(node.settings, String(key || 'bgImage'));
			}

			// ── Drag state ─────────────────────────────────────────────────────
			let _dropzoneListeners = [];
			let _dropzonePointerListeners = [];
			let lastHoveredDropzoneEl = null;
			let toolboxDragImageEl = null;
			function _clearDropzoneListeners() {
				_dropzoneListeners.forEach(({ el, enter, leave }) => {
					el.removeEventListener('dragenter', enter);
					el.removeEventListener('dragleave', leave);
				});
				_dropzoneListeners = [];
				_dropzonePointerListeners.forEach(({ type, handler }) => {
					document.removeEventListener(type, handler, true);
				});
				_dropzonePointerListeners = [];
				lastHoveredDropzoneEl = null;
				document.querySelectorAll('.pb-dropzone.is-drop-hover').forEach(el => el.classList.remove('is-drop-hover'));
				document.querySelectorAll('.pb-node.is-drag-over').forEach(el => el.classList.remove('is-drag-over'));
			}
			function trackDropzonePointerFromEvent(event) {
				if (!event) return null;
				const x = Number(event.clientX);
				const y = Number(event.clientY);
				if (!Number.isFinite(x) || !Number.isFinite(y) || !document.elementsFromPoint) return null;
				const elements = document.elementsFromPoint(x, y);
				let fallbackDropzone = null;
				for (const el of elements) {
					if (!el || typeof el.closest !== 'function') continue;
					const nestedColumn = el.closest('[data-pb-nested-dropzone="true"].pb-dropzone-col');
					if (nestedColumn) {
						lastHoveredDropzoneEl = nestedColumn;
						return nestedColumn;
					}
					if (!fallbackDropzone) fallbackDropzone = el.closest('.pb-dropzone');
				}
				if (fallbackDropzone) lastHoveredDropzoneEl = fallbackDropzone;
				return fallbackDropzone;
			}
			function setToolboxDragData(dataTransfer, dragElement) {
				if (!dataTransfer) return;
				dataTransfer.setData('Text', dragElement?.textContent || '');
				if (typeof dataTransfer.setDragImage !== 'function' || !dragElement?.cloneNode) return;
				toolboxDragImageEl?.remove();
				const dragImage = dragElement.cloneNode(true);
				dragImage.classList.add('pb-toolbox-drag-preview');
				dragImage.setAttribute('aria-hidden', 'true');
				dragImage.style.cssText = 'position:fixed;left:-1000px;top:-1000px;pointer-events:none;';
				document.body.appendChild(dragImage);
				dataTransfer.setDragImage(dragImage, 18, 20);
				toolboxDragImageEl = dragImage;
			}
			function onDragStart() {
				clearPendingInsertTarget();
				hoveredId.value = '';
				document.body.classList.add('pb-is-dragging');
				const pointerTracker = (event) => { trackDropzonePointerFromEvent(event); };
				['pointermove', 'mousemove', 'dragover'].forEach((type) => {
					document.addEventListener(type, pointerTracker, true);
					_dropzonePointerListeners.push({ type, handler: pointerTracker });
				});
				nextTick(() => {
					document.querySelectorAll('.pb-dropzone').forEach(el => {
						const parentNode = el.closest('.pb-node');
						const enter = (e) => {
							e.stopPropagation();
							trackDropzonePointerFromEvent(e);
							// Bersihkan semua highlight sebelumnya
							document.querySelectorAll('.pb-dropzone.is-drop-hover').forEach(z => z.classList.remove('is-drop-hover'));
							document.querySelectorAll('.pb-node.is-drag-over').forEach(n => n.classList.remove('is-drag-over'));
							// Tambahkan highlight ke dropzone
							el.classList.add('is-drop-hover');
							lastHoveredDropzoneEl = el;
							// Tambahkan class ke pb-node parent → label muncul seperti hover
							if (parentNode) parentNode.classList.add('is-drag-over');
						};
						const leave = (e) => {
							// Hanya hapus jika mouse benar-benar keluar dari elemen (bukan ke child)
							if (!el.contains(e.relatedTarget)) {
								el.classList.remove('is-drop-hover');
								if (parentNode) parentNode.classList.remove('is-drag-over');
							}
						};
						el.addEventListener('dragenter', enter);
						el.addEventListener('dragleave', leave);
						_dropzoneListeners.push({ el, enter, leave });
					});
				});
			}
			function onDragEnd() {
				document.body.classList.remove('pb-is-dragging');
				_clearDropzoneListeners();
				toolboxDragImageEl?.remove();
				toolboxDragImageEl = null;
			}

			// ── @add handlers (persis pola builder lama) ──────────────────────
			function onAddCol(evt, column, columnIndex, parentNode) {
				if (!column || !Array.isArray(column.children) || !parentNode) return;
				const index = Number(evt && evt.newIndex);
				const vmData = evt && evt.item && evt.item._underlying_vm_;
				const item = vmData && vmData.id
					? (column.children.find((child) => child && child.id === vmData.id) || column.children[index])
					: (column.children[index] || column.children[column.children.length - 1]);
				if (!item) return;

				const sourceParentId = String(evt?.from?.dataset?.parentNodeId || '').trim();
				const targetParentId = String(evt?.to?.dataset?.parentNodeId || '').trim();
				const isSameGridColumnMove = sourceParentId === String(parentNode.id)
					&& targetParentId === String(parentNode.id);
				if (!isSameGridColumnMove && isGridColumnLockedSequentially(parentNode, columnIndex, item.id)) {
					const targetPosition = column.children.indexOf(item);
					if (targetPosition >= 0) column.children.splice(targetPosition, 1);
					const sourceList = evt?.from?.__draggable_component__?.realList;
					if (Array.isArray(sourceList) && !sourceList.some((child) => child && child.id === item.id)) {
						const oldIndex = Number(evt.oldIndex);
						if (Number.isFinite(oldIndex) && oldIndex >= 0 && oldIndex <= sourceList.length) sourceList.splice(oldIndex, 0, item);
						else sourceList.push(item);
					}
					return;
				}

				if (isGrid(item.type)) ensureNodeGridColumns(item);
				if (isCont(item.type)) {
					item.settings = item.settings && typeof item.settings === 'object' ? item.settings : {};
					item.settings.displayType = item.settings.displayType || 'flex';
					item.children = Array.isArray(item.children) ? item.children : [];
					seedResponsiveSettings(item.settings, true);
				}
				selectedId.value = item.id;
			}

			// onAddContainer: dipanggil saat item di-drop ke container.children
			function onAddContainer(evt, containerNode, parentNode = null) {
				const idx  = evt.newIndex;
				const vmData = evt.item && evt.item._underlying_vm_;
				let item = null;
				if (vmData && vmData.id) {
					item = containerNode.children.find(c => c.id === vmData.id) || containerNode.children[idx];
				} else {
					item = containerNode.children[idx] || containerNode.children[containerNode.children.length - 1];
				}
				console.log('[PB] onAddContainer, item:', item?.type, 'idx:', idx);
				if (!item) return;
				if (isGrid(item.type)) {
					ensureNodeGridColumns(item);
					return;
				}

				// Container dan widget adalah child node canonical yang valid.
			}

			// onRootAdd: dipanggil saat item di-drop ke root
			function onRootAdd(evt) {
				const idx = evt.newIndex;
				// _underlying_vm_ adalah cara paling reliable di vuedraggable@4.1.0
				const vmData = evt.item && evt.item._underlying_vm_;
				// Cari item di rootNodes berdasarkan id dari vm
				let item = null;
				if (vmData && vmData.id) {
					item = findById(rootNodes.value, vmData.id)
						|| rootNodes.value.find(n => n.id === vmData.id)
						|| rootNodes.value[idx]
						|| rootNodes.value[rootNodes.value.length - 1];
				} else {
					item = rootNodes.value[idx] || rootNodes.value[rootNodes.value.length - 1];
				}
				console.log('[PB] onRootAdd item:', item?.type, 'id:', item?.id, 'idx:', idx, 'len:', rootNodes.value.length);
				if (!item) return;

				// Container → buka modal untuk pilih struktur kolom
				// Panggil openModal SYNCHRONOUSLY (tanpa nextTick) agar vuedraggable
				// bisa menyelesaikan animasi drop sebelum Vue re-render menghapus elemen DOM.
				if (isCont(item.type)) {
					if (item.settings) seedResponsiveSettings(item.settings);
					openModal(item.type, 'root', { containerNode: item, list: rootNodes.value }, { discardOnClose: true, pendingNodeId: item.id });
					return;
				}

				// Grid mempertahankan conceptual column slots seperti editor Elementor.
				if (isGrid(item.type)) {
					ensureNodeGridColumns(item);
					return;
				}

				// Widget → bungkus dalam container 1 kolom
				if (isWgt(item.type)) {
					const live = findById(rootNodes.value, item.id) || rootNodes.value[idx];
					if (!live) return;
					const realIdx = rootNodes.value.indexOf(live);
					const c = makeNode(defaultContainerType());
					if (!c || realIdx < 0) return;
					c.settings.displayType = 'flex';
					c.settings.direction = 'column';
					seedResponsiveSettings(c.settings, true);
					c.children = [live];
					delete c.columns;
					rootNodes.value.splice(realIdx, 1, c);
					selectedId.value = live.id;
					return;
				}

				rootNodes.value.splice(idx, 1);
			}

			// ── Structure modal ───────────────────────────────────────────────
			function emptyModalState() {
				return {
					visible: false,
					step: 1,
					layoutType: '',
					zone: '',
					list: null,
					discardOnClose: false,
					pendingNodeId: '',
				};
			}
			const modal = ref(emptyModalState());
			function openModal(layoutType, zone, list, options = {}) {
				modal.value = {
					visible: true,
						step: isCont(layoutType) ? 1 : 2,
					layoutType,
					zone,
					list,
					discardOnClose: options.discardOnClose === true,
					pendingNodeId: String(options.pendingNodeId || ''),
				};
			}
			function discardPendingModalNode() {
				const current = modal.value || {};
				if (!current.discardOnClose || !current.pendingNodeId) return;
				const liveList = current.list && Array.isArray(current.list.list) ? current.list.list : null;
				if (!liveList) return;
				const idx = liveList.findIndex((node) => node && node.id === current.pendingNodeId);
				if (idx < 0) return;
				liveList.splice(idx, 1);
				if (selectedId.value === current.pendingNodeId) selectedId.value = '';
				if (hoveredId.value === current.pendingNodeId) hoveredId.value = '';
			}
			function closeModal() {
				discardPendingModalNode();
				modal.value = emptyModalState();
			}
			function pickLayout(type) { modal.value.layoutType = type; modal.value.step = 2; }

			const cPresets = [
				{ cols:1, direction:'column', label:'1 Column',         flexIcon:'down' },
				{ cols:2, direction:'row',    label:'2 Columns',        flexIcon:'right' },
				{ cols:3, direction:'row',    label:'3 Columns',        flexIcon:'right' },
				{ cols:4, direction:'row',    label:'4 Columns',        flexIcon:'right' },
				{ cols:5, direction:'row',    label:'5 Columns',        flexIcon:'right' },
				{ cols:6, direction:'row',    label:'6 Columns',        flexIcon:'right' },
				{ cols:2, direction:'row',    label:'1/3 + 2/3',        flexWidths:['33%','67%'] },
				{ cols:2, direction:'row',    label:'2/3 + 1/3',        flexWidths:['67%','33%'] },
				{ cols:3, direction:'row',    label:'1/4 + 1/2 + 1/4', flexWidths:['25%','50%','25%'] },
				{ cols:3, direction:'row',    label:'1/2 + 1/4 + 1/4', flexWidths:['50%','25%','25%'] },
				{ cols:3, direction:'row',    label:'1/4 + 1/4 + 1/2', flexWidths:['25%','25%','50%'] },
				{ cols:4, direction:'row',    label:'1/4 + 1/2 + 1/8 + 1/8', flexWidths:['25%','50%','12.5%','12.5%'] },
			];
			const gPresets = [1,2,3,4,5,6];

			function applyContPreset(p) {
					const { zone, list, layoutType } = modal.value;
					const cols = p.cols || 1;
					function configureContainer(c, isGridLayout) {
						if (isGridLayout || layoutType === 'container_grid') {
							c.settings.displayType = 'grid'; c.settings.gridColumns = cols;
							c.settings.gridColumnGap = '20px'; c.settings.gridRowGap = '20px';
							c.settings.gridAlignItems = 'start';
						} else {
							c.settings.displayType = 'flex'; c.settings.direction = p.direction||'row';
							c.settings.alignItems = 'flex-start'; c.settings.flexColumnGap = '20px';
							c.settings.gridColumns = cols;
							c.settings.gridTemplateColumns = '';
						}
						if (isGridLayout || layoutType === 'container_grid') {
							c.children = [];
							reconcileGridColumns(c, cols, c.settings.gridRows || 1, () => uid('c'));
						} else {
							c.children = presetChildContainers(() => makeNode(defaultContainerType()), p);
							delete c.columns;
						}
						seedResponsiveSettings(c.settings, true);
						return c;
					}
					if (zone === 'root' && list && list.containerNode) {
						configureContainer(list.containerNode, layoutType === 'container_grid');
						modal.value.discardOnClose = false;
						selectedId.value = list.containerNode.id; closeModal(); return;
					}
					if (!Array.isArray(list)) { closeModal(); return; }
					const c = makeNode(defaultContainerType());
					configureContainer(c, layoutType === 'container_grid');
					list.push(c); selectedId.value = c.id; closeModal();
			}
			function applyGridPreset(cols) {
					const { zone, list } = modal.value;
					if (zone === 'root' && list && list.containerNode) {
						const node = list.containerNode;
						node.settings.displayType = 'grid'; node.settings.gridColumns = cols;
						node.settings.gridColumnGap = '20px'; node.settings.gridRowGap = '20px';
						node.settings.gridAlignItems = 'start';
						node.children = [];
						reconcileGridColumns(node, cols, node.settings.gridRows || 1, () => uid('c'));
						seedResponsiveSettings(node.settings, true);
						modal.value.discardOnClose = false;
						selectedId.value = node.id; closeModal(); return;
					}
					if (!Array.isArray(list)) { closeModal(); return; }
					const c = makeNode(defaultContainerType());
					c.settings.displayType = 'grid'; c.settings.gridColumns = cols;
					c.settings.gridColumnGap = '20px'; c.settings.gridRowGap = '20px';
					c.settings.gridAlignItems = 'start';
					c.children = [];
					reconcileGridColumns(c, cols, c.settings.gridRows || 1, () => uid('c'));
					seedResponsiveSettings(c.settings, true);
					list.push(c); selectedId.value = c.id; closeModal();
				}

				// ── Sidebar tools & cloneItem ─────────────────────────────────────
				function toolClone(toolDef) { return makeNode(toolDef.type) || jclone(toolDef); }
				function rootHasLayoutNodes() {
					return rootNodes.value.some((node) => node && (isCont(node.type) || isGrid(node.type)));
				}
				function rootCanAcceptDirectWidgetDrop() {
					return rootNodes.value.length === 0 || !rootHasLayoutNodes();
				}
				function isSidebarWidgetDrag(el) {
					return !String(el?.dataset?.nodeType || '').trim();
				}

				const sidebarContGroup = { name:'pb-root',      pull:'clone', put:false };
				const sidebarGridGroup = { name:'pb-container', pull:'clone', put:false };
				const sidebarWgtGroup  = { name:'pb-col',       pull:'clone', put:false };

				const rootGroup = {
					name: 'pb-root',
					put: (to, from, el) => {
						if (isFormLayoutDrag(from) || isFormLayoutDrag(to) || isFormLayoutDrag(el)) return false;
						const fromGroup = from.options && from.options.group && from.options.group.name;
						if (fromGroup === 'pb-col') {
							if (isSidebarWidgetDrag(el)) return true;
							return rootCanAcceptDirectWidgetDrop();
						}
						return true;
					},
				};

				const toolbox = {
					layout: [],
				basic: [
				],
				general: [
				],
				pro: [],
				advanced: [],
			};
			const registeredToolbox = widgetRegistry?.toolbox() || {};
			Object.entries(registeredToolbox).forEach(([category, items]) => {
				toolbox[category] ||= [];
				items.forEach((item) => {
					if (!toolbox[category].some((existing) => existing.type === item.type)) {
						toolbox[category].push(item);
					}
				});
			});
			const elementSearch = ref('');
			const filteredToolboxGroups = computed(() => {
				const query = elementSearch.value.trim().toLowerCase();
				return ['layout', 'basic', 'general', 'pro', 'advanced']
					.map(name => ({
						name,
						items: (toolbox[name] || []).filter(item => !query || `${item.label} ${item.type}`.toLowerCase().includes(query)),
					}))
					.filter(group => group.items.length);
			});

			// ── Save ──────────────────────────────────────────────────────────
			async function submitFormDraft(node, form) {
				const endpoint = String(PBC.formDraftSubmitUrl || '');
				if (!endpoint || !node || !hasModuleCapability(node.type, 'draft-form') || !form) {
					throw new Error('The editor Form test endpoint is unavailable.');
				}
				const data = new FormData(form);
				data.set('__pb_editor_node', JSON.stringify({
					id: node.id,
					type: node.type,
					settings: node.settings || {},
				}));
				const pageIdentity = pd?.uri || pd?.id || '';
				if (pageIdentity) data.set('__pb_editor_page', String(pageIdentity));
				const response = await axios.post(endpoint, data, {
					headers: {
						'X-CSRF-TOKEN': PBC.csrfToken,
						'X-Requested-With': 'XMLHttpRequest',
						Accept: 'application/json',
					},
				});
				return response.data || {};
			}

			async function savePage() {
				if (saveState.value === 'saving') return;
				saveState.value = 'saving';
				saveMsg.value = 'Saving...';
				try {
					const normalizedCustomCss = normalizeCustomCssBeforeApply(customCss.value);
					if (normalizedCustomCss.changed) {
						customCss.value = normalizedCustomCss.value;
					}
					const normalizedCustomJs = normalizeCustomJsEditorValue(customJs.value);
					if (normalizedCustomJs !== customJs.value) customJs.value = normalizedCustomJs;
					const normalizedCustomJsMode = normalizedCustomJs ? customJsMode.value : 'disabled';
					if (!normalizedCustomJs) customJsMode.value = 'disabled';
					const layoutPayload = canonicalLayoutForSave(rootNodes.value);
					const res = await axios.post(saveUrl.value,
						{ pageName:pageName.value, pageStatus:pageStatus.value, customCss:normalizedCustomCss.value, customJs:normalizedCustomJs, customJsMode:normalizedCustomJsMode, layout:layoutPayload },
						{ headers:{ 'X-CSRF-TOKEN':PBC.csrfToken, 'X-Requested-With':'XMLHttpRequest', Accept:'application/json' } }
					);
					legacyMigrationPending.value = false;
					customJsSavedCode.value = normalizedCustomJs;
					customJsSavedMode.value = normalizedCustomJsMode;
					const successMessage = res.data?.message || 'Saved';
					saveState.value = 'success';
					closePageSettings();
					saveMsg.value = typeof successMessage === 'string' ? successMessage : 'Saved';
					showSaveToast('success', successMessage);
					if (mode.value==='create' && res.data?.editUrl) {
						setTimeout(() => { window.location.href = res.data.editUrl; }, 500);
					}
				} catch(e) {
					const errorPayload = e.response?.data?.message || e.message || 'Failed';
					const normalized = normalizeNoticeMessage(errorPayload);
					saveState.value = 'error';
					saveMsg.value = normalized.isArray ? normalized.message.join(' | ') : normalized.message;
					showSaveToast('failed', errorPayload);
				}
			}

			const widgetEditorServices = {
				ckEditorField: CkEditorField,
				submitFormDraft,
				get responsiveDevice() { return responsiveDevice.value; },
				responsiveDevices,
				sizeControlUnits,
				iconWidgetViewOptions: ICON_WIDGET_VIEW_OPTIONS,
				iconWidgetShapeOptions: ICON_WIDGET_SHAPE_OPTIONS,
				openTextEditorModal,
				chooseMedia,
				chooseMediaGallery,
				removeMediaGalleryItem,
				moveMediaGalleryItem,
				clearMedia,
				videoSourceOptions,
				videoAspectRatioOptions,
				videoCurrentSource,
				setVideoSourceType,
				videoLinkField,
				videoUsesHostedPicker,
				videoShowsEndTime,
				videoShowsPoster,
				videoShowsOverlay,
				videoUsesControlsColor,
				videoToggleOptions,
				videoSelectOptions,
				videoToggleStateLabel,
				videoAspectRatioValue,
				setVideoAspectRatioValue,
				openControlResponsiveMenu,
				isControlResponsiveMenuOpen,
				applyResponsiveDevice,
				responsiveDeviceLabel,
				responsiveDeviceIcon,
				deviceOptionLabel,
				sizeControlDisplayValue,
				sizeControlUnit,
				sizeControlMax,
				sizeControlStep,
				onSizeControlInput,
				setSizeControlUnit,
				spacerHeightValue,
				spacerHeightUnit,
				spacerHeightMax,
				spacerHeightStep,
				onSpacerHeightInput,
				setSpacerHeightUnit,
				openIconLibrary,
				openProIconLibrary,
				openSocialIconLibrary,
				openAlertIconLibrary,
				chooseButtonSvg,
				chooseSocialIconSvg,
				chooseAlertIconSvg,
				chooseProIconSvg,
				chooseRatingSvg,
				openTabsItemIconLibrary,
				chooseTabsItemSvg,
				openImageCarouselArrowIconLibrary,
				chooseImageCarouselArrowSvg,
				fontAwesomeStyleLabel,
				iconWidgetCurrentLabel,
				iconWidgetCurrentStyleLabel,
				iconWidgetUsesShape,
				toggleIconLinkOptions,
				isIconLinkOptionsOpen,
				get settingsTab() { return settingsTab.value; },
				set settingsTab(value) { settingsTab.value = value; },
				get formFieldEditRequest() { return formFieldEditRequest.value; },
				get imageBoxImageState() { return imageBoxImageState.value; },
				set imageBoxImageState(value) { imageBoxImageState.value = value; },
				get iconBoxIconState() { return iconBoxIconState.value; },
				set iconBoxIconState(value) { iconBoxIconState.value = value; },
				fontFamilies,
				setResponsiveDevice,
				activeResponsiveKey,
				setResponsiveSetting,
				spacingControlUnits,
				shapeDividerTypeOptions,
				containerResponsiveValue,
				setContainerResponsiveSetting,
				onContainerDisplayTypeChange,
				onContainerContentWidthChange,
				spacingUnit,
				spacingSideValue,
				onSpacingSideInput,
				setSpacingUnit,
				containerWidthValue,
				containerWidthUnit,
				containerWidthMax,
				containerWidthStep,
				onContainerWidthInput,
				setContainerWidthUnit,
				minHeightValue,
				minHeightUnit,
				setMinHeightValue,
				setMinHeightUnit,
				shapeDividerHasWidth,
				shapeDividerHasFlip,
				shapeDividerHasInvert,
				shapeDividerWidthValue,
				shapeDividerWidthUnit,
				setShapeDividerWidthValue,
				setShapeDividerWidthUnit,
				shapeDividerHeightValue,
				shapeDividerHeightUnit,
				setShapeDividerHeightValue,
				setShapeDividerHeightUnit,
				containerGridColumnsValue,
				setContainerGridColumnsValue,
				containerGridRowsValue,
				setContainerGridRowsValue,
				gridColumnsValue,
				setGridColumnsValue,
				gridRowsValue,
				setGridRowsValue,
				addContainerChild,
				childContainersFor,
				nestedItemCount,
				gridColumnTracks,
				requestGridColumnRemoval,
				displayNodeLabel,
				selectNode,
				removeNode,
				syncContainerGap,
				bgStateKey,
				setBgStateValue,
				setBgState,
				isBgHoverState,
				setBgTypeForState,
				setBgOverlayTypeForState,
				syncGridGap,
				syncResponsiveSides,
				chooseBgImage,
				clearBgImage,
				showUnsupportedControlNotice,
				imageBoxTextDynamicTags: IMAGE_BOX_TEXT_DYNAMIC_TAGS,
				imageBoxImageDynamicTags: IMAGE_BOX_IMAGE_DYNAMIC_TAGS,
				imageBoxLinkDynamicTags: IMAGE_BOX_LINK_DYNAMIC_TAGS,
				dynamicTagControl: DynamicTagControl,
				textStrokeControl: TextStrokeControl,
				textShadowControl: TextShadowControl,
				gridColumnStyleControls: GridColumnStyleControls,
				linkControl: LinkControl,
				cssFilterControl: CssFilterControl,
				typographyControl: TypographyControl,
				widgetAdvancedControls: WidgetAdvancedControls,
				gridColumnTrackCells,
				selectGridColumnStyleTarget,
				clearGridColumnStyleTarget,
				gridColumnStyleTargetLabel,
				gridColumnStyleTargetIsCell,
				gridColumnStyleValue,
				setGridColumnStyleValue,
				resetSelectedGridColumnStyle,
				chooseGridColumnBgImage,
				clearGridColumnBgImage,
				draggable,
				tabsItemsForNode,
				tabsActiveItem,
				tabsPreviewId: node => tabsPreviewIds.get(node),
				selectTabsPreviewItem,
				selectTabsItem,
				addTabsItem,
				duplicateTabsItem,
				removeTabsItem,
				tabsItemSummary,
				tabsSelectedRowDirection,
				tabsWidthValue,
				tabsWidthUnit,
				tabsWidthMax,
				tabsWidthStep,
				onTabsWidthInput,
				setTabsWidthUnit,
				tabsWidthUnits: TABS_WIDGET_WIDTH_UNITS,
				tabsBreakpointOptions: TABS_WIDGET_BREAKPOINT_OPTIONS,
				accordionItemsForNode,
				accordionRuntimeForNode,
				accordionEditingItem,
				selectAccordionItem,
				resetAccordionRuntimeFromDefaults,
				addAccordionItem,
				duplicateAccordionItem,
				removeAccordionItem,
				accordionItemSummary,
				iconListItemsForNode, addIconListItem, duplicateIconListItem, removeIconListItem, iconListItemSummary, openIconListItemIconLibrary,
				openSocialIconLibrary, chooseSocialIconSvg,
				openAlertIconLibrary, chooseAlertIconSvg,
				openAccordionIconLibrary,
				chooseAccordionSvg,
				chooseTabsItemSvg,
				get accordionStyleState() { return accordionStyleState.value; },
				set accordionStyleState(value) { accordionStyleState.value = value; },
				get accordionTitleStyleState() { return accordionTitleStyleState.value; },
				set accordionTitleStyleState(value) { accordionTitleStyleState.value = value; },
				get accordionIconStyleState() { return accordionIconStyleState.value; },
				set accordionIconStyleState(value) { accordionIconStyleState.value = value; },
				accordionStyleStates: ACCORDION_STYLE_STATES,
				accordionGradientTypes: ACCORDION_GRADIENT_TYPES,
				accordionBorderTypes: ACCORDION_BORDER_TYPES,
				accordionStateKey,
				accordionDimensionMax,
				accordionDimensionStep,
				accordionDimensionUnit,
				accordionDimensionValue,
				onAccordionDimensionInput,
				setAccordionDimensionUnit,
				accordionBoxUnit,
				setAccordionBoxUnit,
				accordionBoxSideValue,
				onAccordionBoxSideInput,
				accordionBoxLinked,
				toggleAccordionBoxLink,
			};

			const appTitle = computed(() => mode.value==='edit' ? 'Edit Page Builder' : 'Create Page Builder');

			return {
				appTitle, pageSettingsOpen, openPageSettings, closePageSettings, toolbox, elementSearch, filteredToolboxGroups, leftCollapsed, previewMode, rootNodes, loadWidget, loadWidgetSettings, warmWidgetModules, hasRegisteredWidget, widgetEditorServices, isCont, isGrid,
				toolClone, sidebarContGroup, sidebarGridGroup, sidebarWgtGroup, rootGroup,
				selectedId, hoveredId, settingsTab, imageBoxImageState, iconBoxIconState, selectedNode, selectedType, selectedSupportsRichTextModal, activeSettingsTabs, selectedNodeKind,
				responsiveDevice, responsiveDevices, responsiveCanvasLabel, canvasZoom, showCanvasGrid, changeCanvasZoom, fontFamilies, desktopPreviewWidth, desktopPreviewWidths, widthPreviewMenuOpen, previewCanvasWidthLabel, previewCanvasStyle, activeResponsiveKey, syncResponsiveSides, syncGridGap,
				controlResponsiveMenu, responsiveDeviceIcon, responsiveDeviceLabel, deviceOptionLabel,
				openControlResponsiveMenu, closeControlResponsiveMenu, isControlResponsiveMenuOpen,
				setResponsiveDevice, applyResponsiveDevice, toggleWidthPreviewMenu, closeWidthPreviewMenu, selectDesktopPreviewWidth,
				containerResponsiveValue, setContainerResponsiveSetting,
				onContainerDisplayTypeChange, onContainerContentWidthChange,
				spacingControlUnits, spacingUnit, spacingSideValue, onSpacingSideInput, setSpacingUnit,
				sizeControlUnits, videoAspectRatioOptions, videoAspectRatioValue, setVideoAspectRatioValue, videoSourceOptions, videoSuggestedVideoOptions, videoPreloadOptions, videoCurrentSource, setVideoSourceType, videoLinkField, videoUsesHostedPicker, videoShowsEndTime, videoShowsPoster, videoShowsOverlay, videoUsesControlsColor, videoToggleOptions, videoSelectOptions, videoToggleStateLabel, sizeControlDisplayValue, sizeControlUnit, sizeControlMax, sizeControlStep, onSizeControlInput, setSizeControlUnit,
				containerWidthValue, containerWidthUnit, containerWidthMax, containerWidthStep, onContainerWidthInput, setContainerWidthValue, setContainerWidthUnit,
				containerResizeOverlay,
				minHeightValue, minHeightUnit, setMinHeightValue, setMinHeightUnit,
				spacerHeightValue, spacerHeightUnit, spacerHeightMax, spacerHeightStep, onSpacerHeightInput, setSpacerHeightValue, setSpacerHeightUnit,
				shapeDividerTypeOptions, shapeDividerHasWidth, shapeDividerHasFlip, shapeDividerHasInvert,
				shapeDividerWidthValue, shapeDividerWidthUnit, setShapeDividerWidthValue, setShapeDividerWidthUnit,
				shapeDividerHeightValue, shapeDividerHeightUnit, setShapeDividerHeightValue, setShapeDividerHeightUnit,
				containerGridColumnsValue, setContainerGridColumnsValue,
				containerGridRowsValue, setContainerGridRowsValue, syncContainerGap,
				gridColumnsValue, setGridColumnsValue, gridRowsValue, setGridRowsValue,
				bgStateKey, setBgState, isBgHoverState, setBgTypeForState, setBgOverlayTypeForState,
				displayNodeLabel, nodeLabelIcon,
				selectNode, clearSel, clearCurrentSelection, selectSettingsTab, setHoveredNode, clearHoveredNode, showToolboxPanel, removeNode, dupNode, chooseBgImage, clearBgImage, chooseMedia, chooseMediaGallery, removeMediaGalleryItem, moveMediaGalleryItem, clearMedia,
				deleteConfirmation, closeDeleteConfirmation, confirmPendingDeletion,
				contextMenu, openContextMenu, onCanvasContextMenu, closeContextMenu, closeContextMenuFromOutside, runContextMenuAction,
				iconLibraryGroups, showIconLibraryModal, iconLibraryGroup, iconLibrarySearch, iconLibraryLoading, iconLibraryError, iconLibrarySelected, filteredIconLibraryIcons,
				openIconLibrary, openProIconLibrary, openIconListItemIconLibrary, openTabsItemIconLibrary, openAccordionIconLibrary, openImageCarouselArrowIconLibrary, openSocialIconLibrary, openAlertIconLibrary, chooseButtonSvg, chooseSocialIconSvg, chooseAlertIconSvg, chooseProIconSvg, chooseRatingSvg, chooseAccordionSvg, chooseTabsItemSvg, chooseImageCarouselArrowSvg, closeIconLibrary, selectIconLibraryItem, insertSelectedIcon,
				fontAwesomeStyleLabel, iconWidgetUsesShape, iconWidgetCurrentLabel, iconWidgetCurrentStyleLabel, toggleIconLinkOptions, isIconLinkOptionsOpen,
				tabsItemsForNode, tabsActiveItem, selectTabsItem, addTabsItem, duplicateTabsItem, removeTabsItem, tabsItemSummary, tabsSelectedRowDirection,
				tabsWidthValue, tabsWidthUnit, tabsWidthMax, tabsWidthStep, onTabsWidthInput, setTabsWidthValue, setTabsWidthUnit,
				accordionItemsForNode, accordionRuntimeForNode, accordionEditingItem, selectAccordionItem, toggleAccordionItem, resetAccordionRuntimeFromDefaults,
				addAccordionItem, duplicateAccordionItem, removeAccordionItem, accordionItemSummary,
				iconListItemsForNode, addIconListItem, duplicateIconListItem, removeIconListItem, iconListItemSummary,
				accordionStyleState, accordionTitleStyleState, accordionIconStyleState, accordionStateKey,
				accordionDimensionValue, accordionDimensionUnit, accordionDimensionMax, accordionDimensionStep, onAccordionDimensionInput, setAccordionDimensionUnit,
				accordionBoxUnit, accordionBoxSideValue, accordionBoxLinked, toggleAccordionBoxLink, onAccordionBoxSideInput, setAccordionBoxUnit,
				accordionStyleStates: ACCORDION_STYLE_STATES, accordionBorderTypes: ACCORDION_BORDER_TYPES, accordionGradientTypes: ACCORDION_GRADIENT_TYPES,
				tabsBreakpointOptions: TABS_WIDGET_BREAKPOINT_OPTIONS, tabsWidthUnits: TABS_WIDGET_WIDTH_UNITS,
				iconWidgetViewOptions: ICON_WIDGET_VIEW_OPTIONS, iconWidgetShapeOptions: ICON_WIDGET_SHAPE_OPTIONS,
				pageName, pageStatus, customCss, customJs, customJsMode, customJsDiagnostics, customJsDirty, dynamicPreviewContext, customCssEditorTextarea, customCssEditorGutter, showCssEditor, cssEditorFullscreen,
				automaticCompiledNativeFileInput, automaticCompiledNativeState, automaticCompiledNativeSections, automaticCompiledNativeMappableSections, automaticCompiledNativeSelectedSection, automaticCompiledNativeSelectedLayout, automaticCompiledNativeSelectedSourceNode, automaticCompiledNativeSelectedSourceBlocks, automaticCompiledNativeSelectedMappingRows, automaticCompiledNativeSelectedMappingBlock, automaticCompiledNativeWidgetOptions, automaticCompiledNativeMappingComplete, automaticCompiledNativeMissingBlockCount, automaticCompiledNativeMappedBlockCount, automaticCompiledNativeSourceBlockCount, automaticCompiledNativeTargetPreview, automaticCompiledNativeTargetReport, automaticCompiledNativeReviewCssNotes, automaticCompiledNativeLocalAssets, automaticCompiledNativePendingAssetCount, automaticCompiledNativeApplyLabel, automaticCompiledNativeCanCompile, automaticCompiledNativeSourceDoc,
				openAutomaticCompiledNativeImport, closeAutomaticCompiledNativeImport, onAutomaticCompiledNativeFileChange, analyzeAutomaticCompiledNative, onAutomaticCompiledNativeFrameworkChange, startAutomaticCompiledNativeMapping, backToAutomaticCompiledNativeReview, backToAutomaticCompiledNativeMapping, selectAutomaticCompiledNativeSection, selectAutomaticCompiledNativeMappingBlock, toggleAutomaticCompiledNativeMappingNode, automaticCompiledNativeMappingValue, setAutomaticCompiledNativeWidget, setAutomaticCompiledNativeAssetMapping, overrideAutomaticLayout, automaticCompiledNativeOverrideMode, automaticCompiledNativeOverrideColumns, automaticCompiledNativeOverrideTracks, automaticCompiledNativeFindSourceNode, automaticCompiledNativeSourceStyle, automaticCompiledNativeFormatStyle, buildAutomaticCompiledNativeTarget, applyAutomaticCompiledNativeToCanvas,
				showTextEditorModal, textEditorModalFullscreen, textEditorModalSummary, setTextEditorHtml, openTextEditorModal, closeTextEditorModal,
				customCssGotoLine, customCssSearchQuery, customCssActiveLine, customCssCharCount, customCssLineCount, customCssLineNumbers, customCssSummary,
				openCustomCssEditor, closeCustomCssEditor, applyCustomCssEditorChanges, clearCustomCss, handleCustomCssTab, syncCustomCssEditorScroll, goToCustomCssLine, searchCustomCssCode, savePage, saveState, saveMsg,
				showJsEditor, jsEditorFullscreen, customJsPublishAcknowledged, customJsEditorTextarea, customJsEditorGutter, customJsGotoLine, customJsSearchQuery, customJsActiveLine, customJsCharCount, customJsByteCount, customJsLineCount, customJsLineNumbers, customJsSummary, customJsModeLabel, customJsDiagnosticsCount, customJsHasBlockingDiagnostic,
				openCustomJsEditor, closeCustomJsEditor, applyCustomJsEditorChanges, clearCustomJs, handleCustomJsTab, syncCustomJsEditorScroll, goToCustomJsLine, searchCustomJsCode, analyzeCustomJavaScript, onCustomJsModeChange, trapCustomJsModalFocus,
				toastVisible, responseStatusToast, isArrayMessageAfterSubmit, responseMessageAfterSubmit, closeToast, showUnsupportedControlNotice,
				setToolboxDragData, onDragStart, onDragEnd, canMoveCanvasNode, startContainerEdgeResize,
				onAddCol, onAddContainer, onRootAdd,
				modal, cPresets, gPresets, applyContPreset, applyGridPreset, closeModal, pickLayout, openModal,
				canUndo, canRedo, undo, redo,
				onToolboxItemClick, pendingInsertTarget, clearPendingInsertTarget,
			};
		},

		template: `
		<div class="builder-app" @click="closePageSettings" @click.capture="closeContextMenuFromOutside" @keydown.esc.window="closeContextMenu">
	<header class="topbar">
		<div class="topbar-left">
			<div class="brand-lockup">
				<div class="brand-mark"><i class="bi bi-grid-1x2-fill"></i></div>
				<div class="brand-copy"><strong>Phoenix</strong><span>Page Builder 2.4</span></div>
			</div>
			<div class="page-crumbs">
				<span class="workspace-label">Website</span>
				<i class="bi bi-chevron-right divider"></i>
				<div class="page-settings-anchor">
					<button type="button" class="page-name" :title="'Edit settings for ' + pageName" :aria-expanded="pageSettingsOpen" @click.stop="openPageSettings">
						<span>{{ pageName }}</span><i class="bi bi-chevron-down"></i>
					</button>
					<div v-if="pageSettingsOpen" class="page-settings-popover" @click.stop>
						<div class="page-settings-header">
							<div><strong>Page settings</strong><span>Manage this page</span></div>
							<button type="button" class="page-settings-close" title="Close page settings" @click="closePageSettings"><i class="bi bi-x-lg"></i></button>
						</div>
						<div class="page-settings-body">
							<label class="page-settings-field"><span>Page name</span><input v-model="pageName" type="text"></label>
							<label class="page-settings-field"><span>Status</span><select v-model="pageStatus"><option value="publish">Publish</option><option value="draft">Draft</option><option value="not_active">Not Active</option></select></label>
							<div class="page-settings-css">
								<div><span>Custom CSS</span><small>{{ customCssSummary }}</small></div>
								<button type="button" @click="openCustomCssEditor"><i class="bi bi-code-slash"></i>Open editor</button>
							</div>
							<div class="page-settings-javascript">
								<div><span>Custom JavaScript</span><small>{{ customJsSummary }}<em v-if="customJsDirty"> · Unsaved changes</em></small></div>
								<button type="button" @click="openCustomJsEditor"><i class="bi bi-filetype-js"></i>Open editor</button>
							</div>
						</div>
					</div>
				</div>
				<span class="save-state" :class="'is-' + saveState">
					<i class="bi" :class="saveState==='saving' ? 'bi-cloud-arrow-up' : (saveState==='error' ? 'bi-exclamation-circle' : 'bi-cloud-check')"></i>
					{{ saveState==='dirty' ? 'Migration pending' : (saveState==='saving' ? 'Saving' : (saveState==='error' ? 'Save failed' : 'Saved')) }}
				</span>
			</div>
		</div>

		<div class="topbar-center">
			<div class="device-switcher" aria-label="Responsive preview">
				<button class="device-btn" :class="{ active: responsiveDevice==='desktop' }" title="Desktop" @click="setResponsiveDevice('desktop')"><i class="bi bi-display"></i></button>
				<button class="device-btn" :class="{ active: responsiveDevice==='tablet' }" title="Tablet" @click="setResponsiveDevice('tablet')"><i class="bi bi-tablet-landscape"></i></button>
				<button class="device-btn" :class="{ active: responsiveDevice==='mobile' }" title="Mobile" @click="setResponsiveDevice('mobile')"><i class="bi bi-phone"></i></button>
			</div>
			<div class="zoom-control">{{ canvasZoom }}%</div>
		</div>

		<div class="topbar-right">
			<div class="action-group">
				<button class="icon-btn" :disabled="!canUndo" @click="undo" title="Undo"><i class="bi bi-arrow-counterclockwise"></i></button>
				<button class="icon-btn" :disabled="!canRedo" @click="redo" title="Redo"><i class="bi bi-arrow-clockwise"></i></button>
			</div>
			<button class="top-action automatic-compiled-native-trigger" @click.stop="openAutomaticCompiledNativeImport"><i class="bi bi-file-earmark-code me-1"></i>Compiled Native</button>
			<button class="top-action" @click="previewMode = !previewMode"><i class="bi me-1" :class="previewMode ? 'bi-layout-sidebar-inset' : 'bi-play-circle'"></i>{{ previewMode ? 'Editor' : 'Preview' }}</button>
			<button class="top-action primary" :class="{ 'is-loading': saveState==='saving' }" :disabled="saveState==='saving'" @click="savePage">
				<span v-if="saveState==='saving'" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
				<i v-else class="bi bi-cloud-arrow-up me-1"></i>{{ saveState==='saving' ? 'Saving' : 'Save' }}
			</button>
		</div>
	</header>

	<div class="pb-notice" v-cloak>
		<div aria-live="polite" aria-atomic="true" class="position-relative">
			<div class="toast-container position-fixed top-0 end-0 p-3 pb-toast-container">
				<div v-show="toastVisible" :class="'toast show pb-notice-toast ph-callout-no-border '+responseStatusToast" role="alert" aria-live="assertive" aria-atomic="true">
					<div :class="'toast-header '+responseStatusToast+' px-3 pt-3 pb-1 border-0'">
						<strong class="me-auto">Notice</strong>
						<small>just now</small>
						<button type="button" class="btn-close" aria-label="Close" @click="closeToast"></button>
					</div>
					<div class="toast-body p-3 text-start">
						<div v-if="isArrayMessageAfterSubmit === 1">
							<ul class="ps-3 m-0">
								<li v-for="(item, index) in responseMessageAfterSubmit" :key="'toast-msg-'+index">{{ item }}</li>
							</ul>
						</div>
						<div v-else>{{ responseMessageAfterSubmit }}</div>
					</div>
				</div>
			</div>
		</div>
	</div>

	<main class="workspace" :class="{ 'left-collapsed': leftCollapsed, 'preview-mode': previewMode }">
		<aside class="side-panel left-panel pb-panel left">
			<div class="panel-header">
				<div class="panel-header-start">
					<button v-if="selectedNode" class="panel-icon-btn" title="Back to Elements" @click="showToolboxPanel()"><i class="bi bi-chevron-left"></i></button>
					<div class="panel-title">
						<strong>{{ selectedNode ? displayNodeLabel(selectedNode) : 'Elements' }}</strong>
						<span>{{ selectedNode ? selectedNodeKind + ' settings' : 'Drag or click to add' }}</span>
					</div>
				</div>
				<button class="panel-icon-btn" title="Collapse panel" @click="leftCollapsed = true"><i class="bi bi-chevron-left"></i></button>
			</div>
			<div v-if="selectedNode" class="properties-tabs">
				<button v-for="tab in activeSettingsTabs" :key="tab.id" type="button" class="property-tab" :class="{ active: settingsTab===tab.id }" @click="selectSettingsTab(tab.id)">{{ tab.label }}</button>
			</div>

			<template v-if="!selectedNode">
				<div class="panel-body">
					<div v-if="pendingInsertTarget" class="pending-insert-notice pb-pending-insert-notice">
						<div class="pb-pending-insert-text"><i class="bi bi-plus-circle"></i><span>Click a widget to insert into the selected target</span></div>
						<button type="button" class="pb-pending-insert-cancel" title="Cancel targeted insert" @click="clearPendingInsertTarget"><i class="bi bi-x-lg"></i></button>
					</div>
					<div class="search-box">
						<i class="bi bi-search"></i>
						<input v-model="elementSearch" placeholder="Search widgets">
					</div>
					<div v-for="group in filteredToolboxGroups" :key="group.name" class="library-group">
						<div class="group-heading"><span>{{ group.name }}</span><small>{{ group.items.length }}</small></div>
						<draggable
							:list="group.items"
							:group="group.name === 'layout' ? sidebarContGroup : sidebarWgtGroup"
							:clone="toolClone"
							item-key="type"
							class="element-grid"
							:sort="false"
							:set-data="setToolboxDragData"
							@start="onDragStart"
							@end="onDragEnd"
						>
							<template #item="{ element }">
								<button type="button" class="element-card" @click="onToolboxItemClick(element)">
									<i :class="element.icon"></i>
									<strong>{{ element.label }}</strong>
									<small>{{ element.type }}</small>
								</button>
							</template>
						</draggable>
					</div>
					<div v-if="filteredToolboxGroups.length===0" class="empty-search-state"><i class="bi bi-search"></i><span>No widgets found</span></div>

					<div class="pb-legacy-toolbox" aria-hidden="true">
				<div v-if="pendingInsertTarget" class="pb-pending-insert-notice">
					<div class="pb-pending-insert-text">
						<i class="fas fa-plus-circle animate-pulse"></i>
						<span>Click widget to insert to target</span>
					</div>
					<button type="button" class="pb-pending-insert-cancel" @click="clearPendingInsertTarget">
						<i class="fas fa-times"></i>
					</button>
				</div>

				<div class="pb-section">
					<div class="pb-panel-title">Page</div>
					<div class="pb-form-group"><label class="pb-form-label">Page Name</label><input class="pb-input" v-model="pageName"></div>
					<div class="pb-form-group"><label class="pb-form-label">Status</label>
						<select class="pb-select" v-model="pageStatus">
							<option value="publish">Publish</option><option value="draft">Draft</option><option value="not_active">Not Active</option>
						</select>
					</div>
					<div class="pb-form-group mt-3">
						<div class="pb-label-row">
							<label class="pb-form-label mb-0">Custom CSS</label>
							<span class="pb-css-editor-summary">{{ customCssSummary }}</span>
						</div>
						<button type="button" class="pb-css-editor-trigger" @click="openCustomCssEditor">
							<span class="pb-css-editor-trigger-main"><i class="fas fa-code"></i> Custom CSS Editor</span>
							<span class="pb-css-editor-trigger-action"><i class="fas fa-external-link-alt"></i></span>
						</button>
					</div>
				</div>

				<div class="pb-section">
					<div class="pb-panel-title">Layout</div>
					<draggable
						:list="toolbox.layout"
						:group="sidebarContGroup"
						:clone="toolClone"
						item-key="type"
						class="pb-tool-grid"
						:sort="false"
						@start="onDragStart"
						@end="onDragEnd"
					>
						<template #item="{ element }">
							<div class="pb-tool-item" @pointerenter="warmWidgetModules(element.type)" @focus="warmWidgetModules(element.type)" @click="onToolboxItemClick(element)"><i :class="element.icon"></i><span>{{ element.label }}</span></div>
						</template>
					</draggable>
				</div>

				<div class="pb-section">
					<div class="pb-panel-title">Basic</div>
					<draggable
						:list="toolbox.basic"
						:group="sidebarWgtGroup"
						:clone="toolClone"
						item-key="type"
						class="pb-tool-grid"
						:sort="false"
						@start="onDragStart"
						@end="onDragEnd"
					>
						<template #item="{ element }">
							<div class="pb-tool-item" @pointerenter="warmWidgetModules(element.type)" @focus="warmWidgetModules(element.type)" @click="onToolboxItemClick(element)"><i :class="element.icon"></i><span>{{ element.label }}</span></div>
						</template>
					</draggable>
				</div>

				<div class="pb-section">
					<div class="pb-panel-title">General</div>
					<draggable
						:list="toolbox.general"
						:group="sidebarWgtGroup"
						:clone="toolClone"
						item-key="type"
						class="pb-tool-grid"
						:sort="false"
						@start="onDragStart"
						@end="onDragEnd"
					>
						<template #item="{ element }">
							<div class="pb-tool-item" @pointerenter="warmWidgetModules(element.type)" @focus="warmWidgetModules(element.type)" @click="onToolboxItemClick(element)"><i :class="element.icon"></i><span>{{ element.label }}</span></div>
						</template>
					</draggable>
				</div>

				<div class="pb-section" v-if="toolbox.pro.length">
					<div class="pb-panel-title">Pro</div>
					<draggable
						:list="toolbox.pro"
						:group="sidebarWgtGroup"
						:clone="toolClone"
						item-key="type"
						class="pb-tool-grid"
						:sort="false"
						@start="onDragStart"
						@end="onDragEnd"
					>
						<template #item="{ element }">
							<div class="pb-tool-item" @pointerenter="warmWidgetModules(element.type)" @focus="warmWidgetModules(element.type)" @click="onToolboxItemClick(element)"><i :class="element.icon"></i><span>{{ element.label }}</span></div>
						</template>
					</draggable>
				</div>

				<div class="pb-section" v-if="toolbox.advanced.length">
					<div class="pb-panel-title">Advanced</div>
					<draggable
						:list="toolbox.advanced"
						:group="sidebarWgtGroup"
						:clone="toolClone"
						item-key="type"
						class="pb-tool-grid"
						:sort="false"
						@start="onDragStart"
						@end="onDragEnd"
					>
						<template #item="{ element }">
							<div class="pb-tool-item" @pointerenter="warmWidgetModules(element.type)" @focus="warmWidgetModules(element.type)" @click="onToolboxItemClick(element)"><i :class="element.icon"></i><span>{{ element.label }}</span></div>
						</template>
					</draggable>
				</div>
				</div>
				</div>
			</template>

			<template v-else>
				<div class="panel-body">
					<div class="selection-summary">
						<div class="selection-summary-icon"><i :class="nodeLabelIcon(selectedNode)"></i></div>
						<div>
							<strong>{{ displayNodeLabel(selectedNode) }}</strong>
							<small>{{ selectedNodeKind }} · {{ selectedType }}</small>
						</div>
					</div>
				<div class="pb-section v24-properties-section">
					<div v-if="settingsTab==='advanced'" class="pb-form-group pb-element-name-group">
						<label class="pb-form-label">Element Name Suffix</label>
						<input class="pb-input pb-input-sm" v-model="selectedNode.labelSuffix" placeholder="e.g. Section 1">
					</div>

					<component v-if="hasRegisteredWidget(selectedType)" :is="loadWidgetSettings(selectedType)" :node="selectedNode" :editor="widgetEditorServices" />
				</div>
				</div>
			</template>
		</aside>

		<component v-if="customCss" :is="'style'">{{ customCss }}</component>
		<section class="canvas-region" :class="{ 'grid-off': !showCanvasGrid }" @click="clearSel(); closeWidthPreviewMenu(); closeContextMenu()" @contextmenu="onCanvasContextMenu">
			<div class="canvas-toolbar" @click.stop>
				<div class="canvas-meta"><span>{{ responsiveCanvasLabel() }}</span><i class="bi bi-dot"></i><span>{{ previewCanvasWidthLabel().replace('px', ' px') }}</span><span class="live-indicator">Live canvas</span></div>
				<div class="canvas-breadcrumbs" aria-label="Canvas selection">
					<button class="active"><i class="bi bi-file-earmark"></i>Page</button>
					<template v-if="selectedNode">
						<i class="bi bi-chevron-right crumb-separator"></i>
						<button @click="clearCurrentSelection">{{ displayNodeLabel(selectedNode) }}</button>
					</template>
				</div>
				<div class="canvas-actions">
					<button class="canvas-action" :class="{ active: showCanvasGrid }" title="Canvas grid" @click="showCanvasGrid = !showCanvasGrid"><i class="bi bi-grid-3x3-gap"></i></button>
					<button class="canvas-action" title="Zoom out" @click="changeCanvasZoom(-10)"><i class="bi bi-dash-lg"></i></button>
					<button class="canvas-action" title="Reset zoom" @click="canvasZoom = 100"><i class="bi bi-aspect-ratio"></i></button>
					<button class="canvas-action" title="Zoom in" @click="changeCanvasZoom(10)"><i class="bi bi-plus-lg"></i></button>
					<div class="pb-stage-width-control" @click.stop>
						<button type="button" class="canvas-width-control" :class="{ 'is-menu-open': widthPreviewMenuOpen }" :title="responsiveDevice==='desktop' ? 'Choose desktop preview width' : 'Preview width'" @click="toggleWidthPreviewMenu">
							<i class="bi bi-arrows"></i><span>{{ previewCanvasWidthLabel() }}</span><i class="bi bi-chevron-down"></i>
						</button>
						<div v-if="responsiveDevice==='desktop' && widthPreviewMenuOpen" class="pb-stage-width-menu">
							<button v-for="option in desktopPreviewWidths" :key="'desktop-width-'+option.value" type="button" class="pb-stage-width-option" :class="{ active: desktopPreviewWidth===option.value }" @click="selectDesktopPreviewWidth(option.value)">
								<span>{{ option.label }}</span><i v-if="desktopPreviewWidth===option.value" class="bi bi-check-lg"></i>
							</button>
						</div>
					</div>
					<button class="canvas-action" title="Custom CSS" @click="openCustomCssEditor"><i class="bi bi-code-slash"></i></button>
				</div>
			</div>

			<div class="stage" @click.stop="closeWidthPreviewMenu(); closeContextMenu()">
				<div class="webpage-frame" :class="{ tablet: responsiveDevice==='tablet', mobile: responsiveDevice==='mobile' }" :style="previewCanvasStyle()">
					<div class="pb-canvas" :class="'is-' + responsiveDevice" @click="clearSel(); closeContextMenu()">
					<draggable
						v-model="rootNodes"
						item-key="id"
						:group="rootGroup"
						:clone="toolClone"
						class="pb-dropzone pb-dropzone-root"
						:class="{ 'is-empty': rootNodes.length===0 }"
						ghost-class="pb-ghost"
						dragover-class="is-drop-hover"
						@add="onRootAdd"
						@start="onDragStart"
						@end="onDragEnd"
					>
						<template #item="{ element }">
							<BuilderNode
								:node="element"
								:selected-id="selectedId"
								:hovered-id="hoveredId"
								:responsive-device="responsiveDevice"
								:dynamic-context="dynamicPreviewContext"
								:editor-services="widgetEditorServices"
								:on-add-container="onAddContainer"
								:on-add-col="onAddCol"
								:on-select="selectNode"
								:on-set-hover="setHoveredNode"
								:on-clear-hover="clearHoveredNode"
								:on-remove="removeNode"
								:on-duplicate="dupNode"
								:on-drag-start="onDragStart"
								:on-drag-end="onDragEnd"
								:on-can-move-canvas-node="canMoveCanvasNode"
								:on-start-container-edge-resize="startContainerEdgeResize"
								:on-open-modal="openModal"
								:on-show-toolbox="showToolboxPanel"
								:on-context-menu="openContextMenu"
								:pending-insert-target="pendingInsertTarget"
								:on-accordion-runtime-for-node="accordionRuntimeForNode"
								:on-toggle-accordion-item="toggleAccordionItem"
							/>
						</template>
						<template #footer>
							<div v-if="rootNodes.length===0" class="pb-empty-root">
								<i class="fas fa-plus"></i>
								<div class="mt-3">Drag Container, Grid, or Widget to start building</div>
							</div>
							<button v-else type="button" class="pb-root-followup-hint" aria-label="Add Container, Grid, or Widget to page root" @click.stop="showToolboxPanel()">
								<span class="pb-root-followup-icon"><i class="bi bi-plus-lg"></i></span>
								<span class="pb-root-followup-text"><span class="root-drop-label">Add to page root</span><span>Container, Grid, or Widget</span></span>
							</button>
						</template>
					</draggable>
				</div>
			</div>
			</div>
		</section>
		<button v-if="leftCollapsed && !previewMode" type="button" class="floating-expand left" title="Open elements panel" @click="leftCollapsed = false"><i class="bi bi-layout-sidebar-inset"></i></button>
		</main>

		<div
			v-if="contextMenu.visible"
			class="pb-context-menu"
			:style="{ left: contextMenu.x + 'px', top: contextMenu.y + 'px' }"
			role="menu"
			aria-label="Element actions"
			@click.stop
			@contextmenu.stop.prevent="closeContextMenu"
		>
			<template v-for="item in contextMenu.items" :key="item.id">
				<div v-if="item.separator" class="pb-context-menu-separator" role="separator"></div>
				<button
					v-else
					type="button"
					class="pb-context-menu-item"
					:class="{ danger: item.danger }"
					role="menuitem"
					@click="runContextMenuAction(item)"
				>
					<span>{{ item.label }}</span>
					<kbd v-if="item.shortcut">{{ item.shortcut }}</kbd>
				</button>
			</template>
		</div>

	<div v-if="containerResizeOverlay.visible" class="pb-container-resize-overlay" :style="{ left: containerResizeOverlay.x + 'px', top: containerResizeOverlay.y + 'px' }">{{ containerResizeOverlay.text }}</div>

	<teleport to="body">
		<div v-if="automaticCompiledNativeState.visible" class="pb-automatic-compiled-native-modal" role="dialog" aria-modal="true" aria-labelledby="pb-automatic-compiled-native-title" @click.self="closeAutomaticCompiledNativeImport" @keydown.esc="closeAutomaticCompiledNativeImport">
			<input ref="automaticCompiledNativeFileInput" class="pb-automatic-compiled-native-file-input" type="file" accept=".html,.htm,.zip,text/html,application/zip" @change="onAutomaticCompiledNativeFileChange">
			<div class="pb-automatic-compiled-native-panel">
				<header class="pb-automatic-compiled-native-header">
					<div>
						<span class="pb-automatic-compiled-native-eyebrow">MEASUREMENT-DRIVEN IMPORT</span>
						<h2 id="pb-automatic-compiled-native-title">Compiled Native layout analyzer</h2>
						<p>Source CSS diukur pada browser terisolasi. Tidak ada widget atau layout yang dipilih diam-diam.</p>
					</div>
					<div class="pb-automatic-compiled-native-header-actions">
						<span v-if="automaticCompiledNativeState.status==='loading'" class="pb-automatic-compiled-native-status is-loading"><i class="bi bi-arrow-repeat"></i> Measuring…</span>
						<span v-else-if="automaticCompiledNativeState.status==='ready'" class="pb-automatic-compiled-native-status is-ready"><i class="bi bi-check-circle"></i> Measurement ready</span>
						<button type="button" class="pb-automatic-compiled-native-close" title="Close" @click="closeAutomaticCompiledNativeImport"><i class="bi bi-x-lg"></i></button>
					</div>
				</header>

				<div v-if="automaticCompiledNativeState.status==='idle'" class="pb-automatic-compiled-native-empty">
					<i class="bi bi-file-earmark-code"></i>
					<strong>Choose an HTML, HTM, or ZIP source</strong>
					<span>Framework CSS akan dikumpulkan terlebih dahulu, lalu source diukur pada desktop, tablet, dan mobile.</span>
					<button type="button" class="pb-automatic-compiled-native-primary" @click="automaticCompiledNativeFileInput?.click()"><i class="bi bi-upload"></i> Choose source</button>
				</div>
				<div v-else-if="automaticCompiledNativeState.status==='loading'" class="pb-automatic-compiled-native-loading">
					<div class="pb-automatic-compiled-native-spinner" aria-hidden="true"></div>
					<strong>Measuring source layout…</strong>
					<span>{{ automaticCompiledNativeState.fileName }}</span>
				</div>
				<div v-else-if="automaticCompiledNativeState.status==='error'" class="pb-automatic-compiled-native-error" role="alert">
					<i class="bi bi-exclamation-triangle"></i><strong>Analysis failed</strong><span>{{ automaticCompiledNativeState.error }}</span>
					<button type="button" class="pb-automatic-compiled-native-primary" @click="automaticCompiledNativeFileInput?.click()">Choose another source</button>
				</div>
				<template v-else>
					<template v-if="automaticCompiledNativeState.stage==='review'">
					<div class="pb-automatic-compiled-native-toolbar">
						<div class="pb-automatic-compiled-native-file-meta"><i class="bi bi-file-earmark-code"></i><div><strong>{{ automaticCompiledNativeState.fileName }}</strong><small>{{ automaticCompiledNativeState.source?.entry }} · {{ automaticCompiledNativeState.source?.framework }}</small></div></div>
						<div class="pb-automatic-compiled-native-toolbar-actions"><label>CSS universe<select v-model="automaticCompiledNativeState.framework" aria-label="CSS framework" @change="onAutomaticCompiledNativeFrameworkChange"><option value="auto">Auto detect</option><option value="plain_css">Plain CSS</option><option value="tailwind">Tailwind static</option><option value="bootstrap5">Bootstrap 5 CSS</option></select></label><button type="button" class="pb-automatic-compiled-native-secondary" @click="automaticCompiledNativeFileInput?.click()"><i class="bi bi-arrow-repeat"></i> Analyze another</button></div>
					</div>
					<div class="pb-automatic-compiled-native-body">
						<aside class="pb-automatic-compiled-native-sections" aria-label="Detected source sections">
							<div class="pb-automatic-compiled-native-panel-label"><span>Source sections</span><strong>{{ automaticCompiledNativeSections.length }}</strong></div>
							<button v-for="section in automaticCompiledNativeSections" :key="'auto-cn-section-'+section.id" type="button" class="pb-automatic-compiled-native-section-item" :class="{ active: String(automaticCompiledNativeState.selectedSectionId)===String(section.id) }" @click="selectAutomaticCompiledNativeSection(section)">
								<span class="pb-automatic-compiled-native-section-kind">{{ section.kind }}</span><strong>{{ section.label || section.id }}</strong><small>{{ Math.round(Number(section.boundaryConfidence || 0) * 100) }}% boundary confidence</small>
								<span v-if="section.diagnostics?.length" class="pb-automatic-compiled-native-warning"><i class="bi bi-exclamation-triangle"></i>{{ section.diagnostics.length }}</span>
							</button>
						</aside>
						<section class="pb-automatic-compiled-native-preview" aria-label="Source preview">
							<div class="pb-automatic-compiled-native-panel-label"><span>Source preview</span><small>{{ automaticCompiledNativeSelectedSection?.sourceSelector || 'Full source' }}</small></div>
							<div class="pb-automatic-compiled-native-iframe-shell"><iframe :srcdoc="automaticCompiledNativeSourceDoc" title="Isolated imported source preview" sandbox=""></iframe></div>
						</section>
						<aside class="pb-automatic-compiled-native-inspector" aria-label="Measured layout evidence">
							<div class="pb-automatic-compiled-native-inspector-heading"><div><span class="pb-automatic-compiled-native-panel-label">Measured layout</span><strong>{{ automaticCompiledNativeSelectedSection?.label || 'Select a section' }}</strong></div><select v-model="automaticCompiledNativeState.selectedViewport" aria-label="Measurement viewport"><option v-for="viewport in automaticCompiledNativeState.viewports" :key="'auto-cn-viewport-'+viewport.name" :value="viewport.name">{{ viewport.name }} · {{ viewport.width }}px</option></select></div>
							<div v-if="automaticCompiledNativeSelectedLayout" class="pb-automatic-compiled-native-layout-card">
								<div class="pb-automatic-compiled-native-metric-row"><span>Mode</span><select :value="automaticCompiledNativeSelectedLayout.mode" @change="automaticCompiledNativeOverrideMode"><option value="stack">Stack</option><option value="flex">Flex</option><option value="grid">Grid</option><option value="unclassified">Unclassified</option></select></div>
								<div class="pb-automatic-compiled-native-metric-grid"><label>Columns<input type="number" min="1" max="12" :value="automaticCompiledNativeSelectedLayout.columns" @change="automaticCompiledNativeOverrideColumns"></label><div><span>Confidence</span><strong>{{ Math.round(Number(automaticCompiledNativeSelectedLayout.confidence || 0) * 100) }}%</strong></div></div>
								<label class="pb-automatic-compiled-native-track-field">Tracks<input type="text" :value="(automaticCompiledNativeSelectedLayout.tracks || []).join(' ')" @change="automaticCompiledNativeOverrideTracks"><small>Space-separated CSS track values; count must match columns.</small></label>
								<div class="pb-automatic-compiled-native-facts"><span>Gap <strong>{{ automaticCompiledNativeSelectedLayout.gap || '0' }}</strong></span><span>Rule <strong>{{ automaticCompiledNativeSelectedLayout.evidence?.rule || '—' }}</strong></span></div>
							</div>
							<div v-else class="pb-automatic-compiled-native-inspector-empty">No layout evidence for this section.</div>
							<details v-if="automaticCompiledNativeSelectedLayout?.evidence" class="pb-automatic-compiled-native-evidence" open><summary>Decision evidence</summary><div class="pb-automatic-compiled-native-rule-list"><span v-for="rule in (automaticCompiledNativeSelectedLayout.evidence.rules || [])" :key="rule"><i class="bi bi-check2"></i>{{ rule }}</span></div><pre>{{ automaticCompiledNativeFormatStyle(automaticCompiledNativeSelectedLayout.evidence.computedStyle) }}</pre></details>
							<details v-if="automaticCompiledNativeSelectedSourceNode" class="pb-automatic-compiled-native-evidence"><summary>Source box model</summary><pre>{{ automaticCompiledNativeFormatStyle(automaticCompiledNativeSelectedSourceNode.computedStyleByViewport?.[automaticCompiledNativeState.selectedViewport] || automaticCompiledNativeSelectedSourceNode.computedStyle) }}</pre></details>
							<div v-if="automaticCompiledNativeSelectedLayout?.diagnostics?.length" class="pb-automatic-compiled-native-diagnostics"><strong><i class="bi bi-exclamation-triangle"></i> Diagnostics</strong><span v-for="diagnostic in automaticCompiledNativeSelectedLayout.diagnostics" :key="diagnostic.code">{{ diagnostic.message }}</span></div>
						</aside>
					</div>
					<footer class="pb-automatic-compiled-native-footer"><div><span v-if="automaticCompiledNativeState.corrections.length">{{ automaticCompiledNativeState.corrections.length }} explicit correction(s) recorded</span><span v-else>Automatic decisions remain reviewable and traceable.</span></div><div class="pb-automatic-compiled-native-footer-actions"><span class="pb-automatic-compiled-native-blocked"><i class="bi bi-hand-index"></i> Widget choice is manual</span><button type="button" class="pb-automatic-compiled-native-primary" @click="startAutomaticCompiledNativeMapping">Continue to widget mapping</button><button type="button" class="pb-automatic-compiled-native-secondary" @click="closeAutomaticCompiledNativeImport">Close review</button></div></footer>
					</template>
					<template v-else-if="automaticCompiledNativeState.stage==='mapping'">
						<div class="pb-automatic-compiled-native-mapping">
							<aside class="pb-automatic-compiled-native-mapping-sections"><div class="pb-automatic-compiled-native-panel-label"><span>Sections to map</span><strong>{{ automaticCompiledNativeMappableSections.length }}</strong></div><template v-for="section in automaticCompiledNativeMappableSections" :key="'auto-cn-map-section-'+section.id"><button type="button" class="pb-automatic-compiled-native-map-section" :class="{ active: String(automaticCompiledNativeState.selectedSectionId)===String(section.id) }" @click="selectAutomaticCompiledNativeSection(section)"><strong>{{ section.label || section.id }}</strong><small>{{ automaticCompiledNativeSourceBlockCount(section) }} visual blocks</small></button></template></aside>
							<section class="pb-automatic-compiled-native-mapping-source-preview"><div class="pb-automatic-compiled-native-panel-label"><span>Source preview</span><small>{{ automaticCompiledNativeSelectedSection?.sourceSelector || 'Full source' }}</small></div><div class="pb-automatic-compiled-native-iframe-shell"><iframe :srcdoc="automaticCompiledNativeSourceDoc" title="Isolated normalized source preview" sandbox=""></iframe></div><div v-if="automaticCompiledNativeSelectedMappingBlock" class="pb-automatic-compiled-native-selection-summary"><span>Selected visual block</span><strong>{{ automaticCompiledNativeSelectedMappingBlock.id || automaticCompiledNativeSelectedMappingBlock.sourceId }}</strong><small>{{ automaticCompiledNativeSelectedMappingBlock.mappingRole }} · {{ automaticCompiledNativeSelectedMappingBlock.mappingKind }}</small></div></section>
							<section class="pb-automatic-compiled-native-mapping-content"><div class="pb-automatic-compiled-native-mapping-heading"><div><span class="pb-automatic-compiled-native-eyebrow">MANUAL TARGET SELECTION</span><h3>{{ automaticCompiledNativeSelectedSection?.label || 'Section' }}</h3><p>Mapping unit mengikuti struktur visual; inline member tetap berada di dalam parent.</p></div><div class="pb-automatic-compiled-native-root-layout"><span>Root layout</span><strong>{{ automaticCompiledNativeSelectedLayout?.mode || '—' }} · {{ automaticCompiledNativeSelectedLayout?.columns || 1 }} col</strong></div></div><div v-if="automaticCompiledNativeSelectedMappingRows.length" class="pb-automatic-compiled-native-source-block-list"><article v-for="block in automaticCompiledNativeSelectedMappingRows" :key="'auto-cn-block-'+block.sourceId" class="pb-automatic-compiled-native-source-block" :class="{ active: String(automaticCompiledNativeState.selectedMappingBlockId)===String(block.sourceId) }" :style="{ '--pb-map-depth': block.depth }" @click="selectAutomaticCompiledNativeMappingBlock(block)"><div class="pb-automatic-compiled-native-source-block-copy"><div class="pb-automatic-compiled-native-source-block-meta"><button v-if="block.hasMappingChildren" type="button" class="pb-automatic-compiled-native-tree-toggle" :aria-expanded="block.expanded ? 'true' : 'false'" :title="block.expanded ? 'Collapse nested blocks' : 'Expand nested blocks'" @click.stop="toggleAutomaticCompiledNativeMappingNode(block)">{{ block.expanded ? '−' : '+' }}</button><span class="pb-automatic-compiled-native-source-tag">{{ block.mappingRole || 'content' }} · {{ block.tag }}</span></div><strong>{{ block.id || block.sourceId }}</strong><p v-if="block.mappingRole === 'content' || block.mappingRole === 'composite'">{{ block.textSummary || 'No text content · inspect source HTML' }}</p><small v-else>{{ block.childMappingIds?.length || 0 }} nested block(s) · {{ block.memberSourceIds?.length || 0 }} inline/raw member(s)</small><div v-if="block.candidateWidgets?.length" class="pb-automatic-compiled-native-suggestion"><span>Suggested: {{ block.candidateWidgets[0].type }} · {{ Math.round(Number(block.candidateWidgets[0].score || 0) * 100) }}%</span><small>{{ (block.candidateWidgets[0].reasons || []).join(' · ') }}</small></div></div><label class="pb-automatic-compiled-native-widget-select"><span>Target widget</span><select :value="automaticCompiledNativeMappingValue(block.sourceId)" @change="setAutomaticCompiledNativeWidget(block.sourceId, $event)"><option value="">Select widget manually</option><option v-for="option in automaticCompiledNativeWidgetOptions" :key="'auto-cn-option-'+option.type" :value="option.type">{{ option.label }} · {{ option.group }}</option></select></label><details v-if="block.memberSourceIds?.length" class="pb-automatic-compiled-native-raw-details" @click.stop><summary>Raw DOM details ({{ block.memberSourceIds.length }} member(s))</summary><ul><li v-for="memberId in block.memberSourceIds" :key="'auto-cn-member-'+block.sourceId+'-'+memberId"><code>{{ memberId }}</code> · {{ automaticCompiledNativeFindSourceNode(memberId)?.tag || 'node' }}<span v-if="automaticCompiledNativeFindSourceNode(memberId)?.textContent"> · {{ automaticCompiledNativeFindSourceNode(memberId).textContent.slice(0, 90) }}</span></li></ul></details></article></div><div v-else class="pb-automatic-compiled-native-inspector-empty">Section ini tidak memiliki visual mapping block yang dapat dipetakan.</div><div v-if="automaticCompiledNativeSelectedMappingBlock" class="pb-automatic-compiled-native-block-style-inspector"><div class="pb-automatic-compiled-native-block-style-heading"><div><span class="pb-automatic-compiled-native-eyebrow">BLOCK EVIDENCE</span><strong>{{ automaticCompiledNativeSelectedMappingBlock.id || automaticCompiledNativeSelectedMappingBlock.sourceId }}</strong></div><span>{{ automaticCompiledNativeSelectedMappingBlock.mappingRole }} · {{ automaticCompiledNativeSelectedMappingBlock.mappingKind }}</span></div><div class="pb-automatic-compiled-native-block-style-facts"><span>Tag <strong>{{ automaticCompiledNativeSelectedMappingBlock.tag }}</strong></span><span>Children <strong>{{ automaticCompiledNativeSelectedMappingBlock.childMappingIds?.length || 0 }}</strong></span><span>Members <strong>{{ automaticCompiledNativeSelectedMappingBlock.memberSourceIds?.length || 0 }}</strong></span></div><details open><summary>Computed style · {{ automaticCompiledNativeState.selectedViewport }}</summary><pre>{{ automaticCompiledNativeFormatStyle(automaticCompiledNativeSourceStyle(automaticCompiledNativeSelectedMappingBlock, automaticCompiledNativeState.selectedViewport)) }}</pre></details><details><summary>Raw HTML / attributes</summary><div class="pb-automatic-compiled-native-raw-html">{{ automaticCompiledNativeSelectedMappingBlock.innerHTML || '(empty)' }}</div><pre>{{ automaticCompiledNativeFormatStyle(automaticCompiledNativeSelectedMappingBlock.attributes || []) }}</pre></details></div></section>
						</div>
						<footer class="pb-automatic-compiled-native-footer"><div><span>{{ automaticCompiledNativeMappedBlockCount }} mapped block(s)</span><span v-if="automaticCompiledNativeMissingBlockCount"> · {{ automaticCompiledNativeMissingBlockCount }} block(s) still need a widget</span></div><div class="pb-automatic-compiled-native-footer-actions"><button type="button" class="pb-automatic-compiled-native-secondary" @click="backToAutomaticCompiledNativeReview">Back to layout review</button><button type="button" class="pb-automatic-compiled-native-primary" :class="{ 'is-validation-blocked': automaticCompiledNativeMissingBlockCount > 0 }" :aria-disabled="automaticCompiledNativeMissingBlockCount > 0" :title="automaticCompiledNativeMissingBlockCount ? 'Choose a registered widget for every source block before preview.' : 'Preview the generated target.'" @click="buildAutomaticCompiledNativeTarget">Preview target</button></div></footer>
					</template>
					<template v-else>
						<div v-if="automaticCompiledNativeReviewCssNotes.length" class="pb-automatic-compiled-native-residual-css"><strong>Scoped Custom CSS review</strong><p>These patches preserve residual visual styles. Review them before copying to Custom CSS; they are never sent to Custom JavaScript.</p><pre v-for="note in automaticCompiledNativeReviewCssNotes" :key="note.reasonCode+'-'+note.sectionId">{{ note.cssPatch }}</pre></div>
						<div v-if="automaticCompiledNativeLocalAssets.length" class="pb-automatic-compiled-native-asset-mappings"><strong>Local asset mapping</strong><p>Choose or paste a persistent File Manager/public URL before Apply.</p><label v-for="asset in automaticCompiledNativeLocalAssets" :key="asset.mappingId"><span>{{ asset.sourcePath }}</span><input type="url" :value="automaticCompiledNativeState.assetMappings[asset.mappingId] || ''" placeholder="/storage/... or https://..." @input="setAutomaticCompiledNativeAssetMapping(asset.mappingId, $event)"></label></div>
						<div class="pb-automatic-compiled-native-target-preview"><div class="pb-automatic-compiled-native-target-heading"><div><span class="pb-automatic-compiled-native-eyebrow">TARGET BLUEPRINT</span><h3>Canvas preview before Apply</h3><p>Node target dibuat dari widget yang Anda pilih. Canvas belum berubah.</p></div><label>Canvas action<select v-model="automaticCompiledNativeState.applyMode"><option value="append">Add to current Canvas</option><option value="replace">Replace current Canvas</option></select></label></div><div v-if="automaticCompiledNativeTargetPreview.length" class="pb-automatic-compiled-native-target-list"><article v-for="node in automaticCompiledNativeTargetPreview" :key="'auto-cn-target-'+node.id" class="pb-automatic-compiled-native-target-card"><header><div><strong>{{ node.label }}</strong><small>{{ node.type }} · {{ node.settings?.displayType || (isGrid(node.type) ? 'grid' : 'layout') }} · source {{ node.sourceSectionId }}</small></div><span>{{ node.settings?.columns || node.settings?.gridColumns || (node.children || []).length || 1 }} columns</span></header><div v-if="node.columns" class="pb-automatic-compiled-native-target-columns"><div v-for="(column, index) in node.columns" :key="column.id" class="pb-automatic-compiled-native-target-column"><span>Column {{ index + 1 }}</span><div v-for="child in column.children" :key="child.id" class="pb-automatic-compiled-native-target-widget"><i class="bi bi-box"></i>{{ child.type }} <small>{{ child.sourceId }}</small></div></div></div><div v-else class="pb-automatic-compiled-native-target-columns is-flow"><div v-for="child in (node.children || [])" :key="child.id" class="pb-automatic-compiled-native-target-widget"><i class="bi bi-box"></i>{{ child.type }} <small>{{ child.sourceId }}</small></div></div></article></div><div v-else class="pb-automatic-compiled-native-inspector-empty">Target belum terbentuk.</div><details class="pb-automatic-compiled-native-target-report" open><summary>Pre-apply validation</summary><div class="pb-automatic-compiled-native-target-report-grid"><span>Mapped blocks <strong>{{ automaticCompiledNativeTargetReport.mappedBlocks }}</strong></span><span>Target sections <strong>{{ automaticCompiledNativeTargetReport.targetSections }}</strong></span><span :class="automaticCompiledNativeTargetReport.canApply ? 'is-valid' : 'is-blocked'">{{ automaticCompiledNativeTargetReport.canApply ? (automaticCompiledNativePendingAssetCount ? 'Ready for partial apply' : 'Ready to apply') : 'Blocked' }}</span><span v-if="automaticCompiledNativePendingAssetCount" class="is-partial">{{ automaticCompiledNativePendingAssetCount }} asset(s) pending</span></div><ul v-if="automaticCompiledNativeTargetReport.structuralErrors?.length"><li v-for="error in automaticCompiledNativeTargetReport.structuralErrors" :key="error.code+'-'+(error.sourceId || '')+'-'+(error.viewport || '')">{{ error.message }} <small>{{ error.sourceId || error.sectionId || '' }} {{ error.viewport || '' }}</small></li></ul></details></div>
						<footer class="pb-automatic-compiled-native-footer"><div><span v-if="automaticCompiledNativePendingAssetCount" class="pb-automatic-compiled-native-partial"><i class="bi bi-exclamation-circle"></i> Ready for partial apply · {{ automaticCompiledNativePendingAssetCount }} asset(s) pending</span><span v-else-if="automaticCompiledNativeTargetReport.canApply" class="pb-automatic-compiled-native-ready"><i class="bi bi-check-circle"></i> Target passed structural validation</span><span v-else class="pb-automatic-compiled-native-blocked"><i class="bi bi-lock"></i> Apply blocked until validation passes</span></div><div class="pb-automatic-compiled-native-footer-actions"><button type="button" class="pb-automatic-compiled-native-secondary" @click="backToAutomaticCompiledNativeMapping">Back to mapping</button><button type="button" class="pb-automatic-compiled-native-primary" :disabled="!automaticCompiledNativeCanCompile" :title="automaticCompiledNativePendingAssetCount ? 'Apply layout now; map pending assets later.' : 'Apply target to Canvas.'" @click="applyAutomaticCompiledNativeToCanvas">{{ automaticCompiledNativeApplyLabel }}</button></div></footer>
					</template>
				</template>
			</div>
		</div>
	</teleport>

	<teleport to="body">
		<div v-if="showCssEditor" class="pb-css-editor-modal" @click.self="closeCustomCssEditor">
			<div class="pb-css-editor-panel" :class="{ fullscreen: cssEditorFullscreen }">
				<div class="pb-css-editor-header">
					<div class="pb-css-editor-title"><i class="fas fa-code"></i><span>Custom CSS Editor</span></div>
					<div class="pb-css-editor-actions">
						<button type="button" class="pb-css-editor-icon-btn" :title="cssEditorFullscreen ? 'Exit fullscreen' : 'Fullscreen'" @click="cssEditorFullscreen = !cssEditorFullscreen">
							<i class="fas" :class="cssEditorFullscreen ? 'fa-compress' : 'fa-expand'"></i>
						</button>
						<button type="button" class="pb-css-editor-icon-btn danger" title="Close" @click="closeCustomCssEditor"><i class="fas fa-times"></i></button>
					</div>
				</div>
				<div class="pb-css-editor-body">
					<div class="pb-css-editor-hint">
						<i class="fas fa-info-circle"></i>
						<div><span>Tulis CSS kustom di sini. Gunakan <code>.class-name</code> atau <code>#id-name</code> dari field CSS ID / CSS Class pada widget, column, atau container.</span></div>
					</div>
					<div class="pb-css-editor-toolbar">
						<form class="pb-css-editor-tool" @submit.prevent="goToCustomCssLine">
							<label>Line</label>
							<input class="pb-css-editor-tool-input is-line" type="number" min="1" :max="customCssLineCount" v-model="customCssGotoLine" placeholder="Line">
							<button type="submit" class="pb-css-editor-tool-btn" title="Go to line"><i class="fas fa-arrow-down"></i></button>
						</form>
						<div class="pb-css-editor-tool is-search">
							<label>Search</label>
							<input class="pb-css-editor-tool-input" type="search" v-model="customCssSearchQuery" placeholder="Search code...">
							<button type="button" class="pb-css-editor-tool-btn" title="Find now" @click="searchCustomCssCode(true)"><i class="fas fa-search"></i></button>
						</div>
					</div>
					<div class="pb-css-editor-code-shell">
						<div ref="customCssEditorGutter" class="pb-css-editor-gutter">
							<button
								v-for="line in customCssLineNumbers"
								:key="'custom-css-line-'+line"
								type="button"
								class="pb-css-editor-line-number"
								:class="{ active: customCssActiveLine===line }"
								@click="customCssGotoLine = line; goToCustomCssLine()"
							>{{ line }}</button>
						</div>
						<textarea
							ref="customCssEditorTextarea"
							class="pb-css-editor-textarea"
							v-model="customCss"
							placeholder=".my-custom-class {
  color: #333;
  font-size: 18px;
}

#my-section {
  background: linear-gradient(135deg, #667eea, #764ba2);
  padding: 60px 0;
}"
							@keydown.tab.prevent="handleCustomCssTab"
							@keydown.esc="closeCustomCssEditor"
							@scroll="syncCustomCssEditorScroll"
							spellcheck="false"
							autocomplete="off"
						></textarea>
					</div>
				</div>
				<div class="pb-css-editor-footer">
					<div class="pb-css-editor-count"><i class="fas fa-code"></i> {{ customCssCharCount }} chars / {{ customCssLineCount }} lines</div>
					<div class="pb-css-editor-footer-actions">
						<button type="button" class="pb-css-editor-btn danger" @click="clearCustomCss"><i class="fas fa-trash"></i> Clear</button>
						<button type="button" class="pb-css-editor-btn primary" @click="applyCustomCssEditorChanges"><i class="fas fa-check"></i> Apply & Close</button>
					</div>
				</div>
			</div>
		</div>
	</teleport>

	<teleport to="body">
		<div v-if="showJsEditor" class="pb-js-editor-modal" role="dialog" aria-modal="true" aria-labelledby="pb-js-editor-title" @click.self="closeCustomJsEditor" @keydown.esc="closeCustomJsEditor" @keydown="trapCustomJsModalFocus">
			<div class="pb-js-editor-panel" :class="{ fullscreen: jsEditorFullscreen }">
				<div class="pb-js-editor-header">
					<div class="pb-js-editor-title" id="pb-js-editor-title"><i class="bi bi-filetype-js"></i><span>Custom JavaScript Editor</span></div>
					<div class="pb-js-editor-actions">
						<button type="button" class="pb-js-editor-icon-btn" :title="jsEditorFullscreen ? 'Exit fullscreen' : 'Fullscreen'" @click="jsEditorFullscreen = !jsEditorFullscreen">
							<i class="fas" :class="jsEditorFullscreen ? 'fa-compress' : 'fa-expand'"></i>
						</button>
						<button type="button" class="pb-js-editor-icon-btn danger" title="Close" @click="closeCustomJsEditor"><i class="fas fa-times"></i></button>
					</div>
				</div>
				<div class="pb-js-editor-body">
					<div class="pb-js-editor-hint">
						<i class="fas fa-shield-alt" aria-hidden="true"></i>
						<span>Kode dianalisis tanpa dijalankan di editor. Perubahan halaman tidak otomatis menimpa Custom JavaScript page ini.</span>
					</div>
					<div class="pb-js-editor-toolbar">
						<form class="pb-js-editor-tool" @submit.prevent="goToCustomJsLine">
							<label for="pb-js-editor-line">Line</label>
							<input id="pb-js-editor-line" class="pb-js-editor-tool-input is-line" type="number" min="1" :max="customJsLineCount" v-model="customJsGotoLine" placeholder="Line">
							<button type="submit" class="pb-js-editor-tool-btn" title="Go to line"><i class="fas fa-arrow-down"></i></button>
						</form>
						<div class="pb-js-editor-tool is-search">
							<label for="pb-js-editor-search">Search</label>
							<input id="pb-js-editor-search" class="pb-js-editor-tool-input" type="search" v-model="customJsSearchQuery" placeholder="Search code...">
							<button type="button" class="pb-js-editor-tool-btn" title="Find now" @click="searchCustomJsCode"><i class="fas fa-search"></i></button>
						</div>
						<label class="pb-js-editor-mode-field">
							<span>Execution mode</span>
							<select v-model="customJsMode" @change="onCustomJsModeChange">
								<option value="disabled">Disabled — store only</option>
								<option value="published">Published frontend — explicit opt-in</option>
							</select>
						</label>
					</div>
					<div class="pb-js-editor-code-shell">
						<div ref="customJsEditorGutter" class="pb-js-editor-gutter" aria-hidden="true">
							<button v-for="line in customJsLineNumbers" :key="'custom-js-line-'+line" type="button" class="pb-js-editor-line-number" :class="{ active: customJsActiveLine===line }" @click="customJsGotoLine = line; goToCustomJsLine()">{{ line }}</button>
						</div>
						<textarea ref="customJsEditorTextarea" class="pb-js-editor-textarea" v-model="customJs" placeholder="document.querySelector('.my-element')?.classList.add('is-ready');" aria-label="Custom JavaScript code" @input="analyzeCustomJavaScript" @keydown.tab.prevent="handleCustomJsTab" @scroll="syncCustomJsEditorScroll" spellcheck="false" autocomplete="off"></textarea>
					</div>
					<div class="pb-js-editor-diagnostics" aria-live="polite" aria-atomic="false">
						<div v-if="!customJsDiagnosticsCount" class="pb-js-editor-diagnostic is-clean"><i class="fas fa-check-circle"></i><span>No diagnostic terdeteksi. Kode tetap dianggap arbitrary dan mengikuti execution mode.</span></div>
						<div v-for="item in customJsDiagnostics" :key="'custom-js-diagnostic-'+item.key" class="pb-js-editor-diagnostic" :class="item.severity === 'blocked' ? 'is-blocked' : 'is-warning'">
							<i class="fas" :class="item.severity === 'blocked' ? 'fa-ban' : 'fa-exclamation-triangle'"></i><span>{{ item.message }}</span>
						</div>
					</div>
					<div v-if="customJsMode === 'published'" class="pb-js-editor-policy-note is-published">
						<label><input type="checkbox" v-model="customJsPublishAcknowledged"> <span>Saya memahami kode ini dapat membaca atau mengubah DOM halaman publik dan membuat browser request.</span></label>
					</div>
				</div>
				<div class="pb-js-editor-footer">
					<div class="pb-js-editor-count"><i class="bi bi-filetype-js"></i> {{ customJsCharCount }} chars / {{ customJsByteCount }} bytes / {{ customJsLineCount }} lines</div>
					<div class="pb-js-editor-footer-actions">
						<button type="button" class="pb-js-editor-btn danger" @click="clearCustomJs"><i class="fas fa-trash"></i> Clear</button>
						<button type="button" class="pb-js-editor-btn primary" @click="applyCustomJsEditorChanges">Save as Custom JavaScript</button>
					</div>
				</div>
			</div>
		</div>
	</teleport>

	<teleport to="body">
		<div v-if="showTextEditorModal && selectedSupportsRichTextModal && selectedNode" class="pb-rte-editor-modal" @click.self="closeTextEditorModal">
			<div class="pb-rte-editor-panel" :class="{ fullscreen: textEditorModalFullscreen }">
				<div class="pb-rte-editor-header">
					<div class="pb-rte-editor-title"><i class="fas fa-edit"></i><span>Text Editor</span></div>
					<div class="pb-rte-editor-actions">
						<button type="button" class="pb-rte-editor-icon-btn" :title="textEditorModalFullscreen ? 'Exit fullscreen' : 'Fullscreen'" @click="textEditorModalFullscreen = !textEditorModalFullscreen">
							<i class="fas" :class="textEditorModalFullscreen ? 'fa-compress' : 'fa-expand'"></i>
						</button>
						<button type="button" class="pb-rte-editor-icon-btn danger" title="Close" @click="closeTextEditorModal"><i class="fas fa-times"></i></button>
					</div>
				</div>
				<div class="pb-rte-editor-body">
					<div class="pb-rte-editor-hint">
						<i class="fas fa-info-circle"></i>
						<span>Edit konten teks dengan ruang yang lebih luas. Perubahan langsung tersinkron ke preview dan editor sidebar.</span>
					</div>
					<div class="pb-rte-editor-field">
						<CkEditorField :model-value="selectedNode.settings.html" @update:modelValue="setTextEditorHtml" />
					</div>
				</div>
				<div class="pb-rte-editor-footer">
					<div class="pb-rte-editor-count"><i class="fas fa-font"></i> {{ textEditorModalSummary }}</div>
					<div class="pb-rte-editor-footer-actions">
						<button type="button" class="pb-rte-editor-btn primary" @click="closeTextEditorModal"><i class="fas fa-check"></i> Apply & Close</button>
					</div>
				</div>
			</div>
		</div>
	</teleport>

	<teleport to="body">
		<div v-if="showIconLibraryModal" class="pb-icon-library-modal" @click.self="closeIconLibrary">
			<div class="pb-icon-library-panel">
				<div class="pb-icon-library-header">
					<div class="pb-icon-library-title"><i class="fab fa-font-awesome-flag"></i><span>ICON LIBRARY</span></div>
					<button type="button" class="pb-icon-library-close" title="Close" @click="closeIconLibrary"><i class="fas fa-times"></i></button>
				</div>
				<div class="pb-icon-library-body">
					<aside class="pb-icon-library-sidebar">
						<button
							v-for="group in iconLibraryGroups"
							:key="'icon-group-' + group.key"
							type="button"
							class="pb-icon-library-group"
							:class="{ active: iconLibraryGroup===group.key }"
							@click="iconLibraryGroup=group.key"
						>
							<i :class="group.icon"></i>
							<span>{{ group.label }}</span>
						</button>
					</aside>
					<div class="pb-icon-library-content">
						<div class="pb-icon-library-search">
							<input class="pb-input" type="search" v-model="iconLibrarySearch" placeholder="Filter by name...">
							<i class="fas fa-search"></i>
						</div>
						<div v-if="iconLibraryLoading" class="pb-icon-library-state">Loading local Font Awesome library...</div>
						<div v-else-if="iconLibraryError" class="pb-icon-library-state is-error">{{ iconLibraryError }}</div>
						<div v-else-if="!filteredIconLibraryIcons.length" class="pb-icon-library-state">No icons match this filter.</div>
						<div v-else class="pb-icon-library-grid">
							<button
								v-for="item in filteredIconLibraryIcons"
								:key="item.id"
								type="button"
								class="pb-icon-library-item"
								:class="{ active: iconLibrarySelected && iconLibrarySelected.id===item.id }"
								@click="selectIconLibraryItem(item)"
								@dblclick="selectIconLibraryItem(item); insertSelectedIcon()"
							>
								<i :class="item.className"></i>
								<span>{{ item.label }}</span>
							</button>
						</div>
					</div>
				</div>
				<div class="pb-icon-library-footer">
					<div class="pb-icon-library-footer-copy" v-if="iconLibrarySelected">
						<span>{{ iconLibrarySelected.label }}</span>
						<small>{{ fontAwesomeStyleLabel(iconLibrarySelected.style) }}</small>
					</div>
					<div class="pb-icon-library-footer-copy" v-else>Select an icon from the local library.</div>
					<div class="pb-icon-library-footer-actions">
						<button type="button" class="pb-icon-library-btn" @click="closeIconLibrary">Close</button>
						<button type="button" class="pb-icon-library-btn primary" :disabled="!iconLibrarySelected" @click="insertSelectedIcon">Insert</button>
					</div>
				</div>
			</div>
		</div>
	</teleport>

	<teleport to="body">
		<div v-if="deleteConfirmation.visible" class="pb-modal-backdrop pb-delete-confirm-backdrop" @click.self="closeDeleteConfirmation" @keydown.esc.window="closeDeleteConfirmation">
			<div class="pb-modal pb-delete-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="pb-delete-confirm-title" aria-describedby="pb-delete-confirm-message">
				<div class="pb-delete-confirm-icon" aria-hidden="true"><i class="fas fa-trash"></i></div>
				<div class="pb-delete-confirm-copy">
					<h2 id="pb-delete-confirm-title">{{ deleteConfirmation.title }}</h2>
					<p id="pb-delete-confirm-message">{{ deleteConfirmation.message }}</p>
				</div>
				<div class="pb-delete-confirm-actions">
					<button type="button" class="pb-delete-confirm-button" autofocus @click="closeDeleteConfirmation">Cancel</button>
					<button type="button" class="pb-delete-confirm-button danger" @click="confirmPendingDeletion">{{ deleteConfirmation.confirmLabel }}</button>
				</div>
			</div>
		</div>
	</teleport>

	<teleport to="body">
		<div v-if="modal.visible" class="pb-modal-backdrop" @click.self="closeModal">
			<div class="pb-modal">
				<div class="pb-modal-header"><button class="pb-modal-close" @click="closeModal"><i class="fas fa-times"></i></button></div>
				<div class="pb-modal-body">
					<template v-if="modal.step===1">
						<div class="pb-modal-title">Which layout would you like to use?</div>
						<div class="pb-layout-type-picker">
							<button class="pb-layout-type-card" @click="pickLayout('container_flex')">
								<div class="pb-layout-preview pb-layout-preview-flex"><div class="pb-lp-block" style="flex:2"></div><div class="pb-lp-block" style="flex:1"></div></div>
								<span class="pb-layout-type-label">Flexbox</span>
							</button>
							<button class="pb-layout-type-card" @click="pickLayout('container_grid')">
								<div class="pb-layout-preview pb-layout-preview-grid"><div class="pb-lp-block"></div><div class="pb-lp-block"></div><div class="pb-lp-block"></div><div class="pb-lp-block"></div></div>
								<span class="pb-layout-type-label">Grid</span>
							</button>
						</div>
					</template>
					<template v-if="modal.step===2">
						<div class="pb-modal-title">Select your structure</div>
				<template v-if="modal.layoutType==='container_flex'||isCont(modal.layoutType)">
							<div class="pb-preset-grid">
								<button v-for="(p,i) in cPresets" :key="i" class="pb-preset-card" :title="p.label" @click="applyContPreset(p)">
									<div class="pb-preset-visual" :class="p.direction==='column'?'is-col':'is-row'">
										<template v-if="p.flexWidths">
											<div v-for="(w,wi) in p.flexWidths" :key="wi" class="pb-preset-block" :style="{flex:'0 0 '+w,width:w,minWidth:0}"></div>
										</template>
										<template v-else-if="p.direction==='column'">
											<div class="pb-preset-block" style="width:100%;height:100%"></div>
										</template>
										<template v-else>
											<div v-for="n in p.cols" :key="n" class="pb-preset-block" style="flex:1"></div>
										</template>
									</div>
								</button>
							</div>
						</template>
				<template v-else-if="isGrid(modal.layoutType)||modal.layoutType==='container_grid'">
							<div class="pb-preset-grid">
								<button v-for="cols in gPresets" :key="cols" class="pb-preset-card" :title="cols+' Column(s)'" @click="applyGridPreset(cols)">
									<div class="pb-preset-visual is-row is-dashed"><div v-for="n in cols" :key="n" class="pb-preset-block"></div></div>
								</button>
							</div>
						</template>
						<button v-if="modal.layoutType==='container_flex'||modal.layoutType==='container_grid'" class="pb-modal-back" @click="modal.step=1">
							<i class="fas fa-arrow-left"></i> Back
						</button>
					</template>
				</div>
			</div>
		</div>
	</teleport>
</div>
		`,
	}).mount('#pbElementorV24App');
})();
