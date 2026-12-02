<?php

use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\AccountSession;
use App\Services\Account\AccountDeviceSessions;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Session\ArraySessionHandler;
use Illuminate\Session\Store;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Tests\TestCase;

final class AccountDeviceLoginLocationTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
            'database.connections.sqlite.prefix' => '',
            'database.connections.sqlite.foreign_key_constraints' => true,
            'geoip.services.maxmind_database.database_path' => base_path('vendor/torann/geoip/resources/geoip.mmdb'),
        ]);
        DB::purge('sqlite');

        Schema::create('accounts', function (Blueprint $table): void {
            $table->increments('id');
            $table->string('email');
            $table->timestamps();
        });
        Schema::create('language', function (Blueprint $table): void {
            $table->increments('id');
            $table->string('lang');
            $table->string('lang_from');
            $table->string('lang_to');
        });

        $initialMigration = require database_path('migrations/2026_12_02_000001_create_account_sessions_table.php');
        $initialMigration->up();
        $locationMigration = database_path('migrations/2026_12_02_000002_add_sign_in_location_to_account_sessions_table.php');
        if (is_file($locationMigration)) {
            (require $locationMigration)->up();
        }
    }

    public function test_sign_in_stores_location_once_using_the_local_mmdb(): void
    {
        $account = Account::create(['email' => 'location-city@example.test']);
        $service = app(AccountDeviceSessions::class);
        $request = $this->requestFrom('81.2.69.160');

        $this->assertTrue($service->trackWeb($request, $account, true));
        $session = AccountSession::sole();
        $this->assertSame('London', $session->login_city);
        $this->assertSame('England', $session->login_region);
        $this->assertSame('United Kingdom', $session->login_country);

        $this->travel(31)->seconds();
        $request->server->set('REMOTE_ADDR', '89.160.20.128');
        $this->assertTrue($service->trackWeb($request, $account, false));
        $this->assertSame('London', $session->refresh()->login_city);
        $this->assertSame('United Kingdom', $session->login_country);
    }

    public function test_country_only_records_and_private_or_unlisted_addresses_have_safe_fallbacks(): void
    {
        $account = Account::create(['email' => 'location-fallback@example.test']);
        $service = app(AccountDeviceSessions::class);
        $known = $this->requestFrom('2001:218::');
        $this->assertTrue($service->trackWeb($known, $account, true));
        $country = AccountSession::where('credential_id', $service->webCredential($known))->firstOrFail();
        $this->assertNull($country->login_city);
        $this->assertNull($country->login_region);
        $this->assertSame('Japan', $country->login_country);

        foreach (['127.0.0.1', '192.168.1.1', '100.64.0.1', '203.0.113.10', '::1', '8.8.8.8'] as $address) {
            $unknown = $this->requestFrom($address);
            $unknown->headers->set('X-Forwarded-For', '81.2.69.160');
            $this->assertTrue($service->trackWeb($unknown, $account, true), $address);
            $row = AccountSession::where('credential_id', $service->webCredential($unknown))->firstOrFail();
            $this->assertNull($row->login_country, $address);
        }
    }

    public function test_an_old_session_or_unreadable_database_does_not_invent_a_sign_in_location(): void
    {
        $account = Account::create(['email' => 'location-legacy@example.test']);
        $service = app(AccountDeviceSessions::class);
        $old = $this->requestFrom('81.2.69.160');
        $this->assertTrue($service->trackWeb($old, $account, false));
        $this->assertNull(AccountSession::where('credential_id', $service->webCredential($old))->firstOrFail()->login_country);

        foreach ([__DIR__.'/missing-geoip.mmdb', __FILE__] as $database) {
            config(['geoip.services.maxmind_database.database_path' => $database]);
            $new = $this->requestFrom('81.2.69.160');
            $this->assertTrue($service->trackWeb($new, $account, true));
            $this->assertNull(AccountSession::where('credential_id', $service->webCredential($new))->firstOrFail()->login_country);
        }
    }

    public function test_devices_view_shows_city_region_country_and_unavailable_labels(): void
    {
        $devices = new Collection(array_map(fn (array $location) => new AccountSession($location + [
            'id' => (string) Str::uuid(),
            'channel' => 'web',
            'device_type' => 'desktop',
        ]), [
            ['login_city' => 'Jakarta', 'login_region' => 'Jakarta', 'login_country' => 'Indonesia'],
            ['login_region' => 'Bali', 'login_country' => 'Indonesia'],
            ['login_country' => 'Japan'],
            [],
        ]));

        $this->view('account.devices', ['devices' => $devices, 'currentCredential' => 'none'])
            ->assertSee('Jakarta, Indonesia')
            ->assertSee('Bali, Indonesia')
            ->assertSee('Japan')
            ->assertSee('Location unavailable')
            ->assertDontSee('Jakarta, Jakarta');
    }

    private function requestFrom(string $address): Request
    {
        $request = Request::create('/auth/login', 'POST', server: ['REMOTE_ADDR' => $address]);
        $session = new Store('test-location', new ArraySessionHandler(120));
        $session->start();
        $request->setLaravelSession($session);

        return $request;
    }
}
