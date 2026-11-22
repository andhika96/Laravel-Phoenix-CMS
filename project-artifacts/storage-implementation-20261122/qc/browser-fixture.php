<?php

use App\Models\Awesome_Admin\Account;
use App\Services\CmsStorage\StorageProfiles;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

$project = dirname(__DIR__, 3);
require $project.'/vendor/autoload.php';
$app = require $project.'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

$live = DB::connection();
if ($live->getDriverName() !== 'mysql' || $live->getConfig('host') !== '127.0.0.1' || $live->getDatabaseName() !== 'laravel_12_phoenix') {
    throw new RuntimeException('Unexpected source for the isolated theme fixture.');
}
$database = __DIR__.'/browser-fixture.sqlite';
if (is_file($database)) {
    throw new RuntimeException('The isolated fixture already exists.');
}
touch($database);
config(['database.connections.storage_qa' => ['driver' => 'sqlite', 'database' => $database, 'prefix' => '']]);
$fixture = DB::connection('storage_qa');

$themeTables = ['themes', 'theme_settings'];
$emptyTables = ['accounts', 'roles', 'model_has_roles', 'user_information', 'account_status', 'notifications', 'custom_permissions',
    'menu_parentmenu_json', 'menu_submenu_json', 'menu_categorymenu_json', 'menu_fe_parentmenu_json', 'menu_fe_categorymenu_json',
    'menu_fe_submenu_json', 'role_has_permissions', 'model_has_permissions', 'permissions', 'language'];
$siteColumns = [
    'id', 'site_name', 'site_title', 'site_description', 'font_family', 'font_size', 'font_size_unit', 'management_menu',
    'enable_ratelimit_login', 'enable_ratelimit_signup', 'site_logo', 'site_thumbnail', 'site_logo_width_value', 'site_logo_width_unit',
];
foreach ([...$themeTables, ...$emptyTables, 'site_config'] as $table) {
    $columns = $live->getSchemaBuilder()->getColumns($table);
    if ($table === 'site_config') {
        $columns = array_filter($columns, static fn (array $column): bool => in_array($column['name'], $siteColumns, true));
    }
    $fixture->getSchemaBuilder()->create($table, function (Blueprint $schema) use ($columns): void {
        foreach ($columns as $column) {
            $name = $column['name'];
            if ($name === 'id') {
                $schema->unsignedBigInteger($name)->primary();
            } elseif (str_contains($column['type_name'], 'int')) {
                $schema->integer($name)->nullable();
            } else {
                $schema->text($name)->nullable();
            }
        }
    });
    if (in_array($table, $themeTables, true)) {
        $fixture->table($table)->insert($live->table($table)->get()->map(static fn ($row) => (array) $row)->all());
    }
    if ($table === 'site_config') {
        $row = (array) $live->table($table)->where('id', 1)->first(array_column($columns, 'name'));
        $fixture->table($table)->insert([...$row, 'site_name' => 'Phoenix QA', 'site_logo' => null, 'site_thumbnail' => null]);
    }
}
DB::setDefaultConnection('storage_qa');
(require $project.'/database/migrations/2026_11_22_100000_create_cms_storage_settings.php')->up();
$fixture->table('accounts')->insert(['id' => 1, 'email' => 'storage-qa@example.test', 'username' => 'storage-qa',
    'fullname' => 'Storage QA', 'uuid' => 'storage-qa', 'status' => 2, 'password' => Hash::make('isolated-fixture-only')]);
$fixture->table('user_information')->insert(['id' => 1, 'user_id' => 1]);
$fixture->table('roles')->insert(['id' => 1, 'name' => 'Super Admin', 'guard_name' => 'web']);
$fixture->table('model_has_roles')->insert(['role_id' => 1, 'model_type' => Account::class, 'model_id' => 1]);
echo custom_theme('cms'), PHP_EOL;
echo count(app(StorageProfiles::class)->overview()['profiles']).' initial profile', PHP_EOL;
