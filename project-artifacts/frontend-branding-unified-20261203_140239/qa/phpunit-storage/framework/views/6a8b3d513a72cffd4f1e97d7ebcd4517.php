<?php if (! ($breadcrumbs->isEmpty())): ?>
<!-- 	<style>
	.breadcrumb-item a 
	{
		text-decoration: none;
	}

	.breadcrumb-item + .breadcrumb-item::before 
	{
		font-family: 'Font Awesome 5 Pro';
		font-display: block;
		font-weight: 400;
		content: '\f054';
	}
	</style> -->

	<nav aria-label="breadcrumb">
		<ol class="breadcrumb">
			<?php $__currentLoopData = $breadcrumbs; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $breadcrumb): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>

				<?php if($breadcrumb->url && !$loop->last): ?>
					<li class="breadcrumb-item"><a href="<?php echo e($breadcrumb->url); ?>"><?php echo e($breadcrumb->title); ?></a></li>
				<?php else: ?>
					<li class="breadcrumb-item active" aria-current="page"><?php echo e($breadcrumb->title); ?></li>
				<?php endif; ?>

			<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
		</ol>
	</nav>
<?php endif; ?>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/vendor/breadcrumbs/bootstrap5.blade.php ENDPATH**/ ?>