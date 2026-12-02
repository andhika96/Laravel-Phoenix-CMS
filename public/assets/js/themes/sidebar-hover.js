(() =>
{
	const sidebar = document.querySelector('#sidebar, #ph-app-sidebar-menu.arv7-sidebar');
	if (!sidebar) return;

	const legacy = sidebar.classList.contains('arv7-sidebar');
	const desktop = window.matchMedia('(min-width: 769px)');
	const isCollapsed = () => desktop.matches && (legacy
		? sidebar.classList.contains('arv7-sidebar-collapsed')
		: !sidebar.classList.contains('ph-expanded'));
	const triggerSelector = 'a.list-group-item:not(.ph-list-group-subitem)';
	let activeItem = null;
	let activePanel = null;
	let triggerPoint = null;
	let lastPointer = null;
	let aimTimeout;

	sidebar.classList.add('ph-sidebar-hover-managed');

	function getPopover(item)
	{
		if (!item) return null;
		if (legacy)
		{
			const wrapper = item.nextElementSibling;
			return wrapper?.classList.contains('multi-collapse')
				? wrapper.querySelector('.ph-list-group-submenu, .ph-list-group-submenu-single')
				: null;
		}

		for (let nextEl = item.nextElementSibling; nextEl; nextEl = nextEl.nextElementSibling)
		{
			if (nextEl.matches('a.list-group-item')) return null;
			if (nextEl.classList.contains('ph-floating-submenu')) return nextEl;
		}
		return null;
	}

	function itemAt(target)
	{
		const item = target?.closest(triggerSelector);
		return item && sidebar.contains(item) ? item : null;
	}

	function clearAim()
	{
		clearTimeout(aimTimeout);
		sidebar.classList.remove('ph-sidebar-aiming');
	}

	function showMenu(item)
	{
		clearAim();
		if (item === activeItem) return;

		if (legacy) activePanel?.closest('.multi-collapse').classList.remove('ph-sidebar-hover-visible');
		else activePanel?.classList.remove('ph-show-popover', 'ph-show-tooltip');
		activeItem?.classList.remove('ph-sidebar-hover-owner');

		const popover = getPopover(item);
		activePanel = popover || item?.querySelector('.ph-custom-tooltip');
		activeItem = activePanel ? item : null;
		triggerPoint = null;
		if (!activePanel) return;

		item.classList.add('ph-sidebar-hover-owner');
		if (legacy)
		{
			activePanel.closest('.multi-collapse').classList.add('ph-sidebar-hover-visible');
			return;
		}

		const anchor = item.getBoundingClientRect();
		const height = activePanel.offsetHeight;
		const preferredTop = popover ? anchor.top : anchor.top + (anchor.height - height) / 2;
		activePanel.style.top = Math.max(8, Math.min(preferredTop, window.innerHeight - height - 8)) + 'px';
		activePanel.style.left = sidebar.getBoundingClientRect().right + 'px';
		activePanel.classList.add(popover ? 'ph-show-popover' : 'ph-show-tooltip');
	}

	function aimsAtMenu(point, previous, panel)
	{
		if (!triggerPoint || point.x <= triggerPoint.x + 1 || point.x > panel.left ||
			(previous && point.x < previous.x - 3)) return false;

		// Hold the originating row while the pointer moves inside the triangle to the panel's near edge.
		const progress = (point.x - triggerPoint.x) / (panel.left - triggerPoint.x);
		const top = triggerPoint.y + (panel.top - triggerPoint.y) * progress;
		const bottom = triggerPoint.y + (panel.bottom - triggerPoint.y) * progress;
		return point.y >= top - 5 && point.y <= bottom + 5;
	}

	document.addEventListener('pointermove', event =>
	{
		if (event.pointerType === 'touch' || !isCollapsed() || (!activeItem && !sidebar.contains(event.target)) ||
			sidebar.querySelector('[data-bs-toggle="dropdown"][aria-expanded="true"]')) return;

		const point = {x: event.clientX, y: event.clientY};
		const previous = lastPointer;
		lastPointer = point;
		if (activePanel?.contains(event.target))
		{
			clearAim();
			triggerPoint = null;
			return;
		}

		const item = itemAt(event.target);
		if (item && item === activeItem)
		{
			clearAim();
			triggerPoint = point;
			return;
		}

		if (activePanel && aimsAtMenu(point, previous, activePanel.getBoundingClientRect()))
		{
			clearTimeout(aimTimeout);
			sidebar.classList.add('ph-sidebar-aiming');
			aimTimeout = setTimeout(() =>
			{
				showMenu(itemAt(document.elementFromPoint(point.x, point.y)));
				triggerPoint = activeItem ? point : null;
			}, 240);
			return;
		}

		showMenu(item);
		triggerPoint = activeItem ? point : null;
	});

	sidebar.addEventListener('click', event =>
	{
		if (!isCollapsed() || (event.pointerType !== 'touch' && event.detail !== 0)) return;
		const item = itemAt(event.target);
		if (!item?.matches('[data-bs-toggle="collapse"]') || !getPopover(item)) return;

		event.preventDefault();
		event.stopPropagation();
		showMenu(event.pointerType === 'touch' && item === activeItem ? null : item);
		if (event.detail === 0) activePanel?.querySelector('a[href]')?.focus({preventScroll: true});
	});

	document.addEventListener('pointerdown', event =>
	{
		if (activeItem && !activeItem.contains(event.target) && !activePanel.contains(event.target)) showMenu(null);
	});
	document.addEventListener('keydown', event =>
	{
		if (event.key !== 'Escape' || !activeItem) return;
		const focusedItem = activePanel.contains(document.activeElement) ? activeItem : null;
		showMenu(null);
		focusedItem?.focus({preventScroll: true});
	});
	document.documentElement.addEventListener('pointerleave', event =>
	{
		if (event.pointerType !== 'touch') showMenu(null);
	});
	sidebar.addEventListener('scroll', event =>
	{
		if (activeItem && !activePanel.contains(event.target)) showMenu(null);
	}, true);
	sidebar.addEventListener('show.bs.dropdown', () => showMenu(null));
	window.addEventListener('resize', () => showMenu(null));
	new MutationObserver(() =>
	{
		if (activeItem && !isCollapsed()) showMenu(null);
	}).observe(sidebar, {attributeFilter: ['class']});
})();
