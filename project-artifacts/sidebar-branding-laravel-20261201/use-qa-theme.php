<?php

use Illuminate\Support\Facades\DB;

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

if (DB::connection()->getDatabaseName() !== 'phoenix_branding_qa_20261201') {
    throw new RuntimeException('Expected the isolated QA database.');
}

$theme = DB::table('themes')->where('theme_foldername', $argv[1])->first();
if (! $theme) {
    throw new RuntimeException('Theme not found: '.$argv[1]);
}

DB::table('theme_settings')->where('id', 1)->update(['theme_id' => $theme->id]);
DB::table('site_config')->where('id', 1)->update([
    'site_branding_type' => 'icon',
    'site_branding_icon_layout' => 'with-name',
    'site_branding_gap' => 22,
    'site_logo_width_value' => 75,
    'site_logo_width_unit' => '%',
]);
