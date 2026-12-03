<?php

use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Site_Config;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;

if (PHP_SAPI !== 'cli-server' || ($_SERVER['REMOTE_ADDR'] ?? null) !== '127.0.0.1') {
    http_response_code(403);
    return;
}

$root = dirname(__DIR__, 3);
$uri = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
if (str_starts_with($uri, '/assets/') && is_file($root.'/public'.$uri)) {
    return false;
}
if (! in_array($_SERVER['REQUEST_METHOD'].' '.$uri, [
    'GET /awesome_admin/config',
    'GET /awesome_admin/config/logo/qa-wordmark.png',
    'GET /awesome_admin/config/logo/qa-icon.png',
    'GET /awesome_admin/header-navigation',
    'GET /awesome_admin/header-navigation/preview-page',
    'GET /awesome_admin/header-navigation/preview-data',
    'POST /awesome_admin/header-navigation/preview-header',
], true)) {
    http_response_code(404);
    return;
}

foreach ([
    'APP_ENV' => 'testing',
    'APP_URL' => 'http://127.0.0.1:18742',
    'APP_KEY' => 'base64:'.base64_encode(str_repeat('q', 32)),
    'APP_CONFIG_CACHE' => __DIR__.'/qa-config.php',
    'DB_CONNECTION' => 'sqlite',
    'DB_DATABASE' => ':memory:',
    'SESSION_DRIVER' => 'file',
    'CACHE_STORE' => 'array',
    'MAIL_MAILER' => 'array',
    'VIEW_COMPILED_PATH' => __DIR__.'/runtime/framework/views',
] as $name => $value) {
    $_ENV[$name] = $_SERVER[$name] = $value;
}

require $root.'/vendor/autoload.php';
$app = require $root.'/bootstrap/app.php';
$app->loadEnvironmentFrom('header-navigation-qa.env');
$app->useStoragePath(__DIR__.'/runtime');
$request = Request::capture();
$app->instance('request', $request);
$kernel = $app->make(Kernel::class);
$kernel->bootstrap();
config(['filesystems.disks.public.root' => __DIR__.'/runtime/public']);

$database = DB::connection();
if ($database->getDriverName() !== 'sqlite' || $database->getDatabaseName() !== ':memory:') {
    throw new RuntimeException('The browser fixture requires SQLite in memory.');
}
$database->unprepared(file_get_contents($root.'/tests/Fixtures/cms.sql'));
foreach ([
    '2024_05_10_022940_create_permission_tables',
    '2026_07_05_130500_create_menu_fe_parentmenu_dropdown_configs_table',
    '2026_07_10_152700_create_header_navigation_settings_table',
    '2026_12_01_000001_add_sidebar_branding_to_site_config_table',
] as $migration) {
    (require $root.'/database/migrations/'.$migration.'.php')->up();
}

$account = Account::findOrFail(1);
$account->assignRole(Role::create(['name' => 'Super Admin', 'guard_name' => 'web']));
Auth::guard('web')->setUser($account);
Site_Config::findOrFail(1)->update([
    'site_name' => 'Phoenix Preview QA',
    'site_brand_logo' => 'qa-wordmark.png',
    'site_logo' => 'qa-icon.png',
]);

$app->handleRequest($request);
