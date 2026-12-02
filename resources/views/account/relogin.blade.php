@php
	$theme = explode('.', custom_theme('cms'), 2)[0];
	$colorMode = in_array($theme, ['arunika_aurora', 'arunika_equinox', 'arunika_lucent', 'arunika_prism'], true);
	$themeStyles = match ($theme) {
		'arunika_aurora', 'arunika_equinox', 'arunika_lucent', 'arunika_prism' => "assets/css/themes/{$theme}/{$theme}.css",
		'calm_green' => 'assets/css/themes/calm_green/phoenix-cms-calm-green.css',
		default => 'assets/css/themes/default/phoenix-cms-default.css',
	};
	$typography = app(\App\Support\SiteTypography::class)->resolve(site_config());
	$title = match ($reason) {
		'password' => t('Password changed successfully'),
		'all' => t('Signed out of all devices'),
		default => t('Signed out of this device'),
	};
	$description = match ($reason) {
		'password' => t('You have been signed out of all devices. Sign in again with your new password.'),
		'all' => t('All your sessions have ended. Sign in again to continue.'),
		default => t('This session has ended. Sign in again to continue.'),
	};
@endphp
<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-bs-theme="light"
	style="--ph-font-family: '{{ $typography['fontFamilyName'] }}', system-ui, sans-serif; --ph-font-size: {{ $typography['fontSize'] }};">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>{{ $title }} · {{ site_config()->site_name }}</title>
	@if ($colorMode)
		<script>
			try {
				const root = document.documentElement;
				root.dataset.bsTheme = localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
				const color = localStorage.getItem('theme-color');
				if (/^#[\da-f]{6}$/i.test(color ?? '')) {
					const coolGray = color.toUpperCase() === '#C7CCD8';
					root.style.setProperty('--ph-theme-primary', coolGray ? '#667085' : color);
					root.style.setProperty('--ph-theme-surface-tint', color);
					if (coolGray) root.dataset.phThemeColor = 'cool-gray';
				}
			} catch {}
		</script>
	@endif
	<link rel="stylesheet" href="{{ asset('assets/plugins/bootstrap/5.3.6_custom/bootstrap.min.css') }}">
	<link rel="stylesheet" href="{{ asset('assets/plugins/fontawesome/5.15.3/css/all.min.css') }}">
	<link rel="stylesheet" href="{{ asset('storage/fonts/'.$typography['fontFamilyCode'].'/fonts.css') }}">
	<link rel="stylesheet" href="{{ asset('assets/css/shared/phoenix-cms.css') }}">
	<link rel="stylesheet" href="{{ asset($themeStyles) }}">
	<link rel="stylesheet" href="{{ asset('assets/css/cms/cms-bootstrap-theme.css') }}">
	<link rel="stylesheet" href="{{ asset('assets/css/cms/account-devices.css') }}?v={{ filemtime(public_path('assets/css/cms/account-devices.css')) }}">
</head>
<body class="account-relogin-body">
	<main class="account-relogin-screen">
		<section class="account-relogin-card text-center" id="account-relogin-fallback">
			<span class="account-device-icon account-relogin-icon mb-3" aria-hidden="true"><i class="fas fa-lock"></i></span>
			<h1 class="h4 mb-2">{{ $title }}</h1>
			<p class="text-body-secondary mb-4">{{ $description }}</p>
			<a class="btn btn-primary account-device-action w-100" href="{{ route('cms.core.auth.login') }}">{{ t('Sign in again') }}</a>
		</section>
		<div class="account-relogin-pending text-center" id="account-relogin-pending" role="status" aria-live="polite" hidden>
			<span class="account-device-icon account-relogin-icon mb-3" aria-hidden="true"><i class="fas fa-check"></i></span>
			<p class="fw-semibold mb-1">{{ $title }}</p>
			<p class="small text-body-secondary mb-0">{{ t('Getting the sign-in prompt ready…') }}</p>
		</div>
	</main>

	<div class="modal fade account-device-dialog account-relogin-dialog" id="account-relogin-dialog" tabindex="-1"
		data-relogin-delay="{{ $reason === 'password' ? 3000 : 0 }}" aria-labelledby="account-relogin-title" aria-describedby="account-relogin-description">
		<div class="modal-dialog modal-dialog-centered ph-modal-dialog">
			<div class="modal-content account-relogin-card text-center">
				<span class="account-device-icon account-relogin-icon mb-3 mx-auto" aria-hidden="true">
					<i class="fas fa-lock"></i><span class="account-relogin-check"><i class="fas fa-check"></i></span>
				</span>
				<h2 class="h4 mb-2" id="account-relogin-title">{{ $title }}</h2>
				<p class="text-body-secondary mb-4" id="account-relogin-description">{{ $description }}</p>
				<a class="btn btn-primary account-device-action w-100" href="{{ route('cms.core.auth.login') }}" data-sign-in-again>{{ t('Sign in again') }}</a>
			</div>
		</div>
	</div>
	<script src="{{ asset('assets/plugins/bootstrap/5.3.6/js/bootstrap.bundle.min.js') }}"></script>
	<script src="{{ asset('assets/js/account/device-sessions.js') }}?v={{ filemtime(public_path('assets/js/account/device-sessions.js')) }}"></script>
</body>
</html>
