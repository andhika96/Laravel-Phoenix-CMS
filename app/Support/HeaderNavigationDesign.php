<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Optional overrides only. An absent key keeps the existing theme or editor value.
 * The inspector and request validator share the same field definitions.
 */
final class HeaderNavigationDesign
{
	public const DEVICES = ['desktop', 'tablet', 'mobile'];
	public const STATES = ['normal', 'hover', 'focus', 'active', 'open'];
	public const TARGETS = [
		'container' => 'Header',
		'brand' => 'Brand',
		'group' => 'Menu group',
		'links' => 'Menu links',
		'indicator' => 'Indicator',
		'toggle' => 'Hamburger',
		'panel' => 'Mobile panel',
	];

	public const LAYOUT = [
		'container' => ['max_width', 'height', 'gutter', 'padding_x', 'padding_y', 'margin_top', 'margin_bottom', 'alignment', 'brand_gap', 'button_gap'],
		'brand' => ['logo_width', 'logo_height', 'margin_start', 'margin_end'],
		'group' => ['gap', 'padding_x', 'padding_y', 'margin_start', 'margin_end', 'separator', 'separator_size', 'separator_color'],
		'links' => ['padding_x', 'padding_y', 'margin_start', 'margin_end', 'min_height'],
		'button' => ['button_width', 'min_height', 'padding_x', 'padding_y', 'icon_position', 'icon_size', 'gap', 'visibility', 'button_style'],
		'toggle' => ['min_height', 'icon_size'],
		'panel' => ['placement', 'panel_gap', 'panel_inset', 'padding_x', 'padding_y', 'max_height', 'backdrop'],
	];

	public const MOTION = ['trigger', 'open_delay', 'close_delay', 'animation', 'duration', 'close_duration', 'rotate', 'outside'];
	public const MENU = [
		'Display' => ['mode', 'columns', 'min_card', 'panel_width', 'row_gap', 'column_gap', 'menu_gap'],
		'Panel' => ['panel_padding', 'panel_radius', 'panel_background', 'panel_border', 'panel_shadow'],
		'Menu item' => ['item_padding', 'item_radius', 'item_background', 'item_gap', 'item_align', 'title_size', 'title_weight', 'description', 'description_size', 'description_weight'],
		'Icon & image' => ['images', 'icon_size', 'frame_size', 'frame_padding', 'frame_radius', 'frame_background', 'image_fit', 'icon_position'],
		'Interaction' => ['trigger', 'parent_action', 'open_delay', 'close_delay', 'animation', 'duration', 'close_duration'],
	];

	public static function appearance(string $target): array
	{
		$groups = ['Colors' => ['color', 'background', 'border_color', 'icon_color']];
		if ($target === 'container') $groups['Colors'] = ['background', 'border_color'];
		if ($target === 'indicator') return ['Indicator' => ['color', 'icon_size']];
		if ($target === 'brand') $groups['Logo'] = ['logo'];
		if (in_array($target, ['links', 'brand', 'button', 'panel'], true))
		{
			$groups['Typography'] = ['family', 'font_size', 'font_unit', 'weight', 'line_height', 'tracking', 'transform', 'decoration'];
		}
		$groups['Border & corners'] = ['border_style', 'border_width', 'radius'];
		$groups['Individual sides'] = ['border_top', 'border_right', 'border_bottom', 'border_left', 'top_left', 'top_right', 'bottom_right', 'bottom_left'];
		$groups['Effects'] = ['blur', 'shadow', 'shadow_x', 'shadow_y', 'shadow_blur', 'shadow_spread', 'shadow_color'];
		if ($target === 'container') $groups['Divider'] = ['divider_color', 'divider_inset', 'divider_height'];

		return $groups;
	}

	public static function field(string $key): array
	{
		return match ($key) {
			'alignment' => ['start', 'available', 'center', 'end'],
			'family' => ['cms', 'Andika', 'Fira Sans', 'Lato', 'Lobster Two', 'Montserrat', 'Noto Sans',
				'Nunito', 'Open Sans', 'Plus Jakarta Sans', 'Poppins', 'Roboto', 'Source Code Pro', 'Arial', 'Georgia', 'system-ui'],
			'font_unit' => ['px', 'em', 'rem', 'pt'],
			'transform' => ['none', 'uppercase', 'lowercase', 'capitalize'],
			'decoration' => ['none', 'underline'],
			'border_style' => ['none', 'solid', 'dashed', 'dotted', 'double'],
			'separator' => ['none', 'dot', 'line'],
			'button_width' => ['auto', 'full', 'equal'],
			'button_style' => ['solid', 'outline', 'link'],
			'icon_position' => ['before', 'after'],
			'images', 'description', 'visibility' => ['show', 'hide'],
			'placement' => ['inline', 'detached'],
			'trigger' => ['click', 'hover'],
			'mode' => ['accordion', 'grid', 'list'],
			'outside', 'rotate', 'auto' => ['yes', 'no'],
			'parent_action' => ['toggle', 'split', 'navigate'],
			'animation' => ['none', 'fade', 'slide'],
			'shadow' => ['none', 'outer', 'inset'],
			'panel_shadow' => ['none', 'soft', 'medium'],
			'image_fit' => ['contain', 'cover'],
			'item_align' => ['start', 'center', 'end'],
			'logo' => ['image'],
			'color', 'background', 'icon_color', 'border_color', 'divider_color', 'separator_color', 'item_background', 'frame_background', 'shadow_color', 'backdrop', 'panel_background', 'panel_border' => ['color'],
			'weight', 'title_weight', 'description_weight' => [100, 900, 100],
			'line_height' => [0.8, 4, 0.05],
			'tracking' => [-5, 20, 0.1],
			'font_size' => [0.5, 100, 0.1],
			'title_size', 'description_size' => [10, 52],
			'height' => [32, 240],
			'max_height' => [120, 1600],
			'max_width' => [320, 3840],
			'panel_width' => [160, 1440],
			'min_card' => [60, 400],
			'desktop' => [640, 2560],
			'mobile' => [321, 1280],
			'columns' => [1, 6],
			'open_delay', 'close_delay', 'duration', 'close_duration' => [0, 1500],
			'shadow_x', 'shadow_y', 'shadow_spread' => [-100, 100],
			'blur' => [0, 40],
			'logo_width', 'radius', 'top_left', 'top_right', 'bottom_left', 'bottom_right' => [0, 999],
			default => [0, 240],
		};
	}

	public static function schema(): array
	{
		$appearance = $fields = [];
		$targets = array_merge(array_keys(self::TARGETS), ['button']);
		foreach ($targets as $target) $appearance[$target] = self::appearance($target);

		$groups = array_merge(array_values(self::LAYOUT), array_values(self::MENU), [self::MOTION, ['desktop', 'mobile', 'auto']]);
		foreach ($appearance as $sections) $groups = array_merge($groups, array_values($sections));
		foreach (array_merge(...$groups) as $key) $fields[$key] = self::field($key);

		return [
			'targets' => self::TARGETS, 'layout' => self::LAYOUT, 'appearance' => $appearance,
			'states' => self::STATES, 'motion' => self::MOTION, 'menu' => self::MENU, 'fields' => $fields,
		];
	}

	private static function clean(mixed $values, array $allowed): array
	{
		$result = [];
		if ( ! is_array($values)) return $result;

		foreach (array_intersect_key($values, array_flip($allowed)) as $key => $value)
		{
			$rule = self::field($key);
			if ($rule[0] === 'color')
			{
				$value = FrontendHeaderNavigationConfigNormalizer::color($value, '');
				if ($value !== '') $result[$key] = $value;
			}
			elseif ($rule[0] === 'image')
			{
				if (is_string($value) && strlen($value) <= 512 && !str_contains($value, '..')
					&& preg_match('~^/(storage|assets)/[a-zA-Z0-9_./% -]+\.(png|jpe?g|webp|avif|gif|svg)$~iD', $value))
				{
					$result[$key] = $value;
				}
			}
			elseif (is_int($rule[0]) || is_float($rule[0]))
			{
				if ( ! is_numeric($value) || $value < $rule[0] || $value > $rule[1]) continue;
				if (($rule[2] ?? 1) >= 1 && fmod((float) $value, $rule[2] ?? 1) != 0) continue;
				$result[$key] = $value + 0;
			}
			elseif (in_array($value, $rule, true)) $result[$key] = $value;
		}

		return $result;
	}

	public static function normalize(mixed $input): array
	{
		if ( ! is_array($input)) return [];
		$out = [];
		$breakpoints = self::clean($input['breakpoints'] ?? [], ['desktop', 'mobile', 'auto']);
		if ($breakpoints && ($breakpoints['mobile'] ?? 576) < ($breakpoints['desktop'] ?? 992))
		{
			$out['breakpoints'] = $breakpoints;
		}

		foreach (self::DEVICES as $device)
		{
			if ( ! is_array($input[$device] ?? null)) continue;
			foreach ($input[$device] as $target => $states)
			{
				if ( ! is_array($states)) continue;
				$button = Str::isUuid((string) $target);
				if ( ! $button && ! isset(self::TARGETS[$target]) && $target !== 'motion') continue;
				$type = $button ? 'button' : $target;
				$appearance = array_merge(...array_values(self::appearance($type)));
				foreach ($states as $state => $values)
				{
					if ($type === 'motion' && $state !== 'normal') continue;
					if ( ! in_array(Str::replaceStart('scrolled_', '', (string) $state), self::STATES, true)) continue;
					$dimensions = $state === 'normal' || ($state === 'scrolled_normal' && in_array($type, ['container', 'brand'], true));
					$allowed = $dimensions ? array_merge($appearance, self::LAYOUT[$type] ?? []) : $appearance;
					$clean = self::clean($values, $type === 'motion' ? self::MOTION : $allowed);
					if ($clean) $out[$device][$target][$state] = $clean;
				}
			}
		}

		return $out;
	}

	public static function menu(mixed $input): array
	{
		$out = [];
		$keys = array_merge(...array_values(self::MENU));
		foreach (self::DEVICES as $device)
		{
			$values = self::clean($input[$device] ?? [], $keys);
			if ($values) $out[$device] = $values;
		}

		return $out;
	}

	public static function resolve(array $design, string $device): array
	{
		$values = [];
		foreach (self::DEVICES as $profile)
		{
			$values = array_replace_recursive($values, $design[$profile] ?? []);
			if ($profile === $device) break;
		}

		return $values;
	}
}
