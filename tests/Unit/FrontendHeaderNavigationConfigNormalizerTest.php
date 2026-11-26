<?php

namespace Tests\Unit;

use App\Support\FrontendHeaderNavigationConfigNormalizer;
use PHPUnit\Framework\TestCase;

class FrontendHeaderNavigationConfigNormalizerTest extends TestCase
{
	public function test_header_placement_and_outer_background_preserve_existing_settings_and_sanitize_new_values(): void
	{
		$defaults = FrontendHeaderNavigationConfigNormalizer::normalize([]);
		$this->assertSame('above', $defaults['behavior']['placement'] ?? null);
		$this->assertSame(['mode' => 'match', 'color' => '#000000'], $defaults['layout']['outer_background']);

		$legacy = ['position' => 'sticky', 'animate_on_scroll' => true, 'transparent_before_scroll' => true];
		$this->assertSame('overlay', FrontendHeaderNavigationConfigNormalizer::normalize(['behavior' => $legacy])['behavior']['placement']);
		$this->assertSame('above', FrontendHeaderNavigationConfigNormalizer::normalize(['behavior' => $legacy + ['placement' => 'above']])['behavior']['placement']);

		$custom = ['layout' => ['outer_background' => ['mode' => 'custom', 'color' => '#263649']]];
		$this->assertSame('#263649', FrontendHeaderNavigationConfigNormalizer::cssVariables($custom)['--ph-fe-outer-background']);
		$custom['layout']['outer_background']['color'] = 'red;display:none';
		$this->assertSame('#000000', FrontendHeaderNavigationConfigNormalizer::cssVariables($custom)['--ph-fe-outer-background']);
	}

	public function test_it_builds_safe_header_navigation_defaults(): void
	{
		$config = FrontendHeaderNavigationConfigNormalizer::defaultConfig();

		$this->assertArrayNotHasKey('source', $config);
		$this->assertSame('left', $config['layout']['logo_position']);
		$this->assertSame('stay', $config['behavior']['position']);
		$this->assertSame('76px', $config['sizing']['height']);
		$this->assertSame('18px', $config['sizing']['header_radius']['top']);
		$this->assertFalse($config['effects']['link_shadow']['enabled']);
	}

	public function test_background_blur_is_off_by_default_for_new_and_existing_settings(): void
	{
		$defaultBlur = [
			'before_scroll' => ['enabled' => false, 'intensity' => 12],
			'after_scroll' => ['enabled' => false, 'intensity' => 12],
		];
		$legacy = ['behavior' => ['position' => 'fixed', 'animate_on_scroll' => true]];

		$this->assertSame($defaultBlur, FrontendHeaderNavigationConfigNormalizer::defaultConfig()['effects']['background_blur'] ?? null);
		$this->assertSame($defaultBlur, FrontendHeaderNavigationConfigNormalizer::normalize($legacy)['effects']['background_blur'] ?? null);
		$variables = FrontendHeaderNavigationConfigNormalizer::cssVariables($legacy);
		$this->assertSame('none', $variables['--ph-fe-header-blur-before-scroll']);
		$this->assertSame('none', $variables['--ph-fe-header-blur-after-scroll']);
	}

	public function test_background_blur_intensity_is_bounded_and_saved_independently_for_each_scroll_state(): void
	{
		$config = FrontendHeaderNavigationConfigNormalizer::normalize([
			'colors' => ['header_background' => '#ffffff99'],
			'effects' => ['background_blur' => [
				'before_scroll' => ['enabled' => true, 'intensity' => '7'],
				'after_scroll' => ['enabled' => false, 'intensity' => 900],
			]],
		]);
		$blur = $config['effects']['background_blur'] ?? null;
		$this->assertSame(['enabled' => true, 'intensity' => 7], $blur['before_scroll'] ?? null);
		$this->assertSame(['enabled' => false, 'intensity' => 32], $blur['after_scroll'] ?? null);

		$variables = FrontendHeaderNavigationConfigNormalizer::cssVariables($config);
		$this->assertSame('blur(7px)', $variables['--ph-fe-header-blur-before-scroll']);
		$this->assertSame('none', $variables['--ph-fe-header-blur-after-scroll']);
		$this->assertSame('#ffffff99', $variables['--ph-fe-header-background']);

		$config['effects']['background_blur']['after_scroll']['enabled'] = true;
		$variables = FrontendHeaderNavigationConfigNormalizer::cssVariables($config, 'mobile');
		$this->assertSame('blur(32px)', $variables['--ph-fe-header-blur-after-scroll']);

		$config['effects']['background_blur']['before_scroll']['intensity'] = '12px); color: red';
		$config['effects']['background_blur']['after_scroll']['intensity'] = -2;
		$variables = FrontendHeaderNavigationConfigNormalizer::cssVariables($config);
		$this->assertSame('blur(12px)', $variables['--ph-fe-header-blur-before-scroll']);
		$this->assertSame('blur(1px)', $variables['--ph-fe-header-blur-after-scroll']);
	}

	public function test_it_whitelists_layout_behavior_colors_and_dimensions(): void
	{
		$config = FrontendHeaderNavigationConfigNormalizer::normalize(
		[
			'source' => 'https://legacy.example.test/menu.json',
			'colors' =>
			[
				'header_background' => 'red;display:none',
				'link_hover' => 'rgba(10, 20, 30, .5)'
			],
			'layout' =>
			[
				'logo_position' => '<script>',
				'menu_position' => 'right',
				'container' => 'fluid'
			],
			'behavior' =>
			[
				'position' => 'absolute'
			],
			'sizing' =>
			[
				'height' => '9999px'
			]
		]);

		$this->assertArrayNotHasKey('source', $config);
		$this->assertSame('#ffffff', $config['colors']['header_background']);
		$this->assertSame('rgba(10, 20, 30, .5)', $config['colors']['link_hover']);
		$this->assertSame('left', $config['layout']['logo_position']);
		$this->assertSame('right', $config['layout']['menu_position']);
		$this->assertSame('fluid', $config['layout']['container']);
		$this->assertSame('stay', $config['behavior']['position']);
		$this->assertSame('240px', $config['sizing']['height']);
	}

	public function test_it_uses_responsive_overrides_for_frontend_css_variables(): void
	{
		$config = FrontendHeaderNavigationConfigNormalizer::normalize(
		[
			'sizing' =>
			[
				'header_padding' =>
				[
					'responsive' =>
					[
						'all' => ['top' => '10px', 'right' => '24px', 'bottom' => '10px', 'left' => '24px', 'unit' => 'px'],
						'mobile' => ['top' => '8px', 'right' => '12px', 'bottom' => '8px', 'left' => '12px', 'unit' => 'px']
					]
				]
			]
		]);

		$desktop = FrontendHeaderNavigationConfigNormalizer::cssVariables($config, 'desktop');
		$mobile = FrontendHeaderNavigationConfigNormalizer::cssVariables($config, 'mobile');

		$this->assertSame('10px 24px 10px 24px', $desktop['--ph-fe-header-padding']);
		$this->assertSame('8px 12px 8px 12px', $mobile['--ph-fe-header-padding']);
	}

	public function test_it_preserves_header_height_in_other_units_without_lowering_the_pixel_minimum(): void
	{
		foreach (['6rem' => '6rem', '5em' => '5em', '24pt' => '24pt', '12%' => '12%', '20px' => '32px'] as $height => $expected)
		{
			$config = FrontendHeaderNavigationConfigNormalizer::normalize(['sizing' => ['height' => $height]]);

			$this->assertSame($expected, $config['sizing']['height']);
		}
	}

	public function test_a_percentage_header_height_uses_the_visible_viewport(): void
	{
		$variables = FrontendHeaderNavigationConfigNormalizer::cssVariables(['sizing' => ['height' => '12%']]);

		$this->assertSame('12dvh', $variables['--ph-fe-header-height']);
	}

	public function test_disabled_after_scroll_margin_is_zero_on_every_device(): void
	{
		$config = FrontendHeaderNavigationConfigNormalizer::normalize([
			'sizing' => ['container_margin' => [
				'top' => '24px', 'right' => '20px', 'bottom' => '16px', 'left' => '28px',
				'responsive' => ['mobile' => ['top' => '10px', 'right' => '9px', 'bottom' => '8px', 'left' => '7px']],
			]],
		]);

		$this->assertSame('0px', $config['behavior']['sticky_offset_top']);
		$this->assertNull($config['sizing']['container_margin_after_scroll']);
		foreach (['desktop' => '24px', 'tablet' => '24px', 'mobile' => '10px'] as $device => $initialTop)
		{
			$variables = FrontendHeaderNavigationConfigNormalizer::cssVariables($config, $device);
			$this->assertSame($initialTop, $variables['--ph-fe-container-margin-top']);
			foreach (['top', 'right', 'bottom', 'left'] as $side)
			{
				$this->assertSame('0px', $variables['--ph-fe-container-margin-after-scroll-'.$side]);
			}
		}
	}

	public function test_sticky_offset_and_scrolled_margins_are_normalized_independently(): void
	{
		$config = FrontendHeaderNavigationConfigNormalizer::normalize([
			'behavior' => ['position' => 'sticky', 'sticky_offset_top' => '12px'],
			'sizing' => [
				'container_margin' => ['top' => '24px'],
				'container_margin_after_scroll' => [
					'top' => '6px', 'right' => '10px', 'bottom' => '8px', 'left' => '12px',
					'responsive' => ['tablet' => [
						'top' => '1em', 'right' => '2em', 'bottom' => '1em', 'left' => '3em', 'unit' => 'em',
					]],
				],
			],
		]);

		$desktop = FrontendHeaderNavigationConfigNormalizer::cssVariables($config);
		$tablet = FrontendHeaderNavigationConfigNormalizer::cssVariables($config, 'tablet');
		$this->assertSame('12px', $desktop['--ph-fe-sticky-offset-top']);
		$this->assertSame('24px', $desktop['--ph-fe-container-margin-top']);
		$this->assertSame('6px', $desktop['--ph-fe-container-margin-after-scroll-top']);
		$this->assertSame('1em', $tablet['--ph-fe-container-margin-after-scroll-top']);
		$this->assertSame('3em', $tablet['--ph-fe-container-margin-after-scroll-left']);

		$invalid = FrontendHeaderNavigationConfigNormalizer::normalize([
			'behavior' => ['sticky_offset_top' => '-5px'],
			'sizing' => ['container_margin_after_scroll' => 'invalid'],
		]);
		$this->assertSame('0px', $invalid['behavior']['sticky_offset_top']);
		$this->assertNull($invalid['sizing']['container_margin_after_scroll']);
	}
}
