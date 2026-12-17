<?php

namespace App\Support;

use App\Models\Awesome_Admin\Category_Menu_FE_JSON;
use App\Models\Awesome_Admin\Parent_Menu_FE_JSON;
use App\Models\Awesome_Admin\Parent_Menu_FE_Dropdown_Config;
use App\Models\Awesome_Admin\Sub_Menu_FE_JSON;
use App\Models\Awesome_Admin\Side_Menu_FE_JSON;
use Illuminate\Support\Str;

class FrontendMenuBuilder
{
	public static function items(string $menuPage = 'awesome_admin'): array
	{
		$parentMenu = Parent_Menu_FE_JSON::where('menu_page', $menuPage)->first();
		$parents = self::decodeMenuVars($parentMenu?->menu_vars);
		$categories = self::categories($menuPage);
		$configs = Parent_Menu_FE_Dropdown_Config::where('menu_page', $menuPage)->get()->keyBy('parent_code');
		$submenus = Sub_Menu_FE_JSON::get()->keyBy('parent_code');
		$items = [];

		foreach ($parents as $parent)
		{
			$parentCode = $parent['parent_code'] ?? '';
			$dropdownConfig = isset($configs[$parentCode]) ? FrontendMenuDropdownConfigNormalizer::normalize(
			[
				'dropdown_type' => $configs[$parentCode]->dropdown_type,
				'mega_layout' => $configs[$parentCode]->mega_layout,
				'config_json' => $configs[$parentCode]->config_json,
			]) : FrontendMenuDropdownConfigNormalizer::defaultConfig();
			$dropdownConfig = self::withDropdownToggleIconAssets($dropdownConfig);

			$items[] = [
				'parent_code' => $parentCode,
				'parent_name' => $parent['parent_name'] ?? '',
				'parent_link' => $parent['parent_link'] ?? '',
				'parent_url' => self::menuUrl($parent['parent_link'] ?? ''),
				'parent_type' => $parent['parent_type'] ?? '',
				'is_for_parent_menu' => $parent['is_for_parent_menu'] ?? 'single',
				'category_code' => $parent['category_code'] ?? '',
				'category_name' => $categories[$parent['category_code'] ?? ''] ?? '',
				'icon_html' => self::safeIconHtml($parent['parent_icon_custom'] ?? ''),
				'icon_url' => self::imageUrl($parent['parent_icon_path'] ?? '', 'icons/parent_menu'),
				'dropdown_config' => $dropdownConfig,
				'dropdown_version' => self::dropdownVersion($configs[$parentCode] ?? null),
				'submenus' => self::submenusForParent($submenus[$parentCode] ?? null),
			];
		}

		return $items;
	}

	public static function dropdownVersion(?Parent_Menu_FE_Dropdown_Config $config): ?string
	{
		return $config ? hash('sha256', json_encode([
			$config->id,
			$config->dropdown_type,
			$config->mega_layout,
			$config->config_json,
			$config->getRawOriginal('updated_at'),
		], JSON_THROW_ON_ERROR)) : null;
	}

	public static function validSidemenuLink(string $link): bool
	{
		if ($link === '' || preg_match('/[\s\\\\\x00-\x1f]/', $link) || str_starts_with($link, '//')) return false;
		if (preg_match('~^https?://~i', $link)) return filter_var($link, FILTER_VALIDATE_URL) !== false;
		if (preg_match('/^(mailto:|tel:).+$/', $link)) return true;

		return ! preg_match('/^[^\/?#]*:/', $link);
	}

	public static function sidemenus(?Side_Menu_FE_JSON $menu = null, bool $includeHidden = false): array
	{
		$menu ??= Side_Menu_FE_JSON::header()->first();
		$items = [];
		foreach (array_slice($menu?->menu_vars ?? [], 0, Side_Menu_FE_JSON::MAX_BUTTONS) as $item)
		{
			if ( ! $includeHidden && empty($item['active'])) continue;
			if (empty($item['sidemenu_name']) || ! self::validSidemenuLink($item['sidemenu_link'] ?? '')) continue;

			$item['sidemenu_url'] = self::menuUrl($item['sidemenu_link']);
			$item['icon_html'] = self::safeIconHtml($item['sidemenu_icon_custom'] ?? '');
			$item['icon_url'] = self::imageUrl($item['sidemenu_icon_path'] ?? '', 'icons/side_menu');
			$items[] = $item;
		}

		return $items;
	}

	public static function menuUrl(?string $link): string
	{
		$link = trim((string) $link);

		if ($link == '')
		{
			return '#';
		}

		if (Str::startsWith($link, ['http://', 'https://', '#', 'mailto:', 'tel:']))
		{
			return $link;
		}

		return url($link);
	}

	public static function safeIconHtml(?string $html): string
	{
		return MenuIcon::sanitize($html);
	}

	public static function withDropdownToggleIconAssets(array $dropdownConfig): array
	{
		$dropdown = $dropdownConfig['config_json']['dropdown'];

		if ($dropdown['toggle_icon_type'] == 'upload_file')
		{
			$dropdown['toggle_icon_url'] = self::imageUrl($dropdown['toggle_icon_path'], 'icons/dropdown_toggle');
			$dropdown['toggle_icon_html'] = '';
		}
		else if ($dropdown['toggle_icon_type'] == 'custom_input')
		{
			$dropdown['toggle_icon_url'] = '';
			$dropdown['toggle_icon_html'] = self::safeIconHtml($dropdown['toggle_icon_custom']);
		}
		else
		{
			$dropdown['toggle_icon_url'] = '';
			$dropdown['toggle_icon_html'] = '';
		}

		$dropdownConfig['config_json']['dropdown'] = $dropdown;

		return $dropdownConfig;
	}

	protected static function submenusForParent($submenuRow): array
	{
		$submenus = self::decodeMenuVars($submenuRow?->menu_vars);
		$items = [];

		foreach ($submenus as $submenu)
		{
			$items[] = [
				'submenu_name' => $submenu['submenu_name'] ?? '',
				'submenu_link' => $submenu['submenu_link'] ?? '',
				'submenu_url' => self::menuUrl($submenu['submenu_link'] ?? ''),
				'submenu_type' => $submenu['submenu_type'] ?? '',
				'submenu_description' => $submenu['submenu_description'] ?? ($submenu['description'] ?? ''),
				'icon_html' => self::safeIconHtml($submenu['submenu_icon_custom'] ?? ''),
				'icon_url' => self::imageUrl($submenu['submenu_icon_path'] ?? '', 'icons/sub_menu'),
			];
		}

		return $items;
	}

	protected static function categories(string $menuPage): array
	{
		$categoryMenu = Category_Menu_FE_JSON::where('menu_page', $menuPage)->first();
		$categories = [];

		foreach (self::decodeMenuVars($categoryMenu?->menu_vars) as $category)
		{
			if (isset($category['category_code']))
			{
				$categories[$category['category_code']] = $category['category_name'] ?? '';
			}
		}

		return $categories;
	}

	protected static function decodeMenuVars(?string $menuVars): array
	{
		if ( ! is_string($menuVars) || $menuVars == '' || $menuVars === 'null')
		{
			return [];
		}

		$decoded = json_decode($menuVars, true);

		return is_array($decoded) ? array_values($decoded) : [];
	}

	protected static function imageUrl(?string $path, string $directory): string
	{
		if ( ! is_string($path) || $path == '')
		{
			return '';
		}

		if (function_exists('getImageURL'))
		{
			$resolved = getImageURL($path, $directory);
			return $resolved ? url($resolved) : '';
		}

		return asset('storage/'.$directory.'/'.$path);
	}
}
