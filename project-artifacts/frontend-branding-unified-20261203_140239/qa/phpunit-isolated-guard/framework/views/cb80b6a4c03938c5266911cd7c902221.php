<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8">
		<meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1">
		
		<?php echo $__env->yieldPushContent('meta'); ?>

		<?php echo $__env->yieldContent('csrf'); ?>

		<meta name="csrf-token" content="<?php echo e(csrf_token()); ?>">

		<link href="<?php echo e(url('assets/plugins/bootstrap/5.3.6_custom/bootstrap.min.css')); ?>" rel="stylesheet">

		<!-- Custom CSS -->
		<link href="<?php echo e(asset('storage/fonts/nunito/fonts.css?v=').time()); ?>" rel="stylesheet">	

		<link href="<?php echo e(asset('assets/css/shared/extending-css-bootstrap-5.css?v=').time()); ?>" rel="stylesheet">
		<link href="<?php echo e(asset('assets/css/themes/calm_green/phoenix-cms-calm-green.css?v=').time()); ?>" rel="stylesheet">
		<link href="<?php echo e(asset('assets/css/shared/phoenix-cms.css?v=').time()); ?>" rel="stylesheet">
		<link href="<?php echo e(asset('assets/css/frontend/frontend-menu-dropdown.css?v=').time()); ?>" rel="stylesheet">

		<?php echo $__env->yieldPushContent('css'); ?>

		<title><?php echo e(site_config()->site_name); ?> | <?php echo $__env->yieldContent('title'); ?></title>

		<style>
			.ph-header ul.ph-first-list-menu li a,
			.ph-header ul.ph-second-list-menu li a 
			{
				margin: 0px 2.5px 0px 2.5px;
			}

			.ph-header ul.ph-first-list-menu li a.btn,
			.ph-header ul.ph-second-list-menu li a.btn
			{
				padding-left: 1rem;
				padding-right: 1rem;
			}
		</style>
	</head>

	<body>
		<?php echo $__env->make('themes.partials.frontend_menu_dropdown', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>

		<?php echo $__env->yieldContent('content'); ?>
		
		<script src="<?php echo e(url('assets/plugins/bootstrap/5.3.6/js/bootstrap.bundle.min.js')); ?>"></script>
		<script src="<?php echo e(url('assets/plugins/fontawesome/5.15.3/js/all.min.js')); ?>"></script>

		<script src="<?php echo e(url('assets/plugins/axios/v1/1.7.7.js')); ?>"></script>
		<script src="<?php echo e(url('assets/plugins/lodash/lodash.4.17.21.min.js')); ?>"></script>
		<script src="<?php echo e(url('assets/plugins/sortable/sortable.1.10.2.min.js')); ?>"></script>

		<script src="<?php echo e(url('assets/plugins/vue/core/v3/vue.3.5.17.global.prod.min.js')); ?>"></script>			
		<script src="<?php echo e(url('assets/plugins/vue/plugins/vuejs-paginate-next/js/vuejs-paginate-next.1.0.2.umd.js')); ?>"></script>
		<script src="<?php echo e(url('assets/plugins/vue/plugins/vue-debounce/js/vue-debounce.5.0.0.min.js')); ?>"></script>
		<script src="<?php echo e(url('assets/plugins/vue/plugins/vue-draggable/js/vuedraggable.4.0.1.umd.min.js')); ?>"></script>
		<script src="<?php echo e(url('assets/plugins/vue/plugins/vue-select/js/vue-select.4.0.0.beta6.umd.js')); ?>"></script>

		<script type="text/javascript">
			const { createApp, ref, reactive, defineModel } = Vue;
		</script>

		<?php echo $__env->yieldPushContent('js'); ?>
	</body>
</html>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/themes/arunika_prism/frontend/frontend_layout.blade.php ENDPATH**/ ?>