<?php

namespace Tests\Feature;

use App\Models\Awesome_Admin\Account;
use App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_Menu_BE_Controller;
use App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_Menu_FE_Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\CmsDatabaseTestCase;

class MenuIconLibraryTest extends CmsDatabaseTestCase
{
	public function test_frontend_and_backend_forms_use_the_local_icon_library(): void
	{
		$this->actingAs(Account::findOrFail(1));
		foreach (['frontend' => 'fe', 'backend' => 'be'] as $area => $code)
		{
			foreach (['parent_menu' => 'parent', 'menu_submenu_detail' => 'submenu'] as $name => $field)
			{
				$html = view("awesome_admin.menu.$area.awesome_admin_{$name}_$code", ['idOrSlug' => 'test', 'categorymenu' => ['data' => []]])->render();
				$this->assertSame(1, substr_count($html, 'id="menuIconLibrary"'));
				$this->assertStringContainsString('workflow-icons.js', $html);
				$this->assertStringContainsString('v-model="element.'.$field.'_icon_custom"', $html);
				$this->assertSame($code === 'fe' && $field === 'parent' ? 3 : 2, substr_count($html, '<menu-icon-picker '));
				$this->assertStringContainsString('Input Custom Icon', $html);
				$this->assertStringContainsString('menu-icon-library.js', $html);
				$this->assertStringContainsString('value="upload_file"', $html);
			}
		}
	}

	public function test_both_menu_controllers_store_manual_svg_and_font_awesome_icons(): void
	{
		Storage::fake('public');
		$account = Account::findOrFail(1);
		$this->actingAs($account);
		DB::statement('ALTER TABLE custom_permissions ADD COLUMN parent_code TEXT');
		DB::statement('ALTER TABLE custom_permissions ADD COLUMN category_code TEXT');
		$svg = '<svg viewBox="0 0 24 24"><path d="M2 2L22 22" stroke="currentColor"/></svg>';
		$font = '<i class="far fa-user"></i>';

		foreach (['menu_fe_' => new Awesome_Admin_Menu_FE_Controller($account), 'menu_' => new Awesome_Admin_Menu_BE_Controller($account)] as $prefix => $controller)
		{
			foreach (['parent' => 'parentmenu_json', 'submenu' => 'submenu_json'] as $type => $suffix)
			{
				$table = $prefix.$suffix;
				DB::statement("ALTER TABLE $table ADD COLUMN menu_vars_backup TEXT");
				$identity = $type === 'parent' ? ['menu_page' => 'awesome_admin'] : ['parent_code' => 'about'];
				DB::table($table)->updateOrInsert(['id' => 1], $identity + ['menu_vars' => '[]']);
				$items = [];
				foreach ([$svg, $font] as $i => $icon)
				{
					$items[] = [
						$type.'_name' => 'Item '.$i, $type.'_code' => 'item'.$i, 'category_code' => '',
						$type.'_icon_type' => 'custom_input', $type.'_icon_custom' => $icon, $type.'_icon_path' => ''
					];
				}

				$request = Request::create('/awesome_admin/menu', 'POST', ['menu_vars' => json_encode($items)]);
				$request->headers->set('Accept', 'application/json');
				$this->app->instance('request', $request);
				$response = $type === 'parent' ? $controller->update_parentmenu($request) : $controller->update_submenu_detail('about');
				$this->assertSame(200, $response->status(), $response->getContent());
				$saved = json_decode(DB::table($table)->where('id', 1)->value('menu_vars'), true);
				$this->assertStringContainsString('<path', $saved[0][$type.'_icon_custom']);
				$this->assertSame($font, $saved[1][$type.'_icon_custom']);
			}
		}
	}

	public function test_add_and_edit_sidemenu_share_the_picker_and_keep_their_own_field_ids(): void
	{
		$account = Account::findOrFail(1);
		$this->actingAs($account);
		$html = (new \App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_Menu_FE_Controller($account))->sidemenu()->render();
		$this->assertSame(1, substr_count($html, 'id="menuIconLibrary"'));
		$this->assertSame(2, substr_count($html, 'v-model="item.sidemenu_icon_custom"'));
		$this->assertSame(2, substr_count($html, ':input-id="\'sideIconCustom\'+item.key"'));
		$this->assertStringContainsString('Input Custom Icon', $html);
		$this->assertStringContainsString('menu-icon-library.js', $html);
	}
}
