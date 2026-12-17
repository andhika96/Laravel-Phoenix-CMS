@extends('themes.'.custom_theme('cms'))

@section('title')
	{{ t('Manage Frontend Sidemenus') }}
@endsection

@section('content')
	<div id="ph-app-manage-menu">
		@include('components.notice-toast')

		<div class="mb-3">
			{{ Breadcrumbs::render('awesome_admin.menu.fe.sidemenu') }}
		</div>

		<div class="ph-content rounded p-3 mb-3">
			<div class="row g-3">
				<div class="col-md-6 d-flex align-items-center">
					<h4 class="mb-0">{{ t('Manage Frontend Sidemenus') }}</h4>
				</div>
				<div class="col-md-6 text-md-end">
					<a href="{{ route('cms.admin.awesome_admin.header_navigation') }}?tab=layout#sidemenus" target="_blank" rel="noopener">
						{{ t('Header Navigation') }} <i class="far fa-external-link ms-1"></i>
					</a>
				</div>
			</div>
		</div>

		<div class="row g-4" v-cloak>
			<div class="col-md-6">
				<div class="ph-content rounded p-4" id="ph-form-manage-menu">
					<div class="h5 border-bottom pb-3 mb-4">
						<i class="fad fa-list-ul fa-fw me-1"></i> {{ t('Sidemenu List') }}
						<span class="float-end fw-normal small text-body-secondary">@{{ responseDataSidemenu.length }} / 2</span>
					</div>
					<form ref="formHTML" method="post" action="{{ route('cms.admin.awesome_admin.menu.fe.update_sidemenu') }}" @submit.prevent="submitData('save')" novalidate>
						@csrf
						<fieldset :disabled="loading">
							<div v-if="!responseDataSidemenu.length" class="border rounded text-center text-danger p-3 mb-3">{{ t('No Menu') }}</div>
							<draggable v-else class="list-group list-group-flush mb-3" v-model="responseDataSidemenu" item-key="key" handle=".drag-handle" :animation="200" :disabled="loading">
								<template #item="{ element: item, index }">
									<div class="list-group-item list-group-item-menu p-0" :class="expanded === item.key ? 'button-collapse' : 'button-collapsed'">
										<div class="px-2" style="padding: var(--bs-list-group-item-padding-y) var(--bs-list-group-item-padding-x);">
											<div class="row g-1">
												<div class="col-12 col-lg-6 mb-3 mb-lg-0 d-flex align-items-center">
													<button type="button" class="drag-handle border-0 bg-transparent text-body p-0 me-1 font-size-inherit" :disabled="responseDataSidemenu.length < 2" @click="responseDataSidemenu.reverse()" aria-label="{{ t('Change order') }}">
														<i class="fas fa-arrows-alt-v fa-fw"></i>
													</button> |
													<span class="ms-2 text-break">
														<img v-if="item.sidemenu_icon_type === 'upload_file' && item.icon_url" :src="item.icon_url" class="img-fluid me-1" width="20" alt="">
														<menu-icon-preview v-if="item.sidemenu_icon_type === 'custom_input'" :markup="item.sidemenu_icon_custom"></menu-icon-preview>
														@{{ item.sidemenu_name }}
														<small v-if="!item.active" class="text-body-secondary">({{ t('Inactive') }})</small>
													</span>
												</div>
												<div class="col-12 col-lg-6 d-flex align-items-center justify-content-end">
													<button type="button" class="btn btn-link text-danger font-size-inherit text-nowrap" @click="collapseSidemenu(item)" :aria-expanded="expanded === item.key" :aria-controls="'collapseHeaderMenu'+item.key">{{ t('View detail') }}</button> |
													<button type="button" class="btn btn-link text-danger font-size-inherit" @click="openDeleteModal(item)">{{ t('Remove') }}</button>
												</div>
											</div>
										</div>
										<div class="collapse ph-content" :id="'collapseHeaderMenu'+item.key">
											<div class="border-top mx-3 py-3">
												@include('awesome_admin.menu.frontend.awesome_admin_sidemenu_fields_fe', ['editing' => true])
											</div>
										</div>
									</div>
								</template>
							</draggable>
						</fieldset>
						<div class="text-end">
							@include('awesome_admin.menu.frontend.awesome_admin_sidemenu_submit_fe', ['action' => 'save', 'label' => 'Save'])
						</div>
					</form>
				</div>
			</div>

			<div class="col-md-6">
				<div class="ph-content rounded p-4">
					<div class="h5 border-bottom pb-3 mb-4"><i class="fad fa-plus fa-fw me-1"></i> {{ t('Add Sidemenu') }}</div>
					<div v-if="responseDataSidemenu.length >= 2" class="form-text mt-0" role="status">
						<i class="far fa-info-circle me-1" aria-hidden="true"></i>
						{{ t('Both sidemenu slots are in use. Remove one to add another.') }}
					</div>
					<form v-else-if="responseNewDataSidemenu" ref="formHTMLCreateNewSidemenu" @submit.prevent="submitData('create')" novalidate>
						<fieldset :disabled="loading">
							<div v-for="item in [responseNewDataSidemenu]" :key="item.key">
								@include('awesome_admin.menu.frontend.awesome_admin_sidemenu_fields_fe', ['editing' => false])
							</div>
						</fieldset>
						<div class="text-end mt-3">
							@include('awesome_admin.menu.frontend.awesome_admin_sidemenu_submit_fe', ['action' => 'create', 'label' => 'Create'])
						</div>
					</form>
				</div>
			</div>
		</div>

		<Teleport to="body">
			<div class="modal ph-modal-delete fade" id="modalDeleteSidemenu" ref="deleteModal" tabindex="-1" aria-labelledby="deleteSidemenuTitle" aria-hidden="true">
				<div class="modal-dialog ph-modal-dialog modal-dialog-centered">
					<form class="modal-content" @submit.prevent="submitData('delete')">
						<div class="modal-body pt-5 px-5 text-center">
							<div class="mb-4"><i class="fad fa-trash-alt fs-1 text-danger"></i></div>
							<div class="h5" id="deleteSidemenuTitle">{{ t('Delete Data') }}</div>
							<div>{{ t('Do you really want to delete this sidemenu?') }} <strong class="text-break">@{{ pendingDelete?.sidemenu_name }}</strong><br>{{ t('This process cannot be undone.') }}</div>
						</div>
						<div class="modal-footer pb-5 justify-content-center border-0 gap-2">
							<button type="button" class="btn btn-secondary font-size-inherit" data-bs-dismiss="modal" :disabled="loading">{{ t('No, keep it') }}</button>
							@include('awesome_admin.menu.frontend.awesome_admin_sidemenu_submit_fe', ['action' => 'delete', 'label' => 'Yes, Delete'])
						</div>
					</form>
				</div>
			</div>
		</Teleport>
	</div>
	@include('awesome_admin.menu.icon_library')
@endsection

@pushonce('js')
	<script>
		window.frontendSidemenu = {{ Illuminate\Support\Js::from(['items' => $items, 'version' => $version]) }};
	</script>
	<script src="{{ url('assets/js/vue3/manage_menu/fe/vueV3-manage-frontend-sidemenu-2026.js?v=').time() }}"></script>
@endpushonce
