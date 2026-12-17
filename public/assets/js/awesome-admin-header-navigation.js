const editor = document.getElementById('headerNavigationEditor');
		const editorOptions = window.headerNavigationEditorOptions || {};
		let currentConfig = null;
		const headerDesign = structuredClone(editorOptions.config?.design || {});

		const backgroundBlurControls = Array.from(editor.querySelectorAll('[data-header-background-blur]'), group => ({
			phase: group.dataset.headerBackgroundBlur,
			toggle: group.querySelector('input[type="checkbox"]'),
			intensity: group.querySelector('input[type="range"]'),
			output: group.querySelector('output')
		}));

		const state = {
			logoPosition: 'left',
			menuPosition: 'left',
			containerMode: 'container',
			headerBehavior: 'stay',
			headerPlacement: 'above',
			outerBackgroundMode: 'match',
			transparentColorMode: 'auto',
			linkShape: 'default',
			leafDirection: 'forward'
		};

		const jsonOutput = document.getElementById('jsonOutput');

		const controls = {
			headerBg: document.getElementById('headerBg'),
			scrolledBg: document.getElementById('scrolledBg'),
			headerText: document.getElementById('headerText'),
			linkColor: document.getElementById('linkColor'),
			linkHover: document.getElementById('linkHover'),
			linkHoverBorder: document.getElementById('linkHoverBorder'),
			linkHoverBorderLinked: document.getElementById('linkHoverBorderLinked'),
			linkFocus: document.getElementById('linkFocus'),
			linkFocusBorder: document.getElementById('linkFocusBorder'),
			linkFocusBorderLinked: document.getElementById('linkFocusBorderLinked'),
			linkActive: document.getElementById('linkActive'),
			linkActiveBorder: document.getElementById('linkActiveBorder'),
			linkActiveBorderLinked: document.getElementById('linkActiveBorderLinked'),
			linkShadowEnabled: document.getElementById('linkShadowEnabled'),
			linkShadowUnit: document.getElementById('linkShadowUnit'),
			linkShadowX: document.getElementById('linkShadowX'),
			linkShadowY: document.getElementById('linkShadowY'),
			linkShadowBlur: document.getElementById('linkShadowBlur'),
			linkShadowSpread: document.getElementById('linkShadowSpread'),
			linkShadowColor: document.getElementById('linkShadowColor'),
			linkShadowInset: document.getElementById('linkShadowInset'),
			innerBg: document.getElementById('innerBg'),
			headerPlacementControl: document.getElementById('headerPlacementControl'),
			headerPlacementHelp: document.getElementById('headerPlacementHelp'),
			outerBackgroundControl: document.getElementById('outerBackgroundControl'),
			outerBackgroundMatchControl: document.getElementById('outerBackgroundMatchControl'),
			outerBackgroundColorControl: document.getElementById('outerBackgroundColorControl'),
			outerBackgroundColor: document.getElementById('outerBackgroundColor'),
			transparentStart: document.getElementById('transparentStart'),
			transparentColorPanel: document.getElementById('transparentColorPanel'),
			transparentCustomFields: document.getElementById('transparentCustomFields'),
			transparentText: document.getElementById('transparentText'),
			transparentHover: document.getElementById('transparentHover'),
			transparentFocus: document.getElementById('transparentFocus'),
			transparentActive: document.getElementById('transparentActive'),
			animateScroll: document.getElementById('animateScroll'),
			headerHeight: document.getElementById('headerHeight'),
			headerHeightUnit: document.getElementById('headerHeightUnit'),
			headerRadiusTop: document.getElementById('headerRadiusTop'),
			headerRadiusRight: document.getElementById('headerRadiusRight'),
			headerRadiusBottom: document.getElementById('headerRadiusBottom'),
			headerRadiusLeft: document.getElementById('headerRadiusLeft'),
			headerRadiusUnit: document.getElementById('headerRadiusUnit'),
			headerRadiusLinked: document.getElementById('headerRadiusLinked'),
			headerPaddingTop: document.getElementById('headerPaddingTop'),
			headerPaddingRight: document.getElementById('headerPaddingRight'),
			headerPaddingBottom: document.getElementById('headerPaddingBottom'),
			headerPaddingLeft: document.getElementById('headerPaddingLeft'),
			headerPaddingUnit: document.getElementById('headerPaddingUnit'),
			headerPaddingLinked: document.getElementById('headerPaddingLinked'),
			navRadiusTop: document.getElementById('navRadiusTop'),
			navRadiusRight: document.getElementById('navRadiusRight'),
			navRadiusBottom: document.getElementById('navRadiusBottom'),
			navRadiusLeft: document.getElementById('navRadiusLeft'),
			navRadiusUnit: document.getElementById('navRadiusUnit'),
			navRadiusLinked: document.getElementById('navRadiusLinked'),
			leafDirectionControl: document.getElementById('leafDirectionControl'),
			containerMarginTop: document.getElementById('containerMarginTop'),
			containerMarginRight: document.getElementById('containerMarginRight'),
			containerMarginBottom: document.getElementById('containerMarginBottom'),
			containerMarginLeft: document.getElementById('containerMarginLeft'),
			containerMarginUnit: document.getElementById('containerMarginUnit'),
			containerMarginLinked: document.getElementById('containerMarginLinked'),
			stickyOffsetControl: document.getElementById('stickyOffsetControl'),
			stickyOffsetTop: document.getElementById('stickyOffsetTop'),
			marginAfterScrollEnabled: document.getElementById('marginAfterScrollEnabled'),
			marginAfterScrollControl: document.getElementById('marginAfterScrollControl'),
			containerMarginAfterScrollTop: document.getElementById('containerMarginAfterScrollTop'),
			containerMarginAfterScrollRight: document.getElementById('containerMarginAfterScrollRight'),
			containerMarginAfterScrollBottom: document.getElementById('containerMarginAfterScrollBottom'),
			containerMarginAfterScrollLeft: document.getElementById('containerMarginAfterScrollLeft'),
			containerMarginAfterScrollUnit: document.getElementById('containerMarginAfterScrollUnit'),
			containerMarginAfterScrollLinked: document.getElementById('containerMarginAfterScrollLinked'),
			sideGap: document.getElementById('sideGap'),
			sideMenuSpacing: document.getElementById('sideMenuSpacing'),
			sideButtonSpacing: document.getElementById('sideButtonSpacing'),
			deviceMode: document.getElementById('deviceMode')
		};

		const boxControls = {
			headerRadius: {
				sides: ['headerRadiusTop', 'headerRadiusRight', 'headerRadiusBottom', 'headerRadiusLeft'],
				unit: 'headerRadiusUnit',
				linked: 'headerRadiusLinked',
				defaults: ['18', '18', '18', '18']
			},
			headerPadding: {
				sides: ['headerPaddingTop', 'headerPaddingRight', 'headerPaddingBottom', 'headerPaddingLeft'],
				unit: 'headerPaddingUnit',
				linked: 'headerPaddingLinked',
				defaults: ['10', '24', '10', '24']
			},
			navRadius: {
				sides: ['navRadiusTop', 'navRadiusRight', 'navRadiusBottom', 'navRadiusLeft'],
				unit: 'navRadiusUnit',
				linked: 'navRadiusLinked',
				defaults: ['0', '0', '0', '0']
			},
			containerMargin: {
				sides: ['containerMarginTop', 'containerMarginRight', 'containerMarginBottom', 'containerMarginLeft'],
				unit: 'containerMarginUnit',
				linked: 'containerMarginLinked',
				defaults: ['0', '0', '0', '0']
			},
			containerMarginAfterScroll: {
				sides: ['containerMarginAfterScrollTop', 'containerMarginAfterScrollRight', 'containerMarginAfterScrollBottom', 'containerMarginAfterScrollLeft'],
				unit: 'containerMarginAfterScrollUnit',
				linked: 'containerMarginAfterScrollLinked',
				defaults: ['0', '0', '0', '0']
			}
		};

		const linkedColorControls = {
			active: {
				source: 'linkActive',
				target: 'linkActiveBorder',
				linked: 'linkActiveBorderLinked',
				fallback: '#e01d24',
				label: 'active'
			},
			hover: {
				source: 'linkHover',
				target: 'linkHoverBorder',
				linked: 'linkHoverBorderLinked',
				fallback: '#e01d24',
				label: 'hover'
			},
			focus: {
				source: 'linkFocus',
				target: 'linkFocusBorder',
				linked: 'linkFocusBorderLinked',
				fallback: '#c4121a',
				label: 'focus'
			}
		};

		const linkRadiusProfiles = {
			default: null,
			leafForward: null,
			leafReverse: null
		};

		const responsiveModes = ['desktop', 'tablet', 'mobile'];
		const responsiveDeviceModes = responsiveModes;
		const responsiveDeviceMeta = {
			desktop: { icon: 'fas fa-desktop', label: 'Desktop' },
			tablet: { icon: 'fas fa-tablet-alt', label: 'Tablet Portrait' },
			mobile: { icon: 'fas fa-mobile-alt', label: 'Mobile Portrait' }
		};
		let globalResponsiveMode = 'desktop';
		let openResponsiveMenu = null;
		let hasCustomAfterScrollMargin = false;
		const responsiveBoxProfiles = {};

		function unitValue(inputId, fallback = '0') {
			const numberValue = controls[inputId].value === '' ? fallback : controls[inputId].value;
			const unit = controls[`${inputId}Unit`].value;
			return `${numberValue}${unit}`;
		}

		function stickyOffsetValue() {
			const input = controls.stickyOffsetTop;
			return `${clampNumber(Number(input.value), Number(input.min), Number(input.max))}px`;
		}

		function cloneBoxProfile(profile) {
			return {
				values: profile.values.slice(),
				unit: profile.unit,
				linked: profile.linked
			};
		}

		function createBoxProfile(name, values = boxControls[name].defaults, unit = 'px', linked = isBoxLinked(name)) {
			return {
				values: values.slice(),
				unit,
				linked
			};
		}

		function readBoxProfileFromControls(name) {
			const config = boxControls[name];
			return {
				values: config.sides.map((id, index) => controls[id].value === '' ? config.defaults[index] : controls[id].value),
				unit: controls[config.unit].value,
				linked: isBoxLinked(name)
			};
		}

		function writeBoxProfileToControls(name, profile) {
			controls[boxControls[name].unit].value = profile.unit;
			setBoxLinked(name, profile.linked);
			setBoxValues(name, profile.values);
		}

		function normalizeResponsiveMode(mode) {
			return responsiveModes.includes(mode) ? mode : 'desktop';
		}

		function responsiveModeMeta(mode = globalResponsiveMode) {
			return responsiveDeviceMeta[normalizeResponsiveMode(mode)] || responsiveDeviceMeta.desktop;
		}

		function createResponsiveBoxState(profile, mode = globalResponsiveMode) {
			return {
				mode: normalizeResponsiveMode(mode),
				all: cloneBoxProfile(profile),
				desktop: null,
				tablet: null,
				mobile: null
			};
		}

		function cloneResponsiveBoxState(stateValue) {
			return {
				mode: normalizeResponsiveMode(stateValue.mode),
				all: cloneBoxProfile(stateValue.all),
				desktop: stateValue.desktop ? cloneBoxProfile(stateValue.desktop) : null,
				tablet: stateValue.tablet ? cloneBoxProfile(stateValue.tablet) : null,
				mobile: stateValue.mobile ? cloneBoxProfile(stateValue.mobile) : null
			};
		}

		function initResponsiveBoxProfiles() {
			Object.keys(boxControls).forEach(name => {
				responsiveBoxProfiles[name] = createResponsiveBoxState(readBoxProfileFromControls(name));
			});
			syncAllResponsiveBoxControls();
		}

		function activeResponsiveMode(name) {
			return normalizeResponsiveMode(responsiveBoxProfiles[name]?.mode || globalResponsiveMode);
		}

		function saveActiveBoxProfile(name) {
			const store = responsiveBoxProfiles[name];
			if (!store) return;
			const mode = activeResponsiveMode(name);
			store.mode = mode;
			store[mode] = readBoxProfileFromControls(name);
			syncResponsiveBoxControl(name);
		}

		function profileForMode(name, mode) {
			const store = responsiveBoxProfiles[name];
			if (!store) return readBoxProfileFromControls(name);
			const safeMode = normalizeResponsiveMode(mode);
			return store[safeMode] || store.all;
		}

		function effectiveBoxProfile(name, device = controls.deviceMode.value) {
			const mode = responsiveDeviceModes.includes(device) ? device : globalResponsiveMode;
			return profileForMode(name, mode);
		}

		function profileCssValues(name, profile) {
			const config = boxControls[name];
			return config.sides.map((id, index) => {
				const value = profile.values[index] === '' ? config.defaults[index] : profile.values[index];
				return `${value}${profile.unit}`;
			});
		}

		function boxProfileJson(name, profile) {
			if (!profile) return null;
			const [top, right, bottom, left] = profileCssValues(name, profile);
			return {
				top,
				right,
				bottom,
				left,
				unit: profile.unit,
				linked: profile.linked
			};
		}

		function boxControlJson(name) {
			const effective = effectiveBoxProfile(name);
			const effectiveJson = boxProfileJson(name, effective);
			const store = responsiveBoxProfiles[name];
			return {
				...effectiveJson,
				mode: activeResponsiveMode(name),
				preview_device: controls.deviceMode.value,
				responsive: {
					all: boxProfileJson(name, store?.all),
					desktop: boxProfileJson(name, store?.desktop),
					tablet: boxProfileJson(name, store?.tablet),
					mobile: boxProfileJson(name, store?.mobile)
				}
			};
		}

		function isBoxLinked(name) {
			return controls[boxControls[name].linked].classList.contains('is-active');
		}

		function syncLinkedBoxValues(name, sourceId) {
			if (!isBoxLinked(name)) return;

			const sourceValue = controls[sourceId].value;
			boxControls[name].sides.forEach(id => {
				if (id !== sourceId) controls[id].value = sourceValue;
			});
		}

		function setBoxValues(name, values) {
			boxControls[name].sides.forEach((id, index) => {
				controls[id].value = values[index];
			});
		}

		function setBoxLinked(name, active) {
			const button = controls[boxControls[name].linked];
			button.classList.toggle('is-active', active);
			button.setAttribute('aria-pressed', String(active));
			const icon = button.querySelector('i');
			if (icon) {
				icon.classList.toggle('fa-link', active);
				icon.classList.toggle('fa-unlink', !active);
			}
		}

		function syncResponsiveBoxControl(name) {
			const store = responsiveBoxProfiles[name];
			if (!store) return;

			const activeMode = activeResponsiveMode(name);
			const meta = responsiveModeMeta(activeMode);
			const isOpen = openResponsiveMenu === name;

			document.querySelectorAll(`.responsive-mode-control[data-responsive-control="${name}"]`).forEach(group => {
				group.classList.toggle('is-open', isOpen);

				const trigger = group.querySelector('[data-responsive-trigger]');
				if (trigger) {
					const icon = trigger.querySelector('i');
					if (icon) icon.className = meta.icon;
					trigger.classList.toggle('has-override', Boolean(store[activeMode]));
					trigger.setAttribute('aria-expanded', String(isOpen));
					trigger.setAttribute('aria-label', `Responsive device: ${meta.label}`);
					trigger.setAttribute('title', `Responsive: ${meta.label}`);
				}

				const menu = group.querySelector('.responsive-mode-menu');
				if (menu) {
					menu.hidden = !isOpen;
					if (isOpen) positionResponsiveBoxMenu(group, menu);
				}

				group.querySelectorAll('button[data-responsive-mode]').forEach(button => {
					const mode = normalizeResponsiveMode(button.dataset.responsiveMode);
					const active = activeMode === mode;
					const hasOverride = Boolean(store[mode]);
					button.classList.toggle('is-active', active);
					button.classList.toggle('has-override', hasOverride);
					button.setAttribute('aria-selected', String(active));
				});
			});
		}

		function positionResponsiveBoxMenu(group, menu) {
			const pane = group.closest('.inspector-content').getBoundingClientRect();
			const bar = group.closest('[data-inspector-panel]').querySelector('.inspector-toolbar');
			const anchor = group.getBoundingClientRect();
			const above = anchor.top - Math.max(0, bar?.getBoundingClientRect().bottom ?? pane.top) - 6;
			const below = Math.min(pane.bottom, window.innerHeight) - anchor.bottom - 6;
			const up = below < menu.scrollHeight + 2 && above > below;
			menu.classList.toggle('opens-up', up);
			menu.style.maxHeight = Math.max(0, up ? above : below) + 'px';
		}

		function syncAllResponsiveBoxControls() {
			Object.keys(boxControls).forEach(syncResponsiveBoxControl);
		}

		function closeResponsiveBoxMenu() {
			if (!openResponsiveMenu) return;
			openResponsiveMenu = null;
			syncAllResponsiveBoxControls();
		}

		function toggleResponsiveBoxMenu(name) {
			openResponsiveMenu = openResponsiveMenu === name ? null : name;
			syncAllResponsiveBoxControls();
		}

		function saveAllActiveBoxProfiles() {
			Object.keys(boxControls).forEach(saveActiveBoxProfile);
			if (responsiveBoxProfiles.navRadius) {
				linkRadiusProfiles[currentLinkRadiusProfileKey()] = cloneResponsiveBoxState(responsiveBoxProfiles.navRadius);
			}
		}

		function switchResponsiveBoxMode(name, mode) {
			const nextMode = normalizeResponsiveMode(mode);
			saveAllActiveBoxProfiles();
			globalResponsiveMode = nextMode;
			controls.deviceMode.value = nextMode;
			Object.keys(boxControls).forEach(controlName => {
				const store = responsiveBoxProfiles[controlName];
				if (!store) return;
				store.mode = nextMode;
				writeBoxProfileToControls(controlName, profileForMode(controlName, nextMode));
			});
			openResponsiveMenu = null;
			syncAllResponsiveBoxControls();
		}

		function currentLinkRadiusProfileKey(shape = state.linkShape, direction = state.leafDirection) {
			if (shape !== 'leaf') return 'default';
			return direction === 'reverse' ? 'leafReverse' : 'leafForward';
		}

		function readLinkRadiusProfile() {
			saveActiveBoxProfile('navRadius');
			return cloneResponsiveBoxState(responsiveBoxProfiles.navRadius);
		}

		function defaultLinkRadiusProfile(key) {
			if (key === 'leafReverse') {
				return createResponsiveBoxState(createBoxProfile('navRadius', ['28', '0', '28', '0'], 'px', false));
			}

			if (key === 'leafForward') {
				return createResponsiveBoxState(createBoxProfile('navRadius', ['0', '28', '0', '28'], 'px', false));
			}

			return createResponsiveBoxState(createBoxProfile('navRadius', ['0', '0', '0', '0'], 'px', true));
		}

		function writeLinkRadiusProfile(profile) {
			responsiveBoxProfiles.navRadius = cloneResponsiveBoxState(profile);
			const mode = activeResponsiveMode('navRadius');
			writeBoxProfileToControls('navRadius', profileForMode('navRadius', mode));
			syncResponsiveBoxControl('navRadius');
		}

		function saveCurrentLinkRadiusProfile() {
			linkRadiusProfiles[currentLinkRadiusProfileKey()] = readLinkRadiusProfile();
		}

		function loadLinkRadiusProfile(key = currentLinkRadiusProfileKey()) {
			if (!linkRadiusProfiles[key]) {
				linkRadiusProfiles[key] = defaultLinkRadiusProfile(key);
			}
			writeLinkRadiusProfile(linkRadiusProfiles[key]);
		}

		function syncCurrentLinkRadiusProfile() {
			saveActiveBoxProfile('navRadius');
			linkRadiusProfiles[currentLinkRadiusProfileKey()] = cloneResponsiveBoxState(responsiveBoxProfiles.navRadius);
		}

		function switchLinkRadiusProfile(nextShape, nextDirection = state.leafDirection) {
			saveCurrentLinkRadiusProfile();
			state.linkShape = nextShape;
			state.leafDirection = nextDirection;
			loadLinkRadiusProfile();
			syncLinkShapeControls();
		}

		function applyLinkShapePreset() {
			loadLinkRadiusProfile();
		}

		function syncLinkShapeControls() {
			controls.leafDirectionControl.hidden = state.linkShape !== 'leaf';
		}

		function colorValue(inputId, fallback = '#000000') {
			const value = controls[inputId].value.trim();
			if (value === '') return 'transparent';
			const isHex = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value);
			const isFunctional = /^(rgb|rgba|hsl|hsla)\(/i.test(value);
			const isKeyword = value.toLowerCase() === 'transparent';
			return isHex || isFunctional || isKeyword ? value : fallback;
		}

		function clampNumber(value, min, max) {
			return Math.min(max, Math.max(min, value));
		}

		function parseAlpha(value) {
			if (!value) return 1;
			const normalized = value.trim();
			if (normalized.endsWith('%')) return clampNumber(Number(normalized.slice(0, -1)) / 100, 0, 1);
			return clampNumber(Number(normalized), 0, 1);
		}

		function parseColorChannel(value) {
			const normalized = value.trim();
			if (normalized.endsWith('%')) return Math.round(clampNumber(Number(normalized.slice(0, -1)), 0, 100) * 2.55);
			return clampNumber(Number(normalized), 0, 255);
		}

		function hslToRgb(hue, saturation, lightness) {
			const normalizedHue = (((hue % 360) + 360) % 360) / 360;
			const s = clampNumber(saturation, 0, 100) / 100;
			const l = clampNumber(lightness, 0, 100) / 100;

			if (s === 0) {
				const channel = Math.round(l * 255);
				return { r: channel, g: channel, b: channel };
			}

			const hueToChannel = (p, q, t) => {
				let next = t;
				if (next < 0) next += 1;
				if (next > 1) next -= 1;
				if (next < 1 / 6) return p + (q - p) * 6 * next;
				if (next < 1 / 2) return q;
				if (next < 2 / 3) return p + (q - p) * (2 / 3 - next) * 6;
				return p;
			};

			const q = l < .5 ? l * (1 + s) : l + s - (l * s);
			const p = (2 * l) - q;
			return {
				r: Math.round(hueToChannel(p, q, normalizedHue + 1 / 3) * 255),
				g: Math.round(hueToChannel(p, q, normalizedHue) * 255),
				b: Math.round(hueToChannel(p, q, normalizedHue - 1 / 3) * 255)
			};
		}

		function parseCssColor(value) {
			const normalized = value.trim().toLowerCase();
			if (normalized === 'transparent') return { r: 255, g: 255, b: 255, a: 0 };

			const hex = normalized.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i);
			if (hex) {
				return {
					r: parseInt(hex[1].slice(0, 2), 16),
					g: parseInt(hex[1].slice(2, 4), 16),
					b: parseInt(hex[1].slice(4, 6), 16),
					a: hex[2] ? parseInt(hex[2], 16) / 255 : 1
				};
			}

			const rgb = normalized.match(/^rgba?\((.+)\)$/i);
			if (rgb) {
				const parts = rgb[1].trim().split(/[\s,/]+/);
				if (parts.length >= 3) {
					return {
						r: parseColorChannel(parts[0]),
						g: parseColorChannel(parts[1]),
						b: parseColorChannel(parts[2]),
						a: parseAlpha(parts[3])
					};
				}
			}

			const hsl = normalized.match(/^hsla?\((.+)\)$/i);
			if (hsl) {
				const parts = hsl[1].trim().split(/[\s,/]+/);
				if (parts.length >= 3) {
					const rgbColor = hslToRgb(Number(parts[0].replace('deg', '')), Number(parts[1].replace('%', '')), Number(parts[2].replace('%', '')));
					return { ...rgbColor, a: parseAlpha(parts[3]) };
				}
			}

			return { r: 224, g: 29, b: 36, a: 1 };
		}

		function compositeOnWhite(color) {
			if (color.a >= 1) return color;
			return {
				r: Math.round((color.r * color.a) + (255 * (1 - color.a))),
				g: Math.round((color.g * color.a) + (255 * (1 - color.a))),
				b: Math.round((color.b * color.a) + (255 * (1 - color.a))),
				a: 1
			};
		}

		function relativeLuminance(color) {
			const channel = value => {
				const normalized = value / 255;
				return normalized <= .03928 ? normalized / 12.92 : ((normalized + .055) / 1.055) ** 2.4;
			};

			return (.2126 * channel(color.r)) + (.7152 * channel(color.g)) + (.0722 * channel(color.b));
		}

		function contrastRatio(a, b) {
			const lighter = Math.max(a, b);
			const darker = Math.min(a, b);
			return (lighter + .05) / (darker + .05);
		}

		function readableTextColor(background) {
			const bg = compositeOnWhite(parseCssColor(background));
			const bgLuminance = relativeLuminance(bg);
			const whiteContrast = contrastRatio(1, bgLuminance);
			const darkContrast = contrastRatio(relativeLuminance({ r: 16, g: 24, b: 40 }), bgLuminance);
			return whiteContrast >= darkContrast ? '#ffffff' : '#101828';
		}

		function transparentModeIsCustom() {
			return state.transparentColorMode === 'custom';
		}

		function transparentTextValue() {
			return transparentModeIsCustom()
				? colorValue('transparentText', '#ffffff')
				: '#ffffff';
		}

		function transparentStateColor(stateName) {
			const map = {
				hover: { custom: 'transparentHover', source: 'linkHover', fallback: '#e01d24' },
				focus: { custom: 'transparentFocus', source: 'linkFocus', fallback: '#c4121a' },
				active: { custom: 'transparentActive', source: 'linkActive', fallback: '#e01d24' }
			};
			const config = map[stateName];
			const inputId = transparentModeIsCustom() ? config.custom : config.source;
			return colorValue(inputId, config.fallback);
		}

		function transparentColorConfig() {
			const hover = transparentStateColor('hover');
			const focus = transparentStateColor('focus');
			const active = transparentStateColor('active');
			return {
				mode: state.transparentColorMode,
				header_text: transparentTextValue(),
				link: transparentTextValue(),
				hover,
				hover_text: readableTextColor(hover),
				hover_border: hover,
				focus,
				focus_text: readableTextColor(focus),
				focus_border: focus,
				active,
				active_text: readableTextColor(active),
				active_border: active
			};
		}

		function syncTransparentColorControls() {
			const enabled = scrollEffectsEnabled() && controls.transparentStart.checked;
			const custom = enabled && transparentModeIsCustom();
			controls.transparentColorPanel.hidden = !enabled;
			controls.transparentCustomFields.hidden = !custom;

			controls.transparentColorPanel.querySelectorAll('[data-control="transparentColorMode"] button').forEach(button => {
				button.disabled = !enabled;
				button.setAttribute('aria-disabled', String(!enabled));
			});

			[
				'transparentText',
				'transparentHover',
				'transparentFocus',
				'transparentActive'
			].forEach(id => setControlDisabled(controls[id], !custom));
		}

		function updateColorisThumbnail(input) {
			const swatch = input.closest('.clr-field')?.querySelector('button');
			if (!swatch) return;
			swatch.style.backgroundColor = input.value || 'transparent';
			swatch.style.color = input.value || 'transparent';
		}

		function isLinkedColor(name) {
			return controls[linkedColorControls[name].linked].classList.contains('is-active');
		}

		function syncLinkedColorControl(name) {
			const config = linkedColorControls[name];
			const linked = isLinkedColor(name);
			if (linked) {
				controls[config.target].value = controls[config.source].value;
				updateColorisThumbnail(controls[config.target]);
			}

			setControlDisabled(controls[config.target], linked);
			controls[config.linked].setAttribute('aria-pressed', String(linked));
			controls[config.linked].setAttribute('aria-label', linked
				? `Unlink ${config.label} border color from ${config.label} link color`
				: `Link ${config.label} border color to ${config.label} link color`);

			const icon = controls[config.linked].querySelector('i');
			if (icon) {
				icon.classList.toggle('fa-link', linked);
				icon.classList.toggle('fa-unlink', !linked);
			}
		}

		function syncLinkedColorControls() {
			Object.keys(linkedColorControls).forEach(syncLinkedColorControl);
		}

		function linkedColorValue(name) {
			const config = linkedColorControls[name];
			return isLinkedColor(name)
				? colorValue(config.source, config.fallback)
				: colorValue(config.target, config.fallback);
		}

		function shadowUnitValue(inputId, fallback = '0') {
			const value = controls[inputId].value === '' ? fallback : controls[inputId].value;
			return `${value}${controls.linkShadowUnit.value}`;
		}

		function linkShadowValue() {
			if (!controls.linkShadowEnabled.checked) return 'none';

			const inset = controls.linkShadowInset.checked ? 'inset ' : '';
			return `${inset}${shadowUnitValue('linkShadowX')} ${shadowUnitValue('linkShadowY', '8')} ${shadowUnitValue('linkShadowBlur', '18')} ${shadowUnitValue('linkShadowSpread')} ${colorValue('linkShadowColor', '#e01d242e')}`;
		}

		function syncLinkShadowControls() {
			const disabled = !controls.linkShadowEnabled.checked;
			controls.linkShadowEnabled.closest('.shadow-control')?.classList.toggle('is-disabled', disabled);
			[
				'linkShadowUnit',
				'linkShadowX',
				'linkShadowY',
				'linkShadowBlur',
				'linkShadowSpread',
				'linkShadowColor',
				'linkShadowInset'
			].forEach(id => setControlDisabled(controls[id], disabled));
			[
				'linkShadowX',
				'linkShadowY',
				'linkShadowBlur',
				'linkShadowSpread'
			].forEach(id => {
				document.querySelectorAll(`.box-stepper-btn[data-box-stepper-target="${id}"]`).forEach(button => {
					button.disabled = disabled;
					button.setAttribute('aria-disabled', String(disabled));
				});
			});
		}

		function linkShadowJson() {
			return {
				enabled: controls.linkShadowEnabled.checked,
				x: shadowUnitValue('linkShadowX'),
				y: shadowUnitValue('linkShadowY', '8'),
				blur: shadowUnitValue('linkShadowBlur', '18'),
				spread: shadowUnitValue('linkShadowSpread'),
				color: colorValue('linkShadowColor', '#e01d242e'),
				inset: controls.linkShadowInset.checked,
				value: linkShadowValue()
			};
		}

		function scrollEffectsEnabled() {
			return state.headerBehavior !== 'stay' && controls.animateScroll.checked;
		}

		function setControlDisabled(control, disabled) {
			control.disabled = disabled;
			control.setAttribute('aria-disabled', String(disabled));

			const colorisControl = control.closest('.coloris-control');
			if (colorisControl) {
				colorisControl.classList.toggle('is-disabled', disabled);
				const trigger = colorisControl.querySelector('.clr-field button');
				if (trigger) trigger.disabled = disabled;
			}

			const switchControl = control.closest('.form-check');
			if (switchControl) {
				switchControl.classList.toggle('is-disabled', disabled);
			}
		}

		function syncScrollControls() {
			const isStay = state.headerBehavior === 'stay';
			const canUseScrolledState = scrollEffectsEnabled();

			setControlDisabled(controls.animateScroll, isStay);
			setControlDisabled(controls.transparentStart, !canUseScrolledState);
			setControlDisabled(controls.scrolledBg, !canUseScrolledState);
			controls.stickyOffsetControl.hidden = state.headerBehavior !== 'sticky';
			setControlDisabled(controls.marginAfterScrollEnabled, isStay);
			controls.marginAfterScrollControl.hidden = isStay || !controls.marginAfterScrollEnabled.checked;
			syncTransparentColorControls();
		}

		function syncPlacementControls() {
			const canPlaceHeader = state.headerBehavior === 'sticky' || state.headerBehavior === 'stay';
			const isAbove = state.headerPlacement === 'above';
			const matchesSection = state.outerBackgroundMode === 'match';
			controls.headerPlacementControl.hidden = !canPlaceHeader;
			controls.headerPlacementHelp.textContent = isAbove
				? 'The first section starts below the header.'
				: 'The first section background starts behind the header. Its content stays below the menu.';
			controls.outerBackgroundControl.hidden = !canPlaceHeader || !isAbove || !controls.innerBg.checked;
			controls.outerBackgroundMatchControl.hidden = !matchesSection;
			controls.outerBackgroundColorControl.hidden = matchesSection;
		}

		function syncBackgroundBlurControls() {
			backgroundBlurControls.forEach(({ phase, toggle, intensity, output }) => {
				setControlDisabled(toggle, phase === 'after_scroll' && state.headerBehavior === 'stay');
				setControlDisabled(intensity, toggle.disabled || !toggle.checked);
				output.value = intensity.value + ' px';
			});
		}

		const sideDevice = document.getElementById('sideDevice');
		const sidePosition = document.getElementById('sidePosition');
		const sideFields = editor.querySelectorAll('[data-side-field]');
		let sideProfiles;

		function syncSidemenus() {
			const device = controls.deviceMode.value;
			const profile = sideProfiles[device];
			if (sideDevice.value !== device || !sidePosition.options.length) {
				sideDevice.value = device;
				const positions = device === 'desktop'
					? { before: 'Before menu', after: 'After menu', below: 'Below menu' }
					: { before: 'Menu top', after: 'Menu bottom', bar: 'Below logo' };
				positions.hidden = 'Hidden';
				sidePosition.replaceChildren(...Object.entries(positions).map(([value, text]) => new Option(text, value)));
			}

			const inPanel = device !== 'desktop' && ['before', 'after'].includes(profile.position);
			if (inPanel) {
				const first = profile.position === 'before';
				controls.sideMenuSpacing.labels[0].textContent = first ? 'Above menu (px)' : 'Below menu (px)';
				controls.sideButtonSpacing.labels[0].textContent = first ? 'Below buttons (px)' : 'Above buttons (px)';
			}
			sideFields.forEach(field => {
				const key = field.dataset.sideField;
				const value = String(profile[key] ?? '');
				if (field.value !== value) field.value = value;
				if (key === 'position') return;
				const spacing = field === controls.sideMenuSpacing || field === controls.sideButtonSpacing;
				field.closest('.header-property-row').hidden = spacing ? !inPanel : profile.position === 'hidden';
			});
			document.getElementById('sideMenuHelp').textContent = profile.position === 'hidden'
				? 'Buttons are hidden on this device.'
				: inPanel
					? 'Open the menu in preview. Leave spacing on Auto to use the default padding.'
					: 'Buttons without an icon always show their label.';
		}

		sideDevice.addEventListener('change', () => {
			sidePosition.replaceChildren();
			editor.querySelector('[data-preview-device="' + sideDevice.value + '"]').click();
		});

		sideFields.forEach(field => {
			const numeric = field.type === 'number';
			field.addEventListener(numeric ? 'input' : 'change', () => {
				const key = field.dataset.sideField;
				const profile = sideProfiles[controls.deviceMode.value];
				if (numeric && key !== 'gap' && field.value === '') delete profile[key];
				else profile[key] = numeric ? Math.max(0, Math.min(Number(field.max), Math.trunc(Number(field.value)))) : field.value;
				updateAll();
			});
		});

		function syncPreviewDeviceButtons() {
			const activeDevice = controls.deviceMode.value;
			editor.querySelectorAll('[data-preview-device]').forEach(button => {
				const isActive = button.dataset.previewDevice === activeDevice;
				button.classList.toggle('is-active', isActive);
				button.setAttribute('aria-pressed', String(isActive));
			});
		}

		function selectInspectorTab(tabOrName, options = {}) {
			const tabName = typeof tabOrName === 'string' ? tabOrName : tabOrName?.dataset.inspectorTab;
			const tabs = Array.from(editor.querySelectorAll('[data-inspector-tab]'));
			const panels = Array.from(editor.querySelectorAll('[data-inspector-panel]'));
			const selectedTab = tabs.find(tab => tab.dataset.inspectorTab === tabName);
			if (!selectedTab) return null;

			tabs.forEach(tab => {
				const isActive = tab === selectedTab;
				tab.classList.toggle('is-active', isActive);
				tab.setAttribute('aria-selected', String(isActive));
				tab.tabIndex = isActive ? 0 : -1;
			});

			panels.forEach(panel => {
				const isActive = panel.dataset.inspectorPanel === tabName;
				panel.classList.toggle('is-active', isActive);
				panel.hidden = !isActive;
			});

			if (options.scroll !== false) {
				const content = editor.querySelector('.inspector-content');
				if (content) content.scrollTop = 0;
			}

			editor.dispatchEvent(new CustomEvent('header-navigation:tab-selected', { detail: tabName }));
			return editor.querySelector(`[data-inspector-panel="${tabName}"]`);
		}

		function focusInspectorSection(sectionOrName) {
			const groups = Array.from(editor.querySelectorAll('.header-setting-group'));
			const target = typeof sectionOrName === 'string'
				? groups.find(group => group.dataset.inspectorAnchor === sectionOrName)
				: sectionOrName;
			if (!target) return;

			const isEffects = target.dataset.inspectorAnchor === 'effects';
			if (isEffects) {
				selectInspectorTab('style');
			} else {
				const panelName = target.closest('[data-inspector-panel]')?.dataset.inspectorPanel;
				if (panelName) selectInspectorTab(panelName, { scroll: false });
			}

			const panel = target.closest('[data-inspector-panel]');
			(panel ? Array.from(panel.querySelectorAll('.header-setting-group')) : groups).forEach(group => {
				group.open = group === target;
			});

			const scrollTarget = isEffects
				? target.querySelector('.shadow-control') || target
				: target;
			scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}

		function updateJson() {
			const config = {
				colors: {
					header_background: colorValue('headerBg', '#ffffff'),
					scrolled_background: colorValue('scrolledBg', '#ffffff'),
					header_text: colorValue('headerText', '#101828'),
					link: colorValue('linkColor', '#273142'),
					link_hover: colorValue('linkHover', '#e01d24'),
					link_hover_text: readableTextColor(colorValue('linkHover', '#e01d24')),
					link_hover_border: linkedColorValue('hover'),
					link_hover_border_linked: isLinkedColor('hover'),
					link_focus: colorValue('linkFocus', '#c4121a'),
					link_focus_text: readableTextColor(colorValue('linkFocus', '#c4121a')),
					link_focus_border: linkedColorValue('focus'),
					link_focus_border_linked: isLinkedColor('focus'),
					link_active: colorValue('linkActive', '#e01d24'),
					link_active_text: readableTextColor(colorValue('linkActive', '#e01d24')),
					link_active_border: linkedColorValue('active'),
					link_active_border_linked: isLinkedColor('active'),
					transparent: transparentColorConfig()
				},
				layout: {
					logo_position: state.logoPosition,
					menu_position: state.menuPosition,
					container: state.containerMode,
					background_follows_container: controls.innerBg.checked,
					outer_background: {
						mode: state.outerBackgroundMode,
						color: colorValue('outerBackgroundColor')
					},
					sidemenus: structuredClone(sideProfiles),
					logo_between_menu: state.logoPosition === 'center' && state.menuPosition === 'center'
				},
				behavior: {
					position: state.headerBehavior,
					placement: state.headerPlacement,
					sticky_offset_top: stickyOffsetValue(),
					transparent_before_scroll: controls.transparentStart.checked,
					transparent_color_mode: state.transparentColorMode,
					animate_on_scroll: controls.animateScroll.checked,
					uses_scrolled_background: scrollEffectsEnabled()
				},
				effects: {
					background_blur: Object.fromEntries(backgroundBlurControls.map(({ phase, toggle, intensity }) => [
						phase, { enabled: toggle.checked, intensity: intensity.valueAsNumber }
					])),
					link_shadow: linkShadowJson()
				},
				sizing: {
					height: unitValue('headerHeight', '76'),
					header_radius: boxControlJson('headerRadius'),
					header_padding: boxControlJson('headerPadding'),
					link_shape: state.linkShape,
					leaf_direction: state.linkShape === 'leaf' ? state.leafDirection : null,
					link_radius: boxControlJson('navRadius'),
					container_margin: boxControlJson('containerMargin'),
					container_margin_after_scroll: controls.marginAfterScrollEnabled.checked
						? boxControlJson('containerMarginAfterScroll')
						: null
				}
			};
			if (Object.keys(headerDesign).length) config.design = structuredClone(headerDesign);
			currentConfig = config;
			jsonOutput.textContent = JSON.stringify(config, null, 2);
		}

		function stepNumericInput(input, delta) {
			if (!input || input.disabled) return;

			const step = Number(input.step) || 1;
			const current = Number(input.value || 0);
			const min = input.min === '' ? -Infinity : Number(input.min);
			const max = input.max === '' ? Infinity : Number(input.max);
			const decimals = (String(step).split('.')[1] || '').length;
			const next = Math.min(max, Math.max(min, current + (step * delta)));

			input.value = decimals ? next.toFixed(decimals) : String(Math.round(next));
			input.dispatchEvent(new Event('input', { bubbles: true }));
			input.focus();
		}

		function initNumberSteppers() {
			document.querySelectorAll('.stepper-btn[data-stepper-target]').forEach(button => {
				button.addEventListener('click', () => {
					stepNumericInput(controls[button.dataset.stepperTarget], Number(button.dataset.stepperDelta) || 0);
				});
			});
		}

		function initBoxSteppers() {
			document.querySelectorAll('.box-stepper-btn[data-box-stepper-target]').forEach(button => {
				button.addEventListener('click', () => {
					stepNumericInput(controls[button.dataset.boxStepperTarget], Number(button.dataset.boxStepperDelta) || 0);
				});
			});
		}

		function initBoxControls() {
			Object.entries(boxControls).forEach(([name, config]) => {
				config.sides.forEach(id => {
					const input = controls[id];
					input.addEventListener('input', () => {
						syncLinkedBoxValues(name, id);
						saveActiveBoxProfile(name);
						if (name === 'navRadius') syncCurrentLinkRadiusProfile();
						updateAll();
					});
					input.addEventListener('change', () => {
						syncLinkedBoxValues(name, id);
						saveActiveBoxProfile(name);
						if (name === 'navRadius') syncCurrentLinkRadiusProfile();
						updateAll();
					});
				});

				controls[config.unit].addEventListener('change', () => {
					saveActiveBoxProfile(name);
					if (name === 'navRadius') syncCurrentLinkRadiusProfile();
					updateAll();
				});
				controls[config.linked].addEventListener('click', () => {
					const button = controls[config.linked];
					const active = !button.classList.contains('is-active');
					setBoxLinked(name, active);
					if (active) syncLinkedBoxValues(name, config.sides[0]);
					saveActiveBoxProfile(name);
					if (name === 'navRadius') syncCurrentLinkRadiusProfile();
					updateAll();
				});
			});
		}

		function initResponsiveBoxModeControls() {
			const reposition = () => {
				if (!openResponsiveMenu) return;
				const group = editor.querySelector('.responsive-mode-control.is-open');
				if (group) positionResponsiveBoxMenu(group, group.querySelector('.responsive-mode-menu'));
			};
			editor.querySelector('.inspector-content').addEventListener('scroll', reposition, { passive: true });
			window.addEventListener('resize', reposition);
			document.querySelectorAll('.responsive-mode-control[data-responsive-control]').forEach(group => {
				group.addEventListener('click', event => {
					const trigger = event.target.closest('[data-responsive-trigger]');
					if (trigger) {
						event.stopPropagation();
						toggleResponsiveBoxMenu(group.dataset.responsiveControl);
						return;
					}

					const button = event.target.closest('button[data-responsive-mode]');
					if (!button) return;
					event.stopPropagation();
					const name = group.dataset.responsiveControl;
					switchResponsiveBoxMode(name, button.dataset.responsiveMode);
					updateAll();
				});
			});

			document.addEventListener('click', event => {
				if (event.target.closest('.responsive-mode-control')) return;
				closeResponsiveBoxMenu();
			});

			document.addEventListener('keydown', event => {
				if (event.key === 'Escape') closeResponsiveBoxMenu();
			});
		}

		function initLinkedColorControls() {
			Object.entries(linkedColorControls).forEach(([name, config]) => {
				controls[config.linked].addEventListener('click', () => {
					const active = !controls[config.linked].classList.contains('is-active');
					controls[config.linked].classList.toggle('is-active', active);
					if (active) {
						controls[config.target].value = controls[config.source].value;
						updateColorisThumbnail(controls[config.target]);
					}
					updateAll();
				});
			});
		}

		function initColorisPicker() {
			if (!window.Coloris) return;

			Coloris({
				el: '.coloris-field',
				theme: 'pill',
				themeMode: 'dark',
				format: 'hex',
				formatToggle: true,
				alpha: true,
				clearButton: true,
				closeButton: true,
				swatches: [
					'#ffffff',
					'#101828',
					'#273142',
					'#e01d24',
					'#e01d242e',
					'#c4121a',
					'#667085',
					'#f8fafc',
					'#111827'
				],
				onChange: () => updateAll()
			});
		}


		function dimensionParts(value, fallbackUnit = 'px') {
			const match = String(value || '').trim().match(/^(-?\d+(?:\.\d+)?)(px|%|em|rem|pt)$/i);
			return match
				? { value: match[1], unit: match[2].toLowerCase() }
				: { value: '0', unit: fallbackUnit };
		}

		function storedProfileToBox(name, profile) {
			if (!profile || typeof profile !== 'object') return null;
			const unit = ['px', '%', 'em', 'rem', 'pt'].includes(profile.unit) ? profile.unit : 'px';
			const values = ['top', 'right', 'bottom', 'left'].map((side, index) => {
				const parsed = dimensionParts(profile[side] || `${boxControls[name].defaults[index]}${unit}`, unit);
				return parsed.value;
			});
			return createBoxProfile(name, values, unit, Boolean(profile.linked));
		}

		function applyStoredBox(name, storedBox) {
			if (!storedBox || typeof storedBox !== 'object') return;
			const responsive = storedBox.responsive || {};
			const all = storedProfileToBox(name, responsive.all || storedBox)
				|| createBoxProfile(name, boxControls[name].defaults, 'px', isBoxLinked(name));

			responsiveBoxProfiles[name] = {
				mode: normalizeResponsiveMode(storedBox.mode || storedBox.preview_device || 'desktop'),
				all,
				desktop: storedProfileToBox(name, responsive.desktop),
				tablet: storedProfileToBox(name, responsive.tablet),
				mobile: storedProfileToBox(name, responsive.mobile)
			};
		}

		function setSegmentedValue(controlName, value) {
			editor.querySelectorAll(`.segmented[data-control="${controlName}"] button[data-value]`).forEach(button => {
				const selected = button.dataset.value === value;
				button.classList.toggle('is-active', selected);
				button.setAttribute('aria-pressed', String(selected));
			});
		}

		function setLinkedColorState(name, linked) {
			const config = linkedColorControls[name];
			const button = controls[config.linked];
			button.classList.toggle('is-active', Boolean(linked));
			button.setAttribute('aria-pressed', String(Boolean(linked)));
		}

		function applyStoredAppearance(config) {
			const colors = config.colors || {};
			const shadow = config.effects?.link_shadow || {};

			controls.headerBg.value = colors.header_background || '#ffffff';
			controls.scrolledBg.value = colors.scrolled_background || '#ffffff';
			controls.headerText.value = colors.header_text || '#101828';
			controls.linkColor.value = colors.link || '#273142';
			controls.linkHover.value = colors.link_hover || '#e01d24';
			controls.linkHoverBorder.value = colors.link_hover_border || controls.linkHover.value;
			controls.linkFocus.value = colors.link_focus || '#c4121a';
			controls.linkFocusBorder.value = colors.link_focus_border || controls.linkFocus.value;
			controls.linkActive.value = colors.link_active || '#e01d24';
			controls.linkActiveBorder.value = colors.link_active_border || controls.linkActive.value;
			setLinkedColorState('hover', colors.link_hover_border_linked !== false);
			setLinkedColorState('focus', colors.link_focus_border_linked !== false);
			setLinkedColorState('active', colors.link_active_border_linked !== false);

			backgroundBlurControls.forEach(({ phase, toggle, intensity }) => {
				const blur = config.effects?.background_blur?.[phase];
				toggle.checked = Boolean(blur?.enabled);
				intensity.value = blur?.intensity ?? intensity.defaultValue;
			});

			const shadowX = dimensionParts(shadow.x || '0px');
			controls.linkShadowEnabled.checked = Boolean(shadow.enabled);
			controls.linkShadowUnit.value = shadowX.unit;
			controls.linkShadowX.value = shadowX.value;
			controls.linkShadowY.value = dimensionParts(shadow.y || '8px', shadowX.unit).value;
			controls.linkShadowBlur.value = dimensionParts(shadow.blur || '18px', shadowX.unit).value;
			controls.linkShadowSpread.value = dimensionParts(shadow.spread || '0px', shadowX.unit).value;
			controls.linkShadowColor.value = shadow.color || '#e01d242e';
			controls.linkShadowInset.checked = Boolean(shadow.inset);
		}

		function applyStoredLayout(config) {
			const layout = config.layout || {};
			sideProfiles = structuredClone(layout.sidemenus);
			const sizing = config.sizing || {};

			state.logoPosition = layout.logo_position || 'left';
			state.menuPosition = layout.menu_position || 'left';
			state.containerMode = layout.container || 'container';
			state.outerBackgroundMode = layout.outer_background?.mode === 'custom' ? 'custom' : 'match';
			state.linkShape = sizing.link_shape || 'default';
			state.leafDirection = sizing.leaf_direction || 'forward';

			controls.innerBg.checked = Boolean(layout.background_follows_container);
			controls.outerBackgroundColor.value = layout.outer_background?.color || '#000000';

			setSegmentedValue('logoPosition', state.logoPosition);
			setSegmentedValue('menuPosition', state.menuPosition);
			setSegmentedValue('containerMode', state.containerMode);
			setSegmentedValue('outerBackgroundMode', state.outerBackgroundMode);
			setSegmentedValue('linkShape', state.linkShape);
			setSegmentedValue('leafDirection', state.leafDirection);

			const height = dimensionParts(sizing.height || '76px');
			controls.headerHeight.value = height.value;
			controls.headerHeightUnit.value = height.unit;

			applyStoredBox('headerRadius', sizing.header_radius);
			applyStoredBox('headerPadding', sizing.header_padding);
			applyStoredBox('navRadius', sizing.link_radius);
			applyStoredBox('containerMargin', sizing.container_margin);
			for (const shape of Object.keys(linkRadiusProfiles)) linkRadiusProfiles[shape] = null;
			linkRadiusProfiles[currentLinkRadiusProfileKey()] = cloneResponsiveBoxState(responsiveBoxProfiles.navRadius);
		}

		function applyStoredBehavior(config) {
			const transparent = config.colors?.transparent || {};
			const behavior = config.behavior || {};
			const sizing = config.sizing || {};

			controls.transparentText.value = transparent.header_text || '#ffffff';
			controls.transparentHover.value = transparent.hover || controls.linkHover.value;
			controls.transparentFocus.value = transparent.focus || controls.linkFocus.value;
			controls.transparentActive.value = transparent.active || controls.linkActive.value;
			state.headerBehavior = behavior.position || 'stay';
			state.headerPlacement = behavior.placement === 'overlay' ? 'overlay' : 'above';
			state.transparentColorMode = behavior.transparent_color_mode || transparent.mode || 'auto';
			controls.transparentStart.checked = Boolean(behavior.transparent_before_scroll);
			controls.animateScroll.checked = Boolean(behavior.animate_on_scroll);
			controls.stickyOffsetTop.value = dimensionParts(behavior.sticky_offset_top || '0px').value;
			hasCustomAfterScrollMargin = Boolean(sizing.container_margin_after_scroll);
			controls.marginAfterScrollEnabled.checked = hasCustomAfterScrollMargin;
			applyStoredBox('containerMarginAfterScroll', sizing.container_margin_after_scroll);

			setSegmentedValue('headerBehavior', state.headerBehavior);
			setSegmentedValue('headerPlacement', state.headerPlacement);
			setSegmentedValue('transparentColorMode', state.transparentColorMode);
		}

		function applyStoredConfig(config, tab = null) {
			if (!config || typeof config !== 'object') return;

			if (!tab || tab === 'style') applyStoredAppearance(config);
			if (!tab || tab === 'layout') applyStoredLayout(config);
			if (!tab || tab === 'advanced') applyStoredBehavior(config);

			// A tab reset keeps the editor's current device and the other tabs' drafts.
			if (!tab) {
				const sizing = config.sizing || {};
				globalResponsiveMode = normalizeResponsiveMode(sizing.header_radius?.mode || sizing.header_padding?.mode || 'desktop');
				controls.deviceMode.value = globalResponsiveMode;
			}
			if (tab !== 'style') {
				for (const name of Object.keys(boxControls)) {
					const owner = name === 'containerMarginAfterScroll' ? 'advanced' : 'layout';
					if (tab && tab !== owner) continue;
					const store = responsiveBoxProfiles[name];
					if (!store) continue;
					store.mode = globalResponsiveMode;
					writeBoxProfileToControls(name, profileForMode(name, globalResponsiveMode));
					syncResponsiveBoxControl(name);
				}
			}
			const scope = tab ? editor.querySelector(`[data-inspector-panel="${tab}"]`) : editor;
			scope.querySelectorAll('[data-coloris]').forEach(updateColorisThumbnail);
		}

		function setSaveStatus(status, message) {
			const element = document.getElementById('headerNavigationSaveStatus');
			if (!element) return;
			element.classList.toggle('is-success', status === 'success');
			element.classList.toggle('is-failed', status === 'failed');
			const icon = status === 'success' ? 'fa-check-circle' : status === 'failed' ? 'fa-exclamation-circle' : 'fa-database';
			element.innerHTML = `<i class="fas ${icon}"></i> `;
			element.append(document.createTextNode(String(message || '')));
		}

		function headerNavigationPayload() {
			return {
				is_active: document.getElementById('headerNavigationActive').checked,
				config_json: currentConfig
			};
		}

		async function saveHeaderNavigation() {
			const button = document.getElementById('saveHeaderNavigation');
			if (!button || !currentConfig || !editorOptions.updateUrl) return;

			const menu = window.headerNavigationMenuEditor;
			const invalid = editor.querySelector('.design-inspector input:invalid');
			if (invalid) {
				setSaveStatus('failed', 'Check ' + (invalid.labels?.[0]?.textContent || invalid.getAttribute('aria-label') || 'the selected value') + ' before saving.');
				return;
			}
			if (menu?.hasPendingIcon()) {
				setSaveStatus('failed', 'Wait for the dropdown icon preview to finish.');
				return;
			}

			button.disabled = true;
			menu?.setSaving(true);
			button.innerHTML = '<i class="fas fa-circle-notch fa-spin me-1"></i> Saving';
			setSaveStatus('saving', 'Saving changes');
			const savedPayload = headerNavigationPayload();
			if (editorOptions.version) savedPayload.header_version = editorOptions.version;

			try {
				const form = menu?.saveForm(savedPayload);
				const headers = {
					'Accept': 'application/json',
					'X-CSRF-TOKEN': editorOptions.csrfToken
				};
				if (!form) headers['Content-Type'] = 'application/json';
				const response = await fetch(editorOptions.updateUrl, {
					method: 'POST',
					headers,
					body: form || JSON.stringify(savedPayload)
				});
				const json = await response.json();
				if (!response.ok || !json.success) {
					const message = typeof json.message === 'string' ? json.message : JSON.stringify(json.message);
					throw new Error(message || 'Unable to save header navigation settings');
				}
				editorOptions.version = json.data.header_version;
				if (form) menu.acceptSaved(json.data?.dropdown_items);
			} catch (error) {
				setSaveStatus('failed', error.message || 'Save failed');
				return;
			} finally {
				button.disabled = false;
				menu?.setSaving(false);
				button.innerHTML = '<i class="fas fa-save me-1"></i> Save changes';
			}
			setSaveStatus('success', 'Saved to database');
			editor.dispatchEvent(new CustomEvent('header-navigation:saved', { detail: savedPayload }));
		}

		function updateAll() {
			syncLinkShapeControls();
			syncLinkedColorControls();
			syncLinkShadowControls();
			syncScrollControls();
			syncPlacementControls();
			syncBackgroundBlurControls();
			syncPreviewDeviceButtons();
			syncSidemenus();
			updateJson();
			editor.dispatchEvent(new Event('header-navigation:change'));
		}

		document.querySelectorAll('.segmented').forEach(group => {
			group.addEventListener('click', event => {
				const button = event.target.closest('button[data-value]');
				if (!button) return;
				group.querySelectorAll('button').forEach(item => item.classList.remove('is-active'));
				button.classList.add('is-active');
				if (group.dataset.control === 'linkShape') {
					switchLinkRadiusProfile(button.dataset.value, state.leafDirection);
				} else if (group.dataset.control === 'leafDirection') {
					switchLinkRadiusProfile(state.linkShape, button.dataset.value);
				} else {
					state[group.dataset.control] = button.dataset.value;
				}
				updateAll();
			});
		});

		[
			'headerBg', 'scrolledBg', 'headerText', 'linkColor', 'linkHover', 'linkHoverBorder',
			'linkFocus', 'linkFocusBorder', 'linkActive', 'linkActiveBorder', 'linkShadowEnabled',
			'linkShadowUnit', 'linkShadowX', 'linkShadowY', 'linkShadowBlur', 'linkShadowSpread',
			'linkShadowColor', 'linkShadowInset', 'innerBg', 'outerBackgroundColor', 'transparentStart', 'transparentText',
			'transparentHover', 'transparentFocus', 'transparentActive', 'animateScroll',
			'headerHeight', 'headerHeightUnit', 'stickyOffsetTop'
		].forEach(id => {
			controls[id].addEventListener('input', updateAll);
			controls[id].addEventListener('change', updateAll);
		});

		backgroundBlurControls.forEach(({ toggle, intensity }) => {
			toggle.addEventListener('change', updateAll);
			intensity.addEventListener('input', updateAll);
		});

		controls.marginAfterScrollEnabled.addEventListener('change', () => {
			if (controls.marginAfterScrollEnabled.checked && !hasCustomAfterScrollMargin) {
				const name = 'containerMarginAfterScroll';
				responsiveBoxProfiles[name] = cloneResponsiveBoxState(responsiveBoxProfiles.containerMargin);
				writeBoxProfileToControls(name, profileForMode(name, activeResponsiveMode(name)));
				syncResponsiveBoxControl(name);
				hasCustomAfterScrollMargin = true;
			}
			updateAll();
		});

		controls.deviceMode.addEventListener('change', () => {
			switchResponsiveBoxMode(null, controls.deviceMode.value);
			updateAll();
		});

		editor.querySelectorAll('[data-preview-device]').forEach(button => {
			button.addEventListener('click', () => {
				switchResponsiveBoxMode(null, normalizeResponsiveMode(button.dataset.previewDevice));
				updateAll();
			});
		});

		editor.querySelectorAll('[data-inspector-tab]').forEach(button => {
			button.addEventListener('click', () => selectInspectorTab(button));
		});

		editor.querySelectorAll('[data-inspector-select-tab]').forEach(button => {
			button.addEventListener('click', () => selectInspectorTab(button.dataset.inspectorSelectTab));
		});

		selectInspectorTab('layout', { scroll: false });

		initResponsiveBoxProfiles();
		initNumberSteppers();
		initBoxSteppers();
		initBoxControls();
		initResponsiveBoxModeControls();
		initLinkedColorControls();
		initColorisPicker();
		applyStoredConfig(editorOptions.config || {});
		document.getElementById('saveHeaderNavigation')?.addEventListener('click', saveHeaderNavigation);


		updateAll();
