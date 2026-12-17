// Jump to an existing control. Search has no state in the saved header.
(() => {
	const dialog = document.getElementById('headerSettingSearch');
	const input = document.getElementById('headerSearchText');
	const results = dialog.querySelector('.design-results');
	const schema = editorOptions.designSchema;
	const { showTarget, fieldLabel, buttons } = window.headerDesignInspector;
	const tabs = { layout: 'Layout', style: 'Appearance', advanced: 'Behavior', menu: 'Menu' };
	const trigger = document.getElementById('headerFindSettings');
	let entries = [];

	function focusField(id, tab, target) {
		if (tab) showTarget(tab, target);
		const field = document.getElementById(id);
		if (!field) return;
		const panel = field.closest('[data-inspector-panel]');
		if (!tab && panel) selectInspectorTab(panel.dataset.inspectorPanel);
		for (let el = field; el && el !== editor; el = el.parentElement) {
			if (el.matches('details')) el.open = true;
		}
		requestAnimationFrame(() => {
			field.scrollIntoView({ block: 'center' });
			field.focus({ preventScroll: true });
		});
	}

	function buildIndex() {
		entries = [];
		function add(tab, target, group, fields, prefix = tab) {
			for (const key of fields) {
				const label = fieldLabel(key);
				const id = 'design-' + prefix + '-' + key;
				entries.push({ label, group: tabs[tab] + ' · ' + group, action: () => focusField(id, tab, target) });
			}
		}
		entries.push({
			label: 'Starting layouts', group: 'Layout · Presets',
			action() {
				selectInspectorTab('layout');
				const patterns = document.querySelector('#headerLayoutPatterns details');
				patterns.open = true;
				patterns.querySelector('summary').focus();
			}
		});
		for (const [target, name] of [...Object.entries(schema.targets), ...buttons]) {
			const type = buttons.has(target) ? 'button' : target;
			const group = type === 'button' ? 'Button · ' + name : name;
			if (schema.layout[type]) add('layout', target, group, schema.layout[type]);
			for (const [section, fields] of Object.entries(schema.appearance[type])) {
				add('style', target, group + ' · ' + section, fields.filter(key => !key.startsWith('shadow_')));
			}
		}
		add('advanced', null, 'Breakpoints', ['desktop', 'mobile', 'auto'], 'points');
		add('advanced', null, 'Interaction', schema.motion);
		const menuPanel = document.getElementById('menuSettings');
		if (!menuPanel.hidden) {
			for (const row of menuPanel.querySelectorAll('.design-row[data-field]:not([hidden])')) {
				add('menu', null, 'Dropdown · ' + row.closest('details').firstChild.textContent, [row.dataset.field]);
			}
		}
		for (const label of editor.querySelectorAll('.header-setting-panel label[for], .menu-group-fields label[for]')) {
			const field = label.control;
			const panel = label.closest('[data-inspector-panel]');
			if (!panel || !field || field.disabled || label.classList.contains('visually-hidden')) continue;
			const group = label.closest('.header-setting-group, .menu-setting-group');
			if (!group || group.hidden || label.closest('.box-side-field')) continue;
			const name = label.textContent.trim();
			if (!name || ['Top', 'Bottom', 'Left', 'Right'].includes(name)) continue;
			entries.push({ label: name, group: tabs[panel.dataset.inspectorPanel] + ' · Base settings', action: () => focusField(field.id) });
		}
	}

	function update() {
		const query = input.value.toLowerCase().trim();
		const words = query.split(/\s+/);
		const matches = entries.filter(entry => {
			const caption = (entry.group + ' ' + entry.label).toLowerCase();
			return words.every(word => caption.includes(word));
		});
		matches.sort((a, b) => Number(b.label.toLowerCase().startsWith(query)) - Number(a.label.toLowerCase().startsWith(query)));
		results.replaceChildren();
		for (const match of matches.slice(0, 36)) {
			const choice = document.createElement('button');
			choice.type = 'button';
			choice.textContent = match.label;
			const path = document.createElement('small');
			path.textContent = match.group;
			choice.append(path);
			choice.onclick = () => {
				dialog.close();
				match.action();
			};
			results.append(choice);
		}
		results.scrollTop = 0;
		if (!matches.length) results.textContent = 'No matching settings. Try a shorter name.';
	}

	trigger.onclick = () => {
		buildIndex();
		input.value = '';
		update();
		dialog.showModal();
		input.focus();
	};
	document.addEventListener('keydown', event => {
		if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
			event.preventDefault();
			trigger.click();
		}
	});
	input.oninput = update;
	dialog.addEventListener('keydown', event => {
		if (event.key === 'Enter' && event.target === input) results.firstElementChild?.click();
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			const option = event.target === input ? results.firstElementChild :
				event.key === 'ArrowDown' ? event.target.nextElementSibling : event.target.previousElementSibling;
			(option || input).focus();
		}
	});
})();
