<?php

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

$root = dirname(__DIR__, 3);
require $root.'/vendor/autoload.php';
$app = require $root.'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

$db = DB::connection();
if (! $app->environment('local') ||
    config('app.url') !== 'https://laravel-13-phoenix.aruna' ||
    $db->getDriverName() !== 'mysql' ||
    ! in_array($db->getConfig('host'), ['127.0.0.1', 'localhost'], true)) {
    throw new RuntimeException('Target must be the local Laragon Phoenix database.');
}

$fields = ['frontend_branding_type', 'frontend_logo'];
$rows = DB::table('site_config')->orderBy('id')->get();
$original = $rows->map(static fn (object $row): array => array_diff_key((array) $row, array_flip($fields)));
$columns = collect(Schema::getColumns('site_config'))->whereIn('name', $fields)->values();
$table = $db->getQueryGrammar()->wrapTable('site_config');

echo json_encode([
    'database' => $db->getDatabaseName(),
    'driver' => $db->getDriverName(),
    'host' => $db->getConfig('host'),
    'applicationUrl' => config('app.url'),
    'originalRows' => $rows->count(),
    'originalFieldsSha256' => hash('sha256', serialize($original->all())),
    'schema' => array_values((array) DB::selectOne('SHOW CREATE TABLE '.$table))[1],
    'frontendColumns' => $columns,
    'configs' => $rows->map(static fn (object $row): array => [
        'id' => $row->id,
        'sidebarMode' => $row->site_branding_type ?? null,
        'hasSidebarIcon' => filled($row->site_logo ?? null),
        'hasSidebarLogo' => filled($row->site_brand_logo ?? null),
        'frontendMode' => $row->frontend_branding_type ?? null,
        'hasFrontendLogo' => filled($row->frontend_logo ?? null),
    ]),
    'migrationRecorded' => DB::table('migrations')->where('migration', '2026_12_03_000001_add_frontend_branding_to_site_config_table')->exists(),
], JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES), PHP_EOL;
