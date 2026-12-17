@if ($sideItems)
	<div class="ph-fe-sidemenus" role="group" aria-label="{{ t('Header buttons') }}"
		data-desktop="{{ $sideProfiles['desktop']['position'] }}"
		data-tablet="{{ $sideProfiles['tablet']['position'] }}"
		data-mobile="{{ $sideProfiles['mobile']['position'] }}"
		@foreach (['tablet', 'mobile'] as $device)
			@isset($sideProfiles[$device]['menu_spacing']) data-{{ $device }}-menu-spacing="{{ $sideProfiles[$device]['menu_spacing'] }}" @endisset
			@isset($sideProfiles[$device]['button_spacing']) data-{{ $device }}-button-spacing="{{ $sideProfiles[$device]['button_spacing'] }}" @endisset
		@endforeach
	>
		@foreach ($sideItems as $button)
			<a href="{{ $button['sidemenu_url'] }}" data-side-id="{{ $button['id'] ?? '' }}" class="ph-fe-side-button ph-fe-side-{{ $button['style'] }}"
				aria-label="{{ $button['sidemenu_name'] }}" title="{{ $button['sidemenu_description'] ?? $button['sidemenu_name'] }}"
				@if ($button['new_tab']) target="_blank" rel="noopener noreferrer" @endif>
				@if ($button['icon_url'] || $button['icon_html'])
					<span class="ph-fe-side-icon" aria-hidden="true">
						@if ($button['icon_url'])
							<img src="{{ $button['icon_url'] }}" width="18" height="18" alt="">
						@else
							{!! $button['icon_html'] !!}
						@endif
					</span>
				@endif
				<span class="ph-fe-side-label">{{ $button['sidemenu_name'] }}</span>
			</a>
		@endforeach
	</div>
@endif
