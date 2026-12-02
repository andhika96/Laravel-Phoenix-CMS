<?php

use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\AccountSession;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

final class DeviceLoginLimitTest extends TestCase
{
    private const LOGIN = '/auth/login';
    private const DEVICES = '/auth/login/devices';
    private const PRIVATE_ROUTE = '/qa/device-limit-private';
    private const PASSWORD = 'device-limit-test-password';

    private string $sessionFiles;

    protected function setUp(): void
    {
        parent::setUp();

        $this->sessionFiles = __DIR__.'/sessions-'.Str::random(12);
        mkdir($this->sessionFiles);
        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
            'database.connections.sqlite.foreign_key_constraints' => true,
            'passport.connection' => null,
            'session.driver' => 'file',
            'session.files' => $this->sessionFiles,
            'cache.default' => 'array',
            'logging.default' => 'null',
        ]);
        DB::purge('sqlite');
        $this->withCredentials();

        Schema::create('accounts', function (Blueprint $table): void {
            $table->increments('id');
            $table->string('email')->unique();
            $table->string('fullname');
            $table->string('password');
            $table->rememberToken();
            $table->timestamp('suspended_at')->nullable();
            $table->timestamps();
        });
        Schema::create('site_config', function (Blueprint $table): void {
            $table->increments('id');
            $table->boolean('enable_ratelimit_login')->default(true);
            $table->boolean('enable_ratelimit_signup')->default(true);
            $table->boolean('enable_recaptcha_signin')->default(true);
            $table->string('recaptcha_site_key')->nullable();
            $table->string('recaptcha_secret_key')->nullable();
            $table->timestamps();
        });
        DB::table('site_config')->insert(['id' => 1]);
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
        DB::table('oauth_clients')->insert(['id' => 'test-client', 'provider' => 'accounts']);
        foreach ([
            '2024_05_10_022940_create_permission_tables.php',
            '2026_12_02_000001_create_account_sessions_table.php',
            '2026_12_02_000002_add_sign_in_location_to_account_sessions_table.php',
            '2026_12_02_000003_add_device_login_limits.php',
            '2026_12_02_000004_create_account_two_factors_table.php',
        ] as $migration) {
            $file = database_path('migrations/'.$migration);
            if (is_file($file)) {
                (require $file)->up();
            }
        }
        Role::create(['name' => 'Administrator', 'guard_name' => 'web']);
        Role::create(['name' => 'Member', 'guard_name' => 'web']);

        Route::middleware(['web', 'auth'])->get(self::PRIVATE_ROUTE, fn (Request $request) => [
            'account' => $request->user()->getKey(),
        ]);
    }

    protected function tearDown(): void
    {
        if (isset($this->sessionFiles)) {
            (new Filesystem())->deleteDirectory($this->sessionFiles);
        }
        parent::tearDown();
    }

    public function test_site_default_can_be_changed_and_applies_to_accounts_without_an_override(): void
    {
        $admin = $this->account('admin')->assignRole('Administrator');
        $adminSession = $this->signIn($admin);
        $this->assertDatabaseHas('site_config', ['id' => 1, 'device_login_limit' => 3]);
        $this->asSession($adminSession)->postJson('/awesome_admin/config', ['device_login_limit' => 0])
            ->assertUnprocessable();
        $this->asSession($adminSession)->postJson('/awesome_admin/config', ['device_login_limit' => 2])
            ->assertOk()->assertJsonPath('success', true);
        $this->assertDatabaseHas('site_config', ['id' => 1, 'device_login_limit' => 2]);

        foreach (['one', 'two'] as $name) {
            $account = $this->account($name);
            $this->signIn($account);
            $this->signIn($account);
            $this->startFullLogin($account);
            $this->assertSame(2, $this->activeCount($account));
        }
    }

    public function test_an_admin_can_set_and_clear_the_limit_of_one_account(): void
    {
        $admin = $this->account('admin')->assignRole('Administrator');
        $adminSession = $this->signIn($admin);
        $owner = $this->account('owner');
        $other = $this->account('other');
        $ownerUrl = '/awesome_admin/user/'.$owner->id.'/device-limit';
        $otherUrl = '/awesome_admin/user/'.$other->id.'/device-limit';

        $this->asSession($adminSession)->getJson($ownerUrl)
            ->assertOk()->assertJsonPath('site_default', 3)->assertJsonPath('account_limit', null);
        $this->asSession($adminSession)->putJson($ownerUrl, ['device_login_limit' => 1.5])->assertUnprocessable();
        $this->asSession($adminSession)->putJson($ownerUrl, ['device_login_limit' => 1])
            ->assertOk()->assertJsonPath('effective_limit', 1);
        $this->asSession($adminSession)->getJson($otherUrl)
            ->assertOk()->assertJsonPath('effective_limit', 3)->assertJsonPath('account_limit', null);

        $ownerSession = $this->signIn($owner);
        $this->startFullLogin($owner);
        $this->asSession($ownerSession)->putJson($otherUrl, ['device_login_limit' => 5])->assertForbidden();
        $this->asSession($adminSession)->putJson($ownerUrl, ['device_login_limit' => null])
            ->assertOk()->assertJsonPath('effective_limit', 3)->assertJsonPath('account_limit', null);
        $this->signIn($owner);
        $this->assertDatabaseHas('accounts', ['id' => $owner->id, 'device_login_limit' => null]);
    }

    public function test_full_web_login_is_guest_until_confirmation_and_signs_out_only_the_selected_session(): void
    {
        $owner = $this->account('owner');
        $outside = $this->account('other');
        $first = $this->signIn($owner);
        $second = $this->signIn($owner);
        $outsideSession = $this->signIn($outside);
        $this->passportToken($owner, 'existing-owner-app');
        $pending = $this->startFullLogin($owner);
        $this->asSession($pending)->getJson(self::PRIVATE_ROUTE)->assertUnauthorized();
        $this->asSession(null)->get(self::DEVICES)->assertRedirect(self::LOGIN);
        $this->asSession($pending)->post(self::DEVICES, ['device_ids' => [$this->device($outsideSession)->id]])
            ->assertRedirect(self::DEVICES)->assertSessionHasErrors('device_ids');
        $this->assertNull($this->device($first)->revoked_at);
        $this->assertNull($this->device($outsideSession)->revoked_at);

        $confirmed = $this->asSession($pending)->post(self::DEVICES, ['device_ids' => [$this->device($first)->id]])
            ->assertRedirect('/dashboard')->assertSessionHas('device_login_success');
        $new = $this->sessionId($confirmed);
        $this->assertNotSame($pending, $new);
        $this->asSession($first)->getJson(self::PRIVATE_ROUTE)->assertUnauthorized();
        $this->asSession($second)->getJson(self::PRIVATE_ROUTE)->assertOk();
        $this->asSession($new)->getJson(self::PRIVATE_ROUTE)->assertOk()->assertJsonPath('account', $owner->id);
        $this->asSession($pending)->post(self::DEVICES, ['device_ids' => [$this->device($second)->id]])
            ->assertRedirect(self::LOGIN);
        $this->assertSame(3, $this->activeCount($owner));
        $this->assertDatabaseHas('oauth_access_tokens', ['id' => 'existing-owner-app', 'revoked' => false]);
    }

    public function test_lowering_a_limit_requires_enough_selections_and_can_replace_a_legacy_app_session(): void
    {
        $owner = $this->account('owner');
        $first = $this->signIn($owner);
        $this->signIn($owner);
        $this->passportToken($owner, 'legacy-app');
        DB::table('site_config')->where('id', 1)->update(['device_login_limit' => 2]);
        $pending = $this->startFullLogin($owner);
        $app = AccountSession::where('credential_id', 'legacy-app')->firstOrFail();
        $this->asSession($pending)->post(self::DEVICES, ['device_ids' => [$app->id]])
            ->assertRedirect(self::DEVICES)->assertSessionHasErrors('device_ids');
        $this->assertSame(3, $this->activeCount($owner));
        $this->asSession($pending)->post(self::DEVICES, ['device_ids' => [$app->id, $this->device($first)->id]])
            ->assertRedirect('/dashboard');
        $this->assertDatabaseHas('oauth_access_tokens', ['id' => 'legacy-app', 'revoked' => true]);
        $this->assertDatabaseHas('oauth_refresh_tokens', ['id' => 'refresh-legacy-app', 'revoked' => true]);
        $this->assertSame(2, $this->activeCount($owner));
    }

    public function test_expired_or_stale_challenges_cannot_remove_sessions(): void
    {
        $owner = $this->account('owner');
        $first = $this->signIn($owner);
        $this->signIn($owner);
        $this->signIn($owner);
        $pending = $this->startFullLogin($owner);
        $this->travel(6)->minutes();
        $this->asSession($pending)->post(self::DEVICES, ['device_ids' => [$this->device($first)->id]])
            ->assertRedirect(self::LOGIN);
        $this->travelBack();
        $pending = $this->startFullLogin($owner);
        $owner->password = Hash::make('changed-password-after-initial-verification');
        $owner->save();
        $this->asSession($pending)->post(self::DEVICES, ['device_ids' => [$this->device($first)->id]])
            ->assertRedirect(self::LOGIN);
        $this->assertSame(3, $this->activeCount($owner));
    }

    public function test_app_login_uses_the_same_web_and_app_quota_and_requires_valid_credentials(): void
    {
        $owner = $this->account('owner');
        $first = $this->signIn($owner);
        $this->signIn($owner);
        $this->passportToken($owner, 'existing-owner-app');
        $credentials = ['email' => $owner->email, 'password' => self::PASSWORD];

        $this->asSession(null)->postJson('/api/v1/auth/login', ['password' => 'wrong'] + $credentials)
            ->assertUnauthorized()->assertJsonMissingPath('devices');
        $this->asSession(null)->postJson('/api/v1/auth/login', $credentials)
            ->assertConflict()->assertJsonPath('status', 'device_limit_reached')
            ->assertJsonPath('required', 1)->assertJsonCount(3, 'devices')
            ->assertJsonMissingPath('devices.0.credential_id')->assertJsonMissingPath('token');
        $this->asSession(null)->postJson('/api/v1/auth/login', ['device_ids' => [(string) Str::uuid()]] + $credentials)
            ->assertConflict()->assertJsonMissingPath('token');
        $this->assertNull($this->device($first)->revoked_at);
    }

    private function account(string $name): Account
    {
        return Account::create([
            'email' => $name.'@device-limit.example.test',
            'fullname' => ucfirst($name),
            'password' => Hash::make(self::PASSWORD),
        ])->assignRole($name === 'admin' ? 'Administrator' : 'Member');
    }

    private function asSession(?string $id): self
    {
        // Each real HTTP request gets a fresh in-memory session store.
        app('session.store')->flush();
        Auth::forgetGuards();
        $this->defaultCookies = $id === null ? [] : [config('session.cookie') => $id];

        return $this;
    }

    private function signIn(Account $account): string
    {
        return $this->sessionId($this->asSession(null)->postJson(self::LOGIN, [
            'email' => $account->email,
            'password' => self::PASSWORD,
        ])->assertOk()->assertJsonPath('status', 'success'));
    }

    private function startFullLogin(Account $account): string
    {
        return $this->sessionId($this->asSession(null)->postJson(self::LOGIN, [
            'email' => $account->email,
            'password' => self::PASSWORD,
        ])->assertOk()->assertJsonPath('status', 'device_limit_reached')
            ->assertJsonPath('redirect_url', url(self::DEVICES)));
    }

    private function sessionId(TestResponse $response): string
    {
        return $response->getCookie(config('session.cookie'))->getValue();
    }

    private function activeCount(Account $account): int
    {
        return AccountSession::where('account_id', $account->id)->whereNull('revoked_at')
            ->where('expires_at', '>', now())->count();
    }

    private function device(string $sessionId): AccountSession
    {
        return AccountSession::where('credential_id', hash('sha256', $sessionId))->firstOrFail();
    }

    private function passportToken(Account $account, string $id): void
    {
        DB::table('oauth_access_tokens')->insert([
            'id' => $id,
            'user_id' => $account->id,
            'client_id' => 'test-client',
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
