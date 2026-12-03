<?php

namespace Tests\Feature;

use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Site_Config;
use App\Support\FrontendHeaderNavigationConfigNormalizer;
use Dom\HTMLDocument;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Tests\CmsDatabaseTestCase;

class FrontendBrandingSettingsTest extends CmsDatabaseTestCase
{
    public function test_frontend_preview_groups_one_width_and_unit_control_with_the_device_switcher(): void
    {
        $this->migrateFrontendBranding();
        $this->signIn();

        $settings = $this->get(route('cms.admin.awesome_admin.config'))->assertOk();
        $document = HTMLDocument::createFromString($settings->getContent(), LIBXML_NOERROR);
        $form = $document->querySelector('#ph-form-config-data form');
        $this->assertCount(1, $form->querySelectorAll('input[type="submit"], button[type="submit"]'));
        $this->assertNotNull($form->querySelector('footer #saveSiteConfig[type="submit"]'));
        $this->assertNull($form->querySelector('#saveFrontendBranding'));

        $branding = $form->querySelector('#frontendBrandingSettings');
        $defaults = json_decode($branding->getAttribute('data-branding'), true, flags: JSON_THROW_ON_ERROR);
        $preview = $branding->querySelector('.ph-live-header');
        $this->assertNotNull($preview);
        $this->assertNotNull($preview->querySelector('input#frontendLogoWidth'));
        $this->assertNotNull($preview->querySelector('select#frontendLogoWidthUnit'));
        foreach (['desktop', 'tablet', 'mobile'] as $device) {
            $this->assertNotNull($preview->querySelector('button[data-frontend-branding-device="'.$device.'"]'));
            $this->assertSame(['value' => 100, 'unit' => '%'], $defaults['widths'][$device]);
        }
    }

    public function test_preview_reads_the_site_name_when_only_sidebar_branding_is_configured(): void
    {
        Site_Config::findOrFail(1)->update([
            'site_name' => 'Phoenix Demo',
            'site_branding_type' => 'logo',
            'site_brand_logo' => 'sidebar-logo.png',
        ]);
        $this->signIn();
        $preview = $this->get(route('cms.admin.awesome_admin.header_navigation.preview_page'));
        $this->assertBrand($preview, 'Phoenix Demo');
    }

    public function test_one_save_updates_site_name_and_frontend_logo_rendered_in_home_and_both_preview_routes(): void
    {
        $this->migrateFrontendBranding();
        $this->fakePublicDisk();
        $site = Site_Config::findOrFail(1);
        $site->update(['site_name' => 'Phoenix Demo', 'site_branding_type' => 'name', 'site_brand_logo' => 'sidebar.png']);
        $this->signIn();
        $this->get(route('cms.admin.awesome_admin.config'))
            ->assertOk()->assertSee('id="frontendBrandingSettings"', false);

        $widths = [
            'desktop' => ['value' => 248.5, 'unit' => 'px'],
            'tablet' => ['value' => 9.25, 'unit' => 'rem'],
            'mobile' => ['value' => 30, 'unit' => '%'],
        ];
        $response = $this->post($this->endpoint(), [
            'frontend_branding_type' => 'logo',
            'frontend_logo' => UploadedFile::fake()->image('website.png', 180, 60),
            'frontend_logo_widths' => $widths,
            'site_name' => 'Phoenix Website',
        ], ['Accept' => 'application/json'])->assertOk();
        $site->refresh();
        $logoUrl = asset('storage/site-frontend-logo/'.$site->frontend_logo);
        $response->assertJsonPath('frontendBranding.logo.src', $logoUrl);
        $response->assertJsonPath('frontendBranding.widths', $widths);
        $this->assertSame($widths, $site->frontend_logo_widths);
        $this->assertSame('name', $site->site_branding_type);
        $this->assertSame('sidebar.png', $site->site_brand_logo);
        $this->assertSame('Phoenix Website', $site->site_name);
        Storage::disk('public')->assertExists('site-frontend-logo/'.$site->frontend_logo);

        $preview = $this->get(route('cms.admin.awesome_admin.header_navigation.preview_page'));
        $draft = $this->postJson(route('cms.admin.awesome_admin.header_navigation.preview_header'), [
            'is_active' => true,
            'config_json' => FrontendHeaderNavigationConfigNormalizer::defaultConfig(),
        ]);

        Schema::create('page_builder', static function (Blueprint $table): void {
            $table->id();
            $table->string('uri');
            $table->string('status');
            $table->string('editor_version');
            $table->text('vars');
        });
        DB::table('page_builder')->insert(['uri' => 'home', 'status' => 'publish', 'editor_version' => '2.4', 'vars' => '[]']);
        Auth::forgetGuards();
        $this->assertGuest();
        $home = $this->get(route('cms.core.homepage'));
        foreach ([$preview, $draft, $home] as $page) {
            $this->assertBrand($page, 'Phoenix Website', $logoUrl);
            $page->assertSee('--ph-fe-logo-width-desktop: 248.5px', false)
                ->assertSee('--ph-fe-logo-width-tablet: 9.25rem', false)
                ->assertSee('--ph-fe-logo-width-mobile: calc(var(--ph-fe-logo-natural-width) * 0.3)', false);
        }
        $this->get($logoUrl)->assertOk()->assertHeader('Content-Type', 'image/png');
    }

    public function test_width_updates_validate_limits_and_restore_the_intrinsic_default(): void
    {
        $this->migrateFrontendBranding();
        $site = Site_Config::findOrFail(1);
        $originalName = $site->site_name;
        $this->signIn();
        $this->postJson($this->endpoint(), [
            'frontend_branding_type' => 'logo',
            'frontend_logo_widths' => [
                'desktop' => ['value' => 250, 'unit' => 'px'],
                'mobile' => ['value' => 9.5, 'unit' => 'em'],
            ],
        ])->assertOk()->assertJsonPath('frontendBranding.widths.tablet', ['value' => 100, 'unit' => '%']);

        $this->postJson($this->endpoint(), [
            'frontend_branding_type' => 'logo',
            'site_name' => 'Invalid update',
            'frontend_logo_widths' => [
                'desktop' => ['value' => 501, 'unit' => 'px'],
                'tablet' => ['value' => 101, 'unit' => '%'],
                'mobile' => ['value' => 8, 'unit' => 'vw'],
            ],
        ])->assertUnprocessable()->assertJsonValidationErrors([
            'frontend_logo_widths.desktop.value', 'frontend_logo_widths.tablet.value', 'frontend_logo_widths.mobile.unit',
        ]);
        $this->assertSame(250, $site->fresh()->frontend_logo_widths['desktop']['value']);
        $this->assertSame($originalName, $site->fresh()->site_name);

        $this->postJson($this->endpoint(), [
            'frontend_branding_type' => 'logo',
            'frontend_logo_widths' => ['desktop' => ['value' => null, 'unit' => 'pt']],
        ])->assertOk()
            ->assertJsonPath('frontendBranding.widths.desktop', ['value' => 100, 'unit' => '%'])
            ->assertJsonPath('frontendBranding.widths.mobile.value', 9.5);

        $this->postJson($this->endpoint(), ['frontend_branding_type' => 'name'])->assertOk();
        $this->assertSame(['value' => 9.5, 'unit' => 'em'], $site->fresh()->frontend_logo_widths['mobile']);
    }

    public function test_mode_toggle_and_invalid_upload_preserve_assets_and_removal_falls_back_to_site_name(): void
    {
        $this->migrateFrontendBranding();
        $this->fakePublicDisk();
        $site = Site_Config::findOrFail(1);
        $site->forceFill([
            'site_name' => 'Phoenix Demo',
            'site_logo' => 'cms-icon.png',
            'site_brand_logo' => 'cms-logo.png',
            'frontend_branding_type' => 'logo',
            'frontend_logo' => 'previous.png',
        ])->save();
        foreach (['site-logo/cms-icon.png', 'site-logo/cms-logo.png', 'site-frontend-logo/previous.png'] as $path) {
            Storage::disk('public')->put($path, 'fixture');
        }
        $this->signIn();

        $this->postJson($this->endpoint(), ['frontend_branding_type' => 'icon'])->assertUnprocessable();
        $this->post($this->endpoint(), [
            'frontend_branding_type' => 'logo',
            'frontend_logo' => UploadedFile::fake()->create('logo.txt', 5, 'text/plain'),
        ], ['Accept' => 'application/json'])->assertUnprocessable();
        $this->postJson($this->endpoint(), ['frontend_branding_type' => 'name'])->assertOk();
        $this->assertSame('previous.png', $site->fresh()->frontend_logo);
        $this->assertBrand($this->get(route('cms.admin.awesome_admin.header_navigation.preview_page')), 'Phoenix Demo');

        $this->post($this->endpoint(), [
            'frontend_branding_type' => 'logo',
            'frontend_logo' => UploadedFile::fake()->image('replacement.png'),
        ], ['Accept' => 'application/json'])->assertOk();
        $newLogo = $site->fresh()->frontend_logo;
        Storage::disk('public')->assertMissing('site-frontend-logo/previous.png');
        $this->postJson($this->endpoint(), ['frontend_branding_type' => 'logo', 'remove_frontend_logo' => true])
            ->assertOk()->assertJsonPath('frontendBranding.logo.src', null);
        $this->assertNull($site->fresh()->frontend_logo);
        Storage::disk('public')->assertMissing('site-frontend-logo/'.$newLogo);
        Storage::disk('public')->assertExists(['site-logo/cms-icon.png', 'site-logo/cms-logo.png']);
        $this->assertBrand($this->get(route('cms.admin.awesome_admin.header_navigation.preview_page')), 'Phoenix Demo');
    }

    public function test_failed_site_config_save_preserves_the_saved_logo_and_thumbnail(): void
    {
        $this->migrateFrontendBranding();
        Schema::table('site_config', static function (Blueprint $table): void {
            $table->string('site_thumbnail')->nullable();
        });
        $this->fakePublicDisk();
        $site = Site_Config::findOrFail(1);
        $site->forceFill([
            'site_name' => 'Before save',
            'frontend_branding_type' => 'logo',
            'frontend_logo' => 'saved.png',
            'site_thumbnail' => 'saved-thumb.png',
        ])->save();
        Storage::disk('public')->put('site-frontend-logo/saved.png', 'fixture');
        Storage::disk('public')->put('thumbnail/saved-thumb.png', 'fixture');
        Site_Config::saving(static fn (Site_Config $config) => $config->frontend_logo === 'saved.png');
        $this->signIn();

        $this->post($this->endpoint(), [
            'site_name' => 'After save',
            'frontend_branding_type' => 'logo',
            'frontend_logo' => UploadedFile::fake()->image('new.png'),
            'file' => UploadedFile::fake()->image('new-thumb.png'),
        ], ['Accept' => 'application/json'])->assertInternalServerError();

        $this->assertSame('saved.png', $site->fresh()->frontend_logo);
        $this->assertSame('Before save', $site->fresh()->site_name);
        $this->assertSame(['site-frontend-logo/saved.png'], Storage::disk('public')->allFiles('site-frontend-logo'));
        $this->assertSame(['thumbnail/saved-thumb.png'], Storage::disk('public')->allFiles('thumbnail'));
    }

    public function test_general_site_config_save_does_not_change_frontend_branding(): void
    {
        $this->migrateFrontendBranding();
        $site = Site_Config::findOrFail(1);
        $widths = ['desktop' => ['value' => 160, 'unit' => 'px']];
        $site->forceFill([
            'frontend_branding_type' => 'logo',
            'frontend_logo' => 'website.png',
            'frontend_logo_widths' => $widths,
        ])->save();
        $this->signIn();

        $this->postJson(route('cms.admin.awesome_admin.config.update'), [
            'site_branding_type' => 'name',
        ])->assertOk();

        $site->refresh();
        $this->assertSame('name', $site->site_branding_type);
        $this->assertSame('logo', $site->frontend_branding_type);
        $this->assertSame('website.png', $site->frontend_logo);
        $this->assertSame($widths, $site->frontend_logo_widths);
    }

    private function assertBrand(TestResponse $response, string $name, ?string $url = null): void
    {
        $response->assertOk();
        $document = HTMLDocument::createFromString($response->getContent(), LIBXML_NOERROR);
        $brand = $document->querySelector('header .ph-fe-brand');
        $this->assertNotNull($brand);
        $image = $brand->querySelector('img');

        if ($url === null) {
            $this->assertNull($image);
            $this->assertSame($name, trim($brand->textContent));
        } else {
            $this->assertSame($url, $image?->getAttribute('src'));
            $this->assertSame($name, $image->getAttribute('alt'));
        }
    }

    private function migrateFrontendBranding(): void
    {
        (require database_path('migrations/2026_12_03_000001_add_frontend_branding_to_site_config_table.php'))->up();
        (require database_path('migrations/2026_12_03_000002_add_frontend_logo_widths_to_site_config_table.php'))->up();
    }

    private function fakePublicDisk(): void
    {
        $disk = Storage::fake('public');
        config(['filesystems.disks.public.root' => $disk->path('')]);
    }

    private function signIn(): void
    {
        $this->actingAs(Account::findOrFail(1));
        $this->withSession(['_token' => 'frontend-branding-test-token']);
        $this->withHeader('X-CSRF-TOKEN', 'frontend-branding-test-token');
    }

    private function endpoint(): string
    {
        return route('cms.admin.awesome_admin.config.update');
    }
}
