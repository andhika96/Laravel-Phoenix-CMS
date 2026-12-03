<?php

namespace App\Support;

use App\Models\Awesome_Admin\Site_Config;
use Illuminate\Support\Facades\Storage;

final class SiteBranding
{
    public const MODES = ['name', 'logo', 'icon'];

    public const FRONTEND_MODES = ['name', 'logo'];

    public const FRONTEND_DEVICES = ['desktop', 'tablet', 'mobile'];

    public const FRONTEND_LOGO_DIRECTORY = 'site-frontend-logo';

    public const ICON_LAYOUTS = ['only', 'with-name'];

    public const WIDTH_UNITS = ['%', 'px', 'em', 'rem', 'pt'];

    public static function resolve(Site_Config $config): array
    {
        $mode = $config->site_branding_type;

        return [
            'mode' => in_array($mode, self::MODES, true) ? $mode : null,
            'iconLayout' => $config->site_branding_icon_layout === 'only' ? 'only' : 'with-name',
            'gap' => min(32, max(0, (int) ($config->site_branding_gap ?? 10))),
            'siteName' => self::siteName($config),
            'defaultSrc' => asset('assets/logos/laraphoenix_onlybird_colored_2.png'),
            'assets' => [
                // Existing logo uploads were rendered as the sidebar icon.
                'icon' => self::artwork($config, 'site_logo'),
                'logo' => self::artwork($config, 'site_brand_logo'),
            ],
        ];
    }

    public static function resolveFrontend(?Site_Config $config): array
    {
        $name = $config?->frontend_logo;
        $path = is_string($name) && preg_match('/\A[a-z0-9_-]+\.(?:png|jpe?g|webp)\z/i', $name)
            ? self::FRONTEND_LOGO_DIRECTORY.'/'.$name
            : null;

        return [
            'mode' => $config?->frontend_branding_type === 'logo' ? 'logo' : 'name',
            'siteName' => self::siteName($config),
            'widths' => self::frontendLogoWidths($config?->frontend_logo_widths),
            'logo' => [
                'name' => $path === null ? null : $name,
                'src' => $path !== null && Storage::disk('public')->exists($path) ? asset('storage/'.$path) : null,
            ],
        ];
    }

    public static function frontendLogoWidths(mixed $widths): array
    {
        $profiles = [];
        foreach (self::FRONTEND_DEVICES as $device) {
            $unit = $widths[$device]['unit'] ?? null;
            $value = $widths[$device]['value'] ?? null;
            $profiles[$device] = in_array($unit, self::WIDTH_UNITS, true) && is_numeric($value) && is_finite((float) $value)
                ? ['value' => round(min(self::widthLimit($unit), max(1, (float) $value)), 2), 'unit' => $unit]
                : ['value' => 100, 'unit' => '%'];
        }

        return $profiles;
    }

    public static function frontendLogoStyle(array $widths): array
    {
        $style = [];
        foreach ($widths as $device => $profile) {
            $value = $profile['value'];
            $unit = $profile['unit'];
            $width = $value.$unit;
            if ($unit === '%') {
                $width = $value == 100 ? 'auto' : 'calc(var(--ph-fe-logo-natural-width) * '.($value / 100).')';
            }
            $style[] = '--ph-fe-logo-width-'.$device.': '.$width;
        }

        return $style;
    }

    public static function widthLimit(string $unit): int
    {
        return $unit === '%' ? 100 : 500;
    }

    private static function siteName(?Site_Config $config): string
    {
        $name = trim((string) $config?->site_name);

        return $name === '' ? 'LaraPhoenix CMS' : $name;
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
