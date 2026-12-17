@php
	$pbElementorCustomFonts = [];
	$pbElementorFontDirectories = \Illuminate\Support\Facades\Storage::exists('public/fonts')
		? \Illuminate\Support\Facades\Storage::directories('public/fonts')
		: [];
	foreach ($pbElementorFontDirectories as $fontDirectory) {
		$fontCode = basename(str_replace('\\', '/', $fontDirectory));
		$fontCssPath = 'public/fonts/' . $fontCode . '/fonts.css';
		if (!preg_match('/^[A-Za-z0-9_-]+$/', $fontCode) || !\Illuminate\Support\Facades\Storage::exists($fontCssPath)) continue;

		$fontCss = \Illuminate\Support\Facades\Storage::get($fontCssPath);
		preg_match("/font-family\\s*:\\s*(['\"])(.*?)\\1\\s*;/i", $fontCss, $fontMatches);
		$fontFamily = trim((string) ($fontMatches[2] ?? \Illuminate\Support\Str::headline($fontCode)));
		if ($fontFamily === '' || !preg_match('/^[A-Za-z0-9 _-]+$/', $fontFamily)) continue;

		$pbElementorCustomFonts[] = [
			'label' => $fontFamily,
			'value' => $fontFamily,
			'group' => 'custom',
			'stylesheet' => asset('storage/fonts/' . $fontCode . '/fonts.css'),
		];
	}
	usort($pbElementorCustomFonts, fn (array $left, array $right): int => strnatcasecmp($left['label'], $right['label']));
	$pbElementorFontFamilies = [['label' => 'Default', 'value' => 'inherit', 'group' => 'default']];
	foreach ($pbElementorCustomFonts as $font) {
		$pbElementorFontFamilies[] = ['label' => $font['label'], 'value' => $font['value'], 'group' => $font['group']];
	}
	foreach (['Arial', 'Tahoma', 'Verdana', 'Georgia', 'Times New Roman', 'Courier New'] as $fontFamily) {
		$pbElementorFontFamilies[] = ['label' => $fontFamily, 'value' => $fontFamily, 'group' => 'system'];
	}
	$pbArticleCatalog = app(\App\Support\Article\ArticleTemplateCatalog::class);
	$pbArticleWidget = [
		'templates' => array_map(fn ($template) => t($template['label']), $pbArticleCatalog->archive()),
		'detailLabel' => t($pbArticleCatalog->detail()['focused-reader']['label']),
		'optionsUrl' => route('cms.core.pagebuilder_elementor_v24.article.options', absolute: false),
		'previewUrl' => route('cms.core.pagebuilder_elementor_v24.article.preview', absolute: false),
		'detailUrl' => route('cms.core.manage_article.templates', ['embed' => 'detail'], absolute: false),
	];
@endphp
<!DOCTYPE html>
<html lang="en" data-bs-theme="light">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<meta name="csrf-token" content="{{ csrf_token() }}">
	<title>Page Builder Elementor Style</title>

	<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
	<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
	<link href="{{ asset('assets/plugins/fontawesome/5.15.3/css/all.min.css') }}?v={{ @filemtime(public_path('assets/plugins/fontawesome/5.15.3/css/all.min.css')) }}" rel="stylesheet">
	<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
	@foreach($pbElementorCustomFonts as $font)
	<link href="{{ $font['stylesheet'] }}" rel="stylesheet">
	@endforeach
	<link href="{{ asset('assets/vendor/pb-picker/picker.min.css') }}?v={{ @filemtime(public_path('assets/vendor/pb-picker/picker.min.css')) }}" rel="stylesheet">
	<link href="{{ asset('assets/css/pagebuilder/elementor-v24/frontend_elementor_v24.css') }}?v={{ @filemtime(public_path('assets/css/pagebuilder/elementor-v24/frontend_elementor_v24.css')) }}" rel="stylesheet">
	<link href="{{ asset('assets/css/pagebuilder/elementor-v24/pagebuilder_elementor_v24.css') }}?v={{ @filemtime(public_path('assets/css/pagebuilder/elementor-v24/pagebuilder_elementor_v24.css')) }}" rel="stylesheet">
	@foreach(($moduleSources ?? []) as $pbElementorModule)
	@if(isset($pbElementorModule['assets']['styles']))
	<style data-pb-module-style="{{ $pbElementorModule['type'] }}">{!! file_get_contents($pbElementorModule['assets']['styles']) !!}</style>
	@endif
	@endforeach
</head>
<body>
	<div id="pbElementorV24App" v-cloak></div>

	<script>
		window.PAGE_BUILDER_ELEMENTOR_V24_CONTEXT = {
			mode: @json($mode),
			editorVersion: '2.4',
			saveUrl: @json($saveUrl),
			formDraftSubmitUrl: @json(route('cms.core.pagebuilder_elementor_v24.form.editor_draft')),
			csrfToken: @json(csrf_token()),
			articleWidget: @json($pbArticleWidget),
			formDatasetEndpoints: @json($formDatasetEndpoints ?? []),
			pageData: @json($pageData),
			imageRenditionUrl: @json(route('cms.core.pagebuilder_elementor_v24.image_rendition')),
			automaticCompiledNativeAnalyzeUrl: @json(route('cms.core.pagebuilder_elementor_v24.compiled_native.automatic_analyze')),
			previewUrl: @json($pageData ? route('cms.core.pagebuilder_elementor_v24.preview', $pageData->uri) : ''),
			dynamicPreviewContext: {
				page_excerpt: @json((string) ($pageData->description ?? $pageData->excerpt ?? '')),
				featured_image: @json((string) ($pageData->featured_image ?? $pageData->cover_image ?? '')),
				page_url: @json($pageData ? route('cms.core.pagebuilder_elementor_v24.preview', $pageData->uri) : ''),
				site_title: @json(config('app.name')),
				site_url: @json(config('app.url')),
				user_display_name: @json((string) (auth()->user()->name ?? '')),
			},
		};
		window.PB_ELEMENTOR_V24_SHAPES = @json(json_decode(file_get_contents(resource_path('data/pagebuilder_elementor_v24_shapes.json')), true));
		window.PB_ELEMENTOR_V24_FONT_FAMILIES = @json($pbElementorFontFamilies);
		window.PB_ELEMENTOR_V24_MODULE_CATALOG = @json($moduleCatalog ?? []);
	</script>

	<script src="https://cdn.jsdelivr.net/npm/vue@3.4.38/dist/vue.global.prod.js"></script>
	<script src="https://cdn.jsdelivr.net/npm/axios@1.7.4/dist/axios.min.js"></script>
	<script src="https://cdn.jsdelivr.net/npm/sortablejs@1.15.2/Sortable.min.js"></script>
	<script src="https://cdn.jsdelivr.net/npm/vuedraggable@4.1.0/dist/vuedraggable.umd.min.js"></script>
	<script src="{{ asset('assets/vendor/pb-picker/picker.min.js') }}?v={{ @filemtime(public_path('assets/vendor/pb-picker/picker.min.js')) }}"></script>
	<script src="{{ asset('assets/plugins/ckfinder/ckfinder.js') }}"></script>
	<script src="{{ asset('assets/plugins/ckeditor5/build/ckeditor.js') }}?v=0.0.1"></script>
	<script src="https://cdn.jsdelivr.net/npm/vue3-sfc-loader@0.8.4/dist/vue3-sfc-loader.js"></script>
	<script src="{{ asset('js/pagebuilder_elementor_v24/frontend-runtime.js') }}?v={{ @filemtime(public_path('js/pagebuilder_elementor_v24/frontend-runtime.js')) }}"></script>
	<script src="{{ asset('js/pagebuilder_elementor_v24/widget-registry.js') }}?v={{ @filemtime(public_path('js/pagebuilder_elementor_v24/widget-registry.js')) }}"></script>
	<script>window.PageBuilderElementorV24Widgets.configure(window.PB_ELEMENTOR_V24_MODULE_CATALOG || {});</script>
	@foreach(($moduleSources ?? []) as $pbElementorModule)
	<script data-pb-module-definition="{{ $pbElementorModule['type'] }}">{!! file_get_contents($pbElementorModule['assets']['definition']) !!}</script>
	@endforeach
	@foreach(($moduleSources ?? []) as $pbElementorModule)
	@if(isset($pbElementorModule['assets']['runtime']))
	<script data-pb-module-runtime="{{ $pbElementorModule['type'] }}">{!! file_get_contents($pbElementorModule['assets']['runtime']) !!}</script>
	@endif
	@endforeach
	<script src="{{ asset('js/pagebuilder_elementor_v24/app.js') }}?v={{ @filemtime(public_path('js/pagebuilder_elementor_v24/app.js')) }}"></script>
</body>
</html>
