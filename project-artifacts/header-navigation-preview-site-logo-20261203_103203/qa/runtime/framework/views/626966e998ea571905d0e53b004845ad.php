<?php
	$frontendMenuItems = $frontendMenuDraftItems ?? \App\Support\FrontendMenuBuilder::items();
	$headerNavigationSetting = $headerNavigationDraft ?? \App\Support\FrontendHeaderNavigationConfigNormalizer::current();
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
			$headerNavigationBehavior['position'] === 'fixed' ? '' : 'ph-fe-header-placement-'.$headerNavigationBehavior['placement'],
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
	$headerNavigationPreview = $headerNavigationPreview ?? false;
	$currentUrl = rtrim(url()->current(), '/');
	$isCurrentUrl = static fn (string $url) => ! $headerNavigationPreview && rtrim(substr($url, 0, strcspn($url, '?#')), '/') === $currentUrl;
?>

<?php if($headerNavigationActive): ?>
	<style data-frontend-header-styles>
		.ph-fe-header-outer-background
		{
			--ph-fe-outer-background: <?php echo e($headerNavigationDesktopVariables['--ph-fe-outer-background']); ?>;
			--ph-fe-sticky-offset-top: <?php echo e($headerNavigationDesktopVariables['--ph-fe-sticky-offset-top']); ?>;
		}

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
		<?php if($headerNavigationPreview): ?>
			<?php
				$previewBranding = \App\Support\SiteBranding::resolve(site_config() ?? new \App\Models\Awesome_Admin\Site_Config());
				$previewLogo = $previewBranding['assets']['logo']['src'];
			?>
			<a class="navbar-brand ph-fe-brand" href="<?php echo e(url('/')); ?>">
				<img class="<?php echo \Illuminate\Support\Arr::toCssClasses(['ph-fe-preview-logo', 'ph-fe-preview-logo-icon' => $previewLogo === null]); ?>"
					src="<?php echo e($previewLogo ?? $previewBranding['assets']['icon']['src'] ?? $previewBranding['defaultSrc']); ?>"
					alt="<?php echo e($previewLogo === null ? '' : $previewBranding['siteName']); ?>">
				<?php if($previewLogo === null): ?>
					<span><?php echo e($previewBranding['siteName']); ?></span>
				<?php endif; ?>
			</a>
		<?php else: ?>
			<a class="navbar-brand ph-fe-brand" href="<?php echo e(url('/')); ?>"><?php echo e(site_config()->site_name); ?></a>
		<?php endif; ?>
		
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
						$arrowClass = $dropdownBox['show_arrow'] && $dropdownBox['arrow_size'] > 0 ? 'ph-fe-dropdown-has-arrow' : '';
						$arrowStyles = $headerNavigationVariableString(array_filter([
							'--ph-fe-dropdown-arrow-size' => $dropdownBox['arrow_size'].'px',
							'--ph-fe-dropdown-arrow-color' => $dropdownBox['arrow_color'],
							'--ph-fe-dropdown-arrow-border-color' => $dropdownBox['arrow_border_color'],
							'--ph-fe-dropdown-arrow-border-width' => $dropdownBox['arrow_border_width'].'px',
						]));
						$dropdownId = 'frontendHeaderDropdown-'.($loop->index + 1);
						$megaWidthMode = $dropdownBox['width_mode'] ?? 'container';
						$toggleIconType = $dropdownBox['toggle_icon_type'] ?? '';
						$toggleIconUrl = $dropdownBox['toggle_icon_url'] ?? '';
						$toggleIconHtml = $dropdownBox['toggle_icon_html'] ?? '';
						$hasToggleIcon = ($toggleIconType == 'upload_file' && $toggleIconUrl !== '') || ($toggleIconType == 'custom_input' && $toggleIconHtml !== '');
						$toggleIconClass = $hasToggleIcon ? ' ph-fe-link-custom-caret' : '';
						$splitClass = $loop->index === $headerNavigationSplitIndex ? 'ph-fe-menu-split-before' : '';
						$isCurrentParent = $headerNavigationPreview ? $headerNavigationActive && $loop->first : $isCurrentUrl($item['parent_url']);
						$hasCurrentChild = $hasDropdown && collect($visibleSubmenus)->contains(static fn (array $submenu) => $isCurrentUrl($submenu['submenu_url']));
						$activeLinkClass = $headerNavigationActive && ($isCurrentParent || $hasCurrentChild) ? ' active' : '';
					?>

					<?php if($hasDropdown && $dropdownType == 'bootstrap'): ?>
						<li class="nav-item dropdown ph-fe-menu-item <?php echo e($splitClass); ?>" data-frontend-menu-parent="<?php echo e($item['parent_code']); ?>" style="--ph-fe-dropdown-margin: <?php echo e($dropdownBox['margin_top']); ?>px;">
							<a class="nav-link dropdown-toggle ph-fe-link<?php echo e($toggleIconClass); ?><?php echo e($activeLinkClass); ?>" href="<?php echo e($item['parent_url']); ?>" role="button" data-bs-toggle="dropdown" aria-expanded="false" aria-controls="<?php echo e($dropdownId); ?>">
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

							<?php
								$bootstrapModel = $bootstrapBox['model'];
								$bootstrapSpacing = $bootstrapBox['spacing'] ?? [];
								$bootstrapSpacingVariables = [];
								foreach ($bootstrapSpacing as $group => $box)
								{
									foreach (\App\Support\FrontendMenuDropdownConfigNormalizer::SPACING_SIDES as $side)
									{
										if (isset($box[$side]))
										{
											$bootstrapSpacingVariables['--ph-fe-bootstrap-'.str_replace('_', '-', $group).'-'.$side] = $box[$side].'px';
										}
									}
								}
								$hasPanelInsets = ($bootstrapSpacing['panel_margin']['left'] ?? 0) > 0 || ($bootstrapSpacing['panel_margin']['right'] ?? 0) > 0;
								$hasItemMargins = array_intersect_key($bootstrapSpacing['item_margin'] ?? [], array_flip(\App\Support\FrontendMenuDropdownConfigNormalizer::SPACING_SIDES)) !== [];
								$alignSubmenuIcons = $bootstrapModel !== 'classic' && collect($visibleSubmenus)->contains(
									static fn (array $submenu) => $submenu['icon_url'] !== '' || $submenu['icon_html'] !== ''
								);
							?>
							<ul id="<?php echo e($dropdownId); ?>" class="dropdown-menu ph-fe-dropdown-menu ph-fe-bootstrap-dropdown ph-fe-dropdown-align-<?php echo e($dropdownBox['align']); ?> <?php echo e($arrowClass); ?>" data-dropdown-model="<?php echo e($bootstrapModel); ?>"
								<?php if($hasPanelInsets): ?> data-dropdown-panel-inset <?php endif; ?>
								<?php if($hasItemMargins): ?> data-dropdown-item-margin <?php endif; ?>
								style="--ph-fe-bootstrap-width: <?php echo e($bootstrapBox['width']); ?>px; <?php echo e($arrowStyles); ?> <?php echo e($headerNavigationVariableString($bootstrapSpacingVariables)); ?>">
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
											<?php elseif($alignSubmenuIcons): ?>
												<span class="ph-fe-bootstrap-icon-slot is-empty" aria-hidden="true"></span>
											<?php endif; ?>

											<span><?php echo e($submenu['submenu_name']); ?></span>
										</a>
									</li>
								<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
							</ul>
						</li>
					<?php elseif($hasDropdown && $dropdownType == 'mega'): ?>
						<li class="nav-item dropdown ph-fe-menu-item ph-fe-mega-menu-item ph-fe-mega-width-<?php echo e($megaWidthMode); ?> <?php echo e($splitClass); ?>" data-frontend-menu-parent="<?php echo e($item['parent_code']); ?>" style="--ph-fe-dropdown-margin: <?php echo e($dropdownBox['margin_top']); ?>px;">
							<a class="nav-link dropdown-toggle ph-fe-link<?php echo e($toggleIconClass); ?><?php echo e($activeLinkClass); ?>" href="<?php echo e($item['parent_url']); ?>" role="button" data-bs-toggle="dropdown" data-bs-display="static" aria-expanded="false" aria-controls="<?php echo e($dropdownId); ?>">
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

							<div id="<?php echo e($dropdownId); ?>" class="dropdown-menu ph-fe-dropdown-menu ph-fe-mega-menu ph-fe-mega-<?php echo e($dropdownConfig['mega_layout']); ?> ph-fe-mega-width-<?php echo e($megaWidthMode); ?> ph-fe-dropdown-align-<?php echo e($dropdownBox['align']); ?> <?php echo e($arrowClass); ?>" style="--ph-fe-mega-custom-width: <?php echo e($dropdownBox['width']); ?>px; --ph-fe-mega-columns: <?php echo e((int) $megaBox['columns']); ?>; <?php echo e($arrowStyles); ?>">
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
						<li class="nav-item ph-fe-menu-item <?php echo e($splitClass); ?>" data-frontend-menu-parent="<?php echo e($item['parent_code']); ?>">
							<a class="nav-link ph-fe-link<?php echo e($activeLinkClass); ?>" href="<?php echo e($item['parent_url']); ?>" <?php if($isCurrentParent): ?> aria-current="page" <?php endif; ?>>
								<?php echo $__env->make('themes.partials.frontend_menu_icon', ['iconUrl' => $item['icon_url'], 'iconHtml' => $item['icon_html'], 'className' => 'ph-fe-parent-icon'], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
								<span><?php echo e($item['parent_name']); ?></span>
							</a>
						</li>
					<?php endif; ?>
				<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
			</ul>
		</div>
		<?php if($headerNavigationPreview && $headerNavigationActive): ?>
			<button class="ph-fe-preview-action" type="button">Get started</button>
		<?php endif; ?>
	</div>
</header>
<?php if($headerNavigationActive && $headerNavigationBehavior['position'] === 'fixed'): ?>
	<div class="ph-fe-header-spacer" aria-hidden="true"></div>
<?php endif; ?>
<div class="ph-fe-header-outer-background" aria-hidden="true"></div>

<?php if (! (isset($headerNavigationDraft))): ?>
	<?php if (! $__env->hasRenderedOnce('14a3344f-37c1-43e6-84d9-470d71255c3b')): $__env->markAsRenderedOnce('14a3344f-37c1-43e6-84d9-470d71255c3b'); ?>
		<script src="<?php echo e(asset('assets/js/frontend-header-navigation.js?v=').time()); ?>"></script>
	<?php endif; ?>
<?php endif; ?>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/themes/partials/frontend_menu_dropdown.blade.php ENDPATH**/ ?>