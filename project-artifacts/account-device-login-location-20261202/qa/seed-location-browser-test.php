<?php

use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\AccountSession;
use App\Services\Account\AccountDeviceSessions;
use GeoIp2\Database\Reader;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;
use Illuminate\Session\ArraySessionHandler;
use Illuminate\Session\Store;
use Illuminate\Support\Str;

require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

$dbHost = config('database.connections.'.config('database.default').'.host');
if (! app()->environment('local') || ! in_array($dbHost, ['localhost', '127.0.0.1', '::1'], true)
    || parse_url(config('app.url'), PHP_URL_HOST) !== 'laravel-13-phoenix.aruna') {
    throw new RuntimeException('Use local Phoenix only.');
}
$fixture = json_decode(file_get_contents($argv[1]), true, flags: JSON_THROW_ON_ERROR)['a'];
if ($fixture['email'] !== 'phoenix-device-qa-'.$fixture['uuid'].'@example.test') {
    throw new RuntimeException('QA fixture identity check failed.');
}
$account = Account::query()->where('uuid', $fixture['uuid'])->where('email', $fixture['email'])->firstOrFail();
$service = app(AccountDeviceSessions::class);
$browserUserAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';
$cityAddress = '81.2.69.160';
$countryAddress = '2001:218::';

$reader = new Reader(config('geoip.services.maxmind_database.database_path'));
try {
    $city = $reader->city($cityAddress);
    $countryOnly = $reader->city($countryAddress);
    if (! $city->city->name || $countryOnly->city->name || $countryOnly->mostSpecificSubdivision->name || ! $countryOnly->country->name) {
        throw new RuntimeException('The database no longer covers the expected test cases.');
    }
} finally {
    $reader->close();
}

foreach ([$cityAddress, $countryAddress] as $address) {
    $request = Request::create('/auth/login', 'POST', server: ['REMOTE_ADDR' => $address, 'HTTP_USER_AGENT' => $browserUserAgent]);
    $session = new Store('fixture-location', new ArraySessionHandler(120));
    $session->start();
    $request->setLaravelSession($session);
    if (! $service->trackWeb($request, $account, true)) {
        throw new RuntimeException('Could not record the fixture sign-in.');
    }
}

$apiRequest = Request::create('/api/v1/auth/login', 'POST', server: ['REMOTE_ADDR' => $cityAddress, 'HTTP_USER_AGENT' => $browserUserAgent]);
if ($service->issueApiToken($apiRequest, $account) === null) {
    throw new RuntimeException('Could not issue the fixture Passport token.');
}
$apiRow = AccountSession::query()->where('account_id', $account->id)->where('channel', 'api')->sole();
if ($apiRow->login_city !== $city->city->name || $apiRow->login_country !== $city->country->name) {
    throw new RuntimeException('The issued Passport session did not record the expected GeoIP result.');
}

AccountSession::create([
    'id' => (string) Str::uuid(),
    'account_id' => $account->id,
    'channel' => 'web',
    'credential_id' => hash('sha256', Str::random(40)),
    'device_type' => 'desktop',
    'client_name' => 'Firefox',
    'platform' => 'Windows 10',
    'login_region' => 'Bali',
    'login_country' => 'Indonesia',
    'last_activity_at' => now(),
    'expires_at' => now()->addHour(),
]);

$expectation = [
    'city' => implode(', ', array_unique(array_filter([$city->city->name, $city->mostSpecificSubdivision->name, $city->country->name]))),
    'regionFixture' => 'Bali, Indonesia',
    'country' => $countryOnly->country->name,
    'apiLocationStored' => true,
];
file_put_contents(__DIR__.'/location-fixture-expectations.json', json_encode($expectation, JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR));
echo 'Verified location metadata on a Passport session and seeded location display fixtures.', PHP_EOL;
