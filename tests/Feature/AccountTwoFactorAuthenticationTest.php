<?php

namespace Tests\Feature;

use App\Models\Awesome_Admin\Account;
use App\Services\Account\TwoFactorAuthentication;
use App\Services\Account\TwoFactorLoginChallenge;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class AccountTwoFactorAuthenticationTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
            'cache.default' => 'array',
        ]);
        DB::purge('sqlite');
        Schema::create('accounts', function (Blueprint $table): void {
            $table->increments('id');
            $table->string('email');
            $table->string('password');
            $table->unsignedBigInteger('session_version')->default(0);
            $table->timestamp('suspended_at')->nullable();
            $table->timestamps();
        });
        $migration = database_path('migrations/2026_12_02_000004_create_account_two_factors_table.php');
        if (is_file($migration)) {
            (require $migration)->up();
        }
    }

    public function test_confirmation_uses_standard_totp_and_consumes_recovery_codes_once(): void
    {
        $password = 'test-account-password';
        $account = Account::create(['email' => 'second-factor@example.test', 'password' => Hash::make($password)])->refresh();
        $twoFactor = app(TwoFactorAuthentication::class);
        $setup = $twoFactor->beginSetup($account, $password);
        $key = $twoFactor->setupKey($account, $setup);
        $this->assertNotNull($key);
        $this->assertFalse($twoFactor->enabled($account));
        $this->assertStringNotContainsString($key, json_encode($setup, JSON_THROW_ON_ERROR));
        $step = intdiv(now()->getTimestamp(), 30);

        try {
            $twoFactor->confirmSetup($account, $setup, 'invalid');
            $this->fail('An invalid code must not activate 2FA.');
        } catch (ValidationException) {
            $this->assertFalse($twoFactor->enabled($account));
        }

        $code = self::totp($key, $step);
        $codes = $twoFactor->confirmSetup($account, $setup, $code);
        $this->assertCount(8, $codes);
        $this->assertTrue($twoFactor->enabled($account));
        $record = DB::table('account_two_factors')->where('account_id', $account->id)->first();
        $this->assertNotSame($key, $record->secret);
        $this->assertStringNotContainsString($codes[0], $record->recovery_code_hashes);
        $fingerprint = $twoFactor->fingerprint($account);
        $this->assertFalse($twoFactor->verifyLogin($account, $fingerprint, $code, null));
        $this->assertTrue($twoFactor->verifyLogin($account, $fingerprint, null, $codes[0]));
        $this->assertFalse($twoFactor->verifyLogin($account, $fingerprint, null, $codes[0]));
        $this->assertCount(7, $twoFactor->settings($account)->recovery_code_hashes);
    }

    public function test_pending_login_is_bound_to_its_channel_account_and_security_state(): void
    {
        $password = 'test-account-password';
        $account = Account::create(['email' => 'challenge@example.test', 'password' => Hash::make($password)])->refresh();
        $twoFactor = app(TwoFactorAuthentication::class);
        $challenge = app(TwoFactorLoginChallenge::class);
        $setup = $twoFactor->beginSetup($account, $password);
        $key = $twoFactor->setupKey($account, $setup);
        $codes = $twoFactor->confirmSetup($account, $setup, self::totp($key, intdiv(now()->getTimestamp(), 30)));
        $web = $challenge->begin($account, 'web');
        $api = $challenge->begin($account, 'api');
        $this->assertNull($challenge->inspect($web, 'api'));
        $this->assertNull($challenge->takeApiContinuation($api));

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->assertFalse($challenge->verify($web, 'web', 'invalid', null));
        }
        $this->assertFalse($challenge->verify($api, 'api', null, $codes[0]));
        $this->assertCount(8, $twoFactor->settings($account)->recovery_code_hashes);
        $this->travel(6)->minutes();
        $this->assertNull($challenge->inspect($web, 'web'));
        $this->assertNull($challenge->inspect($api, 'api'));

        $stale = $challenge->begin($account, 'api');
        $account->forceFill(['password' => Hash::make('another-test-password')])->saveOrFail();
        $this->assertNull($challenge->verify($stale, 'api', null, $codes[0]));
        $fresh = $challenge->begin($account, 'api');
        $verified = $challenge->verify($fresh, 'api', null, $codes[0]);
        $this->assertIsArray($verified);
        $this->assertNull($challenge->inspect($fresh, 'api'));

        $continuation = $challenge->continueOnApi($verified);
        $this->assertNull($challenge->inspect($continuation, 'api', 'factor'));
        $this->assertIsArray($challenge->takeApiContinuation($continuation));
        $this->assertNull($challenge->takeApiContinuation($continuation));
        $this->travelBack();
    }

    public function test_regeneration_invalidates_the_old_codes_and_factor_proof(): void
    {
        $password = 'test-account-password';
        $account = Account::create(['email' => 'regeneration@example.test', 'password' => Hash::make($password)])->refresh();
        $twoFactor = app(TwoFactorAuthentication::class);
        $setup = $twoFactor->beginSetup($account, $password);
        $key = $twoFactor->setupKey($account, $setup);
        $original = $twoFactor->confirmSetup($account, $setup, self::totp($key, intdiv(now()->getTimestamp(), 30)));
        $proof = $twoFactor->fingerprint($account);
        $recent = ['fingerprint' => $proof, 'expires' => now()->addMinutes(5)->getTimestamp()];
        $replacement = $twoFactor->manage($account, 'regenerate', $password, null, null, $recent);

        $this->assertCount(8, $replacement);
        $this->assertFalse($twoFactor->permitsLogin($account, $proof));
        $newProof = $twoFactor->fingerprint($account);
        $this->assertFalse($twoFactor->verifyLogin($account, $newProof, null, $original[0]));
        $this->assertTrue($twoFactor->verifyLogin($account, $newProof, null, $replacement[0]));
    }

    private static function totp(string $key, int $step): string
    {
        $alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
        $binary = '';
        foreach (str_split($key) as $character) {
            $binary .= str_pad(decbin(strpos($alphabet, $character)), 5, '0', STR_PAD_LEFT);
        }
        $secret = '';
        foreach (str_split($binary, 8) as $byte) {
            if (strlen($byte) === 8) {
                $secret .= chr(bindec($byte));
            }
        }
        $hash = hash_hmac('sha1', pack('N2', 0, $step), $secret, true);
        $offset = ord($hash[19]) & 15;
        $number = unpack('N', substr($hash, $offset, 4))[1] & 0x7fffffff;

        return str_pad((string) ($number % 1000000), 6, '0', STR_PAD_LEFT);
    }
}
