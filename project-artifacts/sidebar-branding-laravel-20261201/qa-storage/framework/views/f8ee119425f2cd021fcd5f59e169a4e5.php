<?php
	$isSignup = $authPage === 'signup';
	$isLogin = $authPage === 'login';
	$isReset = $authPage === 'resetPassword';
	$submitClass = $isLogin ? 'btn-submit-login' : ($isSignup ? 'btn-submit-signup' : 'btn-submit-recovery-password');
	$submitId = $isLogin ? 'ph-form-login-submit' : ($isSignup ? 'ph-form-signup-submit' : 'ph-form-recovery-password-submit');
	$submitMethod = $isLogin ? 'login' : ($isSignup ? 'signup' : 'recoveryPassword');
	$submitRoute = match($authPage) {
		'signup' => 'cms.core.auth.signup.process',
		'forgotPassword' => 'cms.core.auth.forgotpassword.process',
		'resetPassword' => 'cms.core.auth.resetpassword.process',
		default => 'cms.core.auth.login.authenticate',
	};
?>
<div id="<?php echo e($submitId); ?>">
	<?php echo $__env->make('auth.modern.notice', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
	<form action="<?php echo e(route($submitRoute)); ?>" method="post" @submit="<?php echo e($submitMethod); ?>" ref="formHTML" custom-button-class="ph-auth-modern-submit">
		<?php echo csrf_field(); ?>
		<div class="ph-auth-form-fields">
			<?php if($isSignup): ?>
				<div class="ph-auth-field">
					<label for="ph-auth-fullname"><?php echo e(t('Fullname')); ?></label>
					<input id="ph-auth-fullname" class="form-control" name="account[fullname]" autocomplete="name" placeholder="<?php echo e(t('Enter your fullname')); ?>" required>
				</div>
				<div class="ph-auth-field ph-fetch-checkdata-username" data-url="<?php echo e(url('auth/checkdata')); ?>">
					<label for="ph-auth-username"><?php echo e(t('Username')); ?></label>
					<input id="ph-auth-username" class="form-control" name="account[username]" autocomplete="username" placeholder="<?php echo e(t('Enter the username')); ?>"
						v-model="getQueryCheckData.username" @keyup="checkData('username')" :class="{'is-invalid':responseStatusCheckData.username === 'failed'}" required>
					<small v-if="responseStatusCheckData.username === 'failed'" class="text-danger" role="status">{{ responseMessageCheckData.username }}</small>
				</div>
			<?php endif; ?>
			<?php if(!$isReset): ?>
				<div class="ph-auth-field <?php echo e($isSignup ? 'ph-fetch-checkdata-email' : ''); ?>" <?php if($isSignup): ?> data-url="<?php echo e(url('auth/checkdata')); ?>" <?php endif; ?>>
					<label for="ph-auth-email"><?php echo e(t('Email Address')); ?></label>
					<div class="ph-auth-email-wrap">
						<?php if($authTheme === 'clean_peach'): ?><i class="far fa-envelope ph-auth-input-icon" aria-hidden="true"></i><?php endif; ?>
					<input id="ph-auth-email" type="email" class="form-control" name="<?php echo e($isSignup ? 'account[email]' : 'email'); ?>" autocomplete="email" placeholder="you@company.com" required
						<?php if($isSignup): ?> v-model="getQueryCheckData.email" @keyup="checkData('email')" :class="{'is-invalid':responseStatusCheckData.email === 'failed'}" <?php endif; ?>>
					</div>
					<?php if($isSignup): ?><small v-if="responseStatusCheckData.email === 'failed'" class="text-danger" role="status">{{ responseMessageCheckData.email }}</small><?php endif; ?>
				</div>
			<?php endif; ?>
			<?php if($isLogin || $isSignup || $isReset): ?>
				<div class="ph-auth-field">
					<label for="ph-auth-password"><?php echo e($isReset ? t('New password') : t('Password')); ?></label>
					<div class="ph-auth-password-wrap">
						<?php if($authTheme === 'clean_peach'): ?><i class="fas fa-lock ph-auth-input-icon" aria-hidden="true"></i><?php endif; ?>
						<input id="ph-auth-password" :type="passwordVisibility.password ? 'text' : 'password'" class="form-control" name="<?php echo e($isSignup ? 'account[password]' : 'password'); ?>" autocomplete="<?php echo e($isLogin ? 'current-password' : 'new-password'); ?>" placeholder="<?php echo e(t('Enter your password')); ?>" required>
						<button type="button" class="ph-auth-password-toggle" @click="passwordVisibility.password = !passwordVisibility.password" :aria-pressed="passwordVisibility.password" :aria-label="passwordVisibility.password ? 'Hide password' : 'Show password'">
							<span v-show="!passwordVisibility.password"><i class="far fa-eye" aria-hidden="true"></i></span><span v-show="passwordVisibility.password"><i class="far fa-eye-slash" aria-hidden="true"></i></span>
						</button>
					</div>
				</div>
			<?php endif; ?>
			<?php if($isReset): ?>
				<div class="ph-auth-field">
					<label for="ph-auth-password-confirmation"><?php echo e(t('Confirm new password')); ?></label>
					<div class="ph-auth-password-wrap">
						<?php if($authTheme === 'clean_peach'): ?><i class="fas fa-lock ph-auth-input-icon" aria-hidden="true"></i><?php endif; ?>
						<input id="ph-auth-password-confirmation" :type="passwordVisibility.confirmation ? 'text' : 'password'" class="form-control" name="password_confirmation" autocomplete="new-password" placeholder="<?php echo e(t('Re-enter your password')); ?>" required>
						<button type="button" class="ph-auth-password-toggle" @click="passwordVisibility.confirmation = !passwordVisibility.confirmation" :aria-pressed="passwordVisibility.confirmation" :aria-label="passwordVisibility.confirmation ? 'Hide confirmation password' : 'Show confirmation password'">
							<span v-show="!passwordVisibility.confirmation"><i class="far fa-eye" aria-hidden="true"></i></span><span v-show="passwordVisibility.confirmation"><i class="far fa-eye-slash" aria-hidden="true"></i></span>
						</button>
					</div>
				</div>
				<input type="hidden" name="code" value="<?php echo e($data['recovery_code'] ?? ''); ?>">
			<?php endif; ?>
			<?php if($isLogin): ?>
				<div class="ph-auth-form-options">
					<label class="ph-auth-check"><input type="checkbox" name="remember_me" class="form-check-input"><span><?php echo e(t('Remember me')); ?></span></label>
					<a href="<?php echo e(url('auth/forgotpassword')); ?>"><?php echo e(t('Forgot password?')); ?></a>
				</div>
			<?php elseif($isSignup): ?>
				<label class="ph-auth-check"><input type="checkbox" class="form-check-input"><span><?php echo e(t('I accept Terms and Conditions')); ?></span></label>
			<?php endif; ?>
			<?php if(($isLogin && site_config()->enable_recaptcha_signin == 0 || $isSignup && site_config()->enable_recaptcha_signup == 0)
				&& site_config()->recaptcha_site_key !== null && site_config()->recaptcha_secret_key !== null): ?>
				<?php echo RecaptchaV3::field($isSignup ? 'signup' : 'login'); ?>

			<?php endif; ?>
			<input type="submit" class="btn btn-larapx ph-auth-modern-submit <?php echo e($submitClass); ?> w-100 p-2" value="<?php echo e($themeOptions['button_text']); ?>">
		</div>
	</form>
</div>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/auth/modern/form.blade.php ENDPATH**/ ?>