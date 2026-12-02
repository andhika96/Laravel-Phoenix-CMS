<section class="ph-content rounded p-3 p-sm-4" aria-labelledby="account-password-title">
	<div class="mb-4">
		<h5 class="mb-1" id="account-password-title">{{ t('Change your password') }}</h5>
		<p class="text-body-secondary mb-0">{{ t('Use at least six characters for your new password.') }}</p>
	</div>

	@if ($settingsTab === 'password' && session('success'))
		<div class="alert alert-success" role="status">{{ session('success') }}</div>
	@endif
	@if ($settingsTab === 'password' && session('error'))
		<div class="alert alert-danger" role="alert">{{ session('error') }}</div>
	@endif

	<form method="post" action="{{ route('cms.core.account.update2') }}">
		@csrf
		<input type="hidden" name="submitType" value="password">

		<div class="row g-3 mb-4">
			<div class="col-12">
				<label for="account-current-password" class="form-label">{{ t('Current password') }}</label>
				<input id="account-current-password" type="password" name="current_password" autocomplete="current-password" required maxlength="255"
					class="form-control font-size-inherit @error('current_password') is-invalid @enderror"
					@error('current_password') aria-invalid="true" aria-describedby="account-current-password-error" @enderror>
				@error('current_password')
					<div class="invalid-feedback" id="account-current-password-error" role="alert">{{ $message }}</div>
				@enderror
			</div>

			<div class="col-12 col-lg-6">
				<label for="account-new-password" class="form-label">{{ t('New password') }}</label>
				<input id="account-new-password" type="password" name="password" autocomplete="new-password" required minlength="6" maxlength="255"
					class="form-control font-size-inherit @error('password') is-invalid @enderror"
					@error('password') aria-invalid="true" aria-describedby="account-new-password-error" @enderror>
				@error('password')
					<div class="invalid-feedback" id="account-new-password-error" role="alert">{{ $message }}</div>
				@enderror
			</div>

			<div class="col-12 col-lg-6">
				<label for="account-confirm-password" class="form-label">{{ t('Confirm new password') }}</label>
				<input id="account-confirm-password" type="password" name="password_confirmation" autocomplete="new-password"
					class="form-control font-size-inherit" required minlength="6" maxlength="255">
			</div>
		</div>

		<div class="account-password-signout mb-4">
			<label class="d-flex align-items-start gap-3 p-3" for="account-logout-all">
				<input class="form-check-input flex-shrink-0" type="checkbox" id="account-logout-all" name="logout_all_devices" value="1"
					aria-describedby="account-logout-all-help" @checked(old('logout_all_devices'))>
				<span>
					<span class="fw-semibold d-block">{{ t('Sign out of all devices after changing your password') }}</span>
					<span class="text-body-secondary small d-block mt-1" id="account-logout-all-help">{{ t('This includes the device you are using now.') }}</span>
				</span>
			</label>
			@error('logout_all_devices')
				<div class="text-danger px-3 pb-3" role="alert">{{ $message }}</div>
			@enderror
		</div>

		<div class="text-end">
			<button class="btn ph-btn-theme font-size-inherit account-device-action" type="submit">{{ t('Save password') }}</button>
		</div>
	</form>
</section>
