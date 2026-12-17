// Presets only populate settings that are also available through the inspector.
window.PhoenixHeaderPatterns = (() => {
	function productGrid(menuDraft) {
		menuDraft.desktop = { ...menuDraft.desktop, columns: 2, panel_width: 560, panel_padding: 12,
			menu_gap: 17, panel_radius: 12, column_gap: 8, row_gap: 8, item_padding: 11, item_gap: 12,
			item_align: 'center', title_size: 15, title_weight: 600, description: 'show', description_size: 13,
			description_weight: 400, icon_size: 46, frame_size: 56, frame_radius: 12, images: 'show' };
		const compact = { mode: 'grid', columns: 2, description: 'hide', min_card: 132,
			panel_width: 1440, panel_padding: 0, panel_border: 'transparent', panel_shadow: 'none',
			icon_size: 32, frame_size: 32, frame_background: 'transparent', menu_gap: 0,
			title_size: 14, title_weight: 500, item_gap: 8, item_padding: 9, item_radius: 12, item_background: '#fff7f2' };
		menuDraft.tablet = { ...menuDraft.tablet, ...compact };
		menuDraft.mobile = { ...menuDraft.mobile, ...compact };
	}

	function layout(kind, config, headerDesign, buttons) {
		const devices = ['desktop', 'tablet', 'mobile'];
		// A pattern replaces its own visual fields, never menu records or image paths.
		for (const profile of devices) {
			const current = headerDesign[profile];
			if (!current) continue;
			for (const key of ['container', 'group', 'links', 'toggle', 'panel', ...buttons.keys()]) delete current[key];
			if (!Object.keys(current).length) delete headerDesign[profile];
		}
		const light = ['floating', 'rounded'].includes(kind);
		Object.assign(config.layout, { container: 'container', logo_position: 'left', menu_position: kind === 'rounded' ? 'right' : 'center', background_follows_container: true });
		const container = {
			max_width: 1280, height: 60, margin_top: kind === 'rounded' ? 0 : 8, padding_x: 32, padding_y: 0,
			background: light ? '#ffffffed' : 'transparent', shadow: light ? 'outer' : 'none',
			radius: kind === 'rounded' ? 0 : 40, blur: kind === 'floating' ? 12 : 0,
			alignment: kind === 'rounded' ? 'end' : light ? 'available' : 'center'
		};
		if (kind === 'rounded') Object.assign(container, { bottom_left: 28, bottom_right: 28 });
		if (kind === 'divider') Object.assign(container, { divider_height: 1, divider_color: '#ffffff60', divider_inset: 24 });
		const text = light ? '#282928' : '#ffffff';
		const group = { gap: 32, background: 'transparent', blur: 0 };
		if (kind === 'divider') Object.assign(group, { separator: 'dot', separator_size: 2, separator_color: '#ffffff70' });
		if (kind === 'capsule') Object.assign(group, { background: '#22223355', padding_x: 24, padding_y: 4,
			border_width: 1, border_style: 'solid', border_color: '#ffffff55', radius: 40, blur: 12 });
		const base = headerDesign.desktop ??= {};
		base.container = { normal: container };
		base.group = { normal: group };
		base.brand ??= {};
		base.brand.normal = { ...base.brand.normal, color: text };
		base.links = {
			normal: { font_size: 16, weight: 500, color: text, padding_x: 0, padding_y: 6, background: 'transparent', border_color: 'transparent' },
			hover: { color: light ? '#bf4900' : '#ffffff', decoration: 'underline' }
		};
		if (kind !== 'floating') {
			const outline = kind === 'divider';
			for (const [index, id] of [...buttons.keys()].entries()) {
				const secondary = index === 0 && buttons.size > 1;
				const dark = kind === 'rounded' ? '#390828' : '#191919';
				const white = kind === 'capsule';
				base[id] = { normal: {
					visibility: secondary && kind !== 'transparent' ? 'hide' : 'show',
					background: secondary || outline ? 'transparent' : white ? '#ffffff' : dark,
					color: white ? dark : '#ffffff', border_width: 1, border_style: 'solid',
					border_color: secondary || outline ? '#ffffffaa' : 'transparent',
					icon_position: 'after', min_height: 42, font_size: 15, weight: 500, radius: white ? 6 : 32
				} };
			}
			base.toggle = { normal: { color: text } };
			const tablet = headerDesign.tablet ??= {};
			tablet.panel = { normal: { placement: 'detached', background: light ? '#ffffff' : '#212336', radius: 14 } };
			tablet.group = { normal: { gap: 6, separator: 'none', radius: 0, border_width: 0, padding_x: 0 } };
			tablet.links = { normal: { min_height: 44 } };
			if (!light) {
				base.container.scrolled_normal = { background: '#172037ed', blur: 12 };
			}
		}
		if (kind === 'floating') {
			base.brand.normal.color = '#fe5b02';
			for (const [index, id] of [...buttons.keys()].entries()) {
				base[id] = {
					normal: { color: index ? '#ffffff' : '#cb4902', background: index ? '#fe5b02' : 'transparent',
						border_color: '#fe5b02', radius: 4, padding_x: 19, font_size: 16, weight: 500, min_height: 40 },
					hover: { color: index ? '#ffffff' : '#b74000', background: index ? '#d44800' : '#fff2eb' }
				};
			}
			for (const key of devices) {
				Object.assign(config.layout.sidemenus[key], key === 'desktop'
					? { position: 'after', direction: 'row', align: 'end', gap: 12 }
					: { position: 'after', direction: 'column', align: 'stretch', gap: 16 });
			}
			headerDesign.breakpoints = { desktop: 1280, mobile: 768, auto: 'yes' };
			base.motion = { normal: { trigger: 'hover', animation: 'fade', rotate: 'yes' } };
			const tablet = headerDesign.tablet ??= {};
			tablet.panel = { normal: { placement: 'detached', panel_gap: 12, background: '#ffffff', radius: 12, padding_x: 24 } };
			tablet.group = { normal: { gap: 8 } };
			tablet.links = { normal: { min_height: 48 } };
			tablet.toggle = { normal: { border_width: 0, min_height: 44, color: '#282928' } };
			for (const id of buttons.keys()) tablet[id] = { normal: { min_height: 48 } };
			tablet.container = { normal: { gutter: 24, padding_x: 32 } };
			(headerDesign.mobile ??= {}).container = { normal: { height: 56, gutter: 16, padding_x: 20 } };
		}
	}

	return { layout, productGrid };
})();
