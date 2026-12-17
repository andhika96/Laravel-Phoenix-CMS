(function()
{
	const desktopQuery = {
		get matches() { return window.PhoenixHeaderDesign?.desktop ?? window.matchMedia('(min-width: 992px)').matches; }
	};
	const scrollRoot = document.scrollingElement || document.documentElement;
	let releaseScrollAnchor = 0;
	let configuredHeader;
	let transparentBackground;
	let headerSizeObserver;
	let paddedSection;

	const hasBox = element => element.getClientRects().length && element.getBoundingClientRect().height > 0;
	const isTransparent = color => color === 'transparent' || /^rgba\(.+,\s*0\)$/.test(color);

	function updateFirstSection()
	{
		if (paddedSection)
		{
			paddedSection.removeAttribute('data-frontend-header-clearance');
			paddedSection.style.removeProperty('--ph-fe-section-padding');
			paddedSection = null;
		}

		const anchor = document.querySelector('.ph-fe-header-outer-background');
		const explicit = [...document.querySelectorAll('[data-frontend-header-first-section]')].find(element =>
			!element.hidden && (hasBox(element) || element.matches('[data-frontend-header-hero]:has(#ph-app-coverimage)')));
		let section = explicit;
		if (!section && anchor)
		{
			section = anchor.nextElementSibling;
			while (section && (!section.matches('main, article, section, div, [role="main"]') || !hasBox(section)))
			{
				section = section.nextElementSibling;
			}
		}

		let sectionColor;
		for (let element = section; element && !sectionColor; element = [...element.children].find(hasBox))
		{
			const style = getComputedStyle(element);
			const base = style.getPropertyValue('--ph-fe-section-base-color').trim();
			sectionColor = base || (isTransparent(style.backgroundColor) ? '' : style.backgroundColor);
		}
		const pageColor = getComputedStyle(document.body).backgroundColor;
		scrollRoot.style.setProperty('--ph-fe-first-section-color', sectionColor || (isTransparent(pageColor) ? 'var(--bs-body-bg, #fff)' : pageColor));

		if (section && configuredHeader?.classList.contains('ph-fe-header-placement-overlay') && !section.hasAttribute('data-frontend-header-hero'))
		{
			const style = getComputedStyle(section);
			section.style.setProperty('--ph-fe-section-padding', style.paddingBlockStart);
			section.setAttribute('data-frontend-header-clearance', isTransparent(style.backgroundColor) ? 'background' : '');
			paddedSection = section;
		}
	}

	function sizeHeaderLogo(logo)
	{
		if (!logo?.naturalWidth || !logo.naturalHeight) return;

		logo.style.setProperty('--ph-fe-logo-natural-width', logo.naturalWidth + 'px');
		logo.style.setProperty('--ph-fe-logo-aspect', logo.naturalWidth / logo.naturalHeight);
	}

	const mobileQuery = {
		get matches() { return window.PhoenixHeaderDesign?.mobile ?? window.matchMedia('(max-width: 575.98px)').matches; }
	};

	// Move one group so visual order and keyboard order stay in sync.
	function positionSidemenus()
	{
		const group = document.querySelector('.ph-fe-header .ph-fe-sidemenus');
		if (!group) return;

		const menu = group.closest('.ph-fe-header').querySelector('.ph-fe-navbar-collapse');
		const device = desktopQuery.matches ? 'desktop' : mobileQuery.matches ? 'mobile' : 'tablet';
		const position = group.dataset[device];
		group.dataset.position = position;
		group.hidden = position === 'hidden';
		if (position === 'bar') {
			if (menu.previousElementSibling !== group) menu.before(group);
		} else if (position === 'before') {
			if (menu.firstElementChild !== group) menu.prepend(group);
		} else if (menu.lastElementChild !== group) menu.append(group);

		const links = menu.querySelector('.ph-fe-navbar');
		const inPanel = device !== 'desktop' && (position === 'before' || position === 'after') && links?.childElementCount;
		// Only override the two facing edges. The opposite edges keep the panel's padding.
		for (const [element, key, start] of [[links, 'Menu', position === 'before'], [group, 'Button', position === 'after']]) {
			if (!element) continue;
			const spacing = group.dataset[device + key + 'Spacing'];
			element.style.removeProperty('padding-block-start');
			element.style.removeProperty('padding-block-end');
			if (inPanel && spacing !== undefined) {
				element.style.setProperty(start ? 'padding-block-start' : 'padding-block-end', spacing + 'px', 'important');
			}
		}
	}

	window.addEventListener('resize', () => {
		if (window.PhoenixHeaderDesign) window.PhoenixHeaderDesign.resize();
		else positionSidemenus();
	}, { passive: true });

	function refreshHeaderNavigation()
	{
		configuredHeader = document.querySelector('.ph-fe-header-configured');
		if (window.PhoenixHeaderDesign) window.PhoenixHeaderDesign.refresh(configuredHeader, positionSidemenus);
		else positionSidemenus();
		sizeHeaderLogo(document.querySelector('.ph-fe-brand-logo'));
		headerSizeObserver?.disconnect();
		const fixedSpacer = document.querySelector('.ph-fe-header-spacer');
		const color = document.createElement('span').style;
		if (configuredHeader)
		{
			color.color = getComputedStyle(configuredHeader).getPropertyValue('--ph-fe-scrolled-background');
		}
		transparentBackground = color.color === 'transparent' || /^rgba\(.+,\s*0\)$/.test(color.color);

		if (configuredHeader)
		{
			const header = configuredHeader;
			const stickyOffset = header.classList.contains('ph-fe-header-position-sticky')
				? getComputedStyle(header).getPropertyValue('--ph-fe-sticky-offset-top').trim() : '0px';
			const syncHeaderHeight = () => {
				const height = header.offsetHeight + 'px';
				if (fixedSpacer) fixedSpacer.style.height = height;
				scrollRoot.style.setProperty('--ph-fe-header-flow-height', height);
				const offset = 'max(0px, calc(' + (stickyOffset || '0px') + ' - var(--ph-fe-header-prior-content-height, 0px)))';
				scrollRoot.style.setProperty('--ph-fe-header-overlay-clearance', 'calc(' + height + ' + ' + offset + ')');
			};
			syncHeaderHeight();
			if (typeof ResizeObserver === 'function')
			{
				headerSizeObserver = new ResizeObserver(syncHeaderHeight);
				headerSizeObserver.observe(header);
			}
		}

		updateFirstSection();
		updateHeaderNavigationScrollState();
		updateOpenDropdowns();
	}

	function updateHeaderNavigationScrollState()
	{
		if (!configuredHeader)
		{
			return;
		}

		const afterScroll = !configuredHeader.classList.contains('ph-fe-header-position-stay') && window.scrollY > 32;
		const scrolled = afterScroll && configuredHeader.classList.contains('ph-fe-header-animated');

		if (configuredHeader.classList.contains('is-after-scroll') !== afterScroll)
		{
			// Keep scroll anchoring from moving the viewport back across the margin threshold.
			scrollRoot.classList.add('ph-fe-changing-header-margins');
			cancelAnimationFrame(releaseScrollAnchor);
			releaseScrollAnchor = requestAnimationFrame(() => {
				releaseScrollAnchor = requestAnimationFrame(() => scrollRoot.classList.remove('ph-fe-changing-header-margins'));
			});
		}
		configuredHeader.classList.toggle('is-after-scroll', afterScroll);
		configuredHeader.classList.toggle('is-scrolled', scrolled);
		configuredHeader.classList.toggle('is-scrolled-transparent', scrolled && transparentBackground);
	}

	function resetMenu(menu)
	{
		if (!menu)
		{
			return;
		}

		['position', 'inset', 'top', 'left', 'right', 'width', 'maxWidth', 'transform'].forEach(function(property)
		{
			menu.style[property] = '';
		});
	}

	function setArrowPosition(item, menu)
	{
		const toggle = item.querySelector('[data-bs-toggle="dropdown"]');

		if (!toggle || !menu)
		{
			return;
		}

		if (menu.classList.contains('ph-fe-bootstrap-dropdown') && desktopQuery.matches)
		{
			const bounds = menu.getBoundingClientRect();
			const previous = parseFloat(menu.style.getPropertyValue('--ph-fe-bootstrap-edge-shift')) || 0;
			const gutter = 16;
			const right = document.documentElement.clientWidth - gutter;
			const shift = Math.max(gutter - bounds.left + previous, Math.min(0, right - bounds.right + previous));
			if (Math.abs(shift - previous) > 0.01) menu.style.setProperty('--ph-fe-bootstrap-edge-shift', shift+'px');
		}

		const menuRect = menu.getBoundingClientRect();
		const toggleRect = toggle.getBoundingClientRect();
		const arrowLeft = desktopQuery.matches
			? toggleRect.left + toggleRect.width / 2 - menuRect.left
			: menuRect.width / 2;

		menu.style.setProperty('--ph-fe-dropdown-arrow-left', Math.max(0, Math.min(menuRect.width, arrowLeft))+'px');
	}

	function positionMegaMenu(item)
	{
		const menu = item.querySelector('.ph-fe-mega-menu');
		const toggle = item.querySelector('[data-bs-toggle="dropdown"]');

		if (!menu || !toggle)
		{
			return;
		}

		if (!desktopQuery.matches)
		{
			resetMenu(menu);
			window.requestAnimationFrame(function()
			{
				setArrowPosition(item, menu);
			});
			return;
		}

		const header = item.closest('.ph-fe-header') || document.body;
		const container = header.querySelector('.ph-fe-header-container') || header;
		const triggerRect = toggle.getBoundingClientRect();
		const gutter = 16;
		const availableWidth = document.documentElement.clientWidth - (gutter * 2);
		let left = gutter;
		let width = availableWidth;

		const override = Number(menu.dataset.panelWidth);
		if (override)
		{
			width = Math.min(override, availableWidth);
			left = triggerRect.left + (triggerRect.width - width) / 2;
			if (menu.classList.contains('ph-fe-dropdown-align-start')) left = triggerRect.left;
			if (menu.classList.contains('ph-fe-dropdown-align-end')) left = triggerRect.right - width;
		}
		else if (menu.classList.contains('ph-fe-mega-width-container'))
		{
			const containerRect = container.getBoundingClientRect();
			left = containerRect.left;
			width = Math.min(containerRect.width, availableWidth);
		}
		else if (menu.classList.contains('ph-fe-mega-width-custom'))
		{
			const customWidth = parseFloat(getComputedStyle(menu).getPropertyValue('--ph-fe-mega-custom-width')) || 760;
			width = Math.min(customWidth, availableWidth);
			left = triggerRect.left;
			if (menu.classList.contains('ph-fe-dropdown-align-center')) left += (triggerRect.width - width) / 2;
			if (menu.classList.contains('ph-fe-dropdown-align-end')) left = triggerRect.right - width;
		}

		menu.style.position = 'fixed';
		menu.style.inset = 'auto';
		// The dropdown's CSS margin supplies the configured gap below the trigger.
		menu.style.top = triggerRect.bottom+'px';
		menu.style.setProperty('left', Math.max(gutter, Math.min(left, gutter + availableWidth - width))+'px', 'important');
		menu.style.setProperty('right', 'auto', 'important');
		menu.style.width = width+'px';
		menu.style.maxWidth = width+'px';
		menu.style.transform = 'none';

		setArrowPosition(item, menu);
	}

	function updateOpenDropdowns()
	{
		// Release a scrolled mobile list before measuring its desktop trigger (and vice versa).
		const pinned = configuredHeader?.matches('.ph-fe-header-position-fixed, .ph-fe-header-position-sticky');
		const panel = pinned && configuredHeader.querySelector(desktopQuery.matches
			? '.ph-fe-dropdown-menu.show' : '.ph-fe-navbar-collapse.show');
		const previous = configuredHeader?.querySelector('.ph-fe-menu-scrollable');
		if (previous && previous !== panel)
		{
			previous.scrollTop = 0;
			previous.classList.remove('ph-fe-menu-scrollable');
			previous.style.removeProperty('--ph-fe-menu-room');
		}

		document.querySelectorAll('.ph-fe-menu-item.dropdown > .dropdown-menu.show').forEach(function(menu)
		{
			const item = menu.parentElement;
			if (menu.classList.contains('ph-fe-mega-menu'))
			{
				positionMegaMenu(item);
				return;
			}

			setArrowPosition(item, menu);
		});

		// Pinned menus need their own scroll area only if the last item would be unreachable.
		if (panel)
		{
			const bounds = panel.getBoundingClientRect();
			const below = desktopQuery.matches ? 0 : Math.max(0, configuredHeader.getBoundingClientRect().bottom - bounds.bottom);
			const room = Math.max(0, Math.floor(document.documentElement.clientHeight - bounds.top - below - 8));
			const overflow = panel.scrollHeight > room;
			panel.classList.toggle('ph-fe-menu-scrollable', overflow);
			if (overflow)
			{
				panel.style.setProperty('--ph-fe-menu-room', room+'px');
				if (panel !== previous) panel.scrollTop = 0;
			}
			else panel.style.removeProperty('--ph-fe-menu-room');
		}
	}

	document.addEventListener('shown.bs.dropdown', function(event)
	{
		if (event.target.closest('.ph-fe-menu-item.dropdown'))
		{
			window.requestAnimationFrame(updateOpenDropdowns);
		}
	});
	document.addEventListener('hidden.bs.dropdown', updateOpenDropdowns);
	document.addEventListener('shown.bs.collapse', updateOpenDropdowns);
	document.addEventListener('hidden.bs.collapse', updateOpenDropdowns);

	document.addEventListener('hide.bs.dropdown', function(event)
	{
		if (event.defaultPrevented) return;
		const item = event.target.closest('.ph-fe-menu-item.dropdown');
		const menu = item ? item.querySelector('.ph-fe-mega-menu') : null;

		resetMenu(menu);
	});
	document.addEventListener('keydown', function(event)
	{
		const toggle = event.target.closest?.('.ph-fe-menu-item > a[data-bs-toggle="dropdown"]');
		if (toggle && event.key === ' ')
		{
			event.preventDefault();
			toggle.click();
		}
	});

	window.addEventListener('resize', updateOpenDropdowns, { passive: true });
	window.addEventListener('resize', updateFirstSection, { passive: true });
	window.addEventListener('scroll', updateHeaderNavigationScrollState, { passive: true });
	window.addEventListener('scroll', updateOpenDropdowns, { passive: true });
	document.addEventListener('load', function(event)
	{
		if (event.target.matches?.('.ph-fe-brand-logo')) sizeHeaderLogo(event.target);
	}, true);
	document.addEventListener('frontend-header-navigation:refresh', refreshHeaderNavigation);
	document.addEventListener('DOMContentLoaded', updateFirstSection, { once: true });
	refreshHeaderNavigation();
})();
