@extends('themes.'.custom_theme('cms'))

@section('title', t('Storage Settings'))

@pushonce('css')
    <link rel="stylesheet" href="{{ asset('__storage_cards/cards.css') }}">
@endpushonce

@section('content')
    <div id="ph-app-storage-settings" class="cards-storage"
        data-storage="{{ json_encode($storage, JSON_THROW_ON_ERROR) }}"
        data-storage-url="{{ route('cms.admin.awesome_admin.storage.create') }}" v-cloak>
        @include('components.notice-toast')
        <div class="cards-breadcrumb">{{ Breadcrumbs::render('awesome_admin.storage') }}</div>

        <header class="cards-heading">
            <h1>{{ t('Storage Settings') }}</h1>
            <button class="btn ph-btn-theme" type="button" ref="addButton"
                v-on:click="openEditor(null, $event.currentTarget)" :disabled="busy !== null">
                <i class="fas fa-plus me-1" aria-hidden="true"></i> Tambah profil
            </button>
        </header>

        <div class="nav nav-underline cards-tabs" role="tablist" aria-label="Storage Settings">
            <button class="nav-link" id="storage-tab-profiles" role="tab" type="button" aria-controls="cards-profiles"
                :class="{ active: selectedTab === 'profiles' }" :aria-selected="selectedTab === 'profiles'" :tabindex="selectedTab === 'profiles' ? 0 : -1"
                v-on:click="selectedTab = 'profiles'" v-on:keydown.left.prevent="changeTab()" v-on:keydown.right.prevent="changeTab()">
                Profil storage
            </button>
            <button class="nav-link" id="storage-tab-active" role="tab" type="button" aria-controls="cards-active"
                :class="{ active: selectedTab === 'active' }" :aria-selected="selectedTab === 'active'" :tabindex="selectedTab === 'active' ? 0 : -1"
                v-on:click="selectedTab = 'active'" v-on:keydown.left.prevent="changeTab()" v-on:keydown.right.prevent="changeTab()">
                Konfigurasi aktif
            </button>
        </div>

        <section id="cards-profiles" role="tabpanel" aria-labelledby="storage-tab-profiles" v-show="selectedTab === 'profiles'">
            <div class="cards-section-heading">
                <div>
                    <h2>Profil penyimpanan</h2>
                    <p class="cards-muted mb-0">Uji koneksi profil sebelum mengaktifkannya.</p>
                </div>
                <div class="cards-search">
                    <i class="far fa-search" aria-hidden="true"></i>
                    <input class="form-control" type="search" v-model="search" ref="profileSearch"
                        aria-label="Cari profil" placeholder="Cari profil…">
                </div>
            </div>

            <div class="cards-catalog">
                <div class="cards-filter" role="group" aria-label="Filter tipe storage">
                    <button type="button" class="btn cards-filter-button" v-for="filter in filters" :key="filter.value"
                        :aria-pressed="filterDriver === filter.value" v-on:click="filterDriver = filter.value">
                        <span v-text="filter.label"></span>
                        <span class="cards-count" aria-hidden="true" v-text="filter.count"></span>
                    </button>
                </div>
                <div class="cards-grid-area">
                    <div class="cards-grid" v-if="visibleProfiles.length">
                        <article class="card cards-profile" v-for="profile in visibleProfiles" :key="profile.id"
                            :class="{ 'cards-profile-active': profile.active }"
                            :aria-labelledby="'cards-title-' + profile.id">
                            <header class="cards-profile-heading">
                                <span class="cards-provider" :class="{ 'cards-provider-s3': profile.driver === 's3' }" aria-hidden="true">
                                    <i class="fas" :class="profile.driver === 's3' ? 'fa-cloud' : 'fa-hdd'"></i>
                                </span>
                                <div class="cards-profile-title">
                                    <h3 :id="'cards-title-' + profile.id" v-text="profile.name"></h3>
                                    <span class="cards-muted" v-text="profile.driver === 's3' ? 'S3 · ' + storage.providers[profile.provider] : 'Disk lokal'"></span>
                                </div>
                                <span class="cards-role cards-role-active" v-if="profile.active"><i class="fas fa-circle" aria-hidden="true"></i> Aktif</span>
                                <span class="cards-role" v-else-if="profile.previous">Sebelumnya</span>
                            </header>
                            <div class="cards-profile-body">
                                <div class="cards-location-block">
                                    <span class="cards-muted cards-location-label">Lokasi</span>
                                    <span class="cards-location" v-text="profile.location"></span>
                                </div>
                                <div class="cards-test">
                                    <span class="cards-test-result"
                                        :class="profile.test ? (profile.test.passed ? 'text-success-emphasis' : 'text-danger-emphasis') : 'cards-muted'">
                                        <i class="fas" :class="profile.test ? (profile.test.passed ? 'fa-check-circle' : 'fa-exclamation-circle') : 'fa-minus-circle'"
                                            aria-hidden="true"></i>
                                        @{{ profile.test ? (profile.test.passed ? 'Tes lulus' : 'Tes gagal') : 'Belum dites' }}
                                    </span>
                                    <time v-if="profile.test" class="cards-muted" :datetime="profile.test.tested_at">@{{ testDate(profile.test) }}</time>
                                </div>
                            </div>
                            <footer class="cards-profile-actions">
                                <button class="btn btn-outline-secondary cards-test-button" type="button" :disabled="busy !== null" v-on:click="testConnection(profile)"
                                    :aria-label="'Test Connection ' + profile.name" :aria-busy="isTesting(profile)">
                                    <span v-if="isTesting(profile)" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                    <i v-else class="far fa-sync-alt" aria-hidden="true"></i>
                                    @{{ isTesting(profile) ? 'Menguji…' : 'Test Connection' }}
                                </button>
                                <button class="btn cards-details-button" type="button" v-on:click="openDetails(profile, $event)"
                                    :aria-label="'Lihat profil ' + profile.name">
                                    Lihat profil <i class="far fa-chevron-right" aria-hidden="true"></i>
                                </button>
                            </footer>
                        </article>
                    </div>
                    <div class="cards-empty" v-else role="status">
                        <i class="far fa-search" aria-hidden="true"></i>
                        <h3>Profil tidak ditemukan</h3>
                        <p class="cards-muted mb-0">Coba kata kunci atau tipe storage lainnya.</p>
                    </div>
                </div>
            </div>
        </section>

        <section id="cards-active" role="tabpanel" aria-labelledby="storage-tab-active" v-show="selectedTab === 'active'">
            <div class="cards-section-heading">
                <div>
                    <h2>Konfigurasi penyimpanan</h2>
                    <p class="cards-muted mb-0">Atur tujuan upload dan lokasi untuk mencari file yang sudah ada.</p>
                </div>
            </div>
            <div class="cards-settings">
                <div class="cards-setting">
                    <div>
                        <h3>Storage aktif</h3>
                        <p class="cards-muted mb-0">Dipakai untuk upload baru.</p>
                    </div>
                    @include('cards-preview::destination-summary', ['record' => 'storage.active'])
                </div>
                <div class="cards-setting">
                    <div>
                        <h3>Storage sebelumnya</h3>
                        <p class="cards-muted mb-0">Dicari jika file belum ada di storage aktif.</p>
                    </div>
                    <template v-if="storage.previous">
                        @include('cards-preview::destination-summary', ['record' => 'storage.previous'])
                    </template>
                    <span v-else class="cards-muted">Belum ada</span>
                </div>
                <div class="cards-setting">
                    <div>
                        <h3>Ganti storage</h3>
                        <p class="cards-muted mb-0">Pilih profil yang lulus Test Connection.</p>
                    </div>
                    <div class="cards-destination">
                        <label class="form-label" for="cards-destination">Profil tujuan</label>
                        <select class="form-select" id="cards-destination" v-model="candidateId" :disabled="busy !== null">
                            <option value="">Pilih profil</option>
                            <option v-for="profile in storage.profiles" :key="profile.id" :value="profile.id"
                                :disabled="profile.active && !profile.pending" v-text="profile.name"></option>
                        </select>
                        <p class="cards-muted mt-2 mb-0" v-if="candidateProfile" v-text="candidateProfile.test ? testStatus(candidateProfile.test) : 'Belum dites'"></p>
                        <div class="cards-switch-actions" v-if="candidateProfile">
                            <button class="btn btn-outline-secondary" type="button" v-on:click="testConnection(candidateProfile)" :disabled="busy !== null"
                                :aria-label="'Test Connection ' + candidateProfile.name" :aria-busy="isTesting(candidateProfile)">
                                <span v-if="isTesting(candidateProfile)" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                                @{{ isTesting(candidateProfile) ? 'Menguji…' : 'Test Connection' }}
                            </button>
                            <button class="btn ph-btn-theme" type="button" v-on:click="openConfirmation('activate', candidateProfile, $event.currentTarget)"
                                :disabled="!canActivate(candidateProfile) || busy !== null">Aktifkan profil</button>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <teleport to="body">
            @include('cards-preview::editor')
            @include('cards-preview::details')
            @include('cards-preview::confirmation')
        </teleport>
    </div>
@endsection

@pushonce('js')
    <script src="{{ asset('__storage_cards/cards.js') }}"></script>
@endpushonce
