@extends('auth.auth_layout')

@section('auth-page', 'login')
@section('auth-template', 'device-limit')
@section('title', t('Device limit reached'))

@push('meta')
	<meta name="referrer" content="no-referrer">
	<script>
		try {
			if (localStorage.getItem('theme') === 'dark') document.documentElement.dataset.bsTheme = 'dark';
		} catch {}
	</script>
@endpush

@push('css')
	<link rel="stylesheet" href="{{ asset('assets/css/cms/account-devices.css') }}">
	<link rel="stylesheet" href="{{ asset('assets/css/auth/device-limit.css') }}?v={{ filemtime(public_path('assets/css/auth/device-limit.css')) }}">
@endpush

@section('content')
	@php
		$needed = $quota->needed();
		$activityLocale = current_language() === 'english' ? 'en' : app()->getLocale();
	@endphp
	<main class="device-limit-screen">
		<section class="device-limit-card" aria-labelledby="device-limit-title">
			<header class="d-flex align-items-start gap-3 mb-4">
				<span class="account-device-icon" aria-hidden="true"><i class="fas {{ $needed ? 'fa-shield-alt' : 'fa-check' }}"></i></span>
				<div>
					<h1 class="h4 mb-1" id="device-limit-title">{{ $needed ? t('Device limit reached') : t('A sign-in slot is available') }}</h1>
					<p class="text-body-secondary mb-0">
						{{ t('{1} of {2} active sessions', $quota->devices->count(), $quota->limit) }}.
						{{ $needed ? ($needed === 1 ? t('Choose one session to sign out and continue.') : t('Choose {1} sessions to sign out and continue.', $needed)) : t('You can continue signing in on this device.') }}
					</p>
				</div>
			</header>

			@if ($errors->any())
				<div class="alert alert-danger" role="alert">{{ $errors->first() }}</div>
			@endif

			<form id="login-device-limit-form" method="post" action="{{ route('cms.core.auth.login.devices.confirm') }}"
				data-needed="{{ $needed }}" data-selection-message="{{ t('Selected {1} of {2}', '{selected}', $needed) }}"
				data-review-message="{{ t('Review selection') }}">
				@csrf
				@if ($needed)
					<fieldset class="mb-3">
						<legend class="h6 mb-2">{{ t('Active sessions') }}</legend>
						<div class="account-device-list">
							@foreach ($quota->devices as $device)
								@php
									['icon' => $icon, 'name' => $name, 'client' => $client, 'location' => $loginLocation] = $device->displayDetails();
								@endphp
								<label class="device-limit-row" data-device-channel="{{ $device->channel }}">
									<input class="form-check-input m-0" type="{{ $needed === 1 ? 'radio' : 'checkbox' }}"
										name="device_ids[]" value="{{ $device->getKey() }}">
									<span class="account-device-icon" aria-hidden="true"><i class="fas {{ $icon }}"></i></span>
									<span class="account-device-identity">
										<strong class="d-block" data-device-name>{{ $name }}</strong>
										<span class="small text-body-secondary d-block" data-device-client>
											{{ $client }}@if ($device->platform) <span aria-hidden="true">·</span> {{ $device->platform }}@endif
											@if ($device->channel === 'api' && $device->client_name)
												<span aria-hidden="true">·</span> {{ t('App session') }}
											@endif
										</span>
										<span class="small text-body-secondary d-block">
											<i class="fas fa-map-marker-alt fa-fw" aria-hidden="true"></i>
											{{ $loginLocation !== '' ? t('Approx. {1}', $loginLocation) : t('Location unavailable') }}
										</span>
									</span>
									<span class="device-limit-activity small text-body-secondary">
										@if ($device->last_activity_at)
											<time datetime="{{ $device->last_activity_at->toIso8601String() }}">
												{{ t('Active {1}', $device->last_activity_at->locale($activityLocale)->diffForHumans()) }}
											</time>
										@else
											{{ t('No activity recorded') }}
										@endif
									</span>
								</label>
							@endforeach
						</div>
					</fieldset>
				@endif

				<footer class="d-flex align-items-center justify-content-end gap-2 flex-wrap border-top pt-3">
					<span class="small text-body-secondary me-auto" role="status" data-device-selection-count hidden></span>
					<a class="btn btn-outline-secondary device-limit-secondary" href="{{ route('cms.core.auth.login') }}">{{ t('Cancel') }}</a>
					<button class="btn btn-larapx" type="submit" data-device-review>
						{{ $needed ? t('Sign out and continue') : t('Continue signing in') }}
					</button>
				</footer>
			</form>
		</section>
	</main>

	@if ($needed)
		<div class="modal fade" id="login-device-limit-confirm" tabindex="-1" aria-labelledby="login-device-limit-confirm-title" aria-hidden="true">
			<div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
				<div class="modal-content rounded-4">
					<div class="modal-header">
						<h2 class="modal-title h5" id="login-device-limit-confirm-title">{{ t('Sign out the selected devices?') }}</h2>
					</div>
					<div class="modal-body">
						<p>{{ t('The selected sessions will end before this device signs in.') }}</p>
						<ul class="mb-0" data-device-confirm-selection></ul>
					</div>
					<div class="modal-footer">
						<button class="btn btn-outline-secondary device-limit-secondary" type="button" data-bs-dismiss="modal">{{ t('Back') }}</button>
						<button class="btn btn-danger" type="submit" form="login-device-limit-form" data-device-confirm>
							{{ t('Sign out and continue') }}
						</button>
					</div>
				</div>
			</div>
		</div>
	@endif
@endsection

@push('js')
	<script src="{{ asset('assets/js/account/login-device-limit.js') }}?v={{ filemtime(public_path('assets/js/account/login-device-limit.js')) }}"></script>
@endpush
