<?php if($authTheme === 'clean_peach'): ?>
	<div class="ph-auth-illustration-stage">
		<?php if($panelUrl): ?>
			<?php if($themeOptions['decoration']): ?><div class="ph-auth-illustration-arch" aria-hidden="true"></div><?php endif; ?>
			<img src="<?php echo e($panelUrl); ?>" alt="" class="ph-auth-illustration-image">
		<?php endif; ?>
	</div>
<?php elseif($authTheme === 'midnight_story'): ?>
	<h2 class="ph-auth-panel-title"><?php echo e($themeOptions['panel_heading']); ?></h2>
	<?php if($themeOptions['decoration']): ?><i class="fas fa-asterisk ph-auth-panel-ornament" aria-hidden="true"></i><?php endif; ?>
	<?php $testimonials = array_values(array_filter($themeOptions['testimonials'], fn($item) => trim((string)($item['quote'] ?? '')) !== '')); ?>
	<?php if(count($testimonials)): ?>
		<div id="phAuthTestimonials" class="carousel slide ph-auth-testimonials" data-bs-interval="false">
			<div class="carousel-inner">
				<?php $__currentLoopData = $testimonials; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $index => $testimonial): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
					<div class="carousel-item <?php echo e($index === 0 ? 'active' : ''); ?>">
						<blockquote><i class="fas fa-quote-left mb-3" aria-hidden="true"></i><p><?php echo e($testimonial['quote']); ?></p>
							<?php if(!empty($testimonial['author'])): ?><footer><strong><?php echo e($testimonial['author']); ?></strong><span><?php echo e($testimonial['role'] ?? ''); ?></span></footer><?php endif; ?>
						</blockquote>
					</div>
				<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
			</div>
			<?php if(count($testimonials)>1): ?>
				<div class="d-flex gap-2">
					<button class="ph-auth-story-arrow" type="button" data-bs-target="#phAuthTestimonials" data-bs-slide="prev" aria-label="<?php echo e(t('Previous testimonial')); ?>"><i class="fas fa-arrow-left" aria-hidden="true"></i></button>
					<button class="ph-auth-story-arrow" type="button" data-bs-target="#phAuthTestimonials" data-bs-slide="next" aria-label="<?php echo e(t('Next testimonial')); ?>"><i class="fas fa-arrow-right" aria-hidden="true"></i></button>
				</div>
			<?php endif; ?>
		</div>
	<?php endif; ?>
	<?php if($themeOptions['info_card']): ?>
		<div class="ph-auth-info-card">
			<?php if($themeOptions['decoration']): ?><span class="ph-auth-info-ornament" aria-hidden="true"><i class="fas fa-star"></i></span><?php endif; ?>
			<h3><?php echo e($themeOptions['info_heading']); ?></h3><p><?php echo e($themeOptions['info_text']); ?></p>
			<?php if(count($themeOptions['avatars'])): ?>
				<div class="ph-auth-avatar-list"><?php $__currentLoopData = $themeOptions['avatars']; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $avatar): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?><img src="<?php echo e(\App\Support\AuthThemeCatalog::imageUrl($avatar)); ?>" alt=""><?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?></div>
			<?php endif; ?>
		</div>
	<?php endif; ?>
<?php else: ?>
	<div class="ph-auth-panel-copy">
		<h2 class="ph-auth-panel-title"><?php echo e($themeOptions['panel_heading']); ?></h2>
		<p class="ph-auth-panel-description"><?php echo e($themeOptions['panel_description']); ?></p>
	</div>
	<?php if($authTheme === 'verdant_split' && $themeOptions['decoration']): ?>
		<div class="ph-auth-botanical" aria-hidden="true"><span class="ph-auth-orbit"></span><?php for($leaf=0;$leaf<6;$leaf++): ?><span class="ph-auth-leaf ph-auth-leaf-<?php echo e($leaf); ?>"></span><?php endfor; ?><span class="ph-auth-stem"></span></div>
	<?php endif; ?>
<?php endif; ?>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/auth/modern/panel.blade.php ENDPATH**/ ?>