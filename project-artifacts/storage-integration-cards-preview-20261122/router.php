<?php

use App\Models\Awesome_Admin\Account;
use App\Services\CmsStorage\StorageProfiles;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

$port = '18737';
$url = 'http://127.0.0.1:'.$port;
$root = dirname(__DIR__, 2);
$path = (string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if ($_SERVER['REMOTE_ADDR'] !== '127.0.0.1' || $_SERVER['SERVER_PORT'] !== $port) {
    http_response_code(404);
    return;
}

$assets = [
    '/__storage_cards/cards.css' => ['cards.css', 'text/css'],
    '/__storage_cards/cards.js' => ['cards.js', 'text/javascript'],
];
if (isset($assets[$path])) {
    [$file, $type] = $assets[$path];
    header('Content-Type: '.$type);
    readfile(__DIR__.'/'.$file);
    return;
}

$public = $root.DIRECTORY_SEPARATOR.'public';
$staticFile = realpath($public.$path);
if ($staticFile && str_starts_with($staticFile, $public.DIRECTORY_SEPARATOR) && is_file($staticFile)
    && preg_match('~\.(?:css|js|ico|svg|webp|png|jpe?g|gif|woff2?|ttf)$~iD', $staticFile)) {
    return false;
}

$isStorage = preg_match('~\A/awesome_admin/storage(?:/|\z)~', $path);
if (!$isStorage && $path !== '/storage/avatars/preview-admin.png' && !str_starts_with($path, '/assets/css/shared/')) {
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
    'database.connections.cards_preview' => ['driver' => 'sqlite', 'database' => __DIR__.'/preview.sqlite', 'prefix' => ''],
    'session.driver' => 'file',
    'session.files' => __DIR__.'/sessions',
    'session.cookie' => 'phoenix_storage_cards_preview',
    'session.domain' => null,
    'session.secure' => false,
    'cache.default' => 'array',
    'logging.default' => 'single',
    'logging.channels.single.path' => __DIR__.'/qc/laravel.log',
    'view.compiled' => __DIR__.'/compiled',
    'filesystems.disks.public.root' => __DIR__.'/media/public',
    'filesystems.disks.public.url' => $url.'/storage',
    'filesystems.cms_local_root' => __DIR__.'/media/local',
]);
foreach (['s3', 's3_r2', 's3_do', 's3_b2', 's3_idcloudhost', 's3_minio'] as $disk) {
    config(['filesystems.disks.'.$disk => [
        'driver' => 's3',
        'endpoint' => 'http://127.0.0.1:18731',
        'use_path_style_endpoint' => true,
        'key' => 'qa-browser-demo',
        'secret' => 'qa-browser-demo-only',
    ]]);
}
DB::setDefaultConnection('cards_preview');

if ($isStorage) {
    Auth::guard('web')->setUser(Account::query()->with('roles')->findOrFail(1));
}
if ($path === '/awesome_admin/storage') {
    $app['view']->addNamespace('cards-preview', __DIR__);
    Route::middleware(['web', 'auth', 'checkSuspended'])->get($path, static fn (StorageProfiles $profiles) =>
        view('cards-preview::cards', ['storage' => $profiles->overview()])
    );
}

$app->handleRequest(Request::capture());
