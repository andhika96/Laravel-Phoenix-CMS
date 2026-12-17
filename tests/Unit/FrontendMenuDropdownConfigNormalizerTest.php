<?php

namespace Tests\Unit;

use App\Support\FrontendMenuDropdownConfigNormalizer;
use PHPUnit\Framework\TestCase;

class FrontendMenuDropdownConfigNormalizerTest extends TestCase
{
	public function test_it_builds_secure_defaults_without_manual_arrow_position(): void
	{
		$config = FrontendMenuDropdownConfigNormalizer::defaultConfig();

		$this->assertSame('none', $config['dropdown_type']);
		$this->assertSame('columns', $config['mega_layout']);
		$this->assertTrue($config['config_json']['dropdown']['show_arrow']);
		$this->assertSame('classic', $config['config_json']['bootstrap']['model']);
		$this->assertSame(12, $config['config_json']['dropdown']['arrow_size']);
		$this->assertNull($config['config_json']['dropdown']['arrow_color']);
		$this->assertNull($config['config_json']['dropdown']['arrow_border_color']);
		$this->assertSame(0.5, $config['config_json']['dropdown']['arrow_border_width']);
		$this->assertSame('container', $config['config_json']['dropdown']['width_mode']);
		$this->assertSame('', $config['config_json']['dropdown']['toggle_icon_type']);
		$this->assertSame('', $config['config_json']['dropdown']['toggle_icon_path']);
		$this->assertSame('', $config['config_json']['dropdown']['toggle_icon_url']);
		$this->assertSame('', $config['config_json']['dropdown']['toggle_icon_custom']);
		$this->assertArrayNotHasKey('arrow_position', $config['config_json']['dropdown']);
	}

	public function test_bootstrap_spacing_keeps_zero_and_omits_inherited_or_invalid_sides(): void
	{
		$normalized = FrontendMenuDropdownConfigNormalizer::normalize([
			'config_json' => ['bootstrap' => ['spacing' => [
				'panel_padding' => ['top' => 0, 'right' => '12.5', 'bottom' => 70, 'left' => null, 'unit' => 'rem'],
				'item_margin' => ['top' => -2, 'right' => 'calc(1px)', 'unit' => 'vh'],
				'divider_margin' => ['left' => '1e999', 'unit' => 'px'],
				'unrecognized' => ['top' => 9],
			]]],
		]);

		$this->assertSame([
			'panel_padding' => ['top' => 0, 'right' => 12.5, 'bottom' => 64, 'unit' => 'rem'],
			'item_margin' => ['top' => 0],
		], $normalized['config_json']['bootstrap']['spacing']);
		$this->assertArrayNotHasKey('spacing', FrontendMenuDropdownConfigNormalizer::normalize([])['config_json']['bootstrap']);
	}

	public function test_bootstrap_models_keep_valid_values_and_fall_back_for_legacy_data(): void
	{
		foreach (['classic', 'compact', 'soft-square', 'rounded', 'divided', 'pill'] as $model)
		{
			$config = FrontendMenuDropdownConfigNormalizer::normalize([
				'config_json' => ['bootstrap' => ['model' => $model]],
			]);
			$this->assertSame($model, $config['config_json']['bootstrap']['model']);
		}

		foreach (['unsupported', ['pill'], null] as $invalid)
		{
			$config = FrontendMenuDropdownConfigNormalizer::normalize([
				'config_json' => ['bootstrap' => ['model' => $invalid, 'width' => 320]],
			]);
			$this->assertSame('classic', $config['config_json']['bootstrap']['model']);
			$this->assertSame(320, $config['config_json']['bootstrap']['width']);
		}
	}

    public function test_dropdown_styles_are_sparse_bounded_and_only_accept_known_properties(): void
    {
        $style = [
            'panel' => ['background' => '#12345678', 'radius' => 95, 'border_width' => 0, 'shadow' => 'soft', 'other' => 1],
            'item' => [
                'normal' => ['title' => '#223344', 'icon_background' => 'transparent', 'category' => 'title'],
                'hover' => ['icon' => 'rgb(20, 10, 15)', 'title' => 'url(invalid)', 'background' => 'dropdown'],
                'focus' => ['description' => 'title', 'border' => '#ffffff'],
                'active' => ['background' => 'hsl(200, 50%, 25%)'],
                'unknown' => ['icon' => '#ffffff'],
            ],
            'featured' => ['normal' => ['background' => 'item', 'category' => '#445566']],
        ];
        $config = FrontendMenuDropdownConfigNormalizer::normalize(['config_json' => ['styles' => $style]]);
        $style['panel']['radius'] = 64;
        unset($style['panel']['other'], $style['item']['unknown'], $style['item']['hover']['title'], $style['featured']['normal']['category']);
        $this->assertEquals($style, $config['config_json']['styles']);
        $this->assertSame($config, FrontendMenuDropdownConfigNormalizer::normalize($config));
        foreach ([null, 'x', [], ['item' => 'oops'], ['panel' => ['shadow' => 'invalid', 'border' => 'url(x)']]] as $invalid) {
            $normalized = FrontendMenuDropdownConfigNormalizer::normalize(['config_json' => ['styles' => $invalid]]);
            $this->assertArrayNotHasKey('styles', $normalized['config_json']);
        }
    }

    public function test_pointer_colors_and_border_width_are_normalized(): void
	{
		$config = FrontendMenuDropdownConfigNormalizer::normalize(['config_json' => [
			'dropdown' => ['arrow_color' => 'rgba(250, 243, 229, .8)', 'arrow_border_color' => '#526780aa', 'arrow_border_width' => '0.25'],
			'units' => ['arrow_border_width' => 'pt'],
		]]);
		$this->assertSame('rgba(250, 243, 229, .8)', $config['config_json']['dropdown']['arrow_color']);
		$this->assertSame('#526780aa', $config['config_json']['dropdown']['arrow_border_color']);
		$this->assertSame(0.25, $config['config_json']['dropdown']['arrow_border_width']);
		$this->assertSame('pt', $config['config_json']['units']['arrow_border_width']);

		$config = FrontendMenuDropdownConfigNormalizer::normalize(['config_json' => ['dropdown' => [
			'arrow_color' => 'url(invalid)', 'arrow_border_color' => '#526780; opacity:0', 'arrow_border_width' => -2,
		]]]);
		$this->assertNull($config['config_json']['dropdown']['arrow_color']);
		$this->assertNull($config['config_json']['dropdown']['arrow_border_color']);
		$this->assertSame(0, $config['config_json']['dropdown']['arrow_border_width']);
	}

	public function test_it_normalizes_dropdown_toggle_icon_configuration(): void
	{
		$config = FrontendMenuDropdownConfigNormalizer::normalize(
		[
			'config_json' =>
			[
				'dropdown' =>
				[
					'toggle_icon_type' => 'custom_input',
					'toggle_icon_path' => 'dropdown_toggle_123.png',
					'toggle_icon_url' => 'https://example.test/storage/icons/dropdown_toggle/dropdown_toggle_123.png',
					'toggle_icon_custom' => '<i class="fas fa-angle-down"></i>',
				],
			],
		]);

		$this->assertSame('custom_input', $config['config_json']['dropdown']['toggle_icon_type']);
		$this->assertSame('dropdown_toggle_123.png', $config['config_json']['dropdown']['toggle_icon_path']);
		$this->assertSame('https://example.test/storage/icons/dropdown_toggle/dropdown_toggle_123.png', $config['config_json']['dropdown']['toggle_icon_url']);
		$this->assertSame('<i class="fas fa-angle-down"></i>', $config['config_json']['dropdown']['toggle_icon_custom']);
	}

	public function test_it_normalizes_dropdown_type_layout_positions_and_numeric_bounds(): void
	{
		$config = FrontendMenuDropdownConfigNormalizer::normalize(
		[
			'dropdown_type' => 'mega',
			'mega_layout' => 'featured',
			'config_json' =>
			[
				'dropdown' =>
				[
					'show_arrow' => '1',
					'margin_top' => 120,
					'arrow_size' => -5,
					'width' => 3000,
					'width_mode' => 'full',
					'align' => 'invalid',
					'arrow_position' => 'right',
				],
				'bootstrap' =>
				[
					'width' => 40,
					'align' => 'end',
				],
				'mega' =>
				[
					'columns' => 12,
					'max_items' => 60,
					'image_position' => 'right',
					'title_position' => 'center',
					'description_position' => 'invalid',
					'show_images' => 'true',
					'show_description' => '0',
					'featured_index' => -9,
				],
			],
		]);

		$this->assertSame('mega', $config['dropdown_type']);
		$this->assertSame('featured', $config['mega_layout']);
		$this->assertSame(80, $config['config_json']['dropdown']['margin_top']);
		$this->assertSame(0, $config['config_json']['dropdown']['arrow_size']);
		$this->assertSame(1440, $config['config_json']['dropdown']['width']);
		$this->assertSame('full', $config['config_json']['dropdown']['width_mode']);
		$this->assertSame('center', $config['config_json']['dropdown']['align']);
		$this->assertArrayNotHasKey('arrow_position', $config['config_json']['dropdown']);
		$this->assertSame(160, $config['config_json']['bootstrap']['width']);
		$this->assertSame('end', $config['config_json']['bootstrap']['align']);
		$this->assertSame(6, $config['config_json']['mega']['columns']);
		$this->assertSame(24, $config['config_json']['mega']['max_items']);
		$this->assertSame('right', $config['config_json']['mega']['image_position']);
		$this->assertSame('center', $config['config_json']['mega']['title_position']);
		$this->assertSame('left', $config['config_json']['mega']['description_position']);
		$this->assertTrue($config['config_json']['mega']['show_images']);
		$this->assertFalse($config['config_json']['mega']['show_description']);
		$this->assertSame(0, $config['config_json']['mega']['featured_index']);
	}

	public function test_it_falls_back_to_whitelisted_values(): void
	{
		$config = FrontendMenuDropdownConfigNormalizer::normalize(
		[
			'dropdown_type' => '<script>alert(1)</script>',
			'mega_layout' => 'unknown-layout',
			'config_json' =>
			[
				'dropdown' =>
				[
					'show_arrow' => 'not-a-bool',
					'width_mode' => 'javascript:alert(1)',
				],
				'mega' =>
				[
					'image_position' => 'javascript:alert(1)',
					'title_position' => '<b>right</b>',
				],
			],
		]);

		$this->assertSame('none', $config['dropdown_type']);
		$this->assertSame('columns', $config['mega_layout']);
		$this->assertTrue($config['config_json']['dropdown']['show_arrow']);
		$this->assertSame('container', $config['config_json']['dropdown']['width_mode']);
		$this->assertSame('left', $config['config_json']['mega']['image_position']);
		$this->assertSame('left', $config['config_json']['mega']['title_position']);
	}
}
