<?php

namespace Tests\Unit;

use App\Support\FrontendMenuBuilder;
use App\Support\MenuIcon;
use PHPUnit\Framework\TestCase;

class MenuIconTest extends TestCase
{
	public function test_inline_svg_is_sized_and_stable_across_repeated_saves(): void
	{
		$source = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"><g><path d="M0 0h24v24Z"/><circle cx="6" cy="7" r="5"/></g></svg>';
		$html = FrontendMenuBuilder::safeIconHtml($source);
		$this->assertStringContainsString('width="1em"', $html);
		$this->assertStringContainsString('viewBox="0 0 24 24"', $html);
		$this->assertStringContainsString('stroke="currentColor"', $html);
		$this->assertStringContainsString('<path', $html);
		$this->assertSame($html, FrontendMenuBuilder::safeIconHtml($html));
		foreach (['parent','submenu'] as $prefix)
		{
			$items = [[$prefix.'_icon_type' => 'custom_input', $prefix.'_icon_custom' => $source]];
			$this->assertSame($html, MenuIcon::normalizeItems($items, $prefix)[0][$prefix.'_icon_custom']);
		}
	}

	public function test_only_static_shapes_are_rendered(): void
	{
		foreach (['<svg>', '<svg><script/></svg>', '<svg><foreignObject/></svg>', '<svg><use href="#image"/></svg>', '<svg><image/></svg>'] as $unsafe)
		{
			$this->assertSame('', FrontendMenuBuilder::safeIconHtml($unsafe));
		}
		$html = FrontendMenuBuilder::safeIconHtml('<svg onload="test()" style="display:none"><path onclick="test()" fill="url(x)" d="M0 0L1 1"/></svg>');
		$this->assertStringContainsString('<path', $html);
		foreach (['onload', 'onclick', 'url(', 'style='] as $attribute) $this->assertStringNotContainsString($attribute, $html);
	}
}
