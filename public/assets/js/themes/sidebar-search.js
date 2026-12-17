(() =>
{
	'use strict';

	const groupSelector = '.ph-list-group-wrapper, .ph-list-group-menu';
	const labelSelector = '.ph-nav-text, .arv7-parent-menu-name, .arv7-menu-name, .ph-submenu-label, [data-bs-title]';
	const submenuSelector = 'a.ph-submenu-link[href], a.ph-list-group-subitem[href]';
	const normalize = (text) => text.trim().replace(/\s+/g, ' ').toLowerCase();
	const label = (link) => normalize((link.querySelector(labelSelector) || link).textContent);
	const hide = (element, hidden) => element.toggleAttribute('data-sidebar-search-hidden', hidden);
	const contextAttributes = {'aria-expanded': 'true', 'aria-disabled': 'true', tabindex: '-1'};

	function indexMenu(list)
	{
		return Array.from(list.querySelectorAll(groupSelector), (group) =>
		{
			const previous = group.previousElementSibling;
			const divider = previous?.matches('.arv7-divider-line-category') ? previous : null;
			const header = divider ? divider.previousElementSibling : previous;
			const headings = [header, divider].filter((item) => item?.matches('.ph-nav-category, .arv7-title, .arv7-divider-line-category'));
			const rows = Array.from(group.querySelectorAll(':scope > a.list-group-item[href]:not(.ph-list-group-subitem)'), (link) =>
			{
				const isParent = link.matches('[data-bs-toggle="collapse"]');
				const next = link.nextElementSibling;
				const panel = isParent && next?.matches('.collapse, .collapsing') ? next : null;
				const children = Array.from(panel?.querySelectorAll(submenuSelector) || [], (child) => ({
					link: child,
					text: label(child),
				}));
				return {link, text: label(link), panel, children, isParent, attributes: null};
			});
			return {group, headings, rows};
		}).filter(({rows}) => rows.length);
	}

	function setContext(row, open)
	{
		row.panel?.toggleAttribute('data-sidebar-search-open', open);
		row.link.toggleAttribute('data-sidebar-search-context', open);
		if (open && !row.attributes)
		{
			row.attributes = Object.keys(contextAttributes).map((name) => [name, row.link.getAttribute(name)]);
			for (const [name, value] of Object.entries(contextAttributes)) row.link.setAttribute(name, value);
		}
		else if (!open && row.attributes)
		{
			for (const [name, value] of row.attributes)
			{
				if (value === null) row.link.removeAttribute(name);
				else row.link.setAttribute(name, value);
			}
			row.attributes = null;
		}
	}

	for (const search of document.querySelectorAll('[data-sidebar-search]'))
	{
		const list = document.getElementById(search.dataset.sidebarSearch);
		const host = search.closest('.ph-sidebar, .arv7-sidebar, .offcanvas');
		if (!list || !host || !host.contains(list)) continue;
		const groups = indexMenu(list);
		if (!groups.length) continue;
		list.setAttribute('data-sidebar-search-list', '');
		if (search.parentElement.matches('.offcanvas-body')) search.parentElement.classList.add('ph-sidebar-search-drawer');

		const input = search.querySelector('.ph-sidebar-search-input');
		const field = input.parentElement;
		const clear = search.querySelector('[data-sidebar-search-clear]');
		const expand = search.querySelector('[data-sidebar-search-expand]');
		const status = search.querySelector('.ph-sidebar-search-status');
		const getScroller = () => window.SimpleBar?.instances.get(list)?.getScrollElement() || list;
		const collapsed = () => host.matches('.ph-sidebar:not(.ph-expanded), .arv7-sidebar-collapsed');
		let matches = [];
		let filtering = false;
		let savedScroll = 0;

		function filter()
		{
			const query = normalize(input.value);
			clear.hidden = !input.value;
			if (!query && !filtering) return;
			const scroller = getScroller();
			if (!filtering) savedScroll = scroller.scrollTop;
			filtering = Boolean(query);
			matches = [];

			for (const {group, headings, rows} of groups)
			{
				const start = matches.length;
				for (const row of rows)
				{
					const parentMatches = row.text.includes(query);
					const children = row.children.filter((child) => parentMatches || child.text.includes(query));
					const show = row.isParent ? children.length > 0 : parentMatches;
					hide(row.link, filtering && !show);
					for (const child of row.children) hide(child.link, filtering && !children.includes(child));
					setContext(row, filtering && row.isParent && show);
					if (filtering && row.isParent) matches.push(...children.map((child) => child.link));
					else if (filtering && show) matches.push(row.link);
				}
				const empty = filtering && start === matches.length;
				hide(group, empty);
				for (const heading of headings) hide(heading, empty);
			}

			status.textContent = !filtering ? '' : matches.length
				? search.dataset.count.replace('%count%', matches.length)
				: search.dataset.empty;
			if (filtering) scroller.scrollTop = 0;
			else
			{
				// SimpleBar recalculates after filtered rows are restored.
				window.SimpleBar?.instances.get(list)?.recalculate();
				scroller.scrollTop = savedScroll;
			}
		}

		function reset(focus = false)
		{
			input.value = '';
			filter();
			if (focus) input.focus({preventScroll: true});
		}

		function syncMode()
		{
			field.hidden = collapsed();
			expand.hidden = !field.hidden;
			if (field.hidden && input.value) reset();
		}

		expand.addEventListener('click', () =>
		{
			if (host.classList.contains('arv7-sidebar-collapsed'))
			{
				host.classList.remove('arv7-sidebar-collapsed');
				host.closest('.arv7-container')?.classList.remove('arv7-with-vertical-menu-collapsed');
			}
			else window.toggleSidebar?.();
			syncMode();
			if (!field.hidden) input.focus({preventScroll: true});
		});
		input.addEventListener('input', filter);
		clear.addEventListener('click', () => reset(true));
		host.addEventListener('hidden.bs.offcanvas', () => reset());
		host.addEventListener('keydown', (event) =>
		{
			if (event.isComposing || (!search.contains(event.target) && !list.contains(event.target))) return;
			if (event.key === 'Escape' && input.value)
			{
				event.preventDefault();
				event.stopPropagation();
				reset(true);
			}
			else if (event.key === 'ArrowDown' && event.target === input && matches.length)
			{
				event.preventDefault();
				matches[0].focus();
			}
		}, true);
		list.addEventListener('click', (event) =>
		{
			if (!event.target.closest('[data-sidebar-search-context]')) return;
			event.preventDefault();
			event.stopPropagation();
		}, true);
		new MutationObserver(syncMode).observe(host, {attributeFilter: ['class']});
		syncMode();
		search.hidden = false;
	}
})();
