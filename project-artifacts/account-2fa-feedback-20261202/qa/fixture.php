<?php

use App\Models\Awesome_Admin\Account;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Passport\Passport;

require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
$db = DB::connection();
if (! $app->environment('local') || $db->getConfig('host') !== '127.0.0.1'
    || $db->getDatabaseName() !== 'laravel_12_phoenix'
    || parse_url(config('app.url'), PHP_URL_HOST) !== 'laravel-13-phoenix.aruna') {
    throw new RuntimeException('Expected the project Laragon instance.');
}

$file = __DIR__.'/.two-factor-fixture.json';
if (($argv[1] ?? '') === 'seed') {
    if (is_file($file)) {
        throw new RuntimeException('Previous fixture must be cleaned up.');
    }
    DB::transaction(function () use ($file): void {
        $uuid = (string) Str::uuid();
        $password = Str::password(24);
        $account = Account::create([
            'uuid' => $uuid,
            'email' => 'phoenix-2fa-qa-'.$uuid.'@example.test',
            'username' => '2faqa_'.substr($uuid, 0, 8),
            'fullname' => 'Two Factor QA',
            'password' => Hash::make($password),
            'status' => 3,
        ]);
        $account->forceFill(['device_login_limit' => 2])->saveOrFail();
        $account->assignRole('Administrator');
        $account->information()->create([]);
        $fixture = ['id' => $account->id, 'uuid' => $uuid, 'email' => $account->email, 'password' => $password];
        if (file_put_contents($file, json_encode($fixture, JSON_THROW_ON_ERROR), LOCK_EX) === false) {
            throw new RuntimeException('Could not write fixture manifest.');
        }
    });
    echo "Temporary 2FA account ready.\n";
    exit;
}

if (($argv[1] ?? '') === 'cleanup') {
    $fixture = json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);
    if ($fixture['email'] !== 'phoenix-2fa-qa-'.$fixture['uuid'].'@example.test') {
        throw new RuntimeException('Fixture identity check failed.');
    }
    DB::transaction(function () use ($fixture): void {
        $account = Account::whereKey($fixture['id'])->where('uuid', $fixture['uuid'])->where('email', $fixture['email'])->first();
        if ($account) {
            $tokens = $account->tokens()->getQuery();
            Passport::refreshToken()->newQuery()->whereIn('access_token_id', (clone $tokens)->select('id'))->delete();
            $tokens->delete();
            $account->information()->delete();
            $account->delete();
        }
    });
    if (Account::where('email', $fixture['email'])->exists()
        || DB::table('account_two_factors')->where('account_id', $fixture['id'])->exists()
        || DB::table('account_sessions')->where('account_id', $fixture['id'])->exists()
        || DB::table('oauth_access_tokens')->where('user_id', $fixture['id'])->exists()) {
        throw new RuntimeException('Fixture data remains.');
    }
    unlink($file);
    echo "Temporary account, 2FA data, sessions and Passport tokens removed.\n";
    exit;
}

throw new InvalidArgumentException('Expected seed or cleanup.');
