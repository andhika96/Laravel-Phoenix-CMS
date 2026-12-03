<?php ($frontendBranding = \App\Support\SiteBranding::resolveFrontend($data)); ?>
<section id="frontendBrandingSettings" ref="frontendBrandingSettings" class="ph-content rounded p-4 mb-4"
	aria-labelledby="frontend-branding-title" data-branding="<?php echo e(json_encode($frontendBranding, JSON_INVALID_UTF8_SUBSTITUTE)); ?>">
	<header class="border-bottom pb-3 mb-4">
		<h5 id="frontend-branding-title"><i class="fas fa-globe fa-fw me-1" aria-hidden="true"></i> <?php echo e(t('Branding Frontend')); ?></h5>
		<p class="ph-hint"><?php echo e(t('Atur identitas pada header website publik.')); ?></p>
	</header>

	<div class="ph-columns" v-cloak>
		<div class="ph-form">
			<input id="frontendLogoFile" ref="frontendLogoInput" type="file" accept="image/png,image/jpeg,image/webp" hidden
				v-on:change="handleFrontendLogoInput">

			<fieldset>
				<legend><?php echo e(t('Tipe branding')); ?></legend>
				<div class="ph-mode-options">
					<label class="ph-mode-choice">
						<input class="visually-hidden" type="radio" name="frontend_branding_type" value="name" v-model="frontendBranding.mode">
						<span class="ph-mode-face">
							<span class="ph-mode-dot" aria-hidden="true"></span>
							<span><?php echo e(t('Nama situs')); ?></span>
						</span>
					</label>
					<label class="ph-mode-choice">
						<input class="visually-hidden" type="radio" name="frontend_branding_type" value="logo" v-model="frontendBranding.mode">
						<span class="ph-mode-face">
							<span class="ph-mode-dot" aria-hidden="true"></span>
							<span><?php echo e(t('Logo')); ?></span>
						</span>
					</label>
				</div>
			</fieldset>

			<div v-if="frontendBranding.mode === 'logo'">
				<p class="ph-field-label"><?php echo e(t('File logo')); ?></p>
				<div class="ph-upload">
					<span class="ph-thumb" data-type="logo" aria-hidden="true">
						<img v-if="frontendBranding.artwork.src" :src="frontendBranding.artwork.src" alt="">
						<i v-else class="far fa-image"></i>
					</span>
					<span class="ph-file-meta" id="frontendLogoFileInfo">
						<strong>{{ frontendBranding.artwork.name || 'Belum ada logo' }}</strong>
						<small v-if="frontendBranding.artwork.naturalWidth">
							{{ frontendBranding.artwork.naturalWidth }} × {{ frontendBranding.artwork.naturalHeight }} px
						</small>
						<small v-else-if="frontendBranding.artwork.src">{{ frontendBranding.artwork.details }}</small>
						<small v-else><?php echo e(t('Header menampilkan nama situs.')); ?></small>
					</span>
				</div>
				<div class="ph-file-actions">
					<button ref="chooseFrontendLogo" id="chooseFrontendLogo" class="ph-file-button" type="button"
						aria-describedby="frontendLogoFileHint" v-on:click="$refs.frontendLogoInput.click()">
						<i class="fas fa-upload" aria-hidden="true"></i>
						<span v-if="frontendBranding.artwork.name"><?php echo e(t('Ganti logo')); ?></span>
						<span v-else><?php echo e(t('Pilih logo')); ?></span>
					</button>
					<button v-if="frontendBranding.artwork.name" id="removeFrontendLogo" class="ph-remove-button" type="button"
						v-on:click="removeFrontendLogo"><?php echo e(t('Hapus logo')); ?></button>
				</div>
				<p id="frontendLogoFileHint" class="ph-hint ph-file-help"><?php echo e(t('PNG, JPG, atau WebP · Maks. 5 MB.')); ?></p>
				<p class="ph-file-error" role="alert">{{ frontendBranding.artwork.error }}</p>
			</div>
		</div>

		<section class="ph-live-panel" aria-labelledby="frontend-branding-preview-title">
			<header class="ph-live-header">
				<div class="ph-frontend-preview-heading">
					<h6 id="frontend-branding-preview-title"><?php echo e(t('Frontend Preview')); ?></h6>
					<span class="ph-hint">{{ frontendBrandingDeviceLabel }}</span>
				</div>
				<div class="ph-frontend-preview-controls">
					<div class="ph-live-switch" role="group" aria-label="<?php echo e(t('Perangkat preview')); ?>">
						<?php $__currentLoopData = ['desktop' => ['Desktop', 'desktop'], 'tablet' => ['Tablet', 'tablet-alt'], 'mobile' => ['Mobile', 'mobile-alt']]; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $device => [$label, $icon]): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
							<button type="button" data-frontend-branding-device="<?php echo e($device); ?>" :aria-pressed="frontendBranding.device === '<?php echo e($device); ?>'"
								v-on:click="frontendBranding.device = '<?php echo e($device); ?>'">
								<i class="fas fa-<?php echo e($icon); ?>" aria-hidden="true"></i> <?php echo e(t($label)); ?>

							</button>
						<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
					</div>
					<div v-if="frontendBranding.mode === 'logo'" class="ph-frontend-width-control">
						<label for="frontendLogoWidth"><?php echo e(t('Lebar logo')); ?></label>
						<div class="ph-frontend-width-inputs">
							<input id="frontendLogoWidth" class="ph-input ph-width-input" type="number" inputmode="decimal"
								min="1" :max="logoWidthMaxForUnit(frontendBranding.widths[frontendBranding.device].unit)" step="0.01"
								placeholder="100" v-model.number="frontendBranding.widths[frontendBranding.device].value"
								aria-describedby="frontendLogoWidthsHint" v-on:change="normalizeFrontendLogoWidth(frontendBranding.device)">
							<select id="frontendLogoWidthUnit" class="ph-select" v-model="frontendBranding.widths[frontendBranding.device].unit"
								aria-label="<?php echo e(t('Satuan lebar logo')); ?>" v-on:change="normalizeFrontendLogoWidth(frontendBranding.device)">
								<?php $__currentLoopData = \App\Support\SiteBranding::WIDTH_UNITS; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $unit): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
									<option value="<?php echo e($unit); ?>"><?php echo e($unit); ?></option>
								<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
							</select>
						</div>
					</div>
				</div>
				<p v-show="frontendBranding.mode === 'logo' && frontendBranding.widths[frontendBranding.device].unit === '%'"
					class="ph-hint" id="frontendLogoWidthsHint"><?php echo e(t('100% mengikuti lebar asli file logo.')); ?></p>
			</header>
			<div class="ph-stage">
				<div id="frontendBrandingWebsite" class="ph-frontend-website" :data-device="frontendBranding.device">
					<div class="ph-frontend-navbar">
						<div class="ph-frontend-identity">
							<img v-if="frontendBrandingPreviewLogo" :src="frontendBrandingPreviewLogo"
								:alt="siteLogo.siteName" :style="frontendBrandingPreviewWidthStyle" v-on:load="measureFrontendLogo">
							<span v-else>{{ siteLogo.siteName }}</span>
						</div>
						<div class="ph-frontend-menu" aria-hidden="true">
							<span><?php echo e(t('Beranda')); ?></span><span><?php echo e(t('Artikel')); ?></span><span><?php echo e(t('Tentang')); ?></span>
						</div>
						<i class="fas fa-bars ph-frontend-menu-icon" aria-hidden="true"></i>
					</div>
					<div class="ph-frontend-hero"><?php echo e(t('Room for bigger ideas.')); ?></div>
				</div>
			</div>
		</section>
	</div>

</section>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/awesome_admin/frontend_branding_settings.blade.php ENDPATH**/ ?>