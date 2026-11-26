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
$run = $argv[1] ?? 'final';
$matrix = json_decode(file_get_contents(__DIR__.'/settings-'.$run.'.json'), true, 512, JSON_THROW_ON_ERROR);
if (empty($matrix['samples'])) {
    throw new RuntimeException('The browser matrix has no saved samples.');
}
$invalid = saveConfig($controller, ['is_active' => true, 'config_json' => ['layout' => []]]);
check('Invalid payload is rejected before any write', $invalid['status'] === 422 && Header_Navigation_Setting::count() === 0, $invalid['status']);
$menu = $controller->previewData()->getData(true);
check('The existing Bootstrap and Mega types are available',
    array_column($menu['data'], 'dropdown_type') === ['none', 'none', 'bootstrap', 'mega']
    && array_column($menu['data'], 'has_dropdown') === [false, false, true, true]);

$fixtures = [];
foreach ($matrix['samples'] as $sample) {
    $payload = $sample['payload'];
    $saved = saveConfig($controller, $payload);
    $stored = Config::current();
    $editor = $controller->index()->getData();
    $pass = $saved['status'] === 200
        && $stored['is_active'] === $payload['is_active']
        && $stored['is_active'] === $editor['is_active']
        && $stored['config_json'] === Config::normalize($payload['config_json'])
        && $stored['config_json'] === $editor['config']
        && $stored['config_json'] === $saved['json']['data']['config_json']
        && Header_Navigation_Setting::count() === 1;
    check($sample['name'], $pass, $saved['status']);
    $html = view('themes.partials.frontend_menu_dropdown')->render();
    if (str_contains($html, 'data-header-navigation="active"') !== $payload['is_active']) {
        check($sample['name'].' renders stored activation', false);
    }
    $fixtures[] = ['name' => $sample['name'], 'html' => $html];
}

$result = ['connection' => DB::getDriverName().':'.DB::connection()->getDatabaseName(), 'checks' => $checks, 'fixtures' => $fixtures];
$failed = array_values(array_filter($checks, static fn (array $check): bool => ! $check['pass']));
file_put_contents(__DIR__.'/home-fixtures-'.$run.'.json', json_encode($result, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)."\n");
echo json_encode(['checks' => count($checks), 'fixtures' => count($fixtures), 'failures' => $failed], JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT)."\n";
exit($failed ? 1 : 0);