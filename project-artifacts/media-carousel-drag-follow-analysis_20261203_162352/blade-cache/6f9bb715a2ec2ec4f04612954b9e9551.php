<?php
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
?>
<?php if($pbEmbeddedHomepage): ?>
	<?php $__env->startPush('css'); ?>
<?php else: ?>
<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title><?php echo e($pageData->page_name ?? 'Page'); ?></title>
<?php endif; ?>

	<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
	<?php $__currentLoopData = $pbElementorFontStylesheets; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $fontStylesheet): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
	<link href="<?php echo e($fontStylesheet); ?>" rel="stylesheet">
	<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
	<link href="<?php echo e(asset('assets/plugins/fontawesome/5.15.3/css/all.min.css')); ?>?v=<?php echo e(@filemtime(public_path('assets/plugins/fontawesome/5.15.3/css/all.min.css'))); ?>" rel="stylesheet">
	
	<link href="<?php echo e(asset('assets/css/pagebuilder/elementor-v24/frontend_elementor_v24.css')); ?>?v=<?php echo e(@filemtime(public_path('assets/css/pagebuilder/elementor-v24/frontend_elementor_v24.css'))); ?>" rel="stylesheet">
	<?php $__currentLoopData = $pbUsedModuleAssets; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $pbUsedModuleType => $pbUsedAssets): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
	<?php if(isset($pbUsedAssets['styles']) && is_file($pbUsedAssets['styles'])): ?>
	<style data-pb-module-style="<?php echo e($pbUsedModuleType); ?>"><?php echo file_get_contents($pbUsedAssets['styles']); ?></style>
	<?php endif; ?>
	<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>

	<?php if(!empty($pageData->custom_css)): ?>
	<style>
		<?php echo $pageData->custom_css; ?>

	</style>
	<?php endif; ?>
<?php if($pbEmbeddedHomepage): ?>
	<?php $__env->stopPush(); ?>
<?php else: ?>
</head>
<body>
<?php endif; ?>

<div class="el-page-wrapper">
	<?php $__currentLoopData = $nodes; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $node): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
		<?php echo $__env->make('pagebuilder_elementor_v24.partials.render_node', ['node' => $node], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
	<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
</div>

<?php if($pbEmbeddedHomepage): ?>
	<?php $__env->startPush('js'); ?>
<?php endif; ?>
<script src="<?php echo e(asset('js/pagebuilder_elementor_v24/frontend-runtime.js')); ?>?v=<?php echo e(@filemtime(public_path('js/pagebuilder_elementor_v24/frontend-runtime.js'))); ?>"></script>
<?php $__currentLoopData = $pbUsedModuleAssets; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $pbUsedModuleType => $pbUsedAssets): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
<?php if(isset($pbUsedAssets['runtime']) && is_file($pbUsedAssets['runtime'])): ?>
<script data-pb-module-runtime="<?php echo e($pbUsedModuleType); ?>"><?php echo file_get_contents($pbUsedAssets['runtime']); ?></script>
<?php endif; ?>
<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
<?php if($pbRenderPublishedCustomJavaScript): ?>
<script data-pb-custom-javascript="published"><?php echo $pbPublishedCustomJavaScript; ?></script>
<?php endif; ?>

<?php if($pbEmbeddedHomepage): ?>
	<?php $__env->stopPush(); ?>
<?php else: ?>
</body>
</html>
<?php endif; ?>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/pagebuilder_elementor_v24/frontend_renderer.blade.php ENDPATH**/ ?>