<?php

namespace Tests\Unit;

use App\Support\FrontendHeaderNavigationConfigNormalizer as Header;
use App\Support\FrontendMenuDropdownConfigNormalizer as Menu;
use App\Support\HeaderNavigationDesign;
use PHPUnit\Framework\TestCase;

class HeaderNavigationDesignTest extends TestCase
{
	public function test_design_keeps_zero_and_rejects_unsafe_values(): void
	{
		$design = [
			'desktop' => ['container' => ['normal' => ['height' => 60, 'max_width' => 1280]]],
			'tablet' => ['group' => ['normal' => ['gap' => 0, 'color' => 'red;position:fixed']]],
			'mobile' => ['container' => ['normal' => ['height' => 56]]],
		];
		$clean = Header::normalize(['design' => $design])['design'];
		$this->assertSame(['gap' => 0], $clean['tablet']['group']['normal']);
		$this->assertSame($clean, Header::normalize(['design' => $clean])['design']);
		$this->assertSame(1280, HeaderNavigationDesign::resolve($clean, 'mobile')['container']['normal']['max_width']);
		$this->assertSame(56, HeaderNavigationDesign::resolve($clean, 'mobile')['container']['normal']['height']);
	}

	public function test_scrolled_dimensions_and_button_styles_have_independent_targets(): void
	{
		$id = 'f9eee3a7-cbaa-47c8-a3ab-f7f8e8512364';
		$input = [
			'desktop' => [
				'container' => ['normal' => ['height' => 80], 'scrolled_normal' => ['height' => 56]],
				$id => ['hover' => ['color' => '#dc4100']],
				'button' => ['normal' => ['color' => '#ffffff']],
			],
		];

		$design = HeaderNavigationDesign::normalize($input);
		$this->assertSame(56, $design['desktop']['container']['scrolled_normal']['height']);
		$this->assertSame('#dc4100', $design['desktop'][$id]['hover']['color']);
		$this->assertArrayNotHasKey('button', $design['desktop']);
	}

	public function test_menu_overrides_are_independent_and_optional(): void
	{
		$settings = ['mobile' => ['columns' => 2, 'description' => 'hide', 'mode' => 'grid', 'icon_size' => 32]];
		$dropdown = Menu::normalize(['config_json' => ['responsive' => $settings]]);
		$this->assertEquals($settings, $dropdown['config_json']['responsive']);
		$this->assertArrayNotHasKey('responsive', Menu::normalize([])['config_json']);
		$this->assertArrayNotHasKey('design', Header::normalize([]));
	}
}
