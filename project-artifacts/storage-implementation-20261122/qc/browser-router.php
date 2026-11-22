<?php

use App\Models\Awesome_Admin\Account;
use App\Services\CmsStorage\MediaAdapter;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

$project = dirname(__DIR__, 3);
$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '');
$port = 18732;
if ($_SERVER['SERVER_PORT'] !== (string) $port || $_SERVER['REMOTE_ADDR'] !== '127.0.0.1') {
    http_response_code(404);
    return;
}

$managed = preg_match('~^/storage/(articles|avatars|ckfinder|coverimage|events|favicons|gallery|icons|images|page_themes|photos|site-logo|slideshow|thumbnail|filemanager|filemanager_v2)(/|$)~i', $path);
if (!$managed && $path !== '/' && is_file($project.'/public'.$path)) {
    return false;
}

require $project.'/vendor/autoload.php';
$app = require $project.'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
$baseUrl = 'http://127.0.0.1:'.$port;
config([
    'app.url' => $baseUrl,
    'app.asset_url' => null,
    'app.debug' => true,
    'database.connections.storage_qa' => ['driver' => 'sqlite', 'database' => __DIR__.'/browser-fixture.sqlite', 'prefix' => ''],
    'session.driver' => 'file',
    'session.files' => __DIR__.'/browser-sessions',
    'session.cookie' => 'phoenix_storage_qa',
    'session.domain' => null,
    'session.secure' => false,
    'view.compiled' => __DIR__.'/browser-views',
    'filesystems.disks.public.root' => __DIR__.'/browser-media/public',
    'filesystems.disks.public.url' => $baseUrl.'/storage',
    'filesystems.cms_local_root' => __DIR__.'/browser-media/profiles',
    'filesystems.disks.s3_minio.endpoint' => 'http://127.0.0.1:18731',
    'filesystems.disks.s3_minio.key' => 'qa-browser-demo',
    'filesystems.disks.s3_minio.secret' => 'qa-browser-demo-only',
]);
DB::setDefaultConnection('storage_qa');
Auth::guard('web')->setUser(Account::query()->with('roles')->findOrFail(1));
$app->handleRequest(Request::capture());
