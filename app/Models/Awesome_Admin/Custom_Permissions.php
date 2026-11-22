<?php

namespace App\Models\Awesome_Admin;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

// use App\Models\Awesome_Admin\Public_Status;

class Custom_Permissions extends Model
{
	use HasFactory;

	protected $table = 'custom_permissions';

	public $timestamps = false;

	protected $guarded = [
		'id',
	];

	public static function sidebarParentAccess(int $roleId, $categoryCode, $placementCategory, array $parents): array
	{
		$checks = [];
		$placement = [];

		foreach ($parents as $key => $parent)
		{
			$scope = ['parent_code' => $parent['parent_code']];
			$type = $parent['is_for_parent_menu'];

			if ($type == 'parent')
			{
				$checks['type:'.$key] = [$scope + ['menu_type' => 'submenu'], false];
			}
			elseif ($type == 'single')
			{
				$checks['type:'.$key] = [$scope + ['menu_type' => 'single'], false];
			}

			if ($parent['category_code'] == $placementCategory)
			{
				$placement[$key] = true;
			}
			else
			{
				$checks['link:'.$key] = [$scope + ['menu_link' => $parent['parent_link']], true];
			}
		}

		$matches = self::sidebarReadMatches(self::where('role_id', $roleId)->where('category_code', $categoryCode), $checks);
		$readable = [];

		foreach ($parents as $key => $parent)
		{
			if (isset($matches['link:'.$key]))
			{
				$placement[$key] = true;
			}
			if (isset($matches['type:'.$key]))
			{
				$readable[$key] = true;
			}
		}

		return [$placement, $readable];
	}

	public static function sidebarSubmenuAccess(int $roleId, $categoryCode, $parentCode, array $submenus): array
	{
		$checks = [];
		foreach ($submenus as $key => $submenu)
		{
			$checks[$key] = [['menu_link' => $submenu['submenu_link']], true];
		}

		return self::sidebarReadMatches(
			self::where('role_id', $roleId)->where('category_code', $categoryCode)->where('parent_code', $parentCode),
			$checks,
		);
	}

	private static function sidebarReadMatches(Builder $scope, array $checks): array
	{
		$matches = [];

		// Compare bound values in SQL so link and code matching follows the database collation.
		foreach (array_chunk($checks, 100, true) as $chunk)
		{
			$query = (clone $scope)->select('permissions')->whereNotNull('permissions');
			$keys = array_keys($chunk);
			$indexed = array_values($chunk);

			foreach ($indexed as $position => [$conditions, $exact])
			{
				$predicates = [];
				$bindings = [];
				foreach ($conditions as $column => $value)
				{
					$predicates[] = $column.($value === null ? ' IS NULL' : ' = ?');
					if ($value !== null)
					{
						$bindings[] = $value;
					}
				}

				$query->selectRaw('('.implode(' AND ', $predicates).') AS sidebar_match_'.$position, $bindings);
			}

			foreach ($query->toBase()->get() as $row)
			{
				$permissions = json_decode($row->permissions, true);
				if (!is_array($permissions) || !in_array('read data', $permissions))
				{
					continue;
				}

				$exactRead = in_array('read data', $permissions, true);
				foreach ($indexed as $position => [$conditions, $exact])
				{
					if (($exactRead || !$exact) && $row->{'sidebar_match_'.$position})
					{
						$matches[$keys[$position]] = true;
					}
				}
			}
		}

		return $matches;
	}
}
