<?php
	$settings = is_array($node['settings'] ?? null) ? $node['settings'] : [];
	$items = is_array($node['tabItems'] ?? null) && count($node['tabItems']) ? array_values($node['tabItems']) : [];
	$nodeId = trim((string) ($node['id'] ?? 'tabs')) ?: 'tabs';
	$activeId = (string) ($settings['activeTabId'] ?? ($items[0]['id'] ?? ''));
	if (!collect($items)->contains(fn ($item) => (string) ($item['id'] ?? '') === $activeId)) $activeId = (string) ($items[0]['id'] ?? '');
	$directionRaw = (string) ($settings['direction'] ?? 'row');
	$direction = in_array($directionRaw, ['row','row-reverse','column','column-reverse'], true) ? $directionRaw : 'row';
	$justifyRaw = (string) ($settings['justify'] ?? 'flex-start');
	$justify = in_array($justifyRaw, ['flex-start','center','flex-end','stretch'], true) ? $justifyRaw : 'flex-start';
	$alignRaw = (string) ($settings['alignTitle'] ?? 'center');
	$align = in_array($alignRaw, ['left','center','right'], true) ? $alignRaw : 'center';
	$breakpointRaw = (string) ($settings['breakpoint'] ?? 'mobile');
	$breakpoint = in_array($breakpointRaw, ['mobile','tablet','none'], true) ? $breakpointRaw : 'mobile';
	$widthUnit = ($settings['tabWidthUnit'] ?? 'px') === '%' ? '%' : 'px';
	$width = is_numeric($settings['tabWidth'] ?? null) && (float) $settings['tabWidth'] > 0 ? ((float) $settings['tabWidth'] + 0) . $widthUnit : '';
	$dynamicContext = request()->attributes->get('pagebuilder_dynamic_context', []);
	$dynamicContext = is_array($dynamicContext) ? $dynamicContext : [];
	$dynamicResolver = app(\App\Support\PageBuilderElementorV24\DynamicTagResolver::class);
	$cssLength = function (mixed $value, string $fallback = '0px'): string {
		$raw = trim((string) $value);
		if ($raw === '') return $fallback;
		$tokens = preg_split('/\s+/', $raw) ?: [];
		if (count($tokens) < 1 || count($tokens) > 4) return $fallback;
		$normalized = [];
		foreach ($tokens as $token) {
			if (preg_match('/^-?\d+(?:\.\d+)?$/', $token)) $normalized[] = $token . 'px';
			elseif (preg_match('/^-?\d+(?:\.\d+)?(?:px|pt|%|em|rem|vw|vh)$/i', $token)) $normalized[] = $token;
			else return $fallback;
		}
		return implode(' ', $normalized);
	};
	$cssColor = function (mixed $value, string $fallback = 'inherit'): string {
		$raw = trim((string) $value);
		return $raw !== '' && preg_match('/^[#a-z0-9(),.%\s-]+$/i', $raw) ? $raw : $fallback;
	};
	$responsive = function (string $base, string $suffix = '', mixed $fallback = '') use ($settings): mixed {
		$keys = $suffix === 'Mobile' ? [$base.'Mobile', $base.'Tablet', $base] : ($suffix === 'Tablet' ? [$base.'Tablet', $base] : [$base]);
		foreach ($keys as $key) {
			$value = $settings[$key] ?? null;
			if ($value !== '' && $value !== null) return $value;
		}
		return $fallback;
	};
	$hasResponsive = function (string $base, string $suffix = '') use ($settings): bool {
		$keys = $suffix === 'Mobile' ? [$base.'Mobile', $base.'Tablet', $base] : ($suffix === 'Tablet' ? [$base.'Tablet', $base] : [$base]);
		foreach ($keys as $key) {
			$value = $settings[$key] ?? null;
			if ($value !== '' && $value !== null) return true;
		}
		return false;
	};
	$boxValue = function (string $base, string $suffix = '', string $fallback = '0px') use ($cssLength, $responsive, $hasResponsive): string {
		$sides = ['Top', 'Right', 'Bottom', 'Left'];
		if (!array_filter($sides, fn ($side) => $hasResponsive($base . $side, $suffix))) {
			return $cssLength($responsive($base, $suffix, $fallback), $fallback);
		}
		return implode(' ', array_map(fn ($side) => $cssLength($responsive($base . $side, $suffix, $fallback), $fallback), $sides));
	};
	$enum = function (mixed $value, array $allowed, string $fallback): string {
		$raw = strtolower(trim((string) $value));
		return in_array($raw, $allowed, true) ? $raw : $fallback;
	};
	$fontFamily = function (string $base, string $suffix = '', string $fallback = 'inherit') use ($responsive): string {
		$raw = trim((string) $responsive($base, $suffix, $fallback));
		return $raw === 'inherit' || preg_match('/^[A-Za-z0-9 _\'"-]+(?:\s*,\s*[A-Za-z0-9 _\'"-]+)*$/', $raw) ? $raw : $fallback;
	};
	$fontWeight = function (string $base, string $suffix = '', string $fallback = 'inherit') use ($responsive): string {
		$raw = trim((string) $responsive($base, $suffix, $fallback));
		return $raw === 'inherit' || preg_match('/^(?:[1-9]00|normal|bold|lighter|bolder)$/', $raw) ? $raw : $fallback;
	};
	$lineHeight = function (string $base, string $suffix = '', string $fallback = '1.4em') use ($responsive): string {
		$raw = trim((string) $responsive($base, $suffix, $fallback));
		return preg_match('/^(?:normal|\d+(?:\.\d+)?(?:px|%|em|rem)?)$/i', $raw) ? $raw : $fallback;
	};
	$background = function (string $prefix, string $suffix = '', string $fallback = 'transparent') use ($settings, $responsive, $cssColor): string {
		if (($settings[$prefix . 'BackgroundType'] ?? 'classic') !== 'gradient') return $cssColor($responsive($prefix . 'BackgroundColor', $suffix, $fallback), $fallback);
		$one = $cssColor($settings[$prefix . 'GradientColorOne'] ?? $fallback, $fallback);
		$two = $cssColor($settings[$prefix . 'GradientColorTwo'] ?? $fallback, $fallback);
		if (($settings[$prefix . 'GradientType'] ?? 'linear') === 'radial') {
			$position = in_array($settings[$prefix . 'GradientPosition'] ?? '', ['center center','center top','center bottom','left center','right center'], true) ? $settings[$prefix . 'GradientPosition'] : 'center center';
			return "radial-gradient(at {$position}, {$one}, {$two})";
		}
		$angle = max(0, min(360, (int) ($settings[$prefix . 'GradientAngle'] ?? 180)));
		return "linear-gradient({$angle}deg, {$one}, {$two})";
	};
	$boxShadow = function (string $prefix) use ($settings, $cssLength, $cssColor): string {
		if (empty($settings[$prefix . 'BoxShadowEnabled'])) return 'none';
		$parts = array_map(fn ($field) => $cssLength($settings[$prefix . 'BoxShadow' . $field] ?? '0px', '0px'), ['X','Y','Blur','Spread']);
		return implode(' ', $parts) . ' ' . $cssColor($settings[$prefix . 'BoxShadowColor'] ?? 'rgba(0,0,0,.2)', 'rgba(0,0,0,.2)') . (!empty($settings[$prefix . 'BoxShadowInset']) ? ' inset' : '');
	};
	$safeShadow = fn (mixed $value): string => preg_match('/^(?:none|-?\d+(?:\.\d+)?(?:px|em|rem)?\s+-?\d+(?:\.\d+)?(?:px|em|rem)?\s+\d+(?:\.\d+)?(?:px|em|rem)?(?:\s+[#a-z0-9(),.%\s-]+)?)$/i', trim((string) $value)) ? trim((string) $value) : 'none';
	$sanitizeSvg = function (mixed $value): string {
		$source = trim((string) $value); if ($source === '' || !class_exists(\DOMDocument::class)) return '';
		$previous = libxml_use_internal_errors(true); $dom = new \DOMDocument(); $loaded = $dom->loadXML($source, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING); libxml_clear_errors(); libxml_use_internal_errors($previous);
		$root = $dom->documentElement; if (!$loaded || !$root || strtolower($root->tagName) !== 'svg') return '';
		$allowed = ['svg','g','path','circle','ellipse','rect','line','polyline','polygon','title','desc'];
		foreach (iterator_to_array($dom->getElementsByTagName('*')) as $element) { if (!in_array(strtolower($element->tagName), $allowed, true)) { $element->parentNode?->removeChild($element); continue; } foreach (iterator_to_array($element->attributes ?? []) as $attribute) { $name=strtolower($attribute->name); if (str_starts_with($name,'on') || $name==='style' || str_contains($name,'href')) $element->removeAttribute($attribute->name); } }
		return (string) $dom->saveXML($root);
	};
	$rootVariables = function (string $suffix = '') use ($settings, $cssLength, $cssColor, $responsive, $boxValue, $enum, $fontFamily, $fontWeight, $lineHeight, $background, $boxShadow, $safeShadow): string {
		$currentDirection = $enum($responsive('direction', $suffix, 'row'), ['row','row-reverse','column','column-reverse'], 'row');
		$currentJustify = $enum($responsive('justify', $suffix, 'flex-start'), ['flex-start','center','flex-end','stretch'], 'flex-start');
		$currentAlign = $enum($responsive('alignTitle', $suffix, 'center'), ['left','center','right'], 'center');
		$layoutDirection = ['row'=>'column','row-reverse'=>'column-reverse','column'=>'row','column-reverse'=>'row-reverse'][$currentDirection];
		$navDirection = in_array($currentDirection, ['row','row-reverse'], true) ? 'row' : 'column';
		$titleJustify = ['left'=>'flex-start','center'=>'center','right'=>'flex-end'][$currentAlign];
		$scrollEnabled = filter_var($responsive('horizontalScroll', $suffix, false), FILTER_VALIDATE_BOOLEAN);
		$variables = [
			'--pb-tabs-nav-wrap:' . ($scrollEnabled ? 'nowrap' : 'wrap'),
			'--pb-tabs-nav-overflow-x:' . ($scrollEnabled ? 'auto' : 'visible'),
			'--pb-tabs-layout-direction:' . $layoutDirection,
			'--pb-tabs-nav-direction:' . $navDirection,
			'--pb-tabs-justify:' . ($currentJustify === 'stretch' ? 'flex-start' : $currentJustify),
			'--pb-tabs-title-align:' . $currentAlign,
			'--pb-tabs-title-justify:' . $titleJustify,
			'--pb-tabs-gap:' . $cssLength($responsive('tabsGap', $suffix, '8px'), '8px'),
			'--pb-tabs-content-distance:' . $cssLength($responsive('tabsContentDistance', $suffix, '16px'), '16px'),
			'--pb-tabs-nav-border-style:' . $enum($responsive('tabsNavBorderType', $suffix, 'none'), ['none','solid','double','dotted','dashed','groove'], 'none'),
			'--pb-tabs-nav-border-width:' . $boxValue('tabsNavBorderWidth', $suffix, '0px'),
			'--pb-tabs-nav-border-color:' . $cssColor($responsive('tabsNavBorderColor', $suffix, 'transparent'), 'transparent'),
			'--pb-tabs-title-font-family:' . $fontFamily('tabsTitleFontFamily', $suffix, 'inherit'),
			'--pb-tabs-title-font-size:' . $cssLength($responsive('tabsTitleFontSize', $suffix, '14px'), '14px'),
			'--pb-tabs-title-font-weight:' . $fontWeight('tabsTitleFontWeight', $suffix, '500'),
			'--pb-tabs-title-line-height:' . $lineHeight('tabsTitleLineHeight', $suffix, '1.3em'),
			'--pb-tabs-title-letter-spacing:' . $cssLength($responsive('tabsTitleLetterSpacing', $suffix, '0px'), '0px'),
			'--pb-tabs-title-word-spacing:' . $cssLength($responsive('tabsTitleWordSpacing', $suffix, '0px'), '0px'),
			'--pb-tabs-title-text-transform:' . $enum($responsive('tabsTitleTextTransform', $suffix, 'none'), ['none','uppercase','lowercase','capitalize'], 'none'),
			'--pb-tabs-title-font-style:' . $enum($responsive('tabsTitleFontStyle', $suffix, 'normal'), ['normal','italic','oblique'], 'normal'),
			'--pb-tabs-title-text-decoration:' . $enum($responsive('tabsTitleTextDecoration', $suffix, 'none'), ['none','underline','overline','line-through'], 'none'),
			'--pb-tabs-icon-size:' . $cssLength($responsive('tabsIconSize', $suffix, '14px'), '14px'),
			'--pb-tabs-icon-spacing:' . $cssLength($responsive('tabsIconSpacing', $suffix, '10px'), '10px'),
			'--pb-tabs-icon-direction:' . $enum($responsive('tabsIconPosition', $suffix, 'row'), ['row','row-reverse','column','column-reverse'], 'row'),
			'--pb-tabs-content-background:' . $background('tabsContent', $suffix, 'transparent'),
			'--pb-tabs-content-text-color:' . $cssColor($responsive('tabsContentTextColor', $suffix, 'inherit'), 'inherit'),
			'--pb-tabs-content-border-style:' . $enum($responsive('tabsContentBorderType', $suffix, 'none'), ['none','solid','double','dotted','dashed','groove'], 'none'),
			'--pb-tabs-content-border-width:' . $boxValue('tabsContentBorderWidth', $suffix, '0px'),
			'--pb-tabs-content-border-color:' . $cssColor($responsive('tabsContentBorderColor', $suffix, 'transparent'), 'transparent'),
			'--pb-tabs-content-border-radius:' . $boxValue('tabsContentBorderRadius', $suffix, '0px'),
			'--pb-tabs-content-padding:' . $boxValue('tabsContentPadding', $suffix, '0px'),
			'--pb-tabs-content-font-family:' . $fontFamily('tabsContentFontFamily', $suffix, 'inherit'),
			'--pb-tabs-content-font-size:' . $cssLength($responsive('tabsContentFontSize', $suffix, '16px'), '16px'),
			'--pb-tabs-content-font-weight:' . $fontWeight('tabsContentFontWeight', $suffix, 'inherit'),
			'--pb-tabs-content-line-height:' . $lineHeight('tabsContentLineHeight', $suffix, '1.5em'),
			'--pb-tabs-content-letter-spacing:' . $cssLength($responsive('tabsContentLetterSpacing', $suffix, '0px'), '0px'),
			'--pb-tabs-content-word-spacing:' . $cssLength($responsive('tabsContentWordSpacing', $suffix, '0px'), '0px'),
			'--pb-tabs-content-text-transform:' . $enum($responsive('tabsContentTextTransform', $suffix, 'none'), ['none','uppercase','lowercase','capitalize'], 'none'),
			'--pb-tabs-content-font-style:' . $enum($responsive('tabsContentFontStyle', $suffix, 'normal'), ['normal','italic','oblique'], 'normal'),
			'--pb-tabs-content-text-decoration:' . $enum($responsive('tabsContentTextDecoration', $suffix, 'none'), ['none','underline','overline','line-through'], 'none'),
		];
		foreach (['Normal' => 'normal', 'Hover' => 'hover', 'Active' => 'active'] as $state => $slug) {
			$active = $slug === 'active';
			$variables[] = '--pb-tabs-' . $slug . '-text-color:' . $cssColor($responsive('tabs' . $state . 'TextColor', $suffix, $active ? '#ffffff' : '#4f5f78'), $active ? '#ffffff' : '#4f5f78');
			$variables[] = '--pb-tabs-' . $slug . '-icon-color:' . $cssColor($responsive('tabs' . $state . 'IconColor', $suffix, $active ? '#ffffff' : '#4f5f78'), $active ? '#ffffff' : '#4f5f78');
			$variables[] = '--pb-tabs-' . $slug . '-background:' . $background('tabs' . $state, $suffix, $active ? '#4f5ec9' : '#f3f5fa');
			$borderType = $enum($responsive('tabs' . $state . 'BorderType', $suffix, 'solid'), ['default','none','solid','double','dotted','dashed','groove'], 'solid');
			$variables[] = '--pb-tabs-' . $slug . '-border-style:' . ($borderType === 'default' ? 'solid' : $borderType);
			$variables[] = '--pb-tabs-' . $slug . '-border-width:' . $boxValue('tabs' . $state . 'BorderWidth', $suffix, '1px');
			$variables[] = '--pb-tabs-' . $slug . '-border-color:' . $cssColor($responsive('tabs' . $state . 'BorderColor', $suffix, $active ? '#4f5ec9' : '#dde3ef'), $active ? '#4f5ec9' : '#dde3ef');
			$variables[] = '--pb-tabs-' . $slug . '-border-radius:' . $boxValue('tabs' . $state . 'BorderRadius', $suffix, '0px');
			$variables[] = '--pb-tabs-' . $slug . '-padding:' . $boxValue('tabs' . $state . 'Padding', $suffix, '14px 20px');
			$variables[] = '--pb-tabs-' . $slug . '-box-shadow:' . $boxShadow('tabs' . $state);
			$variables[] = '--pb-tabs-' . $slug . '-text-shadow:' . $safeShadow($settings['tabs' . $state . 'TextShadow'] ?? 'none');
			$variables[] = '--pb-tabs-' . $slug . '-stroke-width:' . $cssLength($responsive('tabs' . $state . 'TextStrokeWidth', $suffix, '0px'), '0px');
			$variables[] = '--pb-tabs-' . $slug . '-stroke-color:' . $cssColor($responsive('tabs' . $state . 'TextStrokeColor', $suffix, 'currentColor'), 'currentColor');
		}
		return implode(';', $variables);
	};
	$advanced = app(\App\Support\PageBuilderElementorV24\WidgetAdvancedStyleResolver::class)->resolve($settings, $nodeId, request());
	$rootClasses = array_values(array_filter(array_unique(array_merge([
		'el-widget-tabs',
		'is-direction-' . $direction,
		'is-breakpoint-' . $breakpoint,
		!empty($settings['horizontalScroll']) ? 'is-scroll-enabled' : '',
		$justify === 'stretch' ? 'is-justify-stretch' : '',
		'align-title-' . $align,
	], $advanced['classes']))));
	$mediaRules = '@media(max-width:1024px){#' . $advanced['id'] . '{' . $rootVariables('Tablet') . '}}';
	$mediaRules .= '@media(max-width:767px){#' . $advanced['id'] . '{' . $rootVariables('Mobile') . '}}';
?>
<div id="<?php echo e($advanced['id']); ?>" class="<?php echo e(implode(' ', $rootClasses)); ?>" style="<?php echo e($rootVariables()); ?>" data-tabs-widget data-pb-motion="<?php echo e($advanced['motion']); ?>" data-entrance-delay="<?php echo e($advanced['entranceDelay']); ?>" data-entrance-duration="<?php echo e($advanced['entranceDuration']); ?>" <?php $__currentLoopData = $advanced['attributes']; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $attributeName=>$attributeValue): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?> <?php echo e($attributeName); ?>="<?php echo e(e($attributeValue)); ?>" <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>>
	<div class="el-widget-tabs__nav el-tabs-nav" role="tablist" data-tabs-nav style="<?php if($width !== ''): ?>--pb-tabs-width:<?php echo e($width); ?>;<?php endif; ?>">
		<?php $__currentLoopData = $items; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $index => $item): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
			<?php
				$itemId=(string)($item['id']??'tab-'.$index);$selected=$itemId===$activeId;$bindings=is_array($item['dynamicBindings']??null)?$item['dynamicBindings']:[];
				$resolvedTitle=$dynamicResolver->resolve('title',$item['title']??'Tab '.($index+1),$bindings,$dynamicContext);
				$resolvedCssId=$dynamicResolver->resolve('cssId',$item['cssId']??'',$bindings,$dynamicContext);
				$customTabId=trim(preg_replace('/[^A-Za-z0-9_\-]/','-', (string)$resolvedCssId),'-');
				$tabId=$customTabId!==''?$customTabId:$advanced['id'].'-tab-'.preg_replace('/[^A-Za-z0-9_\-]/','-',$itemId);$panelId=$advanced['id'].'-panel-'.preg_replace('/[^A-Za-z0-9_\-]/','-',$itemId);
				$iconSource=in_array($item['iconSource']??'', ['none','library','svg'], true)?$item['iconSource']:(trim((string)($item['iconClass']??''))!==''?'library':'none');
				$iconClass=$iconSource==='library'?trim((string)($item['iconClass']??'')):'';$iconSvg=$iconSource==='svg'?$sanitizeSvg($item['iconSvg']??''):'';$hasIcon=$iconClass!==''||$iconSvg!=='';
			?>
			<button id="<?php echo e($tabId); ?>" type="button" class="el-tabs-nav-item el-widget-tabs__tab<?php echo e($selected?' is-active':''); ?><?php echo e($hasIcon ? ' has-icon' : ''); ?>" role="tab" aria-selected="<?php echo e($selected?'true':'false'); ?>" aria-controls="<?php echo e($panelId); ?>" tabindex="<?php echo e($selected?'0':'-1'); ?>" data-tab-id="<?php echo e($itemId); ?>" data-tab-target="<?php echo e($itemId); ?>">
				<?php if($iconSvg !== ''): ?><img class="el-widget-tabs__icon-svg" src="data:image/svg+xml;base64,<?php echo e(base64_encode($iconSvg)); ?>" alt="" aria-hidden="true"><?php elseif($iconClass !== ''): ?><i class="<?php echo e(e($iconClass)); ?>" aria-hidden="true"></i><?php endif; ?>
				<span><?php echo e($resolvedTitle); ?></span>
			</button>
		<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
	</div>
	<div class="el-tabs-content el-widget-tabs__accordion">
		<?php $__currentLoopData = $items; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $index => $item): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
			<?php
				$itemId=(string)($item['id']??'tab-'.$index);$selected=$itemId===$activeId;$bindings=is_array($item['dynamicBindings']??null)?$item['dynamicBindings']:[];
				$resolvedCssId=$dynamicResolver->resolve('cssId',$item['cssId']??'',$bindings,$dynamicContext);$customTabId=trim(preg_replace('/[^A-Za-z0-9_\-]/','-', (string)$resolvedCssId),'-');
				$tabId=$customTabId!==''?$customTabId:$advanced['id'].'-tab-'.preg_replace('/[^A-Za-z0-9_\-]/','-',$itemId);$panelId=$advanced['id'].'-panel-'.preg_replace('/[^A-Za-z0-9_\-]/','-',$itemId);
			?>
			<div class="el-widget-tabs__accordion-item">
				<button type="button" class="el-widget-tabs__tab el-widget-tabs__accordion-title<?php echo e($selected?' is-active':''); ?><?php echo e($hasIcon ? ' has-icon' : ''); ?>" aria-controls="<?php echo e($panelId); ?>" aria-expanded="<?php echo e($selected?'true':'false'); ?>" data-tab-id="<?php echo e($itemId); ?>" data-tab-target="<?php echo e($itemId); ?>" data-tab-accordion-target="<?php echo e($itemId); ?>">
					<?php if($iconSvg !== ''): ?><img class="el-widget-tabs__icon-svg" src="data:image/svg+xml;base64,<?php echo e(base64_encode($iconSvg)); ?>" alt="" aria-hidden="true"><?php elseif($iconClass !== ''): ?><i class="<?php echo e(e($iconClass)); ?>" aria-hidden="true"></i><?php endif; ?>
					<span><?php echo e($resolvedTitle); ?></span>
				</button>
				<div id="<?php echo e($panelId); ?>" class="el-tabs-panel el-widget-tabs__pane el-widget-tabs__pane--accordion<?php echo e($selected?' is-active':''); ?>" role="tabpanel" aria-labelledby="<?php echo e($tabId); ?>" data-tab-panel="<?php echo e($itemId); ?>" <?php if(!$selected): ?> hidden <?php endif; ?>>
					<?php $__currentLoopData = ($item['children'] ?? []); $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $child): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?> <?php echo $__env->make('pagebuilder_elementor_v24.partials.render_node',['node'=>$child], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?> <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
				</div>
			</div>
		<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
	</div>
</div>
<style><?php echo $mediaRules . $advanced['css']; ?></style>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\pagebuilder_elementor_v24\modules\widgets\general\tabs\frontend.blade.php ENDPATH**/ ?>