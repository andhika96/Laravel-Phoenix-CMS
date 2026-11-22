<?php

namespace App\Services\CmsStorage;

use Closure;
use Illuminate\Filesystem\FilesystemAdapter as Disk;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use League\Flysystem\Config;
use League\Flysystem\FileAttributes;
use League\Flysystem\FilesystemAdapter;
use League\Flysystem\UnableToCheckFileExistence;
use League\Flysystem\UnableToReadFile;
use RuntimeException;
use Throwable;
use WeakMap;

final class MediaAdapter implements FilesystemAdapter
{
    public const ROOTS = [
        'articles', 'avatars', 'ckfinder', 'coverimage', 'events', 'favicons',
        'gallery', 'icons', 'images', 'page_themes', 'photos', 'site-logo', 'slideshow', 'thumbnail',
    ];

    private ?WeakMap $registeredRollbacks = null;

    public function __construct(private readonly string $prefix = '')
    {
    }

    public static function manages(string $path): bool
    {
        return in_array(explode('/', $path, 2)[0], self::ROOTS, true);
    }

    public static function validPublicPath(string $path): bool
    {
        if ($path === '' || str_contains($path, '\\') || preg_match('/[\x00-\x1f\x7f]/', $path)) {
            return false;
        }
        foreach (explode('/', $path) as $segment) {
            if ($segment === '' || str_starts_with($segment, '.')) {
                return false;
            }
        }

        return !in_array(explode('/', $path, 2)[0], ['filemanager', 'filemanager_v2'], true);
    }

    public function getUrl(string $path): string
    {
        return $this->profiles()->publicLocal()->url($this->key($path));
    }

    public function readDisk(string $path): ?Disk
    {
        $key = $this->key($path);
        $failure = null;
        foreach ($this->candidates($key) as $disk) {
            try {
                if ($disk->fileExists($key)) {
                    return $disk;
                }
            } catch (UnableToCheckFileExistence $error) {
                $failure = $error;
            }
        }
        if ($failure !== null) {
            throw $failure;
        }

        return null;
    }

    public function fileExists(string $path): bool
    {
        return $this->readDisk($path) !== null;
    }

    public function directoryExists(string $path): bool
    {
        $key = $this->key($path);
        foreach ($this->candidates($key) as $disk) {
            if ($disk->directoryExists($key)) {
                return true;
            }
        }

        return false;
    }

    public function write(string $path, string $contents, Config $config): void
    {
        $key = $this->key($path);
        $this->mutate($key, static fn (FilesystemAdapter $adapter) => $adapter->write($key, $contents, $config));
    }

    public function writeStream(string $path, $contents, Config $config): void
    {
        $key = $this->key($path);
        $this->mutate($key, static fn (FilesystemAdapter $adapter) => $adapter->writeStream($key, $contents, $config));
    }

    public function read(string $path): string
    {
        return $this->adapterForRead($path)->read($this->key($path));
    }

    public function readStream(string $path)
    {
        return $this->adapterForRead($path)->readStream($this->key($path));
    }

    public function delete(string $path): void
    {
        $this->mutate($this->key($path), null);
    }

    public function deleteDirectory(string $path): void
    {
        $key = $this->key($path);
        $disks = array_reverse($this->candidates($key));
        foreach ($disks as $disk) {
            if ($disk->directoryExists($key)) {
                $disk->getAdapter()->deleteDirectory($key);
            }
        }
    }

    public function createDirectory(string $path, Config $config): void
    {
        $key = $this->key($path);
        $this->candidates($key)[0]->getAdapter()->createDirectory($key, $config);
    }

    public function setVisibility(string $path, string $visibility): void
    {
        $disk = $this->readDisk($path) ?? throw UnableToReadFile::fromLocation($path);
        if ($disk->getConfig()['driver'] === 'local') {
            $disk->setVisibility($this->key($path), $visibility);
        }
    }

    public function visibility(string $path): FileAttributes
    {
        $disk = $this->readDisk($path) ?? throw UnableToReadFile::fromLocation($path);

        return new FileAttributes($path, visibility: $disk->getConfig()['driver'] === 's3' ? 'private' : $disk->getVisibility($this->key($path)));
    }

    public function mimeType(string $path): FileAttributes
    {
        return $this->adapterForRead($path)->mimeType($this->key($path))->withPath($path);
    }

    public function lastModified(string $path): FileAttributes
    {
        return $this->adapterForRead($path)->lastModified($this->key($path))->withPath($path);
    }

    public function fileSize(string $path): FileAttributes
    {
        return $this->adapterForRead($path)->fileSize($this->key($path))->withPath($path);
    }

    public function listContents(string $path, bool $deep): iterable
    {
        $key = $this->key($path);
        $seen = [];
        foreach ($this->candidates($key) as $disk) {
            foreach ($disk->getAdapter()->listContents($key, $deep) as $entry) {
                $entryKey = $entry->path();
                if (isset($seen[$entryKey]) || (self::manages($key) && !self::validPublicPath($entryKey))) {
                    continue;
                }
                $seen[$entryKey] = true;
                yield $entry->withPath($this->prefix === '' ? $entryKey : substr($entryKey, strlen($this->prefix) + 1));
            }
        }
    }

    public function copy(string $source, string $destination, Config $config): void
    {
        $stream = $this->readStream($source);
        try {
            $this->writeStream($destination, $stream, $config);
        } finally {
            fclose($stream);
        }
    }

    public function move(string $source, string $destination, Config $config): void
    {
        if ($source === $destination) {
            return;
        }
        $this->copy($source, $destination, $config);
        $this->delete($source);
    }

    private function key(string $path): string
    {
        return $this->prefix === '' ? $path : rtrim($this->prefix.'/'.$path, '/');
    }

    private function profiles(): StorageProfiles
    {
        return app(StorageProfiles::class);
    }

    /** @return list<Disk> */
    private function candidates(string $key): array
    {
        $profiles = $this->profiles();
        if (!self::manages($key)) {
            return [$profiles->publicLocal()];
        }
        if (!self::validPublicPath($key)) {
            throw new RuntimeException('Media path is not valid.');
        }

        $state = $profiles->state();
        $disks = [$profiles->disk($state['active'])];
        if ($state['previous'] !== null) {
            $disks[] = $profiles->disk($state['previous']);
        }

        return $disks;
    }

    private function adapterForRead(string $path): FilesystemAdapter
    {
        return $this->readDisk($path)?->getAdapter() ?? throw UnableToReadFile::fromLocation($path);
    }

    private function mutate(string $key, ?Closure $write): void
    {
        $disks = $this->candidates($key);
        $active = $disks[0]->getAdapter();
        if (!self::manages($key)) {
            $write === null ? $active->delete($key) : $write($active);

            return;
        }

        Cache::store(config('filemanager_v2.cache.store', 'file'))
            ->lock('cms-media:'.hash('sha256', $key), 150)->block(8, function () use ($key, $disks, $active, $write): void {
                $backups = [];
                $deleted = [];
                $writeStarted = false;
                try {
                    foreach (array_reverse($disks) as $disk) {
                        if ($disk->fileExists($key)) {
                            $backups[] = [$disk, $this->snapshot($disk, $key)];
                        }
                    }
                    foreach ($backups as $backup) {
                        [$disk] = $backup;
                        $deleted[] = $backup;
                        $disk->delete($key);
                    }
                    if ($write !== null) {
                        $writeStarted = true;
                        $write($active);
                    }
                } catch (Throwable $error) {
                    $this->restore($key, $deleted, $writeStarted ? $disks[0] : null);

                    throw $error;
                }

                if ($this->registerRollback($key)) {
                    DB::afterRollBack(fn () => $this->restore($key, $backups, $disks[0]));
                    DB::afterCommit(static function () use ($backups): void {
                        foreach ($backups as [, $backup]) {
                            fclose($backup);
                        }
                    });
                } else {
                    foreach ($backups as [, $backup]) {
                        fclose($backup);
                    }
                }
            });
    }

    private function registerRollback(string $key): bool
    {
        if (DB::transactionLevel() === 0) {
            return false;
        }
        $connection = DB::connection()->getName();
        $transaction = app('db.transactions')->getPendingTransactions()->last(
            static fn ($record): bool => $record->connection === $connection,
        );
        if ($transaction === null) {
            return true;
        }

        $this->registeredRollbacks ??= new WeakMap();
        $registered = $this->registeredRollbacks[$transaction] ?? [];
        if (isset($registered[$key])) {
            return false;
        }

        $registered[$key] = true;
        $this->registeredRollbacks[$transaction] = $registered;

        return true;
    }

    private function snapshot(Disk $disk, string $key)
    {
        $copy = tmpfile();
        if ($copy === false) {
            throw new RuntimeException('A temporary rollback copy could not be created.');
        }
        try {
            $size = $disk->size($key);
            $source = $disk->readStream($key);
            try {
                if (stream_copy_to_stream($source, $copy) !== $size) {
                    throw new RuntimeException('A rollback copy could not be read.');
                }
            } finally {
                fclose($source);
            }
        } catch (Throwable $error) {
            fclose($copy);
            throw $error;
        }

        return $copy;
    }

    private function restore(string $key, array $backups, ?Disk $newDisk): void
    {
        try {
            if ($newDisk !== null) {
                $newDisk->delete($key);
            }
        } finally {
            $failure = null;
            foreach ($backups as [$disk, $backup]) {
                try {
                    rewind($backup);
                    $disk->writeStream($key, $backup);
                } catch (Throwable $error) {
                    $failure = $error;
                    $this->preserveForRecovery($disk, $key, $backup);
                } finally {
                    fclose($backup);
                }
            }
            if ($failure !== null) {
                throw $failure;
            }
        }
    }

    private function preserveForRecovery(Disk $disk, string $key, $backup): void
    {
        try {
            $directory = storage_path('app/cms-storage-recovery');
            File::ensureDirectoryExists($directory, 0700, true);
            $copy = tempnam($directory, 'media-');
            if ($copy === false || !copy(stream_get_meta_data($backup)['uri'], $copy)) {
                throw new RuntimeException('The recovery copy could not be saved.');
            }
            $config = array_intersect_key($disk->getConfig(), array_flip(['driver', 'root', 'bucket', 'region', 'endpoint']));
            Log::error('CMS media rollback requires recovery.', ['file' => $copy, 'key' => $key, 'storage' => $config]);
        } catch (Throwable $error) {
            report($error);
        }
    }
}
