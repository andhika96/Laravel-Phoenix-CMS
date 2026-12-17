<div class="row g-3">
	<div class="col-md-6 form-group">
		<label class="form-label" :for="'sideName'+item.key">{{ t('Sidemenu Name') }}</label>
		<input :id="'sideName'+item.key" type="text" class="form-control font-size-inherit" v-model.trim="item.sidemenu_name" maxlength="60" required>
	</div>

	@foreach ($editing ? ['link', 'type'] : ['type', 'link'] as $field)
		@if ($field === 'type')
			<div class="{{ $editing ? 'col-12' : 'col-md-6' }} form-group">
				<label class="form-label" :for="'sideType'+item.key">{{ t('Sidemenu Type') }}</label>
				<select :id="'sideType'+item.key" class="form-select font-size-inherit" v-model="item.sidemenu_type" @change="item.sidemenu_link = ''" required>
					<option value="">{{ t('Select Sidemenu Type') }}</option>
					<option value="page">{{ t('Page') }}</option>
					<option value="custom">{{ t('Custom') }}</option>
				</select>
			</div>
		@else
			<div class="{{ $editing ? 'col-md-6' : 'col-12' }} form-group">
				<label class="form-label" :for="'sideLink'+item.key">{{ t('Sidemenu Link') }}</label>
				<select :id="'sideLink'+item.key" v-if="item.sidemenu_type === 'page'" class="form-select font-size-inherit" v-model="item.sidemenu_link" @change="selectSidemenuLink(item, $event)" required>
					<option value="">{{ t('Select') }}</option>
					@foreach ($pages as $page)
						<option value="{{ $page }}" data-name="{{ $page === '/' ? 'Home' : str($page)->afterLast('/')->headline() }}">{{ $page }}</option>
					@endforeach
				</select>
				<input :id="'sideLink'+item.key" v-else type="text" class="form-control font-size-inherit" v-model.trim="item.sidemenu_link" maxlength="2048" required>
			</div>
		@endif
	@endforeach

	<div class="col-12 form-group">
		<label class="form-label" :for="'sideIconType'+item.key">{{ t('Sidemenu Icon Type') }}</label>
		<select :id="'sideIconType'+item.key" class="form-select font-size-inherit" v-model="item.sidemenu_icon_type" @change="item.icon = null">
			<option value="none">{{ t('None') }}</option>
			<option value="upload_file">{{ t('Upload File') }}</option>
			<option value="custom_input">{{ t('Input Custom Icon') }}</option>
		</select>
	</div>

	<div v-if="item.sidemenu_icon_type === 'upload_file'" class="col-12 form-group">
		<label class="form-label" :for="'sideIcon'+item.key">{{ t('Upload Sidemenu Icon') }}</label>
		<div class="input-group">
			<input :id="'sideIcon'+item.key" type="file" class="form-control font-size-inherit" accept="image/png,image/jpeg" :required="!item.icon_url && !item.icon" @change="item.icon = $event.target.files[0]">
			<a v-if="item.icon_url && !item.icon" :href="item.icon_url" class="btn btn-outline-secondary font-size-inherit" target="_blank" rel="noopener">{{ t('View image') }}</a>
		</div>
		<small v-if="item.icon">@{{ item.icon.name }}</small>
	</div>

	<div v-if="item.sidemenu_icon_type === 'custom_input'" class="col-12 form-group">
		<label class="form-label" :for="'sideIconCustom'+item.key">{{ t('Sidemenu Icon') }}</label>
		<menu-icon-picker :input-id="'sideIconCustom'+item.key" v-model="item.sidemenu_icon_custom" required></menu-icon-picker>
	</div>

	<div class="col-12 form-group">
		<label class="form-label" :for="'sideDescription'+item.key">{{ t('Description') }}</label>
		<textarea :id="'sideDescription'+item.key" v-model.trim="item.sidemenu_description" maxlength="255" class="form-control font-size-inherit" rows="4"></textarea>
	</div>

	<div class="col-12 form-group">
		<label class="form-label" :for="'sideStyle'+item.key">{{ t('Button Style') }}</label>
		<select :id="'sideStyle'+item.key" v-model="item.style" class="form-select font-size-inherit">
			<option value="solid">{{ t('Solid') }}</option>
			<option value="outline">{{ t('Outline') }}</option>
			<option value="link">{{ t('Text link') }}</option>
		</select>
	</div>
	<div class="col-12 d-flex flex-wrap gap-4">
		<label class="form-check form-switch mb-0"><input type="checkbox" class="form-check-input" v-model="item.active"> {{ t('Active') }}</label>
		<label class="form-check mb-0"><input type="checkbox" class="form-check-input" v-model="item.new_tab"> {{ t('Open in new tab') }}</label>
	</div>
</div>
