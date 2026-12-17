<?php

namespace App\Http\Controllers\Web\Awesome_Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Awesome_Admin\HeaderNavigationRequest;
use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Header_Navigation_Setting;
use App\Support\FrontendHeaderNavigationConfigNormalizer;
use App\Support\FrontendMenuBuilder;
use App\Support\HeaderNavigationDropdownChanges;

use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\DB;

class Awesome_Admin_Header_Navigation_Controller extends Controller
{
	public function __construct(Account $user)
	{
		if ( ! $user->isAdmin())
		{
			abort(403);
		}
	}

	/**
	 * Display the header navigation settings page.
	 */
	public function index()
	{
		$setting = Header_Navigation_Setting::where('menu_page', 'awesome_admin')->first();
		$config = FrontendHeaderNavigationConfigNormalizer::normalize($setting?->config_json ?? []);

		return view('awesome_admin.header_navigation.awesome_admin_header_navigation',
		[
			'is_active' => $setting?->is_active ?? true,
			'config' => $config,
			'headerVersion' => $this->version($setting)
		]);
	}

	private function version(?Header_Navigation_Setting $setting): string
	{
		return hash('sha256', json_encode([$setting?->is_active, $setting?->config_json], JSON_THROW_ON_ERROR));
	}

	public function previewPage()
	{
		return response()->view('awesome_admin.header_navigation.header_navigation_preview',
		[
			'headerNavigationPreview' => true
		])->header('Cache-Control', 'no-store');
	}

	/**
	 * Get frontend menu data for the integrated header preview.
	 */
	public function previewData()
	{
		return response()->json(
		[
			'success' => true,
			'status' => 'success',
			'message' => t('Data found'),
			'data' => $this->dropdownItems()
		])->header('Cache-Control', 'no-store');
	}

	private function dropdownItems(): array
	{
		return array_map(static function (array $item): array
		{
			$dropdownConfig = $item['dropdown_config'];
			$dropdownType = $dropdownConfig['dropdown_type'];
			$dropdownBox = $dropdownConfig['config_json']['dropdown'];
			$submenuCount = count($item['submenus']);

			return [
				'parent_code' => $item['parent_code'],
				'parent_name' => $item['parent_name'],
				'parent_url' => $item['parent_url'],
				'dropdown_type' => $dropdownType,
				'dropdown_config' => $dropdownConfig,
				'dropdown_version' => $item['dropdown_version'],
				'submenu_count' => $submenuCount,
				'has_dropdown' => in_array($dropdownType, ['bootstrap', 'mega'], true) && $submenuCount > 0,
				'submenus' => array_map(static fn (array $submenu) => [
					'label' => $submenu['submenu_name'],
					'url' => $submenu['submenu_url'],
				], array_slice($item['submenus'], 0, (int) $dropdownConfig['config_json']['mega']['max_items'])),
				'dropdown_submenus' => $item['submenus'],
				'show_arrow' => (bool) ($dropdownBox['show_arrow'] ?? true),
				'toggle_icon_type' => $dropdownBox['toggle_icon_type'] ?? '',
				'toggle_icon_url' => $dropdownBox['toggle_icon_url'] ?? '',
				'toggle_icon_html' => $dropdownBox['toggle_icon_html'] ?? ''
			];
		}, FrontendMenuBuilder::items());
	}

	/**
	 * Render the homepage header with the editor's unsaved settings.
	 */
	public function previewHeader(HeaderNavigationRequest $request)
	{
		$changes = $request->validated('dropdown_changes', []);
		return response()->view('themes.partials.frontend_menu_dropdown',
		[
			'headerNavigationDraft' =>
			[
				'is_active' => $request->boolean('is_active'),
				'config_json' => FrontendHeaderNavigationConfigNormalizer::normalize($request->input('config_json'))
			],
			'frontendMenuDraftItems' => $changes === [] ? null : (new HeaderNavigationDropdownChanges())->preview($changes),
			'headerNavigationPreview' => true
		])->header('Cache-Control', 'no-store');
	}

	/**
	 * Update the active frontend header navigation settings.
	 */
	public function update(HeaderNavigationRequest $request)
	{
		$dropdowns = new HeaderNavigationDropdownChanges();
		DB::beginTransaction();

		try
		{
			$current = Header_Navigation_Setting::where('menu_page', 'awesome_admin')->lockForUpdate()->first();
			if ($request->has('header_version') && $request->input('header_version') !== $this->version($current))
			{
				throw new HttpResponseException(response()->json([
					'success' => false,
					'message' => t('Header settings changed. Reload before saving to avoid replacing newer changes.'),
				], 409));
			}

			$config = FrontendHeaderNavigationConfigNormalizer::normalize($request->input('config_json', []));
			$timestamp = now();
			$dropdowns->persist($request->validated('dropdown_changes', []), $request->file('dropdown_icons', []));

			DB::table('header_navigation_settings')->upsert(
			[
				[
					'menu_page' => 'awesome_admin',
					'is_active' => $request->boolean('is_active'),
					'config_json' => json_encode($config, JSON_THROW_ON_ERROR),
					'created_at' => $timestamp,
					'updated_at' => $timestamp
				]
			],
			['menu_page'],
			['is_active', 'config_json', 'updated_at']);

			$setting = Header_Navigation_Setting::where('menu_page', 'awesome_admin')->firstOrFail();

			$response = response()->json(
			[
				'success' => true,
				'status' => 'success',
				'message' => t('Header navigation settings successfully updated'),
				'data' =>
				[
					'is_active' => $setting->is_active,
					'config_json' => $config,
					'dropdown_items' => $this->dropdownItems(),
					'header_version' => $this->version($setting),
					'updated_at' => $setting->updated_at?->toIso8601String()
				]
			]);
			DB::afterCommit([$dropdowns, 'removeReplacedIcons']);
			DB::commit();
			return $response;
		}
		catch (HttpResponseException $exception)
		{
			DB::rollBack();
			$dropdowns->removeRolledBackIcons();
			return $exception->getResponse();
		}
		catch (\Throwable $th)
		{
			DB::rollBack();
			$dropdowns->removeRolledBackIcons();
			report($th);

			return response()->json(
			[
				'success' => false,
				'status' => 'failed',
				'message' => t('Failed to update header navigation settings')
			], 500);
		}
	}
}
