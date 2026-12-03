<?php $__env->startSection('title'); ?>
	<?php echo e(t('Manage Site Config')); ?>

<?php $__env->stopSection(); ?>

<?php $__env->startPush('css'); ?>
	<link href="<?php echo e(asset('assets/css/cms/site-branding-settings.css')); ?>?v=<?php echo e(filemtime(public_path('assets/css/cms/site-branding-settings.css'))); ?>" rel="stylesheet">
	<?php $__currentLoopData = $getListFontCss; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $fontCss): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
		<?php echo nl2br($fontCss); ?>

	<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>

	<style>
	.vs__dropdown-toggle
	{
		padding: 0 0 2px;
	}

	.vs__selected,
	.vs__search,
	.vs__actions
	{
		margin: 0;
	}

	.site-information-grid
	{
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(360px, 1fr);
		gap: 42px;
		align-items: start;
	}

	.site-information-grid > section
	{
		min-width: 0;
	}

	.site-settings-subheading
	{
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 17px;
	}

	.site-settings-subheading strong
	{
		display: block;
		font-size: 13px;
		font-weight: 800;
	}

	.site-settings-subheading span
	{
		display: block;
		margin-top: 3px;
		color: var(--bs-secondary-color);
		font-size: 11px;
		line-height: 1.45;
	}

	.site-information-fields
	{
		display: grid;
		gap: 16px;
	}

	.site-thumbnail-card
	{
		padding: 15px;
		border: 1px solid #ded9e2;
		border-radius: 11px;
		background: #faf9fc;
	}

	.site-thumbnail-dropzone
	{
		position: relative;
		display: block;
		overflow: hidden;
		aspect-ratio: 16 / 9;
		border: 1px solid #d8d3dc;
		border-radius: 9px;
		background: #0fa1dd;
		cursor: pointer;
	}

	.site-thumbnail-dropzone.is-dragging,
	.site-thumbnail-dropzone:focus-visible
	{
		box-shadow: 0 0 0 4px rgba(101, 66, 215, .18);
		outline: none;
	}

	.site-thumbnail-dropzone img
	{
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.site-thumbnail-overlay
	{
		position: absolute;
		inset: auto 12px 12px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 9px 11px;
		border: 1px solid rgba(255, 255, 255, .45);
		border-radius: 8px;
		color: #fff;
		background: rgba(27, 21, 32, .78);
		backdrop-filter: blur(7px);
		font-size: 11px;
	}

	.site-thumbnail-overlay strong
	{
		display: block;
		font-size: 12px;
	}

	.site-thumbnail-actions
	{
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-top: 13px;
	}

	.site-thumbnail-file-name
	{
		min-width: 0;
		overflow: hidden;
		color: var(--bs-secondary-color);
		font-size: 11px;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.site-thumbnail-buttons
	{
		display: flex;
		flex: 0 0 auto;
		gap: 7px;
	}

	.site-typography-settings-layout
	{
		grid-column: 1 / -1;
		padding-top: 25px;
		border-top: 1px solid #ddd9e0;
	}

	.site-typography-heading-copy
	{
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.site-typography-heading-icon
	{
		display: inline-grid;
		place-items: center;
		width: 34px;
		height: 34px;
		flex: 0 0 auto;
		border: 1px solid #e0d9e9;
		border-radius: 9px;
		color: var(--ph-theme-primary);
		background: rgba(101, 66, 215, .08);
	}

	.site-settings-subheading .site-typography-heading-icon
	{
		display: inline-grid;
		margin-top: 0;
		font-size: inherit;
		line-height: normal;
	}

	.site-typography-heading-icon i
	{
		display: block;
		width: 1em;
		font-size: 16px;
		line-height: 1;
		text-align: center;
	}

	.site-typography-controls
	{
		display: grid;
		grid-template-columns: minmax(280px, 1fr) minmax(240px, 330px);
		gap: 16px;
		margin-bottom: 17px;
	}

	.site-typography-size-unit
	{
		max-width: 92px;
	}

	.site-typography-field-help
	{
		margin: 6px 0 0;
		color: var(--bs-secondary-color);
		font-size: 11px;
	}

	.site-typography-preview
	{
		overflow: hidden;
		border: 1px solid #ded9e2;
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 14px 36px rgba(42, 33, 54, .045);
	}

	.site-typography-preview-header
	{
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 18px;
		padding: 15px 17px;
		border-bottom: 1px solid #ebe7ed;
		background: #fcfbfd;
	}

	.site-typography-preview-title
	{
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
	}

	.site-typography-preview-icon
	{
		display: inline-grid;
		place-items: center;
		width: 34px;
		height: 34px;
		flex: 0 0 auto;
		border: 1px solid #e0d9e9;
		border-radius: 9px;
		color: var(--ph-theme-primary);
		background: rgba(101, 66, 215, .08);
	}

	.site-typography-preview-icon i
	{
		display: block;
		width: 1em;
		font-size: 15px;
		line-height: 1;
		text-align: center;
	}

	.site-typography-preview-title strong
	{
		display: block;
		font-size: 13px;
		font-weight: 800;
	}

	.site-typography-preview-title > div > span
	{
		display: block;
		margin-top: 2px;
		color: var(--bs-secondary-color);
		font-size: 11px;
	}

	.site-typography-preview-actions
	{
		display: flex;
		align-items: center;
		gap: 9px;
	}

	.site-typography-preview-meta
	{
		display: inline-flex;
		align-items: center;
		min-height: 30px;
		padding: 5px 10px;
		border: 1px solid #ded8e5;
		border-radius: 999px;
		color: #504757;
		background: #fff;
		font-size: 11px;
		font-weight: 800;
		white-space: nowrap;
	}

	.site-typography-preview-reset
	{
		display: inline-grid;
		place-items: center;
		width: 32px;
		height: 32px;
		padding: 0;
		border: 1px solid #dcd6e1;
		border-radius: 8px;
		color: #5e5664;
		background: #fff;
		transition: border-color .15s ease, color .15s ease, background .15s ease;
	}

	.site-typography-preview-reset:hover
	{
		border-color: #bfb4ca;
		color: var(--ph-theme-primary);
		background: rgba(101, 66, 215, .04);
	}

	.site-typography-preview-canvas
	{
		display: grid;
		grid-template-columns: minmax(0, 1fr) 148px;
		gap: 22px;
		align-items: stretch;
		padding: 22px;
		background: linear-gradient(135deg, rgba(101, 66, 215, .035), transparent 55%), #fff;
		font-family: var(--site-typography-font-family);
		font-size: var(--site-typography-font-size);
	}

	.site-typography-preview-copy
	{
		min-width: 0;
		padding: 3px 0;
	}

	.site-typography-preview-eyebrow
	{
		margin: 0 0 .7em;
		color: var(--ph-theme-primary);
		font-size: .72em;
		font-weight: 900;
		letter-spacing: .09em;
		text-transform: uppercase;
	}

	.site-typography-preview-copy h6
	{
		margin: 0;
		color: #1e1a22;
		font-family: inherit;
		font-size: 1.72em;
		font-weight: 800;
		letter-spacing: -.025em;
		line-height: 1.22;
	}

	.site-typography-preview-copy > p:not(.site-typography-preview-eyebrow)
	{
		margin: .85em 0 0;
		color: #645d69;
		font-family: inherit;
		font-size: 1em;
		line-height: 1.65;
	}

	.site-typography-preview-navigation
	{
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .55em;
		margin-top: 1.2em;
	}

	.site-typography-preview-navigation span,
	.site-typography-preview-navigation button
	{
		min-height: 2.45em;
		padding: .55em .85em;
		border: 1px solid #e1dce5;
		border-radius: .62em;
		color: #38313e;
		background: #fff;
		font-family: inherit;
		font-size: .86em;
		font-weight: 700;
	}

	.site-typography-preview-navigation span:first-child
	{
		border-color: #d7cff1;
		color: var(--ph-theme-primary);
		background: rgba(101, 66, 215, .08);
	}

	.site-typography-preview-navigation button
	{
		border-color: var(--ph-theme-primary);
		color: #fff;
		background: var(--ph-theme-primary);
	}

	.site-typography-preview-glyph
	{
		display: grid;
		place-items: center;
		min-height: 160px;
		padding: 16px;
		border: 1px solid #e3dee7;
		border-radius: 11px;
		color: #29232e;
		background: #faf9fc;
		text-align: center;
	}

	.site-typography-preview-glyph strong
	{
		display: block;
		font-family: inherit;
		font-size: 4em;
		font-weight: 800;
		letter-spacing: -.08em;
		line-height: .95;
	}

	.site-typography-preview-glyph span
	{
		display: block;
		margin-top: 12px;
		color: var(--bs-secondary-color);
		font-family: inherit;
		font-size: .75em;
		font-weight: 700;
		letter-spacing: .04em;
	}

	@media (max-width: 991.98px)
	{
		.site-information-grid
		{
			grid-template-columns: 1fr;
		}

		.site-typography-settings-layout
		{
			grid-column: auto;
		}

	}

	@media (max-width: 767.98px)
	{
		.site-typography-controls
		{
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 575.98px)
	{
		.site-settings-subheading,
		.site-thumbnail-actions
		{
			align-items: flex-start;
			flex-direction: column;
		}

		.site-thumbnail-buttons
		{
			width: 100%;
		}

		.site-thumbnail-buttons .btn
		{
			flex: 1;
		}

		.site-typography-preview-header
		{
			align-items: flex-start;
			flex-direction: column;
		}

		.site-typography-preview-actions
		{
			width: 100%;
			justify-content: space-between;
		}

		.site-typography-preview-canvas
		{
			grid-template-columns: 1fr;
			padding: 18px;
		}

	}
	</style>
<?php $__env->stopPush(); ?>

<?php $__env->startSection('content'); ?>
	<div>
		<div class="mb-3">
			<?php echo e(Breadcrumbs::render('awesome_admin.config')); ?>

		</div>

		<div class="ph-content rounded p-3 mb-3">
			<div class="row g-3">
				<div class="col-md-6 d-flex align-items-center">
					<h4 class="mb-0"><?php echo e(t('Site Settings')); ?></h4>
				</div>
			</div>
		</div>

		<div id="ph-app-site-config">
			<div class="ph-fetch-listdata" id="ph-form-config-data" data-url="<?php echo e(url('awesome_admin/config/listdata')); ?>">
				<form action="<?php echo e(route('cms.admin.awesome_admin.config.update')); ?>" method="post" ref="formHTML"
					@submit.prevent="submitData" @input="siteConfigDirty = true" @change="siteConfigDirty = true">
					
					<div class="ph-notice" v-cloak>
						<div aria-live="polite" aria-atomic="true" class="position-relative">
							<div class="toast-container position-fixed top-0 end-0 p-3">
								<div :class="'toast ph-notice-toast ph-callout-no-border '+responseStatus" role="alert" aria-live="assertive" aria-atomic="true" data-bs-autohide="false">
									<div :class="'toast-header '+responseStatus+' pe-3 pt-3 pb-1 border-0'">
										<strong class="toast-header-title toast-header-icon me-auto">Notice</strong>
										<small>just now</small>
										<button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close" style="margin-right: calc(-.1 * var(--bs-toast-padding-x));"></button>
									</div>
								
									<div class="toast-body p-3 text-start">
										<div v-if="isArrayMessageAfterSubmit == 1">
											<ul class="ps-3 m-0">
												<li v-for="(item, index) in responseMessageAfterSubmit">
													{{ item[0] }}
												</li>
											</ul>
										</div>

										<div v-else>
											{{ responseMessageAfterSubmit }}
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					<?php
						$siteThumbnailName = filled($data->site_thumbnail) ? $data->site_thumbnail : 'aruna_card_1200.jpg';
						$siteThumbnailUrl = filled($data->site_thumbnail) && Storage::exists('public/thumbnail/'.$data->site_thumbnail)
							? asset('storage/thumbnail/'.$data->site_thumbnail)
							: asset('assets/images/aruna_card_1200.jpg');
					?>

					<fieldset class="m-0 p-0 border-0" :disabled="siteLogo.submitting">
					<div id="generalSettingsSection" class="ph-content rounded p-4 mb-4">
						<div class="border-bottom pb-3 mb-4">
							<h5><i class="fas fa-cog fa-fw me-1"></i> <?php echo e(t('General Settings')); ?></h5>
						</div>

						<div id="siteInformationLayout" class="site-information-grid">
							<section aria-labelledby="siteInformationTitle">
								<div class="site-settings-subheading">
									<div>
										<strong id="siteInformationTitle"><?php echo e(t('Site Information')); ?></strong>
										<span><?php echo e(t('Identity and metadata shown across the website.')); ?></span>
									</div>
								</div>

								<div class="site-information-fields">
									<div>
											<label class="form-label"><?php echo e(t('Site Name')); ?></label>
											<input type="text" name="site_name" ref="siteName" class="form-control font-size-inherit" value="<?php echo e($data->site_name); ?>" v-on:input="updateSiteLogoName($event)">
									</div>

									<div>
											<label class="form-label"><?php echo e(t('Site Slogan')); ?></label>
											<input type="text" name="site_slogan" class="form-control font-size-inherit" value="<?php echo e($data->site_slogan); ?>">
									</div>

									<div>
											<label class="form-label"><?php echo e(t('Site Keyword')); ?></label>
											<input type="text" name="site_keyword" class="form-control font-size-inherit" value="<?php echo e($data->site_keyword); ?>">
									</div>

									<div>
											<label class="form-label"><?php echo e(t('Site Description')); ?></label>
											<textarea name="site_description" class="form-control font-size-inherit" rows="3"><?php echo e($data->site_description); ?></textarea>
									</div>
								</div>
							</section>

							<section id="siteThumbnailCard" ref="siteThumbnailSettings" data-thumbnail-url="<?php echo e($siteThumbnailUrl); ?>" data-thumbnail-name="<?php echo e($siteThumbnailName); ?>" aria-labelledby="siteThumbnailTitle">
								<div class="site-settings-subheading">
									<div>
										<strong id="siteThumbnailTitle"><?php echo e(t('Site Thumbnail')); ?></strong>
										<span><?php echo e(t('Used for social sharing and content previews.')); ?></span>
									</div>
								</div>

								<div class="site-thumbnail-card">
									<input id="siteThumbnailInput" ref="siteThumbnailInput" type="file" name="file" accept="image/png,image/jpeg,image/webp" hidden v-on:change="handleSiteThumbnailInput($event)">
									<div id="siteThumbnailDropzone" class="site-thumbnail-dropzone" :class="{'is-dragging': siteThumbnail.isDragging}" role="button" tabindex="0" aria-controls="siteThumbnailInput" v-on:click="chooseSiteThumbnail" v-on:keydown.enter.prevent="chooseSiteThumbnail" v-on:keydown.space.prevent="chooseSiteThumbnail" v-on:dragenter.prevent="siteThumbnail.isDragging = true" v-on:dragover.prevent="siteThumbnail.isDragging = true" v-on:dragleave.prevent="siteThumbnail.isDragging = false" v-on:drop.prevent.stop="handleSiteThumbnailDrop($event)">
										<img id="siteThumbnailPreview" :src="siteThumbnail.src || '<?php echo e($siteThumbnailUrl); ?>'" alt="<?php echo e(t('Site thumbnail preview')); ?>">
										<span class="site-thumbnail-overlay">
											<span><strong><?php echo e(t('Change thumbnail')); ?></strong><?php echo e(t('Click or drop an image here')); ?></span>
											<i class="far fa-image fa-lg" aria-hidden="true"></i>
										</span>
									</div>

									<div class="site-thumbnail-actions">
										<span id="siteThumbnailFileName" class="site-thumbnail-file-name">{{ siteThumbnail.name }} · {{ siteThumbnail.isNew ? 'Ready to upload' : 'Current image' }}</span>
										<div class="site-thumbnail-buttons">
											<button id="chooseSiteThumbnail" type="button" class="btn btn-outline-secondary btn-sm font-size-inherit" v-on:click="chooseSiteThumbnail"><i class="far fa-folder-open me-1"></i> <?php echo e(t('Browse')); ?></button>
											<button id="resetSiteThumbnail" type="button" class="btn btn-outline-secondary btn-sm font-size-inherit" v-on:click="resetSiteThumbnailPreview"><i class="far fa-undo me-1"></i> <?php echo e(t('Reset')); ?></button>
										</div>
									</div>
								</div>
							</section>

							<section id="typographySettingsLayout" class="site-typography-settings-layout" aria-labelledby="typographySettingsTitle">
								<div class="site-settings-subheading">
									<div class="site-typography-heading-copy">
										<span class="site-typography-heading-icon"><i class="fas fa-font-case" aria-hidden="true"></i></span>
										<div>
											<strong id="typographySettingsTitle"><?php echo e(t('Typography Settings')); ?></strong>
											<span><?php echo e(t('Choose the default font family and base size for Arunika Aurora.')); ?></span>
										</div>
									</div>
									<span class="badge rounded-pill text-bg-light border"><i class="far fa-eye me-1"></i> <?php echo e(t('Live preview')); ?></span>
								</div>

								<div class="site-typography-controls">
									<div class="ph-fetch-listdata-font" data-url="<?php echo e(url('awesome_admin/config/listdata/fonts')); ?>">
											<label class="form-label"><?php echo e(t('Font Family')); ?></label>

											<v-select label="name" :reduce="name => name.code" v-model="responseData.font_family" :options="responseDataFont" :components="{Deselect}">
												<template #open-indicator="{ attributes }">
													<span v-bind="attributes"><i class="fal fa-angle-down fa-lg mx-1" style="font-size: 1.5rem;vertical-align: top;"></i></span>
												</template>

												<template #selected-option="{ name, data }">
													<span :style="'font-family: '+name+''">{{ name }}</span>
												</template>

												<template #option="{ data, name }">
													<span :style="'font-family: '+name+''">{{ name }}</span>
												</template>

												<template #no-options="{ search, searching, loading }">
													<div class="px-3 py-2 text-center">Data not found.</div>
												</template>
											</v-select>

											<input type="hidden" name="font_family" class="form-control font-size-inherit" :value="responseData.font_family">
										<p class="site-typography-field-help"><?php echo e(t('Select a font family to preview it below.')); ?></p>
									</div>

									<div>
											<label class="form-label"><?php echo e(t('Font Size')); ?></label>
											<div class="input-group">
												<input type="number" name="font_size" class="form-control font-size-inherit" aria-label="<?php echo e(t('Font size value')); ?>" v-model.number="responseData.font_size" :min="siteTypographyFontSizeLimits(responseData.font_size_unit).min" :max="siteTypographyFontSizeLimits(responseData.font_size_unit).max" :step="siteTypographyFontSizeLimits(responseData.font_size_unit).step">
												<select name="font_size_unit" class="form-select font-size-inherit site-typography-size-unit" aria-label="<?php echo e(t('Font size unit')); ?>" v-model="responseData.font_size_unit" v-on:change="handleSiteTypographyUnitChange">
													<option value="px">px</option>
													<option value="em">em</option>
													<option value="rem">rem</option>
												</select>
											</div>
											<p class="site-typography-field-help"><?php echo e(t('Default 14px. Unit changes preserve the same visual size.')); ?></p>
									</div>
								</div>

								<article id="siteTypographyPreview" class="site-typography-preview" aria-labelledby="siteTypographyPreviewTitle" :style="siteTypographyPreviewStyle()">
												<header class="site-typography-preview-header">
													<div class="site-typography-preview-title">
														<div>
															<strong id="siteTypographyPreviewTitle"><?php echo e(t('Typography Preview')); ?></strong>
															<span><?php echo e(t('Font family and size update automatically.')); ?></span>
														</div>
													</div>

													<div class="site-typography-preview-actions">
														<span class="site-typography-preview-meta" aria-live="polite">{{ siteTypographyMeta() }}</span>
														<button type="button" class="site-typography-preview-reset" title="<?php echo e(t('Reset preview')); ?>" aria-label="<?php echo e(t('Reset typography preview')); ?>" v-on:click="resetSiteTypographyPreview">
															<i class="fas fa-undo-alt" aria-hidden="true"></i>
														</button>
													</div>
												</header>

												<div class="site-typography-preview-canvas">
													<div class="site-typography-preview-copy">
														<p class="site-typography-preview-eyebrow">Arunika Aurora typography</p>
														<h6><?php echo e(t('Simple, beautiful, and comfortable to read.')); ?></h6>
														<p><?php echo e(t('Preview how headings, body text, navigation labels, and interface actions feel together before saving the global site typography.')); ?></p>

														<nav class="site-typography-preview-navigation" aria-label="<?php echo e(t('Typography preview navigation')); ?>">
															<span><?php echo e(t('Dashboard')); ?></span>
															<span><?php echo e(t('Articles')); ?></span>
															<span><?php echo e(t('Messages')); ?></span>
															<button type="button"><?php echo e(t('Read more')); ?></button>
														</nav>
													</div>

													<div class="site-typography-preview-glyph" aria-hidden="true">
														<div>
															<strong>Aa</strong>
															<span>0123456789</span>
														</div>
													</div>
												</div>
											</article>
							</section>
						</div>
					</div>

					<?php echo $__env->make('awesome_admin.sidebar_branding_settings', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>
					<?php echo $__env->make('awesome_admin.frontend_branding_settings', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>

					<div class="ph-content rounded p-4 mb-4">
						<div class="border-bottom pb-3 mb-4">
							<h5><i class="fas fa-shield fa-fw me-1"></i> <?php echo e(t('Privacy & Security Settings')); ?></h5>
						</div>

						<div>
							<div class="row g-5">
								<div class="col-lg-6">
									<div class="row g-3">
										<div class="col-12">
											<label class="form-label"><?php echo e(t('Management Menu Version')); ?></label>

											<div class="input-group">
												<select name="management_menu" class="form-select font-size-inherit" aria-label="Default select example">
													<option selected><?php echo e(t('Select Version')); ?></option>
													<option value="v1" <?php if($data->management_menu == 'v1'): ?> selected <?php endif; ?>><?php echo e(t('Management Menu v1')); ?></option>
													<option value="v2" <?php if($data->management_menu == 'v2'): ?> selected <?php endif; ?>><?php echo e(t('Management Menu v2')); ?></option>
												</select>

												<button class="btn btn-outline-secondary" type="button" data-bs-toggle="modal" data-bs-target="#informationManagementMenuModal"><i class="fas fa-info-circle fa-fw fa-lg"></i></button>
											</div>

											<!-- Management Menu Modal -->
											<div class="modal fade" id="informationManagementMenuModal" tabindex="-1" aria-labelledby="informationManagementMenuModalLabel" aria-hidden="true">
												<div class="modal-dialog ph-modal-dialog modal-dialog-centered modal-dialog-scrollable">
													<div class="modal-content">
														<div class="modal-header">
															<h1 class="modal-title fs-5" id="informationManagementMenuModalLabel"><i class="fas fa-info-circle fa-fw fa-lg me-1"></i> <?php echo e(t('Information')); ?></h1>
															<a href="javascript:void(0)" class="text-secondary ms-auto" data-bs-dismiss="modal" aria-label="Close"><i class="fal fa-times-circle fs-4"></i></a>
														</div>

														<div class="modal-body">
															<div class="bg-body-secondary p-3 rounded">
																<div class="mb-4">
																	<h6><?php echo e(t('Management Menu v1')); ?></h6>
																	<p><?php echo e(t('Management Menu v1 uses the built-in feature of Spatie Laravel Permission, where permissions must be assigned to Roles first for Menus and Users.')); ?></p>
																</div>

																<div>
																	<h6><?php echo e(t('Management Menu v2')); ?></h6>
																	<p><?php echo e(t('Management Menu v2 is a custom feature that allows permissions to be directly assigned to the menu when creating a Role.')); ?></p>
																</div>
															</div>
														</div>
													</div>
												</div>
											</div>

										</div>

										<div class="col-12">
											<label class="form-label"><?php echo e(t('Site Registration Settings')); ?></label>

											<select name="signup_closed" class="form-select font-size-inherit" aria-label="Default select example">
												<option selected><?php echo e(t('Select')); ?></option>
												<option value="0" <?php if($data->signup_closed == 0): ?> selected <?php endif; ?>>Open - Accepting new members</option>
												<option value="1" <?php if($data->signup_closed == 1): ?> selected <?php endif; ?>>Close - Not accepting new members</option>
											</select>
										</div>

										<div class="col-12">
											<label class="form-label"><?php echo e(t('Site Maintenance Settings')); ?></label>

											<select name="offline_mode" class="form-select font-size-inherit" aria-label="Default select example" v-on:change="offlineReasonForm($event)">
												<option selected><?php echo e(t('Select')); ?></option>
												<option value="0" <?php if($data->offline_mode == 0): ?> selected <?php endif; ?>>Active</option>
												<option value="1" <?php if($data->offline_mode == 1): ?> selected <?php endif; ?>>Inactive</option>
											</select>

											<div class="ph-box-offline-reason">
												<div class="mt-3">
													<label class="form-label"><?php echo e(t('Offline Reason')); ?></label>
													<textarea name="offline_reason" rows="5" placeholder="Offline Reason" class="form-control font-size-inherit" :disabled="showForm.offlineReasonForm == true ? false : true"><?php echo e($data->offline_reason); ?></textarea>
												</div>
											</div>
										</div>

										
									</div>
								</div>

								<div class="col-lg-6">
									<div class="row g-3">
										<div class="col-12">
											<label class="form-label"><?php echo e(t('Time Rate Limit Global in Second')); ?></label>

											<input type="text" name="time_ratelimit_global" class="form-control" placeholder="<?php echo e(t('Please input time in second')); ?>" v-on:keypress="inputOnlyNumber" value="<?php echo e($data->time_ratelimit_global); ?>" aria-label="Text input for time rate limit global in second">

											<div id="rateLimitLoginHelpBlock" class="form-text">
												<?php echo e(t('You can set time in second for duration rate limit')); ?>

											</div>
										</div>

										<div class="col-12">
											<label class="form-label"><?php echo e(t('Enable Rate Limit Login')); ?></label>

											<div class="input-group">
												<div class="input-group-text">
													<input name="enable_ratelimit_login" class="form-check-input mt-0" type="checkbox" id="checkEnableRateLimitLogin" <?php if($data->enable_ratelimit_login == 0): ?> checked <?php endif; ?> aria-label="Checkbox for enable rate limit login">
												
													<label class="form-check-label font-size-normal ms-2" for="checkEnableRateLimitLogin">
														<?php echo e(t('Enable')); ?>

													</label>
												</div>
	
												<input type="text" name="amount_ratelimit_login" class="form-control" placeholder="<?php echo e(t('Please input integer 10-999 or until 3 digits')); ?>" v-on:keypress="inputOnlyNumber" value="<?php echo e($data->amount_ratelimit_login); ?>" aria-label="Text input with checkbox and type integer, etc. 10-99">
											</div>

											<div id="rateLimitLoginHelpBlock" class="form-text">
												<?php echo e(t('You can limit login requests per IP Address per minute if a user fails to login')); ?>

											</div>
										</div>

										<div class="col-12">
											<label class="form-label"><?php echo e(t('Enable Rate Limit Signup')); ?></label>

											<div class="input-group">
												<div class="input-group-text">
													<input name="enable_ratelimit_signup" class="form-check-input mt-0" type="checkbox" value="" id="checkEnableRateLimitSignup" <?php if($data->enable_ratelimit_signup == 0): ?> checked <?php endif; ?> aria-label="Checkbox for enable rate limit signup">
												
													<label class="form-check-label font-size-normal ms-2" for="checkEnableRateLimitSignup">
														<?php echo e(t('Enable')); ?>

													</label>
												</div>
	
												<input type="text" name="amount_ratelimit_signup" class="form-control" placeholder="<?php echo e(t('Please input integer 10-999 or until 3 digits')); ?>" v-on:keypress="inputOnlyNumber" value="<?php echo e($data->amount_ratelimit_signup); ?>" aria-label="Text input with checkbox and type integer, etc. 10-99">
											</div>

											<div id="rateLimitSignupHelpBlock" class="form-text">
												<?php echo e(t('You can limit signup requests per IP Address per minute if a user fails to login')); ?>

											</div>
										</div>

										<div class="col-12">
											<div class="border-top pt-3">
												<label for="site-device-login-limit" class="form-label">
													<i class="fas fa-laptop me-1" aria-hidden="true"></i><?php echo e(t('Maximum signed-in devices per account')); ?>

												</label>
												<div class="input-group">
													<input id="site-device-login-limit" class="form-control font-size-inherit" name="device_login_limit"
														type="number" min="1" max="<?php echo e(\App\Services\Account\LoginDeviceLimit::MAXIMUM); ?>" step="1" inputmode="numeric" required
														aria-describedby="site-device-login-limit-help" value="<?php echo e(old('device_login_limit', $data->device_login_limit ?? \App\Services\Account\LoginDeviceLimit::DEFAULT)); ?>">
													<span class="input-group-text"><?php echo e(t('active sessions')); ?></span>
												</div>
												<div id="site-device-login-limit-help" class="form-text">
													<?php echo e(t('Site default for accounts using the shared limit. Browser and app sessions count together.')); ?>

												</div>
												<a class="d-inline-block mt-2" href="<?php echo e(route('cms.admin.awesome_admin.user')); ?>">
													<?php echo e(t('Manage per-account limits')); ?> <i class="fas fa-arrow-right ms-1" aria-hidden="true"></i>
												</a>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					<div class="ph-content rounded p-4">
						<div class="border-bottom pb-3 mb-4">
							<h5><i class="fas fa-user-lock fa-fw me-1"></i> <?php echo e(t('reCAPTCHA Settings')); ?></h5>
						</div>

						<div>
							<div class="row g-5">
								<div class="col-lg-6">
									<div class="row g-3">
										<div class="col-12">
											<label class="form-label"><?php echo e(t('reCAPTCHA Site Key')); ?></label>
											<input type="text" name="recaptcha_site_key" class="form-control font-size-inherit" placeholder="<?php echo e(t('Please input reCAPTCHA Site Key')); ?>" value="<?php echo e($data->recaptcha_site_key); ?>">
										</div>

										<div class="col-12">
											<label class="form-label"><?php echo e(t('reCAPTCHA Secret Key')); ?></label>
											<input type="text" name="recaptcha_secret_key" class="form-control font-size-inherit" placeholder="<?php echo e(t('Please input reCAPTCHA Secret Key')); ?>" value="<?php echo e($data->recaptcha_secret_key); ?>">
										</div>
										
									</div>
								</div>

								<div class="col-lg-6">
									<div class="row g-3">

										<div class="col-12">
											<label class="form-label"><?php echo e(t('Enable reCAPTCHA Login')); ?></label>

											<select name="enable_recaptcha_signin" class="form-select font-size-inherit" aria-label="Select enable reCAPTCHA signin">
												<option selected><?php echo e(t('Select')); ?></option>
												<option value="0" <?php if($data->enable_recaptcha_signin == 0): ?> selected <?php endif; ?>>Active</option>
												<option value="1" <?php if($data->enable_recaptcha_signin == 1): ?> selected <?php endif; ?>>Inactive</option>
											</select>

											<div id="enableRECAPTCHASigninHelpBlock" class="form-text">
												<?php echo e(t('You must setup reCAPTCHA key first before activate this option')); ?>

											</div>
										</div>

										<div class="col-12">
											<label class="form-label"><?php echo e(t('Enable reCAPTCHA Signup')); ?></label>

											<select name="enable_recaptcha_signup" class="form-select font-size-inherit" aria-label="Select enable reCAPTCHA signup">
												<option selected><?php echo e(t('Select')); ?></option>
												<option value="0" <?php if($data->enable_recaptcha_signup == 0): ?> selected <?php endif; ?>>Active</option>
												<option value="1" <?php if($data->enable_recaptcha_signup == 1): ?> selected <?php endif; ?>>Inactive</option>
											</select>

											<div id="enableRECAPTCHASignupHelpBlock" class="form-text">
												<?php echo e(t('You must setup reCAPTCHA key first before activate this option')); ?>

											</div>
										</div>
									</div>
								</div>

							</div>
						</div>
					</div>
					</fieldset>

					<footer class="ph-content rounded px-4 py-3 d-flex align-items-center justify-content-between flex-wrap gap-2" v-cloak>
						<p class="mb-0 text-body-secondary" role="status">
							<span v-if="siteLogo.submitting"><?php echo e(t('Menyimpan…')); ?></span>
							<span v-else-if="siteConfigDirty || frontendBrandingDirty || siteLogo.editing || siteThumbnail.isNew"><?php echo e(t('Perubahan belum disimpan')); ?></span>
							<span v-else-if="siteConfigSaved"><?php echo e(t('Perubahan tersimpan')); ?></span>
						</p>
						<div class="d-flex flex-wrap gap-2 ms-auto">
							<button id="cancelSiteConfig" type="button" class="btn btn-outline-secondary font-size-inherit"
								:disabled="siteLogo.submitting" v-on:click="cancelSiteConfig"><?php echo e(t('Batal')); ?></button>
							<button id="saveSiteConfig" type="submit" class="btn ph-btn-theme btn-submit-data font-size-inherit"
								:disabled="!responseData || siteLogo.submitting || siteConfigArtworkLoading"><?php echo e(t('Simpan perubahan')); ?></button>
						</div>
					</footer>
				</form>
			</div>
		</div>
	</div>
<?php $__env->stopSection(); ?>

<?php if (! $__env->hasRenderedOnce('4adaf066-22bc-49c6-a1ac-f7894003e59f')): $__env->markAsRenderedOnce('4adaf066-22bc-49c6-a1ac-f7894003e59f');
$__env->startPush('js'); ?>
	<script src="<?php echo e(url('assets/js/vue3/manage_config/vueV3-manage-config-2026.js?v=').time()); ?>"></script>
<?php $__env->stopPush(); endif; ?>

<?php echo $__env->make('themes.'.custom_theme('cms'), array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/awesome_admin/awesome_admin_config.blade.php ENDPATH**/ ?>