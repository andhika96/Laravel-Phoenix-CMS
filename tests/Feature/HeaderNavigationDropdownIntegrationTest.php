<?php

namespace Tests\Feature;

use App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_Header_Navigation_Controller;
use App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_Menu_FE_Controller;
use App\Http\Requests\Awesome_Admin\HeaderNavigationRequest;
use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Parent_Menu_FE_Dropdown_Config;
use App\Support\FrontendHeaderNavigationConfigNormalizer;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class HeaderNavigationDropdownIntegrationTest extends TestCase
{
    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2Z0AAAAASUVORK5CYII=';

    private Awesome_Admin_Header_Navigation_Controller $controller;
    private ?FilesystemAdapter $iconDisk = null;

    protected function setUp(): void
    {
        parent::setUp();

        config(['database.default' => 'sqlite', 'database.connections.sqlite.database' => ':memory:']);
        DB::purge('sqlite');
        DB::setDefaultConnection('sqlite');
        $this->assertSame(':memory:', DB::connection()->getDatabaseName());
        foreach (['menu_fe_parentmenu_json', 'menu_fe_categorymenu_json', 'menu_fe_submenu_json'] as $name) {
            Schema::create($name, static function (Blueprint $table): void {
                $table->id();
                $table->string('menu_page')->default('awesome_admin');
                $table->string('parent_code')->nullable();
                $table->text('menu_vars');
            });
        }
        Schema::create('language', static function (Blueprint $table): void {
            $table->id();
            $table->string('lang');
            $table->string('lang_from');
            $table->string('lang_to');
        });
        Schema::create('site_config', static function (Blueprint $table): void {
            $table->id();
        });
        foreach ([
            '2026_07_05_130500_create_menu_fe_parentmenu_dropdown_configs_table.php',
            '2026_07_10_152700_create_header_navigation_settings_table.php',
            '2026_12_15_141000_create_menu_fe_sidemenu_json_table.php',
        ] as $migration) {
            (require database_path('migrations/'.$migration))->up();
        }

        DB::table('menu_fe_parentmenu_json')->insert(['menu_vars' => json_encode([
            ['parent_code' => 'about', 'parent_name' => 'About Us'],
            ['parent_code' => 'plain', 'parent_name' => 'Plain'],
        ], JSON_THROW_ON_ERROR)]);
        DB::table('menu_fe_submenu_json')->insert(['parent_code' => 'about', 'menu_vars' => json_encode([
            ['submenu_name' => 'Team', 'submenu_link' => '/team'],
        ], JSON_THROW_ON_ERROR)]);

        $this->controller = new Awesome_Admin_Header_Navigation_Controller(new class extends Account {
            public function isAdmin(): bool
            {
                return true;
            }
        });
        $this->iconDisk = Storage::fake('public');
    }

    protected function tearDown(): void
    {
        try {
            if ($this->iconDisk !== null) {
                $this->iconDisk->delete($this->iconDisk->allFiles('icons/dropdown_toggle'));
            }
        } finally {
            parent::tearDown();
        }
    }

    public function test_catalog_and_preview_use_drafts_without_saving(): void
    {
        $item = $this->controller->previewData()->getData(true)['data'][0];
        $this->assertSame('about', $item['parent_code']);
        $this->assertNull($item['dropdown_version']);
        $this->assertSame('none', $item['dropdown_config']['dropdown_type']);
        $this->assertSame([['label' => 'Team', 'url' => url('/team')]], $item['submenus']);

        $icon = 'data:image/png;base64,'.self::PNG;
        $request = $this->request('preview-header', $this->payload([
            $this->dropdown('about', 'upload_file') + ['icon_preview' => $icon],
        ]));
        $response = $this->controller->previewHeader($request);
        $items = $response->getOriginalContent()->getData()['frontendMenuDraftItems'];
        $this->assertSame('mega', $items[0]['dropdown_config']['dropdown_type']);
        $this->assertSame($icon, $items[0]['dropdown_config']['config_json']['dropdown']['toggle_icon_url']);
        $this->assertSame('none', $items[1]['dropdown_config']['dropdown_type']);
        $this->assertDatabaseCount('header_navigation_settings', 0);
        $this->assertDatabaseCount('menu_fe_parentmenu_dropdown_configs', 0);
        $this->assertSame([], Storage::disk('public')->allFiles());
    }

    public function test_pointer_style_reaches_draft_and_saved_dropdown_renderers(): void
    {
        $change = $this->dropdown('about', '');
        $change['config_json']['dropdown'] += [
            'arrow_color' => '#eef2ff',
            'arrow_border_color' => '#64748baa',
            'arrow_border_width' => 0.25,
        ];
        $request = $this->request('preview-header', $this->payload([$change]));
        $draftHtml = $this->controller->previewHeader($request)->getContent();
        $properties = [
            '--ph-fe-dropdown-arrow-color: #eef2ff;',
            '--ph-fe-dropdown-arrow-border-color: #64748baa;',
            '--ph-fe-dropdown-arrow-border-width: 0.25px;',
        ];
        foreach ($properties as $property) {
            $this->assertStringContainsString($property, $draftHtml);
        }
        $this->assertDatabaseCount('menu_fe_parentmenu_dropdown_configs', 0);

        $response = $this->save(['payload' => json_encode($this->payload([$change]), JSON_THROW_ON_ERROR)]);
        $this->assertSame(200, $response->getStatusCode());
        $stored = view('themes.partials.frontend_menu_dropdown', ['headerNavigationPreview' => true])->render();
        foreach ($properties as $property) {
            $this->assertStringContainsString($property, $stored);
        }

        $change['version'] = $response->getData(true)['data']['dropdown_items'][0]['dropdown_version'];
        $change['config_json']['dropdown']['arrow_color'] = 'url(invalid)';
        $this->assertSame(422, $this->save($this->payload([$change]))->getStatusCode());
        $this->assertSame('#eef2ff', Parent_Menu_FE_Dropdown_Config::firstOrFail()->config_json['dropdown']['arrow_color']);

        $change['config_json']['dropdown']['arrow_color'] = null;
        $change['config_json']['dropdown']['arrow_border_color'] = null;
        $change['config_json']['dropdown']['arrow_border_width'] = 0;
        $response = $this->save($this->payload([$change]));
        $this->assertSame(200, $response->getStatusCode());
        $reset = $response->getData(true)['data']['dropdown_items'][0]['dropdown_config']['config_json']['dropdown'];
        $this->assertNull($reset['arrow_color']);
        $this->assertNull($reset['arrow_border_color']);
        $this->assertSame(0, $reset['arrow_border_width']);
    }

    public function test_dropdown_colors_apply_per_parent_in_preview_save_reload_and_reset(): void
    {
        DB::table('menu_fe_submenu_json')->insert(['parent_code' => 'plain', 'menu_vars' => json_encode([
            ['submenu_name' => 'More', 'submenu_link' => '/more'],
        ], JSON_THROW_ON_ERROR)]);
        $about = $this->dropdown('about', '');
        $about['mega_layout'] = 'featured';
        $about['config_json']['styles'] = [
            'panel' => ['background' => '#203344', 'border' => '#bbccdd', 'border_width' => 0, 'radius' => 16, 'shadow' => 'none'],
            'item' => ['hover' => ['title' => '#ddffaa', 'description' => '#ccccff', 'icon_background' => 'transparent']],
            'featured' => ['normal' => ['background' => '#fdf3ee'], 'active' => ['icon' => '#4400ff']],
        ];
        $plain = $this->dropdown('plain', '');
        $plain['dropdown_type'] = 'bootstrap';
        $plain['config_json']['styles'] = ['item' => ['focus' => ['background' => '#2781ee']]];
        $payload = $this->payload([$about, $plain]);
        $draft = $this->controller->previewHeader($this->request('preview-header', $payload))->getContent();
        $this->assertDatabaseCount('menu_fe_parentmenu_dropdown_configs', 0);
        $response = $this->save(['payload' => json_encode($payload, JSON_THROW_ON_ERROR)]);
        $this->assertSame(200, $response->getStatusCode(), $response->getContent());
        $catalog = $this->controller->previewData()->getData(true)['data'];
        $this->assertEquals($about['config_json']['styles'], $catalog[0]['dropdown_config']['config_json']['styles']);
        $this->assertEquals($plain['config_json']['styles'], $catalog[1]['dropdown_config']['config_json']['styles']);
        foreach ([$draft, view('themes.partials.frontend_menu_dropdown')->render()] as $html) {
            $doc = new \DOMDocument();
            $doc->loadHTML($html, LIBXML_NOERROR | LIBXML_NOWARNING);
            $xpath = new \DOMXPath($doc);
            $mega = $xpath->evaluate('string(//*[@data-frontend-menu-parent="about"]//div[contains(@class,"ph-fe-mega-menu")]/@style)');
            $featured = $xpath->evaluate('string(//a[contains(@class,"ph-fe-featured-menu-item")]/@style)');
            $bootstrap = $xpath->evaluate('string(//*[@data-frontend-menu-parent="plain"]//ul/@style)');
            $this->assertStringContainsString('--ph-fe-dropdown-panel-background: #203344;', $mega);
            $this->assertStringContainsString('--ph-fe-dropdown-panel-border-width: 0px;', $mega);
            $this->assertStringContainsString('--ph-fe-dropdown-panel-shadow: none;', $mega);
            $this->assertStringContainsString('--ph-fe-item-hover-title: #ddffaa;', $mega);
            $this->assertStringContainsString('--ph-fe-item-normal-background: #fdf3ee;', $featured);
            $this->assertStringContainsString('--ph-fe-item-active-icon: #4400ff;', $featured);
            $this->assertStringContainsString('--ph-fe-item-focus-background: #2781ee;', $bootstrap);
            $this->assertStringNotContainsString('#203344', $bootstrap);
            $this->assertStringNotContainsString('#2781ee', $mega);
        }
        $about['version'] = $catalog[0]['dropdown_version'];
        $about['config_json']['styles'] = [];
        $this->assertSame(200, $this->save($this->payload([$about]))->getStatusCode());
        $this->assertArrayNotHasKey('styles', Parent_Menu_FE_Dropdown_Config::where('parent_code', 'about')->firstOrFail()->config_json);
        $this->assertEquals($plain['config_json']['styles'], Parent_Menu_FE_Dropdown_Config::where('parent_code', 'plain')->firstOrFail()->config_json['styles']);
    }

    public function test_invalid_dropdown_styles_are_rejected_without_writing(): void
    {
        $change = $this->dropdown('about', '');
        foreach ([
            ['panel' => ['background' => 'url(x)']], ['panel' => ['shadow' => 'x']], ['panel' => ['radius' => -1]],
            ['item' => ['normal' => ['icon' => 'red; display:none']]], ['featured' => ['active' => ['unknown' => '#123456']]],
            ['item' => ['other' => ['title' => '#eeeeee']]], ['featured' => 'invalid'],
        ] as $invalid) {
            $change['config_json']['styles'] = $invalid;
            $this->assertSame(422, $this->save($this->payload([$change]))->getStatusCode());
        }
        $this->assertDatabaseCount('menu_fe_parentmenu_dropdown_configs', 0);
    }

    public function test_all_bootstrap_models_preview_and_persist_for_the_selected_parent(): void
    {
        DB::table('menu_fe_submenu_json')->insert(['parent_code' => 'plain', 'menu_vars' => json_encode([
            ['submenu_name' => 'Contact', 'submenu_link' => '/contact'],
        ], JSON_THROW_ON_ERROR)]);
        $about = $this->dropdown('about', '');
        $plain = $this->dropdown('plain', '');
        $about['dropdown_type'] = $plain['dropdown_type'] = 'bootstrap';
        $first = $this->save($this->payload([$about, $plain]));
        $this->assertSame(200, $first->getStatusCode());
        $this->assertSame('classic', $first->getData(true)['data']['dropdown_items'][0]['dropdown_config']['config_json']['bootstrap']['model']);
        $about['version'] = $first->getData(true)['data']['dropdown_items'][0]['dropdown_version'];

        $renderer = static function (string $html): \DOMXPath {
            $document = new \DOMDocument();
            $document->loadHTML($html, LIBXML_NOERROR | LIBXML_NOWARNING);

            return new \DOMXPath($document);
        };
        foreach (['compact', 'soft-square', 'rounded', 'divided', 'pill'] as $model) {
            $about['config_json']['bootstrap']['model'] = $model;
            $draft = $this->controller->previewHeader($this->request('preview-header', $this->payload([$about])))->getContent();
            $draftRender = $renderer($draft);
            $this->assertSame($model, $draftRender->evaluate('string(//*[@data-frontend-menu-parent="about"]//ul/@data-dropdown-model)'));
            $this->assertSame('classic', $draftRender->evaluate('string(//*[@data-frontend-menu-parent="plain"]//ul/@data-dropdown-model)'));
            $current = Parent_Menu_FE_Dropdown_Config::where('parent_code', 'about')->firstOrFail();
            $this->assertNotSame($model, $current->config_json['bootstrap']['model']);

            $saved = $this->save($this->payload([$about]));
            $this->assertSame(200, $saved->getStatusCode());
            $this->assertSame($model, $current->fresh()->config_json['bootstrap']['model']);
            $stored = $renderer(view('themes.partials.frontend_menu_dropdown', ['headerNavigationPreview' => true])->render());
            $this->assertSame($model, $stored->evaluate('string(//*[@data-frontend-menu-parent="about"]//ul/@data-dropdown-model)'));
            $this->assertSame('classic', $stored->evaluate('string(//*[@data-frontend-menu-parent="plain"]//ul/@data-dropdown-model)'));
            $this->assertSame(url('/team'), $stored->evaluate('string(//*[@data-frontend-menu-parent="about"]//ul//a/@href)'));
            $about['version'] = $saved->getData(true)['data']['dropdown_items'][0]['dropdown_version'];
        }

        $about['config_json']['bootstrap']['model'] = 'unknown';
        $this->assertSame(422, $this->save($this->payload([$about]))->getStatusCode());
        $this->assertSame('pill', Parent_Menu_FE_Dropdown_Config::where('parent_code', 'about')->firstOrFail()->config_json['bootstrap']['model']);
    }

    public function test_bootstrap_spacing_previews_persists_and_can_be_reset(): void
    {
        $change = $this->dropdown('about', '');
        $change['dropdown_type'] = 'bootstrap';
        $change['config_json']['bootstrap'] = [
            'model' => 'divided',
            'spacing' => [
                'panel_padding' => ['top' => 0, 'right' => 12.5, 'unit' => 'rem'],
                'panel_margin' => ['left' => 9],
                'item_padding' => ['bottom' => 7],
                'item_margin' => ['top' => 5],
                'divider_margin' => ['right' => 6],
            ],
        ];

        $draft = $this->controller->previewHeader($this->request('preview-header', $this->payload([$change])))->getContent();
        $this->assertDatabaseMissing(new Parent_Menu_FE_Dropdown_Config, ['parent_code' => 'about']);
        $expectedStyles = [
            '--ph-fe-bootstrap-panel-padding-top: 0px;',
            '--ph-fe-bootstrap-panel-padding-right: 12.5px;',
            '--ph-fe-bootstrap-panel-margin-left: 9px;',
            '--ph-fe-bootstrap-item-padding-bottom: 7px;',
            '--ph-fe-bootstrap-item-margin-top: 5px;',
            '--ph-fe-bootstrap-divider-margin-right: 6px;',
        ];
        foreach ($expectedStyles as $style) {
            $this->assertStringContainsString($style, $draft);
        }

        $saved = $this->save($this->payload([$change]));
        $this->assertSame(200, $saved->getStatusCode());
        $stored = Parent_Menu_FE_Dropdown_Config::where('parent_code', 'about')->firstOrFail();
        $this->assertSame($change['config_json']['bootstrap']['spacing'], $stored->config_json['bootstrap']['spacing']);
        $storedRender = view('themes.partials.frontend_menu_dropdown', ['headerNavigationPreview' => true])->render();
        foreach ($expectedStyles as $style) {
            $this->assertStringContainsString($style, $storedRender);
        }

        $change['version'] = $saved->getData(true)['data']['dropdown_items'][0]['dropdown_version'];
        $change['config_json']['bootstrap']['spacing']['panel_padding']['right'] = 65;
        $this->assertSame(422, $this->save($this->payload([$change]))->getStatusCode());
        unset($change['config_json']['bootstrap']['spacing']['panel_padding']);
        $reset = $this->save($this->payload([$change]));
        $this->assertSame(200, $reset->getStatusCode());
        $this->assertArrayNotHasKey('panel_padding', $stored->fresh()->config_json['bootstrap']['spacing']);
        $this->assertSame(['top' => 5], $stored->fresh()->config_json['bootstrap']['spacing']['item_margin']);
        $this->assertStringNotContainsString($expectedStyles[0], view('themes.partials.frontend_menu_dropdown', ['headerNavigationPreview' => true])->render());

        $change['version'] = $reset->getData(true)['data']['dropdown_items'][0]['dropdown_version'];
        $change['config_json']['bootstrap']['spacing'] = [];
        $this->assertSame(200, $this->save($this->payload([$change]))->getStatusCode());
        $this->assertArrayNotHasKey('spacing', $stored->fresh()->config_json['bootstrap']);
    }

    public function test_legacy_dropdown_update_keeps_the_model_and_spacing_when_omitted(): void
    {
        $change = $this->dropdown('about', '');
        $change['dropdown_type'] = 'bootstrap';
        $change['config_json']['bootstrap']['model'] = 'rounded';
        $change['config_json']['bootstrap']['spacing'] = ['item_padding' => ['top' => 0, 'bottom' => 8]];
        $change['config_json']['bootstrap']['spacing_link_modes'] = ['item_padding' => 'pairs'];
        $change['config_json']['styles'] = ['panel' => ['background' => '#102030']];
        $this->assertSame(200, $this->save($this->payload([$change]))->getStatusCode());

        $legacy = new Awesome_Admin_Menu_FE_Controller(new class extends Account {
            public function isAdmin(): bool
            {
                return true;
            }
        });
        $response = $legacy->update_parentmenu_dropdown(Request::create(
            '/awesome_admin/menu/fe/update_parentmenu/dropdown',
            'POST',
            ['parent_code' => 'about', 'dropdown_type' => 'bootstrap', 'config_json' => '{"bootstrap":{"width":280,"spacing_link_modes":{"item_padding":"vertical"}}}'],
        ));

        $this->assertSame(200, $response->getStatusCode());
        $config = Parent_Menu_FE_Dropdown_Config::where('parent_code', 'about')->firstOrFail()->config_json;
        $this->assertSame('rounded', $config['bootstrap']['model']);
        $this->assertSame(280, $config['bootstrap']['width']);
        $this->assertSame($change['config_json']['bootstrap']['spacing'], $config['bootstrap']['spacing']);
        $this->assertSame(['item_padding' => 'pairs'], $config['bootstrap']['spacing_link_modes'] ?? []);
        $this->assertSame($change['config_json']['styles'], $config['styles']);
    }

    public function test_spacing_link_modes_persist_independently_of_spacing_values(): void
    {
        $change = $this->dropdown('about', '');
        $change['dropdown_type'] = 'bootstrap';
        $spacing = ['item_padding' => ['top' => 16, 'right' => 24, 'bottom' => 16, 'left' => 24]];
        $modes = ['panel_padding' => 'vertical', 'panel_margin' => 'horizontal', 'item_padding' => 'pairs', 'item_margin' => 'none'];
        $change['config_json']['bootstrap'] = [
            'model' => 'divided',
            'spacing' => $spacing,
            'spacing_link_modes' => $modes + ['divider_margin' => 'all'],
        ];

        $saved = $this->save($this->payload([$change]));
        $this->assertSame(200, $saved->getStatusCode());
        $stored = Parent_Menu_FE_Dropdown_Config::where('parent_code', 'about')->firstOrFail();
        $this->assertSame($modes, $stored->config_json['bootstrap']['spacing_link_modes'] ?? []);
        $this->assertSame($spacing, $stored->config_json['bootstrap']['spacing']);

        $catalog = $this->controller->previewData()->getData(true)['data'][0];
        $this->assertSame($modes, $catalog['dropdown_config']['config_json']['bootstrap']['spacing_link_modes']);
        $change['version'] = $catalog['dropdown_version'];
        $change['config_json'] = ['bootstrap' => ['spacing_link_modes' => ['item_padding' => 'all']]];
        $updated = $this->save($this->payload([$change]));
        $this->assertSame(200, $updated->getStatusCode());
        unset($modes['item_padding']);
        $this->assertSame($modes, $stored->fresh()->config_json['bootstrap']['spacing_link_modes']);
        $this->assertSame($spacing, $stored->fresh()->config_json['bootstrap']['spacing']);

        $change['version'] = $updated->getData(true)['data']['dropdown_items'][0]['dropdown_version'];
        foreach ([['item_padding' => 'invalid'], ['unknown' => 'pairs']] as $invalidModes) {
            $change['config_json']['bootstrap']['spacing_link_modes'] = $invalidModes;
            $this->assertSame(422, $this->save($this->payload([$change]))->getStatusCode());
        }
        $this->assertSame($modes, $stored->fresh()->config_json['bootstrap']['spacing_link_modes']);
    }

    public function test_multipart_save_keeps_normalized_versions_and_replaces_icons_after_commit(): void
    {
        $first = $this->save([
            'payload' => json_encode($this->payload([$this->dropdown('about', 'upload_file')]), JSON_THROW_ON_ERROR),
        ], ['dropdown_icons' => [0 => $this->image()]]);
        $this->assertSame(200, $first->getStatusCode());
        $item = $first->getData(true)['data']['dropdown_items'][0];
        $version = $item['dropdown_version'];
        $this->assertNotEmpty($version);
        $config = $item['dropdown_config']['config_json'];
        $this->assertSame(['margin_top' => 'em', 'width' => 'pt'], $config['units']);
        $this->assertSame(12.5, $config['dropdown']['margin_top']);
        $this->assertSame(760, $config['dropdown']['width']);
        $this->assertSame('88.25px', $first->getData(true)['data']['config_json']['sizing']['height']);
        $oldImage = 'icons/dropdown_toggle/'.$config['dropdown']['toggle_icon_path'];
        Storage::disk('public')->assertExists($oldImage);

        $second = $this->save($this->payload([$this->dropdown('about', 'custom_input', $version)]));
        $this->assertSame(200, $second->getStatusCode());
        $item = $second->getData(true)['data']['dropdown_items'][0];
        $this->assertNotSame($version, $item['dropdown_version']);
        $this->assertSame('<i class="fas fa-angle-down"></i>', $item['toggle_icon_html']);
        Storage::disk('public')->assertMissing($oldImage);
    }

    public function test_invalid_and_conflicting_changes_cannot_leave_a_partial_save(): void
    {
        $first = $this->save($this->payload([$this->dropdown('about', 'custom_input')]));
        $this->assertSame(200, $first->getStatusCode());
        $this->assertDatabaseCount('menu_fe_parentmenu_dropdown_configs', 1);

        $payload = $this->payload([$this->dropdown('plain', ''), $this->dropdown('about', '')]);
        $payload['config_json']['sizing']['height'] = '104px';
        $this->assertSame(409, $this->save($payload)->getStatusCode());
        $this->assertDatabaseCount('menu_fe_parentmenu_dropdown_configs', 1);
        $saved = DB::table('header_navigation_settings')->value('config_json');
        $this->assertSame('88.25px', json_decode($saved, true, 512, JSON_THROW_ON_ERROR)['sizing']['height']);

        $this->assertSame(422, $this->save($this->payload([$this->dropdown('missing', '')]))->getStatusCode());
        $badPreview = $this->dropdown('plain', 'upload_file') + ['icon_preview' => 'data:image/gif;base64,R0lGODlhAQABAIAAA'];
        $this->assertSame(422, $this->save($this->payload([$badPreview]))->getStatusCode());
        $this->assertSame(422, $this->save(['payload' => '{'])->getStatusCode());
        $badField = $this->dropdown('plain', '');
        $badField['config_json']['dropdown']['margin_top'] = ['incorrect'];
        $this->assertSame(422, $this->save($this->payload([$badField]))->getStatusCode());
        $invalidImage = UploadedFile::fake()->createWithContent('not-an-image.png', 'this is not an image');
        $this->assertSame(422, $this->save($this->payload([$this->dropdown('plain', 'upload_file')]), ['dropdown_icons' => [0 => $invalidImage]])->getStatusCode());
        $this->assertDatabaseCount('menu_fe_parentmenu_dropdown_configs', 1);
        $this->assertSame('custom_input', Parent_Menu_FE_Dropdown_Config::firstOrFail()->config_json['dropdown']['toggle_icon_type']);
    }

    public function test_failed_database_write_discards_new_icons_and_preserves_old_icon(): void
    {
        $first = $this->save($this->payload([$this->dropdown('about', 'upload_file')]), ['dropdown_icons' => [0 => $this->image()]]);
        $this->assertSame(200, $first->getStatusCode());
        $item = $first->getData(true)['data']['dropdown_items'][0];
        $oldImage = 'icons/dropdown_toggle/'.$item['dropdown_config']['config_json']['dropdown']['toggle_icon_path'];

        DB::unprepared("CREATE TRIGGER reject_plain_dropdown BEFORE INSERT ON menu_fe_parentmenu_dropdown_configs WHEN NEW.parent_code = 'plain' BEGIN SELECT RAISE(ABORT, 'test write failure'); END");
        $payload = $this->payload([$this->dropdown('about', 'upload_file', $item['dropdown_version']), $this->dropdown('plain', '')]);
        $response = $this->save($payload, ['dropdown_icons' => [0 => $this->image()]]);
        $this->assertSame(500, $response->getStatusCode());
        $this->assertDatabaseCount('menu_fe_parentmenu_dropdown_configs', 1);
        $this->assertSame($item['dropdown_version'], $this->controller->previewData()->getData(true)['data'][0]['dropdown_version']);
        $this->assertSame([$oldImage], Storage::disk('public')->allFiles());
    }

    private function dropdown(string $parent, string $iconType, ?string $version = null): array
    {
        return [
            'parent_code' => $parent,
            'version' => $version,
            'dropdown_type' => 'mega',
            'mega_layout' => 'cards',
            'config_json' => [
                'dropdown' => [
                    'margin_top' => 12.5,
                    'toggle_icon_type' => $iconType,
                    'toggle_icon_custom' => '<i class="fas fa-angle-down" data-extra="discard"></i>',
                ],
                'units' => ['margin_top' => 'em', 'width' => 'pt', 'arrow_size' => 'px'],
            ],
        ];
    }

    public function test_responsive_design_round_trip_preview_reset_and_validation(): void
    {
        $change = $this->dropdown('about', '');
        $change['config_json']['responsive'] = ['mobile' => ['mode' => 'grid', 'columns' => 2, 'description' => 'hide']];
        $payload = $this->payload([$change]);
        $design = [
            'breakpoints' => ['desktop' => 1280, 'mobile' => 768],
            'mobile' => ['container' => ['normal' => ['height' => 56, 'margin_top' => 0]]],
            'desktop' => ['links' => ['normal' => ['font_size' => 16], 'scrolled_focus' => ['color' => '#ffffff']]],
        ];
        $payload['config_json']['design'] = $design;
        $html = $this->controller->previewHeader($this->request('preview-header', $payload))->getContent();
        $this->assertSame(0, DB::table('header_navigation_settings')->count());
        $this->assertSame(200, $this->save($payload)->getStatusCode());
        $this->assertEquals($design, FrontendHeaderNavigationConfigNormalizer::current()['config_json']['design']);
        foreach ([$html, view('themes.partials.frontend_menu_dropdown')->render()] as $rendered) {
            $this->assertStringContainsString('data-nav-design=', $rendered);
            $this->assertStringContainsString('data-nav-responsive=', $rendered);
            $this->assertStringContainsString('1279.98px', $rendered);
        }
        $change['version'] = \App\Support\FrontendMenuBuilder::items()[0]['dropdown_version'];
        $change['config_json']['responsive'] = [];
        $this->assertSame(200, $this->save($this->payload([$change]))->getStatusCode());
        $this->assertArrayNotHasKey('responsive', \App\Support\FrontendMenuBuilder::items()[0]['dropdown_config']['config_json']);
        foreach ([
            ['breakpoints' => ['mobile' => 999, 'desktop' => 900]],
            ['desktop' => ['group' => ['normal' => ['color' => 'red;position:fixed']]]],
            ['tablet' => ['brand' => ['normal' => ['logo' => '//example.com/logo.svg']]]],
        ] as $invalid) {
            $bad = $this->payload([]);
            $bad['config_json']['design'] = $invalid;
            $this->assertSame(422, $this->save($bad)->getStatusCode());
        }
    }

    public function test_submenu_list_uses_current_parent_label_without_mutating_groups(): void
    {
        $menu = new Awesome_Admin_Menu_FE_Controller(new class extends Account {
            public function isAdmin(): bool { return true; }
        });
        $original = DB::table('menu_fe_submenu_json')->first();
        $this->assertSame('About Us', $menu->listDataSubmenu()->getData()->data[0]->parent_name);
        $this->assertEquals($original, DB::table('menu_fe_submenu_json')->first());
    }

    public function test_stale_header_edit_cannot_overwrite_a_newer_save(): void
    {
        $data = $this->payload([]);
        $this->assertSame(200, $this->save($data)->getStatusCode());
        $data['header_version'] = str_repeat('0', 64);
        $data['config_json']['sizing']['height'] = '51px';
        $this->assertSame(409, $this->save($data)->getStatusCode());
        $this->assertSame('88.25px', FrontendHeaderNavigationConfigNormalizer::current()['config_json']['sizing']['height']);
    }

    private function payload(array $changes): array
    {
        $config = FrontendHeaderNavigationConfigNormalizer::defaultConfig();
        $config['sizing']['height'] = '88.25px';
        return ['is_active' => true, 'config_json' => $config, 'dropdown_changes' => $changes];
    }

    private function request(string $endpoint, array $data, array $files = []): HeaderNavigationRequest
    {
        $path = '/awesome_admin/header-navigation'.($endpoint === '' ? '' : '/'.$endpoint);
        $request = HeaderNavigationRequest::create($path, 'POST', $data, [], $files);
        $request->setContainer($this->app)->setRedirector($this->app->make('redirect'));
        $request->validateResolved();
        return $request;
    }

    private function save(array $data, array $files = [])
    {
        try {
            return $this->controller->update($this->request('', $data, $files));
        } catch (HttpResponseException $exception) {
            return $exception->getResponse();
        }
    }

    private function image(): UploadedFile
    {
        return UploadedFile::fake()->createWithContent('caret.png', base64_decode(self::PNG, true));
    }
}
