<?php
	$branding = \App\Support\SiteBranding::resolve($siteConfig);
	$mode = $branding['mode'];
	$artwork = $branding['assets'][$mode === 'logo' ? 'logo' : 'icon'];
	$source = match ($mode) {
		'logo', 'icon' => $artwork['src'] ?? $branding['defaultSrc'],
		'name' => null,
		default => $artwork['src'],
	};
?>
<div class="<?php echo \Illuminate\Support\Arr::toCssClasses(['ph-sidebar-logo-container', 'has-logo' => $source !== null]); ?>"
	data-site-branding="<?php echo e($mode); ?>" data-site-branding-layout="<?php echo e($branding['iconLayout']); ?>"
	aria-label="<?php echo e($branding['siteName']); ?>"
	style="--ph-site-logo-width: <?php echo e($artwork['cssWidth']); ?>; --ph-site-branding-gap: <?php echo e($branding['gap']); ?>px">
	<div class="ph-app-logo-icon">
		<img <?php if($source !== null): ?> src="<?php echo e($source); ?>" <?php endif; ?> alt="<?php echo e($branding['siteName']); ?>">
	</div>
	<span class="ph-app-logo-initial" aria-hidden="true"><?php echo e(mb_strtoupper(mb_substr($branding['siteName'], 0, 1))); ?></span>
	<span class="ph-app-logo-text"><?php echo e($branding['siteName']); ?></span>
	<button class="ph-mobile-sidebar-close" type="button" onclick="toggleSidebar()" aria-label="<?php echo e(t('Close navigation')); ?>">
		<svg class="ph-sidebar-toggle-icon" viewBox="0 0 24 24" aria-hidden="true">
			<rect x="2.75" y="2.75" width="18.5" height="18.5" rx="4"></rect>
			<path d="M8.25 3.25V20.75"></path>
			<path class="ph-sidebar-toggle-chevron" d="M16 8.75L12.75 12L16 15.25"></path>
		</svg>
	</button>
</div>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/components/cms/sidebar-branding.blade.php ENDPATH**/ ?>