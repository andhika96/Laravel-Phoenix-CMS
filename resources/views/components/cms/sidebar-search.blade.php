@once
	<link rel="stylesheet" href="{{ asset('assets/css/cms/sidebar-search.css') }}?v={{ filemtime(public_path('assets/css/cms/sidebar-search.css')) }}">
	<script src="{{ asset('assets/js/themes/sidebar-search.js') }}?v={{ filemtime(public_path('assets/js/themes/sidebar-search.js')) }}" defer></script>
@endonce

<div class="ph-sidebar-search" data-sidebar-search="{{ $menuId }}"
	data-empty="{{ t('Menu tidak ditemukan') }}" data-count="{{ t('%count% menu ditemukan') }}" hidden>
	<div class="ph-sidebar-search-field" role="search" aria-label="{{ t('Pencarian menu CMS') }}">
		<i class="fal fa-search fa-fw" aria-hidden="true"></i>
		<input type="search" class="ph-sidebar-search-input" aria-label="{{ t('Cari menu') }}"
			aria-controls="{{ $menuId }}" placeholder="{{ t('Cari menu') }}…" autocomplete="off">
		<button type="button" class="ph-sidebar-search-button" data-sidebar-search-clear
			aria-label="{{ t('Hapus pencarian menu') }}" hidden>
			<i class="fal fa-times fa-fw" aria-hidden="true"></i>
		</button>
	</div>
	<button type="button" class="ph-sidebar-search-button ph-sidebar-search-expand"
		data-sidebar-search-expand aria-label="{{ t('Cari menu') }}" title="{{ t('Cari menu') }}"
		aria-controls="{{ $menuId }}" hidden>
		<i class="fal fa-search fa-fw" aria-hidden="true"></i>
	</button>
	<p class="ph-sidebar-search-status" role="status"></p>
</div>
