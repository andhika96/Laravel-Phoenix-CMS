<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class DevelopmentBenchmarkTest extends TestCase
{
    #[TestWith(['local', true])]
    #[TestWith(['development', true])]
    #[TestWith(['production', false])]
    #[TestWith(['staging', false])]
    public function test_benchmark_access_and_result(string $environment, bool $available): void
    {
        $this->app->detectEnvironment(fn () => $environment);
        if (! $available) {
            $this->getJson('/testing/benchmark-db')->assertNotFound();
            return;
        }

        $this->assertSame(':memory:', DB::connection()->getDatabaseName());
        DB::statement('CREATE TABLE oil_palm_tree_v3 (id INTEGER PRIMARY KEY, name TEXT)');
        DB::table('oil_palm_tree_v3')->insert(['id' => 2000001, 'name' => 'Fixture']);
        $this->getJson('/testing/benchmark-db')->assertOk()->assertExactJson([['id' => 2000001, 'name' => 'Fixture']]);
    }
}
