<?php

use App\Models\Awesome_Admin\Account;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

$root = dirname(__DIR__, 2);
$url = 'http://127.0.0.1:18734';
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($_SERVER['REMOTE_ADDR'] !== '127.0.0.1' || $_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(404);
    return;
}
if (is_string($path) && $path !== '/' && is_file($root.'/public'.$path)) {
    return false;
}
if ($path !== '/awesome_admin/storage' && !str_starts_with((string) $path, '/assets/css/shared/')) {
    http_response_code(404);
    return;
}

require $root.'/vendor/autoload.php';
$app = require $root.'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
config([
    'app.url' => $url,
    'app.asset_url' => null,
    'database.connections.dark_qa' => ['driver' => 'sqlite', 'database' => __DIR__.'/preview.sqlite', 'prefix' => ''],
    'session.driver' => 'array',
    'session.domain' => null,
    'session.secure' => false,
    'view.compiled' => __DIR__.'/compiled',
    'filesystems.disks.public.url' => $url.'/storage',
]);
DB::setDefaultConnection('dark_qa');

if ($path === '/awesome_admin/storage') {
    $theme = DB::table('themes')->where('theme_code', (string) ($_GET['skin'] ?? 'arunika_aurora'))->first();
    if (!$theme || !is_file($root.'/resources/views/themes/'.$theme->theme_foldername.'/cms/'.$theme->theme_cms.'.blade.php')) {
        http_response_code(404);
        return;
    }
    DB::table('theme_settings')->where('id', 1)->update([
        'theme_id' => $theme->id, 'theme_name' => $theme->theme_name, 'theme_code' => $theme->theme_code,
    ]);
    Auth::guard('web')->setUser(Account::query()->with('roles')->findOrFail(1));
}

$app->handleRequest(Request::capture());
