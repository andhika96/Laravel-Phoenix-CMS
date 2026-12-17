<?php

namespace Tests\Feature;

use App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_Header_Navigation_Controller;
use App\Http\Requests\Awesome_Admin\HeaderNavigationRequest;
use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Header_Navigation_Setting;
use App\Support\FrontendHeaderNavigationConfigNormalizer;
use App\Support\FrontendMenuBuilder;

use Illuminate\Foundation\Testing\DatabaseTransactions;

use Tests\CmsDatabaseTestCase;

class HeaderNavigationSettingsTest extends CmsDatabaseTestCase
{
	use DatabaseTransactions;

	public function test_admin_controller_renders_and_persists_header_navigation_settings(): void
	{
		$controller = $this->headerNavigationController();
		$view = $controller->index();
		$renderedView = $view->render();

		$this->assertSame('awesome_admin.header_navigation.awesome_admin_header_navigation', $view->name());
		$this->assertStringContainsString('saveHeaderNavigation', $renderedView);
		$this->assertStringContainsString('previewUrl:', $renderedView);
		$this->assertStringNotContainsString('id="menuSource"', $renderedView);
		$this->assertStringNotContainsString('id="loadMenu"', $renderedView);
		$this->assertStringNotContainsString('class="mock-shell"', $renderedView);

		$config = FrontendHeaderNavigationConfigNormalizer::defaultConfig();
		$config['sizing']['height'] = '88px';
		$request = HeaderNavigationRequest::create('/awesome_admin/header-navigation', 'POST',
		[
			'is_active' => true,
			'config_json' => $config
		]);
		$request->setContainer($this->app);
		$request->setRedirector($this->app->make('redirect'));
		$request->validateResolved();

		$response = $controller->update($request);
		$responseData = $response->getData(true);
		$setting = Header_Navigation_Setting::where('menu_page', 'awesome_admin')->first();

		$this->assertSame(200, $response->getStatusCode());
		$this->assertTrue($responseData['success']);
		$this->assertTrue($setting->is_active);
		$this->assertSame('88px', $setting->config_json['sizing']['height']);
	}

	public function test_preview_data_uses_the_frontend_menu_builder_dropdown_contract(): void
	{
		$controller = $this->headerNavigationController();
		$responseData = $controller->previewData()->getData(true);
		$previewItems = $responseData['data'];
		$frontendItems = FrontendMenuBuilder::items();

		$this->assertTrue($responseData['success']);
		$this->assertCount(count($frontendItems), $previewItems);

		foreach ($frontendItems as $index => $frontendItem)
		{
			$dropdownType = $frontendItem['dropdown_config']['dropdown_type'];
			$hasDropdown = in_array($dropdownType, ['bootstrap', 'mega'], true) && count($frontendItem['submenus']) > 0;

			$this->assertSame($frontendItem['parent_name'], $previewItems[$index]['parent_name']);
			$this->assertSame($dropdownType, $previewItems[$index]['dropdown_type']);
			$this->assertSame(count($frontendItem['submenus']), $previewItems[$index]['submenu_count']);
			$this->assertSame($hasDropdown, $previewItems[$index]['has_dropdown']);
			$this->assertSame((bool) $frontendItem['dropdown_config']['config_json']['dropdown']['show_arrow'], $previewItems[$index]['show_arrow']);
		}
	}

	public function test_editor_embeds_the_journal_preview_and_uses_authenticated_preview_routes(): void
	{
		$view = file_get_contents(resource_path('views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'));
		$routes = $this->app['router']->getRoutes();
		$page = $routes->getByName('cms.admin.awesome_admin.header_navigation.preview_page');
		$draft = $routes->getByName('cms.admin.awesome_admin.header_navigation.preview_header');

		$this->assertMatchesRegularExpression('/<iframe[^>]+id="headerPreviewPage"[^>]+header_navigation\.preview_page/s', $view);
		$this->assertNotNull($page);
		$this->assertNotNull($draft);
		$this->assertSame(['GET', 'HEAD'], $page->methods());
		$this->assertSame(['POST'], $draft->methods());
		foreach ([$page, $draft] as $route)
		{
			$this->assertContains('auth', $route->middleware());
			$this->assertContains('checkSuspended', $route->middleware());
		}

		$sample = file_get_contents(resource_path('views/awesome_admin/header_navigation/header_navigation_preview.blade.php'));
		$this->assertStringContainsString("custom_theme('frontend')", $sample);
		$this->assertStringContainsString('Room for bigger ideas.', $sample);
		$this->assertStringContainsString('Latest notes', $sample);
		$this->assertStringNotContainsString('x-phoenix-slider', $sample);
	}

	public function test_shared_menu_builder_preserves_email_and_phone_links(): void
	{
		$this->assertSame('mailto:hello@example.test', FrontendMenuBuilder::menuUrl('mailto:hello@example.test'));
		$this->assertSame('tel:+62123456', FrontendMenuBuilder::menuUrl('tel:+62123456'));
	}

	public function test_header_navigation_updates_use_atomic_persistence_and_generic_failure_messages(): void
	{
		$controller = file_get_contents(app_path('Http/Controllers/Web/Awesome_Admin/Awesome_Admin_Header_Navigation_Controller.php'));
		$request = file_get_contents(app_path('Http/Requests/Awesome_Admin/HeaderNavigationRequest.php'));

		$this->assertStringContainsString("DB::table('header_navigation_settings')->upsert", $controller);
		$this->assertStringContainsString('JSON_THROW_ON_ERROR', $controller);
		$this->assertStringContainsString('report($th);', $controller);
		$this->assertStringContainsString("t('Failed to update header navigation settings')", $controller);
		$this->assertStringNotContainsString('updateOrCreate(', $controller);
		$this->assertStringNotContainsString('$th->getMessage()', $controller);
		$this->assertStringNotContainsString('config_json.source', $request);
	}

	public function test_editor_uses_awesome_admin_outer_spacing_without_mock_shell_styles(): void
	{
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));

		$this->assertStringNotContainsString('.mock-shell', $styles);
		$this->assertStringNotContainsString('--mock-body-bg', $styles);
		$this->assertStringNotContainsString('background: var(--mock-body-bg)', $styles);
	}

	public function test_setting_categories_match_the_manage_dropdown_accordion_contract(): void
	{
		$view = file_get_contents(resource_path('views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'));
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));

		$this->assertSame(7, substr_count($view, '<details class="header-setting-group'));
		$this->assertSame(2, substr_count($view, '<details class="header-setting-group" open>'));
		$this->assertSame(7, substr_count($view, '<summary class="header-setting-summary">'));
		$this->assertMatchesRegularExpression('/\.header-settings-accordion\s*\{[^}]*gap:\s*16px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-setting-summary\s*\{[^}]*padding:\s*0 0 12px;[^}]*border-bottom:\s*1px solid/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-setting-panel\s*\{[^}]*padding:\s*18px 0 22px;/s', $styles);
	}

	public function test_setting_forms_use_consistent_comfortable_spacing(): void
	{
		$view = file_get_contents(resource_path('views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'));
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));

		$this->assertStringContainsString('class="col-12 color-state-start link-color-state-group"', $view);
		$this->assertMatchesRegularExpression('/\.header-setting-panel\s*>\s*\.row:not\(\.gy-lg-4\)\s*\{[^}]*--bs-gutter-x:\s*12px;[^}]*--bs-gutter-y:\s*16px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-setting-panel\s+\.form-label\s*\{[^}]*margin-bottom:\s*8px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-setting-panel\s*>\s*\.mb-3\s*\{[^}]*margin-bottom:\s*20px\s*!important;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-setting-panel\s*>\s*\.form-check\s*\{[^}]*margin-bottom:\s*16px\s*!important;/s', $styles);
		$this->assertMatchesRegularExpression('/\.color-state-start\s*\{[^}]*margin-top:\s*8px;[^}]*padding-top:\s*24px;[^}]*border-top:\s*1px solid/s', $styles);
		$this->assertMatchesRegularExpression('/\.link-color-field\s*\{[^}]*padding:\s*10px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.link-color-label\s*\{[^}]*margin-bottom:\s*8px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.transparent-color-panel\s*\{[^}]*gap:\s*14px;[^}]*padding:\s*12px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.box-control\s*\{[^}]*gap:\s*12px;/s', $styles);
	}

	public function test_homepage_uses_the_shared_frontend_header_styles_and_runtime(): void
	{
		$layout = file_get_contents(resource_path('views/themes/calm_green/frontend/frontend_layout.blade.php'));
		$header = file_get_contents(resource_path('views/themes/partials/frontend_menu_dropdown.blade.php'));

		$this->assertStringContainsString("themes.partials.frontend_menu_dropdown", $layout);
		$this->assertStringContainsString('frontend-menu-dropdown.css', $layout);
		$this->assertStringContainsString('data-frontend-header-styles', $header);
		$this->assertStringContainsString('assets/js/frontend-header-navigation.js', $header);
	}

	public function test_editor_shell_exposes_devices_and_controls_for_the_homepage_preview(): void
	{
		$view = file_get_contents(resource_path('views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'));
		$script = file_get_contents(public_path('assets/js/awesome-admin-header-navigation-fullscreen.js'));

		$this->assertStringContainsString('inspector-layout', $view);
		$this->assertStringContainsString('id="headerPreviewPage"', $view);
		$this->assertSame(1, substr_count($view, 'id="deviceMode"'));
		$this->assertStringContainsString('data-preview-device="desktop"', $view);
		$this->assertStringContainsString('id="headerPreviewCondition"', $script);
		$this->assertStringContainsString('id="headerPreviewSimulation"', $script);
	}

	public function test_editorial_option_two_workspace_keeps_preview_and_inspector_as_sibling_columns(): void
	{
		$view = file_get_contents(resource_path('views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'));
		$document = new \DOMDocument();
		$previousLibxmlErrors = libxml_use_internal_errors(true);
		$document->loadHTML($view);
		libxml_clear_errors();
		libxml_use_internal_errors($previousLibxmlErrors);
		$xpath = new \DOMXPath($document);
		$workspaceStart = strpos($view, '<div class="mock-workspace-grid">');
		$controlStart = strpos($view, '<div class="mock-control-pane">', $workspaceStart);
		$previewStart = strpos($view, '<div class="mock-preview-pane">', $controlStart);

		$this->assertNotFalse($workspaceStart);
		$this->assertNotFalse($controlStart);
		$this->assertNotFalse($previewStart);
		$this->assertGreaterThan($workspaceStart, $controlStart);
		$this->assertGreaterThan($controlStart, $previewStart);

		$controlToPreview = substr($view, $controlStart, $previewStart - $controlStart);
		$this->assertSame(
			substr_count($controlToPreview, '<div'),
			substr_count($controlToPreview, '</div>'),
			'The control pane must be fully closed before the preview pane begins.'
		);

		$this->assertSame(1, $xpath->query('//div[contains(concat(" ", normalize-space(@class), " "), " mock-workspace-grid ")]/div[contains(concat(" ", normalize-space(@class), " "), " mock-control-pane ")]')->length);
		$this->assertSame(1, $xpath->query('//div[contains(concat(" ", normalize-space(@class), " "), " mock-workspace-grid ")]/div[contains(concat(" ", normalize-space(@class), " "), " mock-preview-pane ")]')->length);
		$this->assertSame(3, $xpath->query('//div[contains(concat(" ", normalize-space(@class), " "), " inspector-content ")]/section[contains(concat(" ", normalize-space(@class), " "), " inspector-tab-panel ")]')->length);
	}

	public function test_editorial_option_two_keeps_responsive_box_controls_structurally_separate(): void
	{
		$view = file_get_contents(resource_path('views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'));
		$document = new \DOMDocument();
		$previousLibxmlErrors = libxml_use_internal_errors(true);
		$document->loadHTML($view);
		libxml_clear_errors();
		libxml_use_internal_errors($previousLibxmlErrors);
		$xpath = new \DOMXPath($document);
		$this->assertStringNotContainsString('truncated', $view);

		foreach ([
			'headerRadius' => 'headerRadiusUnit',
			'headerPadding' => 'headerPaddingUnit',
			'navRadius' => 'navRadiusUnit',
			'containerMargin' => 'containerMarginUnit',
		] as $boxName => $unitId)
		{
			$boxControl = $xpath->query('//*[@data-box-control="'.$boxName.'"]')->item(0);

			$this->assertNotNull($boxControl);
			$this->assertSame(1, $xpath->query('./div[contains(@class, "box-control-header")]/div[contains(@class, "responsive-mode-control")]', $boxControl)->length);
			$this->assertSame(1, $xpath->query('./div[contains(@class, "box-control-header")]/div[contains(@class, "responsive-mode-control")]/div[contains(@class, "responsive-mode-menu")]', $boxControl)->length);
			$this->assertSame(1, $xpath->query('./div[contains(@class, "box-control-header")]/select[@id="'.$unitId.'"]', $boxControl)->length);
			$this->assertSame(1, $xpath->query('./div[contains(@class, "box-control-row")]', $boxControl)->length);
			$this->assertSame(0, $xpath->query('./div[contains(@class, "box-control-header")]/div[contains(@class, "box-control-row")]', $boxControl)->length);
		}
	}

	public function test_approved_hybrid_inspector_uses_inline_simple_settings_and_compound_value_groups(): void
	{
		$view = file_get_contents(resource_path('views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'));
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));
		$document = new \DOMDocument();
		$previousLibxmlErrors = libxml_use_internal_errors(true);
		$document->loadHTML($view);
		libxml_clear_errors();
		libxml_use_internal_errors($previousLibxmlErrors);
		$xpath = new \DOMXPath($document);

		$this->assertSame(1, $xpath->query('//*[@id="headerHeight"]/ancestor::div[contains(concat(" ", normalize-space(@class), " "), " inspector-inline-setting ")]')->length);
		$this->assertSame(1, $xpath->query('//*[@data-control="linkShape"]/ancestor::div[contains(concat(" ", normalize-space(@class), " "), " inspector-inline-setting ")]')->length);
		$this->assertSame(1, $xpath->query('//*[@data-control="leafDirection"]/ancestor::div[contains(concat(" ", normalize-space(@class), " "), " inspector-inline-setting ")]')->length);

		foreach (['linkActive', 'linkHover', 'linkFocus'] as $fieldId)
		{
			$control = $xpath->query('//*[@id="'.$fieldId.'"]/ancestor::div[contains(concat(" ", normalize-space(@class), " "), " link-color-control ")]')->item(0);

			$this->assertNotNull($control);
			$this->assertSame(2, $xpath->query('./div[contains(concat(" ", normalize-space(@class), " "), " link-color-field ")]', $control)->length);
			$this->assertSame(0, $xpath->query('.//label[contains(concat(" ", normalize-space(@class), " "), " link-color-label ")]', $control)->length);
			$this->assertSame(2, $xpath->query('.//label[contains(concat(" ", normalize-space(@class), " "), " visually-hidden ")]', $control)->length);
			$this->assertSame(1, $xpath->query('./ancestor::div[contains(concat(" ", normalize-space(@class), " "), " link-color-state-row ")]', $control)->length);
		}

		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.inspector-inline-setting\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*128px minmax\(0, 1fr\);/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.box-control-row\s*\{[^}]*column-gap:\s*0;/s', $styles);
		$this->assertMatchesRegularExpression('/\.box-side input\[type="number"\]\s*\{[^}]*appearance:\s*auto;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.link-color-control\s*\{[^}]*height:\s*32px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.link-color-field\s*\{[^}]*padding:\s*0;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.link-color-control \.box-link-toggle\s*\{[^}]*height:\s*32px;[^}]*min-height:\s*32px;/s', $styles);
	}

	public function test_link_color_states_use_one_compact_inline_group_without_repeated_headings(): void
	{
		$view = file_get_contents(resource_path('views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'));
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));
		$document = new \DOMDocument();
		$previousLibxmlErrors = libxml_use_internal_errors(true);
		$document->loadHTML($view);
		libxml_clear_errors();
		libxml_use_internal_errors($previousLibxmlErrors);
		$xpath = new \DOMXPath($document);
		$group = $xpath->query('//*[contains(concat(" ", normalize-space(@class), " "), " link-color-state-group ")]')->item(0);

		$this->assertNotNull($group);
		$this->assertSame(1, $xpath->query('./div[contains(concat(" ", normalize-space(@class), " "), " link-color-state-header ")]', $group)->length);
		$this->assertSame(3, $xpath->query('./div[contains(concat(" ", normalize-space(@class), " "), " link-color-state-list ")]/div[contains(concat(" ", normalize-space(@class), " "), " link-color-state-row ")]', $group)->length);
		$this->assertStringNotContainsString('Active link & border', $view);
		$this->assertStringNotContainsString('Hover link & border', $view);
		$this->assertStringNotContainsString('Focus link & border', $view);

		foreach ([
			'active' => ['Active', 'linkActive', 'linkActiveBorder'],
			'hover' => ['Hover', 'linkHover', 'linkHoverBorder'],
			'focus' => ['Focus', 'linkFocus', 'linkFocusBorder'],
		] as $state => [$label, $linkId, $borderId])
		{
			$row = $xpath->query('.//*[@data-link-color-state="'.$state.'"]', $group)->item(0);

			$this->assertNotNull($row);
			$this->assertSame($label, trim($xpath->query('./span[contains(concat(" ", normalize-space(@class), " "), " link-color-state-name ")]', $row)->item(0)->textContent));
			$this->assertSame(1, $xpath->query('.//input[@id="'.$linkId.'"]', $row)->length);
			$this->assertSame(1, $xpath->query('.//input[@id="'.$borderId.'"]', $row)->length);
			$this->assertSame(2, $xpath->query('.//label[contains(concat(" ", normalize-space(@class), " "), " visually-hidden ")]', $row)->length);
		}

		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.link-color-state-row\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*64px minmax\(0, 1fr\);/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.link-color-state-list\s*\{[^}]*gap:\s*12px;/s', $styles);
	}

	public function test_effects_shadow_control_uses_an_inline_header_and_full_width_compound_values(): void
	{
		$view = file_get_contents(resource_path('views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'));
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));
		$document = new \DOMDocument();
		$previousLibxmlErrors = libxml_use_internal_errors(true);
		$document->loadHTML($view);
		libxml_clear_errors();
		libxml_use_internal_errors($previousLibxmlErrors);
		$xpath = new \DOMXPath($document);
		$shadowControl = $xpath->query('//*[@id="linkShadowEnabled"]/ancestor::div[contains(concat(" ", normalize-space(@class), " "), " shadow-control ")]')->item(0);

		$this->assertNotNull($shadowControl);
		$this->assertSame(1, $xpath->query('./div[contains(concat(" ", normalize-space(@class), " "), " shadow-control-header ")]/select[@id="linkShadowUnit"]', $shadowControl)->length);
		$this->assertSame(4, $xpath->query('./div[contains(concat(" ", normalize-space(@class), " "), " shadow-control-row ")]/div[contains(concat(" ", normalize-space(@class), " "), " box-side ")]', $shadowControl)->length);
		$this->assertSame(0, $xpath->query('./div[contains(concat(" ", normalize-space(@class), " "), " shadow-control-row ")]/*[contains(concat(" ", normalize-space(@class), " "), " box-link-toggle ")]', $shadowControl)->length);

		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.shadow-control\s*\{[^}]*padding:\s*0;[^}]*border:\s*0;[^}]*box-shadow:\s*none;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.shadow-control-header\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*minmax\(0, 1fr\) 72px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.shadow-control-header \.box-unit-select\s*\{[^}]*width:\s*72px;[^}]*min-width:\s*72px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.shadow-control-header \.form-check-label\s*\{[^}]*white-space:\s*nowrap;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.shadow-control-row\s*\{[^}]*grid-template-columns:\s*repeat\(4, minmax\(0, 1fr\)\);[^}]*column-gap:\s*0;/s', $styles);
	}

	public function test_all_inspector_options_use_a_consistent_vertical_rhythm_without_stacked_row_gaps(): void
	{
		$view = file_get_contents(resource_path('views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'));
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));

		$this->assertStringContainsString('class="row g-3 gy-lg-4"', $view);
		$this->assertMatchesRegularExpression(
			'/\.header-navigation-editor\.editorial-option-two \.inspector-tab-panel \.header-setting-panel > \.row:not\(\.gy-lg-4\),\s*\.header-navigation-editor\.editorial-option-two \.inspector-tab-panel \.transparent-custom-fields \.row\s*\{[^}]*--bs-gutter-x:\s*12px;[^}]*--bs-gutter-y:\s*26px;/s',
			$styles
		);
		$this->assertMatchesRegularExpression(
			'/\.header-navigation-editor\.editorial-option-two \.inspector-tab-panel \.header-setting-panel > \.mb-3\s*\{[^}]*margin-bottom:\s*26px\s*!important;/s',
			$styles
		);
		$this->assertMatchesRegularExpression(
			'/\.header-navigation-editor\.editorial-option-two \.inspector-tab-panel \.header-setting-panel > \.form-check\s*\{[^}]*margin-bottom:\s*26px\s*!important;/s',
			$styles
		);
		$this->assertMatchesRegularExpression(
			'/\.header-navigation-editor\.editorial-option-two \.inspector-content \.header-setting-panel > \.row\s*\{[^}]*row-gap:\s*0;/s',
			$styles
		);
		$this->assertMatchesRegularExpression(
			'/\.header-navigation-editor\.editorial-option-two #headerNavigationLayoutPanel \.header-setting-panel > \.row\.gy-lg-4\s*\{[^}]*--bs-gutter-x:\s*12px;[^}]*--bs-gutter-y:\s*26px;[^}]*row-gap:\s*0;/s',
			$styles
		);
	}

	public function test_editor_has_a_semantic_menu_tab_and_keeps_existing_settings(): void
	{
		$view = file_get_contents(resource_path('views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'));
		$menu = file_get_contents(resource_path('views/awesome_admin/header_navigation/header_navigation_menu.blade.php'));
		$panelsMarkup = str_replace("@include('awesome_admin.header_navigation.header_navigation_menu')", $menu, $view);
		$document = new \DOMDocument();
		$previousLibxmlErrors = libxml_use_internal_errors(true);
		$document->loadHTML($panelsMarkup);
		libxml_clear_errors();
		libxml_use_internal_errors($previousLibxmlErrors);
		$xpath = new \DOMXPath($document);

		$this->assertSame(4, substr_count($view, 'data-inspector-tab='));
		$this->assertMatchesRegularExpression('/<[^>]+role="tablist"[^>]*>/', $view);
		$this->assertSame(7, substr_count($view, 'class="header-setting-group'));
		$this->assertSame(4, $xpath->query('//*[@role="tabpanel"]')->length);

		foreach (['layout', 'style', 'advanced', 'menu'] as $tab)
		{
			$this->assertMatchesRegularExpression('/<[^>]+(?=[^>]*data-inspector-tab="'.$tab.'")(?=[^>]*role="tab")(?=[^>]*aria-selected="(?:true|false)")[^>]*>/', $view);
			$this->assertMatchesRegularExpression('/<[^>]+(?=[^>]*class="[^"]*inspector-tab-panel)(?=[^>]*data-inspector-panel="'.$tab.'")(?=[^>]*role="tabpanel")[^>]*>/', $panelsMarkup);
		}

		foreach ([
			'layout' => ['Preview', 'Layout', 'Sizing'],
			'style' => ['Colors', 'Link shadow'],
			'advanced' => ['Behavior', 'Configuration'],
			'menu' => ['Dropdown settings', 'Parent menu', 'Dropdown type', 'Dropdown model', 'Size & position', 'Arrow & indicator', 'Dropdown icon', 'Spacing', 'Mega menu layout'],
		] as $panelName => $labels)
		{
			$panels = $xpath->query('//*[@data-inspector-panel="'.$panelName.'"]');
			$this->assertSame(1, $panels->length);
			$panelText = $panels->item(0)->textContent;

			foreach ($labels as $label)
			{
				$this->assertStringContainsString($label, $panelText);
			}
		}

		foreach (['layout' => 'Layout', 'style' => 'Appearance', 'advanced' => 'Behavior', 'menu' => 'Menu'] as $tab => $label)
		{
			$this->assertSame($label, trim($xpath->query('//*[@data-inspector-tab="'.$tab.'"]')->item(0)->textContent));
		}
		$this->assertStringNotContainsString("{{ t('", $view);

		foreach (['deviceMode', 'headerBg', 'linkActive', 'headerHeight', 'innerBg', 'jsonOutput'] as $id)
		{
			$this->assertStringContainsString('id="'.$id.'"', $view);
		}
	}

	public function test_editorial_option_two_script_uses_tab_selection_and_effects_deep_focus_contract(): void
	{
		$script = file_get_contents(public_path('assets/js/awesome-admin-header-navigation.js'));

		$this->assertStringContainsString('function selectInspectorTab(', $script);
		$this->assertStringContainsString("editor.querySelectorAll('[data-inspector-tab]')", $script);
		$this->assertMatchesRegularExpression('/function selectInspectorTab\([^)]*\)\s*\{.*?aria-selected/s', $script);
		$this->assertMatchesRegularExpression('/function focusInspectorSection\([^)]*\)\s*\{.*?selectInspectorTab\(\'style\'\).*?\.shadow-control.*?(?:scrollIntoView|focus)/s', $script);
		$this->assertDoesNotMatchRegularExpression('/\bquerySelector(?:All)?\s*\(\s*[\'\"]\s*\[data-inspector-index\]\s*[\'\"]\s*\)/', $script);
	}

	public function test_inspector_starts_with_tabs_and_keeps_native_select_and_number_controls_visible(): void
	{
		$view = file_get_contents(resource_path('views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'));
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));
		$document = new \DOMDocument();
		$previousLibxmlErrors = libxml_use_internal_errors(true);
		$document->loadHTML($view);
		libxml_clear_errors();
		libxml_use_internal_errors($previousLibxmlErrors);
		$xpath = new \DOMXPath($document);

		$this->assertSame(0, $xpath->query('//header[contains(concat(" ", normalize-space(@class), " "), " inspector-header ")]')->length);
		$this->assertSame(1, $xpath->query('//*[contains(concat(" ", normalize-space(@class), " "), " inspector-layout ")]/*[1][contains(concat(" ", normalize-space(@class), " "), " inspector-tabs ")]')->length);
		$this->assertSame(0, $xpath->query('//*[@data-inspector-select-tab]')->length);
		$this->assertMatchesRegularExpression('/\.editorial-option-two \.inspector-content \.form-control,[^{]*\{[^}]*background-color:\s*#ffffff;/s', $styles);
		$this->assertMatchesRegularExpression('/\.box-side input\[type="number"\]\s*\{[^}]*appearance:\s*auto;[^}]*-moz-appearance:\s*auto;/s', $styles);
		$this->assertMatchesRegularExpression('/\.box-side input\[type="number"\]::-webkit-outer-spin-button,[^{]*\{[^}]*-webkit-appearance:\s*auto;[^}]*opacity:\s*1;/s', $styles);
	}

	public function test_editorial_option_two_css_uses_a_consistent_inspector_control_scale(): void
	{
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));

		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-tabs\s*\{[^}]*height:\s*42px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-tab-panel\s*\{[^}]*padding:\s*16px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-selection-summary\s*\{[^}]*padding:\s*10px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.header-setting-summary\s*\{[^}]*min-height:\s*34px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-content\s+\.form-label,[^{]*\{[^}]*font-size:\s*var\(--inspector-ui-font-size\)\s*!important;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-content\s+\.form-control,[^{]*\{[^}]*min-height:\s*32px;[^}]*height:\s*32px;[^}]*font-size:\s*var\(--inspector-ui-font-size\)\s*!important;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-content\s+\.segmented\s*\{[^}]*height:\s*32px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-content\s+\.segmented\s+button\s*\{[^}]*height:\s*26px;[^}]*min-height:\s*26px;[^}]*font-size:\s*var\(--inspector-ui-font-size\)\s*!important;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-content\s+\.box-side-stepper,[^{]*\{[^}]*height:\s*32px;[^}]*min-height:\s*32px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-content\s+\.box-control-header\s+\.responsive-mode-trigger\s*\{[^}]*height:\s*32px;[^}]*min-height:\s*32px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-content\s+\.responsive-mode-option\s*\{[^}]*height:\s*32px;[^}]*min-height:\s*32px;[^}]*font-size:\s*var\(--inspector-ui-font-size\)(?:\s*!important)?;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-content\s+\.box-control-header\s+\.box-unit-select\s*\{[^}]*height:\s*32px;[^}]*min-height:\s*32px;[^}]*font-size:\s*var\(--inspector-ui-font-size\)(?:\s*!important)?;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-content\s+\.form-check-input\s*\{[^}]*width:\s*28px;[^}]*height:\s*16px;/s', $styles);
	}

	public function test_inspector_uses_one_typography_scale_through_tabs_and_controls(): void
	{
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));

		$this->assertStringContainsString('--inspector-ui-font-size: 12px;', $styles);
		$this->assertStringContainsString('--inspector-meta-font-size: 10px;', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-tab\s*\{[^}]*font-size:\s*var\(--inspector-ui-font-size\);/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two\s+\.inspector-content\s+\.form-label,[^{]*\{[^}]*font-size:\s*var\(--inspector-ui-font-size\)/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.form-control,[^{]*\{[^}]*font-size:\s*var\(--inspector-ui-font-size\)\s*!important;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.box-side input\s*\{[^}]*font-size:\s*var\(--inspector-ui-font-size\)\s*!important;/s', $styles);
	}

	public function test_editorial_option_two_uses_cms_typography_and_keeps_preview_density_compact(): void
	{
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));

		$this->assertStringContainsString('font-family: var(--ph-font-family, inherit);', $styles);
		$this->assertStringContainsString('--mock-control-font-size: var(--ph-adaptive-font-size, var(--ph-font-size, 1rem));', $styles);
		$this->assertStringContainsString('font-size: var(--ph-fmv2-rfs-h1, 2rem);', $styles);
		$this->assertStringContainsString('--mock-panel-height: calc(100vh - 220px);', $styles);
		$this->assertStringContainsString('.editorial-option-two .preview-frame', $styles);
		$this->assertStringContainsString('flex: 1 1 auto;', $styles);
		$this->assertStringNotContainsString('font-family: Georgia, "Times New Roman", serif;', $styles);
	}

	public function test_editorial_option_two_uses_cms_sized_sidebar_controls(): void
	{
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));

		$this->assertStringContainsString('--header-editor-font-size: clamp(10px, var(--ph-adaptive-font-size, var(--ph-font-size, 1rem)), 12px);', $styles);
		$this->assertStringContainsString('--mock-control-height: 30px;', $styles);
		$this->assertStringContainsString('--box-input-height: 30px;', $styles);
		$this->assertStringContainsString('--segmented-control-height: 28px;', $styles);
		$this->assertStringContainsString('.editorial-option-two .segmented button {', $styles);
		$this->assertStringContainsString('min-height: var(--segmented-control-height);', $styles);
		$this->assertStringContainsString('.editorial-option-two .inspector-content .form-check.form-switch {', $styles);
		$this->assertStringContainsString('min-height: 24px;', $styles);
	}

	public function test_editorial_option_two_keeps_color_values_spaced_and_preview_frame_open(): void
	{
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));

		$this->assertStringContainsString('padding: 4px 8px 4px 40px;', $styles);
		$this->assertStringContainsString('grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 30px;', $styles);
		$this->assertStringContainsString('.editorial-option-two .link-color-field {', $styles);
		$this->assertStringContainsString('padding: 8px;', $styles);
		$this->assertStringContainsString('min-height: 36px;', $styles);
		$this->assertStringContainsString('.editorial-option-two .preview-frame {', $styles);
		$this->assertStringContainsString('flex: 1 1 auto;', $styles);
	}

	public function test_editorial_option_two_gives_the_inspector_and_preview_a_usable_desktop_frame(): void
	{
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));

		$this->assertStringContainsString('--mock-sidebar-min: 400px;', $styles);
		$this->assertStringContainsString('--mock-sidebar-width: 420px;', $styles);
		$this->assertStringContainsString('--mock-panel-height: clamp(640px, calc(100vh - 170px), 820px);', $styles);
		$this->assertStringContainsString('grid-template-columns: minmax(0, 1fr) minmax(var(--mock-sidebar-min), var(--mock-sidebar-width));', $styles);
		$this->assertStringContainsString('.editorial-option-two .inspector-content {', $styles);
		$this->assertStringContainsString('padding: 14px 16px 22px;', $styles);
	}

	public function test_editor_scrolls_the_embedded_homepage_and_can_simulate_a_top_bar(): void
	{
		$script = file_get_contents(public_path('assets/js/awesome-admin-header-navigation-fullscreen.js'));

		$this->assertStringContainsString('previewDocument.defaultView.scrollTo', $script);
		$this->assertStringContainsString('headerPreviewTopBar', $script);
		$this->assertStringContainsString('headerPreviewScrollSpace', $script);
	}

	public function test_editorial_option_two_scales_controls_and_spacing_from_inspector_width(): void
	{
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));

		$this->assertStringContainsString('container: header-inspector / inline-size;', $styles);
		$this->assertStringContainsString('--header-editor-font-size: min(var(--ph-adaptive-font-size, var(--ph-font-size, 1rem)), clamp(11px, 3cqi, 13px));', $styles);
		$this->assertStringContainsString('--inspector-space: clamp(10px, 3cqi, 14px);', $styles);
		$this->assertStringContainsString('--mock-control-height: clamp(30px, 8cqi, 34px);', $styles);
		$this->assertStringContainsString('margin-bottom: var(--inspector-space) !important;', $styles);
		$this->assertStringContainsString('--bs-gutter-y: var(--inspector-space);', $styles);
	}

	public function test_editorial_option_two_places_inspector_tabs_above_wide_content_and_spaces_preview_header(): void
	{
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));

		$this->assertMatchesRegularExpression('/\.editorial-option-two \.inspector-layout\s*\{[^}]*display:\s*flex;[^}]*flex-direction:\s*column;/s', $styles);
		$this->assertMatchesRegularExpression('/\.editorial-option-two \.inspector-nav\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*repeat\(6, minmax\(0, 1fr\)\);[^}]*border-bottom:\s*1px solid #edf0f2;/s', $styles);
		$this->assertMatchesRegularExpression('/\.editorial-option-two \.inspector-content\s*\{[^}]*flex:\s*1 1 auto;[^}]*min-height:\s*0;/s', $styles);
		$this->assertMatchesRegularExpression('/\.editorial-option-two \.preview-toolbar-copy\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\);[^}]*grid-template-rows:\s*auto auto auto;[^}]*row-gap:\s*clamp\(6px, 1.2vw, 10px\);/s', $styles);
		$this->assertMatchesRegularExpression('/\.editorial-option-two \.preview-scale-status\s*\{[^}]*margin-bottom:\s*2px;[^}]*padding:\s*6px 10px;/s', $styles);
	}

	public function test_editorial_option_two_gives_sizing_controls_stable_intrinsic_columns(): void
	{
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));

		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.box-control-header\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\) auto auto;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.box-control-header \.box-unit-select\s*\{[^}]*flex:\s*0 0 72px;[^}]*min-width:\s*72px;[^}]*width:\s*72px;/s', $styles);
		$this->assertMatchesRegularExpression('/\.header-navigation-editor\.editorial-option-two \.inspector-content \.box-control-row\s*\{[^}]*grid-template-columns:\s*repeat\(4, minmax\(0, 1fr\)\) 32px;[^}]*column-gap:\s*0;/s', $styles);
	}

	public function test_the_embedded_homepage_uses_the_existing_device_widths_and_fit(): void
	{
		$view = file_get_contents(resource_path('views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php'));
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation.css'));
		$script = file_get_contents(public_path('assets/js/awesome-admin-header-navigation-fullscreen.js'));

		$this->assertStringContainsString('id="previewScaleStatus"', $view);
		$this->assertStringContainsString('id="previewViewport"', $view);
		$this->assertStringContainsString('id="previewFrame"', $view);
		$this->assertMatchesRegularExpression('/\.preview-viewport\s*\{[^}]*transform:\s*scale\(var\(--preview-scale\)\);[^}]*transform-origin:\s*top left;/s', $styles);
		$this->assertStringContainsString('desktop: 1440, tablet: 820, mobile: 430', $script);
		$this->assertStringContainsString('Math.min(1, frame.clientWidth / width)', $script);
		$this->assertStringContainsString('new ResizeObserver(updatePreviewScale)', $script);
	}

	public function test_homepage_iframe_fills_the_preview_without_extra_chrome(): void
	{
		$styles = file_get_contents(public_path('assets/css/header-navigation/awesome-admin-header-navigation-fullscreen.css'));

		$this->assertMatchesRegularExpression('/\.header-preview-page\s*\{[^}]*display:\s*block;[^}]*width:\s*100%;[^}]*height:\s*100%;[^}]*border:\s*0;/s', $styles);
	}

	protected function headerNavigationController(): Awesome_Admin_Header_Navigation_Controller
	{
		$account = Account::role('Super Admin')->first() ?? Account::role('Administrator')->first();

		if ( ! $account)
		{
			$this->markTestSkipped('An administrator account is required for the Awesome Admin layout test.');
		}

		$this->actingAs($account);

		return new Awesome_Admin_Header_Navigation_Controller($account);
	}
}
