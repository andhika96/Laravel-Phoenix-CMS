<?php ($branding = \App\Support\SiteBranding::resolve($data)); ?>
<section id="logoSettingsSection" class="ph-settings mb-4" aria-labelledby="site-branding-title">
	<header class="ph-heading">
		<span class="ph-heading-mark" aria-hidden="true"><i class="far fa-window-maximize"></i></span>
		<div>
			<p class="ph-location"><?php echo e(t('Logo Settings')); ?></p>
			<h5 id="site-branding-title"><?php echo e(t('Branding Sidebar')); ?></h5>
		</div>
	</header>

	<div id="siteLogoSettings" ref="siteLogoSettings" data-branding="<?php echo e(json_encode($branding, JSON_INVALID_UTF8_SUBSTITUTE)); ?>" class="ph-columns" v-cloak>
		<fieldset class="ph-form" :disabled="siteLogo.submitting">
			<input type="file" ref="siteIconInput" name="site_logo" accept="image/png,image/jpeg,image/webp" hidden v-on:change="handleSiteLogoInput($event, 'icon')">
			<input type="file" ref="siteBrandLogoInput" name="site_brand_logo" accept="image/png,image/jpeg,image/webp" hidden v-on:change="handleSiteLogoInput($event, 'logo')">

			<fieldset aria-describedby="site-branding-mode-hint">
				<legend><?php echo e(t('Tipe branding')); ?></legend>
				<div class="ph-mode-options">
					<label class="ph-mode-choice">
						<input class="visually-hidden" type="radio" name="site_branding_type" value="name" v-model="siteLogo.mode" v-on:change="editSiteBranding">
						<span class="ph-mode-face">
							<span class="ph-mode-top" aria-hidden="true">
								<span class="ph-mode-art">
									<svg viewBox="0 0 24 24" focusable="false">
										<path d="M3.5 17.5 8 6.5l4.5 11m-7.5-3.7h6"/>
										<circle cx="17.2" cy="14.5" r="3"/>
										<path d="M20.2 11.5v6"/>
									</svg>
								</span>
								<span class="ph-mode-dot"></span>
							</span>
							<?php echo e(t('Nama situs')); ?>

						</span>
					</label>
					<label class="ph-mode-choice">
						<input class="visually-hidden" type="radio" name="site_branding_type" value="logo" v-model="siteLogo.mode" v-on:change="editSiteBranding">
						<span class="ph-mode-face">
							<span class="ph-mode-top" aria-hidden="true">
								<span class="ph-mode-art">
									<svg viewBox="0 0 24 24" focusable="false">
										<rect x="2.5" y="6.5" width="19" height="11" rx="2.5"/>
										<path d="m7.8 9.7 2.3 2.3-2.3 2.3L5.5 12l2.3-2.3ZM13 10.5h5m-5 3h3.7"/>
									</svg>
								</span>
								<span class="ph-mode-dot"></span>
							</span>
							<?php echo e(t('Logo')); ?>

						</span>
					</label>
					<label class="ph-mode-choice">
						<input class="visually-hidden" type="radio" name="site_branding_type" value="icon" v-model="siteLogo.mode" v-on:change="editSiteBranding">
						<span class="ph-mode-face">
							<span class="ph-mode-top" aria-hidden="true">
								<span class="ph-mode-art">
									<svg viewBox="0 0 24 24" focusable="false">
										<rect x="4.5" y="4.5" width="15" height="15" rx="3"/>
										<path d="m12 8.7 3.3 3.3-3.3 3.3L8.7 12 12 8.7Z"/>
									</svg>
								</span>
								<span class="ph-mode-dot"></span>
							</span>
							<?php echo e(t('Ikon')); ?>

						</span>
					</label>
				</div>
				<p class="ph-hint ph-mode-hint" id="site-branding-mode-hint">
					<span v-if="siteLogo.mode === 'name'"><?php echo e(t('Nama lengkap tampil saat terbuka. Inisial kapital tampil saat diciutkan.')); ?></span>
					<span v-else-if="siteLogo.mode === 'logo'"><?php echo e(t('Gambar logo menggantikan Site Name. Saat diciutkan, sidebar menampilkan inisial kapital.')); ?></span>
					<span v-else><?php echo e(t('Ikon tetap tampil saat sidebar diciutkan. Ukurannya menyesuaikan otomatis.')); ?></span>
				</p>
			</fieldset>

			<fieldset v-if="siteLogo.mode === 'icon'">
				<legend><?php echo e(t('Tampilan ikon')); ?></legend>
				<div class="ph-sub-options">
					<label class="ph-sub-option"><input type="radio" name="site_branding_icon_layout" value="only" v-model="siteLogo.iconLayout" v-on:change="editSiteBranding"> <?php echo e(t('Ikon saja')); ?></label>
					<label class="ph-sub-option"><input type="radio" name="site_branding_icon_layout" value="with-name" v-model="siteLogo.iconLayout" v-on:change="editSiteBranding"> <?php echo e(t('Ikon + nama situs')); ?></label>
				</div>
				<div class="ph-icon-gap-row" v-if="siteLogo.iconLayout === 'with-name'">
					<label for="siteBrandingGap"><?php echo e(t('Jarak ikon dan teks')); ?></label>
					<input class="ph-input ph-width-input" type="number" id="siteBrandingGap" name="site_branding_gap" inputmode="numeric" min="0" max="32" step="1"
						v-model.number="siteLogo.gap" v-on:input="editSiteBranding" v-on:change="normalizeSiteBrandingGap" aria-describedby="site-branding-gap-unit site-branding-gap-hint">
					<span class="ph-hint" id="site-branding-gap-unit">px</span>
					<p class="ph-hint" id="site-branding-gap-hint"><?php echo e(t('Berlaku saat sidebar Expanded.')); ?></p>
				</div>
			</fieldset>

			<div v-if="siteBrandingAsset">
				<p class="ph-field-label">{{ siteLogo.mode === 'logo' ? 'File logo' : 'File ikon' }} <span class="ph-hint">(<?php echo e(t('opsional')); ?>)</span></p>
				<button id="siteLogoDropZone" class="ph-upload" type="button" :class="{'is-dragging': siteLogo.isDragging}"
					aria-describedby="site-branding-upload-hint" v-on:click="chooseSiteLogo" v-on:dragover.prevent="siteLogo.isDragging = true"
					v-on:dragleave.prevent="siteLogo.isDragging = false" v-on:drop.prevent.stop="handleSiteLogoDrop">
					<span class="ph-thumb" :data-type="siteLogo.mode" aria-hidden="true">
						<img :src="siteBrandingAsset.src || siteLogo.defaultSrc" alt="">
					</span>
					<span class="ph-file-meta">
						<strong>{{ siteBrandingAsset.name || 'Logo bawaan Phoenix' }}</strong>
						<small>{{ siteBrandingAsset.details }}</small>
					</span>
					<span class="ph-file-status">{{ siteBrandingAsset.name ? 'Kustom' : 'Bawaan' }}</span>
				</button>
				<div class="ph-file-actions">
					<button class="ph-file-button" type="button" id="chooseSiteLogo" v-on:click="chooseSiteLogo">
						<i class="far fa-upload" aria-hidden="true"></i>
						{{ (siteBrandingAsset.name ? 'Ganti ' : 'Pilih ') + (siteLogo.mode === 'logo' ? 'logo' : 'ikon') }}
					</button>
					<button class="ph-remove-button" type="button" id="removeSiteLogo" :disabled="!siteBrandingAsset.name" v-on:click="removeSiteLogo">
						<i class="far fa-trash-alt" aria-hidden="true"></i> {{ siteLogo.mode === 'logo' ? 'Hapus logo' : 'Hapus ikon' }}
					</button>
				</div>
				<p class="ph-hint ph-file-help" id="site-branding-upload-hint">
					<?php echo e(t('Tarik gambar ke area unggah atau klik untuk memilih. PNG, JPG, atau WebP · Maks. 5 MB.')); ?>

					<span v-if="siteLogo.mode === 'logo'"><?php echo e(t('Disarankan logo persegi atau horizontal dengan latar transparan.')); ?></span>
					<span v-else><?php echo e(t('Disarankan ikon persegi dengan latar transparan.')); ?></span>
				</p>
				<p class="ph-file-error" role="alert">{{ siteBrandingAsset.error }}</p>
			</div>

			<div class="ph-width-row" v-if="siteBrandingAsset">
				<label class="ph-field-label" for="siteLogoWidthValue">{{ siteLogo.mode === 'logo' ? 'Lebar logo' : 'Lebar ikon' }}</label>
				<input id="siteLogoWidthValue" class="ph-input ph-width-input" type="number" inputmode="decimal" min="1"
					:max="logoWidthMaxForUnit(siteBrandingAsset.unit)"
					:step="['em', 'rem'].includes(siteBrandingAsset.unit) ? '0.1' : 'any'"
					v-model.number="siteBrandingAsset.width" v-on:input="editSiteBranding" v-on:change="normalizeSiteLogoWidth"
					aria-describedby="site-branding-width-hint">
				<select id="siteLogoWidthUnit" class="ph-select" v-model="siteBrandingAsset.unit" v-on:change="normalizeSiteLogoWidth" aria-label="<?php echo e(t('Satuan lebar')); ?>">
					<?php $__currentLoopData = \App\Support\SiteBranding::WIDTH_UNITS; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $unit): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
						<option value="<?php echo e($unit); ?>"><?php echo e($unit); ?></option>
					<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
				</select>
				<output id="siteLogoWidthReadout" class="ph-width-readout" for="siteLogoWidthValue siteLogoWidthUnit" aria-live="off">{{ siteBrandingWidthReadout }}</output>
				<p class="ph-hint ph-width-hint" id="site-branding-width-hint">
					<?php echo e(t('100% setara 34 px dan merupakan batas persentase.')); ?>

					<span v-if="siteLogo.mode === 'icon'"><?php echo e(t('Ikon menyesuaikan otomatis saat Collapsed.')); ?></span>
					<span v-else><?php echo e(t('Lebar mengikuti ruang yang tersedia di sidebar.')); ?></span>
				</p>
			</div>
		</fieldset>

		<section class="ph-live-panel" aria-labelledby="site-branding-preview-title">
			<header class="ph-live-header">
				<div>
					<h6 id="site-branding-preview-title"><?php echo e(t('Sidebar Preview')); ?></h6>
					<p>Arunika Aurora</p>
				</div>
				<div class="site-logo-preview-controls ph-live-switch" role="group" aria-label="<?php echo e(t('Kondisi sidebar')); ?>">
					<button id="expandedSiteLogoPreview" type="button" :aria-pressed="!siteLogo.isCollapsed" v-on:click="siteLogo.isCollapsed = false"><?php echo e(t('Expanded')); ?></button>
					<button id="collapsedSiteLogoPreview" type="button" :aria-pressed="siteLogo.isCollapsed" v-on:click="siteLogo.isCollapsed = true"><?php echo e(t('Collapsed')); ?></button>
				</div>
			</header>
			<div class="site-logo-preview-stage ph-stage">
				<div class="ph-preview-sidebar" id="siteLogoSidebarPreview" :data-collapsed="String(siteLogo.isCollapsed)">
					<div class="ph-brand" :data-show="siteBrandingDisplay"
						:style="{'--ph-logo-size': siteLogoCssWidth(), '--ph-icon-text-gap': siteBrandingGap() + 'px'}">
						<img ref="siteBrandingPreviewImage" class="ph-brand-image" v-show="siteBrandingDisplay !== 'name' && siteBrandingDisplay !== 'initial'"
							:src="siteBrandingAsset ? (siteBrandingAsset.src || siteLogo.defaultSrc) : null" :alt="siteBrandingDisplay === 'icon-name' ? '' : siteLogo.siteName"
							v-on:load="measureSiteBrandingWidth">
						<span class="ph-brand-name" v-show="siteBrandingDisplay === 'name' || siteBrandingDisplay === 'icon-name'">{{ siteLogo.siteName }}</span>
						<span class="ph-brand-initial" v-show="siteBrandingDisplay === 'initial'">{{ siteBrandingInitial }}</span>
					</div>
					<ul class="ph-menu" aria-hidden="true">
						<li class="ph-menu-row"><i class="fas fa-link"></i><span><?php echo e(t('Visit Site')); ?></span></li>
						<li class="ph-menu-row active"><i class="fas fa-home"></i><span><?php echo e(t('Dashboard')); ?></span></li>
						<li class="ph-menu-row"><i class="far fa-comments"></i><span><?php echo e(t('Messages')); ?></span></li>
						<li class="ph-menu-group"><span><?php echo e(t('All Menus')); ?></span></li>
						<li class="ph-menu-row"><i class="far fa-newspaper"></i><span><?php echo e(t('Manage Articles')); ?></span></li>
						<li class="ph-menu-row"><i class="fas fa-puzzle-piece"></i><span><?php echo e(t('Manage Cover Image')); ?></span></li>
						<li class="ph-menu-row"><i class="far fa-file-alt"></i><span><?php echo e(t('File Manager')); ?></span></li>
						<li class="ph-menu-group"><span><?php echo e(t('Advanced Menus')); ?></span></li>
						<li class="ph-menu-row"><i class="far fa-star"></i><span><?php echo e(t('Log')); ?></span></li>
					</ul>
				</div>
			</div>
			<div class="ph-live-result">
				<div class="ph-live-result-line">
					<i class="far fa-eye" aria-hidden="true"></i>
					<span><?php echo e(t('Tampil')); ?></span>
					<output aria-live="polite" aria-atomic="true">{{ siteBrandingDisplayLabel }}</output>
				</div>
				<p class="ph-active-asset" v-if="siteBrandingAsset"><?php echo e(t('Aset aktif')); ?> · {{ siteBrandingAsset.name || 'Logo bawaan Phoenix' }}</p>
			</div>
		</section>
	</div>
</section>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/awesome_admin/sidebar_branding_settings.blade.php ENDPATH**/ ?>