<?php $__env->startSection('title'); ?>
	<?php echo e(t('Homepage')); ?>

<?php $__env->stopSection(); ?>

<?php $__env->startSection('content'); ?>
	<?php if($pageBuilderHome ?? null): ?>
		<?php echo $__env->make('pagebuilder_elementor_v24.frontend_renderer', [
			'pageData' => $pageBuilderHome,
			'nodes' => $pageBuilderHomeNodes,
			'embeddedHomepage' => true,
		], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
	<?php else: ?>
	<div>
		<div class="d-none">
			<div class="ph-cover-only-image position-relative d-none d-md-block">
				<img src="<?php echo e(asset('assets/images/pexels-visually-us-1643402-cropped.png')); ?>" class="img-fluid w-100">

				<div class="ph-container-fluid-coverimage position-absolute top-0 p-5 w-100 h-100 text-white" style="z-index: 2">
					<div class="position-absolute p-5 <?php echo e(coverImageContentPositionDesktopH('bottom-left')); ?>">
						<div class="row">
							<div class="<?php echo e(coverImageContentGridPosition('bottom-left')); ?>">
								<h2>Hello World!</h2>
								<h4 class="font-weight-light mb-3">Bootstrap v5.3.8 is out with a reversion for a dropdown focus bug, some CSS updates, and several docs updates.</h4>

								<div class="ph-coverimage-button-area">												
									<a href="https://getbootstrap.com/" class="btn btn-outline-light rounded-pill">Link 1</a><a href="https://getbootstrap.com/" class="btn btn-outline-light rounded-pill">Link 2</a>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div class="ph-cover-image-filter"></div>
			</div>
		</div>
	</div>

	<div data-frontend-header-hero data-frontend-header-first-section>
		<?php if (isset($component)) { $__componentOriginal1fccf6d88cd8a1d07b3014501f0b995f = $component; } ?>
<?php if (isset($attributes)) { $__attributesOriginal1fccf6d88cd8a1d07b3014501f0b995f = $attributes; } ?>
<?php $component = App\View\Components\PhoenixSlider::resolve(['uri' => 'homepage2','slug' => 'homepage2'] + (isset($attributes) && $attributes instanceof Illuminate\View\ComponentAttributeBag ? $attributes->all() : [])); ?>
<?php $component->withName('phoenix-slider'); ?>
<?php if ($component->shouldRender()): ?>
<?php $__env->startComponent($component->resolveView(), $component->data()); ?>
<?php if (isset($attributes) && $attributes instanceof Illuminate\View\ComponentAttributeBag): ?>
<?php $attributes = $attributes->except(\App\View\Components\PhoenixSlider::ignoredParameterNames()); ?>
<?php endif; ?>
<?php $component->withAttributes([]); ?> <?php echo $__env->renderComponent(); ?>
<?php endif; ?>
<?php if (isset($__attributesOriginal1fccf6d88cd8a1d07b3014501f0b995f)): ?>
<?php $attributes = $__attributesOriginal1fccf6d88cd8a1d07b3014501f0b995f; ?>
<?php unset($__attributesOriginal1fccf6d88cd8a1d07b3014501f0b995f); ?>
<?php endif; ?>
<?php if (isset($__componentOriginal1fccf6d88cd8a1d07b3014501f0b995f)): ?>
<?php $component = $__componentOriginal1fccf6d88cd8a1d07b3014501f0b995f; ?>
<?php unset($__componentOriginal1fccf6d88cd8a1d07b3014501f0b995f); ?>
<?php endif; ?>
	</div>
	<?php endif; ?>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('themes.'.custom_theme('frontend'), array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/homepage/homepage.blade.php ENDPATH**/ ?>