<section class="ph-content rounded p-3 p-sm-4 account-devices" aria-labelledby="account-devices-title">
	<header class="account-devices-header mb-3">
		<div>
			<h5 class="mb-1" id="account-devices-title">{{ t('Signed-in Devices') }}</h5>
			<p class="text-body-secondary mb-0">{{ t('See where your account is signed in and end sessions you no longer need.') }}</p>
		</div>
		@if ($devices->isNotEmpty())
			<button class="btn btn-outline-danger account-device-action" type="button" data-bs-toggle="modal"
				data-bs-target="#account-device-confirm" data-device-action="{{ route('cms.core.account.devices.logoutAll') }}"
				data-device-title="{{ t('Sign out of all devices?') }}"
				data-device-description="{{ t('All browser and app sessions will end, including the device you are using now.') }}"
				data-device-button="{{ t('Sign out of all devices') }}">
				<i class="fas fa-sign-out-alt me-1" aria-hidden="true"></i>{{ t('Sign out of all devices') }}
			</button>
		@endif
	</header>

	@if (session('success'))
		<div class="alert alert-success" role="status">{{ session('success') }}</div>
	@endif

	<div class="account-device-list">
		@php
			$activityLocale = current_language() === 'english' ? 'en' : app()->getLocale();
		@endphp
		<div class="account-device-count small fw-semibold">
			{{ $devices->count() === 1 ? t('1 active session') : t('{1} active sessions', $devices->count()) }}
		</div>
		<ul class="list-unstyled mb-0" aria-label="{{ t('Active sessions') }}">
			@forelse ($devices as $device)
				@php
					$current = $device->channel === 'web' && $device->credential_id === $currentCredential;
					[$icon, $type] = match ($device->device_type) {
						'desktop' => ['fa-desktop', 'Computer'],
						'tablet' => ['fa-tablet-alt', 'Tablet'],
						'smartphone', 'feature phone', 'phablet' => ['fa-mobile-alt', 'Phone'],
						'tv' => ['fa-tv', 'TV'],
						'console' => ['fa-gamepad', 'Console'],
						'wearable' => ['fa-clock', 'Wearable'],
						default => ['fa-question-circle', 'Unknown device'],
					};
					$name = $device->device_name ?: t($type);
					$client = $device->client_name ?: t($device->channel === 'api' ? 'App or API client' : 'Unknown browser');
					$loginLocation = implode(', ', array_unique(array_filter([
						$device->login_city, $device->login_region, $device->login_country,
					])));
				@endphp
				<li class="account-device-row" data-device-id="{{ $device->getKey() }}" data-device-channel="{{ $device->channel }}">
					<span class="account-device-icon" aria-hidden="true"><i class="fas {{ $icon }}"></i></span>
					<div class="account-device-identity">
						<div class="d-flex flex-wrap align-items-center gap-2">
							<strong>{{ $name }}</strong>
							@if ($current)
								<span class="account-device-current">{{ t('This device') }}</span>
							@endif
						</div>
						<div class="small text-body-secondary">
							{{ $client }}@if ($device->platform) <span aria-hidden="true">·</span> {{ $device->platform }}@endif
							@if ($device->channel === 'api' && $device->client_name)
								<span aria-hidden="true">·</span> {{ t('App session') }}
							@endif
						</div>
						<div class="d-flex align-items-baseline gap-1 small text-body-secondary mt-1" data-device-location>
							<i class="fas fa-map-marker-alt fa-fw flex-shrink-0" aria-hidden="true"></i>
							<span>{{ $loginLocation !== '' ? t('Approx. {1}', $loginLocation) : t('Location unavailable') }}</span>
						</div>
					</div>

					<div class="account-device-activity small">
						@if ($device->last_activity_at)
							<time datetime="{{ $device->last_activity_at->toIso8601String() }}" title="{{ $device->last_activity_at->toDayDateTimeString() }}">
								{{ t('Active {1}', $device->last_activity_at->locale($activityLocale)->diffForHumans()) }}
							</time>
						@else
							<span>{{ t('No activity recorded') }}</span>
						@endif
						@if ($device->signed_in_at)
							<time class="d-block text-body-secondary" datetime="{{ $device->signed_in_at->toIso8601String() }}">
								{{ t('Signed in {1}', $device->signed_in_at->format('j M Y, H:i')) }}
							</time>
						@endif
					</div>

					<button class="btn btn-outline-secondary account-device-action" type="button" data-bs-toggle="modal"
						data-bs-target="#account-device-confirm" data-device-action="{{ route('cms.core.account.devices.logout', $device->getKey()) }}"
						data-device-delete data-device-title="{{ $current ? t('Sign out of this device?') : t('Sign out of {1}?', $name) }}"
						data-device-description="{{ $current ? t('You will need to sign in again on this device. Your other sessions will stay active.') : t('This session will end. Your other devices will stay signed in.') }}"
						data-device-button="{{ t('Sign out') }}" aria-label="{{ $current ? t('Sign out of this device') : t('Sign out of {1}', $name) }}">
						{{ t('Sign out') }}
					</button>
				</li>
			@empty
				<li class="p-3 text-body-secondary">{{ t('No active sessions to display.') }}</li>
			@endforelse
		</ul>
	</div>
	<p class="small text-body-secondary mb-0 mt-3">
		{{ t('Each entry represents a browser or app session.') }}
		{{ t('Locations are estimated from the connection used at sign-in.') }}
	</p>
</section>
