<div class="ac-profile-heading ac-toolbar">
    <h2 id="ac-profiles-title">{{ $title }}</h2>
    <label class="ac-search">
        <span class="visually-hidden">Cari profil storage</span>
        <i class="fas fa-search" aria-hidden="true"></i>
        <input class="form-control" type="search" placeholder="Cari profil…" ref="profileSearch" v-model="search">
    </label>
</div>
<div class="ac-table-area">
    <table class="table align-middle ac-profile-table" v-if="{{ $rows }}.length">
        <thead>
            <tr>
                <th scope="col">Profil</th>
                @if ($rows === 'visibleProfiles')
                    <th scope="col">Peran</th>
                @endif
                <th scope="col">Tes koneksi terakhir</th>
                <th scope="col" class="text-end">Aksi</th>
            </tr>
        </thead>
        <tbody>
            <tr v-for="profile in {{ $rows }}" :key="profile.id" :data-profile="profile.id">
                <th scope="row">
                    @include('ac-preview::record', ['record' => 'profile'])
                </th>
                @if ($rows === 'visibleProfiles')
                    <td data-column="Peran">
                        <span v-if="profile.active || profile.previous" class="ac-role" :class="profile.active ? 'ac-role-active' : ''"
                            v-text="profile.active ? 'Aktif' : 'Sebelumnya'"></span>
                        <span v-else class="ac-muted" aria-label="Tidak aktif">—</span>
                        <span class="ac-muted d-block" v-if="profile.pending">Ada revisi</span>
                    </td>
                @endif
                <td data-column="Tes koneksi terakhir" class="ac-table-test">
                    <span class="ac-test-status"
                        :class="profile.test?.passed ? 'text-success-emphasis' : profile.test ? 'text-danger-emphasis' : 'ac-muted'"
                        v-text="profile.test ? (profile.test.passed ? 'Lulus' : 'Gagal') : 'Belum dites'"></span>
                    <span class="ac-muted ac-test-date" v-if="profile.test" v-text="testDate(profile.test)"></span>
                </td>
                <td class="ac-table-actions">@include('ac-preview::profile-actions')</td>
            </tr>
        </tbody>
    </table>
    <p v-else class="ac-muted ac-empty mb-0" role="status">
        @{{ search.trim() ? 'Profil tidak ditemukan.' : 'Belum ada profil lain.' }}
    </p>
</div>
