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

$dbHost = config('database.connections.'.config('database.default').'.host');
if (! app()->environment('local') || ! in_array($dbHost, ['localhost', '127.0.0.1', '::1'], true)
    || parse_url(config('app.url'), PHP_URL_HOST) !== 'laravel-13-phoenix.aruna') {
    throw new RuntimeException('Use the local Laragon Phoenix installation.');
}

$engine = $argv[2] ?? 'chromium';
if (! in_array($engine, ['chromium', 'firefox', 'webkit'], true)) {
    throw new InvalidArgumentException('Unrecognized browser engine.');
}
$fixtureFile = __DIR__.'/.device-fixtures-'. $engine .'.json';
$command = $argv[1] ?? '';

if ($command === 'seed') {
    if (is_file($fixtureFile)) {
        throw new RuntimeException('Clean up the previous fixture before starting a new one.');
    }

    $fixtures = DB::transaction(function () {
        $fixtures = [];
        foreach (['a', 'b'] as $key) {
            $uuid = (string) Str::uuid();
            $password = Str::password(20);
            $account = Account::create([
                'uuid' => $uuid,
                'fullname' => 'Device QA '.strtoupper($key),
                'username' => 'deviceqa_'.$key.'_'.substr($uuid, 0, 8),
                'email' => 'phoenix-device-qa-'.$uuid.'@example.test',
                'password' => Hash::make($password),
                'status' => 3,
            ]);
            $account->assignRole('Administrator');
            $account->information()->create([]);
            $fixtures[$key] = ['uuid' => $uuid, 'email' => $account->email, 'password' => $password];
        }

        return $fixtures;
    });
    file_put_contents($fixtureFile, json_encode($fixtures, JSON_THROW_ON_ERROR), LOCK_EX);
    echo "Two local QA accounts created.\n";
    exit;
}

if ($command === 'cleanup') {
    if (! is_file($fixtureFile)) {
        throw new RuntimeException('No fixture manifest to verify.');
    }

    $fixtures = json_decode(file_get_contents($fixtureFile), true, flags: JSON_THROW_ON_ERROR);
    DB::transaction(function () use ($fixtures) {
        foreach ($fixtures as $fixture) {
            if ($fixture['email'] !== 'phoenix-device-qa-'.$fixture['uuid'].'@example.test') {
                throw new RuntimeException('Fixture identity check failed.');
            }
            $account = Account::where('uuid', $fixture['uuid'])->where('email', $fixture['email'])->first();
            if ($account) {
                $tokens = $account->tokens()->pluck('id');
                Passport::refreshToken()->newQuery()->whereIn('access_token_id', $tokens)->delete();
                $account->tokens()->delete();
                $account->information()->delete();
                $account->delete();
            }
        }
    });
    if (Account::whereIn('email', array_column($fixtures, 'email'))->exists()) {
        throw new RuntimeException('Fixture cleanup did not complete.');
    }
    unlink($fixtureFile);
    echo "Both QA accounts and their device rows and tokens were removed.\n";
    exit;
}

throw new InvalidArgumentException('Expected seed or cleanup.');
