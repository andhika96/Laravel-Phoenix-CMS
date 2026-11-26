<?php if($iconUrl !== ''): ?>
	<img src="<?php echo e($iconUrl); ?>" class="<?php echo e($className); ?>" alt="">
<?php elseif($iconHtml !== ''): ?>
	<span class="<?php echo e($className); ?>"><?php echo $iconHtml; ?></span>
<?php endif; ?>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/themes/partials/frontend_menu_icon.blade.php ENDPATH**/ ?>