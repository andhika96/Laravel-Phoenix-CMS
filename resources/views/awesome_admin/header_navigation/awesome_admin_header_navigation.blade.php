@extends('themes.'.custom_theme('cms'))

@section('title')
	Header Navigation
@endsection

@push('css')
	<link href="{{ asset('assets/vendor/coloris/coloris.min.css?v=').time() }}" rel="stylesheet">
	<link href="{{ asset('assets/css/header-navigation/awesome-admin-header-navigation.css?v=').time() }}" rel="stylesheet">
	<link href="{{ asset('assets/css/header-navigation/awesome-admin-header-navigation-fullscreen.css?v=').time() }}" rel="stylesheet">
	<link href="{{ asset('assets/css/header-navigation/header-design-inspector.css?v=').time() }}" rel="stylesheet">
	<link href="{{ asset('assets/css/header-navigation/awesome-admin-header-navigation-menu.css?v=').time() }}" rel="stylesheet">
@endpush

@section('content')
	<div class="mb-3">
		{{ Breadcrumbs::render('awesome_admin.header_navigation') }}
	</div>

<div id="headerNavigationEditor" class="header-navigation-editor editorial-option-two header-navigation-fullscreen">
	<main>
		<div class="ph-content rounded p-3 mb-3 header-editor-topbar">
				<div class="mock-topbar">
					<a href="{{ route('cms.admin.awesome_admin') }}" class="header-editor-back" data-header-editor-exit><i class="fas fa-arrow-left" aria-hidden="true"></i><span>Back to CMS</span></a>
					<div class="mock-topbar-copy">
						<div class="editor-eyebrow">Site Navigation</div>
						<h1 class="mock-title">Header Navigation</h1>
						<p class="mock-subtitle">Configure the frontend header layout, colors, responsive sizing, and scroll behavior with live preview.</p>
					</div>

					<div class="mock-topbar-actions">
						<label class="form-check form-switch mock-active-control" for="headerNavigationActive">
							<input id="headerNavigationActive" class="form-check-input" type="checkbox" role="switch" @checked($is_active)>
							<span class="form-check-label">Active on frontend</span>
						</label>

						<div id="headerNavigationSaveStatus" class="mock-status"><i class="fas fa-database"></i> Ready</div>

						<a href="{{ route('cms.admin.awesome_admin') }}" class="btn btn-outline-secondary btn-sm" data-header-editor-exit>Cancel</a>
						<button id="saveHeaderNavigation" type="button" class="btn btn-primary btn-sm save-header-navigation">
							<i class="fas fa-save me-1"></i> Save changes
						</button>
					</div>
				</div>
			</div>

			<div class="mock-workspace-grid">
			<div class="mock-control-pane">
				<div class="ph-content rounded p-3 control-scroll inspector-shell">
					<div class="inspector-layout">
						<div class="inspector-tabs" role="tablist" aria-label="Header navigation settings">
							<button id="headerNavigationLayoutTab" type="button" class="inspector-tab is-active" data-inspector-tab="layout" role="tab" aria-controls="headerNavigationLayoutPanel" aria-selected="true">Layout</button>
							<button id="headerNavigationStyleTab" type="button" class="inspector-tab" data-inspector-tab="style" role="tab" aria-controls="headerNavigationStylePanel" aria-selected="false">Appearance</button>
							<button id="headerNavigationAdvancedTab" type="button" class="inspector-tab" data-inspector-tab="advanced" role="tab" aria-controls="headerNavigationAdvancedPanel" aria-selected="false">Behavior</button>
							<button id="headerNavigationMenuTab" type="button" class="inspector-tab" data-inspector-tab="menu" role="tab" aria-controls="headerNavigationMenuPanel" aria-selected="false" tabindex="-1">Menu</button>
						</div>
						<button type="button" id="headerFindSettings" aria-haspopup="dialog" aria-controls="headerSettingSearch">
							<i class="far fa-search" aria-hidden="true"></i> Find a setting <kbd>Ctrl K</kbd>
						</button>
						<div class="inspector-content">
							@include('awesome_admin.header_navigation.header_navigation_menu')
							<section id="headerNavigationLayoutPanel" class="inspector-tab-panel is-active" data-inspector-panel="layout" role="tabpanel" aria-labelledby="headerNavigationLayoutTab">
								<div id="headerLayoutPatterns">
									<details>
										<summary class="header-setting-summary" aria-describedby="headerLayoutPatternsHelp">Starting layouts</summary>
										<p id="headerLayoutPatternsHelp">Try a layout on all devices. Your links and logo stay in place.</p>
										@foreach (['floating' => 'Floating bar', 'transparent' => 'Transparent header', 'capsule' => 'Menu capsule', 'divider' => 'Divider', 'rounded' => 'Rounded bottom'] as $pattern => $name)
											<button type="button" data-layout-pattern="{{ $pattern }}">
												<span class="design-thumbnail" aria-hidden="true"><i></i><i></i><i></i></span>
												{{ $name }}
											</button>
										@endforeach
										<button type="button" data-undo-layout aria-label="Undo layout" disabled><i class="far fa-undo" aria-hidden="true"></i> Undo</button>
									</details>
								</div>
								<div class="inspector-selection-summary">
									<strong>Header Navigation</strong>
									<span>Frontend header</span>
								</div>
								<div class="header-settings-accordion">
<details class="header-setting-group" open>
							<summary class="header-setting-summary">
								<span class="header-setting-summary-title">
									<i class="fad fa-eye fa-fw" aria-hidden="true"></i>
									<span>Preview</span>
								</span>
								<i class="fal fa-angle-down header-setting-summary-chevron" aria-hidden="true"></i>
							</summary>

							<div class="header-setting-panel">
						<div class="row g-2">
							<div class="col-12">
								<label class="form-label" for="deviceMode">Device</label>
								<select id="deviceMode" class="form-select form-select-sm">
									<option value="desktop">Desktop</option>
									<option value="tablet">Tablet</option>
									<option value="mobile">Mobile</option>
									</select>
								</div>
								</div>
							</div>
					</details>

<details class="header-setting-group">
							<summary class="header-setting-summary">
								<span class="header-setting-summary-title">
									<i class="fad fa-columns fa-fw" aria-hidden="true"></i>
									<span>Layout</span>
								</span>
								<i class="fal fa-angle-down header-setting-summary-chevron" aria-hidden="true"></i>
							</summary>

							<div class="header-setting-panel">
						<div class="mb-3">
							<label class="form-label">Logo position</label>
							<div class="segmented" data-control="logoPosition">
								<button type="button" data-value="left" class="is-active">Left</button>
								<button type="button" data-value="center">Center</button>
								<button type="button" data-value="right">Right</button>
							</div>
						</div>
						<div class="mb-3">
							<label class="form-label">Menu position</label>
							<div class="segmented" data-control="menuPosition">
								<button type="button" data-value="left" class="is-active">Left</button>
								<button type="button" data-value="center">Center</button>
								<button type="button" data-value="right">Right</button>
							</div>
						</div>
						<div class="mb-3">
							<label class="form-label">Header width</label>
							<div class="segmented two" data-control="containerMode">
								<button type="button" data-value="container" class="is-active">Container</button>
								<button type="button" data-value="fluid">Fluid</button>
							</div>
						</div>
						<div class="form-check form-switch mb-2">
							<input id="innerBg" class="form-check-input" type="checkbox">
							<label class="form-check-label" for="innerBg">Background follows container</label>
						</div>
						<div id="outerBackgroundControl" class="mt-3" hidden>
							<span class="form-label d-block">Outer header background</span>
							<div class="segmented two" data-control="outerBackgroundMode">
								<button type="button" data-value="match" class="is-active">Match first section</button>
								<button type="button" data-value="custom">Custom color</button>
							</div>
							<div id="outerBackgroundMatchControl" class="header-property-row mt-2">
								<span id="outerBackgroundMatchLabel" class="form-label">First section color</span>
								<output class="header-color-readout" aria-labelledby="outerBackgroundMatchLabel" aria-live="polite">
									<span id="outerBackgroundMatchSwatch" aria-hidden="true"></span>
									<span id="outerBackgroundMatchColor">#152822</span>
								</output>
							</div>
							<div id="outerBackgroundColorControl" class="header-property-row mt-2" hidden>
								<label for="outerBackgroundColor" class="form-label">Outer color</label>
								<div class="coloris-control">
									<input id="outerBackgroundColor" data-coloris value="#000000" class="form-control form-control-sm coloris-field">
								</div>
							</div>
						</div>
							</div>
						</details>

@include('awesome_admin.header_navigation.header_navigation_sidemenu')

<details class="header-setting-group">
							<summary class="header-setting-summary">
								<span class="header-setting-summary-title">
									<i class="fad fa-ruler-combined fa-fw" aria-hidden="true"></i>
									<span>Sizing</span>
								</span>
								<i class="fal fa-angle-down header-setting-summary-chevron" aria-hidden="true"></i>
							</summary>

							<div class="header-setting-panel">
						<div class="row g-3 gy-lg-4">
							<div class="col-12 inspector-inline-setting">
								<label class="form-label" for="headerHeight">Height</label>
								<div class="unit-control">
									<div class="number-stepper">
										<button type="button" class="stepper-btn" data-stepper-target="headerHeight" data-stepper-delta="-1" aria-label="Decrease height"><i class="fas fa-minus"></i></button>
										<input id="headerHeight" type="number" value="76" step="1" class="form-control form-control-sm" inputmode="decimal">
										<button type="button" class="stepper-btn" data-stepper-target="headerHeight" data-stepper-delta="1" aria-label="Increase height"><i class="fas fa-plus"></i></button>
									</div>
									<select id="headerHeightUnit" class="form-select form-select-sm">
										<option value="px" selected>px</option>
										<option value="em">em</option>
										<option value="rem">rem</option>
										<option value="pt">pt</option>
										<option value="%">%</option>
									</select>
								</div>
							</div>

							<div class="col-12">
								<div class="box-control" data-box-control="headerRadius">
									<div class="box-control-header">
										<label class="form-label">Header radius</label>
										<div class="responsive-mode-control" data-responsive-control="headerRadius">
											<button type="button" class="responsive-mode-trigger" data-responsive-trigger aria-haspopup="listbox" aria-expanded="false" aria-label="Responsive device: Desktop" title="Responsive: Desktop"><i class="fas fa-desktop"></i></button>
											<div class="responsive-mode-menu" role="listbox" hidden>
												<button type="button" class="responsive-mode-option is-active" data-responsive-mode="desktop" role="option" aria-selected="true"><i class="fas fa-desktop"></i><span>Desktop</span></button>
												<button type="button" class="responsive-mode-option" data-responsive-mode="tablet" role="option" aria-selected="false"><i class="fas fa-tablet-alt"></i><span>Tablet Portrait</span></button>
												<button type="button" class="responsive-mode-option" data-responsive-mode="mobile" role="option" aria-selected="false"><i class="fas fa-mobile-alt"></i><span>Mobile Portrait</span></button>
											</div>
										</div>
										<select id="headerRadiusUnit" class="form-select form-select-sm box-unit-select">
											<option value="px" selected>px</option>
											<option value="%">%</option>
											<option value="em">em</option>
											<option value="rem">rem</option>
											<option value="pt">pt</option>
										</select>
									</div>
									<div class="box-control-row">
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerRadiusTop" data-box-stepper-delta="-1" aria-label="Decrease header radius top"><i class="fas fa-minus"></i></button>
												<input id="headerRadiusTop" type="number" value="18" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerRadiusTop" data-box-stepper-delta="1" aria-label="Increase header radius top"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="headerRadiusTop">Top</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerRadiusRight" data-box-stepper-delta="-1" aria-label="Decrease header radius right"><i class="fas fa-minus"></i></button>
												<input id="headerRadiusRight" type="number" value="18" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerRadiusRight" data-box-stepper-delta="1" aria-label="Increase header radius right"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="headerRadiusRight">Right</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerRadiusBottom" data-box-stepper-delta="-1" aria-label="Decrease header radius bottom"><i class="fas fa-minus"></i></button>
												<input id="headerRadiusBottom" type="number" value="18" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerRadiusBottom" data-box-stepper-delta="1" aria-label="Increase header radius bottom"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="headerRadiusBottom">Bottom</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerRadiusLeft" data-box-stepper-delta="-1" aria-label="Decrease header radius left"><i class="fas fa-minus"></i></button>
												<input id="headerRadiusLeft" type="number" value="18" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerRadiusLeft" data-box-stepper-delta="1" aria-label="Increase header radius left"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="headerRadiusLeft">Left</label>
										</div>
										<button id="headerRadiusLinked" type="button" class="box-link-toggle is-active" aria-label="Link header radius values" aria-pressed="true"><i class="fas fa-link"></i></button>
									</div>
								</div>
							</div>


							<div class="col-12">
								<div class="box-control" data-box-control="headerPadding">
									<div class="box-control-header">
										<label class="form-label">Header padding</label>
										<div class="responsive-mode-control" data-responsive-control="headerPadding">
											<button type="button" class="responsive-mode-trigger" data-responsive-trigger aria-haspopup="listbox" aria-expanded="false" aria-label="Responsive device: Desktop" title="Responsive: Desktop"><i class="fas fa-desktop"></i></button>
										<div class="responsive-mode-menu" role="listbox" hidden>
												<button type="button" class="responsive-mode-option is-active" data-responsive-mode="desktop" role="option" aria-selected="true"><i class="fas fa-desktop"></i><span>Desktop</span></button>
												<button type="button" class="responsive-mode-option" data-responsive-mode="tablet" role="option" aria-selected="false"><i class="fas fa-tablet-alt"></i><span>Tablet Portrait</span></button>
												<button type="button" class="responsive-mode-option" data-responsive-mode="mobile" role="option" aria-selected="false"><i class="fas fa-mobile-alt"></i><span>Mobile Portrait</span></button>
											</div>
										</div>
										<select id="headerPaddingUnit" class="form-select form-select-sm box-unit-select">
											<option value="px" selected>px</option>
											<option value="%">%</option>
											<option value="em">em</option>
											<option value="rem">rem</option>
											<option value="pt">pt</option>
										</select>
									</div>
									<div class="box-control-row">
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerPaddingTop" data-box-stepper-delta="-1" aria-label="Decrease header padding top"><i class="fas fa-minus"></i></button>
												<input id="headerPaddingTop" type="number" value="10" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerPaddingTop" data-box-stepper-delta="1" aria-label="Increase header padding top"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="headerPaddingTop">Top</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerPaddingRight" data-box-stepper-delta="-1" aria-label="Decrease header padding right"><i class="fas fa-minus"></i></button>
												<input id="headerPaddingRight" type="number" value="24" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerPaddingRight" data-box-stepper-delta="1" aria-label="Increase header padding right"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="headerPaddingRight">Right</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerPaddingBottom" data-box-stepper-delta="-1" aria-label="Decrease header padding bottom"><i class="fas fa-minus"></i></button>
												<input id="headerPaddingBottom" type="number" value="10" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerPaddingBottom" data-box-stepper-delta="1" aria-label="Increase header padding bottom"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="headerPaddingBottom">Bottom</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerPaddingLeft" data-box-stepper-delta="-1" aria-label="Decrease header padding left"><i class="fas fa-minus"></i></button>
												<input id="headerPaddingLeft" type="number" value="24" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="headerPaddingLeft" data-box-stepper-delta="1" aria-label="Increase header padding left"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="headerPaddingLeft">Left</label>
										</div>
										<button id="headerPaddingLinked" type="button" class="box-link-toggle" aria-label="Link header padding values" aria-pressed="false"><i class="fas fa-link"></i></button>
									</div>
								</div>
							</div>

							<div class="col-12 inspector-inline-setting">
								<label class="form-label">Link shape</label>
								<div class="segmented two" data-control="linkShape">
									<button type="button" data-value="default" class="is-active">Default</button>
									<button type="button" data-value="leaf">Leaf</button>
								</div>
							</div>

							<div id="leafDirectionControl" class="col-12 inspector-inline-setting" hidden>
								<label class="form-label">Leaf direction</label>
								<div class="segmented two" data-control="leafDirection">
									<button type="button" data-value="forward" class="is-active">Forward</button>
									<button type="button" data-value="reverse">Reverse</button>
								</div>
							</div>

							<div class="col-12">
								<div class="box-control" data-box-control="navRadius">
									<div class="box-control-header">
										<label class="form-label">Link radius</label>
										<div class="responsive-mode-control" data-responsive-control="navRadius">
											<button type="button" class="responsive-mode-trigger" data-responsive-trigger aria-haspopup="listbox" aria-expanded="false" aria-label="Responsive device: Desktop" title="Responsive: Desktop"><i class="fas fa-desktop"></i></button>
											<div class="responsive-mode-menu" role="listbox" hidden>
												<button type="button" class="responsive-mode-option is-active" data-responsive-mode="desktop" role="option" aria-selected="true"><i class="fas fa-desktop"></i><span>Desktop</span></button>
												<button type="button" class="responsive-mode-option" data-responsive-mode="tablet" role="option" aria-selected="false"><i class="fas fa-tablet-alt"></i><span>Tablet Portrait</span></button>
												<button type="button" class="responsive-mode-option" data-responsive-mode="mobile" role="option" aria-selected="false"><i class="fas fa-mobile-alt"></i><span>Mobile Portrait</span></button>
											</div>
										</div>
										<select id="navRadiusUnit" class="form-select form-select-sm box-unit-select">
											<option value="px" selected>px</option>
											<option value="%">%</option>
											<option value="em">em</option>
											<option value="rem">rem</option>
											<option value="pt">pt</option>
										</select>
									</div>
									<div class="box-control-row">
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="navRadiusTop" data-box-stepper-delta="-1" aria-label="Decrease link radius top left"><i class="fas fa-minus"></i></button>
												<input id="navRadiusTop" type="number" value="0" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="navRadiusTop" data-box-stepper-delta="1" aria-label="Increase link radius top left"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="navRadiusTop">Top Left</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="navRadiusRight" data-box-stepper-delta="-1" aria-label="Decrease link radius top right"><i class="fas fa-minus"></i></button>
												<input id="navRadiusRight" type="number" value="0" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="navRadiusRight" data-box-stepper-delta="1" aria-label="Increase link radius top right"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="navRadiusRight">Top Right</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="navRadiusBottom" data-box-stepper-delta="-1" aria-label="Decrease link radius bottom right"><i class="fas fa-minus"></i></button>
												<input id="navRadiusBottom" type="number" value="0" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="navRadiusBottom" data-box-stepper-delta="1" aria-label="Increase link radius bottom right"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="navRadiusBottom">Bottom Right</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="navRadiusLeft" data-box-stepper-delta="-1" aria-label="Decrease link radius bottom left"><i class="fas fa-minus"></i></button>
												<input id="navRadiusLeft" type="number" value="0" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="navRadiusLeft" data-box-stepper-delta="1" aria-label="Increase link radius bottom left"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="navRadiusLeft">Bottom Left</label>
										</div>
										<button id="navRadiusLinked" type="button" class="box-link-toggle is-active" aria-label="Link nav radius values" aria-pressed="true"><i class="fas fa-link"></i></button>
									</div>
								</div>
							</div>

							<div class="col-12">
								<div class="box-control" data-box-control="containerMargin">
									<div class="box-control-header">
										<label class="form-label">Container margin</label>
										<div class="responsive-mode-control" data-responsive-control="containerMargin">
											<button type="button" class="responsive-mode-trigger" data-responsive-trigger aria-haspopup="listbox" aria-expanded="false" aria-label="Responsive device: Desktop" title="Responsive: Desktop"><i class="fas fa-desktop"></i></button>
											<div class="responsive-mode-menu" role="listbox" hidden>
												<button type="button" class="responsive-mode-option is-active" data-responsive-mode="desktop" role="option" aria-selected="true"><i class="fas fa-desktop"></i><span>Desktop</span></button>
												<button type="button" class="responsive-mode-option" data-responsive-mode="tablet" role="option" aria-selected="false"><i class="fas fa-tablet-alt"></i><span>Tablet Portrait</span></button>
												<button type="button" class="responsive-mode-option" data-responsive-mode="mobile" role="option" aria-selected="false"><i class="fas fa-mobile-alt"></i><span>Mobile Portrait</span></button>
											</div>
										</div>
										<select id="containerMarginUnit" class="form-select form-select-sm box-unit-select">
											<option value="px" selected>px</option>
											<option value="%">%</option>
											<option value="em">em</option>
											<option value="rem">rem</option>
											<option value="pt">pt</option>
										</select>
									</div>
									<div class="box-control-row">
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="containerMarginTop" data-box-stepper-delta="-1" aria-label="Decrease container margin top"><i class="fas fa-minus"></i></button>
												<input id="containerMarginTop" type="number" value="0" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="containerMarginTop" data-box-stepper-delta="1" aria-label="Increase container margin top"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="containerMarginTop">Top</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="containerMarginRight" data-box-stepper-delta="-1" aria-label="Decrease container margin right"><i class="fas fa-minus"></i></button>
												<input id="containerMarginRight" type="number" value="0" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="containerMarginRight" data-box-stepper-delta="1" aria-label="Increase container margin right"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="containerMarginRight">Right</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="containerMarginBottom" data-box-stepper-delta="-1" aria-label="Decrease container margin bottom"><i class="fas fa-minus"></i></button>
												<input id="containerMarginBottom" type="number" value="0" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="containerMarginBottom" data-box-stepper-delta="1" aria-label="Increase container margin bottom"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="containerMarginBottom">Bottom</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="containerMarginLeft" data-box-stepper-delta="-1" aria-label="Decrease container margin left"><i class="fas fa-minus"></i></button>
												<input id="containerMarginLeft" type="number" value="0" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="containerMarginLeft" data-box-stepper-delta="1" aria-label="Increase container margin left"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="containerMarginLeft">Left</label>
										</div>
										<button id="containerMarginLinked" type="button" class="box-link-toggle is-active" aria-label="Link container margin values" aria-pressed="true"><i class="fas fa-link"></i></button>
									</div>
								</div>
							</div>
							</div>
							</div>
					</details>
						</div>
							</section>
							<section id="headerNavigationStylePanel" class="inspector-tab-panel" data-inspector-panel="style" role="tabpanel" aria-labelledby="headerNavigationStyleTab" hidden>
								<div class="header-settings-accordion">
<details class="header-setting-group" open>
							<summary class="header-setting-summary">
								<span class="header-setting-summary-title">
									<i class="fad fa-palette fa-fw" aria-hidden="true"></i>
									<span>Colors</span>
								</span>
								<i class="fal fa-angle-down header-setting-summary-chevron" aria-hidden="true"></i>
							</summary>

							<div class="header-setting-panel">
						<div class="row g-2">
							<div class="col-6">
								<label class="form-label" for="headerBg">Header background</label>
								<div class="coloris-control">
									<input id="headerBg" data-coloris value="#ffffff" class="form-control form-control-sm coloris-field">
								</div>
							</div>
							<div class="col-6">
								<label class="form-label" for="scrolledBg">Scrolled background</label>
								<div class="coloris-control">
									<input id="scrolledBg" data-coloris value="#ffffff" class="form-control form-control-sm coloris-field">
								</div>
							</div>
							<div class="col-6">
								<label class="form-label" for="headerText">Header text</label>
								<div class="coloris-control">
									<input id="headerText" data-coloris value="#101828" class="form-control form-control-sm coloris-field">
								</div>
							</div>
							<div class="col-6">
								<label class="form-label" for="linkColor">Link</label>
								<div class="coloris-control">
									<input id="linkColor" data-coloris value="#273142" class="form-control form-control-sm coloris-field">
								</div>
							</div>
							<div class="col-12 color-state-start link-color-state-group">
								<div class="link-color-state-title">Link states</div>
								<div class="link-color-state-header" aria-hidden="true">
									<span>Link</span>
									<span>Border</span>
								</div>
								<div class="link-color-state-list">
									<div class="link-color-state-row" data-link-color-state="active">
										<span class="link-color-state-name">Active</span>
										<div class="link-color-control">
											<div class="link-color-field">
												<label class="visually-hidden" for="linkActive">Active link color</label>
												<div class="coloris-control">
													<input id="linkActive" data-coloris value="#e01d24" class="form-control form-control-sm coloris-field">
												</div>
											</div>
											<div class="link-color-field">
												<label class="visually-hidden" for="linkActiveBorder">Active border color</label>
												<div class="coloris-control">
													<input id="linkActiveBorder" data-coloris value="#e01d24" class="form-control form-control-sm coloris-field">
												</div>
											</div>
											<button id="linkActiveBorderLinked" type="button" class="box-link-toggle is-active" data-linked-color="active" aria-label="Unlink active border color from active link color" aria-pressed="true"><i class="fas fa-link"></i></button>
										</div>
									</div>
									<div class="link-color-state-row" data-link-color-state="hover">
										<span class="link-color-state-name">Hover</span>
										<div class="link-color-control">
											<div class="link-color-field">
												<label class="visually-hidden" for="linkHover">Hover link color</label>
												<div class="coloris-control">
													<input id="linkHover" data-coloris value="#e01d24" class="form-control form-control-sm coloris-field">
												</div>
											</div>
											<div class="link-color-field">
												<label class="visually-hidden" for="linkHoverBorder">Hover border color</label>
												<div class="coloris-control">
													<input id="linkHoverBorder" data-coloris value="#e01d24" class="form-control form-control-sm coloris-field">
												</div>
											</div>
											<button id="linkHoverBorderLinked" type="button" class="box-link-toggle is-active" data-linked-color="hover" aria-label="Unlink hover border color from hover link color" aria-pressed="true"><i class="fas fa-link"></i></button>
										</div>
									</div>
									<div class="link-color-state-row" data-link-color-state="focus">
										<span class="link-color-state-name">Focus</span>
										<div class="link-color-control">
											<div class="link-color-field">
												<label class="visually-hidden" for="linkFocus">Focus link color</label>
												<div class="coloris-control">
													<input id="linkFocus" data-coloris value="#c4121a" class="form-control form-control-sm coloris-field">
												</div>
											</div>
											<div class="link-color-field">
												<label class="visually-hidden" for="linkFocusBorder">Focus border color</label>
												<div class="coloris-control">
													<input id="linkFocusBorder" data-coloris value="#c4121a" class="form-control form-control-sm coloris-field">
												</div>
											</div>
											<button id="linkFocusBorderLinked" type="button" class="box-link-toggle is-active" data-linked-color="focus" aria-label="Unlink focus border color from focus link color" aria-pressed="true"><i class="fas fa-link"></i></button>
										</div>
									</div>
								</div>
							</div>
							<div class="col-12 color-state-start header-blur-settings" role="group" aria-labelledby="headerBlurHeading" aria-describedby="headerBlurHelp">
								<h3 id="headerBlurHeading" class="header-blur-heading">Background blur</h3>
								<div class="header-blur-states">
									@foreach (['Before' => 'Before scrolling', 'After' => 'After scrolling'] as $blurPhase => $blurLabel)
										<div class="header-blur-state" data-header-background-blur="{{ strtolower($blurPhase) }}_scroll">
											<div class="form-check form-switch">
												<label class="form-check-label" for="headerBlur{{ $blurPhase }}">{{ $blurLabel }}</label>
												<input id="headerBlur{{ $blurPhase }}" class="form-check-input" type="checkbox" aria-controls="headerBlur{{ $blurPhase }}Intensity">
											</div>
											<div class="header-blur-intensity">
												<input id="headerBlur{{ $blurPhase }}Intensity" class="form-range" type="range" min="1"
													max="{{ \App\Support\FrontendHeaderNavigationConfigNormalizer::MAX_BACKGROUND_BLUR }}"
													value="{{ \App\Support\FrontendHeaderNavigationConfigNormalizer::DEFAULT_BACKGROUND_BLUR }}"
													aria-label="{{ $blurLabel }} blur intensity in pixels" disabled>
												<output for="headerBlur{{ $blurPhase }}Intensity" aria-hidden="true">{{ \App\Support\FrontendHeaderNavigationConfigNormalizer::DEFAULT_BACKGROUND_BLUR }} px</output>
											</div>
										</div>
									@endforeach
								</div>
								<p id="headerBlurHelp" class="header-setting-help">Solid colors use 75% opacity while blur is on. After-scroll blur is available in Fixed and Sticky.</p>
							</div>
							</div>
							</div>
						</details>

						<details class="header-setting-group" data-inspector-anchor="effects">
							<summary class="header-setting-summary">
								<span class="header-setting-summary-title">
									<i class="fad fa-sparkles fa-fw" aria-hidden="true"></i>
									<span>Link shadow</span>
								</span>
								<i class="fal fa-angle-down header-setting-summary-chevron" aria-hidden="true"></i>
							</summary>

							<div class="header-setting-panel">
								<div class="row g-2">
									<div class="col-12">
								<div class="shadow-control">
									<div class="shadow-control-header">
										<div class="form-check form-switch mb-0">
											<input id="linkShadowEnabled" class="form-check-input" type="checkbox">
											<label class="form-check-label" for="linkShadowEnabled">Link shadow</label>
										</div>
										<select id="linkShadowUnit" class="form-select form-select-sm box-unit-select">
											<option value="px" selected>px</option>
											<option value="em">em</option>
											<option value="rem">rem</option>
											<option value="pt">pt</option>
										</select>
									</div>
									<div class="box-control-row shadow-control-row">
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="linkShadowX" data-box-stepper-delta="-1" aria-label="Decrease link shadow x"><i class="fas fa-minus"></i></button>
												<input id="linkShadowX" type="number" value="0" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="linkShadowX" data-box-stepper-delta="1" aria-label="Increase link shadow x"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="linkShadowX">X</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="linkShadowY" data-box-stepper-delta="-1" aria-label="Decrease link shadow y"><i class="fas fa-minus"></i></button>
												<input id="linkShadowY" type="number" value="8" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="linkShadowY" data-box-stepper-delta="1" aria-label="Increase link shadow y"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="linkShadowY">Y</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="linkShadowBlur" data-box-stepper-delta="-1" aria-label="Decrease link shadow blur"><i class="fas fa-minus"></i></button>
												<input id="linkShadowBlur" type="number" value="18" min="0" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="linkShadowBlur" data-box-stepper-delta="1" aria-label="Increase link shadow blur"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="linkShadowBlur">Blur</label>
										</div>
										<div class="box-side">
											<div class="box-side-stepper">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="linkShadowSpread" data-box-stepper-delta="-1" aria-label="Decrease link shadow spread"><i class="fas fa-minus"></i></button>
												<input id="linkShadowSpread" type="number" value="0" step="1" inputmode="decimal">
												<button type="button" class="box-stepper-btn" data-box-stepper-target="linkShadowSpread" data-box-stepper-delta="1" aria-label="Increase link shadow spread"><i class="fas fa-plus"></i></button>
											</div>
											<label class="box-side-label" for="linkShadowSpread">Spread</label>
										</div>
									</div>
									<div class="shadow-control-meta">
										<div>
											<label class="form-label" for="linkShadowColor">Shadow color</label>
											<div class="coloris-control">
												<input id="linkShadowColor" data-coloris value="#e01d242e" class="form-control form-control-sm coloris-field">
											</div>
										</div>
										<div class="form-check form-switch shadow-inset-check">
											<input id="linkShadowInset" class="form-check-input" type="checkbox">
											<label class="form-check-label" for="linkShadowInset">Inset</label>
										</div>
									</div>
								</div>
							</div>
								</div>
							</div>
						</details>
								</div>
							</section>
							<section id="headerNavigationAdvancedPanel" class="inspector-tab-panel" data-inspector-panel="advanced" role="tabpanel" aria-labelledby="headerNavigationAdvancedTab" hidden>
								<div class="header-settings-accordion">
<details class="header-setting-group">
							<summary class="header-setting-summary">
								<span class="header-setting-summary-title">
									<i class="fad fa-magic fa-fw" aria-hidden="true"></i>
									<span>Behavior</span>
								</span>
								<i class="fal fa-angle-down header-setting-summary-chevron" aria-hidden="true"></i>
							</summary>

							<div class="header-setting-panel">
						<div class="mb-3">
							<label class="form-label">Scroll behavior</label>
							<div class="segmented" data-control="headerBehavior">
								<button type="button" data-value="fixed">Fixed</button>
								<button type="button" data-value="sticky">Sticky</button>
								<button type="button" data-value="stay" class="is-active">Stay</button>
							</div>
						</div>
						<div id="headerPlacementControl" class="mb-3" hidden>
							<span class="form-label d-block">Header placement</span>
							<div class="segmented two" data-control="headerPlacement" aria-describedby="headerPlacementHelp">
								<button type="button" data-value="above" class="is-active">Above content</button>
								<button type="button" data-value="overlay">Overlay content</button>
							</div>
							<p id="headerPlacementHelp" class="header-setting-help">The first section starts below the header.</p>
						</div>
						<div id="stickyOffsetControl" class="header-property-row mb-3" hidden>
							<label class="form-label" for="stickyOffsetTop">Sticky Offset</label>
							<div class="unit-control">
								<div class="number-stepper">
									<button type="button" class="stepper-btn" data-stepper-target="stickyOffsetTop" data-stepper-delta="-1" aria-label="Decrease sticky offset"><i class="fas fa-minus"></i></button>
									<input id="stickyOffsetTop" type="number" class="form-control form-control-sm" value="0" min="0" max="1000" step="1" inputmode="numeric" aria-label="Sticky Offset in pixels">
									<button type="button" class="stepper-btn" data-stepper-target="stickyOffsetTop" data-stepper-delta="1" aria-label="Increase sticky offset"><i class="fas fa-plus"></i></button>
								</div>
								<span class="sticky-offset-unit">px</span>
							</div>
						</div>
						<div class="form-check form-switch mb-2">
							<input id="transparentStart" class="form-check-input" type="checkbox">
							<label class="form-check-label" for="transparentStart">Transparent before scrolling</label>
						</div>
						<div id="transparentColorPanel" class="transparent-color-panel" hidden>
							<div>
								<label class="form-label">Transparent color mode</label>
								<div class="segmented two" data-control="transparentColorMode">
									<button type="button" data-value="auto" class="is-active">Auto</button>
									<button type="button" data-value="custom">Custom</button>
								</div>
							</div>
							<div id="transparentCustomFields" class="transparent-custom-fields" hidden>
								<div class="row g-2">
									<div class="col-6">
										<label class="form-label" for="transparentText">Text/link</label>
										<div class="coloris-control">
											<input id="transparentText" data-coloris value="#ffffff" class="form-control form-control-sm coloris-field">
										</div>
									</div>
									<div class="col-6">
										<label class="form-label" for="transparentHover">Hover</label>
										<div class="coloris-control">
											<input id="transparentHover" data-coloris value="#e01d24" class="form-control form-control-sm coloris-field">
										</div>
									</div>
									<div class="col-6">
										<label class="form-label" for="transparentFocus">Focus</label>
										<div class="coloris-control">
											<input id="transparentFocus" data-coloris value="#c4121a" class="form-control form-control-sm coloris-field">
										</div>
									</div>
									<div class="col-6">
										<label class="form-label" for="transparentActive">Active</label>
										<div class="coloris-control">
											<input id="transparentActive" data-coloris value="#e01d24" class="form-control form-control-sm coloris-field">
										</div>
									</div>
								</div>
							</div>
						</div>
						<div class="form-check form-switch mb-3">
							<input id="animateScroll" class="form-check-input" type="checkbox">
							<label class="form-check-label" for="animateScroll">Animate on scroll</label>
						</div>
						<div class="form-check form-switch mb-2">
							<input id="marginAfterScrollEnabled" class="form-check-input" type="checkbox" aria-controls="marginAfterScrollControl" aria-describedby="marginAfterScrollHelp">
							<label class="form-check-label" for="marginAfterScrollEnabled">Margin After Scroll</label>
						</div>
						<p id="marginAfterScrollHelp" class="header-setting-help">When off, all four margins are 0 after scrolling.</p>
						<div id="marginAfterScrollControl" class="box-control" data-box-control="containerMarginAfterScroll" hidden>
							<div class="box-control-header">
								<span class="form-label">Custom margin</span>
								<div class="responsive-mode-control" data-responsive-control="containerMarginAfterScroll">
									<button type="button" class="responsive-mode-trigger" data-responsive-trigger aria-haspopup="listbox" aria-expanded="false" aria-label="Responsive device: Desktop"><i class="fas fa-desktop"></i></button>
									<div class="responsive-mode-menu" role="listbox" hidden>
										@foreach (['desktop' => 'Desktop', 'tablet' => 'Tablet Portrait', 'mobile' => 'Mobile Portrait'] as $device => $label)
											<button type="button" class="responsive-mode-option" data-responsive-mode="{{ $device }}" role="option" aria-selected="false"><i class="fas fa-{{ $device == 'desktop' ? 'desktop' : ($device == 'tablet' ? 'tablet-alt' : 'mobile-alt') }}"></i><span>{{ $label }}</span></button>
										@endforeach
									</div>
								</div>
								<select id="containerMarginAfterScrollUnit" class="form-select form-select-sm box-unit-select" aria-label="Margin after scroll unit">
									@foreach (['px', '%', 'em', 'rem', 'pt'] as $unit)
										<option value="{{ $unit }}">{{ $unit }}</option>
									@endforeach
								</select>
							</div>
							<div class="box-control-row">
								@foreach (['Top', 'Right', 'Bottom', 'Left'] as $side)
									@php($fieldId = 'containerMarginAfterScroll'.$side)
									<div class="box-side">
										<div class="box-side-stepper">
											<button type="button" class="box-stepper-btn" data-box-stepper-target="{{ $fieldId }}" data-box-stepper-delta="-1" aria-label="Decrease after-scroll margin {{ strtolower($side) }}"><i class="fas fa-minus"></i></button>
											<input id="{{ $fieldId }}" type="number" value="0" step="1" inputmode="decimal">
											<button type="button" class="box-stepper-btn" data-box-stepper-target="{{ $fieldId }}" data-box-stepper-delta="1" aria-label="Increase after-scroll margin {{ strtolower($side) }}"><i class="fas fa-plus"></i></button>
										</div>
										<label class="box-side-label" for="{{ $fieldId }}">{{ $side }}</label>
									</div>
								@endforeach
								<button id="containerMarginAfterScrollLinked" type="button" class="box-link-toggle is-active" aria-label="Link after-scroll margin values" aria-pressed="true"><i class="fas fa-link"></i></button>
							</div>
						</div>
							</div>
						</details>

<details class="header-setting-group">
							<summary class="header-setting-summary">
								<span class="header-setting-summary-title">
									<i class="fad fa-code fa-fw" aria-hidden="true"></i>
									<span>Configuration</span>
								</span>
								<i class="fal fa-angle-down header-setting-summary-chevron" aria-hidden="true"></i>
							</summary>

							<div class="header-setting-panel">
								<pre id="jsonOutput" class="json-output mb-0"></pre>
							</div>
						</details>
								</div>
							</section>
						</div>
			</div>
			</div>
			</div>

			<div class="mock-preview-pane">
				<div class="ph-content rounded preview-card">
					<div class="preview-toolbar">
						<div class="preview-toolbar-copy">
							<div class="preview-toolbar-title"><span class="preview-live-dot" aria-hidden="true"></span><strong>Preview</strong></div>
							<div class="preview-toolbar-hint">View unsaved changes on the sample page.</div>
							<div id="previewScaleStatus" class="preview-scale-status" aria-live="polite">Desktop 1440×900px · Fit 100%</div>
						</div>
						<div class="preview-toolbar-actions">
							<label class="design-inspect-tool" title="Select a header element in the preview. Press Esc to stop.">
								<input type="checkbox" class="visually-hidden" id="designInspect" aria-label="Inspect header elements">
								<i class="far fa-mouse-pointer" aria-hidden="true"></i><span>Inspect</span>
							</label>
							<div class="preview-device-switcher" role="group" aria-label="Preview device">
								<button type="button" class="preview-device-button is-active" data-preview-device="desktop" aria-pressed="true"><i class="fas fa-desktop" aria-hidden="true"></i><span>Desktop</span></button>
								<button type="button" class="preview-device-button" data-preview-device="tablet" aria-pressed="false"><i class="fas fa-tablet-alt" aria-hidden="true"></i><span>Tablet</span></button>
								<button type="button" class="preview-device-button" data-preview-device="mobile" aria-pressed="false"><i class="fas fa-mobile-alt" aria-hidden="true"></i><span>Mobile</span></button>
							</div>
							<button id="resetPreview" type="button" class="btn btn-sm btn-outline-secondary"><i class="fas fa-undo-alt me-1"></i> Reset</button>
						</div>
					</div>
					<p id="headerPreviewError" class="preview-feedback" role="status" hidden></p>
					<div id="previewFrame" class="preview-frame">
						<div id="previewViewport" class="preview-viewport">
							<iframe id="headerPreviewPage" class="header-preview-page" data-src="{{ route('cms.admin.awesome_admin.header_navigation.preview_page', [], false) }}" title="Header navigation preview"></iframe>
						</div>
					</div>
				</div>
			</div>
		</div>
	</main>
	<dialog id="headerSettingSearch" aria-labelledby="headerSearchTitle">
		<form method="dialog">
			<h2 id="headerSearchTitle">Find a setting</h2>
			<button class="btn-close" aria-label="Close"></button>
		</form>
		<input type="search" class="form-control" id="headerSearchText" placeholder="Try logo, font size, button or gap…" aria-label="Search header settings" autocomplete="off" autofocus>
		<div class="design-results" aria-label="Matching settings"></div>
	</dialog>
	<dialog id="headerEditorExitDialog" class="ph-modal-native ph-modal-dialog" aria-labelledby="headerEditorExitTitle" aria-describedby="headerEditorExitDescription">
        <div class="modal-content">
            <div class="modal-header"><h5 id="headerEditorExitTitle" class="modal-title">Leave without saving?</h5></div>
            <div class="modal-body"><p id="headerEditorExitDescription" class="mb-0">Your unsaved header navigation changes will be lost.</p></div>
            <div class="modal-footer header-editor-dialog-actions">
                <button type="button" class="btn btn-secondary font-size-inherit" id="headerEditorKeepEditing" autofocus>Keep editing</button>
                <button type="button" class="btn ph-btn-theme font-size-inherit" id="headerEditorDiscard">Leave without saving</button>
            </div>
        </div>
    </dialog>
</div>
@endsection

@push('js')
	<script>
		window.headerNavigationEditorOptions = {
			config: {{ Illuminate\Support\Js::from($config) }},
			sideButtons: {{ Illuminate\Support\Js::from(collect(\App\Support\FrontendMenuBuilder::sidemenus())->pluck('sidemenu_name', 'id')) }},
			designSchema: {{ Illuminate\Support\Js::from(\App\Support\HeaderNavigationDesign::schema()) }},
			version: {{ Illuminate\Support\Js::from($headerVersion ?? null) }},
			iconBrowser: {{ Illuminate\Support\Js::from(asset('assets/plugins/ckfinder/ckfinder.js')) }},
			isActive: {{ $is_active ? 'true' : 'false' }},
			previewUrl: {{ Illuminate\Support\Js::from(route('cms.admin.awesome_admin.header_navigation.preview_header', [], false)) }},
			previewDataUrl: {{ Illuminate\Support\Js::from(route('cms.admin.awesome_admin.header_navigation.preview_data', [], false)) }},
			updateUrl: {{ Illuminate\Support\Js::from(route('cms.admin.awesome_admin.header_navigation.update')) }},
			csrfToken: {{ Illuminate\Support\Js::from(csrf_token()) }}
		};
	</script>
	<script src="{{ asset('assets/vendor/coloris/coloris.min.js?v=').time() }}"></script>
	<script src="{{ asset('assets/js/awesome-admin-header-navigation.js?v=').time() }}"></script>
	<script src="{{ asset('assets/js/awesome-admin-header-navigation-menu.js?v=').time() }}"></script>
	<script src="{{ asset('assets/js/awesome-admin-header-navigation-fullscreen.js?v=').time() }}"></script>
	<script src="{{ asset('assets/js/awesome-admin-header-patterns.js?v=').time() }}"></script>
	<script src="{{ asset('assets/js/awesome-admin-header-design.js?v=').time() }}"></script>
	<script src="{{ asset('assets/js/awesome-admin-header-search.js?v=').time() }}"></script>
@endpush
