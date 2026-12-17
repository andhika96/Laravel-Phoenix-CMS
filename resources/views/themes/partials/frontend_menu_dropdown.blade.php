@php
	$frontendMenuItems = $frontendMenuDraftItems ?? \App\Support\FrontendMenuBuilder::items();
	$headerNavigationSetting = $headerNavigationDraft ?? \App\Support\FrontendHeaderNavigationConfigNormalizer::current();
	$headerNavigationActive = $headerNavigationSetting['is_active'];
	$headerNavigationConfig = $headerNavigationSetting['config_json'];
	$headerNavigationLayout = $headerNavigationConfig['layout'];
	$headerDesign = $headerNavigationActive ? ($headerNavigationConfig['design'] ?? []) : [];
	$headerBreakpoints = $headerDesign['breakpoints'] ?? [];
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
	$frontendBranding = \App\Support\SiteBranding::resolveFrontend(site_config());
	$frontendLogo = $frontendBranding['mode'] === 'logo' ? $frontendBranding['logo']['src'] : null;
	$currentUrl = rtrim($headerNavigationPreview ? route('cms.core.homepage') : url()->current(), '/');
	$isCurrentUrl = static fn (string $url) => rtrim(substr($url, 0, strcspn($url, '?#')), '/') === $currentUrl;
@endphp

@if ($headerNavigationActive)
	<style data-frontend-header-styles>
		.ph-fe-header-outer-background
		{
			--ph-fe-outer-background: {{ $headerNavigationDesktopVariables['--ph-fe-outer-background'] }};
			--ph-fe-sticky-offset-top: {{ $headerNavigationDesktopVariables['--ph-fe-sticky-offset-top'] }};
		}

		.ph-fe-header-configured
		{
			{{ $headerNavigationVariableString($headerNavigationDesktopVariables) }}
		}

		@media (max-width: {{ ($headerBreakpoints['desktop'] ?? 992) - 0.02 }}px)
		{
			.ph-fe-header-configured
			{
				{{ $headerNavigationVariableString($headerNavigationTabletVariables) }}
			}
		}

		@if (($headerBreakpoints['auto'] ?? 'no') === 'yes')
			/* Auto collapse can select the tablet layout at a desktop width. */
			.ph-fe-header-configured:where([data-nav-device="tablet"])
			{
				{{ $headerNavigationVariableString(array_diff_assoc($headerNavigationTabletVariables, $headerNavigationDesktopVariables)) }}
			}
		@endif

		@media (max-width: {{ ($headerBreakpoints['mobile'] ?? 576) - 0.02 }}px)
		{
			.ph-fe-header-configured
			{
				{{ $headerNavigationVariableString($headerNavigationMobileVariables) }}
			}
		}
	</style>
@endif

<header class="navbar navbar-expand-lg ph-header ph-fe-header {{ $headerNavigationClasses }}"
	@if ($headerNavigationActive) data-header-navigation="active" @endif
	@if ($headerDesign) data-nav-design="{{ json_encode($headerDesign) }}" @endif
	@if ($headerNavigationActive && $headerNavigationConfig['sizing']['container_margin_after_scroll'] !== null) data-custom-scroll-margin @endif>
	<div class="{{ $headerNavigationContainerClass }} ph-fe-header-container">
		<div class="ph-fe-header-bar">
			<a class="navbar-brand ph-fe-brand" href="{{ url('/') }}">
				@if ($frontendLogo !== null)
					<img class="ph-fe-brand-logo" src="{{ $frontendLogo }}" alt="{{ $frontendBranding['siteName'] }}"
						@style(\App\Support\SiteBranding::frontendLogoStyle($frontendBranding['widths']))>
				@else
					{{ $frontendBranding['siteName'] }}
				@endif
			</a>

			<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#frontendHeaderMenu" aria-controls="frontendHeaderMenu" aria-expanded="false" aria-label="Toggle navigation">
				<span class="navbar-toggler-icon"></span>
			</button>
		</div>
		
		<div class="collapse navbar-collapse ph-fe-navbar-collapse" id="frontendHeaderMenu">
			<ul class="navbar-nav ph-fe-navbar {{ $headerNavigationActive ? '' : 'ms-auto' }}">
				@foreach ($frontendMenuItems as $item)
					@php
						$dropdownConfig = $item['dropdown_config'];
						$dropdownType = $dropdownConfig['dropdown_type'];
						$dropdownBox = $dropdownConfig['config_json']['dropdown'];
						$bootstrapBox = $dropdownConfig['config_json']['bootstrap'];
						$megaBox = $dropdownConfig['config_json']['mega'];
						$submenus = $item['submenus'];
						$visibleSubmenus = array_slice($submenus, 0, (int) $megaBox['max_items']);
						$hasDropdown = $dropdownType !== 'none' && count($submenus) > 0;
						$arrowClass = $dropdownBox['show_arrow'] && $dropdownBox['arrow_size'] > 0 ? 'ph-fe-dropdown-has-arrow' : '';
						$responsiveMenu = $headerNavigationActive ? ($dropdownConfig['config_json']['responsive'] ?? []) : [];
						// Include optional content if a smaller viewport explicitly shows it.
						foreach (['images', 'description'] as $part)
						{
							if (!$megaBox['show_'.$part] && in_array('show', array_column($responsiveMenu, $part), true))
							{
								$megaBox['show_'.$part] = true;
								$responsiveMenu['desktop'][$part] ??= 'hide';
							}
						}
						$styles = $dropdownConfig['config_json']['styles'] ?? [];
						$panelStyles = $headerNavigationVariableString(\App\Support\FrontendMenuDropdownStyle::panelVariables($styles) + array_filter([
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
						$isCurrentParent = $isCurrentUrl($item['parent_url']);
						$hasCurrentChild = $hasDropdown && collect($visibleSubmenus)->contains(static fn (array $submenu) => $isCurrentUrl($submenu['submenu_url']));
						$activeLinkClass = $headerNavigationActive && ($isCurrentParent || $hasCurrentChild) ? ' active' : '';
					@endphp

					@if ($hasDropdown && $dropdownType == 'bootstrap')
						<li class="nav-item dropdown ph-fe-menu-item {{ $splitClass }}" data-frontend-menu-parent="{{ $item['parent_code'] }}" style="--ph-fe-dropdown-margin: {{ $dropdownBox['margin_top'] }}px;">
							<a class="nav-link dropdown-toggle ph-fe-link{{ $toggleIconClass }}{{ $activeLinkClass }}" href="{{ $item['parent_url'] }}" role="button" data-bs-toggle="dropdown" aria-expanded="false" aria-controls="{{ $dropdownId }}">
								@include('themes.partials.frontend_menu_icon', ['iconUrl' => $item['icon_url'], 'iconHtml' => $item['icon_html'], 'className' => 'ph-fe-parent-icon'])
								<span>{{ $item['parent_name'] }}</span>

								@if ($hasToggleIcon)
									<span class="ph-fe-toggle-icon" aria-hidden="true">
										@if ($toggleIconUrl !== '')
											<img src="{{ $toggleIconUrl }}" alt="">
										@else
											{!! $toggleIconHtml !!}
										@endif
									</span>
								@endif
							</a>

							@php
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
							@endphp
							<ul id="{{ $dropdownId }}" @if ($responsiveMenu) data-nav-responsive="{{ json_encode($responsiveMenu) }}" @endif class="dropdown-menu ph-fe-dropdown-menu ph-fe-bootstrap-dropdown ph-fe-dropdown-align-{{ $dropdownBox['align'] }} {{ $arrowClass }}" data-dropdown-model="{{ $bootstrapModel }}"
								@if ($hasPanelInsets) data-dropdown-panel-inset @endif
								@if ($hasItemMargins) data-dropdown-item-margin @endif
								style="--ph-fe-bootstrap-width: {{ $bootstrapBox['width'] }}px; {{ $panelStyles }} {{ $headerNavigationVariableString($bootstrapSpacingVariables) }}">
								@foreach ($visibleSubmenus as $submenu)
									@php
										$submenuHasIcon = $submenu['icon_url'] !== '' || $submenu['icon_html'] !== '';
									@endphp

									<li>
										<a class="dropdown-item ph-fe-bootstrap-item" href="{{ $submenu['submenu_url'] }}" @if ($isCurrentUrl($submenu['submenu_url'])) aria-current="page" @endif>
											@if ($submenuHasIcon)
												<span class="ph-fe-bootstrap-icon-slot">
													@include('themes.partials.frontend_menu_icon', ['iconUrl' => $submenu['icon_url'], 'iconHtml' => $submenu['icon_html'], 'className' => 'ph-fe-submenu-icon'])
												</span>
											@elseif ($alignSubmenuIcons)
												<span class="ph-fe-bootstrap-icon-slot is-empty" aria-hidden="true"></span>
											@endif

											<span>{{ $submenu['submenu_name'] }}</span>
										</a>
									</li>
								@endforeach
							</ul>
						</li>
					@elseif ($hasDropdown && $dropdownType == 'mega')
						<li class="nav-item dropdown ph-fe-menu-item ph-fe-mega-menu-item ph-fe-mega-width-{{ $megaWidthMode }} {{ $splitClass }}" data-frontend-menu-parent="{{ $item['parent_code'] }}" style="--ph-fe-dropdown-margin: {{ $dropdownBox['margin_top'] }}px;">
							<a class="nav-link dropdown-toggle ph-fe-link{{ $toggleIconClass }}{{ $activeLinkClass }}" href="{{ $item['parent_url'] }}" role="button" data-bs-toggle="dropdown" data-bs-display="static" aria-expanded="false" aria-controls="{{ $dropdownId }}">
								@include('themes.partials.frontend_menu_icon', ['iconUrl' => $item['icon_url'], 'iconHtml' => $item['icon_html'], 'className' => 'ph-fe-parent-icon'])
								<span>{{ $item['parent_name'] }}</span>

								@if ($hasToggleIcon)
									<span class="ph-fe-toggle-icon" aria-hidden="true">
										@if ($toggleIconUrl !== '')
											<img src="{{ $toggleIconUrl }}" alt="">
										@else
											{!! $toggleIconHtml !!}
										@endif
									</span>
								@endif
							</a>

							<div id="{{ $dropdownId }}" @if ($responsiveMenu) data-nav-responsive="{{ json_encode($responsiveMenu) }}" @endif class="dropdown-menu ph-fe-dropdown-menu ph-fe-mega-menu ph-fe-mega-{{ $dropdownConfig['mega_layout'] }} ph-fe-mega-width-{{ $megaWidthMode }} ph-fe-dropdown-align-{{ $dropdownBox['align'] }} {{ $arrowClass }}" style="--ph-fe-mega-custom-width: {{ $dropdownBox['width'] }}px; --ph-fe-mega-columns: {{ (int) $megaBox['columns'] }}; {{ $panelStyles }}">
								@if ($dropdownConfig['mega_layout'] == 'featured' && count($visibleSubmenus) > 0)
									@php
										$featuredIndex = min(count($visibleSubmenus) - 1, max(0, (int) $megaBox['featured_index']));
										$featuredItem = $visibleSubmenus[$featuredIndex];
									@endphp

									<a class="ph-fe-featured-menu-item ph-fe-image-{{ $megaBox['image_position'] }}" style="{{ $headerNavigationVariableString(\App\Support\FrontendMenuDropdownStyle::featuredVariables($styles)) }}" href="{{ $featuredItem['submenu_url'] }}" @if ($isCurrentUrl($featuredItem['submenu_url'])) aria-current="page" @endif>
										@if ($megaBox['show_images'])
											<span class="ph-fe-featured-media">
												@include('themes.partials.frontend_menu_icon', ['iconUrl' => $featuredItem['icon_url'], 'iconHtml' => $featuredItem['icon_html'], 'className' => 'ph-fe-featured-icon'])
											</span>
										@endif

										<span class="ph-fe-featured-body">
											<span class="ph-fe-submenu-title ph-fe-text-{{ $megaBox['title_position'] }}">{{ $featuredItem['submenu_name'] }}</span>

											@if ($megaBox['show_description'] && $featuredItem['submenu_description'] !== '')
												<span class="ph-fe-submenu-desc ph-fe-text-{{ $megaBox['description_position'] }}">{{ $featuredItem['submenu_description'] }}</span>
											@endif
										</span>
									</a>
								@endif

								<div class="ph-fe-mega-grid">
									@foreach ($visibleSubmenus as $submenu)
										<a class="ph-fe-mega-item ph-fe-image-{{ $megaBox['image_position'] }}" href="{{ $submenu['submenu_url'] }}" @if ($isCurrentUrl($submenu['submenu_url'])) aria-current="page" @endif>
											@if ($megaBox['show_images'])
												<span class="ph-fe-mega-media">
													@include('themes.partials.frontend_menu_icon', ['iconUrl' => $submenu['icon_url'], 'iconHtml' => $submenu['icon_html'], 'className' => 'ph-fe-submenu-icon'])
												</span>
											@endif

											<span class="ph-fe-mega-body">
												@if ($dropdownConfig['mega_layout'] == 'category_grid' && $item['category_name'] !== '')
													<span class="ph-fe-category-label">{{ $item['category_name'] }}</span>
												@endif

												<span class="ph-fe-submenu-title ph-fe-text-{{ $megaBox['title_position'] }}">{{ $submenu['submenu_name'] }}</span>

												@if ($megaBox['show_description'] && $submenu['submenu_description'] !== '')
													<span class="ph-fe-submenu-desc ph-fe-text-{{ $megaBox['description_position'] }}">{{ $submenu['submenu_description'] }}</span>
												@endif
											</span>
										</a>
									@endforeach
								</div>
							</div>
						</li>
					@else
						<li class="nav-item ph-fe-menu-item {{ $splitClass }}" data-frontend-menu-parent="{{ $item['parent_code'] }}">
							<a class="nav-link ph-fe-link{{ $activeLinkClass }}" href="{{ $item['parent_url'] }}" @if ($isCurrentParent) aria-current="page" @endif>
								@include('themes.partials.frontend_menu_icon', ['iconUrl' => $item['icon_url'], 'iconHtml' => $item['icon_html'], 'className' => 'ph-fe-parent-icon'])
								<span>{{ $item['parent_name'] }}</span>
							</a>
						</li>
					@endif
				@endforeach
			</ul>
			@if ($headerNavigationActive)
				@include('themes.partials.frontend_sidemenu', [
					'sideItems' => \App\Support\FrontendMenuBuilder::sidemenus(),
					'sideProfiles' => $headerNavigationLayout['sidemenus']
				])
			@endif
		</div>
	</div>
</header>
@if ($headerNavigationActive && $headerNavigationBehavior['position'] === 'fixed')
	<div class="ph-fe-header-spacer" aria-hidden="true"></div>
@endif
<div class="ph-fe-header-outer-background" aria-hidden="true"></div>

@unless (isset($headerNavigationDraft))
	@once
		<link rel="stylesheet" href="{{ asset('assets/css/frontend/frontend-header-design.css?v=').time() }}">
		<script src="{{ asset('assets/js/frontend-header-design.js?v=').time() }}"></script>
		<script src="{{ asset('assets/js/frontend-header-navigation.js?v=').time() }}"></script>
	@endonce
@endunless
