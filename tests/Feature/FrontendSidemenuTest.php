<?php

namespace Tests\Feature;

use App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_Menu_FE_Controller;
use App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_Header_Navigation_Controller;
use App\Http\Requests\Awesome_Admin\HeaderNavigationRequest;
use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Side_Menu_FE_JSON;
use App\Support\FrontendHeaderNavigationConfigNormalizer as Header;
use App\Support\FrontendMenuBuilder;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Tests\CmsDatabaseTestCase;

class FrontendSidemenuTest extends CmsDatabaseTestCase
{
	private function save(array $items, ?string $version = null, array $files = []): array
	{
		$account = Account::findOrFail(1);
		$this->actingAs($account);
		$request = Request::create('/awesome_admin/menu/fe/update_sidemenu', 'POST', [
			'count' => count($items),
			'version' => $version ?? Side_Menu_FE_JSON::header()->firstOrFail()->version(),
			'menu_vars' => $items
		], [], $files);
		return (new Awesome_Admin_Menu_FE_Controller($account))->update_sidemenu($request)->getData(true);
	}

	private function button(string $name): array
	{
		return [
			'sidemenu_name' => $name,
			'sidemenu_link' => '/'.strtolower($name),
			'sidemenu_type' => 'custom',
			'sidemenu_icon_type' => 'custom_input',
			'sidemenu_icon_custom' => '<i class="far fa-user"></i>',
			'style' => 'outline',
			'active' => true,
			'new_tab' => true
		];
	}

	public function test_admin_saves_sorts_hides_and_removes_buttons(): void
	{
		$this->assertSame([], FrontendMenuBuilder::sidemenus());
		$first = $this->save([$this->button('Contact'), $this->button('Login')]);
		$this->assertCount(2, $first['data']);
		$controller = new Awesome_Admin_Menu_FE_Controller(Account::findOrFail(1));
		$this->assertStringContainsString('Sidemenus', $controller->index()->render());
		$view = $controller->sidemenu()->render();
		foreach (['Manage Frontend Sidemenus', 'Sidemenu List', 'Add Sidemenu', '<draggable', 'View detail', 'modalDeleteSidemenu', 'Sidemenu Icon Type'] as $label)
		{
			$this->assertStringContainsString($label, $view);
		}
		$this->assertStringNotContainsString('Swap order', $view);
		foreach (['save', 'create', 'delete'] as $action)
		{
			$this->assertStringContainsString("@submit.prevent=\"submitData('$action')\"", $view);
			$this->assertStringContainsString("submitting === '$action'", $view);
		}
		$this->assertSame(3, substr_count($view, 'btn-submit-loading'));
		$this->assertSame(3, substr_count($view, 'spinner-border spinner-border-sm text-light ml-1'));
		$this->assertSame(1, substr_count($view, 'ref="noticeToast"'));
		$this->assertStringContainsString('ph-notice-toast ph-callout-no-border', $view);
		$this->assertStringContainsString('data-bs-delay="3000"', $view);
		$this->assertStringNotContainsString('text-success', $view);
		$this->assertStringNotContainsString('<span class="form-label"', $view);
		$this->assertSame(16, substr_count($view, '<label class="form-label" :for='));
		$this->assertSame(2, substr_count($view, 'Sidemenu Name</label>'));
		$items = array_reverse(Side_Menu_FE_JSON::header()->first()->menu_vars);
		foreach ($items as &$item) unset($item['sidemenu_icon_path']);
		unset($item);
		$this->save($items);
		$this->assertSame(['Login', 'Contact'], array_column(FrontendMenuBuilder::sidemenus(), 'sidemenu_name'));
		$items[0]['active'] = false;
		$this->save($items);
		$this->assertSame(['Contact'], array_column(FrontendMenuBuilder::sidemenus(), 'sidemenu_name'));
		$this->save([]);
		$this->assertSame([], FrontendMenuBuilder::sidemenus());
		$this->assertCount(2, Side_Menu_FE_JSON::header()->first()->menu_vars_backup);
	}

	public function test_consecutive_saves_use_the_version_returned_after_database_json_reordering(): void
	{
		// SQLite stores JSON as text. Move one key to simulate MySQL reordering object keys on write.
		(new Side_Menu_FE_JSON())->getConnection()->unprepared(<<<'SQL'
			CREATE TRIGGER reorder_sidemenu_keys AFTER UPDATE OF menu_vars ON menu_fe_sidemenu_json
			WHEN json_array_length(NEW.menu_vars) = 1
			BEGIN
				UPDATE menu_fe_sidemenu_json
				SET menu_vars = json_set(json_remove(NEW.menu_vars, '$[0].sidemenu_name'),
					'$[0].sidemenu_name', json_extract(NEW.menu_vars, '$[0].sidemenu_name'))
				WHERE id = NEW.id;
			END
			SQL);

		$first = $this->button('Contact');
		$created = $this->save([$first]);
		$this->assertSame(Side_Menu_FE_JSON::header()->firstOrFail()->version(), $created['version']);

		$first['id'] = $created['data'][0]['id'];
		$second = $this->button('Login');
		$added = $this->save([$first, $second], $created['version']);
		$second['id'] = $added['data'][1]['id'];
		$reordered = $this->save([$second, $first], $added['version']);
		$this->assertNotSame($added['version'], $reordered['version']);
		$this->assertSame(['Login', 'Contact'], array_column($reordered['data'], 'sidemenu_name'));
	}

	public function test_two_different_buttons_can_point_to_the_same_portal(): void
	{
		$login = $this->button('Login');
		$portal = array_replace($this->button('Portal'), ['sidemenu_link' => $login['sidemenu_link']]);
		$result = $this->save([$login, $portal]);
		$this->assertNotSame($result['data'][0]['id'], $result['data'][1]['id']);
		$this->assertSame(['/login', '/login'], array_column($result['data'], 'sidemenu_link'));
	}

	public function test_rejects_three_duplicate_invalid_and_stale_changes(): void
	{
		$version = Side_Menu_FE_JSON::header()->first()->version();
		$button = $this->button('Contact');
		$this->save([$button]);
		foreach ([[$button, $this->button('B'), $this->button('C')], [$button, $button], [array_replace($button, ['sidemenu_link' => 'javascript:void(0)'])]] as $bad)
		{
			try { $this->save($bad); $this->fail('Invalid list accepted'); }
			catch (ValidationException $e) { $this->assertNotEmpty($e->errors()); }
		}
		$this->assertCount(1, FrontendMenuBuilder::sidemenus());
		$this->expectException(ValidationException::class);
		$this->save([], $version);
	}

	public function test_normalization_is_per_device_and_the_renderer_enforces_the_button_limit(): void
	{
		$menu = Side_Menu_FE_JSON::header()->firstOrFail();
		$menu->menu_vars = [$this->button('One'), $this->button('Two'), $this->button('Three')];
		$this->assertCount(2, FrontendMenuBuilder::sidemenus($menu));

		$profiles = Header::normalize(['layout' => ['sidemenus' => [
			'desktop' => ['position' => 'bar'],
			'tablet' => ['position' => 'hidden'],
			'mobile' => ['gap' => 100, 'content' => 'icon']
		]]])['layout']['sidemenus'];
		$this->assertSame('after', $profiles['desktop']['position']);
		$this->assertSame('hidden', $profiles['tablet']['position']);
		$this->assertSame('column', $profiles['mobile']['direction']);
		$this->assertSame(32, $profiles['mobile']['gap']);
		$this->assertSame('icon', $profiles['mobile']['content']);
	}

	public function test_upload_stays_with_its_button_and_backup(): void
	{
		Storage::fake('public');
		$item = array_replace($this->button('Contact'), ['sidemenu_icon_type' => 'upload_file']);
		$reply = $this->save([$item], null, ['menu_vars' => [['icon' => UploadedFile::fake()->image('logo.png')]]]);
		$path = 'icons/side_menu/'.$reply['data'][0]['sidemenu_icon_path'];
		Storage::disk('public')->assertExists($path);
		$item['id'] = $reply['data'][0]['id'];
		$this->save([$this->button('Other'), $item]);
		$this->assertSame(basename($path), FrontendMenuBuilder::sidemenus()[1]['sidemenu_icon_path']);
		$this->save([]);
		Storage::disk('public')->assertExists($path);
		$this->save([$this->button('New')]);
		Storage::disk('public')->assertMissing($path);
	}

	public function test_menu_spacing_keeps_zero_and_does_not_change_legacy_or_desktop_profiles(): void
	{
		$original = Header::defaultConfig()['layout']['sidemenus'];
		$this->assertArrayNotHasKey('menu_spacing', $original['tablet']);
		$this->assertArrayNotHasKey('button_spacing', $original['mobile']);

		$config = Header::normalize(['layout' => ['sidemenus' => [
			'desktop' => ['menu_spacing' => 20, 'button_spacing' => 30],
			'tablet' => ['menu_spacing' => 0, 'button_spacing' => 24],
			'mobile' => ['menu_spacing' => 12, 'button_spacing' => 0]
		]]]);
		$profiles = $config['layout']['sidemenus'];
		$this->assertSame($original['desktop'], $profiles['desktop']);
		$this->assertSame(0, $profiles['tablet']['menu_spacing']);
		$this->assertSame(24, $profiles['tablet']['button_spacing']);
		$this->assertSame(12, $profiles['mobile']['menu_spacing']);
		$this->assertSame(0, $profiles['mobile']['button_spacing']);
		$this->assertSame($profiles, Header::normalize($config)['layout']['sidemenus']);
	}

	public function test_invalid_sidemenu_spacing_is_rejected(): void
	{
		$config = Header::defaultConfig();
		$config['layout']['sidemenus']['tablet']['menu_spacing'] = -1;
		$config['layout']['sidemenus']['mobile']['button_spacing'] = 241;
		$request = HeaderNavigationRequest::create('/awesome_admin/header-navigation', 'POST', ['is_active' => true, 'config_json' => $config]);
		$request->setContainer($this->app);
		$request->setRedirector($this->app->make('redirect'));

		try
		{
			$request->validateResolved();
			$this->fail('Out-of-range menu spacing must be rejected.');
		}
		catch (HttpResponseException $e)
		{
			$this->assertSame(422, $e->getResponse()->getStatusCode());
			$errors = $e->getResponse()->getData(true)['message'];
			$this->assertArrayHasKey('config_json.layout.sidemenus.tablet.menu_spacing', $errors);
			$this->assertArrayHasKey('config_json.layout.sidemenus.mobile.button_spacing', $errors);
		}
	}

	public function test_preview_and_saved_header_use_the_same_buttons_and_device_options(): void
	{
		$this->save([$this->button('Contact'), $this->button('Login')]);
		$header = new Awesome_Admin_Header_Navigation_Controller(Account::findOrFail(1));
		$config = Header::defaultConfig();
		$profiles = $config['layout']['sidemenus'];
		$profiles['desktop']['position'] = 'before';
		$profiles['tablet']['position'] = 'bar';
		$profiles['tablet']['menu_spacing'] = 12;
		$profiles['tablet']['button_spacing'] = 6;
		$profiles['mobile']['gap'] = 17;
		$profiles['mobile']['menu_spacing'] = 24;
		$profiles['mobile']['button_spacing'] = 0;
		$config['layout']['sidemenus'] = $profiles;
		$request = HeaderNavigationRequest::create('/awesome_admin/header-navigation', 'POST', ['is_active' => true, 'config_json' => $config]);
		$request->setContainer($this->app);
		$request->setRedirector($this->app->make('redirect'));
		$request->validateResolved();
		$preview = $header->previewHeader($request)->getContent();
		$header->update($request);
		$this->assertSame($profiles, Header::current()['config_json']['layout']['sidemenus']);
		$frontend = view('themes.partials.frontend_menu_dropdown')->render();
		foreach ([$frontend, $preview] as $html)
		{
			$this->assertSame(2, substr_count($html, 'class="ph-fe-side-button '));
			$this->assertStringContainsString('data-tablet-menu-spacing="12"', $html);
			$this->assertStringContainsString('data-tablet-button-spacing="6"', $html);
			$this->assertStringContainsString('data-mobile-menu-spacing="24"', $html);
			$this->assertStringContainsString('data-mobile-button-spacing="0"', $html);
			foreach (['data-desktop="before"', 'data-tablet="bar"', '--ph-side-gap: 17px', 'far fa-user', 'target="_blank"', 'aria-label="Contact"', 'aria-label="Login"'] as $value)
			{
				$this->assertStringContainsString($value, $html);
			}
		}
	}
}
