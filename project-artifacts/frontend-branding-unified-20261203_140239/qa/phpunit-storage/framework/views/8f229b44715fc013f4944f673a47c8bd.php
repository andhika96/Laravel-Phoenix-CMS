<?php $__env->startSection('title'); ?>
	<?php echo e(t('Awesome Admin Panel')); ?>

<?php $__env->stopSection(); ?>

<?php $__env->startSection('content'); ?>
	<?php ($isEquinoxTheme = custom_theme('cms') === 'arunika_equinox'); ?>

	<div>
		<div class="ph-content p-3 mb-3 rounded<?php echo e($isEquinoxTheme ? ' ph-equinox-dashboard-hero' : ''); ?>">
			<?php if($isEquinoxTheme): ?>
				<div class="row g-3 align-items-center">
					<div class="col-auto">
						<div class="ph-equinox-dashboard-hero-icon" aria-hidden="true">
							<i class="fad fa-users-class"></i>
						</div>
					</div>

					<div class="col d-flex align-items-center">
						<div>
							<h4 class="mb-0"><?php echo e(t('Awesome Admin Panel')); ?></h4>
							<p class="ph-equinox-dashboard-hero-subtitle mb-0"><?php echo e(t('Manage and control your CMS with ease')); ?></p>
						</div>
					</div>
				</div>
			<?php else: ?>
				<div class="row g-3">
					<div class="col-md-6 d-flex align-items-center">
						<h4 class="mb-0"><?php echo e(t('Awesome Admin Panel')); ?></h4>
					</div>
				</div>
			<?php endif; ?>
		</div>

		<div class="ph-content p-4 rounded<?php echo e($isEquinoxTheme ? ' ph-equinox-dashboard-grid' : ''); ?>">
			<div class="row g-5 g-lg-4 mt-0 text-center">
				<div class="col-6 col-md-3 col-xl-2">
					<a href="<?php echo e(url('awesome_admin/config')); ?>" class="text-decoration-none">
						<div class="d-block mb-2">
							<i class="fad fa-cogs fa-3x"></i>
						</div>

						<span class="lead"><?php echo e(t('Site Settings')); ?></span>
					</a>
				</div>

				<div class="col-6 col-md-3 col-xl-2 d-none">
					<a href="<?php echo e(url('awesome_admin/modules')); ?>" class="text-decoration-none">
						<div class="d-block mb-2">
							<i class="fad fa-puzzle-piece fa-3x"></i>
						</div>

						<span class="lead">Modules</span>
					</a>
				</div>

				<div class="col-6 col-md-3 col-xl-2">
					<a href="<?php echo e(url('awesome_admin/menu')); ?>" class="text-decoration-none">
						<div class="d-block mb-2">
							<i class="fad fa-users-class fa-3x"></i>
						</div>

						<span class="lead"><?php echo e(t('Manage Menu Access')); ?></span>
					</a>
				</div>

				<div class="col-6 col-md-3 col-xl-2">
					<a href="<?php echo e(route('cms.admin.awesome_admin.header_navigation')); ?>" class="text-decoration-none">
						<div class="d-block mb-2">
							<i class="fad fa-browser fa-3x"></i>
						</div>

						<span class="lead"><?php echo e(t('Manage Header Navigation')); ?></span>
					</a>
				</div>

				<div class="col-6 col-md-3 col-xl-2">
					<a href="<?php echo e(url('awesome_admin/user')); ?>" class="text-decoration-none">
						<div class="d-block mb-2">
							<i class="fad fa-users fa-3x"></i>
						</div>

						<span class="lead"><?php echo e(t('Manage Users')); ?></span>
					</a>
				</div>

			<?php if(site_config()->management_menu == 'v1'): ?>

				<div class="col-6 col-md-3 col-xl-2">
					<a href="<?php echo e(url('awesome_admin/role')); ?>" class="text-decoration-none">
						<div class="d-block mb-2">
							<i class="fad fa-project-diagram fa-3x"></i>
						</div>

						<span class="lead"><?php echo e(t('Manage Roles')); ?></span>
					</a>
				</div>

			<?php elseif(site_config()->management_menu == 'v2'): ?>

				<div class="col-6 col-md-3 col-xl-2">
					<a href="<?php echo e(url('awesome_admin/role')); ?>" class="text-decoration-none">
						<div class="d-block mb-2">
							<i class="fad fa-project-diagram fa-3x"></i>
						</div>

						<span class="lead"><?php echo e(t('Manage Roles')); ?></span>
					</a>
				</div>

			<?php endif; ?>

				<div class="col-6 col-md-3 col-xl-2">
					<a href="<?php echo e(url('awesome_admin/permission')); ?>" class="text-decoration-none">
						<div class="d-block mb-2">
							<i class="fad fa-chart-network fa-3x"></i>
						</div>

						<span class="lead"><?php echo e(t('Manage Permissions')); ?></span>
					</a>
				</div>

				<div class="col-6 col-md-3 col-xl-2">
					<a href="<?php echo e(url('awesome_admin/smtp')); ?>" class="text-decoration-none">
						<div class="d-block mb-2">
							<i class="fad fa-envelope fa-3x"></i>
						</div>

						<span class="lead"><?php echo e(t('SMTP Settings')); ?></span>
					</a>
				</div>

				<div class="col-6 col-md-3 col-xl-2">
					<a href="<?php echo e(route('cms.admin.awesome_admin.storage')); ?>" class="text-decoration-none">
						<div class="d-block mb-2">
							<i class="fad fa-database fa-3x" aria-hidden="true"></i>
						</div>
						<span class="lead"><?php echo e(t('Storage Settings')); ?></span>
					</a>
				</div>

				<div class="col-6 col-md-3 col-xl-2">
					<a href="<?php echo e(url('awesome_admin/language')); ?>" class="text-decoration-none">
						<div class="d-block mb-2">
							<i class="fad fa-language fa-3x"></i>
						</div>

						<span class="lead"><?php echo e(t('Manage Languages')); ?></span>
					</a>
				</div>

				<div class="col-6 col-md-3 col-xl-2">
					<a href="<?php echo e(url('awesome_admin/appearance')); ?>" class="text-decoration-none">
						<div class="d-block mb-2">
							<i class="fad fa-puzzle-piece fa-3x"></i>
						</div>

						<span class="lead"><?php echo e(t('Manage Appearance')); ?></span>
					</a>
				</div>

				<div class="col-6 col-md-3 col-xl-2">
					<a href="<?php echo e(route('cms.admin.awesome_admin.themes')); ?>" class="text-decoration-none">
						<div class="d-block mb-2">
							<i class="fad fa-swatchbook fa-3x"></i>
						</div>

						<span class="lead"><?php echo e(t('Manage Themes')); ?></span>
					</a>
				</div>
			</div>
		</div>
	</div>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('themes.'.custom_theme('cms'), array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/awesome_admin/awesome_admin.blade.php ENDPATH**/ ?>