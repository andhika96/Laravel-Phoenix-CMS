<?php

use App\Models\Awesome_Admin\Account;
use App\Services\CmsStorage\StorageProfiles;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

$root = dirname(__DIR__, 2);
$url = 'http://127.0.0.1:18736';
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if ($_SERVER['REMOTE_ADDR'] !== '127.0.0.1' || $_SERVER['SERVER_PORT'] !== '18736') {
    http_response_code(404);
    return;
}

$assets = [
    '/__storage_ac/ac.css' => ['ac.css', 'text/css'],
    '/__storage_ac/ac.js' => ['ac.js', 'text/javascript'],
];
if (isset($assets[$path])) {
    [$file, $type] = $assets[$path];
    header('Content-Type: '.$type);
    readfile(__DIR__.'/'.$file);
    return;
}
if (is_string($path) && $path !== '/' && is_file($root.'/public'.$path)) {
    return false;
}

$isStorage = preg_match('~\A/awesome_admin/storage(?:/|\z)~', (string) $path);
if (!$isStorage && $path !== '/storage/avatars/preview-admin.png' && !str_starts_with((string) $path, '/assets/css/shared/')) {
    http_response_code(404);
    return;
}

require $root.'/vendor/autoload.php';
$app = require $root.'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
config([
    'app.url' => $url,
    'app.asset_url' => null,
    'app.debug' => false,
    'database.connections.ac_preview' => ['driver' => 'sqlite', 'database' => __DIR__.'/preview.sqlite', 'prefix' => ''],
    'session.driver' => 'file',
    'session.files' => __DIR__.'/sessions',
    'session.cookie' => 'phoenix_storage_ac_preview',
    'session.domain' => null,
    'session.secure' => false,
    'cache.default' => 'array',
    'logging.default' => 'single',
    'logging.channels.single.path' => __DIR__.'/qc/laravel.log',
    'view.compiled' => __DIR__.'/compiled',
    'filesystems.disks.public.root' => __DIR__.'/media/public',
    'filesystems.disks.public.url' => $url.'/storage',
    'filesystems.cms_local_root' => __DIR__.'/media/local',
    'filesystems.disks.s3_minio.endpoint' => 'http://127.0.0.1:18731',
    'filesystems.disks.s3_minio.key' => 'qa-browser-demo',
    'filesystems.disks.s3_minio.secret' => 'qa-browser-demo-only',
]);
DB::setDefaultConnection('ac_preview');

if ($isStorage) {
    Auth::guard('web')->setUser(Account::query()->with('roles')->findOrFail(1));
}
if ($path === '/awesome_admin/storage') {
    $app['view']->addNamespace('ac-preview', __DIR__);
    Route::middleware(['web', 'auth', 'checkSuspended'])->get($path, static function (Request $request, StorageProfiles $profiles) {
        $layout = $request->query('layout', 'connections');
        abort_unless(in_array($layout, ['connections', 'tabs'], true), 404);

        return view('ac-preview::ac', ['storage' => $profiles->overview(), 'layout' => $layout]);
    });
}

$app->handleRequest(Request::capture());
