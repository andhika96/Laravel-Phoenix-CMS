<?php

namespace App\Support;

use App\Models\Awesome_Admin\Site_Config;

final class SiteBranding
{
    public const MODES = ['name', 'logo', 'icon'];

    public const ICON_LAYOUTS = ['only', 'with-name'];

    public const WIDTH_UNITS = ['%', 'px', 'em', 'rem', 'pt'];

    public static function resolve(Site_Config $config): array
    {
        $mode = $config->site_branding_type;
        $name = trim((string) $config->site_name);

        return [
            'mode' => in_array($mode, self::MODES, true) ? $mode : null,
            'iconLayout' => $config->site_branding_icon_layout === 'only' ? 'only' : 'with-name',
            'gap' => min(32, max(0, (int) ($config->site_branding_gap ?? 10))),
            'siteName' => $name === '' ? 'LaraPhoenix CMS' : $name,
            'defaultSrc' => asset('assets/logos/laraphoenix_onlybird_colored_2.png'),
            'assets' => [
                // Existing logo uploads were rendered as the sidebar icon.
                'icon' => self::artwork($config, 'site_logo'),
                'logo' => self::artwork($config, 'site_brand_logo'),
            ],
        ];
    }

    public static function widthLimit(string $unit): int
    {
        return $unit === '%' ? 100 : 500;
    }

    private static function artwork(Site_Config $config, string $field): array
    {
        $name = $config->{$field};
        $isWordmark = $field === 'site_brand_logo';
        $unit = $config->{$field.'_width_unit'};
        $unit = in_array($unit, self::WIDTH_UNITS, true) ? $unit : ($isWordmark ? 'px' : '%');
        $width = min(self::widthLimit($unit), max(1, (float) ($config->{$field.'_width_value'} ?? ($isWordmark ? 140 : 100))));

        return [
            'name' => $name,
            'src' => filled($name) ? route('cms.admin.awesome_admin.config.logo', ['fileName' => $name]) : null,
            'width' => $width,
            'unit' => $unit,
            'cssWidth' => $unit === '%' ? round(34 * $width / 100, 2).'px' : $width.$unit,
        ];
    }
}
