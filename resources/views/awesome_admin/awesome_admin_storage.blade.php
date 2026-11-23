@extends('themes.'.custom_theme('cms'))

@section('title', 'Storage Settings')

@pushonce('css')
    <link rel="stylesheet" href="{{ asset('assets/css/cms/storage-settings.css') }}?v={{ filemtime(public_path('assets/css/cms/storage-settings.css')) }}">
@endpushonce

@section('content')
    <div id="ph-app-storage-settings" class="storage-settings"
        data-storage="{{ json_encode($storage, JSON_THROW_ON_ERROR) }}"
        data-storage-url="{{ route('cms.admin.awesome_admin.storage.create') }}" v-cloak>
        @include('components.notice-toast')
        <div class="storage-breadcrumb">{{ Breadcrumbs::render('awesome_admin.storage') }}</div>

        <header class="ph-content rounded storage-heading" :class="{ 'storage-heading-with-search': selectedTab === 'profiles' }">
            <h1>{{ t('Storage Settings') }}</h1>
            <div class="storage-heading-actions">
                <div class="storage-search" v-show="selectedTab === 'profiles'">
                    <i class="far fa-search" aria-hidden="true"></i>
                    <input class="form-control bg-body-tertiary" id="storage-search" type="search" v-model="search" ref="profileSearch"
                        aria-label="Cari profil" placeholder="Cari profil…">
                </div>
                <button class="btn ph-btn-theme" type="button" ref="addButton"
                    v-on:click="openEditor(null, $event.currentTarget)" :disabled="busy !== null">
                    <i class="fas fa-plus me-1" aria-hidden="true"></i> Tambah profil
                </button>
            </div>
        </header>

        <div class="ph-content rounded storage-panel">
            <div class="storage-tabbar">
                <div class="nav nav-underline storage-tabs" role="tablist" aria-label="Storage Settings">
                    <button class="nav-link" id="storage-tab-profiles" role="tab" type="button" aria-controls="storage-profiles"
                        :class="{ active: selectedTab === 'profiles' }" :aria-selected="selectedTab === 'profiles'" :tabindex="selectedTab === 'profiles' ? 0 : -1"
                        v-on:click="selectedTab = 'profiles'" v-on:keydown.left.prevent="changeTab()" v-on:keydown.right.prevent="changeTab()">
                        Profil storage
                    </button>
                    <button class="nav-link" id="storage-tab-active" role="tab" type="button" aria-controls="storage-active"
                        :class="{ active: selectedTab === 'active' }" :aria-selected="selectedTab === 'active'" :tabindex="selectedTab === 'active' ? 0 : -1"
                        v-on:click="selectedTab = 'active'" v-on:keydown.left.prevent="changeTab()" v-on:keydown.right.prevent="changeTab()">
                        Konfigurasi aktif
                    </button>
                </div>
                <select class="form-select storage-filter" aria-label="Filter tipe storage" v-show="selectedTab === 'profiles'" v-model="filterDriver">
                    <option value="">Semua</option>
                    <option value="local">Local</option>
                    <option value="s3">S3</option>
                </select>
            </div>

            <section id="storage-profiles" role="tabpanel" aria-labelledby="storage-tab-profiles" v-show="selectedTab === 'profiles'">
                <div class="storage-grid-area">
                    <div class="storage-grid" v-if="visibleProfiles.length">
                        <article class="card storage-profile" v-for="profile in visibleProfiles" :key="profile.id"
                            :class="{ 'storage-profile-active': isActiveRevision(profile) }"
                            :data-profile="profile.id"
                            :aria-labelledby="'storage-title-' + profile.id">
                            <header class="storage-profile-heading">
                                <span class="storage-provider" :class="{ 'storage-provider-s3': profile.driver === 's3' }" aria-hidden="true">
                                    <i class="fas" :class="profile.driver === 's3' ? 'fa-cloud' : 'fa-hdd'"></i>
                                </span>
                                <div class="storage-profile-title">
                                    <h2 :id="'storage-title-' + profile.id" v-text="profile.name"></h2>
                                    <div class="storage-profile-meta">
                                        <span class="storage-muted" v-text="profile.driver === 's3' ? 'S3 · ' + storage.providers[profile.provider] : 'Disk lokal'"></span>
                                        <span class="storage-role storage-role-active" v-if="isActiveRevision(profile)">Aktif</span>
                                        <span class="storage-role" v-else-if="profile.previous && !profile.pending">Sebelumnya</span>
                                    </div>
                                </div>
                                <label class="form-check form-switch storage-profile-switch"
                                    :title="isActiveRevision(profile) ? 'Profil ini sedang aktif' : !profile.test?.passed ? 'Lulus Test Connection untuk mengaktifkan profil' : null">
                                    <input class="form-check-input" type="checkbox" role="switch"
                                        :checked="isActiveRevision(profile)" :aria-disabled="busy !== null || !canActivate(profile)"
                                        :aria-label="'Aktifkan profil ' + profile.name" :aria-describedby="'storage-test-' + profile.id"
                                        v-on:click.prevent="changeProfile('activate', profile, $event.currentTarget)">
                                </label>
                            </header>
                            <div class="storage-profile-body">
                                <div class="storage-profile-location">
                                    <i class="far fa-folder" aria-hidden="true"></i>
                                    <div>
                                        <span class="storage-location" v-text="profile.location"></span>
                                        <span v-if="profile.pending" class="text-warning-emphasis">Perubahan belum diterapkan</span>
                                    </div>
                                    <button class="btn storage-details-button" type="button" v-on:click="openDetails(profile, $event)"
                                        :aria-label="'Lihat profil ' + profile.name">
                                        Lihat profil <i class="far fa-chevron-right" aria-hidden="true"></i>
                                    </button>
                                </div>
                            </div>
                            <footer class="storage-profile-connection">
                                <div class="storage-test">
                                    <span class="storage-test-result" :id="'storage-test-' + profile.id"
                                        :class="profile.test ? (profile.test.passed ? 'text-success-emphasis' : 'text-danger-emphasis') : 'storage-muted'">
                                        <i class="fas" :class="profile.test ? (profile.test.passed ? 'fa-check-circle' : 'fa-exclamation-circle') : 'fa-minus-circle'"
                                            aria-hidden="true"></i>
                                        @{{ profile.test ? (profile.test.passed ? 'Tes lulus' : 'Tes gagal') : 'Belum dites' }}
                                    </span>
                                    <time v-if="profile.test" class="storage-muted" :datetime="profile.test.tested_at">@{{ testDate(profile.test) }}</time>
                                </div>
                                <button class="btn btn-outline-secondary storage-test-button" type="button" :disabled="busy !== null" v-on:click="testConnection(profile)"
                                    :aria-label="'Test Connection ' + profile.name" :aria-busy="isTesting(profile)">
                                    <span v-if="isTesting(profile)" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                    <i v-else class="far fa-sync-alt" aria-hidden="true"></i>
                                    @{{ isTesting(profile) ? 'Menguji…' : 'Test Connection' }}
                                </button>
                            </footer>
                        </article>
                    </div>
                    <div class="storage-empty" v-else role="status">
                        <i class="far fa-search" aria-hidden="true"></i>
                        <h2>Profil tidak ditemukan</h2>
                        <p class="storage-muted mb-0">Coba kata kunci atau tipe storage lainnya.</p>
                    </div>
                </div>
            </section>

            <section id="storage-active" role="tabpanel" aria-labelledby="storage-tab-active" v-show="selectedTab === 'active'">
                <header class="storage-section-heading">
                    <h2>Konfigurasi penyimpanan</h2>
                    <p class="storage-muted mb-0">Atur tujuan upload dan lokasi untuk mencari file yang sudah ada.</p>
                </header>
                <div class="storage-configuration">
                    <div class="storage-setting">
                        <div>
                            <h3>Storage aktif</h3>
                            <p class="storage-muted mb-0">Dipakai untuk upload baru.</p>
                        </div>
                        @include('awesome_admin.storage.destination-summary', ['record' => 'storage.active'])
                    </div>
                    <div class="storage-setting">
                        <div>
                            <h3>Storage sebelumnya</h3>
                            <p class="storage-muted mb-0">Dicari jika file belum ada di storage aktif.</p>
                        </div>
                        <template v-if="storage.previous">
                            @include('awesome_admin.storage.destination-summary', ['record' => 'storage.previous'])
                        </template>
                        <span v-else class="storage-muted">Belum ada</span>
                    </div>
                    <div class="storage-setting">
                        <div>
                            <h3>Ganti storage</h3>
                            <p class="storage-muted mb-0">Pilih profil yang lulus Test Connection.</p>
                        </div>
                        <div class="storage-destination">
                            <label class="form-label" for="storage-destination">Profil tujuan</label>
                            <select class="form-select" id="storage-destination" ref="destination" v-model="candidateId" :disabled="busy !== null">
                                <option value="">Pilih profil</option>
                                <option v-for="profile in storage.profiles" :key="profile.id" :value="profile.id"
                                    :disabled="isActiveRevision(profile)" v-text="profile.name"></option>
                            </select>
                            <p class="storage-muted mt-2 mb-0" v-if="candidateProfile" v-text="candidateProfile.test ? testStatus(candidateProfile.test) : 'Belum dites'"></p>
                            <div class="storage-switch-actions" v-if="candidateProfile">
                                <button class="btn btn-outline-secondary" type="button" v-on:click="testConnection(candidateProfile)" :disabled="busy !== null"
                                    :aria-label="'Test Connection ' + candidateProfile.name" :aria-busy="isTesting(candidateProfile)">
                                    <span v-if="isTesting(candidateProfile)" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                                    @{{ isTesting(candidateProfile) ? 'Menguji…' : 'Test Connection' }}
                                </button>
                                <button class="btn ph-btn-theme" type="button" v-on:click="changeProfile('activate', candidateProfile, $event.currentTarget)"
                                    :disabled="!canActivate(candidateProfile) || busy !== null">Aktifkan profil</button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>

        <teleport to="body">
            @include('awesome_admin.storage.editor')
            @include('awesome_admin.storage.details')
            @include('awesome_admin.storage.confirmation')
        </teleport>
    </div>
@endsection

@pushonce('js')
    <script src="{{ asset('assets/js/vue3/manage_storage/vueV3-manage-storage-2026.js') }}?v={{ filemtime(public_path('assets/js/vue3/manage_storage/vueV3-manage-storage-2026.js')) }}"></script>
@endpushonce
