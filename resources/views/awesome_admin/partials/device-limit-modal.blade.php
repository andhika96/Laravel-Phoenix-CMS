<Teleport to="body">
	<div class="modal fade" id="modalDeviceLimit" tabindex="-1" aria-labelledby="device-limit-modal-title"
		aria-describedby="device-limit-account" aria-hidden="true"
		data-default-rule="{{ t('Site default') }}" data-custom-rule="{{ t('Custom limit') }}"
		data-error="{{ t('Unable to update the device limit. Please try again.') }}"
		data-saved="{{ t('Device limit saved.') }}">
		<div class="modal-dialog modal-dialog-centered modal-dialog-scrollable ph-modal-dialog" style="--bs-modal-width: 29rem;">
			<form class="modal-content" method="post">
				@csrf
				<div class="modal-header align-items-start">
					<div class="d-flex align-items-center gap-3">
						<span class="rounded-3 bg-body-tertiary p-2" aria-hidden="true"><i class="fas fa-laptop fa-fw"></i></span>
						<div>
							<h2 class="modal-title" id="device-limit-modal-title">{{ t('Device Login Limit') }}</h2>
							<p id="device-limit-account" class="small text-body-secondary mb-0"></p>
						</div>
					</div>
					<button class="btn-close" type="button" data-bs-dismiss="modal" aria-label="{{ t('Close') }}"></button>
				</div>
				<div class="modal-body">
					<p class="small text-body-secondary mb-0" data-device-limit-loading role="status">{{ t('Loading…') }}</p>
					<div class="alert alert-danger" data-device-limit-error role="alert" hidden></div>
					<div data-device-limit-fields hidden>
						<div class="row g-2 rounded-3 bg-body-tertiary p-2 mx-0 mb-3">
							<div class="col-6 mt-0">
								<span class="small text-body-secondary d-block">{{ t('Site default') }}</span>
								<strong data-device-limit-default></strong>
							</div>
							<div class="col-6 mt-0">
								<span class="small text-body-secondary d-block">{{ t('Current account limit') }}</span>
								<strong data-device-limit-effective></strong>
								<span class="small d-block" data-device-limit-rule></span>
							</div>
						</div>
						<fieldset class="mb-3" data-device-limit-mode disabled>
							<legend class="form-label float-none mb-2">{{ t('Limit rule') }}</legend>
							<label class="d-flex align-items-start gap-2 border rounded-3 p-3 mb-2">
								<input type="radio" class="form-check-input flex-shrink-0" name="mode" value="default" checked>
								<span>
									<strong class="d-block">{{ t('Use site default') }}</strong>
									<span class="small text-body-secondary">{{ t('Follows changes to the site default.') }}</span>
								</span>
							</label>
							<label class="d-flex align-items-start gap-2 border rounded-3 p-3">
								<input type="radio" class="form-check-input flex-shrink-0" name="mode" value="custom">
								<span>
									<strong class="d-block">{{ t('Set a custom limit') }}</strong>
									<span class="small text-body-secondary">{{ t('Applies only to this account.') }}</span>
								</span>
							</label>
						</fieldset>
						<div data-device-limit-custom hidden>
							<label class="form-label" for="device-limit-maximum">{{ t('Maximum active sessions') }}</label>
							<div class="input-group">
								<input class="form-control" type="number" id="device-limit-maximum" name="device_login_limit"
									min="1" max="{{ \App\Services\Account\LoginDeviceLimit::MAXIMUM }}" step="1" inputmode="numeric" required disabled>
								<span class="input-group-text">{{ t('sessions') }}</span>
							</div>
						</div>
					</div>
				</div>
				<div class="modal-footer">
					<button class="btn btn-secondary" type="button" data-bs-dismiss="modal">{{ t('Cancel') }}</button>
					<button class="btn ph-btn-theme" type="submit" disabled>{{ t('Save') }}</button>
				</div>
			</form>
		</div>
	</div>
</Teleport>
