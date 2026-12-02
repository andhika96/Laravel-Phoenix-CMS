<?php

use App\Http\Middleware\ArunaPermission;
use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\AccountSession;
use App\Services\Account\AccountDeviceSessions;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Http\Request;
use Illuminate\Session\FileSessionHandler;
use Illuminate\Session\Store;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Tests\TestCase;

final class AccountDeviceSessionsTest extends TestCase
{
    private const PRIVATE_ROUTE = '/account-device-session-test/protected';

    private string $sessionFiles;

    protected function setUp(): void
    {
        parent::setUp();

        $this->sessionFiles = __DIR__.'/sessions-'.Str::random(12);
        mkdir($this->sessionFiles);
        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
            'database.connections.sqlite.prefix' => '',
            'database.connections.sqlite.foreign_key_constraints' => true,
            'passport.connection' => null,
            'session.driver' => 'file',
            'session.files' => $this->sessionFiles,
            'logging.default' => 'null',
        ]);
        DB::purge('sqlite');
        $this->withCredentials()->withoutMiddleware(ArunaPermission::class);

        Schema::create('accounts', function (Blueprint $table): void {
            $table->increments('id');
            $table->string('email');
            $table->string('password');
            $table->rememberToken();
            $table->timestamp('suspended_at')->nullable();
            $table->timestamps();
        });
        Schema::create('language', function (Blueprint $table): void {
            $table->increments('id');
            $table->string('lang');
            $table->string('lang_from');
            $table->string('lang_to');
        });
        Schema::create('oauth_clients', function (Blueprint $table): void {
            $table->string('id')->primary();
            $table->string('provider')->nullable();
            $table->boolean('revoked')->default(false);
        });
        Schema::create('oauth_access_tokens', function (Blueprint $table): void {
            $table->string('id')->primary();
            $table->integer('user_id');
            $table->string('client_id');
            $table->boolean('revoked')->default(false);
            $table->timestamp('expires_at');
            $table->timestamps();
        });
        Schema::create('oauth_refresh_tokens', function (Blueprint $table): void {
            $table->string('id')->primary();
            $table->string('access_token_id');
            $table->boolean('revoked')->default(false);
            $table->timestamp('expires_at');
        });
        DB::table('oauth_clients')->insert(['id' => 'device-test-client', 'provider' => 'accounts']);

        $migration = require database_path('migrations/2026_12_02_000001_create_account_sessions_table.php');
        $migration->up();
        Route::middleware(['web', 'auth'])->get(self::PRIVATE_ROUTE,
            fn (Request $request) => ['account' => $request->user()->getKey()]);
        Route::middleware('web')->post('/account-device-session-test/login', function (Request $request) {
            abort_unless(Auth::attempt($request->only('email', 'password')), 401);
            $request->session()->regenerate();

            return response()->noContent();
        });
    }

    protected function tearDown(): void
    {
        if (isset($this->sessionFiles)) {
            (new Filesystem())->deleteDirectory($this->sessionFiles);
        }

        parent::tearDown();
    }

    public function test_signed_in_devices_requires_authentication(): void
    {
        $this->getJson('/account/devices')->assertUnauthorized();
    }

    public function test_browser_sessions_are_scoped_to_their_owner_and_individually_revocable(): void
    {
        $owner = $this->account('owner');
        $other = $this->account('other');
        $computer = $this->fileSession($owner);
        $phone = $this->fileSession($owner);
        $otherDevice = $this->fileSession($other);

        $this->asSession($computer)->getJson(self::PRIVATE_ROUTE, ['User-Agent' =>
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36'])
            ->assertOk();
        $this->asSession($phone)->getJson(self::PRIVATE_ROUTE, ['User-Agent' =>
            'Mozilla/5.0 (iPhone; CPU iPhone OS 18_3 like Mac OS X) AppleWebKit/605.1.15 Version/18.3 Mobile/15E148 Safari/604.1'])
            ->assertOk();
        $this->asSession($otherDevice)->getJson(self::PRIVATE_ROUTE)->assertOk();
        $phoneRow = $this->deviceRow($phone);
        $this->assertSame('smartphone', $phoneRow->device_type);
        $this->assertSame('desktop', $this->deviceRow($computer)->device_type);
        $this->assertDatabaseMissing('account_sessions', ['credential_id' => $phone]);
        $this->assertSame(3, AccountSession::count());

        $this->asSession($computer)->deleteJson('/account/devices/'.$this->deviceRow($otherDevice)->id)->assertNotFound();
        $this->asSession($computer)->deleteJson('/account/devices/'.$phoneRow->id)->assertOk();
        $this->asSession($computer)->deleteJson('/account/devices/'.$phoneRow->id)->assertOk();
        $this->asSession($phone)->getJson(self::PRIVATE_ROUTE)->assertUnauthorized();
        $this->asSession($computer)->getJson(self::PRIVATE_ROUTE)->assertOk()->assertJsonPath('account', $owner->id);
        $this->asSession($otherDevice)->getJson(self::PRIVATE_ROUTE)->assertOk()->assertJsonPath('account', $other->id);
    }

    public function test_ending_the_current_session_leaves_other_sessions_active(): void
    {
        $owner = $this->account('self');
        $one = $this->fileSession($owner);
        $two = $this->fileSession($owner);

        $this->asSession($one)->getJson(self::PRIVATE_ROUTE)->assertOk();
        $this->asSession($one)->deleteJson('/account/devices/'.$this->deviceRow($one)->id)
            ->assertOk()->assertJsonPath('reauthenticate', true)->assertSessionHas('account.relogin', 'device');

        $this->asSession($one)->getJson(self::PRIVATE_ROUTE)->assertUnauthorized();
        $this->asSession($two)->getJson(self::PRIVATE_ROUTE)->assertOk();
    }

    public function test_logout_all_ends_legacy_sessions_and_passport_tokens_for_only_the_owner(): void
    {
        $owner = $this->account('all');
        $other = $this->account('other');
        $current = $this->fileSession($owner);
        $legacy = $this->fileSession($owner);
        $otherDevice = $this->fileSession($other);
        $this->passportToken($owner, 'owner-active');
        $this->passportToken($owner, 'owner-old', revoked: true);
        $this->passportToken($other, 'other-active');

        $this->asSession($current)->getJson(self::PRIVATE_ROUTE)->assertOk();
        $list = app(AccountDeviceSessions::class)->activeDevices($owner);
        $this->assertCount(2, $list);
        $this->assertTrue($list->contains('credential_id', 'owner-active'));

        $this->asSession($current)->postJson('/account/devices/logout-all')
            ->assertOk()->assertJsonPath('reauthenticate', true)->assertSessionHas('account.relogin', 'all');
        $this->assertSame(1, (int) $owner->refresh()->session_version);
        $this->assertNotSame('test-remember-token', $owner->getRememberToken());
        $this->assertDatabaseHas('oauth_access_tokens', ['id' => 'owner-active', 'revoked' => true]);
        $this->assertDatabaseHas('oauth_refresh_tokens', ['id' => 'refresh-owner-active', 'revoked' => true]);
        $this->assertDatabaseHas('oauth_refresh_tokens', ['id' => 'refresh-owner-old', 'revoked' => true]);
        $this->assertDatabaseHas('oauth_access_tokens', ['id' => 'other-active', 'revoked' => false]);
        $this->assertDatabaseHas('oauth_refresh_tokens', ['id' => 'refresh-other-active', 'revoked' => false]);
        $this->asSession($current)->getJson(self::PRIVATE_ROUTE)->assertUnauthorized();
        $this->asSession($legacy)->getJson(self::PRIVATE_ROUTE)->assertUnauthorized();
        $this->asSession($otherDevice)->getJson(self::PRIVATE_ROUTE)->assertOk();

        $newLogin = $this->asSession(null)->postJson('/account-device-session-test/login', [
            'email' => $owner->email, 'password' => 'initial-password',
        ])->assertNoContent();
        $newCookie = $newLogin->getCookie(config('session.cookie'))->getValue();
        $this->asSession($newCookie)->getJson(self::PRIVATE_ROUTE)->assertOk();
        $this->assertNotNull($this->deviceRow($newCookie)->signed_in_at);
    }

    public function test_one_passport_session_revokes_only_its_access_and_refresh_tokens(): void
    {
        $owner = $this->account('api');
        $session = $this->fileSession($owner);
        $this->passportToken($owner, 'first-api');
        $this->passportToken($owner, 'second-api');
        $api = app(AccountDeviceSessions::class)->activeDevices($owner)->firstWhere('credential_id', 'first-api');

        $this->asSession($session)->deleteJson('/account/devices/'.$api->id)->assertOk();
        $this->assertDatabaseHas('oauth_access_tokens', ['id' => 'first-api', 'revoked' => true]);
        $this->assertDatabaseHas('oauth_refresh_tokens', ['id' => 'refresh-first-api', 'revoked' => true]);
        $this->assertDatabaseHas('oauth_access_tokens', ['id' => 'second-api', 'revoked' => false]);
        $this->assertDatabaseHas('oauth_refresh_tokens', ['id' => 'refresh-second-api', 'revoked' => false]);
        $this->asSession($session)->getJson(self::PRIVATE_ROUTE)->assertOk();
    }

    public function test_password_validation_and_the_checkbox_control_session_revocation(): void
    {
        $owner = $this->account('password');
        $current = $this->fileSession($owner);
        $remote = $this->fileSession($owner);
        $this->passportToken($owner, 'password-api');
        $this->asSession($remote)->getJson(self::PRIVATE_ROUTE)->assertOk();

        $fields = [
            'submitType' => 'password',
            'current_password' => 'initial-password',
            'password' => 'changed-password',
            'password_confirmation' => 'changed-password',
        ];
        $this->asSession($current)->postJson('/account/update', ['current_password' => 'incorrect', 'logout_all_devices' => true] + $fields)
            ->assertUnprocessable()->assertJsonStructure(['message' => ['current_password']]);
        $this->asSession($current)->postJson('/account/update', ['password_confirmation' => 'incorrect', 'logout_all_devices' => true] + $fields)
            ->assertUnprocessable()->assertJsonStructure(['message' => ['password']]);
        $this->assertTrue(Hash::check('initial-password', $owner->refresh()->password));
        $this->assertNull($this->deviceRow($remote)->revoked_at);

        $this->asSession($current)->postJson('/account/update', $fields)->assertOk()->assertJsonMissingPath('reauthenticate');
        $this->assertTrue(Hash::check('changed-password', $owner->refresh()->password));
        $this->asSession($current)->getJson(self::PRIVATE_ROUTE)->assertOk();
        $this->asSession($remote)->getJson(self::PRIVATE_ROUTE)->assertOk();
        $this->assertDatabaseHas('oauth_access_tokens', ['id' => 'password-api', 'revoked' => false]);
        $this->asSession($remote)->postJson('/account/update', $fields)->assertUnprocessable();

        $this->asSession($current)->postJson('/account/update', [
            'current_password' => 'changed-password',
            'password' => 'final-password',
            'password_confirmation' => 'final-password',
            'logout_all_devices' => true,
        ] + $fields)->assertOk()->assertJsonPath('reauthenticate', true)->assertSessionHas('account.relogin', 'password');
        $this->assertTrue(Hash::check('final-password', $owner->refresh()->password));
        $this->assertDatabaseHas('oauth_access_tokens', ['id' => 'password-api', 'revoked' => true]);
        $this->asSession($current)->getJson(self::PRIVATE_ROUTE)->assertUnauthorized();
        $this->asSession($remote)->getJson(self::PRIVATE_ROUTE)->assertUnauthorized();
    }

    public function test_revocation_failure_rolls_back_the_password_and_sessions(): void
    {
        $owner = $this->account('rollback');
        $device = $this->fileSession($owner);
        $this->asSession($device)->getJson(self::PRIVATE_ROUTE)->assertOk();
        $this->passportToken($owner, 'rollback-api');
        DB::unprepared("CREATE TRIGGER device_test_abort BEFORE UPDATE OF revoked ON oauth_access_tokens
            BEGIN SELECT RAISE(ABORT, 'Test revocation failure'); END");

        $this->asSession($device)->postJson('/account/update', [
            'submitType' => 'password',
            'current_password' => 'initial-password',
            'password' => 'would-change',
            'password_confirmation' => 'would-change',
            'logout_all_devices' => true,
        ])->assertStatus(500)->assertJsonPath('success', false);

        $this->assertTrue(Hash::check('initial-password', $owner->refresh()->password));
        $this->assertSame(0, (int) $owner->session_version);
        $this->assertDatabaseHas('oauth_refresh_tokens', ['id' => 'refresh-rollback-api', 'revoked' => false]);
        $this->assertNull($this->deviceRow($device)->revoked_at);
        $this->asSession($device)->getJson(self::PRIVATE_ROUTE)->assertOk();
    }

    private function account(string $name): Account
    {
        return Account::create([
            'email' => $name.'@example.test',
            'password' => Hash::make('initial-password'),
            'remember_token' => 'test-remember-token',
        ]);
    }

    private function fileSession(Account $account): string
    {
        $id = Str::random(40);
        $handler = new FileSessionHandler(new Filesystem(), $this->sessionFiles, config('session.lifetime'));
        $session = new Store(config('session.cookie'), $handler, $id);
        $session->start();
        $session->put(Auth::guard('web')->getName(), $account->id);
        $session->save();

        return $id;
    }

    private function asSession(?string $id): self
    {
        Auth::forgetGuards();
        $this->defaultCookies = $id === null ? [] : [config('session.cookie') => $id];

        return $this;
    }

    private function deviceRow(string $id): AccountSession
    {
        return AccountSession::where('credential_id', hash('sha256', $id))->firstOrFail();
    }

    private function passportToken(Account $account, string $id, bool $revoked = false): void
    {
        DB::table('oauth_access_tokens')->insert([
            'id' => $id,
            'user_id' => $account->id,
            'client_id' => 'device-test-client',
            'revoked' => $revoked,
            'expires_at' => now()->addHour(),
            'created_at' => now(),
        ]);
        DB::table('oauth_refresh_tokens')->insert([
            'id' => 'refresh-'.$id,
            'access_token_id' => $id,
            'expires_at' => now()->addDay(),
        ]);
    }
}
