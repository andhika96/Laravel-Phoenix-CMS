@php
	$branding = \App\Support\SiteBranding::resolve($siteConfig);
	$mode = $branding['mode'];
	$artwork = $branding['assets'][$mode === 'logo' ? 'logo' : 'icon'];
	$source = match ($mode) {
		'logo', 'icon' => $artwork['src'] ?? $branding['defaultSrc'],
		'name' => null,
		default => $artwork['src'],
	};
@endphp
<div @class(['ph-sidebar-logo-container', 'has-logo' => $source !== null])
	data-site-branding="{{ $mode }}" data-site-branding-layout="{{ $branding['iconLayout'] }}"
	aria-label="{{ $branding['siteName'] }}"
	style="--ph-site-logo-width: {{ $artwork['cssWidth'] }}; --ph-site-branding-gap: {{ $branding['gap'] }}px">
	<div class="ph-app-logo-icon">
		<img @if($source !== null) src="{{ $source }}" @endif alt="{{ $branding['siteName'] }}">
	</div>
	<span class="ph-app-logo-initial" aria-hidden="true">{{ mb_strtoupper(mb_substr($branding['siteName'], 0, 1)) }}</span>
	<span class="ph-app-logo-text">{{ $branding['siteName'] }}</span>
	<button class="ph-mobile-sidebar-close" type="button" onclick="toggleSidebar()" aria-label="{{ t('Close navigation') }}">
		<svg class="ph-sidebar-toggle-icon" viewBox="0 0 24 24" aria-hidden="true">
			<rect x="2.75" y="2.75" width="18.5" height="18.5" rx="4"></rect>
			<path d="M8.25 3.25V20.75"></path>
			<path class="ph-sidebar-toggle-chevron" d="M16 8.75L12.75 12L16 15.25"></path>
		</svg>
	</button>
</div>
