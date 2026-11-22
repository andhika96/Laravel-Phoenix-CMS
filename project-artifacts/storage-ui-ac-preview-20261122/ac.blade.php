@extends('themes.'.custom_theme('cms'))

@section('title', t('Storage Settings'))

@pushonce('css')
    <link rel="stylesheet" href="{{ asset('__storage_ac/ac.css') }}">
@endpushonce

@section('content')
    <div id="ph-app-storage-settings" class="ac-storage" data-layout="{{ $layout }}"
        data-storage="{{ json_encode($storage, JSON_THROW_ON_ERROR) }}"
        data-storage-url="{{ route('cms.admin.awesome_admin.storage.create') }}" v-cloak>
        @include('components.notice-toast')
        <div class="ac-breadcrumb">{{ Breadcrumbs::render('awesome_admin.storage') }}</div>

        <header class="ac-toolbar ac-page-heading">
            <h1>{{ t('Storage Settings') }}</h1>
            <button class="btn ph-btn-theme font-size-inherit" type="button" ref="addButton"
                v-on:click="openEditor(null, $event)" :disabled="busy !== null">
                <i class="fas fa-plus me-1" aria-hidden="true"></i> Tambah profil
            </button>
        </header>

        @if ($layout === 'connections')
            <section class="ph-content rounded ac-panel" aria-labelledby="ac-connection-title">
                <div class="ac-toolbar ac-connections-heading">
                    <h2 id="ac-connection-title">Koneksi media</h2>
                    <button class="btn btn-outline-secondary" type="button" v-on:click="openSwitch($event)" :disabled="busy !== null">
                        <i class="fas fa-exchange-alt me-1" aria-hidden="true"></i> Ganti storage
                    </button>
                </div>
                <div class="ac-flow">
                    <article class="ac-connection ac-connection-active" aria-labelledby="ac-flow-active">
                        <header class="ac-card-title">
                            <h3 id="ac-flow-active">Storage aktif</h3>
                            <span class="ac-role ac-role-active">Upload baru</span>
                        </header>
                        @include('ac-preview::record', ['record' => 'storage.active'])
                        <footer class="ac-connection-footer">
                            <span class="ac-muted" v-text="storage.active.test ? testStatus(storage.active.test) : 'Belum dites'"></span>
                            @include('ac-preview::connection-actions', ['record' => 'storage.active'])
                        </footer>
                    </article>
                    <div class="ac-flow-marker" v-if="storage.previous">
                        <span>Jika file<br class="ac-flow-break"> belum ada</span>
                        <i class="fas fa-arrow-right" aria-hidden="true"></i>
                    </div>
                    <article class="ac-connection" aria-labelledby="ac-flow-previous">
                        <header class="ac-card-title">
                            <h3 id="ac-flow-previous">Storage sebelumnya</h3>
                        </header>
                        <template v-if="storage.previous">
                            @include('ac-preview::record', ['record' => 'storage.previous'])
                            <footer class="ac-connection-footer">
                                <span class="ac-muted" v-text="storage.previous.test ? testStatus(storage.previous.test) : 'Belum dites'"></span>
                                @include('ac-preview::connection-actions', ['record' => 'storage.previous'])
                            </footer>
                        </template>
                        <p v-else class="ac-muted mb-0">Storage sebelumnya tersedia setelah switch pertama.</p>
                    </article>
                </div>
            </section>

            <section class="ph-content rounded ac-panel ac-stored-panel" aria-labelledby="ac-profiles-title">
                @include('ac-preview::profiles', ['title' => 'Profil lainnya', 'rows' => 'otherProfiles'])
            </section>
        @else
            <section class="ph-content rounded ac-panel ac-tab-panel" aria-label="Konfigurasi penyimpanan">
                <div class="nav nav-underline ac-nav" role="tablist" aria-label="Bagian Storage Settings">
                    <button class="nav-link" id="storage-tab-active" role="tab" type="button" aria-controls="ac-pane-active"
                        :class="{ active: selectedTab === 'active' }" :aria-selected="selectedTab === 'active'" :tabindex="selectedTab === 'active' ? 0 : -1"
                        v-on:click="selectedTab = 'active'" v-on:keydown.left.prevent="changeTab()" v-on:keydown.right.prevent="changeTab()">
                        Konfigurasi
                    </button>
                    <button class="nav-link" id="storage-tab-profiles" role="tab" type="button" aria-controls="ac-pane-profiles"
                        :class="{ active: selectedTab === 'profiles' }" :aria-selected="selectedTab === 'profiles'" :tabindex="selectedTab === 'profiles' ? 0 : -1"
                        v-on:click="selectedTab = 'profiles'" v-on:keydown.left.prevent="changeTab()" v-on:keydown.right.prevent="changeTab()">
                        Daftar profil
                    </button>
                </div>
                <div id="ac-pane-active" role="tabpanel" aria-labelledby="storage-tab-active" v-show="selectedTab === 'active'">
                    <div class="ac-form-intro">
                        <h2>Pengaturan storage aktif</h2>
                        <p class="ac-muted mb-0">Atur tujuan upload baru dan lihat fallback untuk file yang sudah ada.</p>
                    </div>
                    <dl class="ac-settings-grid">
                        <div class="ac-setting-row">
                            <dt>Storage aktif</dt>
                            <dd>
                                @include('ac-preview::record', ['record' => 'storage.active'])
                            </dd>
                        </div>
                        <div class="ac-setting-row">
                            <dt>Storage sebelumnya</dt>
                            <dd>
                                <template v-if="storage.previous">
                                    @include('ac-preview::record', ['record' => 'storage.previous'])
                                </template>
                                <span v-else class="ac-muted">Belum ada</span>
                            </dd>
                        </div>
                    </dl>
                    <div class="ac-setting-row ac-switch-setting">
                        <div>
                            <h3>Ganti storage</h3>
                            <p class="ac-muted mb-0">Pilih profil yang sudah lulus Test Connection untuk digunakan.</p>
                        </div>
                        <div class="ac-destination">
                            @include('ac-preview::destination', ['selectId' => 'ac-tab-destination', 'selectRef' => 'tabCandidate'])
                            <div class="ac-switch-actions" v-if="candidateProfile">
                                <button class="btn btn-outline-secondary" type="button" v-on:click="testConnection(candidateProfile)" :disabled="busy !== null"
                                    :aria-label="'Test Connection ' + candidateProfile.name">
                                    <span v-if="isTesting(candidateProfile)" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                    @{{ isTesting(candidateProfile) ? 'Menguji…' : 'Test Connection' }}
                                </button>
                                <button class="btn ph-btn-theme" type="button" v-on:click="openConfirmation('activate', candidateProfile, $event)"
                                    :disabled="!canActivate(candidateProfile) || busy !== null">Aktifkan profil</button>
                            </div>
                        </div>
                    </div>
                </div>
                <section id="ac-pane-profiles" role="tabpanel" aria-labelledby="storage-tab-profiles" v-show="selectedTab === 'profiles'">
                    @include('ac-preview::profiles', ['title' => 'Profil tersimpan', 'rows' => 'visibleProfiles'])
                </section>
            </section>
        @endif

        <teleport to="body">
            @include('ac-preview::editor')
            <div class="modal fade ac-dialog" ref="confirmationModal" :class="confirmation?.action === 'remove' ? 'ph-modal-delete' : 'ph-modal-update'"
                tabindex="-1" aria-labelledby="ac-confirmation-title" aria-hidden="true">
                <div class="modal-dialog ph-modal-dialog modal-dialog-centered modal-dialog-scrollable">
                    <form class="modal-content" v-if="confirmation" v-on:submit.prevent="confirmChange">
                        <div class="modal-header">
                            <h5 class="modal-title" id="ac-confirmation-title" v-text="confirmation.choose ? 'Ganti storage aktif'
                                : confirmation.action === 'activate' ? 'Aktifkan profil storage' : 'Hapus profil storage'"></h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup" :disabled="busy !== null"></button>
                        </div>
                        <div class="modal-body">
                            <template v-if="confirmation.choose">
                                @include('ac-preview::destination', ['selectId' => 'ac-modal-destination', 'selectRef' => 'modalCandidate'])
                                <p class="text-body-secondary mt-3 mb-2">Saat pindah lokasi, file yang belum ada dicari di storage yang sekarang aktif.</p>
                                <button class="btn btn-outline-secondary font-size-inherit" type="button" v-if="candidateProfile"
                                    v-on:click="testConnection(candidateProfile)" :disabled="busy !== null"
                                    :aria-label="'Test Connection ' + candidateProfile.name" :aria-busy="isTesting(candidateProfile)">
                                    <span v-if="isTesting(candidateProfile)" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                                    @{{ isTesting(candidateProfile) ? 'Menguji…' : 'Test Connection' }}
                                </button>
                            </template>
                            <p class="mb-0" v-else-if="confirmation.action === 'activate'">
                                <strong v-text="confirmation.profile.name"></strong> akan dipakai untuk upload baru.
                            </p>
                            <p class="mb-0" v-else>Hapus konfigurasi <strong v-text="confirmation.profile.name"></strong> dari daftar profil?</p>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary font-size-inherit" type="button" ref="cancelConfirmation"
                                data-bs-dismiss="modal" :disabled="busy !== null">Batal</button>
                            <button class="btn btn-submit-data font-size-inherit"
                                :class="confirmation.action === 'activate' ? 'ph-btn-theme' : 'btn-danger'" type="submit"
                                :disabled="busy !== null || (confirmation.choose && !canActivate(candidateProfile))">
                                <span v-if="busy?.action === confirmation.action" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                                @{{ confirmation.action === 'activate' ? 'Aktifkan profil' : 'Hapus profil' }}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </teleport>
    </div>
@endsection

@pushonce('js')
    <script src="{{ asset('__storage_ac/ac.js') }}"></script>
@endpushonce
