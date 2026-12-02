<?php

use App\Models\Awesome_Admin\Account;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Role;

require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
$db = DB::connection();
if ($db->getDriverName() !== 'sqlite' || realpath($db->getDatabaseName()) !== realpath(__DIR__.'/site-logo-tests.sqlite')) {
    throw new RuntimeException('Expected the dedicated SQLite QA database.');
}

Schema::create('accounts', function (Blueprint $table): void {
    $table->increments('id');
    $table->string('email');
    $table->string('fullname');
    $table->string('password');
    $table->timestamp('suspended_at')->nullable();
    $table->rememberToken();
    $table->timestamps();
});

Schema::create('site_config', function (Blueprint $table): void {
    $table->increments('id');
    $table->string('site_name');
    $table->string('site_logo')->nullable();
    $table->string('site_brand_logo')->nullable();
    $table->decimal('site_logo_width_value', 8, 2)->default(100);
    $table->decimal('site_brand_logo_width_value', 8, 2)->default(140);
    $table->string('site_logo_width_unit')->default('%');
    $table->string('site_brand_logo_width_unit')->default('px');
    $table->string('site_branding_type')->nullable();
    $table->string('site_branding_icon_layout')->default('with-name');
    $table->unsignedInteger('site_branding_gap')->default(10);
    $table->boolean('enable_ratelimit_login')->default(true);
    $table->boolean('enable_ratelimit_signup')->default(true);
    $table->timestamps();
});

Schema::create('language', function (Blueprint $table): void {
    $table->increments('id');
    $table->string('lang');
    $table->string('lang_from');
    $table->string('lang_to');
});

(require database_path('migrations/2024_05_10_022940_create_permission_tables.php'))->up();
Role::create(['name' => 'Super Admin', 'guard_name' => 'web']);
Account::create([
    'email' => 'branding-qa@example.test',
    'fullname' => 'Branding QA',
    'password' => Hash::make('branding-regression-fixture'),
])->assignRole('Super Admin');
DB::table('site_config')->insert(['id' => 1, 'site_name' => 'Branding QA']);
