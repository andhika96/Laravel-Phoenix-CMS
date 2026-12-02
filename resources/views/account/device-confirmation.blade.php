<div class="modal fade account-device-dialog" id="account-device-confirm" tabindex="-1"
	aria-labelledby="account-device-confirm-title" aria-describedby="account-device-confirm-description">
	<div class="modal-dialog modal-dialog-centered ph-modal-dialog">
		<div class="modal-content p-3 p-sm-4">
			<form method="post">
				@csrf
				<input type="hidden" name="_method" value="DELETE" disabled>
				<span class="account-device-icon account-device-icon-danger mb-3" aria-hidden="true"><i class="fas fa-sign-out-alt"></i></span>
				<h2 class="h5 mb-2" id="account-device-confirm-title"></h2>
				<p class="text-body-secondary mb-4" id="account-device-confirm-description"></p>
				<div class="d-flex flex-wrap gap-2 justify-content-end">
					<button class="btn btn-outline-secondary account-device-action" type="button" data-bs-dismiss="modal">{{ t('Cancel') }}</button>
					<button class="btn btn-danger account-device-action" type="submit" disabled>{{ t('Sign out') }}</button>
				</div>
			</form>
		</div>
	</div>
</div>
