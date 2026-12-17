<?php

namespace App\Support;

use App\Models\Awesome_Admin\Parent_Menu_FE_Dropdown_Config;
use App\Models\Awesome_Admin\Parent_Menu_FE_JSON;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class HeaderNavigationDropdownChanges
{
	private const MENU_PAGE = 'awesome_admin';
	private const ICON_DIRECTORY = 'icons/dropdown_toggle';

	private array $newIcons = [];
	private array $replacedIcons = [];

	public function preview(array $changes): array
	{
		$items = FrontendMenuBuilder::items(self::MENU_PAGE);
		$this->validateParentCodes($items, $changes);
		$byParent = array_column($changes, null, 'parent_code');

		foreach ($items as &$item)
		{
			$change = $byParent[$item['parent_code']] ?? null;
			if ($change === null)
			{
				continue;
			}

			$config = FrontendMenuBuilder::withDropdownToggleIconAssets($this->normalize($change, $item['dropdown_config']['config_json']));
			if ($config['config_json']['dropdown']['toggle_icon_type'] === 'upload_file' && isset($change['icon_preview']))
			{
				$config['config_json']['dropdown']['toggle_icon_url'] = $change['icon_preview'];
			}
			$item['dropdown_config'] = $config;
		}

		return $items;
	}

	public function persist(array $changes, array $files): void
	{
		if ($changes === [])
		{
			return;
		}

		// Serialize header saves, including when a parent has no existing dropdown row.
		Parent_Menu_FE_JSON::where('menu_page', self::MENU_PAGE)->lockForUpdate()->first();
		$this->validateParentCodes(FrontendMenuBuilder::items(self::MENU_PAGE), $changes);
		$rows = Parent_Menu_FE_Dropdown_Config::where('menu_page', self::MENU_PAGE)
			->whereIn('parent_code', array_column($changes, 'parent_code'))
			->orderBy('parent_code')->lockForUpdate()->get()->keyBy('parent_code');

		foreach ($changes as $change)
		{
			$row = $rows[$change['parent_code']] ?? null;
			if (FrontendMenuBuilder::dropdownVersion($row) !== $change['version'])
			{
				throw new HttpResponseException(response()->json([
					'success' => false,
					'status' => 'failed',
					'message' => __('This dropdown has changed. Reload the editor before saving again.'),
				], 409));
			}
		}

		foreach ($changes as $index => $change)
		{
			$row = $rows[$change['parent_code']] ?? new Parent_Menu_FE_Dropdown_Config([
				'menu_page' => self::MENU_PAGE,
				'parent_code' => $change['parent_code'],
			]);
			$current = $row->config_json ?? [];
			$oldPath = $current['dropdown']['toggle_icon_path'] ?? '';
			$config = $this->normalize($change, $current);
			if (isset($files[$index]))
			{
				$file = $files[$index];
				$extension = $file->getMimeType() === 'image/png' ? 'png' : 'jpg';
				$filename = Str::uuid().'.'.$extension;
				$this->newIcons[] = $filename;
				if (Storage::disk('public')->putFileAs(self::ICON_DIRECTORY, $file, $filename) === false)
				{
					throw new RuntimeException('Could not store the dropdown icon.');
				}
				$config['config_json']['dropdown']['toggle_icon_path'] = $filename;
			}

			if ($oldPath !== '' && $oldPath !== $config['config_json']['dropdown']['toggle_icon_path'])
			{
				$this->replacedIcons[] = $oldPath;
			}
			$row->fill($config)->save();
		}
	}

	public function removeRolledBackIcons(): void
	{
		$this->removeIcons($this->newIcons, false);
	}

	public function removeReplacedIcons(): void
	{
		$this->removeIcons($this->replacedIcons, true);
	}

	private function validateParentCodes(array $items, array $changes): void
	{
		$parentCodes = array_column($items, 'parent_code');
		foreach ($changes as $index => $change)
		{
			if ( ! in_array($change['parent_code'], $parentCodes, true))
			{
				throw new HttpResponseException(response()->json([
					'success' => false,
					'status' => 'failed',
					'message' => ['dropdown_changes.'.$index.'.parent_code' => [__('The parent menu does not exist.')]],
				], 422));
			}
		}
	}

	private function normalize(array $change, array $current): array
	{
		$input = $change['config_json'];
		$change['config_json'] = array_replace_recursive($current, $input);
		// Empty groups explicitly clear overrides. Older clients can omit the group.
		foreach (['units', 'styles', 'responsive'] as $group)
		{
			if (array_key_exists($group, $input))
			{
				$change['config_json'][$group] = $input[$group];
			}
		}
		if (array_key_exists('spacing', $input['bootstrap'] ?? []))
		{
			$change['config_json']['bootstrap']['spacing'] = $input['bootstrap']['spacing'];
		}
		$config = FrontendMenuDropdownConfigNormalizer::normalize($change);
		$dropdown = &$config['config_json']['dropdown'];
		$dropdown['toggle_icon_path'] = $dropdown['toggle_icon_type'] === 'upload_file' ? ($current['dropdown']['toggle_icon_path'] ?? '') : '';
		$dropdown['toggle_icon_url'] = '';
		$dropdown['toggle_icon_custom'] = $dropdown['toggle_icon_type'] === 'custom_input'
			? FrontendMenuBuilder::safeIconHtml($dropdown['toggle_icon_custom']) : '';

		return $config;
	}

	private function removeIcons(array $paths, bool $checkReferences): void
	{
		foreach (array_unique($paths) as $path)
		{
			if ( ! is_string($path) || ! preg_match('/\A[A-Za-z0-9_.-]+\.(?:png|jpe?g)\z/i', $path))
			{
				continue;
			}
			try
			{
				if ( ! $checkReferences || ! Parent_Menu_FE_Dropdown_Config::where('config_json->dropdown->toggle_icon_path', $path)->exists())
				{
					Storage::disk('public')->delete(self::ICON_DIRECTORY.'/'.$path);
				}
			}
			catch (Throwable $exception)
			{
				report($exception);
			}
		}
	}
}
