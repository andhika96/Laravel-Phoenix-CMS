<?php $__env->startSection('auth-page', 'login'); ?>
<?php $__env->startSection('auth-template', 'midnight_story'); ?>
<?php $__env->startSection('title', t('Login')); ?>
<?php $__env->startSection('content'); ?>
	<?php echo $__env->make('auth.modern.page', ['authPage' => 'login', 'authTheme' => 'midnight_story'], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('auth.auth_layout', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/auth/midnight_story/login.blade.php ENDPATH**/ ?>