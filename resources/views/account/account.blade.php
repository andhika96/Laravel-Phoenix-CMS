@extends('themes.'.custom_theme('cms'))

@section('title')
	{{ t('Account Settings') }}
@endsection

@pushonce('css')
	<link rel="stylesheet" href="{{ asset('assets/css/cms/account-devices.css') }}?v={{ filemtime(public_path('assets/css/cms/account-devices.css')) }}">
		<link rel="stylesheet" href="{{ asset('assets/css/cms/account-two-factor.css') }}?v={{ filemtime(public_path('assets/css/cms/account-two-factor.css')) }}">
@endpushonce

@section('content')
	<div data-account-settings>
		<div class="mb-4">
			<h4 class="mb-3"><i class="fad fa-cogs fa-fw me-1"></i> {{ t('Account Settings') }}</h4>
		</div>

		<div class="row g-3">
			<div class="col-md-4">
				<nav class="ph-content rounded account-settings-nav" data-account-tabs aria-label="{{ t('Account Settings') }}">
					<div class="list-group list-group-flush">
						<a href="{{ route('cms.core.account') }}" data-account-tab="general" aria-controls="ph-app-account"
							@if($settingsTab === 'general') aria-current="page" @endif class="list-group-item list-group-item-action text-decoration-none rounded-top">
							<i class="fas fa-cog fa-fw" aria-hidden="true"></i> {{ t('General') }}
						</a>
						
						<a href="{{ route('cms.core.account', ['tab' => 'password']) }}" data-account-tab="password" aria-controls="account-password-panel"
							@if($settingsTab === 'password') aria-current="page" @endif class="list-group-item list-group-item-action text-decoration-none">
							<i class="fas fa-lock-alt fa-fw" aria-hidden="true"></i> {{ t('Password') }}
						</a>

						<a href="{{ route('cms.core.account.devices') }}" data-account-tab="devices" aria-controls="account-devices-panel"
							@if($settingsTab === 'devices') aria-current="page" @endif class="list-group-item list-group-item-action text-decoration-none">
							<i class="fas fa-laptop fa-fw" aria-hidden="true"></i> {{ t('Signed-in Devices') }}
						</a>
						<a href="{{ route('cms.core.account.two-factor') }}" data-account-tab="two-factor" aria-controls="account-two-factor-panel"
							@if($settingsTab === 'two-factor') aria-current="page" @endif class="list-group-item list-group-item-action text-decoration-none rounded-bottom">
							<i class="fas fa-shield-alt fa-fw" aria-hidden="true"></i> {{ t('Two-Factor Authentication') }}
						</a>
					</div>
				</nav>
			</div>

			<div class="col-md-8">
				<div data-account-panel="general" id="ph-app-account" @if($settingsTab !== 'general') hidden @endif>
				<div class="ph-content rounded p-4" id="edit-user-page">
					<div id="ph-form-submit-data">
						<form action="{{ route('cms.core.account.update2') }}" method="post" ref="formHTML" @submit.prevent="submitData">
							@csrf
							
							<div class="ph-notice" v-cloak>
								<div aria-live="polite" aria-atomic="true" class="position-relative">
									<div class="toast-container position-fixed top-0 end-0 p-3">
										<div :class="'toast ph-notice-toast ph-callout-no-border '+responseStatusToast" role="alert" aria-live="assertive" aria-atomic="true" data-bs-delay="3000">
											<div :class="'toast-header '+responseStatusToast+' pe-3 pt-3 pb-1 border-0'">
												<strong class="toast-header-title toast-header-icon me-auto">Notice</strong>
												<small>just now</small>
												<button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close" style="margin-right: calc(-.1 * var(--bs-toast-padding-x));"></button>
											</div>
										
											<div class="toast-body p-3 text-start">
												<div v-if="isArrayMessageAfterSubmit == 1">
													<ul class="ps-3 m-0">
														<li v-for="(item, index) in responseMessageAfterSubmit">
															@{{ item[0] }}
														</li>
													</ul>
												</div>

												<div v-else>
													@{{ responseMessageAfterSubmit }}
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>

							<div v-if="loading" class="text-center p-5">
								<div class="spinner-border text-primary mb-2" role="status">
									<span class="sr-only"></span>
								</div>

								<div class="h6 m-0">{{ t('Loading') }} ...</div>
							</div>

							<div v-else class="ph-data-load-content" v-cloak>
								<div v-if="editUserTabActive == 'general'">
									<div class="row g-3 mb-4">
										<div class="col-md-6">
											<label class="form-label">{{ t('Email Address') }}</label>
											<input type="text" name="email" class="form-control font-size-inherit" value="{{ $data->email }}" disabled>
										</div>

										<div class="col-md-6">
											<label class="form-label">{{ t('Username') }}</label>
											<input type="text" name="username" class="form-control font-size-inherit" value="{{ $data->username }}" disabled>
										</div>

										<div class="col-md-6">
											<label class="form-label">{{ t('Fullname') }}</label>
											<input type="text" name="fullname" class="form-control font-size-inherit" value="{{ $data->fullname }}">
										</div>

										<div class="col-md-6">
											<label class="form-label">{{ t('Birthdate') }}</label>
											<input type="date" name="birthdate" class="form-control font-size-inherit" value="{{ $data_information?->birthdate }}">
										</div>

										<div class="col-md-6">
											<label class="form-label">{{ t('Gender') }}</label>
											<select name="gender" class="form-select font-size-inherit">
												<option value="">{{ t('Select Gender') }}</option>
												<option value="1" @selected($data_information?->gender == 1)>{{ t('Male') }}</option>
												<option value="2" @selected($data_information?->gender == 2)>{{ t('Female') }}</option>
											</select>
										</div>

										<div class="col-md-6">
											<label class="form-label">{{ t('Phone Number') }}</label>
											<input type="text" name="phone_number" class="form-control font-size-inherit" value="{{ $data_information?->phone_number }}">
										</div>
									</div>

									<input type="hidden" name="submitType" value="general">
								</div>

							</div>

							<div class="form-group text-end">
								<input type="submit" class="btn ph-btn-theme btn-submit-data font-size-inherit" value="{{ t('Save') }}">
							</div>
						</form>
					</div>
				</div>
				</div>

				<div data-account-panel="password" id="account-password-panel" @if($settingsTab !== 'password') hidden @endif>
					@include('account.password')
				</div>

				<div data-account-panel="devices" id="account-devices-panel" @if($settingsTab !== 'devices') hidden @endif>
					<div class="ph-content rounded p-3 mb-3" data-account-devices-status hidden role="status"
						data-loading="{{ t('Loading signed-in devices…') }}" data-error="{{ t('Could not load signed-in devices.') }}">
						<span></span>
						<button class="btn btn-outline-secondary btn-sm ms-2" type="button" data-account-devices-retry hidden>{{ t('Retry') }}</button>
					</div>
					<div data-account-devices-content>
						@if ($settingsTab === 'devices')
							@include('account.devices')
						@endif
					</div>
				</div>
					<div data-account-panel="two-factor" id="account-two-factor-panel" @if($settingsTab !== 'two-factor') hidden @endif>
						<p class="alert alert-warning" role="status" data-two-factor-load-status hidden
							data-loading="{{ t('Loading two-factor authentication…') }}"
							data-error="{{ t('Could not load two-factor authentication. Try again.') }}"></p>
						<template data-two-factor-request-error>
							@include('components.notice-toast', [
								'noticeMessage' => t('Could not submit your request. Try again.'),
								'noticeTone' => 'danger',
							])
						</template>
						<div data-two-factor-panel>
							@if ($settingsTab === 'two-factor')
								@include('account.two-factor')
							@endif
						</div>
					</div>
			</div>
		</div>
	</div>
	@include('account.device-confirmation')
@endsection

@pushonce('js')
	<script src="{{ url('assets/js/vue3/account/vueV3-account-2026.js?v=').time() }}"></script>
	<script src="{{ asset('assets/js/account/device-sessions.js') }}?v={{ filemtime(public_path('assets/js/account/device-sessions.js')) }}"></script>
	<script src="{{ asset('assets/js/account/settings-tabs.js') }}?v={{ filemtime(public_path('assets/js/account/settings-tabs.js')) }}"></script>
	<script src="{{ asset('assets/js/account/two-factor.js') }}?v={{ filemtime(public_path('assets/js/account/two-factor.js')) }}"></script>
@endpushonce
