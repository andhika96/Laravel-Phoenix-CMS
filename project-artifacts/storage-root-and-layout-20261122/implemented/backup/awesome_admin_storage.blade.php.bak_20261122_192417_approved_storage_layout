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

        <header class="storage-heading">
            <h1>{{ t('Storage Settings') }}</h1>
            <button class="btn ph-btn-theme" type="button" ref="addButton"
                v-on:click="openEditor(null, $event.currentTarget)" :disabled="busy !== null">
                <i class="fas fa-plus me-1" aria-hidden="true"></i> Tambah profil
            </button>
        </header>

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

        <section id="storage-profiles" role="tabpanel" aria-labelledby="storage-tab-profiles" v-show="selectedTab === 'profiles'">
            <div class="storage-section-heading">
                <div>
                    <h2>Profil penyimpanan</h2>
                    <p class="storage-muted mb-0">Uji koneksi profil sebelum mengaktifkannya.</p>
                </div>
                <div class="storage-search">
                    <i class="far fa-search" aria-hidden="true"></i>
                    <input class="form-control" id="storage-search" type="search" v-model="search" ref="profileSearch"
                        aria-label="Cari profil" placeholder="Cari profil…">
                </div>
            </div>

            <div class="storage-catalog">
                <div class="storage-filter" role="group" aria-label="Filter tipe storage">
                    <button type="button" class="btn storage-filter-button" v-for="filter in filters" :key="filter.value"
                        :aria-pressed="filterDriver === filter.value" v-on:click="filterDriver = filter.value">
                        <span v-text="filter.label"></span>
                        <span class="storage-count" aria-hidden="true" v-text="filter.count"></span>
                    </button>
                </div>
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
                                    <h3 :id="'storage-title-' + profile.id" v-text="profile.name"></h3>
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
                                <div class="storage-location-block">
                                    <span class="storage-muted storage-location-label">Lokasi</span>
                                    <span class="storage-location" v-text="profile.location"></span>
                                    <span v-if="profile.pending" class="text-warning-emphasis">Perubahan belum diterapkan</span>
                                </div>
                                <div class="storage-test">
                                    <span class="storage-test-result" :id="'storage-test-' + profile.id"
                                        :class="profile.test ? (profile.test.passed ? 'text-success-emphasis' : 'text-danger-emphasis') : 'storage-muted'">
                                        <i class="fas" :class="profile.test ? (profile.test.passed ? 'fa-check-circle' : 'fa-exclamation-circle') : 'fa-minus-circle'"
                                            aria-hidden="true"></i>
                                        @{{ profile.test ? (profile.test.passed ? 'Tes lulus' : 'Tes gagal') : 'Belum dites' }}
                                    </span>
                                    <time v-if="profile.test" class="storage-muted" :datetime="profile.test.tested_at">@{{ testDate(profile.test) }}</time>
                                </div>
                            </div>
                            <footer class="storage-profile-actions">
                                <button class="btn btn-outline-secondary storage-test-button" type="button" :disabled="busy !== null" v-on:click="testConnection(profile)"
                                    :aria-label="'Test Connection ' + profile.name" :aria-busy="isTesting(profile)">
                                    <span v-if="isTesting(profile)" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                    <i v-else class="far fa-sync-alt" aria-hidden="true"></i>
                                    @{{ isTesting(profile) ? 'Menguji…' : 'Test Connection' }}
                                </button>
                                <button class="btn storage-details-button" type="button" v-on:click="openDetails(profile, $event)"
                                    :aria-label="'Lihat profil ' + profile.name">
                                    Lihat profil <i class="far fa-chevron-right" aria-hidden="true"></i>
                                </button>
                            </footer>
                        </article>
                    </div>
                    <div class="storage-empty" v-else role="status">
                        <i class="far fa-search" aria-hidden="true"></i>
                        <h3>Profil tidak ditemukan</h3>
                        <p class="storage-muted mb-0">Coba kata kunci atau tipe storage lainnya.</p>
                    </div>
                </div>
            </div>
        </section>

        <section id="storage-active" role="tabpanel" aria-labelledby="storage-tab-active" v-show="selectedTab === 'active'">
            <div class="storage-section-heading">
                <div>
                    <h2>Konfigurasi penyimpanan</h2>
                    <p class="storage-muted mb-0">Atur tujuan upload dan lokasi untuk mencari file yang sudah ada.</p>
                </div>
            </div>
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
