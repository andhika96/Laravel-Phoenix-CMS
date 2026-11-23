<?php

use App\Models\Awesome_Admin\Account;
use Illuminate\Database\Eloquent\Collection;
use Spatie\Permission\Models\Role;
use App\Services\CmsStorage\StorageProfiles;
use Aws\S3\S3Client;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

final class CmsStorageEmptyPrefixCheckTest extends TestCase
{
    public function test_blank_form_prefix_and_explicit_root_disk(): void
    {
        $endpoint = 'http://127.0.0.1:18731';
        $s3Config = [
            'endpoint' => $endpoint,
            'use_path_style_endpoint' => true,
            'region' => 'us-east-1',
            'key' => 'qa-path-id',
            'secret' => 'qa-path-emulator',
        ];
        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
            'filesystems.disks.public.root' => __DIR__.'/media',
            'filesystems.disks.s3_minio' => ['driver' => 's3', ...$s3Config],
            'filemanager_v2.cache.store' => 'array',
        ]);
        DB::purge('sqlite');
        Storage::forgetDisk('public');
        (require database_path('migrations/2026_11_22_100000_create_cms_storage_settings.php'))->up();
        $admin = new Account();
        $admin->forceFill(['id' => 123]);
        $admin->setRelation('roles', new Collection([new Role(['name' => 'Super Admin', 'guard_name' => 'web'])]));
        $this->actingAs($admin)->postJson(route('cms.admin.awesome_admin.storage.create'), [
            'name' => 'Blank Prefix through form',
            'driver' => 's3',
            'provider' => 'minio',
            'bucket' => 'blank-prefix-qa',
            'region' => 'us-east-1',
            'root' => '',
        ])->assertOk()
            ->assertJsonPath('data.profiles.1.root', 'phoenix')
            ->assertJsonPath('data.profiles.1.location', 's3://blank-prefix-qa/phoenix');
        Schema::create('asset_path_fixtures', static function (Blueprint $table): void {
            $table->id();
            $table->string('stored_value');
        });
        $key = 'articles/112026/date_22/cover.png';
        DB::table('asset_path_fixtures')->insert([
            ['stored_value' => $key],
            ['stored_value' => 'avatars/112026/date_22/profile.png'],
            ['stored_value' => 'existing-logo.png'],
        ]);
        $savedValues = DB::table('asset_path_fixtures')->orderBy('id')->pluck('stored_value')->all();
        $media = Storage::disk('public');
        $originalUrl = $media->url($key);
        $media->put($key, 'local-fixture');

        $client = new S3Client([
            ...$s3Config,
            'version' => 'latest',
            'credentials' => ['key' => $s3Config['key'], 'secret' => $s3Config['secret']],
        ]);
        $bucket = 'phoenix-root-qa-'.strtolower((string) str()->ulid());
        $client->createBucket(['Bucket' => $bucket]);
        try {
            $profiles = app(StorageProfiles::class);
            $profile = $profiles->save(null, [
                'name' => 'Path QA',
                'driver' => 's3',
                'provider' => 'minio',
                'bucket' => $bucket,
                'region' => 'us-east-1',
                'root' => '',
            ]);
            $this->assertTrue($profiles->test($profile['id'], $profile['revision'])['passed']);

            DB::enableQueryLog();
            $profiles->activate($profile['id'], $profile['revision'], 'local', 1);
            $writes = array_values(array_filter(
                array_column(DB::getQueryLog(), 'query'),
                static fn (string $query): bool => preg_match('/^\s*(update|insert|delete|replace)\b/i', $query) === 1,
            ));
            DB::disableQueryLog();
            $this->assertCount(1, $writes);
            $this->assertStringContainsString('cms_storage_settings', $writes[0]);
            $this->assertSame($savedValues, DB::table('asset_path_fixtures')->orderBy('id')->pluck('stored_value')->all());
            $this->assertSame($originalUrl, $media->url($key));
            $this->assertSame('local-fixture', $media->get($key));
            $this->get('/storage/'.$key)->assertOk();

            $media->put($key, 's3-fixture');
            $object = $client->getObject(['Bucket' => $bucket, 'Key' => $key]);
            $this->assertSame('s3-fixture', (string) $object['Body']);
            $this->assertSame($originalUrl, $media->url($key));
            $location = $this->get('/storage/'.$key)->assertStatus(307)->headers->get('Location');
            $this->assertSame('/'.$bucket.'/'.$key, parse_url($location, PHP_URL_PATH));
            $this->assertSame($savedValues, DB::table('asset_path_fixtures')->orderBy('id')->pluck('stored_value')->all());
        } finally {
            $client->deleteObject(['Bucket' => $bucket, 'Key' => $key]);
            $client->deleteBucket(['Bucket' => $bucket]);
        }
    }
}
