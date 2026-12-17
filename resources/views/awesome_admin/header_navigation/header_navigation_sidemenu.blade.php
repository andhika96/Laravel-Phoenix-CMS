<details class="header-setting-group" id="sidemenus">
	<summary class="header-setting-summary">
		<span class="header-setting-summary-title">
			<i class="fad fa-mouse-pointer fa-fw" aria-hidden="true"></i>
			<span>Sidemenus</span>
		</span>
		<i class="fal fa-angle-down header-setting-summary-chevron" aria-hidden="true"></i>
	</summary>
	<div class="header-setting-panel">
		<div>
			<a href="{{ route('cms.admin.awesome_admin.menu.fe.sidemenu') }}" target="_blank" rel="noopener" class="text-decoration-none">
				Manage Sidemenus <i class="far fa-external-link ms-1" aria-hidden="true"></i>
			</a>
			<p class="header-setting-help text-break" id="sideMenuSummary" aria-live="polite"></p>
		</div>
		<div class="header-property-row">
			<label for="sideDevice" class="form-label">Device</label>
			<select id="sideDevice" class="form-select form-select-sm">
				<option value="desktop">Desktop</option>
				<option value="tablet">Tablet</option>
				<option value="mobile">Mobile</option>
			</select>
		</div>
		<div class="header-property-row">
			<label for="sidePosition" class="form-label">Position</label>
			<select id="sidePosition" class="form-select form-select-sm" data-side-field="position"></select>
		</div>
		@foreach ([
			'direction' => ['Layout', ['row' => 'Horizontal', 'column' => 'Stacked']],
			'align' => ['Alignment', ['start' => 'Left', 'center' => 'Center', 'end' => 'Right', 'stretch' => 'Fill width']],
			'content' => ['Content', ['both' => 'Icon and label', 'label' => 'Label only', 'icon' => 'Icon only']]
		] as $key => [$label, $options])
			<div class="header-property-row">
				<label for="side-{{ $key }}" class="form-label">{{ $label }}</label>
				<select id="side-{{ $key }}" class="form-select form-select-sm" data-side-field="{{ $key }}">
					@foreach ($options as $value => $text)
						<option value="{{ $value }}">{{ $text }}</option>
					@endforeach
				</select>
			</div>
		@endforeach
		@foreach ([
			'menu_spacing' => ['sideMenuSpacing', 'Below menu', 'menu spacing'],
			'button_spacing' => ['sideButtonSpacing', 'Above buttons', 'sidemenu spacing'],
			'gap' => ['sideGap', 'Button gap', 'button gap']
		] as $key => [$id, $label, $description])
			<div class="header-property-row" @if ($key !== 'gap') hidden @endif>
				<label class="form-label" for="{{ $id }}">{{ $label }} (px)</label>
				<div class="number-stepper">
					<button type="button" class="stepper-btn" data-stepper-target="{{ $id }}" data-stepper-delta="-1" aria-label="Decrease {{ $description }}"><i class="fas fa-minus"></i></button>
					<input id="{{ $id }}" type="number" min="0" max="{{ $key === 'gap' ? 32 : 240 }}" step="1" data-side-field="{{ $key }}"
						@if ($key !== 'gap') placeholder="Auto" aria-describedby="sideMenuHelp" @endif
						class="form-control form-control-sm" inputmode="numeric">
					<button type="button" class="stepper-btn" data-stepper-target="{{ $id }}" data-stepper-delta="1" aria-label="Increase {{ $description }}"><i class="fas fa-plus"></i></button>
				</div>
			</div>
		@endforeach
		<p class="header-setting-help" id="sideMenuHelp"></p>
	</div>
</details>
