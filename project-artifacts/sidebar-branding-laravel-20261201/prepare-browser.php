<?php

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

if (Illuminate\Support\Facades\DB::connection()->getDatabaseName() !== 'phoenix_branding_qa_20261201') {
    throw new RuntimeException('Expected the isolated QA database.');
}

$account = App\Models\Awesome_Admin\Account::role('Super Admin')->firstOrFail();
$account->email = 'sidebar-qa@example.test';
$account->password = Illuminate\Support\Facades\Hash::make('Branding-QA-20261201!');
$account->saveQuietly();
Illuminate\Support\Facades\DB::table('site_config')->where('id', 1)->update([
    'enable_recaptcha_signin' => 1,
    'enable_ratelimit_login' => 1,
]);
