<?php

use App\Models\Awesome_Admin\Account;
use App\Services\CmsStorage\StorageProfiles;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

$root = dirname(__DIR__, 2);
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$url = 'http://127.0.0.1:18735';
if ($_SERVER['REMOTE_ADDR'] !== '127.0.0.1' || $_SERVER['SERVER_PORT'] !== '18735') {
    http_response_code(404);
    return;
}

$previewAsset = [
    '/__storage_preview/storage-preview.css' => ['storage-preview.css', 'text/css'],
    '/__storage_preview/storage-preview.js' => ['storage-preview.js', 'text/javascript'],
];
if (isset($previewAsset[$path])) {
    [$file, $type] = $previewAsset[$path];
    header('Content-Type: '.$type);
    readfile(__DIR__.'/'.$file);
    return;
}
if (is_string($path) && $path !== '/' && is_file($root.'/public'.$path)) {
    return false;
}
if ($path !== '/storage/avatars/preview-admin.png' && !str_starts_with((string) $path, '/awesome_admin/storage') && !str_starts_with((string) $path, '/assets/css/shared/')) {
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
    'database.connections.revamp_preview' => ['driver' => 'sqlite', 'database' => __DIR__.'/preview.sqlite', 'prefix' => ''],
    'session.driver' => 'file',
    'session.files' => __DIR__.'/sessions',
    'session.cookie' => 'phoenix_storage_preview',
    'session.domain' => null,
    'session.secure' => false,
    'view.compiled' => __DIR__.'/compiled',
    'filesystems.disks.public.root' => __DIR__.'/media/public',
    'filesystems.disks.public.url' => $url.'/storage',
    'filesystems.cms_local_root' => __DIR__.'/media/local',
    'filesystems.disks.s3_minio.endpoint' => 'http://127.0.0.1:18731',
    'filesystems.disks.s3_minio.key' => 'qa-browser-demo',
    'filesystems.disks.s3_minio.secret' => 'qa-browser-demo-only',
]);
DB::setDefaultConnection('revamp_preview');

if (str_starts_with((string) $path, '/awesome_admin/storage')) {
    Auth::guard('web')->setUser(Account::query()->with('roles')->findOrFail(1));
}
if ($path === '/awesome_admin/storage' && ($_GET['layout'] ?? 'preview') !== 'current') {
    $app['view']->addNamespace('storage-preview', __DIR__);
    Route::middleware(['web', 'auth', 'checkSuspended'])->get($path, static function (Request $request, StorageProfiles $profiles) {
        $layout = $request->query('layout', 'operations');
        abort_unless(in_array($layout, ['operations', 'cards', 'tabs'], true), 404);

        return view('storage-preview::storage-preview', ['storage' => $profiles->overview(), 'layout' => $layout]);
    });
}
$app->handleRequest(Request::capture());
