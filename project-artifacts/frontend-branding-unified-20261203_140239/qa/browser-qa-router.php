<?php

use App\Models\Awesome_Admin\Account;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Role;

if (PHP_SAPI !== 'cli-server' || ($_SERVER['REMOTE_ADDR'] ?? null) !== '127.0.0.1') {
    http_response_code(403);
    return;
}

$root = dirname(__DIR__, 3);
$uri = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$method = $_SERVER['REQUEST_METHOD'];
$public = realpath($root.'/public');
if (str_starts_with($uri, '/assets/') || str_starts_with($uri, '/js/')) {
    $file = realpath($public.$uri);
    if ($file !== false && is_file($file) && str_starts_with($file, $public.DIRECTORY_SEPARATOR)) {
        return false;
    }
}

$admin = in_array($method.' '.$uri, [
    'GET /awesome_admin/config',
    'GET /awesome_admin/config/listdata',
    'GET /awesome_admin/config/listdata/fonts',
    'GET /awesome_admin/config/listdata/filefonts',
    'POST /awesome_admin/config',
    'GET /awesome_admin/header-navigation',
    'GET /awesome_admin/header-navigation/preview-page',
    'GET /awesome_admin/header-navigation/preview-data',
    'POST /awesome_admin/header-navigation/preview-header',
], true);
$publicRoute = in_array($method, ['GET', 'HEAD'], true) && (
    $uri === '/home'
    || preg_match('~\A/storage/site-frontend-logo/[a-z0-9_-]+\.(?:png|jpe?g|webp)\z~i', $uri)
    || preg_match('~\A/assets/css/shared/(?:extending-css-bootstrap-5|phoenix-cms|theme-responsive-typography)\.css\z~', $uri)
);
if (! $admin && ! $publicRoute) {
    http_response_code(404);
    return;
}

$runtime = __DIR__.'/browser-runtime';
$fixtureDb = $runtime.'/site-config-branding.sqlite';
foreach ([
    'APP_ENV' => 'testing',
    'APP_URL' => 'http://127.0.0.1:18746',
    'APP_KEY' => 'base64:'.base64_encode(str_repeat('b', 32)),
    'APP_CONFIG_CACHE' => $runtime.'/unused-config.php',
    'DB_CONNECTION' => 'sqlite',
    'DB_DATABASE' => $fixtureDb,
    'DB_URL' => '',
    'SESSION_DRIVER' => 'file',
    'SESSION_SECURE_COOKIE' => 'false',
    'CACHE_STORE' => 'array',
    'MAIL_MAILER' => 'array',
    'VIEW_COMPILED_PATH' => $runtime.'/storage/framework/views',
] as $name => $value) {
    $_ENV[$name] = $_SERVER[$name] = $value;
}

require $root.'/vendor/autoload.php';
$app = require $root.'/bootstrap/app.php';
$app->loadEnvironmentFrom('frontend-branding-browser-qa.env');
$app->useStoragePath($runtime.'/storage');
$request = Request::capture();
$app->instance('request', $request);
$kernel = $app->make(Kernel::class);
$kernel->bootstrap();

$database = DB::connection();
if ($database->getDriverName() !== 'sqlite' || $database->getDatabaseName() !== $fixtureDb) {
    throw new RuntimeException('Browser QA requires its own SQLite file.');
}

if (! Schema::hasTable('site_config')) {
    $database->unprepared(file_get_contents($root.'/tests/Fixtures/cms.sql'));
    foreach ([
        '2024_05_10_022940_create_permission_tables',
        '2026_07_05_130500_create_menu_fe_parentmenu_dropdown_configs_table',
        '2026_07_10_152700_create_header_navigation_settings_table',
        '2026_12_01_000001_add_sidebar_branding_to_site_config_table',
        '2026_12_03_000001_add_frontend_branding_to_site_config_table',
        '2026_12_03_000002_add_frontend_logo_widths_to_site_config_table',
    ] as $migration) {
        (require $root.'/database/migrations/'.$migration.'.php')->up();
    }

    Account::findOrFail(1)->assignRole(Role::create(['name' => 'Super Admin', 'guard_name' => 'web']));
    DB::table('site_config')->where('id', 1)->update([
        'site_name' => 'LaraPhoenix CMS',
        'site_branding_type' => 'name',
        'site_brand_logo' => 'qa-sidebar-logo.png',
        'site_logo' => 'qa-sidebar-icon.png',
    ]);
    foreach (['qa-sidebar-logo.png', 'qa-sidebar-icon.png'] as $name) {
        Storage::disk('public')->put('site-logo/'.$name, file_get_contents($public.'/assets/logos/laraphoenix_onlybird_colored_2.png'));
    }

    Storage::disk('local')->put('public/fonts/nunito/fonts.css', '');
    DB::table('site_config')->where('id', 1)->update(['font_family' => 'nunito']);

    Schema::create('page_builder', static function (Blueprint $table): void {
        $table->id();
        $table->string('uri');
        $table->string('status');
        $table->string('editor_version');
        $table->text('vars');
    });
    DB::table('page_builder')->insert(['uri' => 'home', 'status' => 'publish', 'editor_version' => '2.4', 'vars' => '[]']);
}

if ($admin) {
    Auth::guard('web')->setUser(Account::findOrFail(1));
}

$app->handleRequest($request);
