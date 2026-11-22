<?php

namespace Tests\Feature;

use App\Models\Awesome_Admin\Account;
use App\Services\CmsStorage\StorageProfiles;
use App\Services\FileManagerV2\FileManagerV2Storage;
use Aws\CommandInterface;
use Aws\S3\S3Client;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use League\Flysystem\UnableToWriteFile;
use Psr\Http\Message\RequestInterface;
use RuntimeException;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CmsMediaStorageTest extends TestCase
{
    private StorageProfiles $profiles;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
            'filesystems.disks.public.root' => base_path('project-artifacts/storage-settings-card-toggle-20261122/qc/phpunit-disks/baseline'),
            'filesystems.cms_local_root' => base_path('project-artifacts/storage-settings-card-toggle-20261122/qc/phpunit-disks/profiles'),
            'filemanager_v2.cache.store' => 'array',
        ]);
        DB::purge('sqlite');
        Storage::forgetDisk('public');
        (require database_path('migrations/2026_11_22_100000_create_cms_storage_settings.php'))->up();
        $this->profiles = app(StorageProfiles::class);
    }

    public function test_read_prefers_current_and_checks_only_the_immediately_previous_profile(): void
    {
        $media = Storage::disk('public');
        $key = 'avatars/'.str()->uuid().'.png';
        $media->put($key, 'local');

        $first = $this->activateLocal('Profile B');
        $this->assertSame('local', $this->profiles->state()['previous']);
        $this->assertSame('local', $media->get($key));
        $this->profiles->disk($first)->put($key, 'profile-b');
        $this->assertSame('profile-b', Storage::disk('public')->get($key));

        $second = $this->activateLocal('Profile C');
        $this->assertSame($first, $this->profiles->state()['previous']);
        $this->assertSame('profile-b', $media->get($key));
        $this->profiles->disk($first)->delete($key);
        $this->assertFalse($media->fileExists($key));
        $this->assertSame('local', $this->profiles->disk('local')->get($key));
        $media->put($key, 'profile-c');
        $this->assertSame('profile-c', $this->profiles->disk($second)->get($key));
    }

    public function test_replacement_deletes_both_copies_before_upload_and_restores_on_rollback(): void
    {
        $current = $this->activateLocal('Current');
        $key = 'site-logo/'.str()->uuid().'.png';
        $newKey = 'site-logo/'.str()->uuid().'.png';
        $local = $this->profiles->disk('local');
        $active = $this->profiles->disk($current);
        $local->put($key, 'old-local');
        $active->put($key, 'old-active');

        $media = Storage::disk('public');
        DB::beginTransaction();
        $media->delete($key);
        $this->assertFalse($local->fileExists($key));
        $this->assertFalse($active->fileExists($key));
        $media->put($newKey, 'replacement');
        DB::rollBack();

        $this->assertSame('old-local', $local->get($key));
        $this->assertSame('old-active', $active->get($key));
        $this->assertFalse($active->fileExists($newKey));

        DB::beginTransaction();
        $media->delete($key);
        $media->put($key, 'same-key replacement');
        DB::rollBack();
        $this->assertSame('old-local', $local->get($key));
        $this->assertSame('old-active', $active->get($key));

        DB::transaction(function () use ($media, $key, $newKey): void {
            $media->delete($key);
            $media->put($newKey, 'replacement');
        });
        $this->assertFalse($local->fileExists($key));
        $this->assertFalse($active->fileExists($key));
        $this->assertSame('replacement', $media->get($newKey));
    }

    public function test_activation_requires_test_of_the_exact_saved_revision(): void
    {
        $profile = $this->profiles->save(null, ['name' => 'First draft', 'driver' => 'local']);

        $this->expectException(\Illuminate\Validation\ValidationException::class);
        $this->profiles->activate($profile['id'], $profile['revision'], 'local', 1);
    }

    public function test_media_route_reads_the_selected_bytes_and_denies_private_paths(): void
    {
        $previous = $this->profiles->disk('local');
        $key = 'ckfinder/articles/'.str()->uuid().'.txt';
        $previous->put($key, 'older object');
        $current = $this->activateLocal('New profile');

        $this->get('/storage/'.$key)->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff');
        $this->profiles->disk($current)->put($key, 'new object');
        $this->assertSame('new object', Storage::disk('public')->get($key));
        $this->get('/storage/ckfinder/.ckfinder/logs/app.log')->assertNotFound();
        $this->get('/storage/filemanager_v2/runtime/chunks')->assertNotFound();
    }

    public function test_saved_secret_is_encrypted_and_never_part_of_the_profile_payload(): void
    {
        $this->profiles->save(null, [
            'name' => 'S3', 'driver' => 's3', 'provider' => 'aws', 'bucket' => 'phoenix-test',
            'region' => 'us-east-1', 'root' => 'media', 'access_key' => 'test-key', 'secret_key' => 'test-secret',
        ]);

        $stored = DB::table('cms_storage_settings')->value('state');
        $this->assertStringNotContainsString('test-secret', $stored);
        $this->assertStringNotContainsString('test-key', json_encode($this->profiles->overview()));
        $this->assertTrue($this->profiles->overview()['profiles'][1]['credentialsConfigured']);
    }

    public function test_storage_settings_routes_protect_mutation_and_hide_secrets_on_validation_error(): void
    {
        $route = route('cms.admin.awesome_admin.storage.create');
        $this->post($route, ['name' => 'Guest'])->assertRedirect('/auth/login');

        $member = new Account();
        $member->forceFill(['id' => 123]);
        $member->setRelation('roles', new Collection([new Role(['name' => 'General Member', 'guard_name' => 'web'])]));
        $this->actingAs($member)->post($route, ['name' => 'Blocked'])->assertForbidden();
        $this->assertCount(1, $this->profiles->overview()['profiles']);

        $member->setRelation('roles', new Collection([new Role(['name' => 'Super Admin', 'guard_name' => 'web'])]));
        $this->actingAs($member)->post($route, [
            'name' => 'Invalid', 'driver' => 's3', 'provider' => 'http://127.0.0.1',
            'bucket' => 'test-bucket', 'region' => 'us-east-1', 'root' => '../incorrect',
            'access_key' => 'fake-access', 'secret_key' => 'fake-secret',
        ])->assertSessionHasErrors(['provider', 'root'])
            ->assertSessionMissing('_old_input.access_key')
            ->assertSessionMissing('_old_input.secret_key');

        $this->post($route, ['name' => 'Saved through web', 'driver' => 'local'])
            ->assertRedirect(route('cms.admin.awesome_admin.storage'));
        $this->assertCount(2, $this->profiles->overview()['profiles']);
    }

    public function test_storage_switch_with_a_local_s3_emulator_and_file_manager(): void
    {
        $endpoint = getenv('CMS_STORAGE_QA_S3_ENDPOINT');
        if ($endpoint !== 'http://127.0.0.1:18731') {
            $this->markTestSkipped('Run with the isolated loopback S3 emulator enabled.');
        }
        $base = [
            'key' => 'phoenix-test-id', 'secret' => 'phoenix-test-secret',
            'endpoint' => $endpoint, 'use_path_style_endpoint' => true,
            'region' => 'us-east-1',
        ];
        config([
            'filesystems.disks.s3_minio' => ['driver' => 's3', ...$base],
            'filemanager_v2.local.files_root' => base_path('project-artifacts/storage-settings-card-toggle-20261122/qc/phpunit-disks/filemanager/files'),
            'filemanager_v2.local.metadata_root' => base_path('project-artifacts/storage-settings-card-toggle-20261122/qc/phpunit-disks/filemanager/metadata'),
            'filemanager_v2.local.cache_root' => base_path('project-artifacts/storage-settings-card-toggle-20261122/qc/phpunit-disks/filemanager/cache'),
            'filemanager_v2.local.runtime_root' => base_path('project-artifacts/storage-settings-card-toggle-20261122/qc/phpunit-disks/filemanager/runtime'),
            'filemanager_v2.settings.root' => base_path('project-artifacts/storage-settings-card-toggle-20261122/qc/phpunit-disks/filemanager/settings'),
            'filemanager_v2.cache.store' => 'array',
        ]);
        $client = new S3Client([
            ...$base, 'version' => 'latest',
            'credentials' => ['key' => $base['key'], 'secret' => $base['secret']],
        ]);
        $bucket = 'phoenix-fixture-'.strtolower((string) str()->ulid());
        $client->createBucket(['Bucket' => $bucket]);
        $client->putBucketOwnershipControls(['Bucket' => $bucket, 'OwnershipControls' => [
            'Rules' => [['ObjectOwnership' => 'BucketOwnerEnforced']],
        ]]);
        $profile = $this->profiles->save(null, [
            'name' => 'Emulator', 'driver' => 's3', 'provider' => 'minio', 'bucket' => $bucket,
            'region' => 'us-east-1', 'root' => 'qa',
        ]);
        $s3 = $this->profiles->disk($profile['revision']);
        $aclHeaders = [];
        $s3->getClient()->getHandlerList()->appendSign(static function (callable $handler) use (&$aclHeaders): callable {
            return static function (CommandInterface $command, RequestInterface $request) use ($handler, &$aclHeaders) {
                if ($command->getName() === 'PutObject') {
                    $aclHeaders[] = $request->getHeaderLine('x-amz-acl');
                }

                return $handler($command, $request);
            };
        }, 'qa-acl-check');
        $media = Storage::disk('public');
        $key = 'articles/'.str()->uuid().'.png';
        $media->put($key, 'original-on-local');
        $this->assertTrue($this->profiles->test($profile['id'], $profile['revision'])['passed']);
        $this->profiles->activate($profile['id'], $profile['revision'], 'local', 1);
        $this->assertSame('original-on-local', $media->get($key));
        $this->get('/storage/'.$key)->assertOk();

        $media->put($key, 'replacement-on-s3');
        $this->assertFalse($this->profiles->disk('local')->fileExists($key));
        $this->assertSame('replacement-on-s3', $s3->get($key));
        $this->assertSame([''], $aclHeaders);
        $location = $this->get('/storage/'.$key)->assertStatus(307)->headers->get('Location');
        $this->assertStringStartsWith($endpoint.'/'.$bucket.'/qa/articles/', $location);
        $this->assertSame('replacement-on-s3', Http::get($location)->throw()->body());
        $this->head('/storage/'.$key)->assertOk();

        $this->profiles->disk('local')->put($key, 'old-copy-on-local');
        $failWrite = true;
        $s3->getClient()->getHandlerList()->appendInit(static function (callable $next) use (&$failWrite, $key): callable {
            return static function (CommandInterface $command, $request) use ($next, &$failWrite, $key) {
                if ($failWrite && $command->getName() === 'PutObject' && $command['Key'] === 'qa/'.$key) {
                    $failWrite = false;
                    throw new RuntimeException('Isolated upload failure');
                }

                return $next($command, $request);
            };
        }, 'qa-write-failure');
        try {
            $media->put($key, 'new-but-failing');
            $this->fail('The storage error did not surface.');
        } catch (UnableToWriteFile) {
            $this->assertSame('old-copy-on-local', $this->profiles->disk('local')->get($key));
            $this->assertSame('replacement-on-s3', $s3->get($key));
        }

        $manager = app(FileManagerV2Storage::class);
        $current = $profile['revision'];
        $this->assertSame($current, $manager->bootstrap()['defaultStorage']);
        $file = $manager->upload($current, '', UploadedFile::fake()->createWithContent('fixture.txt', 'private'));
        $this->assertSame('private', $manager->disk($current)->get($file['path']));
        $this->get('/storage/filemanager_v2/files/'.$file['path'])->assertNotFound();
        $manager->delete($current, $file['path']);
        $this->assertFalse($manager->disk($current)->fileExists($file['path']));
        $media->delete($key);
        $this->assertFalse($s3->fileExists($key));
        $this->assertFalse($this->profiles->disk('local')->fileExists($key));

        $upload = $manager->startUpload($current, '', 'parted.txt', 10, 2, hash('sha256', 'helloworld'));
        $manager->storeChunk($upload['id'], 0, UploadedFile::fake()->createWithContent('part-a.txt', 'hello'));
        $next = $this->activateLocal('After S3');
        $this->assertSame($next, $manager->bootstrap()['defaultStorage']);
        $manager->storeChunk($upload['id'], 1, UploadedFile::fake()->createWithContent('part-b.txt', 'world'));
        $completed = $manager->completeUpload($upload['id']);
        $this->assertSame($current, $completed['storage']);
        $this->assertSame('helloworld', $manager->disk($current)->get($completed['path']));
        $this->assertFalse($manager->disk($next)->fileExists($completed['path']));
    }

    private function activateLocal(string $name): string
    {
        $current = $this->profiles->state()['active'];
        $profile = $this->profiles->save(null, ['name' => $name, 'driver' => 'local']);
        $result = $this->profiles->test($profile['id'], $profile['revision']);
        $this->assertTrue($result['passed']);
        $this->profiles->activate($profile['id'], $profile['revision'], $current, 1);

        return $profile['revision'];
    }
}
