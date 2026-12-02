@php
	$noticeIsFlash = isset($noticeMessage);
	$noticeToBody = !$noticeIsFlash && ($noticeTeleport ?? true);
	$noticeStyle = ($noticeTone ?? 'success') === 'danger' ? 'ph-callout-danger' : 'ph-callout-success';
@endphp
@if ($noticeToBody)
	<teleport to="body">
@endif
	<div class="ph-notice" @unless ($noticeIsFlash) v-cloak @endunless>
		<div aria-live="polite" aria-atomic="true" class="position-relative">
			<div class="toast-container position-fixed top-0 end-0 p-3">
				<div @if ($noticeIsFlash)
					class="toast ph-notice-toast ph-callout-no-border {{ $noticeStyle }} show" data-ph-flash-notice
					@else
					ref="noticeToast" :class="'toast ph-notice-toast ph-callout-no-border '+responseStatusToast"
					@endif
					role="alert" aria-live="assertive" aria-atomic="true" data-bs-delay="3000">
					<div @if ($noticeIsFlash) class="toast-header {{ $noticeStyle }} pe-3 pt-3 pb-1 border-0"
						@else :class="'toast-header '+responseStatusToast+' pe-3 pt-3 pb-1 border-0'" @endif>
						<strong class="toast-header-title toast-header-icon me-auto">{{ t('Notice') }}</strong>
						<small>{{ t('just now') }}</small>
						<button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="{{ t('Close') }}" style="margin-right: calc(-.1 * var(--bs-toast-padding-x));"></button>
					</div>
					<div class="toast-body p-3 text-start">
						@if ($noticeIsFlash)
							{{ $noticeMessage }}
						@else
							<div v-if="isArrayMessageAfterSubmit == 1">
								<ul class="ps-3 m-0"><li v-for="(item, index) in responseMessageAfterSubmit" :key="index">@{{ Array.isArray(item) ? item.join(' ') : item }}</li></ul>
							</div>
							<div v-else>@{{ responseMessageAfterSubmit }}</div>
						@endif
					</div>
				</div>
			</div>
		</div>
	</div>
@if ($noticeToBody)
	</teleport>
@endif
@if ($noticeIsFlash)
	@pushonce('js')
		<script>
			document.querySelectorAll('[data-ph-flash-notice]').forEach(notice => window.bootstrap?.Toast.getOrCreateInstance(notice).show());
		</script>
	@endpushonce
@endif
