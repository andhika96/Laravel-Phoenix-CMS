<?php
	$authPage = trim($__env->yieldContent('auth-page', 'login'));
	$authStyles = ['login' => 'login', 'signup' => 'signup', 'forgotPassword' => 'forgot-password', 'resetPassword' => 'reset-password'];
	$authPage = array_key_exists($authPage, $authStyles) ? $authPage : 'login';
	$authSettings = custom_page_theme_setting($authPage);
	$authPalette = \App\Support\AuthAppearance::palette($authSettings['page_primary_color'] ?? null);
	$siteTypography = app(\App\Support\SiteTypography::class)->resolve(site_config());
?>

<!doctype html>
	<html lang="en" style="--ph-font-family: '<?php echo e($siteTypography['fontFamilyName']); ?>', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; --ph-font-size: <?php echo e($siteTypography['fontSize']); ?>;">
		<head>
			<meta charset="utf-8">
			<meta name="viewport" content="width=device-width, initial-scale=1">
			
			<?php echo $__env->yieldPushContent('meta'); ?>
			
			<?php echo $__env->yieldContent('csrf'); ?>

			<meta name="csrf-token" content="<?php echo e(csrf_token()); ?>">

			<!-- Bootstrap CSS -->
			<link href="<?php echo e(url('assets/plugins/bootstrap/5.3.6_custom/bootstrap.min.css')); ?>" rel="stylesheet">

			<!-- Fontawesome -->
			<link href="<?php echo e(url('assets/plugins/fontawesome/5.15.3/css/all.min.css')); ?>" rel="stylesheet">

			<!-- Nunito Lato CSS -->
			<!-- <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,300;0,400;0,600;0,700;1,400&display=swap"> -->

			<!-- Custom CSS -->
			<link href="<?php echo e(asset('storage/fonts/'.$siteTypography['fontFamilyCode'].'/fonts.css?v=').time()); ?>" rel="stylesheet">

			<link href="<?php echo e(asset('assets/css/auth/auth-base.css?v=').filemtime(public_path('assets/css/auth/auth-base.css'))); ?>" rel="stylesheet">
			<link href="<?php echo e(asset('assets/css/auth/'.$authStyles[$authPage].'.css?v=').filemtime(public_path('assets/css/auth/'.$authStyles[$authPage].'.css'))); ?>" rel="stylesheet">

			<?php echo $__env->yieldPushContent('css'); ?>

			<style>
				body.ph-auth-page
				{
					--page-header-background: <?php echo e($authSettings['page_color_nuances'] ?? '#1FA6759F'); ?>;
					--auth-primary: <?php echo e($authPalette['primary']); ?>;
					--auth-primary-hover: <?php echo e($authPalette['hover']); ?>;
					--auth-primary-active: <?php echo e($authPalette['active']); ?>;
					--auth-primary-disabled: <?php echo e($authPalette['disabled']); ?>;
					--auth-primary-text: <?php echo e($authPalette['text']); ?>;
					--auth-primary-hover-text: <?php echo e($authPalette['hover_text']); ?>;
					--auth-primary-active-text: <?php echo e($authPalette['active_text']); ?>;
					--auth-primary-rgb: <?php echo e($authPalette['rgb']); ?>;
				}
			</style>

			<?php if(($authPage === 'signup' ? site_config()->enable_recaptcha_signup == 0 : site_config()->enable_recaptcha_signin == 0) &&
				 site_config()->recaptcha_site_key !== null &&
				 site_config()->recaptcha_secret_key !== null): ?>

					<?php echo RecaptchaV3::initJs(); ?>


			<?php endif; ?>

			<title><?php echo e(site_config()->site_name); ?> | <?php echo $__env->yieldContent('title'); ?></title>
		</head>
		
		<body class="ph-auth-page" data-auth-page="<?php echo e($authPage); ?>" data-auth-layout="<?php echo $__env->yieldContent('auth-template'); ?>" data-auth-has-image="<?php echo e(empty($authSettings['page_background_image']) ? 'false' : 'true'); ?>">
			<?php echo $__env->yieldContent('content'); ?>
			
			<script src="<?php echo e(url('assets/plugins/bootstrap/5.3.6/js/bootstrap.bundle.min.js')); ?>"></script>
			<script src="<?php echo e(url('assets/plugins/fontawesome/5.15.3/js/all.min.js')); ?>"></script>

			<script src="<?php echo e(url('assets/plugins/axios/v1/1.7.7.js')); ?>"></script>
			<script src="<?php echo e(url('assets/plugins/lodash/lodash.4.17.21.min.js')); ?>"></script>

			<script src="<?php echo e(url('assets/plugins/vue/core/v3/vue.3.5.17.global.prod.min.js')); ?>"></script>		
			<script src="<?php echo e(url('assets/plugins/vue/plugins/vue-debounce/js/vue-debounce.5.0.0.min.js')); ?>"></script>	

			<script type="text/javascript">
				const { createApp, ref, reactive, defineModel } = Vue;
				const reCaptchaSiteKey = '<?php echo e((site_config()->recaptcha_site_key !== null) ? site_config()->recaptcha_site_key : env('RECAPTCHAV3_SITEKEY', '')); ?>';
			</script>

			<?php echo $__env->yieldPushContent('js'); ?>

			<script src="<?php echo e(url('assets/js/vue3/auth/vueV3-auth-2026.js?v=').time()); ?>"></script>
	</body>
</html>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/auth/auth_layout.blade.php ENDPATH**/ ?>