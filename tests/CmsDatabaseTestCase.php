<?php

namespace Tests;

use App\Models\Awesome_Admin\Account;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;

abstract class CmsDatabaseTestCase extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $connection = DB::connection();
        $this->assertSame('sqlite', $connection->getDriverName());
        $this->assertSame(':memory:', $connection->getDatabaseName());
        $connection->unprepared(file_get_contents(base_path('tests/Fixtures/cms.sql')));

        foreach ([
            '2024_05_10_022940_create_permission_tables',
            '2026_07_05_130500_create_menu_fe_parentmenu_dropdown_configs_table',
            '2026_07_10_152700_create_header_navigation_settings_table',
            '2026_12_15_141000_create_menu_fe_sidemenu_json_table',
            '2026_12_01_000001_add_sidebar_branding_to_site_config_table',
        ] as $migration) {
            (require database_path("migrations/{$migration}.php"))->up();
        }

        Account::findOrFail(1)->assignRole(Role::create(['name' => 'Super Admin', 'guard_name' => 'web']));
    }
}
