<?php

namespace App\Services\Account;

use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\AccountTwoFactor;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use PragmaRX\Google2FA\Google2FA;

class TwoFactorAuthentication
{
    public const RECENT_PROOF = 'account.two_factor_recent';

    public function __construct(private Google2FA $totp) {}

    public function settings(Account $account): ?AccountTwoFactor
    {
        return AccountTwoFactor::find($account->getKey());
    }

    public function enabled(Account $account): bool
    {
        return $this->settings($account) !== null;
    }

    public function fingerprint(Account $account): string
    {
        return $this->fingerprintFor($account, $this->settings($account));
    }

    public function permitsLogin(Account $account, #[\SensitiveParameter] ?string $proof): bool
    {
        $settings = $this->settings($account);

        return $settings === null ? $proof === null
            : $proof !== null && hash_equals($this->fingerprintFor($account, $settings), $proof);
    }

    public function beginSetup(Account $account, #[\SensitiveParameter] string $password): array
    {
        $owner = $account->newQuery()->findOrFail($account->getKey());
        $this->checkPassword($owner, $password);
        if ($this->enabled($owner)) {
            throw ValidationException::withMessages(['setup' => 'Two-factor authentication is already enabled.']);
        }

        return [
            'secret' => Crypt::encryptString($this->totp->generateSecretKey()),
            'fingerprint' => $this->fingerprintFor($owner, null),
            'expires' => now()->addMinutes(5)->getTimestamp(),
        ];
    }

    public function setupKey(Account $account, #[\SensitiveParameter] ?array $setup): ?string
    {
        return $setup && $setup['expires'] > now()->getTimestamp()
            && ! $account->suspended() && hash_equals($this->fingerprint($account), $setup['fingerprint'])
            ? Crypt::decryptString($setup['secret'])
            : null;
    }

    public function qrDataUri(Account $account, #[\SensitiveParameter] string $key): string
    {
        $issuer = str_replace(':', ' ', (string) (site_config()->site_name ?: config('app.name')));
        $url = $this->totp->getQRCodeUrl($issuer, (string) $account->email, $key);
        $writer = new Writer(new ImageRenderer(new RendererStyle(220, 4), new SvgImageBackEnd()));

        return 'data:image/svg+xml;base64,'.base64_encode($writer->writeString($url));
    }

    public function confirmSetup(Account $account, #[\SensitiveParameter] ?array $setup, #[\SensitiveParameter] string $code): array
    {
        return DB::transaction(function () use ($account, $setup, $code): array {
            $owner = $this->lockOwner($account);
            $key = $this->setupKey($owner, $setup);
            if ($key === null || $this->enabled($owner)) {
                throw ValidationException::withMessages(['setup' => 'Setup expired. Start again to get a fresh key.']);
            }

            $step = $this->verifyStep($key, $code, null);
            if ($step === false) {
                throw ValidationException::withMessages(['code' => 'Enter the current six-digit code from your authenticator app.']);
            }

            $codes = $this->newRecoveryCodes();
            (new AccountTwoFactor)->forceFill([
                'account_id' => $owner->getKey(),
                'configuration_id' => (string) Str::uuid(),
                'secret' => $key,
                'recovery_code_hashes' => array_map($this->recoveryHash(...), $codes),
                'last_used_step' => $step,
                'confirmed_at' => now(),
            ])->saveOrFail();
            if ($owner->getRememberToken()) {
                $owner->setRememberToken(Str::random(60));
                $owner->saveOrFail();
            }

            return $codes;
        }, 3);
    }

    public function verifyLogin(
        Account $account,
        #[\SensitiveParameter] string $fingerprint,
        #[\SensitiveParameter] ?string $code,
        #[\SensitiveParameter] ?string $recovery,
    ): bool {
        return DB::transaction(function () use ($account, $fingerprint, $code, $recovery): bool {
            $owner = $account->newQuery()->whereKey($account->getKey())->lockForUpdate()->first();
            $settings = $owner && ! $owner->suspended() ? $this->settings($owner) : null;
            if (! $settings || ! hash_equals($this->fingerprintFor($owner, $settings), $fingerprint)
                || ! $this->acceptFactor($settings, $code, $recovery)) {
                return false;
            }

            $settings->saveOrFail();
            return true;
        }, 3);
    }

    public function manage(
        Account $account,
        string $action,
        #[\SensitiveParameter] string $password,
        #[\SensitiveParameter] ?string $code,
        #[\SensitiveParameter] ?string $recovery,
        #[\SensitiveParameter] ?array $recent,
    ): array {
        return DB::transaction(function () use ($account, $action, $password, $code, $recovery, $recent): array {
            $owner = $this->lockOwner($account);
            $this->checkPassword($owner, $password);
            $settings = $this->settings($owner);
            if (! $settings) {
                throw ValidationException::withMessages(['setup' => 'Two-factor authentication is not enabled.']);
            }

            $usingRecent = $code === null && $recovery === null
                && $this->recentProofIsValid($owner, $recent, $settings);
            if (! $usingRecent && ! $this->acceptFactor($settings, $code, $recovery)) {
                throw ValidationException::withMessages([
                    $recovery !== null ? 'recovery_code' : 'code' => 'Enter a fresh authentication code or an unused recovery code.',
                ]);
            }

            if ($action === 'disable') {
                $settings->deleteOrFail();
                return [];
            }

            $codes = $this->newRecoveryCodes();
            $settings->configuration_id = (string) Str::uuid();
            $settings->recovery_code_hashes = array_map($this->recoveryHash(...), $codes);
            $settings->saveOrFail();

            return $codes;
        }, 3);
    }

    public function recentProofIsValid(Account $account, #[\SensitiveParameter] ?array $recent, ?AccountTwoFactor $settings = null): bool
    {
        $settings ??= $this->settings($account);

        return $settings && $recent && $recent['expires'] > now()->getTimestamp()
            && hash_equals($this->fingerprintFor($account, $settings), $recent['fingerprint']);
    }

    private function fingerprintFor(Account $account, ?AccountTwoFactor $settings): string
    {
        return hash('sha256', implode('|', [
            $account->getKey(), $account->getAuthPassword(), $account->session_version,
            $settings?->configuration_id,
        ]));
    }

    private function lockOwner(Account $account): Account
    {
        $owner = $account->newQuery()->whereKey($account->getKey())->lockForUpdate()->first();
        abort_if(! $owner || $owner->suspended(), 403);

        return $owner;
    }

    private function checkPassword(Account $owner, #[\SensitiveParameter] string $password): void
    {
        if ($owner->suspended() || ! Hash::check($password, $owner->getAuthPassword())) {
            throw ValidationException::withMessages(['current_password' => 'The current password is incorrect.']);
        }
    }

    private function verifyStep(#[\SensitiveParameter] string $secret, #[\SensitiveParameter] string $code, ?int $previous): int|false
    {
        if (! preg_match('/^[0-9]{6}$/D', $code)) {
            return false;
        }

        return $this->totp->verifyKeyNewer($secret, $code, $previous ?? -1, 1, intdiv(now()->getTimestamp(), 30));
    }

    private function acceptFactor(
        AccountTwoFactor $settings,
        #[\SensitiveParameter] ?string $code,
        #[\SensitiveParameter] ?string $recovery,
    ): bool {
        if ($code !== null && $recovery === null) {
            $step = $this->verifyStep($settings->secret, $code, $settings->last_used_step);
            if ($step === false) {
                return false;
            }
            $settings->last_used_step = $step;
            return true;
        }

        if ($code !== null || $recovery === null || ! preg_match('/^(?:[a-f0-9]{8}-?){3}[a-f0-9]{8}$/iD', trim($recovery))) {
            return false;
        }

        $remaining = $settings->recovery_code_hashes;
        $hash = $this->recoveryHash($recovery);
        foreach ($remaining as $index => $stored) {
            if (hash_equals($stored, $hash)) {
                unset($remaining[$index]);
                $settings->recovery_code_hashes = array_values($remaining);
                return true;
            }
        }

        return false;
    }

    private function newRecoveryCodes(): array
    {
        return array_map(fn () => implode('-', str_split(strtoupper(bin2hex(random_bytes(16))), 8)), range(1, 8));
    }

    private function recoveryHash(#[\SensitiveParameter] string $code): string
    {
        return hash('sha256', strtoupper(str_replace('-', '', trim($code))));
    }
}
