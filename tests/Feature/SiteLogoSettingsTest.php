<?php

namespace Tests\Feature;

use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Site_Config;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

use Tests\CmsDatabaseTestCase;

class SiteLogoSettingsTest extends CmsDatabaseTestCase
{
	public function test_real_site_config_page_contains_interactive_logo_settings_below_general_settings(): void
	{
		$page = file_get_contents(resource_path('views/awesome_admin/awesome_admin_config.blade.php'));
		$view = file_get_contents(resource_path('views/awesome_admin/sidebar_branding_settings.blade.php'));
		$scriptPath = public_path('assets/js/vue3/manage_config/vueV3-manage-config-2026.js');

		$this->assertFileExists($scriptPath);
		$script = file_get_contents($scriptPath);

		$generalPosition = strpos($page, 'id="generalSettingsSection"');
		$logoPosition = strpos($page, "@include('awesome_admin.sidebar_branding_settings')");

		$this->assertNotFalse($generalPosition);
		$this->assertNotFalse($logoPosition);
		$this->assertGreaterThan($generalPosition, $logoPosition);
		$this->assertStringContainsString('id="logoSettingsSection"', $view);
		$this->assertStringContainsString('name="site_logo"', $view);
		$this->assertStringContainsString('name="site_brand_logo"', $view);
		$this->assertStringContainsString('id="siteLogoWidthValue"', $view);
		$this->assertStringContainsString('id="siteLogoWidthUnit"', $view);
		$this->assertStringContainsString('id="siteLogoWidthReadout"', $view);
		$this->assertStringContainsString('id="removeSiteLogo"', $view);
		$this->assertSame(3, substr_count($view, '<svg viewBox="0 0 24 24"'));
		$this->assertStringContainsString('site-logo-preview-controls', $view);
		$this->assertStringContainsString('site-logo-preview-stage', $view);
		$this->assertStringContainsString("{{ t('Manage Articles') }}", $view);
		$this->assertStringContainsString("{{ t('Advanced Menus') }}", $view);
		$this->assertStringContainsString("const ALLOWED_LOGO_UNITS = ['%', 'px', 'em', 'rem', 'pt'];", $script);
		$this->assertStringContainsString("return unit === '%' ? 100 : 500;", $script);
		$this->assertStringContainsString('initSiteLogoSettings: function()', $script);
		$this->assertStringContainsString('this.initSiteLogoSettings();', $script);
	}

	public function test_admin_can_upload_resize_and_remove_the_site_logo(): void
	{
		$this->actingAsAdministrator();
		Storage::fake('public');
		$originalConfig = Site_Config::findOrFail(1)->getAttributes();

		try
		{
			$uploadResponse = $this->postJson(route('cms.admin.awesome_admin.config.update'), [
				'site_logo' => UploadedFile::fake()->image('arunika-logo.png', 180, 60),
				'site_logo_width_value' => 72,
				'site_logo_width_unit' => '%',
			]);

			$uploadResponse->assertOk()->assertJson([
				'success' => true,
				'status' => 'success',
			]);

			$config = Site_Config::findOrFail(1);
			$this->assertNotNull($config->site_logo);
			$this->assertSame(72.0, (float) $config->site_logo_width_value);
			$this->assertSame('%', $config->site_logo_width_unit);
			Storage::disk('public')->assertExists('site-logo/'.$config->site_logo);
			$this->get(route('cms.admin.awesome_admin.config.logo', ['fileName' => $config->site_logo]))
				->assertOk()
				->assertHeader('content-type', 'image/png');

			$uploadedLogo = $config->site_logo;
			$removeResponse = $this->postJson(route('cms.admin.awesome_admin.config.update'), [
				'remove_site_logo' => 1,
				'site_logo_width_value' => 100,
				'site_logo_width_unit' => '%',
			]);

			$removeResponse->assertOk()->assertJson([
				'success' => true,
				'status' => 'success',
			]);

			$this->assertNull(Site_Config::findOrFail(1)->site_logo);
			Storage::disk('public')->assertMissing('site-logo/'.$uploadedLogo);
		}
		finally
		{
			DB::table('site_config')->where('id', 1)->update(
				collect($originalConfig)->except('id')->all()
			);
		}
	}

	public function test_branding_saves_two_independent_assets_and_removal_preserves_the_other(): void
	{
		$this->actingAsAdministrator();
		Storage::fake('public');
		$originalConfig = Site_Config::findOrFail(1)->getAttributes();
		$route = route('cms.admin.awesome_admin.config.update');

		try
		{
			$this->postJson($route, [
				'site_branding_type' => 'icon',
				'site_branding_icon_layout' => 'with-name',
				'site_branding_gap' => 22,
				'site_logo' => UploadedFile::fake()->image('icon.png', 96, 96),
				'site_logo_width_value' => 75,
				'site_logo_width_unit' => '%',
				'site_brand_logo' => UploadedFile::fake()->image('wordmark.png', 260, 70),
				'site_brand_logo_width_value' => 135,
				'site_brand_logo_width_unit' => 'px',
			])->assertOk()->assertJsonPath('branding.mode', 'icon');

			$config = Site_Config::findOrFail(1);
			$this->assertSame('with-name', $config->site_branding_icon_layout);
			$this->assertSame(22, (int) $config->site_branding_gap);
			$this->assertSame(135.0, (float) $config->site_brand_logo_width_value);
			$this->assertSame(75.0, (float) $config->site_logo_width_value);
			$this->assertNotSame($config->site_logo, $config->site_brand_logo);
			Storage::disk('public')->assertExists('site-logo/'.$config->site_logo);
			Storage::disk('public')->assertExists('site-logo/'.$config->site_brand_logo);
			$this->get(route('cms.admin.awesome_admin.config.logo', ['fileName' => $config->site_brand_logo]))
				->assertOk()->assertHeader('content-type', 'image/png');

			$this->postJson($route, ['site_branding_type' => 'logo', 'remove_site_brand_logo' => 1])
				->assertOk()->assertJsonPath('branding.mode', 'logo')->assertJsonPath('branding.assets.logo.name', null);
			$updated = $config->fresh();
			$this->assertNull($updated->site_brand_logo);
			$this->assertSame($config->site_logo, $updated->site_logo);
			$this->assertSame(135.0, (float) $updated->site_brand_logo_width_value);
			Storage::disk('public')->assertExists('site-logo/'.$config->site_logo);
			Storage::disk('public')->assertMissing('site-logo/'.$config->site_brand_logo);
		}
		finally
		{
			DB::table('site_config')->where('id', 1)->update(collect($originalConfig)->except('id')->all());
		}
	}

	public function test_branding_validates_mode_layout_gap_and_logo_width(): void
	{
		$this->actingAsAdministrator();

		$this->postJson(route('cms.admin.awesome_admin.config.update'), [
			'site_branding_type' => 'unknown',
			'site_branding_icon_layout' => 'unknown',
			'site_branding_gap' => 33,
			'site_brand_logo_width_value' => 101,
			'site_brand_logo_width_unit' => '%',
		])->assertUnprocessable()->assertJsonValidationErrors([
			'site_branding_type', 'site_branding_icon_layout', 'site_branding_gap', 'site_brand_logo_width_value',
		]);
	}

	public function test_branding_failed_save_preserves_existing_file_and_discards_new_upload(): void
	{
		$this->actingAsAdministrator();
		Storage::fake('public');
		$originalConfig = Site_Config::findOrFail(1)->getAttributes();

		try
		{
			DB::table('site_config')->where('id', 1)->update(['site_logo' => 'saved-icon.png']);
			Storage::disk('public')->put('site-logo/saved-icon.png', 'existing icon');
			Site_Config::saving(static fn (Site_Config $config) => (int) $config->site_branding_gap !== 17);

			$this->postJson(route('cms.admin.awesome_admin.config.update'), [
				'site_branding_type' => 'icon',
				'site_branding_gap' => 17,
				'site_logo' => UploadedFile::fake()->image('replacement.png'),
			])->assertStatus(500)->assertJsonPath('success', false);

			$this->assertSame('saved-icon.png', Site_Config::findOrFail(1)->site_logo);
			$this->assertSame(['site-logo/saved-icon.png'], Storage::disk('public')->allFiles('site-logo'));
		}
		finally
		{
			DB::table('site_config')->where('id', 1)->update(collect($originalConfig)->except('id')->all());
		}
	}

	public function test_logo_percent_width_cannot_exceed_one_hundred(): void
	{
		$this->actingAsAdministrator();

		$this->postJson(route('cms.admin.awesome_admin.config.update'), [
			'site_logo_width_value' => 101,
			'site_logo_width_unit' => '%',
		])->assertUnprocessable()->assertJsonValidationErrors('site_logo_width_value');
	}

	public function test_existing_arunika_sidebars_render_legacy_and_explicit_branding(): void
	{
		foreach (['arunika_aurora', 'arunika_prism', 'arunika_equinox'] as $theme)
		{
			$layout = file_get_contents(resource_path("views/themes/$theme/cms/cms_layout.blade.php"));
			$this->assertStringContainsString("@include('components.cms.sidebar-branding')", $layout);
			$this->assertStringContainsString('sidebar-branding.css', $layout);
		}

		$config = new Site_Config(['site_name' => 'élara Studio', 'site_logo_width_value' => 75]);
		$render = static fn () => view('components.cms.sidebar-branding', ['siteConfig' => $config])->render();
		$this->assertStringNotContainsString(' src=', $render());
		$config->site_logo = 'legacy.png';
		$legacy = $render();
		$this->assertStringContainsString('data-site-branding=""', $legacy);
		$this->assertStringContainsString('/config/logo/legacy.png', $legacy);
		$this->assertStringContainsString('--ph-site-logo-width: 25.5px', $legacy);
		$this->assertStringContainsString('>É</span>', $legacy);

		$config->site_branding_type = 'logo';
		$this->assertStringContainsString('laraphoenix_onlybird_colored_2.png', $render());
		$config->site_brand_logo = 'wordmark.png';
		$this->assertStringContainsString('/config/logo/wordmark.png', $render());
		$config->site_branding_type = 'icon';
		$config->site_branding_icon_layout = 'only';
		$config->site_branding_gap = 0;
		$icon = $render();
		$this->assertStringContainsString('/config/logo/legacy.png', $icon);
		$this->assertStringContainsString('data-site-branding-layout="only"', $icon);
		$this->assertStringContainsString('--ph-site-branding-gap: 0px', $icon);
	}

	protected function actingAsAdministrator(): Account
	{
		$account = Account::role('Super Admin')->first() ?? Account::role('Administrator')->first();

		if ( ! $account)
		{
			$this->markTestSkipped('An administrator account is required for the Site Config feature test.');
		}

		$this->actingAs($account);
		$this->withSession(['_token' => 'site-logo-test-token']);
		$this->withHeader('X-CSRF-TOKEN', 'site-logo-test-token');

		return $account;
	}
}
