<?php

use App\Models\Awesome_Admin\Account;
use App\Services\CmsStorage\StorageProfiles;
use Aws\S3\S3Client;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

final class StorageRootPrefixTest extends TestCase
{
    private const ROUTE = 'cms.admin.awesome_admin.storage';

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
            'filesystems.disks.public.root' => __DIR__.'/media/fixture',
            'filemanager_v2.cache.store' => 'array',
        ]);
        DB::purge('sqlite');
        Storage::forgetDisk('public');
        (require database_path('migrations/2026_11_22_100000_create_cms_storage_settings.php'))->up();

        $admin = new Account();
        $admin->forceFill(['id' => 123]);
        $admin->setRelation('roles', new Collection([new Role(['name' => 'Super Admin', 'guard_name' => 'web'])]));
        $this->actingAs($admin);
    }

    public function test_empty_prefix_from_storage_form_uses_bucket_root_and_keeps_fallback(): void
    {
        $s3 = [
            'endpoint' => 'http://127.0.0.1:18731',
            'use_path_style_endpoint' => true,
            'region' => 'us-east-1',
            'key' => 'qa-bucket-root',
            'secret' => 'qa-bucket-root-only',
        ];
        config(['filesystems.disks.s3_minio' => ['driver' => 's3', ...$s3]]);
        $client = new S3Client([
            ...$s3,
            'version' => 'latest',
            'credentials' => ['key' => $s3['key'], 'secret' => $s3['secret']],
        ]);
        $bucket = 'phoenix-root-ui-'.strtolower((string) str()->ulid());
        $input = ['name' => 'Root S3 QA', 'driver' => 's3', 'provider' => 'minio', 'bucket' => $bucket, 'region' => 'us-east-1'];
        $article = 'articles/112026/date_22/cover.png';
        $avatar = 'avatars/112026/date_22/profile.png';
        $oldKey = 'old-prefix/site-logo/logo.png';
        $media = Storage::disk('public');

        Schema::create('asset_path_fixtures', static function (Blueprint $table): void {
            $table->id();
            $table->string('stored_value');
        });
        $values = [$article, $avatar, 'logo.png'];
        foreach ($values as $value) {
            DB::table('asset_path_fixtures')->insert(['stored_value' => $value]);
        }
        $originalUrl = $media->url($article);
        $media->put($article, 'existing-local-asset');

        $client->createBucket(['Bucket' => $bucket]);
        try {
            $root = $this->postJson(route(self::ROUTE.'.create'), $input + ['root' => ''])->assertOk()
                ->assertJsonPath('data.profiles.1.root', '')
                ->assertJsonPath('data.profiles.1.location', 's3://'.$bucket.'/')->json('data.profiles.1');
            $this->probe($root);
            DB::enableQueryLog();
            $this->activate($root, 'local')->assertJsonPath('data.previous.id', 'local');
            $writes = array_values(array_filter(
                array_column(DB::getQueryLog(), 'query'),
                static fn (string $query): bool => preg_match('/^\s*(update|insert|delete|replace)\b/i', $query) === 1,
            ));
            DB::disableQueryLog();
            $this->assertCount(1, $writes);
            $this->assertStringContainsString('cms_storage_settings', $writes[0]);
            $this->assertSame('existing-local-asset', $media->get($article));
            $this->get('/storage/'.$article)->assertOk();

            foreach ([$article, $avatar] as $key) {
                $media->put($key, 'object-at-bucket-root');
                $object = $client->getObject(['Bucket' => $bucket, 'Key' => $key]);
                $this->assertSame('object-at-bucket-root', (string) $object['Body']);
            }
            $url = $this->get('/storage/'.$article)->assertStatus(307)->headers->get('Location');
            $this->assertSame('/'.$bucket.'/'.$article, parse_url($url, PHP_URL_PATH));

            $prefixed = $this->postJson(route(self::ROUTE.'.update', $root['id']), $input + [
                'root' => 'old-prefix', 'revision' => $root['revision'],
            ])->assertOk()->assertJsonPath('data.profiles.1.root', 'old-prefix')->json('data.profiles.1');
            $this->probe($prefixed);
            $this->activate($prefixed, $root['revision']);
            $client->putObject(['Bucket' => $bucket, 'Key' => $oldKey, 'Body' => 'from-previous-prefix']);

            $edited = $this->postJson(route(self::ROUTE.'.update', $prefixed['id']), $input + [
                'root' => '', 'revision' => $prefixed['revision'],
            ])->assertOk()->assertJsonPath('data.active.root', 'old-prefix')
                ->assertJsonPath('data.profiles.1.root', '')->json('data.profiles.1');
            $this->probe($edited);
            $this->activate($edited, $prefixed['revision'])
                ->assertJsonPath('data.previous.revision', $prefixed['revision'])
                ->assertJsonPath('data.previous.root', 'old-prefix');
            $this->assertSame('from-previous-prefix', $media->get('site-logo/logo.png'));
            $this->assertSame($originalUrl, $media->url($article));
            $this->assertSame($values, DB::table('asset_path_fixtures')->orderBy('id')->pluck('stored_value')->all());
        } finally {
            foreach ([$article, $avatar, $oldKey] as $key) {
                $client->deleteObject(['Bucket' => $bucket, 'Key' => $key]);
            }
            $client->deleteBucket(['Bucket' => $bucket]);
        }
    }

    public function test_absent_prefix_uses_existing_default_and_html_save_can_clear_custom_prefix(): void
    {
        $input = [
            'name' => 'Prefix validation QA', 'driver' => 's3', 'provider' => 'minio',
            'bucket' => 'prefix-validation-qa', 'region' => 'us-east-1',
        ];
        $this->postJson(route(self::ROUTE.'.create'), $input)->assertOk()
            ->assertJsonPath('data.profiles.1.root', 'phoenix');
        $custom = $this->postJson(route(self::ROUTE.'.create'), $input + ['root' => 'media/cms'])->assertOk()
            ->assertJsonPath('data.profiles.2.root', 'media/cms')->json('data.profiles.2');

        $this->post(route(self::ROUTE.'.update', $custom['id']), $input + [
            'root' => '', 'revision' => $custom['revision'],
        ])->assertRedirect(route(self::ROUTE));
        $profile = collect(app(StorageProfiles::class)->overview()['profiles'])->firstWhere('id', $custom['id']);
        $this->assertSame('', $profile['root']);
    }

    private function probe(array $profile): void
    {
        $this->postJson(route(self::ROUTE.'.test', $profile['id']), ['revision' => $profile['revision']])
            ->assertOk()->assertJsonPath('data.profiles.1.test.passed', true);
    }

    private function activate(array $profile, string $previousRevision)
    {
        return $this->postJson(route(self::ROUTE.'.activate', $profile['id']), [
            'revision' => $profile['revision'], 'expected_active' => $previousRevision,
        ])->assertOk()->assertJsonPath('data.active.revision', $profile['revision']);
    }
}
