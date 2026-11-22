<?php

namespace App\Models\Awesome_Admin;

use App\Support\RequestQueryMemo;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Parent_Menu_BE_JSON extends Model
{
	use HasFactory;

	protected $table = 'menu_parentmenu_json';

	public $timestamps = false;

	/**
	 * The attributes that are mass assignable.
	 *
	 * @var array<int, string>
	 */
	protected $fillable = [
		'menu_page',
		'menu_vars',
		'menu_vars_backup'
	];    

	protected $guarded = [
		'id',
	];

	public static function awesomeAdminMenus(): Collection
	{
		return RequestQueryMemo::remember(
			[self::class, 'awesome_admin'],
			static fn () => self::where('menu_page', 'awesome_admin')->get(),
		);
	}

	public static function hasAwesomeAdminLink(string $uri): bool
	{
		$parentCodes = [];

		foreach (self::awesomeAdminMenus() as $row)
		{
			foreach (json_decode($row->menu_vars, true) ?? [] as $parent)
			{
				if ($parent['is_for_parent_menu'] === 'single' && trim($parent['parent_link'] ?? '', '/') === $uri)
				{
					return true;
				}

				if ($parent['is_for_parent_menu'] === 'parent')
				{
					$parentCodes[] = $parent['parent_code'];
				}
			}
		}

		foreach (Sub_Menu_BE_JSON::whereIn('parent_code', $parentCodes)->pluck('menu_vars') as $menuVars)
		{
			foreach (json_decode($menuVars, true) ?? [] as $submenu)
			{
				if (trim($submenu['submenu_link'] ?? '', '/') === $uri)
				{
					return true;
				}
			}
		}

		return false;
	}
}
