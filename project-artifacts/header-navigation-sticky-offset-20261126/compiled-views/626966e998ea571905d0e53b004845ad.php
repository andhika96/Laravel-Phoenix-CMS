<?php
	$frontendMenuItems = \App\Support\FrontendMenuBuilder::items();
	$headerNavigationSetting = \App\Support\FrontendHeaderNavigationConfigNormalizer::current();
	$headerNavigationActive = $headerNavigationSetting['is_active'];
	$headerNavigationConfig = $headerNavigationSetting['config_json'];
	$headerNavigationLayout = $headerNavigationConfig['layout'];
	$headerNavigationBehavior = $headerNavigationConfig['behavior'];
	$headerNavigationCanAnimate = $headerNavigationBehavior['position'] !== 'stay' && $headerNavigationBehavior['animate_on_scroll'];
	$headerNavigationDesktopVariables = \App\Support\FrontendHeaderNavigationConfigNormalizer::cssVariables($headerNavigationConfig, 'desktop');
	$headerNavigationTabletVariables = \App\Support\FrontendHeaderNavigationConfigNormalizer::cssVariables($headerNavigationConfig, 'tablet');
	$headerNavigationMobileVariables = \App\Support\FrontendHeaderNavigationConfigNormalizer::cssVariables($headerNavigationConfig, 'mobile');
	$headerNavigationVariableString = function (array $variables)
	{
		return collect($variables)->map(function ($value, $name)
		{
			return $name.': '.$value.';';
		})->implode(' ');
	};
	$headerNavigationClasses = $headerNavigationActive
		? implode(' ',
		[
			'ph-fe-header-configured',
			'ph-fe-header-position-'.$headerNavigationBehavior['position'],
			'ph-fe-layout-logo-'.$headerNavigationLayout['logo_position'],
			'ph-fe-layout-menu-'.$headerNavigationLayout['menu_position'],
			$headerNavigationLayout['background_follows_container'] ? 'ph-fe-header-inner-bg' : 'ph-fe-header-full-bg',
			$headerNavigationCanAnimate && $headerNavigationBehavior['transparent_before_scroll'] ? 'ph-fe-header-transparent-start' : '',
			$headerNavigationCanAnimate ? 'ph-fe-header-animated' : '',
			$headerNavigationConfig['sizing']['link_shape'] == 'leaf' ? 'ph-fe-link-shape-leaf ph-fe-link-leaf-'.$headerNavigationConfig['sizing']['leaf_direction'] : 'ph-fe-link-shape-default'
		])
		: 'bg-body-tertiary';
	$headerNavigationContainerClass = $headerNavigationActive && $headerNavigationLayout['container'] == 'fluid' ? 'container-fluid' : 'container';
	$headerNavigationSplitIndex = $headerNavigationActive && $headerNavigationLayout['logo_position'] == 'center' && $headerNavigationLayout['menu_position'] == 'center'
		? (int) floor(count($frontendMenuItems) / 2)
		: -1;
	$currentUrl = rtrim(url()->current(), '/');
	$isCurrentUrl = static fn (string $url) => rtrim(substr($url, 0, strcspn($url, '?#')), '/') === $currentUrl;
?>

<?php if($headerNavigationActive): ?>
	<style>
		.ph-fe-header-configured
		{
			<?php echo e($headerNavigationVariableString($headerNavigationDesktopVariables)); ?>

		}

		@media (max-width: 991.98px)
		{
			.ph-fe-header-configured
			{
				<?php echo e($headerNavigationVariableString($headerNavigationTabletVariables)); ?>

			}
		}

		@media (max-width: 575.98px)
		{
			.ph-fe-header-configured
			{
				<?php echo e($headerNavigationVariableString($headerNavigationMobileVariables)); ?>

			}
		}
	</style>
<?php endif; ?>

<header class="navbar navbar-expand-lg ph-header ph-fe-header <?php echo e($headerNavigationClasses); ?>"
	<?php if($headerNavigationActive): ?> data-header-navigation="active" <?php endif; ?>
	<?php if($headerNavigationActive && $headerNavigationConfig['sizing']['container_margin_after_scroll'] !== null): ?> data-custom-scroll-margin <?php endif; ?>>
	<div class="<?php echo e($headerNavigationContainerClass); ?> ph-fe-header-container">
		<a class="navbar-brand ph-fe-brand" href="<?php echo e(url('/')); ?>"><?php echo e(site_config()->site_name); ?></a>
		
		<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#frontendHeaderMenu" aria-controls="frontendHeaderMenu" aria-expanded="false" aria-label="Toggle navigation">
			<span class="navbar-toggler-icon"></span>
		</button>
		
		<div class="collapse navbar-collapse ph-fe-navbar-collapse" id="frontendHeaderMenu">
			<ul class="navbar-nav ph-fe-navbar <?php echo e($headerNavigationActive ? '' : 'ms-auto'); ?>">
				<?php $__currentLoopData = $frontendMenuItems; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $item): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
					<?php
						$dropdownConfig = $item['dropdown_config'];
						$dropdownType = $dropdownConfig['dropdown_type'];
						$dropdownBox = $dropdownConfig['config_json']['dropdown'];
						$bootstrapBox = $dropdownConfig['config_json']['bootstrap'];
						$megaBox = $dropdownConfig['config_json']['mega'];
						$submenus = $item['submenus'];
						$visibleSubmenus = array_slice($submenus, 0, (int) $megaBox['max_items']);
						$hasDropdown = $dropdownType !== 'none' && count($submenus) > 0;
						$arrowClass = $dropdownBox['show_arrow'] ? 'ph-fe-dropdown-has-arrow' : '';
						$megaWidthMode = $dropdownBox['width_mode'] ?? 'container';
						$toggleIconType = $dropdownBox['toggle_icon_type'] ?? '';
						$toggleIconUrl = $dropdownBox['toggle_icon_url'] ?? '';
						$toggleIconHtml = $dropdownBox['toggle_icon_html'] ?? '';
						$hasToggleIcon = ($toggleIconType == 'upload_file' && $toggleIconUrl !== '') || ($toggleIconType == 'custom_input' && $toggleIconHtml !== '');
						$toggleIconClass = $hasToggleIcon ? ' ph-fe-link-custom-caret' : '';
						$splitClass = $loop->index === $headerNavigationSplitIndex ? 'ph-fe-menu-split-before' : '';
						$isCurrentParent = $isCurrentUrl($item['parent_url']);
						$hasCurrentChild = $hasDropdown && collect($visibleSubmenus)->contains(static fn (array $submenu) => $isCurrentUrl($submenu['submenu_url']));
						$activeLinkClass = $headerNavigationActive && ($isCurrentParent || $hasCurrentChild) ? ' active' : '';
					?>

					<?php if($hasDropdown && $dropdownType == 'bootstrap'): ?>
						<li class="nav-item dropdown ph-fe-menu-item <?php echo e($splitClass); ?>" style="--ph-fe-dropdown-margin: <?php echo e((int) $dropdownBox['margin_top']); ?>px;">
							<a class="nav-link dropdown-toggle ph-fe-link<?php echo e($toggleIconClass); ?><?php echo e($activeLinkClass); ?>" href="<?php echo e($item['parent_url']); ?>" role="button" data-bs-toggle="dropdown" aria-expanded="false">
								<?php echo $__env->make('themes.partials.frontend_menu_icon', ['iconUrl' => $item['icon_url'], 'iconHtml' => $item['icon_html'], 'className' => 'ph-fe-parent-icon'], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
								<span><?php echo e($item['parent_name']); ?></span>

								<?php if($hasToggleIcon): ?>
									<span class="ph-fe-toggle-icon" aria-hidden="true">
										<?php if($toggleIconUrl !== ''): ?>
											<img src="<?php echo e($toggleIconUrl); ?>" alt="">
										<?php else: ?>
											<?php echo $toggleIconHtml; ?>

										<?php endif; ?>
									</span>
								<?php endif; ?>
							</a>

							<ul class="dropdown-menu ph-fe-dropdown-menu ph-fe-bootstrap-dropdown ph-fe-dropdown-align-<?php echo e($dropdownBox['align']); ?> <?php echo e($arrowClass); ?>" style="--ph-fe-bootstrap-width: <?php echo e((int) $bootstrapBox['width']); ?>px; --ph-fe-dropdown-arrow-size: <?php echo e((int) $dropdownBox['arrow_size']); ?>px;">
								<?php $__currentLoopData = $visibleSubmenus; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $submenu): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
									<?php
										$submenuHasIcon = $submenu['icon_url'] !== '' || $submenu['icon_html'] !== '';
									?>

									<li>
										<a class="dropdown-item ph-fe-bootstrap-item" href="<?php echo e($submenu['submenu_url']); ?>" <?php if($isCurrentUrl($submenu['submenu_url'])): ?> aria-current="page" <?php endif; ?>>
											<?php if($submenuHasIcon): ?>
												<span class="ph-fe-bootstrap-icon-slot">
													<?php echo $__env->make('themes.partials.frontend_menu_icon', ['iconUrl' => $submenu['icon_url'], 'iconHtml' => $submenu['icon_html'], 'className' => 'ph-fe-submenu-icon'], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
												</span>
											<?php endif; ?>

											<span><?php echo e($submenu['submenu_name']); ?></span>
										</a>
									</li>
								<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
							</ul>
						</li>
					<?php elseif($hasDropdown && $dropdownType == 'mega'): ?>
						<li class="nav-item dropdown ph-fe-menu-item ph-fe-mega-menu-item ph-fe-mega-width-<?php echo e($megaWidthMode); ?> <?php echo e($splitClass); ?>" style="--ph-fe-dropdown-margin: <?php echo e((int) $dropdownBox['margin_top']); ?>px;">
							<a class="nav-link dropdown-toggle ph-fe-link<?php echo e($toggleIconClass); ?><?php echo e($activeLinkClass); ?>" href="<?php echo e($item['parent_url']); ?>" role="button" data-bs-toggle="dropdown" data-bs-display="static" aria-expanded="false">
								<?php echo $__env->make('themes.partials.frontend_menu_icon', ['iconUrl' => $item['icon_url'], 'iconHtml' => $item['icon_html'], 'className' => 'ph-fe-parent-icon'], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
								<span><?php echo e($item['parent_name']); ?></span>

								<?php if($hasToggleIcon): ?>
									<span class="ph-fe-toggle-icon" aria-hidden="true">
										<?php if($toggleIconUrl !== ''): ?>
											<img src="<?php echo e($toggleIconUrl); ?>" alt="">
										<?php else: ?>
											<?php echo $toggleIconHtml; ?>

										<?php endif; ?>
									</span>
								<?php endif; ?>
							</a>

							<div class="dropdown-menu ph-fe-dropdown-menu ph-fe-mega-menu ph-fe-mega-<?php echo e($dropdownConfig['mega_layout']); ?> ph-fe-mega-width-<?php echo e($megaWidthMode); ?> ph-fe-dropdown-align-<?php echo e($dropdownBox['align']); ?> <?php echo e($arrowClass); ?>" style="--ph-fe-mega-custom-width: <?php echo e((int) $dropdownBox['width']); ?>px; --ph-fe-mega-columns: <?php echo e((int) $megaBox['columns']); ?>; --ph-fe-dropdown-arrow-size: <?php echo e((int) $dropdownBox['arrow_size']); ?>px;">
								<?php if($dropdownConfig['mega_layout'] == 'featured' && count($visibleSubmenus) > 0): ?>
									<?php
										$featuredIndex = min(count($visibleSubmenus) - 1, max(0, (int) $megaBox['featured_index']));
										$featuredItem = $visibleSubmenus[$featuredIndex];
									?>

									<a class="ph-fe-featured-menu-item" href="<?php echo e($featuredItem['submenu_url']); ?>" <?php if($isCurrentUrl($featuredItem['submenu_url'])): ?> aria-current="page" <?php endif; ?>>
										<?php if($megaBox['show_images']): ?>
											<span class="ph-fe-featured-media">
												<?php echo $__env->make('themes.partials.frontend_menu_icon', ['iconUrl' => $featuredItem['icon_url'], 'iconHtml' => $featuredItem['icon_html'], 'className' => 'ph-fe-featured-icon'], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
											</span>
										<?php endif; ?>

										<span class="ph-fe-featured-body">
											<span class="ph-fe-submenu-title ph-fe-text-<?php echo e($megaBox['title_position']); ?>"><?php echo e($featuredItem['submenu_name']); ?></span>

											<?php if($megaBox['show_description'] && $featuredItem['submenu_description'] !== ''): ?>
												<span class="ph-fe-submenu-desc ph-fe-text-<?php echo e($megaBox['description_position']); ?>"><?php echo e($featuredItem['submenu_description']); ?></span>
											<?php endif; ?>
										</span>
									</a>
								<?php endif; ?>

								<div class="ph-fe-mega-grid">
									<?php $__currentLoopData = $visibleSubmenus; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $submenu): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
										<a class="ph-fe-mega-item ph-fe-image-<?php echo e($megaBox['image_position']); ?>" href="<?php echo e($submenu['submenu_url']); ?>" <?php if($isCurrentUrl($submenu['submenu_url'])): ?> aria-current="page" <?php endif; ?>>
											<?php if($megaBox['show_images']): ?>
												<span class="ph-fe-mega-media">
													<?php echo $__env->make('themes.partials.frontend_menu_icon', ['iconUrl' => $submenu['icon_url'], 'iconHtml' => $submenu['icon_html'], 'className' => 'ph-fe-submenu-icon'], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
												</span>
											<?php endif; ?>

											<span class="ph-fe-mega-body">
												<?php if($dropdownConfig['mega_layout'] == 'category_grid' && $item['category_name'] !== ''): ?>
													<span class="ph-fe-category-label"><?php echo e($item['category_name']); ?></span>
												<?php endif; ?>

												<span class="ph-fe-submenu-title ph-fe-text-<?php echo e($megaBox['title_position']); ?>"><?php echo e($submenu['submenu_name']); ?></span>

												<?php if($megaBox['show_description'] && $submenu['submenu_description'] !== ''): ?>
													<span class="ph-fe-submenu-desc ph-fe-text-<?php echo e($megaBox['description_position']); ?>"><?php echo e($submenu['submenu_description']); ?></span>
												<?php endif; ?>
											</span>
										</a>
									<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
								</div>
							</div>
						</li>
					<?php else: ?>
						<li class="nav-item ph-fe-menu-item <?php echo e($splitClass); ?>">
							<a class="nav-link ph-fe-link<?php echo e($activeLinkClass); ?>" href="<?php echo e($item['parent_url']); ?>" <?php if($isCurrentParent): ?> aria-current="page" <?php endif; ?>>
								<?php echo $__env->make('themes.partials.frontend_menu_icon', ['iconUrl' => $item['icon_url'], 'iconHtml' => $item['icon_html'], 'className' => 'ph-fe-parent-icon'], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
								<span><?php echo e($item['parent_name']); ?></span>
							</a>
						</li>
					<?php endif; ?>
				<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
			</ul>
		</div>
	</div>
</header>
<?php if($headerNavigationActive && $headerNavigationBehavior['position'] === 'fixed'): ?>
	<div class="ph-fe-header-spacer" aria-hidden="true"></div>
<?php endif; ?>

<?php if (! $__env->hasRenderedOnce('6e82a568-4522-4bf2-8e55-4cec6bf48cc3')): $__env->markAsRenderedOnce('6e82a568-4522-4bf2-8e55-4cec6bf48cc3'); ?>
	<script>
		(function()
		{
			const desktopQuery = window.matchMedia('(min-width: 992px)');
			const configuredHeader = document.querySelector('.ph-fe-header-configured');
			const hasCustomScrollMargin = configuredHeader?.hasAttribute('data-custom-scroll-margin');
			const scrollRoot = document.scrollingElement || document.documentElement;
			let releaseScrollAnchor = 0;
			const fixedSpacer = document.querySelector('.ph-fe-header-spacer');
			const color = document.createElement('span').style;
			if (configuredHeader)
			{
				color.color = getComputedStyle(configuredHeader).getPropertyValue('--ph-fe-scrolled-background');
			}
			const transparentBackground = color.color === 'transparent' || /^rgba\(.+,\s*0\)$/.test(color.color);
			if (configuredHeader && fixedSpacer)
			{
				const syncFixedSpacer = () => { fixedSpacer.style.height = configuredHeader.offsetHeight + 'px'; };
				syncFixedSpacer();
				if (typeof ResizeObserver === 'function') new ResizeObserver(syncFixedSpacer).observe(configuredHeader);
			}

			function updateHeaderNavigationScrollState()
			{
				if (!configuredHeader)
				{
					return;
				}

				const afterScroll = !configuredHeader.classList.contains('ph-fe-header-position-stay') && window.scrollY > 32;
				const scrolled = afterScroll && configuredHeader.classList.contains('ph-fe-header-animated');

				if (hasCustomScrollMargin && configuredHeader.classList.contains('is-after-scroll') !== afterScroll)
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

				const menuRect = menu.getBoundingClientRect();
				const toggleRect = toggle.getBoundingClientRect();
				const arrowLeft = (toggleRect.left + (toggleRect.width / 2)) - menuRect.left;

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

				if (!desktopQuery.matches || menu.classList.contains('ph-fe-mega-width-custom'))
				{
					resetMenu(menu);
					window.requestAnimationFrame(function()
					{
						setArrowPosition(item, menu);
					});
					return;
				}

				const header = item.closest('.ph-fe-header') || document.body;
				const container = header.querySelector(':scope > .container') || header.querySelector('.container') || header;
				const triggerRect = toggle.getBoundingClientRect();
				const marginTop = parseFloat(getComputedStyle(item).getPropertyValue('--ph-fe-dropdown-margin')) || 0;
				let left = 16;
				let width = Math.max(240, window.innerWidth - 32);

				if (menu.classList.contains('ph-fe-mega-width-container'))
				{
					const containerRect = container.getBoundingClientRect();
					left = Math.max(16, containerRect.left);
					width = Math.min(containerRect.width, window.innerWidth - 32);
					left = Math.min(left, window.innerWidth - 16 - width);
				}

				menu.style.position = 'fixed';
				menu.style.inset = 'auto';
				menu.style.top = (triggerRect.bottom + marginTop)+'px';
				menu.style.left = left+'px';
				menu.style.right = 'auto';
				menu.style.width = width+'px';
				menu.style.maxWidth = width+'px';
				menu.style.transform = 'none';

				setArrowPosition(item, menu);
			}

			function updateOpenDropdowns()
			{
				document.querySelectorAll('.ph-fe-menu-item.dropdown').forEach(function(item)
				{
					const menu = item.querySelector('.dropdown-menu.show');

					if (!menu)
					{
						return;
					}

					if (menu.classList.contains('ph-fe-mega-menu'))
					{
						positionMegaMenu(item);
						return;
					}

					setArrowPosition(item, menu);
				});
			}

			document.addEventListener('shown.bs.dropdown', function(event)
			{
				const item = event.target.closest('.ph-fe-menu-item.dropdown');

				if (!item)
				{
					return;
				}

				window.requestAnimationFrame(function()
				{
					const menu = item.querySelector('.dropdown-menu.show');

					if (menu && menu.classList.contains('ph-fe-mega-menu'))
					{
						positionMegaMenu(item);
					}
					else if (menu)
					{
						setArrowPosition(item, menu);
					}
				});
			});

			document.addEventListener('hide.bs.dropdown', function(event)
			{
				const item = event.target.closest('.ph-fe-menu-item.dropdown');
				const menu = item ? item.querySelector('.ph-fe-mega-menu') : null;

				resetMenu(menu);
			});

			window.addEventListener('resize', updateOpenDropdowns, { passive: true });
			window.addEventListener('scroll', updateOpenDropdowns, { passive: true });
			window.addEventListener('scroll', updateHeaderNavigationScrollState, { passive: true });
			updateHeaderNavigationScrollState();
		})();
	</script>
<?php endif; ?>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/themes/partials/frontend_menu_dropdown.blade.php ENDPATH**/ ?>