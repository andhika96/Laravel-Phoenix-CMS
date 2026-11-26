<?php

use App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_Header_Navigation_Controller as Controller;
use App\Http\Requests\Awesome_Admin\HeaderNavigationRequest;
use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Header_Navigation_Setting;
use App\Support\FrontendHeaderNavigationConfigNormalizer as Config;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Role;

$root = dirname(__DIR__, 2);
putenv('APP_ENV=testing');
putenv('APP_URL=https://laravel-13-phoenix.aruna');
putenv('APP_CONFIG_CACHE='.__DIR__.'/isolated-config.php');
putenv('APP_ROUTES_CACHE='.__DIR__.'/isolated-routes.php');
putenv('DB_CONNECTION=sqlite');
putenv('DB_DATABASE=:memory:');
putenv('CACHE_STORE=array');
putenv('SESSION_DRIVER=array');
$bladeCache = __DIR__.'/compiled-views';
if (!is_dir($bladeCache)) mkdir($bladeCache);
putenv('VIEW_COMPILED_PATH='.$bladeCache);

require $root.'/vendor/autoload.php';
$app = require $root.'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
if (DB::getDriverName() !== 'sqlite' || DB::connection()->getDatabaseName() !== ':memory:') {
    throw new RuntimeException('An in-memory SQLite connection is required.');
}
$app->instance('request', Request::create('https://laravel-13-phoenix.aruna/home'));
DB::connection()->getPdo();

foreach ([
    '2024_05_10_022940_create_permission_tables.php',
    '2026_07_05_130500_create_menu_fe_parentmenu_dropdown_configs_table.php',
    '2026_07_10_152700_create_header_navigation_settings_table.php',
] as $migration) {
    (require $root.'/database/migrations/'.$migration)->up();
}
Schema::create('accounts', static function (Blueprint $table) {
    $table->id();
    $table->string('email');
    $table->string('username');
});
Schema::create('site_config', static function (Blueprint $table) {
    $table->id();
    $table->string('site_name');
});
Schema::create('language', static function (Blueprint $table) {
    $table->id();
    $table->string('lang');
    $table->text('lang_to');
    $table->text('lang_from');
});
foreach (['menu_fe_parentmenu_json', 'menu_fe_categorymenu_json', 'menu_fe_submenu_json'] as $menuTable) {
    Schema::create($menuTable, static function (Blueprint $table) {
        $table->id();
        $table->string('menu_page');
        $table->string('parent_code')->nullable();
        $table->text('menu_vars');
    });
}
DB::table('accounts')->insert(['id' => 1, 'email' => 'admin@fixture.test', 'username' => 'Fixture Admin']);
DB::table('site_config')->insert(['id' => 1, 'site_name' => 'Phoenix QA']);
$account = Account::findOrFail(1);
$account->assignRole(Role::findOrCreate('Administrator', 'web'));
Auth::guard('web')->setUser($account);
$controller = new Controller($account);
DB::table('menu_fe_parentmenu_json')->insert([
    'menu_page' => 'awesome_admin',
    'menu_vars' => json_encode([
        ['parent_name' => 'Home', 'parent_link' => '/home', 'parent_code' => 'home'],
        ['parent_name' => 'Plain menu', 'parent_link' => '/article', 'parent_code' => 'plain'],
        ['parent_name' => 'Bootstrap menu', 'parent_link' => '#', 'parent_code' => 'bootstrap'],
        ['parent_name' => 'Mega menu', 'parent_link' => '#', 'parent_code' => 'mega'],
    ], JSON_THROW_ON_ERROR),
]);
foreach (['bootstrap', 'mega'] as $type) {
    DB::table('menu_fe_parentmenu_dropdown_configs')->insert([
        'menu_page' => 'awesome_admin', 'parent_code' => $type, 'dropdown_type' => $type,
    ]);
    DB::table('menu_fe_submenu_json')->insert([
        'menu_page' => 'awesome_admin', 'parent_code' => $type,
        'menu_vars' => json_encode([
            ['submenu_name' => ucfirst($type).' child', 'submenu_link' => '/article']
        ], JSON_THROW_ON_ERROR),
    ]);
}

$checks = [];
function check(string $name, bool $pass, mixed $detail = null): void
{
    global $checks;
    $checks[] = ['name' => $name, 'pass' => $pass, 'detail' => $detail];
}
function saveConfig(Controller $controller, array $payload): array
{
    $request = HeaderNavigationRequest::create('/awesome_admin/header-navigation', 'POST', $payload);
    $request->setContainer(app())->setRedirector(app('redirect'));
    try {
        $request->validateResolved();
        $response = $controller->update($request);
    } catch (HttpResponseException $error) {
        $response = $error->getResponse();
    }
    return ['status' => $response->getStatusCode(), 'json' => $response->getData(true)];
}
function boxProfile(array $edges): array
{
    return array_combine(['top', 'right', 'bottom', 'left'], $edges) + ['unit' => 'px', 'linked' => false];
}
function renderHeaderFixture(string $name): void
{
    $html = view('themes.partials.frontend_menu_dropdown')->render();
    file_put_contents(__DIR__.'/fixture-'.$name.'.html', $html);
}

$invalid = saveConfig($controller, ['is_active' => true, 'config_json' => ['layout' => []]]);
check('Missing sections fail validation', $invalid['status'] === 422 && Header_Navigation_Setting::count() === 0, $invalid['status']);
$preview = $controller->previewData()->getData(true);
check('Preview reports Bootstrap and Mega dropdown metadata', $preview['success']
    && array_column($preview['data'], 'dropdown_type') === ['none', 'none', 'bootstrap', 'mega']
    && array_column($preview['data'], 'has_dropdown') === [false, false, true, true]);

$payloadPath = __DIR__.'/02-payload.json';
if (is_file($payloadPath)) {
    $captured = json_decode(file_get_contents($payloadPath), true, 512, JSON_THROW_ON_ERROR);
    $reply = saveConfig($controller, $captured);
    $state = Config::current();
    check('Actual browser payload survives save and reload in the current controller', $reply['status'] === 200
        && $state['is_active'] === $captured['is_active']
        && $state['config_json'] === Config::normalize($captured['config_json'])
        && $state['config_json'] === $controller->index()->getData()['config']);
}

$config = Config::defaultConfig();
$config['layout']['container'] = 'fluid';
$config['layout']['background_follows_container'] = true;
$config['behavior']['animate_on_scroll'] = true;
$config['behavior']['uses_scrolled_background'] = true;
$config['colors']['header_background'] = '#aabbcc';
$config['colors']['scrolled_background'] = '#112233';
$config['colors']['link_active'] = '#e02540';
$config['colors']['link_active_border'] = '#df3040';
$config['effects']['link_shadow'] = ['enabled' => true, 'x' => '1px', 'y' => '2px', 'blur' => '4px', 'spread' => '0px', 'color' => '#11111166', 'inset' => false];
$config['sizing']['height'] = '92px';
$config['sizing']['container_margin']['responsive'] = [
    'all' => boxProfile(['0px', '0px', '0px', '0px']),
    'desktop' => boxProfile(['24px', '32px', '16px', '48px']),
    'tablet' => boxProfile(['17px', '28px', '11px', '45px']),
    'mobile' => boxProfile(['12px', '16px', '8px', '24px']),
];
$config['sizing']['header_radius']['responsive']['mobile'] = boxProfile(['3px', '4px', '5px', '6px']);
$config['sizing']['header_padding']['responsive']['mobile'] = boxProfile(['1px', '2px', '3px', '4px']);
$config['sizing']['link_radius']['responsive']['mobile'] = boxProfile(['7px', '8px', '9px', '10px']);

foreach (['stay', 'fixed', 'sticky'] as $mode) {
    $config['behavior']['position'] = $mode;
    $saved = saveConfig($controller, ['is_active' => true, 'config_json' => $config]);
    $current = Config::current();
    $editorView = $controller->index()->getData();
    check(ucfirst($mode).' persists and is passed to editor and frontend', $saved['status'] === 200
        && $current['config_json']['behavior']['position'] === $mode
        && $current['config_json'] === $editorView['config'] && Header_Navigation_Setting::count() === 1);
    renderHeaderFixture($mode);
}
check('Device profile survives persistence for all four controls', Config::cssVariables(Config::current()['config_json'], 'mobile')['--ph-fe-container-margin-top'] === '12px'
    && Config::cssVariables(Config::current()['config_json'], 'mobile')['--ph-fe-header-radius'] === '3px 4px 5px 6px'
    && Config::cssVariables(Config::current()['config_json'], 'mobile')['--ph-fe-header-padding'] === '1px 2px 3px 4px'
    && Config::cssVariables(Config::current()['config_json'], 'mobile')['--ph-fe-link-radius'] === '7px 8px 9px 10px');

$layoutConfig = $config;
$layoutConfig['layout']['container'] = 'container';
$layoutConfig['layout']['logo_position'] = 'center';
$layoutConfig['layout']['menu_position'] = 'center';
$layoutConfig['layout']['logo_between_menu'] = true;
$layoutConfig['sizing']['link_shape'] = 'leaf';
$layoutConfig['sizing']['leaf_direction'] = 'reverse';
$layoutConfig['sizing']['link_radius']['responsive']['desktop'] = boxProfile(['4px', '20px', '4px', '20px']);
saveConfig($controller, ['is_active' => true, 'config_json' => $layoutConfig]);
renderHeaderFixture('center-split');

$config['sizing']['container_margin']['responsive']['desktop'] = boxProfile(['24px', '40px', '16px', '40px']);
saveConfig($controller, ['is_active' => true, 'config_json' => $config]);
renderHeaderFixture('equal-margin');

$config['colors']['scrolled_background'] = '#11223300';
saveConfig($controller, ['is_active' => true, 'config_json' => $config]);
renderHeaderFixture('zero-alpha');

$percentConfig = $config;
$percentConfig['sizing']['height'] = '12%';
saveConfig($controller, ['is_active' => true, 'config_json' => $percentConfig]);
renderHeaderFixture('percentage');

$config['sizing']['height'] = '6rem';
$config['behavior']['position'] = 'stay';
$config['behavior']['animate_on_scroll'] = false;
$config['behavior']['transparent_before_scroll'] = true;
$reply = saveConfig($controller, ['is_active' => true, 'config_json' => $config]);
$current = Config::current();
check('Height 6rem round-trips as entered', $current['config_json']['sizing']['height'] === '6rem',
    ['sent' => '6rem', 'saved' => $current['config_json']['sizing']['height'], 'status' => $reply['status']]);
renderHeaderFixture('stay-transparent');

$reply = saveConfig($controller, ['is_active' => false, 'config_json' => $config]);
check('Activation off persists and disables custom rendering', $reply['status'] === 200 && !Config::current()['is_active']
    && $controller->index()->getData()['is_active'] === false
    && !str_contains(view('themes.partials.frontend_menu_dropdown')->render(), 'data-header-navigation="active"'));
renderHeaderFixture('inactive');

$captured = json_decode(file_get_contents(__DIR__.'/sticky-payload.json'), true, 512, JSON_THROW_ON_ERROR);
$saved = saveConfig($controller, $captured);
$current = $controller->index()->getData()['config'];
$scrolledMobile = Config::cssVariables($current, 'mobile');
check('Editor sticky settings persist and reload from the database', $saved['status'] === 200
    && $current === Config::current()['config_json']
    && $current['behavior']['sticky_offset_top'] === '12px'
    && $scrolledMobile['--ph-fe-container-margin-top'] === '12px'
    && $scrolledMobile['--ph-fe-container-margin-after-scroll-top'] === '3px');
file_put_contents(__DIR__.'/editor-roundtrip.json', json_encode($current, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR)."\n");

foreach (['sticky', 'fixed', 'stay'] as $mode) {
    $variant = $current;
    $variant['behavior']['position'] = $mode;
    saveConfig($controller, ['is_active' => true, 'config_json' => $variant]);
    renderHeaderFixture('offset-'.$mode);
}
$variant['behavior']['position'] = 'sticky';
$variant['sizing']['container_margin_after_scroll'] = null;
$saved = saveConfig($controller, ['is_active' => true, 'config_json' => $variant]);
check('Switching the override off persists the initial margin inheritance', $saved['status'] === 200
    && Config::current()['config_json']['sizing']['container_margin_after_scroll'] === null);
renderHeaderFixture('offset-inherited');

file_put_contents(__DIR__.'/03-isolated-backend.json', json_encode($checks, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR)."\n");
echo json_encode($checks, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR)."\n";
if (in_array(false, array_column($checks, 'pass'), true)) exit(1);
