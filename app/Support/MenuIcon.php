<?php

namespace App\Support;

use DOMDocument;
use DOMElement;
use Illuminate\Validation\ValidationException;

final class MenuIcon
{
	public const MAX_LENGTH = 65535;

	public static function sanitize(?string $html): string
	{
		$html = trim((string) $html);
		if (str_starts_with($html, '<svg')) return self::svg($html);
		if ($html === '')
		{
			return '';
		}

		if ( ! preg_match('/<i\b[^>]*\sclass\s*=\s*("|\')([^"\']+)("|\')[^>]*>/i', $html, $matches))
		{
			return '';
		}

		$class = trim(preg_replace('/\s+/', ' ', preg_replace('/[^A-Za-z0-9 _-]/', '', $matches[2])));

		if ($class == '')
		{
			return '';
		}

		return '<i class="'.e($class).'"></i>';
	}

	public static function normalizeItems(mixed $items, string $prefix): array
	{
		if (!is_array($items) || !array_is_list($items))
		{
			throw ValidationException::withMessages(['menu_vars' => 'Invalid menu list.']);
		}

		$key = $prefix.'_icon_custom';
		foreach ($items as $index => $item)
		{
			if (!is_array($item)) throw ValidationException::withMessages(['menu_vars' => 'Invalid menu item.']);
			$value = $item[$key] ?? $item[$key.'_default'] ?? '';
			if (!is_string($value) || trim($value) === '')
			{
				$items[$index][$key] = '';
				continue;
			}

			$icon = self::sanitize($value);
			if ($icon === '' && ($item[$prefix.'_icon_type'] ?? '') === 'custom_input')
			{
				throw ValidationException::withMessages(["menu_vars.$index.$key" => 'Enter a static SVG or choose a Font Awesome icon.']);
			}
			$items[$index][$key] = $icon;
			unset($items[$index][$key.'_default']);
		}

		return $items;
	}

	// Rebuild only static icon geometry. Never emit source markup or external references.
	private static function svg(string $source): string
	{
		if (strlen($source) > self::MAX_LENGTH || str_contains($source, '<!DOCTYPE')) return '';
		$doc = new DOMDocument();
		if (!$doc->loadXML($source, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING) || $doc->doctype) return '';
		$root = $doc->documentElement;
		if (!$root || $root->tagName !== 'svg') return '';

		$viewBox = $root->getAttribute('viewBox');
		if ($viewBox === '' && is_numeric($root->getAttribute('width')) && is_numeric($root->getAttribute('height')))
		{
			$viewBox = '0 0 '.$root->getAttribute('width').' '.$root->getAttribute('height');
		}
		$out = new DOMDocument();
		$svg = $out->appendChild($out->createElementNS('http://www.w3.org/2000/svg', 'svg'));
		$svg->setAttribute('width', '1em');
		$svg->setAttribute('height', '1em');
		$svg->setAttribute('aria-hidden', 'true');
		if ($viewBox !== '' && preg_match('/^[0-9eE+.,\s-]+$/D', $viewBox)) $svg->setAttribute('viewBox', $viewBox);
		if (!$root->hasAttribute('fill')) $svg->setAttribute('fill', 'currentColor');

		if (!self::copyShapes($root, $svg)) return '';
		$html = $out->saveXML($svg);
		return strlen($html) <= self::MAX_LENGTH ? $html : '';
	}

	private static function copyShapes(DOMElement $source, DOMElement $target): bool
	{
		$hasShape = false;
		foreach ($source->attributes as $attr)
		{
			$name = $attr->nodeName;
			$value = trim($attr->nodeValue);
			$valid = match ($name) {
				'fill', 'stroke', 'color' => preg_match('/^(?:#[a-f0-9]{3,8}|[a-z]+|(?:rgba?|hsla?)\([0-9.,%\s+\/-]+\))$/iD', $value),
				'd', 'points', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'rx', 'ry', 'r',
				'stroke-width', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-miterlimit',
				'opacity', 'fill-opacity', 'stroke-opacity', 'pathLength' => preg_match('/^[a-z0-9.,\s%+-]+$/iD', $value),
				'stroke-linecap', 'stroke-linejoin', 'fill-rule', 'clip-rule', 'vector-effect' => preg_match('/^[a-z-]+$/iD', $value),
				'width', 'height' => $source->tagName !== 'svg' && preg_match('/^[0-9.%]+$/D', $value),
				'transform' => preg_match('/^(?:(?:translate|rotate|scale|matrix|skewX|skewY)\([0-9eE.,\s+-]+\)\s*)+$/D', $value),
				default => false
			};
			if ($valid) $target->setAttribute($name, $value);
		}

		foreach ($source->childNodes as $node)
		{
			if (!$node instanceof DOMElement) continue;
			if (!in_array($node->tagName, ['g','path','circle','rect','line','polyline','polygon','ellipse'], true)) continue;
			$child = $target->appendChild($target->ownerDocument->createElement($node->tagName));
			$containsShapes = self::copyShapes($node, $child);
			if ($node->tagName !== 'g' || $containsShapes) $hasShape = true;
		}
		return $hasShape;
	}
}
