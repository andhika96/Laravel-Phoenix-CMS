@php
	$pbEmbeddedHomepage = ($embeddedHomepage ?? false) && request()->routeIs('cms.core.homepage');
	$pbElementorFontStylesheets = [];
	$pbElementorFontDirectories = \Illuminate\Support\Facades\Storage::exists('public/fonts')
		? \Illuminate\Support\Facades\Storage::directories('public/fonts')
		: [];
	foreach ($pbElementorFontDirectories as $fontDirectory) {
		$fontCode = basename(str_replace('\\', '/', $fontDirectory));
		$fontCssPath = 'public/fonts/' . $fontCode . '/fonts.css';
		if (!preg_match('/^[A-Za-z0-9_-]+$/', $fontCode) || !\Illuminate\Support\Facades\Storage::exists($fontCssPath)) continue;
		$pbElementorFontStylesheets[] = asset('storage/fonts/' . $fontCode . '/fonts.css');
	}
	$pbElementorFontStylesheets = array_values(array_unique($pbElementorFontStylesheets));
	$pbModuleCatalog = app(\App\Support\PageBuilderElementorV24\ModuleCatalog::class);
	$pbUsedModuleTypes = app(\App\Support\PageBuilderElementorV24\ModuleUsageCollector::class)->types(is_array($nodes ?? null) ? $nodes : []);
	$pbUsedModuleAssets = [];
	foreach ($pbUsedModuleTypes as $pbUsedModuleType) {
		$pbUsedModule = $pbModuleCatalog->find($pbUsedModuleType);
		if (!is_array($pbUsedModule)) continue;
		$pbUsedModuleAssets[$pbUsedModuleType] = $pbUsedModule['assets'];
	}
	$pbCustomJavaScriptPolicy = app(\App\Support\PageBuilderElementorV24\CustomJavaScriptPolicy::class);
	$pbCustomJavaScript = $pbCustomJavaScriptPolicy->normalize(
		data_get($pageData ?? null, 'custom_js', ''),
		data_get($pageData ?? null, 'custom_js_mode', 'disabled'),
	);
	$pbRenderPublishedCustomJavaScript = (request()->routeIs('cms.public.pagebuilder_elementor_v23.show') || $pbEmbeddedHomepage)
		&& data_get($pageData ?? null, 'status') === 'publish'
		&& $pbCustomJavaScript['mode'] === 'published'
		&& $pbCustomJavaScript['blocked'] === []
		&& $pbCustomJavaScript['code'] !== '';
	$pbPublishedCustomJavaScript = preg_replace('/<\/script/i', '<\\/script', $pbCustomJavaScript['code']) ?? '';
@endphp
@if($pbEmbeddedHomepage)
	@push('css')
@else
<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>{{ $pageData->page_name ?? 'Page' }}</title>
@endif

	<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
	@foreach($pbElementorFontStylesheets as $fontStylesheet)
	<link href="{{ $fontStylesheet }}" rel="stylesheet">
	@endforeach
	<link href="{{ asset('assets/plugins/fontawesome/5.15.3/css/all.min.css') }}?v={{ @filemtime(public_path('assets/plugins/fontawesome/5.15.3/css/all.min.css')) }}" rel="stylesheet">
	{{-- SAMA PERSIS dengan canvas builder — WYSIWYG terjamin --}}
	<link href="{{ asset('assets/css/pagebuilder/elementor-v24/frontend_elementor_v24.css') }}?v={{ @filemtime(public_path('assets/css/pagebuilder/elementor-v24/frontend_elementor_v24.css')) }}" rel="stylesheet">
	@if (in_array('article', $pbUsedModuleTypes, true))
		<link href="{{ asset('assets/css/article/article-frontend-2026.css') }}?v={{ filemtime(public_path('assets/css/article/article-frontend-2026.css')) }}" rel="stylesheet">
	@endif
	@foreach($pbUsedModuleAssets as $pbUsedModuleType => $pbUsedAssets)
	@if(isset($pbUsedAssets['styles']) && is_file($pbUsedAssets['styles']))
	<style data-pb-module-style="{{ $pbUsedModuleType }}">{!! file_get_contents($pbUsedAssets['styles']) !!}</style>
	@endif
	@endforeach

	@if(!empty($pageData->custom_css))
	<style>
		{!! $pageData->custom_css !!}
	</style>
	@endif
@if($pbEmbeddedHomepage)
	@endpush
@else
</head>
<body>
@endif

<div class="el-page-wrapper">
	@foreach($nodes as $node)
		@include('pagebuilder_elementor_v24.partials.render_node', ['node' => $node])
	@endforeach
</div>

@if($pbEmbeddedHomepage)
	@push('js')
@endif
<script src="{{ asset('js/pagebuilder_elementor_v24/frontend-runtime.js') }}?v={{ @filemtime(public_path('js/pagebuilder_elementor_v24/frontend-runtime.js')) }}"></script>
@foreach($pbUsedModuleAssets as $pbUsedModuleType => $pbUsedAssets)
@if(isset($pbUsedAssets['runtime']) && is_file($pbUsedAssets['runtime']))
<script data-pb-module-runtime="{{ $pbUsedModuleType }}">{!! file_get_contents($pbUsedAssets['runtime']) !!}</script>
@endif
@endforeach
@if($pbRenderPublishedCustomJavaScript)
<script data-pb-custom-javascript="published">{!! $pbPublishedCustomJavaScript !!}</script>
@endif

@if($pbEmbeddedHomepage)
	@endpush
@else
</body>
</html>
@endif
