<?php
	$setting = \App\Models\Awesome_Admin\Page_Theme_Setting::where('uri', $authPage)->first();
	$themeOptions = \App\Support\AuthThemeCatalog::options($authTheme, $authPage, $setting);
	$palette = \App\Support\AuthAppearance::palette($themeOptions['primary_color']);
	$backgroundUrl = \App\Support\AuthThemeCatalog::imageUrl($themeOptions['background_image'] ?? null);
	$panelUrl = $authTheme === 'ocean_split'
		? \App\Support\AuthThemeCatalog::imageUrl($themeOptions['same_image'] ? ($themeOptions['background_image'] ?? null) : ($themeOptions['panel_image'] ?? null))
		: \App\Support\AuthThemeCatalog::imageUrl($themeOptions['illustration_image'] ?? null);
	$logoUrl = \App\Support\AuthThemeCatalog::imageUrl($themeOptions['logo_image']);
	$hasPanel = $authTheme !== 'midnight_story' || $themeOptions['supporting_panel'];
	$panelText = $authTheme === 'midnight_story' ? \App\Support\AuthAppearance::palette($themeOptions['panel_color'])['text'] : ($authTheme === 'verdant_split' ? '#F3F7EA' : ($panelUrl ? ($themeOptions['panel_text_color'] ?? '#343029') : '#25342D'));
?>
<?php if (! $__env->hasRenderedOnce('0ba973e7-31e9-417a-8ee0-e8aada0836fb')): $__env->markAsRenderedOnce('0ba973e7-31e9-417a-8ee0-e8aada0836fb');
$__env->startPush('css'); ?>
	<link rel="stylesheet" href="<?php echo e(asset('assets/css/auth/auth-modern.css?v=').filemtime(public_path('assets/css/auth/auth-modern.css'))); ?>">
<?php $__env->stopPush(); endif; ?>
<main id="ph-app-auth" class="ph-auth-modern-root <?php echo e(!$hasPanel ? 'ph-auth-without-panel' : ''); ?>" data-modern-theme="<?php echo e($authTheme); ?>"
	data-panel-side="<?php echo e($themeOptions['panel_side']); ?>" data-tablet-layout="<?php echo e($themeOptions['tablet_layout']); ?>" data-mobile-visual="<?php echo e($themeOptions['mobile_visual']); ?>"
	data-label-style="<?php echo e($themeOptions['label_style'] ?? 'above'); ?>" data-layout-width="<?php echo e($themeOptions['layout_width'] ?? 'bounded'); ?>" data-card-width="<?php echo e($themeOptions['card_width'] ?? 'normal'); ?>" data-panel-ratio="<?php echo e($themeOptions['panel_ratio'] ?? '50:50'); ?>"
	style="--modern-bg:<?php echo e($themeOptions['page_background']); ?>;--modern-surface:<?php echo e($themeOptions['form_surface']); ?>;--modern-text:<?php echo e($themeOptions['text_color']); ?>;--modern-radius:<?php echo e($themeOptions['control_radius']); ?>px;--modern-logo-size:<?php echo e($themeOptions['logo_size']); ?>px;--modern-illustration-size:<?php echo e($themeOptions['illustration_size'] ?? 100); ?>%;--modern-decoration:<?php echo e($themeOptions['decoration_color'] ?? '#F4D5B8'); ?>;--modern-panel-color:<?php echo e($themeOptions['panel_color'] ?? '#123E2F'); ?>;--modern-panel-text:<?php echo e($panelText); ?>;--modern-mobile-height:<?php echo e($themeOptions['mobile_height'] ?? 180); ?>px;--modern-glow:<?php echo e(($themeOptions['glow'] ?? false) ? ($themeOptions['glow_intensity']/100) : 0); ?>;--modern-overlay:<?php echo e($themeOptions['overlay_color'] ?? '#12323D99'); ?>;--auth-primary:<?php echo e($palette['primary']); ?>;--auth-primary-hover:<?php echo e($palette['hover']); ?>;--auth-primary-active:<?php echo e($palette['active']); ?>;--auth-primary-disabled:<?php echo e($palette['disabled']); ?>;--auth-primary-text:<?php echo e($palette['text']); ?>;--auth-primary-hover-text:<?php echo e($palette['hover_text']); ?>;--auth-primary-active-text:<?php echo e($palette['active_text']); ?>;--auth-primary-rgb:<?php echo e($palette['rgb']); ?>;">
	<?php if($authTheme === 'ocean_split'): ?>
		<div class="ph-auth-ocean-background" data-image-state="<?php echo e($backgroundUrl ? 'ready' : 'empty'); ?>" <?php if($backgroundUrl): ?> style="background-image:url('<?php echo e($backgroundUrl); ?>');background-position:<?php echo e($themeOptions['background_position']); ?>;" <?php endif; ?> aria-hidden="true"></div>
	<?php endif; ?>
	<div class="ph-auth-surface">
		<?php if($hasPanel): ?>
			<aside class="ph-auth-panel" data-image-state="<?php echo e($panelUrl ? 'ready' : 'empty'); ?>"
				<?php if($authTheme === 'ocean_split' && $panelUrl): ?> style="background-image:url('<?php echo e($panelUrl); ?>');background-position:<?php echo e($themeOptions['panel_image_position']); ?>;" <?php endif; ?>>
				<?php echo $__env->make('auth.modern.panel', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
			</aside>
		<?php endif; ?>
		<section class="ph-auth-form-area">
			<div class="ph-auth-glow" aria-hidden="true"></div>
			<a class="ph-auth-brand" href="<?php echo e(url('/')); ?>"><?php if($logoUrl): ?><img src="<?php echo e($logoUrl); ?>" alt=""><?php endif; ?><span><?php echo e(site_config()->site_name); ?></span></a>
			<div class="ph-auth-form-content">
				<h1><?php echo e($themeOptions['heading']); ?></h1><p class="ph-auth-form-description"><?php echo e($themeOptions['description']); ?></p>
				<?php if($authPage === 'signup' && site_config()->signup_closed == 1): ?>
					<p role="status"><?php echo e(t('Registration is currently closed.')); ?></p>
				<?php else: ?>
					<?php echo $__env->make('auth.modern.form', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
				<?php endif; ?>
				<div class="ph-auth-page-links">
					<?php if($authPage === 'login' && site_config()->signup_closed == 0): ?>
						<span><?php echo e(t("Don't have an account?")); ?></span> <a href="<?php echo e(url('auth/signup')); ?>"><?php echo e(t('Create an account')); ?></a>
					<?php elseif($authPage === 'signup'): ?>
						<span><?php echo e(t('Already have an account?')); ?></span> <a href="<?php echo e(url('auth/login')); ?>"><?php echo e(t('Log In')); ?></a>
					<?php elseif($authPage !== 'login'): ?>
						<a href="<?php echo e(url('auth/login')); ?>"><i class="fas fa-arrow-left me-2" aria-hidden="true"></i><?php echo e(t('Back to sign in')); ?></a>
					<?php endif; ?>
				</div>
			</div>
			<footer class="ph-auth-form-footer">&copy; <?php echo e(date('Y')); ?> <?php echo e(site_config()->site_name); ?></footer>
		</section>
	</div>
</main>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/auth/modern/page.blade.php ENDPATH**/ ?>