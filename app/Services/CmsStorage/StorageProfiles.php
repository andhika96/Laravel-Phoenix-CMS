<?php

namespace App\Services\CmsStorage;

use Aws\CommandInterface;
use Aws\Middleware;
use Illuminate\Database\QueryException;
use Illuminate\Filesystem\AwsS3V3Adapter;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

final class StorageProfiles
{
    private const TABLE = 'cms_storage_settings';

    private const PROVIDERS = [
        'aws' => ['disk' => 's3', 'label' => 'Amazon S3'],
        'r2' => ['disk' => 's3_r2', 'label' => 'Cloudflare R2'],
        'spaces' => ['disk' => 's3_do', 'label' => 'DigitalOcean Spaces'],
        'b2' => ['disk' => 's3_b2', 'label' => 'Backblaze B2'],
        'idcloudhost' => ['disk' => 's3_idcloudhost', 'label' => 'IDCloudHost'],
        'minio' => ['disk' => 's3_minio', 'label' => 'MinIO'],
    ];

    private ?array $snapshot = null;

    private array $disks = [];

    public static function initialState(): array
    {
        return [
            'active' => 'local',
            'previous' => null,
            'drafts' => ['local' => 'local'],
            'revisions' => [
                'local' => ['id' => 'local', 'name' => 'Local Laravel', 'driver' => 'local'],
            ],
            'activated' => ['local' => true],
        ];
    }

    public function state(): array
    {
        if ($this->snapshot !== null) {
            return $this->snapshot;
        }

        try {
            $state = DB::table(self::TABLE)->where('id', 1)->value('state');
        } catch (QueryException $error) {
            $missingTable = in_array($error->errorInfo[0] ?? null, ['42S02', '42P01'], true)
                || str_contains($error->getMessage(), 'no such table: '.self::TABLE);
            if (!$missingTable) {
                throw $error;
            }

            $state = null;
        }

        return $this->snapshot = $state === null
            ? self::initialState()
            : json_decode($state, true, flags: JSON_THROW_ON_ERROR);
    }

    public function overview(): array
    {
        $state = $this->state();
        $profiles = [];
        foreach ($state['drafts'] as $revision) {
            $profiles[] = $this->summary($state, $revision);
        }

        return [
            'active' => $this->summary($state, $state['active']),
            'previous' => $state['previous'] === null ? null : $this->summary($state, $state['previous']),
            'profiles' => $profiles,
            'providers' => array_map(static fn (array $provider): string => $provider['label'], self::PROVIDERS),
        ];
    }

    public function save(?string $id, array $input, ?string $expectedRevision = null): array
    {
        $id ??= $this->newId();
        $revision = $this->newId();

        return $this->change(function (array &$state) use ($id, $input, $expectedRevision, $revision): array {
            $oldRevision = $state['drafts'][$id] ?? null;
            if ($oldRevision !== $expectedRevision) {
                $this->stale();
            }

            $old = $state['revisions'][$oldRevision] ?? [];
            $profile = ['id' => $id, 'name' => $input['name'], 'driver' => $input['driver']];
            if ($id === 'local' && $profile['driver'] !== 'local') {
                throw ValidationException::withMessages(['driver' => 'Profil Local Laravel harus tetap memakai driver Local.']);
            }

            if ($profile['driver'] === 's3') {
                $provider = $input['provider'];
                $bucket = $input['bucket'];
                $root = array_key_exists('root', $input) ? ($input['root'] ?? '') : 'phoenix';
                $canReuseKeys = ($old['provider'] ?? null) === $provider && ($old['bucket'] ?? null) === $bucket;
                $profile += [
                    'provider' => $provider,
                    'bucket' => $bucket,
                    'region' => $input['region'],
                    'root' => trim($root, '/'),
                    'access_key' => filled($input['access_key'] ?? null) ? Crypt::encryptString($input['access_key']) : ($canReuseKeys ? ($old['access_key'] ?? null) : null),
                    'secret_key' => filled($input['secret_key'] ?? null) ? Crypt::encryptString($input['secret_key']) : ($canReuseKeys ? ($old['secret_key'] ?? null) : null),
                ];
            }

            if ($oldRevision !== null && !isset($state['activated'][$oldRevision])) {
                unset($state['revisions'][$oldRevision]);
            }
            $state['drafts'][$id] = $revision;
            $state['revisions'][$revision] = $profile;

            return $this->summary($state, $revision);
        });
    }

    public function test(string $id, string $revision): array
    {
        $this->assertDraft($this->state(), $id, $revision);
        $probe = '.phoenix-storage-check/'.Str::uuid().'.txt';
        $payload = Str::random(64);
        $steps = ['write' => 'pending', 'read' => 'pending', 'delete' => 'pending'];
        $disk = null;
        $attemptedWrite = false;
        $step = 'write';

        try {
            $disk = $this->disk($revision, probe: true);
            $attemptedWrite = true;
            if (!$disk->put($probe, $payload)) {
                throw new RuntimeException('Write failed.');
            }
            $steps[$step] = 'passed';
            $step = 'read';
            if (!$disk->fileExists($probe) || !hash_equals($payload, (string) $disk->get($probe))) {
                throw new RuntimeException('Read verification failed.');
            }
            $steps[$step] = 'passed';
        } catch (Throwable) {
            $steps[$step] = 'failed';
        } finally {
            if ($disk !== null && $attemptedWrite) {
                try {
                    $steps['delete'] = $disk->delete($probe) && !$disk->fileExists($probe) ? 'passed' : 'failed';
                } catch (Throwable) {
                    $steps['delete'] = 'failed';
                }
            }
        }

        $result = [
            'passed' => !array_diff($steps, ['passed']),
            'steps' => $steps,
            'tested_at' => now()->toIso8601String(),
        ];

        return $this->change(function (array &$state) use ($id, $revision, $result): array {
            $this->assertDraft($state, $id, $revision);
            $state['revisions'][$revision]['test'] = $result;

            return $result;
        });
    }

    public function activate(string $id, string $revision, string $expectedActive, int|string $actor): void
    {
        $this->change(function (array &$state) use ($id, $revision, $expectedActive, $actor): void {
            $this->assertDraft($state, $id, $revision);
            if ($state['active'] !== $expectedActive) {
                $this->stale();
            }
            if (!($state['revisions'][$revision]['test']['passed'] ?? false)) {
                throw ValidationException::withMessages(['profile' => 'Jalankan Test Connection sampai lulus sebelum mengaktifkan profil.']);
            }
            if ($revision === $state['active']) {
                return;
            }

            $current = $state['revisions'][$state['active']];
            $next = $state['revisions'][$revision];
            if ($this->location($current) !== $this->location($next)) {
                $state['previous'] = $state['active'];
            }
            $state['active'] = $revision;
            $state['activated'][$revision] = true;
            $state['activated_at'] = now()->toIso8601String();
            $state['activated_by'] = $actor;
        });
    }

    public function remove(string $id, string $revision): void
    {
        $this->change(function (array &$state) use ($id, $revision): void {
            $this->assertDraft($state, $id, $revision);
            if (!$this->canRemove($state, $id)) {
                throw ValidationException::withMessages(['profile' => 'Profil yang pernah aktif masih diperlukan untuk akses file terkait.']);
            }
            unset($state['drafts'][$id], $state['revisions'][$revision]);
        });
    }

    public function publicLocal(): FilesystemAdapter
    {
        return $this->disks['_public'] ??= Storage::build([
            ...config('filesystems.disks.public'),
            'driver' => 'local',
            'throw' => true,
        ]);
    }

    public function disk(string $revision, string $scope = '', bool $probe = false): FilesystemAdapter
    {
        $profile = $this->state()['revisions'][$revision] ?? throw new RuntimeException('Storage revision is unavailable.');
        $cacheKey = $revision.':'.$scope;

        return $probe ? $this->buildDisk($profile, $scope, true)
            : ($this->disks[$cacheKey] ??= $this->buildDisk($profile, $scope, false));
    }

    private function buildDisk(array $profile, string $scope, bool $probe): FilesystemAdapter
    {
        if ($profile['driver'] === 'local') {
            if ($profile['id'] === 'local' && $scope === '') {
                return $this->publicLocal();
            }

            $root = $profile['id'] === 'local'
                ? config('filesystems.disks.public.root')
                : rtrim(config('filesystems.cms_local_root', storage_path('app/cms-storage')), '/\\').'/'.$profile['id'];

            return Storage::build([
                'driver' => 'local',
                'root' => $root.($scope === '' ? '' : '/'.$scope),
                'throw' => true,
            ]);
        }

        $provider = self::PROVIDERS[$profile['provider']]['disk'];
        $connection = config('filesystems.disks.'.$provider, []);
        if ($profile['access_key'] !== null && $profile['secret_key'] !== null) {
            $connection['key'] = Crypt::decryptString($profile['access_key']);
            $connection['secret'] = Crypt::decryptString($profile['secret_key']);
            unset($connection['token'], $connection['credentials']);
        }

        /** @var AwsS3V3Adapter $disk */
        $disk = Storage::build([
            ...$connection,
            'driver' => 's3',
            'bucket' => $profile['bucket'],
            'region' => $profile['region'],
            'root' => trim($profile['root'].'/'.$scope, '/'),
            'visibility' => 'private',
            'retain_visibility' => false,
            'throw' => true,
            'stream_reads' => true,
            'retries' => $probe ? 0 : 1,
            'http' => ['connect_timeout' => 3, 'timeout' => $probe ? 8 : 120],
        ]);
        // Object Ownership with ACLs disabled requires uploads to omit x-amz-acl.
        $disk->getClient()->getHandlerList()->appendInit(Middleware::mapCommand(static function (CommandInterface $command): CommandInterface {
            if (in_array($command->getName(), ['PutObject', 'CreateMultipartUpload', 'CopyObject'], true)) {
                unset($command['ACL']);
            }

            return $command;
        }), 'phoenix-no-object-acl');

        return $disk;
    }

    private function location(array $profile): string
    {
        if ($profile['driver'] === 'local') {
            return 'local:'.$profile['id'];
        }

        $disk = self::PROVIDERS[$profile['provider']]['disk'];
        $endpoint = config('filesystems.disks.'.$disk.'.endpoint') ?: 'aws';

        return $endpoint.':'.$profile['bucket'].':'.$profile['root'];
    }

    private function summary(array $state, string $revision): array
    {
        $profile = $state['revisions'][$revision];
        $id = $profile['id'];
        $location = $profile['driver'] === 'local'
            ? ($id === 'local' ? 'storage/app/public' : 'storage/app/cms-storage/'.$id)
            : 's3://'.$profile['bucket'].'/'.$profile['root'];

        return [
            ...array_intersect_key($profile, array_flip(['id', 'name', 'driver', 'provider', 'bucket', 'region', 'root', 'test'])),
            'revision' => $revision,
            'location' => $location,
            'active' => $id === $state['revisions'][$state['active']]['id'],
            'pending' => $id === $state['revisions'][$state['active']]['id'] && $revision !== $state['active'],
            'previous' => $state['previous'] !== null && $id === $state['revisions'][$state['previous']]['id'],
            'credentialsConfigured' => isset($profile['access_key'], $profile['secret_key']),
            'removable' => $this->canRemove($state, $id),
        ];
    }

    private function canRemove(array $state, string $id): bool
    {
        foreach ($state['activated'] as $revision => $used) {
            if ($state['revisions'][$revision]['id'] === $id) {
                return false;
            }
        }

        return true;
    }

    private function assertDraft(array $state, string $id, string $revision): void
    {
        abort_unless(isset($state['drafts'][$id]), 404);
        if ($state['drafts'][$id] !== $revision) {
            $this->stale();
        }
    }

    private function change(callable $save): mixed
    {
        [$state, $result] = DB::transaction(function () use ($save): array {
            $row = DB::table(self::TABLE)->where('id', 1)->lockForUpdate()->first();
            if ($row === null) {
                throw new RuntimeException('Storage settings row is unavailable.');
            }
            $state = json_decode($row->state, true, flags: JSON_THROW_ON_ERROR);
            $result = $save($state);
            DB::table(self::TABLE)->where('id', 1)->update(['state' => json_encode($state, JSON_THROW_ON_ERROR)]);

            return [$state, $result];
        });
        $this->snapshot = $state;

        return $result;
    }

    private function stale(): never
    {
        throw ValidationException::withMessages(['profile' => 'Konfigurasi sudah diubah. Muat ulang halaman dan coba kembali.']);
    }

    private function newId(): string
    {
        return 'cms-'.strtolower((string) Str::ulid());
    }
}
