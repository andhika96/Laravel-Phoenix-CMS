<?php

namespace App\Http\Controllers\Web\Awesome_Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Awesome_Admin\HeaderNavigationRequest;
use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Header_Navigation_Setting;
use App\Support\FrontendHeaderNavigationConfigNormalizer;
use App\Support\FrontendMenuBuilder;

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
			'config' => $config
		]);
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
		$items = collect(FrontendMenuBuilder::items())->map(function (array $item)
		{
			$dropdownConfig = $item['dropdown_config'];
			$dropdownType = $dropdownConfig['dropdown_type'];
			$dropdownBox = $dropdownConfig['config_json']['dropdown'];
			$submenuCount = count($item['submenus']);

			return [
				'parent_name' => $item['parent_name'],
				'parent_url' => $item['parent_url'],
				'dropdown_type' => $dropdownType,
				'submenu_count' => $submenuCount,
				'has_dropdown' => in_array($dropdownType, ['bootstrap', 'mega'], true) && $submenuCount > 0,
				'submenus' => array_map(static fn (array $submenu) => [
					'label' => $submenu['submenu_name'],
					'url' => $submenu['submenu_url'],
				], array_slice($item['submenus'], 0, (int) $dropdownConfig['config_json']['mega']['max_items'])),
				'show_arrow' => (bool) ($dropdownBox['show_arrow'] ?? true),
				'toggle_icon_type' => $dropdownBox['toggle_icon_type'] ?? '',
				'toggle_icon_url' => $dropdownBox['toggle_icon_url'] ?? '',
				'toggle_icon_html' => $dropdownBox['toggle_icon_html'] ?? ''
			];
		})->values();

		return response()->json(
		[
			'success' => true,
			'status' => 'success',
			'message' => t('Data found'),
			'data' => $items
		]);
	}

	/**
	 * Render the homepage header with the editor's unsaved settings.
	 */
	public function previewHeader(HeaderNavigationRequest $request)
	{
		return response()->view('themes.partials.frontend_menu_dropdown',
		[
			'headerNavigationDraft' =>
			[
				'is_active' => $request->boolean('is_active'),
				'config_json' => FrontendHeaderNavigationConfigNormalizer::normalize($request->input('config_json'))
			],
			'headerNavigationPreview' => true
		])->header('Cache-Control', 'no-store');
	}

	/**
	 * Update the active frontend header navigation settings.
	 */
	public function update(HeaderNavigationRequest $request)
	{
		DB::beginTransaction();

		try
		{
			$config = FrontendHeaderNavigationConfigNormalizer::normalize($request->input('config_json', []));
			$timestamp = now();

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

			DB::commit();

			return response()->json(
			[
				'success' => true,
				'status' => 'success',
				'message' => t('Header navigation settings successfully updated'),
				'data' =>
				[
					'is_active' => $setting->is_active,
					'config_json' => $config,
					'updated_at' => $setting->updated_at?->toIso8601String()
				]
			]);
		}
		catch (\Throwable $th)
		{
			DB::rollBack();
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
