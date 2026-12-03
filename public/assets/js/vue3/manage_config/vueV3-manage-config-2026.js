const ALLOWED_LOGO_UNITS = ['%', 'px', 'em', 'rem', 'pt'];
const ALLOWED_LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const DEFAULT_LOGO_WIDTH_PX = 34;
const MAX_LOGO_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_FONT_SIZE_UNITS = ['px', 'em', 'rem'];
const DEFAULT_FONT_FAMILY_CODE = 'nunito';
const DEFAULT_FONT_FAMILY = 'Nunito';
const DEFAULT_FONT_SIZE = 14;
const DEFAULT_FONT_SIZE_UNIT = 'px';
const ROOT_FONT_SIZE_PX = 16;
const SITE_BRANDING_FIELDS = { icon: 'site_logo', logo: 'site_brand_logo' };

function siteBrandingArtwork(saved = {})
{
	return {
		name: saved.name || '',
		src: saved.src || '',
		width: saved.width ?? 100,
		unit: saved.unit || '%',
		details: saved.name ? 'File tersimpan' : 'Digunakan sampai file kustom dipilih',
		file: null,
		remove: false,
		error: '',
		version: 0,
		loading: false,
		naturalWidth: 0,
		naturalHeight: 0,
	};
}

function frontendLogoWidths(saved = {})
{
	return Object.fromEntries(['desktop', 'tablet', 'mobile'].map(device => {
		const profile = saved[device];
		return [device, profile?.value == null ? { value: 100, unit: '%' } : { ...profile }];
	}));
}

const SiteConfigVue3 = createApp(
{
	data() 
	{
		return {
			responseData: '',
			responseDataFont: '',
			responseMessage: '',
			responseMessageFont: '',
			responseMessageAfterSubmit: '',
			siteConfigDirty: false,
			siteConfigSaved: false,
			responseStatus: '',
			responseStatusFont: '',
			isArrayMessageAfterSubmit: 0,
			showForm:
			{
				offlineReasonForm: false
			},
			siteLogo:
			{
				mode: 'name',
				savedMode: null,
				iconLayout: 'with-name',
				gap: 10,
				assets: { icon: siteBrandingArtwork(), logo: siteBrandingArtwork() },
				defaultSrc: '',
				isDragging: false,
				isCollapsed: false,
				editing: false,
				submitting: false,
				previewWidth: null,
				siteName: 'LaraPhoenix CMS',
			},
			frontendBranding:
			{
				mode: 'name',
				saved: { mode: 'name', siteName: 'LaraPhoenix CMS', logo: {}, widths: frontendLogoWidths() },
				artwork: siteBrandingArtwork(),
				widths: frontendLogoWidths(),
				device: 'desktop',
			},
			siteTypography:
			{
				activeUnit: DEFAULT_FONT_SIZE_UNIT
			},
			siteThumbnail:
			{
				src: '',
				defaultSrc: '',
				name: '',
				defaultName: '',
				isDragging: false,
				isNew: false,
				objectUrl: ''
			},
			fontFamilySelected: '',
			Deselect: h('span', { class: 'fal fa-times fa-lg' }),
		}
	},
	components:
	{
		vSelect: window["vue-select"]
	},
	computed:
	{
		siteConfigArtworkLoading()
		{
			return this.frontendBranding.artwork.loading ||
				Object.values(this.siteLogo.assets).some(artwork => artwork.loading);
		},
		frontendBrandingChangedWidths()
		{
			const { saved, widths } = this.frontendBranding;
			return Object.entries(widths).filter(([device, profile]) =>
				profile.value !== saved.widths[device].value || profile.unit !== saved.widths[device].unit);
		},
		frontendBrandingDirty()
		{
			const { mode, saved, artwork } = this.frontendBranding;
			return mode !== saved.mode || Boolean(artwork.file) || artwork.remove || this.frontendBrandingChangedWidths.length > 0;
		},
		frontendBrandingPreviewLogo()
		{
			return this.frontendBranding.mode === 'logo' ? this.frontendBranding.artwork.src : '';
		},
		frontendBrandingPreviewWidthStyle()
		{
			const { artwork, device, widths } = this.frontendBranding;
			const profile = widths[device];
			const width = this.siteLogoWidthValue({ width: profile.value, unit: profile.unit });
			let cssWidth = width + profile.unit;
			if (profile.unit === '%' || profile.value === '')
			{
				cssWidth = width === 100 || !artwork.naturalWidth ? 'auto' : (artwork.naturalWidth * (width / 100)) + 'px';
			}
			return {
				'--ph-frontend-logo-width': cssWidth,
				'--ph-frontend-logo-aspect': artwork.naturalWidth / artwork.naturalHeight || null,
			};
		},
		frontendBrandingDeviceLabel()
		{
			return { desktop: '1440 px', tablet: '820 px', mobile: '430 px' }[this.frontendBranding.device];
		},
		siteBrandingAsset()
		{
			return this.siteLogo.assets[this.siteLogo.mode];
		},
		siteBrandingDisplay()
		{
			const { mode, iconLayout, isCollapsed } = this.siteLogo;
			if (mode === 'icon') return isCollapsed || iconLayout === 'only' ? 'icon' : 'icon-name';
			return isCollapsed ? 'initial' : mode;
		},
		siteBrandingInitial()
		{
			return (Array.from(this.siteLogo.siteName)[0] || '').toUpperCase();
		},
		siteBrandingDisplayLabel()
		{
			return {
				name: 'Nama situs',
				logo: 'Logo saja',
				icon: 'Ikon saja',
				'icon-name': 'Ikon + nama situs',
				initial: 'Inisial ' + this.siteBrandingInitial,
			}[this.siteBrandingDisplay];
		},
		siteBrandingWidthReadout()
		{
			const artwork = this.siteBrandingAsset;
			if (!artwork) return '';
			const setting = this.siteLogoWidthValue(artwork) + artwork.unit;
			if (this.siteLogo.isCollapsed)
			{
				return setting + (this.siteLogo.mode === 'icon' ? ' · 28 px otomatis saat Collapsed' : ' · Tampil saat Expanded');
			}
			return setting + ' · ' + (this.siteLogo.previewWidth === null
				? this.siteLogoCssWidth(artwork)
				: this.siteLogo.previewWidth + ' px') + ' di preview';
		},
	},
	methods:
	{
		submitData: async function()
		{
			if (!this.responseData || this.siteLogo.submitting || this.siteConfigArtworkLoading) return;

			const form = this.$refs.formHTML;
			const formData = new FormData(form);
			this.appendSiteBrandingFormData(formData);
			this.appendFrontendBrandingFormData(formData);
			this.siteLogo.submitting = true;
			this.siteConfigSaved = false;

			try
			{
				const { data } = await axios({
					url: form.action,
					method: form.method,
					data: formData,
					headers: {
						Accept: 'application/json',
						'X-Requested-With': 'XMLHttpRequest',
						'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
					},
				});

				const saved = data.status === 'success';
				if (saved)
				{
					this.applySiteTypographySettings();
					this.commitSiteThumbnailPreview();
					if (data.branding) this.loadSiteBranding(data.branding);
					if (data.frontendBranding) this.loadFrontendBranding(data.frontendBranding);
					this.siteConfigDirty = false;
					this.siteConfigSaved = true;
				}

				this.showSiteConfigNotice(saved, data.message);
				if (saved && data.redirect_url)
				{
					window.setTimeout(() => window.location.assign(data.redirect_url), 500);
				}
			}
			catch (error)
			{
				const response = error.response?.data;
				this.showSiteConfigNotice(false, response?.errors ?? response?.message ?? error.message);
			}
			finally
			{
				this.siteLogo.submitting = false;
			}
		},
		showSiteConfigNotice: function(saved, message)
		{
			this.responseStatus = saved ? 'ph-callout-success' : 'ph-callout-danger';
			this.responseMessageAfterSubmit = message;
			this.isArrayMessageAfterSubmit = message && typeof message === 'object' ? 1 : 0;
			this.$nextTick(() => {
				bootstrap.Toast.getOrCreateInstance(this.$refs.formHTML.querySelector('.ph-notice-toast')).show();
			});
		},
		cancelSiteConfig: function()
		{
			window.location.reload();
		},
		listData: async function()
		{
			if (document.querySelector(".ph-fetch-listdata") !== null &&
				document.querySelector(".ph-fetch-listdata").getAttribute("data-url") !== null) 
			{
				const url = document.querySelector(".ph-fetch-listdata").getAttribute("data-url");
				
				await axios.get(url)
				.then(response => 
				{
					this.responseData 		= response.data.data;
					this.responseStatus 	= response.data.status;
					this.responseMessage 	= response.data.message;
					this.initSiteTypographySettings();

					if (this.responseData.offline_mode == 0)
					{
						this.showForm.offlineReasonForm = true;
					}

					console.log(this.responseData.id);
				})
				.catch(function (error) 
				{
					this.responseStatus = response.data.status;
					this.responseMessage = response.data.message;

					// console.log(error.response);
				})
				.finally(() => 
				{
					// Empty
				});
			}
		},
		listDataFont: async function()
		{
			if (document.querySelector(".ph-fetch-listdata-font") !== null &&
				document.querySelector(".ph-fetch-listdata-font").getAttribute("data-url") !== null) 
			{
				const url = document.querySelector(".ph-fetch-listdata-font").getAttribute("data-url");
				
				await axios.get(url)
				.then(response => 
				{
					this.responseDataFont 		= response.data.data;
					this.responseStatusFont 	= response.data.status;
					this.responseMessageFont 	= response.data.message;

					// console.log(this.responseData);
				})
				.catch(function (error) 
				{
					this.responseStatusFont = response.data.status;
					this.responseMessageFont = response.data.message;

					// console.log(error.response);
				})
				.finally(() => 
				{
					// Empty
				});
			}
		},
		loadToastComplete: function()
		{
			// We detect element HTML with class ph-notice in page if there is form with Toast notice
			// we using this because Toast Bootstrap using Vue JS Code to get status Toast, failed or success
			// so default ph-notice is display none and then display block to prevent unrendered element HTML from first open page
			window.setTimeout(function() 
			{	
				if (document.querySelector(".ph-notice") !== null) 
				{
					if (getComputedStyle(document.querySelector('.ph-notice'), null).display == 'none') 
					{
						document.querySelector(".ph-notice").style.display = 'block';

						// console.log('Function loaded');
					}
				}
			}, 1);
		},
		offlineReasonForm: function(event)
		{
			if (event.target.value == 0)
			{
				this.showForm.offlineReasonForm = true;
			}
			else
			{
				this.showForm.offlineReasonForm = false;
			}
		},
		inputOnlyNumber: function(event)
		{
			let charCode = (event.which) ? event.which : event.keyCode;

			if (charCode > 31 && (charCode < 48 || charCode > 57))
			{
				return event.preventDefault();

				// console.log('Pressed');
			}
			else
			{
				if (event.target.textLength == 3)
				{
					// console.log(event.target.textLength);

					return event.preventDefault();
				}

				return true;			
			}
		},
		initSiteTypographySettings: function()
		{
			if (this.responseData === '' || this.responseData === null)
			{
				return;
			}

			this.responseData.font_family = this.responseData.font_family || DEFAULT_FONT_FAMILY_CODE;
			this.responseData.font_size_unit = ALLOWED_FONT_SIZE_UNITS.includes(this.responseData.font_size_unit)
				? this.responseData.font_size_unit
				: DEFAULT_FONT_SIZE_UNIT;
			this.responseData.font_size = this.siteTypographyFontSize(this.responseData.font_size_unit);
			this.siteTypography.activeUnit = this.responseData.font_size_unit;
		},
		siteTypographyFontSizeLimits: function(unit)
		{
			return unit === 'px'
				? { min: 8, max: 72, step: 1 }
				: { min: .5, max: 4.5, step: .001 };
		},
		siteTypographyRootFontSize: function()
		{
			let value = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);

			return Number.isFinite(value) && value > 0 ? value : ROOT_FONT_SIZE_PX;
		},
		siteTypographyFontSize: function(unit)
		{
			let selectedUnit = ALLOWED_FONT_SIZE_UNITS.includes(unit) ? unit : DEFAULT_FONT_SIZE_UNIT;
			let limits = this.siteTypographyFontSizeLimits(selectedUnit);
			let value = Number.parseFloat(this.responseData.font_size);

			if ( ! Number.isFinite(value))
			{
				value = selectedUnit === 'px' ? DEFAULT_FONT_SIZE : DEFAULT_FONT_SIZE / this.siteTypographyRootFontSize();
			}

			return Math.min(limits.max, Math.max(limits.min, value));
		},
		siteTypographyFontFamily: function()
		{
			let fontFamilyCode = this.responseData.font_family || DEFAULT_FONT_FAMILY_CODE;
			let fontOption = Array.isArray(this.responseDataFont)
				? this.responseDataFont.find((item) => item.code === fontFamilyCode)
				: null;

			if (fontOption !== null && fontOption !== undefined)
			{
				return fontOption.name;
			}

			return fontFamilyCode
				.replaceAll('_', ' ')
				.replace(/\b\w/g, (character) => character.toUpperCase()) || DEFAULT_FONT_FAMILY;
		},
		siteTypographyPreviewStyle: function()
		{
			let unit = ALLOWED_FONT_SIZE_UNITS.includes(this.responseData.font_size_unit)
				? this.responseData.font_size_unit
				: DEFAULT_FONT_SIZE_UNIT;

			return {
				'--site-typography-font-family': '"'+this.siteTypographyFontFamily()+'", sans-serif',
				'--site-typography-font-size': this.siteTypographyFontSize(unit)+unit
			};
		},
		siteTypographyMeta: function()
		{
			let unit = ALLOWED_FONT_SIZE_UNITS.includes(this.responseData.font_size_unit)
				? this.responseData.font_size_unit
				: DEFAULT_FONT_SIZE_UNIT;
			let value = Number(this.siteTypographyFontSize(unit).toFixed(3));

			return this.siteTypographyFontFamily()+' · '+value+unit;
		},
		handleSiteTypographyUnitChange: function()
		{
			let oldUnit = ALLOWED_FONT_SIZE_UNITS.includes(this.siteTypography.activeUnit)
				? this.siteTypography.activeUnit
				: DEFAULT_FONT_SIZE_UNIT;
			let newUnit = ALLOWED_FONT_SIZE_UNITS.includes(this.responseData.font_size_unit)
				? this.responseData.font_size_unit
				: DEFAULT_FONT_SIZE_UNIT;
			let oldValue = this.siteTypographyFontSize(oldUnit);
			let rootFontSize = this.siteTypographyRootFontSize();
			let sizeInPixels = oldUnit === 'px' ? oldValue : oldValue * rootFontSize;
			let convertedValue = newUnit === 'px' ? sizeInPixels : sizeInPixels / rootFontSize;
			let limits = this.siteTypographyFontSizeLimits(newUnit);

			convertedValue = Math.min(limits.max, Math.max(limits.min, convertedValue));
			this.responseData.font_size = Number(convertedValue.toFixed(newUnit === 'px' ? 2 : 3));
			this.responseData.font_size_unit = newUnit;
			this.siteTypography.activeUnit = newUnit;
		},
		resetSiteTypographyPreview: function()
		{
			this.responseData.font_family = DEFAULT_FONT_FAMILY_CODE;
			this.responseData.font_size = DEFAULT_FONT_SIZE;
			this.responseData.font_size_unit = DEFAULT_FONT_SIZE_UNIT;
			this.siteTypography.activeUnit = DEFAULT_FONT_SIZE_UNIT;
		},
		applySiteTypographySettings: function()
		{
			if (this.responseData === '' || this.responseData === null)
			{
				return;
			}

			let unit = ALLOWED_FONT_SIZE_UNITS.includes(this.responseData.font_size_unit)
				? this.responseData.font_size_unit
				: DEFAULT_FONT_SIZE_UNIT;
			let fontFamilyCode = this.responseData.font_family || DEFAULT_FONT_FAMILY_CODE;
			let fontFamily = this.siteTypographyFontFamily();
			let stylesheet = document.getElementById('arunikaActiveFontStylesheet');

			document.documentElement.style.setProperty('--ph-font-family', '"'+fontFamily+'", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif');
			document.documentElement.style.setProperty('--ph-font-size', this.siteTypographyFontSize(unit)+unit);

			if (stylesheet !== null && stylesheet.dataset.fontBaseUrl !== undefined)
			{
				let fontBaseUrl = stylesheet.dataset.fontBaseUrl.replace(/\/$/, '');
				stylesheet.href = fontBaseUrl+'/'+encodeURIComponent(fontFamilyCode)+'/fonts.css?v='+Date.now();
			}
		},
		initSiteThumbnailSettings: function()
		{
			if (this.$refs.siteThumbnailSettings === undefined)
			{
				return;
			}

			this.siteThumbnail.defaultSrc = this.$refs.siteThumbnailSettings.dataset.thumbnailUrl;
			this.siteThumbnail.defaultName = this.$refs.siteThumbnailSettings.dataset.thumbnailName;
			this.siteThumbnail.src = this.siteThumbnail.defaultSrc;
			this.siteThumbnail.name = this.siteThumbnail.defaultName;
		},
		chooseSiteThumbnail: function()
		{
			this.$refs.siteThumbnailInput.click();
		},
		handleSiteThumbnailInput: function(event)
		{
			this.setSiteThumbnailPreview(event.target.files[0]);
		},
		handleSiteThumbnailDrop: function(event)
		{
			this.siteThumbnail.isDragging = false;

			if (event.dataTransfer.files.length === 0)
			{
				return;
			}

			this.$refs.siteThumbnailInput.files = event.dataTransfer.files;
			this.setSiteThumbnailPreview(event.dataTransfer.files[0]);
		},
		setSiteThumbnailPreview: function(file)
		{
			if (file === undefined || ! ALLOWED_LOGO_TYPES.includes(file.type) || file.size > MAX_LOGO_FILE_SIZE)
			{
				this.responseStatus = 'ph-callout-danger';
				this.responseMessageAfterSubmit = 'Choose a PNG, JPG, or WebP image with maximum file size 5 MB.';
				this.isArrayMessageAfterSubmit = 0;
				return;
			}

			this.revokeSiteThumbnailObjectUrl();
			this.siteThumbnail.objectUrl = URL.createObjectURL(file);
			this.siteThumbnail.src = this.siteThumbnail.objectUrl;
			this.siteThumbnail.name = file.name;
			this.siteThumbnail.isNew = true;
		},
		resetSiteThumbnailPreview: function()
		{
			this.revokeSiteThumbnailObjectUrl();
			this.$refs.siteThumbnailInput.value = '';
			this.siteThumbnail.src = this.siteThumbnail.defaultSrc;
			this.siteThumbnail.name = this.siteThumbnail.defaultName;
			this.siteThumbnail.isNew = false;
		},
		commitSiteThumbnailPreview: function()
		{
			if ( ! this.siteThumbnail.isNew)
			{
				return;
			}

			this.siteThumbnail.defaultSrc = this.siteThumbnail.src;
			this.siteThumbnail.defaultName = this.siteThumbnail.name;
			this.siteThumbnail.isNew = false;
		},
		revokeSiteThumbnailObjectUrl: function()
		{
			if (this.siteThumbnail.objectUrl !== '')
			{
				URL.revokeObjectURL(this.siteThumbnail.objectUrl);
				this.siteThumbnail.objectUrl = '';
			}
		},
		initSiteLogoSettings: function()
		{
			const settings = this.$refs.siteLogoSettings;
			if (!settings) return;

			this.loadSiteBranding(JSON.parse(settings.dataset.branding));
			const previewImage = this.$refs.siteBrandingPreviewImage;
			if (previewImage)
			{
				new ResizeObserver(() => this.measureSiteBrandingWidth()).observe(previewImage);
			}
		},
		loadSiteBranding: function(saved)
		{
			for (const mode of Object.keys(SITE_BRANDING_FIELDS))
			{
				this.releaseSiteLogo(this.siteLogo.assets[mode]);
				this.siteLogo.assets[mode] = siteBrandingArtwork(saved.assets[mode]);
			}

			this.siteLogo.savedMode = saved.mode;
			this.siteLogo.mode = saved.mode || (saved.assets.icon.name ? 'icon' : 'name');
			this.siteLogo.iconLayout = saved.iconLayout;
			this.siteLogo.gap = saved.gap;
			this.siteLogo.defaultSrc = saved.defaultSrc;
			this.siteLogo.siteName = this.$refs.siteName.value.trim() || saved.siteName;
			this.siteLogo.editing = false;
			this.renderLiveSiteLogo();
		},
		appendSiteBrandingFormData: function(formData)
		{
			for (const mode of Object.keys(SITE_BRANDING_FIELDS))
			{
				formData.delete(SITE_BRANDING_FIELDS[mode]);
			}
			for (const field of ['site_branding_type', 'site_branding_icon_layout', 'site_branding_gap'])
			{
				formData.delete(field);
			}

			// Saving another settings section must not opt a legacy sidebar into the new layout.
			if (!this.siteLogo.savedMode && !this.siteLogo.editing) return;

			formData.set('site_branding_type', this.siteLogo.mode);
			formData.set('site_branding_icon_layout', this.siteLogo.iconLayout);
			formData.set('site_branding_gap', this.siteBrandingGap());
			for (const [mode, field] of Object.entries(SITE_BRANDING_FIELDS))
			{
				const artwork = this.siteLogo.assets[mode];
				formData.set(field + '_width_value', this.siteLogoWidthValue(artwork));
				formData.set(field + '_width_unit', artwork.unit);
				if (artwork.file) formData.set(field, artwork.file);
				if (artwork.remove) formData.set('remove_' + field, '1');
			}
		},
		logoWidthMaxForUnit: function(unit)
		{
			return unit === '%' ? 100 : 500;
		},
		siteLogoWidthValue: function(artwork)
		{
			const value = Number.parseFloat(artwork.width);
			return Number.isFinite(value) ? Math.min(this.logoWidthMaxForUnit(artwork.unit), Math.max(1, value)) : 100;
		},
		siteLogoCssWidth: function(artwork = this.siteBrandingAsset)
		{
			if (!artwork) return '34px';
			const value = this.siteLogoWidthValue(artwork);
			const unit = ALLOWED_LOGO_UNITS.includes(artwork.unit) ? artwork.unit : '%';
			return unit === '%' ? Number((DEFAULT_LOGO_WIDTH_PX * value / 100).toFixed(2)) + 'px' : value + unit;
		},
		normalizeSiteLogoWidth: function()
		{
			this.siteBrandingAsset.width = this.siteLogoWidthValue(this.siteBrandingAsset);
			this.editSiteBranding();
		},
		siteBrandingGap: function()
		{
			const gap = Number.parseFloat(this.siteLogo.gap);
			return Number.isFinite(gap) ? Math.min(32, Math.max(0, Math.round(gap))) : 10;
		},
		normalizeSiteBrandingGap: function()
		{
			this.siteLogo.gap = this.siteBrandingGap();
			this.editSiteBranding();
		},
		editSiteBranding: function()
		{
			this.siteLogo.editing = true;
			this.renderLiveSiteLogo();
			this.$nextTick(() => this.measureSiteBrandingWidth());
		},
		chooseSiteLogo: function()
		{
			const input = this.siteLogo.mode === 'logo' ? this.$refs.siteBrandLogoInput : this.$refs.siteIconInput;
			input.click();
		},
		handleSiteLogoInput: function(event, mode)
		{
			const file = event.target.files[0];
			event.target.value = '';
			if (file) this.applySiteLogoFile(file, mode);
		},
		handleSiteLogoDrop: function(event)
		{
			this.siteLogo.isDragging = false;
			const file = event.dataTransfer.files[0];
			if (file) this.applySiteLogoFile(file, this.siteLogo.mode);
		},
		applySiteLogoFile: async function(file, mode)
		{
			if (await this.prepareSiteBrandingFile(file, this.siteLogo.assets[mode])) this.editSiteBranding();
		},
		prepareSiteBrandingFile: async function(file, artwork)
		{
			const version = ++artwork.version;
			artwork.loading = false;
			if (!ALLOWED_LOGO_TYPES.includes(file.type) || file.size > MAX_LOGO_FILE_SIZE)
			{
				artwork.error = file.size > MAX_LOGO_FILE_SIZE ? 'Ukuran file melebihi 5 MB.' : 'Gunakan gambar PNG, JPG, atau WebP.';
				return false;
			}

			artwork.error = '';
			artwork.loading = true;
			const source = URL.createObjectURL(file);
			const image = new Image();
			image.src = source;
			try
			{
				await image.decode();
			}
			catch
			{
				URL.revokeObjectURL(source);
				if (artwork.version === version)
				{
					artwork.loading = false;
					artwork.error = 'Gambar tidak bisa dibuka. Coba pilih file lain.';
				}
				return false;
			}
			if (artwork.version !== version)
			{
				URL.revokeObjectURL(source);
				return false;
			}

			this.releaseSiteLogo(artwork);
			artwork.loading = false;
			artwork.file = file;
			artwork.remove = false;
			artwork.name = file.name;
			artwork.src = source;
			artwork.naturalWidth = image.naturalWidth;
			artwork.naturalHeight = image.naturalHeight;
			artwork.details = Math.max(1, Math.round(file.size / 1024)) + ' KB · ' +
				image.naturalWidth + ' × ' + image.naturalHeight + ' px · Siap diunggah';
			return true;
		},
		removeSiteLogo: function()
		{
			const artwork = this.siteBrandingAsset;
			artwork.version++;
			this.releaseSiteLogo(artwork);
			artwork.loading = false;
			artwork.src = '';
			artwork.name = '';
			artwork.file = null;
			artwork.remove = true;
			artwork.error = '';
			artwork.details = 'Digunakan sampai file kustom dipilih';
			this.editSiteBranding();
			this.$nextTick(() => document.getElementById('chooseSiteLogo')?.focus());
		},
		updateSiteLogoName: function(event)
		{
			this.siteLogo.siteName = event.target.value.trim() || 'LaraPhoenix CMS';
			this.renderLiveSiteLogo();
		},
		loadFrontendBranding: function(saved)
		{
			const branding = this.frontendBranding;
			const artwork = siteBrandingArtwork(saved.logo);
			if (artwork.src && artwork.src === branding.artwork.src)
			{
				artwork.naturalWidth = branding.artwork.naturalWidth;
				artwork.naturalHeight = branding.artwork.naturalHeight;
			}
			branding.artwork.version++;
			this.releaseSiteLogo(branding.artwork);
			branding.saved = { ...saved, widths: frontendLogoWidths(saved.widths) };
			branding.mode = saved.mode;
			branding.artwork = artwork;
			branding.widths = frontendLogoWidths(saved.widths);
		},
		normalizeFrontendLogoWidth: function(device)
		{
			const profile = this.frontendBranding.widths[device];
			if (profile.value === '' || profile.value === null)
			{
				profile.value = 100;
				profile.unit = '%';
				return;
			}

			const width = this.siteLogoWidthValue({ width: profile.value, unit: profile.unit });
			profile.value = Math.round(width * 100) / 100;
		},
		handleFrontendLogoInput: function(event)
		{
			const file = event.target.files[0];
			event.target.value = '';
			if (file) this.prepareSiteBrandingFile(file, this.frontendBranding.artwork);
		},
		measureFrontendLogo: function(event)
		{
			const image = event.target;
			const artwork = this.frontendBranding.artwork;
			if (image.getAttribute('src') !== artwork.src) return;

			artwork.naturalWidth = image.naturalWidth;
			artwork.naturalHeight = image.naturalHeight;
		},
		removeFrontendLogo: function()
		{
			const branding = this.frontendBranding;
			branding.artwork.version++;
			this.releaseSiteLogo(branding.artwork);
			branding.artwork = siteBrandingArtwork();
			branding.artwork.remove = Boolean(branding.saved.logo.name);
			this.$refs.chooseFrontendLogo.focus();
		},
		appendFrontendBrandingFormData: function(formData)
		{
			const branding = this.frontendBranding;
			formData.delete('frontend_branding_type');
			if (branding.mode !== branding.saved.mode) formData.set('frontend_branding_type', branding.mode);

			for (const device of Object.keys(branding.widths))
			{
				this.normalizeFrontendLogoWidth(device);
			}
			for (const [device, profile] of this.frontendBrandingChangedWidths)
			{
				formData.set('frontend_logo_widths[' + device + '][value]', profile.value);
				formData.set('frontend_logo_widths[' + device + '][unit]', profile.unit);
			}
			if (branding.artwork.file) formData.set('frontend_logo', branding.artwork.file);
			if (branding.artwork.remove) formData.set('remove_frontend_logo', '1');
		},
		measureSiteBrandingWidth: function()
		{
			const image = this.$refs.siteBrandingPreviewImage;
			if (!image) return;
			const { width, height } = image.getBoundingClientRect();
			const visibleWidth = image.naturalHeight ? Math.min(width, height * image.naturalWidth / image.naturalHeight) : width;
			this.siteLogo.previewWidth = width > 0 ? Number(visibleWidth.toFixed(2)) : null;
		},
		renderLiveSiteLogo: function()
		{
			const brand = document.querySelector('#sidebar > .ph-sidebar-logo-container[data-site-branding]');
			if (!brand) return;

			const mode = this.siteLogo.editing ? this.siteLogo.mode : this.siteLogo.savedMode;
			const artwork = this.siteLogo.assets[mode === 'logo' ? 'logo' : 'icon'];
			const image = brand.querySelector('.ph-app-logo-icon img');
			const source = mode === 'name' ? '' : artwork.src || (mode ? this.siteLogo.defaultSrc : '');
			brand.dataset.siteBranding = mode || '';
			brand.dataset.siteBrandingLayout = this.siteLogo.iconLayout;
			brand.classList.toggle('has-logo', Boolean(source));
			brand.style.setProperty('--ph-site-logo-width', this.siteLogoCssWidth(artwork));
			brand.style.setProperty('--ph-site-branding-gap', this.siteBrandingGap() + 'px');
			brand.setAttribute('aria-label', this.siteLogo.siteName);
			brand.querySelector('.ph-app-logo-text').textContent = this.siteLogo.siteName;
			brand.querySelector('.ph-app-logo-initial').textContent = this.siteBrandingInitial;
			image.alt = this.siteLogo.siteName;
			if (source) image.src = source;
			else image.removeAttribute('src');
		},
		releaseSiteLogo: function(artwork)
		{
			if (artwork.src.startsWith('blob:')) URL.revokeObjectURL(artwork.src);
		}
	},
	mounted()
	{
		this.listData();

		this.listDataFont();

		this.loadToastComplete();

		this.initSiteLogoSettings();

		const frontendSettings = this.$refs.frontendBrandingSettings;
		if (frontendSettings) this.loadFrontendBranding(JSON.parse(frontendSettings.dataset.branding));

		this.initSiteThumbnailSettings();

		window.setTimeout(function() 
		{
			if (document.querySelector(".ph-box-offline-reason") !== null) 
			{
				if (getComputedStyle(document.querySelector('.ph-box-offline-reason'), null).display == 'none') 
				{
					document.querySelector(".ph-box-offline-reason").style.display = 'block';
				}
			}
		}, 1);
	},
	beforeUnmount()
	{
		this.revokeSiteThumbnailObjectUrl();
		for (const artwork of [...Object.values(this.siteLogo.assets), this.frontendBranding.artwork])
		{
			artwork.version++;
			this.releaseSiteLogo(artwork);
		}
	}
}).mount('#ph-app-site-config');
