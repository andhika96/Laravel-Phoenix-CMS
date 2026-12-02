<?php

namespace App\Services\Account;

use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\AccountSession;
use BadMethodCallException;
use DeviceDetector\DeviceDetector;
use GeoIp2\Database\Reader;
use GeoIp2\Exception\AddressNotFoundException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use InvalidArgumentException;
use Laravel\Passport\AccessToken;
use Laravel\Passport\Passport;
use Laravel\Passport\Token;
use MaxMind\Db\Reader\InvalidDatabaseException;
use RuntimeException;

class AccountDeviceSessions
{
    public const VERSION_KEY = 'account_session_version';

    public function webCredential(Request $request): string
    {
        return hash('sha256', $request->session()->getId());
    }

    public function trackWeb(Request $request, Account $account, bool $signedIn): bool
    {
        if ($signedIn) {
            $request->session()->put(self::VERSION_KEY, (int) $account->session_version);
        }

        if (! $this->hasCurrentVersion($request, $account)) {
            return false;
        }

        $credential = $this->webCredential($request);
        $now = now();
        $expiresAt = $now->copy()->addMinutes((int) config('session.lifetime'));
        $device = $this->sessions($account)->where('channel', 'web')->where('credential_id', $credential)->first();

        if (! $device) {
            return DB::transaction(function () use ($request, $account, $credential, $signedIn, $now, $expiresAt): bool {
                $owner = $this->lockAccount($account);
                if (! $this->hasCurrentVersion($request, $owner)) {
                    return false;
                }

                $device = $this->register($owner, 'web', $credential, [
                    'signed_in_at' => $signedIn ? $now : null,
                    'last_activity_at' => $now,
                    'expires_at' => $expiresAt,
                ] + $this->identify($request) + ($signedIn ? $this->signInLocation($request) : []));

                return $device->revoked_at === null;
            }, 3);
        }

        return $this->touch($device, ['expires_at' => $expiresAt]);
    }

    public function trackApi(Request $request, Account $account): bool
    {
        $access = $account->currentAccessToken();
        if ($account->session_version === null || ! $access instanceof AccessToken) {
            return true;
        }

        $credential = $access->oauth_access_token_id;
        $device = $this->sessions($account)->where('channel', 'api')->where('credential_id', $credential)->first();
        if (! $device) {
            $token = $account->tokens()->whereKey($credential)->where('revoked', false)->first();

            return $token !== null && $this->registerApi($account, $token, $request)->revoked_at === null;
        }

        $metadata = $device->device_type === null && $request->userAgent() ? $this->identify($request) : [];

        return $this->touch($device, $metadata);
    }

    public function issueApiToken(Request $request, Account $account): ?string
    {
        return DB::transaction(function () use ($request, $account): ?string {
            $owner = $this->lockAccount($account);
            if ($owner->session_version !== $account->session_version ||
                $owner->getAuthPassword() !== $account->getAuthPassword()) {
                return null;
            }

            $result = $owner->createToken('api');
            if ($owner->session_version !== null) {
                $this->registerApi($owner, $result->getToken(), $request, $this->signInLocation($request));
            }

            return $result->accessToken;
        }, 3);
    }

    public function activeDevices(Account $account): Collection
    {
        $tokens = $account->tokens()->where('revoked', false)
            ->where('expires_at', '>', now())
            ->whereHas('client', fn (Builder $client) => $client->where('revoked', false))
            ->get();
        $knownTokens = $this->sessions($account)->where('channel', 'api')->pluck('credential_id')->flip();

        foreach ($tokens as $token) {
            if (! $knownTokens->has($token->getKey())) {
                $this->registerApi($account, $token);
            }
        }

        return $this->sessions($account)->whereNull('revoked_at')->where('expires_at', '>', now())
            ->where(fn (Builder $query) => $query->where('channel', 'web')->orWhereIn('credential_id', $tokens->modelKeys()))
            ->orderByRaw('COALESCE(last_activity_at, signed_in_at) DESC')
            ->orderByDesc('id')
            ->get();
    }

    public function retireWeb(Account $account, string $credential): void
    {
        $this->sessions($account)->where('channel', 'web')->where('credential_id', $credential)
            ->whereNull('revoked_at')->update(['revoked_at' => now()]);
    }

    public function revokeDevice(Request $request, string $id): bool
    {
        return DB::transaction(function () use ($request, $id): bool {
            $account = $this->lockActiveWebAccount($request);
            $device = $this->sessions($account)->whereKey($id)->firstOrFail();

            if ($device->revoked_at === null) {
                if ($device->channel === 'api') {
                    $this->revokeApiTokens($account, $device->credential_id);
                }
                $device->update(['revoked_at' => now()]);
            }

            return $device->channel === 'web' && $device->credential_id === $this->webCredential($request);
        }, 3);
    }

    public function revokeAll(Request $request): void
    {
        DB::transaction(function () use ($request): void {
            $account = $this->lockActiveWebAccount($request);
            $this->invalidateAll($account);
            if (! $account->save()) {
                throw new RuntimeException('Unable to save the session version.');
            }
        }, 3);
    }

    public function changePassword(Request $request): void
    {
        DB::transaction(function () use ($request): void {
            $account = $this->lockActiveWebAccount($request);

            if (! Hash::check($request->input('current_password'), $account->getAuthPassword())) {
                throw ValidationException::withMessages(['current_password' => t('The current password is incorrect.')]);
            }

            $account->password = Hash::make($request->input('password'));
            if ($request->boolean('logout_all_devices')) {
                $this->invalidateAll($account);
            }
            if (! $account->save()) {
                throw new RuntimeException('Unable to save the new password.');
            }
        }, 3);
    }

    public function endCurrentWeb(Request $request): void
    {
        Auth::guard('web')->logoutCurrentDevice();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
    }

    private function lockAccount(Account $account): Account
    {
        return $account->newQuery()->whereKey($account->getKey())->lockForUpdate()->firstOrFail();
    }

    private function lockActiveWebAccount(Request $request): Account
    {
        $account = $this->lockAccount($request->user());
        $revoked = $this->sessions($account)->where('channel', 'web')
            ->where('credential_id', $this->webCredential($request))->whereNotNull('revoked_at')->exists();

        if (! $this->hasCurrentVersion($request, $account) || $revoked) {
            throw new AuthenticationException();
        }

        return $account;
    }

    private function hasCurrentVersion(Request $request, Account $account): bool
    {
        return (int) $request->session()->get(self::VERSION_KEY, 0) === (int) $account->session_version;
    }

    private function invalidateAll(Account $account): void
    {
        $account->session_version = (int) $account->session_version + 1;
        if ($account->getRememberToken()) {
            $account->setRememberToken(Str::random(60));
        }
        $this->sessions($account)->whereNull('revoked_at')->update(['revoked_at' => now()]);
        $this->revokeApiTokens($account);
    }

    private function revokeApiTokens(Account $account, ?string $credential = null): void
    {
        $tokens = $account->tokens()->getQuery();
        if ($credential !== null) {
            $tokens->whereKey($credential);
        }

        Passport::refreshToken()->newQuery()->where('revoked', false)
            ->whereIn('access_token_id', (clone $tokens)->select('id'))->update(['revoked' => true]);
        $tokens->where('revoked', false)->update(['revoked' => true]);
    }

    private function sessions(Account $account): Builder
    {
        return AccountSession::query()->where('account_id', $account->getKey());
    }

    private function registerApi(Account $account, Token $token, ?Request $request = null, array $location = []): AccountSession
    {
        return $this->register($account, 'api', $token->getKey(), [
            'signed_in_at' => $token->created_at,
            'last_activity_at' => $request ? now() : null,
            'expires_at' => $token->expires_at,
        ] + $location + ($request ? $this->identify($request) : []));
    }

    private function register(Account $account, string $channel, string $credential, array $data): AccountSession
    {
        return AccountSession::query()->firstOrCreate([
            'account_id' => $account->getKey(),
            'channel' => $channel,
            'credential_id' => $credential,
        ], ['id' => (string) Str::uuid()] + $data);
    }

    private function touch(AccountSession $device, array $data): bool
    {
        if ($device->revoked_at !== null) {
            return false;
        }

        $now = now();
        if ($device->last_activity_at === null || $device->last_activity_at->lte($now->copy()->subSeconds(30))) {
            AccountSession::query()->whereKey($device->getKey())->whereNull('revoked_at')
                ->update(['last_activity_at' => $now] + $data);
        }

        return true;
    }

    private function identify(Request $request): array
    {
        $detector = new DeviceDetector(substr($request->userAgent() ?? '', 0, 1024));
        $detector->parse();
        $model = trim($detector->getBrandName().' '.$detector->getModel());

        return [
            'device_type' => Str::limit($detector->getDeviceName() ?: 'unknown', 24, ''),
            'device_name' => Str::limit($model, 180, '') ?: null,
            'client_name' => Str::limit($detector->getClient('name'), 100, '') ?: null,
            'platform' => Str::limit(trim($detector->getOs('name').' '.$detector->getOs('version')), 100, '') ?: null,
        ];
    }

    private function signInLocation(Request $request): array
    {
        $address = filter_var($request->ip(), FILTER_VALIDATE_IP, FILTER_FLAG_GLOBAL_RANGE);
        $database = config('geoip.services.maxmind_database');
        $path = $database['database_path'] ?? null;

        if ($address === false || ! is_string($path) || ! is_file($path) || ! is_readable($path)) {
            return [];
        }

        try {
            $reader = new Reader($path, $database['locales'] ?? ['en']);
            $record = $reader->city($address);
        } catch (AddressNotFoundException|InvalidDatabaseException|InvalidArgumentException|BadMethodCallException) {
            return [];
        } finally {
            if (isset($reader)) {
                $reader->close();
            }
        }

        return [
            'login_city' => Str::limit($record->city->name ?? '', 150, '') ?: null,
            'login_region' => Str::limit($record->mostSpecificSubdivision->name ?? '', 150, '') ?: null,
            'login_country' => Str::limit($record->country->name ?? '', 150, '') ?: null,
        ];
    }
}
