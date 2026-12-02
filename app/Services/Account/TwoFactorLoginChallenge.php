<?php

namespace App\Services\Account;

use App\Models\Awesome_Admin\Account;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\RateLimiter;

class TwoFactorLoginChallenge
{
    public function __construct(private TwoFactorAuthentication $twoFactor) {}

    public function begin(Account $account, string $channel): string
    {
        return $this->store($account, $channel, 'factor', $this->twoFactor->fingerprint($account), now()->addMinutes(5)->getTimestamp());
    }

    public function continueOnApi(array $verified): string
    {
        return $this->store($verified['account'], 'api', 'devices', $verified['proof'], $verified['expires']);
    }

    public function inspect(#[\SensitiveParameter] ?string $id, string $channel, string $stage = 'factor'): ?array
    {
        $key = $this->key($id);
        $entry = $key === null ? null : Cache::get($key);
        if (! $entry || $entry['channel'] !== $channel || $entry['stage'] !== $stage
            || $entry['expires'] <= now()->getTimestamp()) {
            return null;
        }

        $account = Account::find($entry['account']);
        if (! $account || $account->suspended() || ! $this->twoFactor->permitsLogin($account, $entry['proof'])) {
            return null;
        }

        return ['account' => $account] + $entry;
    }

    public function verify(
        #[\SensitiveParameter] ?string $id,
        string $channel,
        #[\SensitiveParameter] ?string $code,
        #[\SensitiveParameter] ?string $recovery,
    ): array|false|null {
        $key = $this->key($id);
        if ($key === null) {
            return null;
        }
        $entry = $this->inspect($id, $channel);
        if (! $entry) {
            return null;
        }
        $accountLimit = 'two-factor-login:account:'.$entry['account']->getKey();

        return Cache::lock($accountLimit.':lock', 15)->get(function () use ($id, $key, $channel, $code, $recovery, $accountLimit): array|false|null {
            $entry = $this->inspect($id, $channel);
            if (! $entry) {
                return null;
            }

            $attemptLimit = $key.':attempts';
            if (RateLimiter::tooManyAttempts($accountLimit, 5) || RateLimiter::tooManyAttempts($attemptLimit, 5)) {
                return false;
            }

            if (! $this->twoFactor->verifyLogin($entry['account'], $entry['proof'], $code, $recovery)) {
                RateLimiter::hit($accountLimit, 300);
                RateLimiter::hit($attemptLimit, 300);
                return false;
            }

            Cache::forget($key);
            RateLimiter::clear($attemptLimit);
            return $entry;
        });
    }

    public function takeApiContinuation(#[\SensitiveParameter] string $id): ?array
    {
        $key = $this->key($id);
        if ($key === null) {
            return null;
        }

        return Cache::lock($key.':lock', 15)->get(function () use ($id, $key): ?array {
            $entry = $this->inspect($id, 'api', 'devices');
            if ($entry !== null) {
                Cache::forget($key);
            }
            return $entry;
        }) ?: null;
    }

    public function forget(#[\SensitiveParameter] ?string $id): void
    {
        $key = $this->key($id);
        if ($key !== null) {
            Cache::forget($key);
        }
    }

    private function store(
        Account $account,
        string $channel,
        string $stage,
        #[\SensitiveParameter] string $proof,
        int $expires,
    ): string {
        $id = bin2hex(random_bytes(32));
        Cache::put($this->key($id), [
            'account' => $account->getKey(),
            'channel' => $channel,
            'stage' => $stage,
            'proof' => $proof,
            'expires' => $expires,
        ], max(1, $expires - now()->getTimestamp()));

        return $id;
    }

    private function key(#[\SensitiveParameter] ?string $id): ?string
    {
        return $id !== null && preg_match('/^[a-f0-9]{64}$/D', $id)
            ? 'two-factor-login:'.hash('sha256', $id)
            : null;
    }
}
