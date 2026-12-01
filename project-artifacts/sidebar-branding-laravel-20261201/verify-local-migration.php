<?php

use Illuminate\Support\Facades\DB;

try {
require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

if (DB::connection()->getDatabaseName() !== 'laravel_12_phoenix' || DB::connection()->getConfig('host') !== '127.0.0.1') {
    throw new RuntimeException('Expected the active Laragon database.');
}

$row = (array) DB::table('site_config')->where('id', 1)->first();
if ($row === []) {
    throw new RuntimeException('Site config is missing.');
}
ksort($row);
$table = DB::connection()->getTablePrefix().'site_config';
$schema = (array) DB::selectOne('SHOW CREATE TABLE '.DB::connection()->getQueryGrammar()->wrapTable($table, ''));
$snapshot = __DIR__.'/site-config-before.json';
if (($argv[1] ?? '') === 'before') {
    if (array_key_exists('site_branding_type', $row)) {
        throw new RuntimeException('The branding migration has already run.');
    }
    file_put_contents(__DIR__.'/site-config-schema-before.sql', $schema['Create Table'].";\n", LOCK_EX);
    file_put_contents($snapshot, json_encode([
        'columns' => array_keys($row),
        'hash' => hash('sha256', serialize($row)),
    ], JSON_PRETTY_PRINT)."\n", LOCK_EX);
    echo "Saved local table schema and integrity hash.\n";
    exit;
}

if (is_file($snapshot)) {
    $before = json_decode(file_get_contents($snapshot), true, flags: JSON_THROW_ON_ERROR);
    if (hash('sha256', serialize(array_intersect_key($row, array_flip($before['columns'])))) !== $before['hash']) {
        throw new RuntimeException('A pre-existing configuration value changed.');
    }
    echo "Pre-existing site configuration values match the integrity hash.\n";
}

if (! array_key_exists('site_branding_type', $row) || $row['site_branding_type'] !== null
    || $row['site_branding_icon_layout'] !== 'with-name' || (int) $row['site_branding_gap'] !== 10
    || $row['site_brand_logo'] !== null || (float) $row['site_brand_logo_width_value'] !== 140.0
    || $row['site_brand_logo_width_unit'] !== 'px') {
    throw new RuntimeException('Unexpected default branding settings.');
}

file_put_contents(__DIR__.'/site-config-schema-after.sql', $schema['Create Table'].";\n", LOCK_EX);
echo "The local schema and all six new branding defaults are verified.\n";
if (! is_file($snapshot)) {
    echo "A pre-migration row hash is unavailable.\n";
}
} catch (Throwable $error) {
    fwrite(STDERR, $error->getMessage()."\n");
    exit(1);
}
