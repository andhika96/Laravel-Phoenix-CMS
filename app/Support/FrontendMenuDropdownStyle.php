<?php

namespace App\Support;

/** Only overrides are stored. Missing values follow Appearance or the selected model. */
final class FrontendMenuDropdownStyle
{
    public const STATES = ['normal', 'hover', 'focus', 'active'];
    public const ITEM_COLORS = ['background', 'title', 'description', 'icon', 'icon_background', 'border', 'category'];
    public const PANEL_SIZES = ['border_width' => 12, 'radius' => 64];
    public const SHADOWS = [
        'none' => 'none',
        'soft' => '0 4px 14px rgba(17, 24, 39, 0.08)',
        'medium' => '0 10px 28px rgba(17, 24, 39, 0.14)',
        'strong' => '0 20px 48px rgba(17, 24, 39, 0.24)',
    ];

    public static function fields(string $area): array
    {
        return match ($area) {
            'panel' => ['background', 'border'],
            'featured' => array_diff(self::ITEM_COLORS, ['category']),
            default => self::ITEM_COLORS,
        };
    }

    public static function color(string $area, string $field, mixed $value): ?string
    {
        if ($area !== 'panel') {
            if ($field === 'background' && ($value === 'dropdown' || ($area === 'featured' && $value === 'item'))) {
                return $value;
            }
            if ($value === 'title' && in_array($field, ['icon', 'category', 'description'], true)) {
                return $value;
            }
        }

        return is_string($value) && strlen($value) <= 64
            ? FrontendHeaderNavigationConfigNormalizer::color($value, '') ?: null
            : null;
    }

    public static function normalize(mixed $input): array
    {
        if (!is_array($input)) {
            return [];
        }

        $styles = [];
        $panel = $input['panel'] ?? [];
        foreach (self::fields('panel') as $key) {
            $color = self::color('panel', $key, $panel[$key] ?? null);
            if ($color !== null) {
                $styles['panel'][$key] = $color;
            }
        }
        foreach (self::PANEL_SIZES as $key => $max) {
            $value = $panel[$key] ?? null;
            if (is_numeric($value) && is_finite((float) $value)) {
                $styles['panel'][$key] = max(0, min($max, (int) $value));
            }
        }
        if (in_array($panel['shadow'] ?? null, array_keys(self::SHADOWS), true)) {
            $styles['panel']['shadow'] = $panel['shadow'];
        }
        foreach (['item', 'featured'] as $area) {
            foreach (self::STATES as $state) {
                foreach (self::fields($area) as $key) {
                    $value = self::color($area, $key, $input[$area][$state][$key] ?? null);
                    if ($value !== null) {
                        $styles[$area][$state][$key] = $value;
                    }
                }
            }
        }

        return $styles;
    }

    public static function panelVariables(array $styles): array
    {
        $variables = [];
        foreach ($styles['panel'] ?? [] as $key => $value) {
            $variables['--ph-fe-dropdown-panel-'.str_replace('_', '-', $key)] = match ($key) {
                'border_width', 'radius' => $value.'px',
                'shadow' => self::SHADOWS[$value],
                default => $value,
            };
        }

        return $variables + self::itemVariables($styles['item'] ?? []);
    }

    public static function featuredVariables(array $styles): array
    {
        $featured = $styles['featured'] ?? [];
        $featured['normal']['background'] ??= '#f5f6f8';

        return self::itemVariables($featured);
    }

    private static function itemVariables(array $states): array
    {
        $variables = [];
        foreach ($states as $state => $fields) {
            foreach ($fields as $key => $value) {
                // Featured links inherit the panel's item variables unless explicitly overridden.
                if ($value === 'item') {
                    continue;
                }
                $variables['--ph-fe-item-'.$state.'-'.str_replace('_', '-', $key)] = match ($value) {
                    'dropdown' => 'var(--bs-dropdown-bg)',
                    'title' => 'currentColor',
                    default => $value,
                };
            }
        }

        return $variables;
    }
}
