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

$host = config('database.connections.'.config('database.default').'.host');
if (! $app->environment('local') || ! in_array($host, ['127.0.0.1', '::1', 'localhost'], true)
    || parse_url(config('app.url'), PHP_URL_HOST) !== 'laravel-13-phoenix.aruna') {
    throw new RuntimeException('Expected local Laragon database and website.');
}

$fixtureFile = __DIR__.'/.local-device-limit-fixtures.json';
$command = $argv[1] ?? '';

if ($command === 'seed') {
    if (is_file($fixtureFile)) {
        throw new RuntimeException('The previous fixture must be cleaned up first.');
    }

    DB::transaction(function () use ($fixtureFile): void {
        $fixtures = ['site_default' => (int) DB::table('site_config')->where('id', 1)->value('device_login_limit')];
        foreach (['admin', 'default', 'custom', 'race'] as $scenario) {
            $uuid = (string) Str::uuid();
            $password = Str::password(24);
            $account = Account::create([
                'uuid' => $uuid,
                'email' => 'phoenix-limit-qa-'.$uuid.'@example.test',
                'username' => 'limitqa_'.$scenario.'_'.substr($uuid, 0, 8),
                'fullname' => 'Device Limit QA '.ucfirst($scenario),
                'password' => Hash::make($password),
                'status' => 3,
            ]);
            $account->assignRole('Administrator');
            $account->information()->create([]);
            $fixtures[$scenario] = [
                'id' => $account->getKey(),
                'uuid' => $uuid,
                'name' => $account->fullname,
                'email' => $account->email,
                'password' => $password,
            ];
        }
        if (file_put_contents($fixtureFile, json_encode($fixtures, JSON_THROW_ON_ERROR), LOCK_EX) === false) {
            throw new RuntimeException('Unable to write local fixture manifest.');
        }
    });
    echo "Four temporary device-limit accounts are ready.\n";
    exit;
}

if ($command === 'cleanup') {
    $fixtures = json_decode(file_get_contents($fixtureFile), true, flags: JSON_THROW_ON_ERROR);
    unset($fixtures['site_default']);
    DB::transaction(function () use ($fixtures): void {
        foreach ($fixtures as $fixture) {
            if ($fixture['email'] !== 'phoenix-limit-qa-'.$fixture['uuid'].'@example.test') {
                throw new RuntimeException('Fixture identity check failed.');
            }
            $account = Account::whereKey($fixture['id'])->where('uuid', $fixture['uuid'])
                ->where('email', $fixture['email'])->first();
            if ($account) {
                $tokens = $account->tokens()->getQuery();
                Passport::refreshToken()->newQuery()->whereIn('access_token_id', (clone $tokens)->select('id'))->delete();
                $tokens->delete();
                $account->information()->delete();
                $account->delete();
            }
        }
    });
    if (Account::whereIn('email', array_column($fixtures, 'email'))->exists()
        || DB::table('account_sessions')->whereIn('account_id', array_column($fixtures, 'id'))->exists()
        || DB::table('oauth_access_tokens')->whereIn('user_id', array_column($fixtures, 'id'))->exists()) {
        throw new RuntimeException('Some fixture data remains.');
    }
    unlink($fixtureFile);
    echo "Temporary accounts, device rows, and Passport tokens removed.\n";
    exit;
}

throw new InvalidArgumentException('Expected seed or cleanup.');
