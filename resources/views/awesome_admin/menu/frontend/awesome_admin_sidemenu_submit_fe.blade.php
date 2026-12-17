<span v-if="submitting === '{{ $action }}'" class="btn btn-secondary btn-submit-loading font-size-inherit" role="status">
	{{ t('Submitting') }}
	<span class="spinner-border spinner-border-sm text-light ml-1" aria-hidden="true"></span>
</span>
<button v-else type="submit" class="btn ph-btn-theme btn-submit-data font-size-inherit{{ $action === 'save' ? ' btn-submit-update-data-list' : '' }}"
	:disabled="loading{{ $action === 'save' ? ' || !dirty' : '' }}">{{ t($label) }}</button>
