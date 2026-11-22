@extends('themes.'.custom_theme('cms'))

@section('title', t('Storage Settings'))

@pushonce('css')
    <link rel="stylesheet" href="{{ asset('__storage_preview/storage-preview.css') }}">
@endpushonce

@section('content')
    <div id="ph-app-storage-settings" class="storage-preview" data-layout="{{ $layout }}"
        data-storage="{{ json_encode($storage, JSON_THROW_ON_ERROR) }}"
        data-storage-url="{{ route('cms.admin.awesome_admin.storage.create') }}" v-cloak>
        @include('components.notice-toast')
        <div class="mb-3">{{ Breadcrumbs::render('awesome_admin.storage') }}</div>

        <header class="ph-content rounded storage-page-title">
            <h1>{{ t('Storage Settings') }}</h1>
            <button class="btn ph-btn-theme font-size-inherit" type="button" ref="addButton" v-on:click="openEditor(null, $event)" :disabled="busy !== null">
                <i class="fas fa-plus" aria-hidden="true"></i> Tambah profil
            </button>
        </header>

        @if ($layout === 'operations')
            <div class="storage-operations">
                <section class="ph-content rounded storage-content" aria-labelledby="storage-operation-title">
                    <h2 id="storage-operation-title">Koneksi aktif</h2>
                    @include('storage-preview::current-connection')
                    <p class="storage-help">File yang belum ada di koneksi aktif dicari di storage sebelumnya.</p>
                </section>
                <section class="ph-content rounded storage-content" aria-labelledby="storage-operation-profiles">
                    <div class="storage-toolbar">
                        <h2 id="storage-operation-profiles">Profil tersimpan</h2>
                        @include('storage-preview::search')
                    </div>
                    <ul class="storage-rows">
                        <li v-for="profile in visibleProfiles" :key="profile.id" :data-profile="profile.id">
                            @include('storage-preview::profile-name')
                            <div class="storage-row-state">
                                @include('storage-preview::profile-state')
                                <span class="storage-muted" v-text="profile.test ? testStatus(profile.test) : 'Belum dites'"></span>
                            </div>
                            @include('storage-preview::profile-actions')
                        </li>
                    </ul>
                    @include('storage-preview::empty')
                </section>
            </div>

        @elseif ($layout === 'cards')
            <section aria-labelledby="storage-cards-title">
                <div class="ph-content rounded storage-content storage-card-toolbar">
                    <div class="storage-toolbar">
                        <h2 id="storage-cards-title">Profil tersimpan</h2>
                        @include('storage-preview::search')
                    </div>
                    <div class="storage-inline-flow">
                        <span><i class="fas fa-database" aria-hidden="true"></i> <strong>Aktif</strong> @{{ storage.active.name }}</span>
                        <span><i class="fas fa-history" aria-hidden="true"></i> <strong>Sebelumnya</strong> @{{ storage.previous?.name || 'Belum ada' }}</span>
                    </div>
                </div>
                <ul class="storage-card-grid">
                    <li class="ph-content rounded storage-profile-card" v-for="profile in visibleProfiles" :key="profile.id"
                        :data-profile="profile.id" :class="{ 'storage-profile-card-active': profile.active }">
                        <div class="storage-card-heading">
                            @include('storage-preview::profile-name')
                            @include('storage-preview::profile-state')
                        </div>
                        <div class="storage-card-connection">
                            <span class="storage-muted">Tes koneksi</span>
                            <strong :class="profile.test ? (profile.test.passed ? 'text-success-emphasis' : 'text-danger-emphasis') : ''"
                                v-text="profile.test ? (profile.test.passed ? 'Lulus' : 'Gagal') : 'Belum dites'"></strong>
                            <span v-if="profile.test" class="storage-muted" v-text="testDate(profile.test)"></span>
                        </div>
                        @include('storage-preview::profile-actions')
                    </li>
                </ul>
                @include('storage-preview::empty')
            </section>

        @else
            <section class="ph-content rounded storage-content storage-tabs-page" aria-label="Pengelolaan storage">
                <div class="nav nav-tabs storage-nav" role="tablist" aria-label="Bagian pengaturan storage">
                    <button class="nav-link" id="storage-tab-active" type="button" role="tab" aria-controls="storage-pane-active"
                        :class="{ active: selectedTab === 'active' }" :aria-selected="selectedTab === 'active'" :tabindex="selectedTab === 'active' ? 0 : -1"
                        v-on:click="selectedTab = 'active'" v-on:keydown.left.prevent="changeTab()" v-on:keydown.right.prevent="changeTab()">
                        <i class="fas fa-database" aria-hidden="true"></i> Konfigurasi aktif
                    </button>
                    <button class="nav-link" id="storage-tab-profiles" type="button" role="tab" aria-controls="storage-pane-profiles"
                        :class="{ active: selectedTab === 'profiles' }" :aria-selected="selectedTab === 'profiles'" :tabindex="selectedTab === 'profiles' ? 0 : -1"
                        v-on:click="selectedTab = 'profiles'" v-on:keydown.left.prevent="changeTab()" v-on:keydown.right.prevent="changeTab()">
                        <i class="fas fa-list-ul" aria-hidden="true"></i> Profil tersimpan
                    </button>
                </div>
                <div id="storage-pane-active" role="tabpanel" aria-labelledby="storage-tab-active" v-show="selectedTab === 'active'">
                    <div class="storage-switch-grid">
                        <div class="storage-connection-pane">
                            <h2>Koneksi saat ini</h2>
                            @include('storage-preview::current-connection')
                        </div>
                        <section aria-labelledby="storage-select-title" class="storage-switch-pane">
                            <h2 id="storage-select-title">Ganti storage aktif</h2>
                            <label class="form-label" for="storage-candidate">Profil tujuan</label>
                            <select class="form-select" id="storage-candidate" v-model="candidateId" :disabled="busy !== null">
                                <option value="">Pilih profil</option>
                                <option v-for="profile in storage.profiles" :key="profile.id" :value="profile.id"
                                    :disabled="profile.active && !profile.pending" v-text="profile.name"></option>
                            </select>
                            <template v-if="candidateProfile">
                                <dl class="storage-switch-details">
                                    <div><dt>Lokasi</dt><dd v-text="candidateProfile.location"></dd></div>
                                    <div><dt>Tes koneksi</dt><dd v-text="candidateProfile.test ? testStatus(candidateProfile.test) : 'Belum dites'"></dd></div>
                                </dl>
                                <div class="storage-switch-actions">
                                    <button class="btn btn-outline-secondary" type="button" v-on:click="testConnection(candidateProfile)" :disabled="busy !== null">
                                        <span v-if="isTesting(candidateProfile)" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                        @{{ isTesting(candidateProfile) ? 'Menguji…' : 'Test Connection' }}
                                    </button>
                                    <button class="btn ph-btn-theme" type="button" v-on:click="openConfirmation('activate', candidateProfile, $event)"
                                        :disabled="!canActivate(candidateProfile) || busy !== null">Aktifkan profil</button>
                                </div>
                            </template>
                            <p class="storage-help">Saat profil tujuan aktif, koneksi saat ini menjadi storage sebelumnya.</p>
                        </section>
                    </div>
                </div>
                <div class="storage-pane-profiles" id="storage-pane-profiles" role="tabpanel" aria-labelledby="storage-tab-profiles" v-show="selectedTab === 'profiles'">
                    <div class="storage-toolbar">
                        <h2>Daftar profil storage</h2>
                        @include('storage-preview::search')
                    </div>
                    <table class="table align-middle storage-profile-table">
                        <thead>
                            <tr><th scope="col">Profil</th><th scope="col">Status</th><th scope="col">Tes koneksi</th><th scope="col" class="text-end">Aksi</th></tr>
                        </thead>
                        <tbody>
                            <tr v-for="profile in visibleProfiles" :key="profile.id" :data-profile="profile.id">
                                <th scope="row">@include('storage-preview::profile-name')</th>
                                <td>@include('storage-preview::profile-state')</td>
                                <td v-text="profile.test ? testStatus(profile.test) : 'Belum dites'"></td>
                                <td>@include('storage-preview::profile-actions')</td>
                            </tr>
                        </tbody>
                    </table>
                    @include('storage-preview::empty')
                </div>
            </section>
        @endif


        <teleport to="body">
            <div class="modal fade storage-dialog" ref="editorModal" :class="draft?.id ? 'ph-modal-update' : 'ph-modal-create'" tabindex="-1" aria-labelledby="storage-editor-title" aria-hidden="true">
                <div class="modal-dialog ph-modal-dialog modal-dialog-centered modal-dialog-scrollable">
                    <form class="modal-content" v-if="draft" v-on:submit.prevent="saveProfile" :aria-busy="busy?.action === 'save'">
                        <div class="modal-header">
                            <h5 class="modal-title" id="storage-editor-title" v-text="draft.id ? 'Edit profil storage' : 'Tambah profil storage'"></h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup" :disabled="busy !== null"></button>
                        </div>
                        <div class="modal-body">
                            <fieldset class="storage-fields" :disabled="busy !== null">
                                <div>
                                    <label class="form-label" for="storage-name">Nama profil</label>
                                    <input class="form-control" id="storage-name" ref="profileName" name="name" v-model.trim="draft.name" required maxlength="80">
                                </div>
                                <div>
                                    <label class="form-label" for="storage-driver">Tipe storage</label>
                                    <select class="form-select" id="storage-driver" v-model="draft.driver">
                                        <option value="local">Local Laravel</option>
                                        <option value="s3" v-if="draft.id !== 'local'">S3</option>
                                    </select>
                                </div>
                            </fieldset>
                            <fieldset class="storage-fields mt-3" v-if="draft.driver === 's3'" :disabled="busy !== null">
                                <div>
                                    <label class="form-label" for="storage-provider">Penyedia S3</label>
                                    <select class="form-select" id="storage-provider" v-model="draft.provider">
                                        <option v-for="(label, provider) in storage.providers" :key="provider" :value="provider" v-text="label"></option>
                                    </select>
                                </div>
                                <div>
                                    <label class="form-label" for="storage-bucket">Bucket</label>
                                    <input class="form-control" id="storage-bucket" v-model.trim="draft.bucket" required maxlength="63">
                                </div>
                                <div>
                                    <label class="form-label" for="storage-region">Region</label>
                                    <input class="form-control" id="storage-region" v-model.trim="draft.region" required maxlength="40">
                                </div>
                                <div>
                                    <label class="form-label" for="storage-prefix">Prefix</label>
                                    <input class="form-control" id="storage-prefix" v-model.trim="draft.root" maxlength="120">
                                </div>
                                <div>
                                    <label class="form-label" for="storage-access-key">Access key</label>
                                    <input class="form-control" type="password" id="storage-access-key" v-model="draft.access_key" autocomplete="new-password" maxlength="200" aria-describedby="storage-s3-help">
                                </div>
                                <div>
                                    <label class="form-label" for="storage-secret-key">Secret key</label>
                                    <input class="form-control" type="password" id="storage-secret-key" v-model="draft.secret_key" autocomplete="new-password" maxlength="250" aria-describedby="storage-s3-help">
                                </div>
                                <p class="storage-muted storage-form-note" id="storage-s3-help">
                                    Endpoint mengikuti konfigurasi server. @{{ draft.credentialsConfigured
                                        ? 'Kosongkan kedua key untuk memakai kredensial tersimpan pada bucket yang sama.'
                                        : 'Kosongkan kedua key untuk memakai kredensial server.' }}
                                </p>
                            </fieldset>
                            <p class="storage-muted mt-3 mb-0" v-else>
                                @{{ draft.location || 'Laravel menyediakan folder tersendiri untuk profil Local baru.' }}
                            </p>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary font-size-inherit" type="button" data-bs-dismiss="modal" :disabled="busy !== null">Batal</button>
                            <button class="btn ph-btn-theme btn-submit-data font-size-inherit" type="submit" :disabled="busy !== null">
                                <span v-if="busy?.action === 'save'" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                @{{ busy?.action === 'save' ? 'Menyimpan…' : 'Simpan profil' }}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <div class="modal fade storage-dialog" ref="confirmationModal" :class="confirmation?.action === 'remove' ? 'ph-modal-delete' : 'ph-modal-update'" tabindex="-1" aria-labelledby="storage-confirmation-title"
                aria-describedby="storage-confirmation-text" aria-hidden="true">
                <div class="modal-dialog ph-modal-dialog modal-dialog-centered">
                    <form class="modal-content" v-if="confirmation" v-on:submit.prevent="confirmChange">
                        <div class="modal-header">
                            <h5 class="modal-title" id="storage-confirmation-title" v-text="confirmation.action === 'activate' ? 'Aktifkan profil storage' : 'Hapus profil storage'"></h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup" :disabled="busy !== null"></button>
                        </div>
                        <div class="modal-body" id="storage-confirmation-text">
                            <p class="mb-0" v-if="confirmation.action === 'activate'"><strong>@{{ confirmation.profile.name }}</strong> akan dipakai untuk upload baru. Aset yang belum tersedia akan dicari di storage sebelumnya.</p>
                            <p class="mb-0" v-else>Hapus konfigurasi <strong>@{{ confirmation.profile.name }}</strong> dari daftar profil?</p>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary font-size-inherit" type="button" ref="cancelConfirmation" data-bs-dismiss="modal" :disabled="busy !== null">Batal</button>
                            <button class="btn btn-submit-data font-size-inherit" :class="confirmation.action === 'activate' ? 'ph-btn-theme' : 'btn-danger'" type="submit" :disabled="busy !== null">
                                <span v-if="busy" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                @{{ confirmation.action === 'activate' ? 'Aktifkan' : 'Hapus profil' }}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </teleport>
    </div>
@endsection

@pushonce('js')
    <script src="{{ asset('__storage_preview/storage-preview.js') }}"></script>
@endpushonce
