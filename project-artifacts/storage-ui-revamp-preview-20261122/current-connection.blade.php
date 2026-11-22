<div class="storage-current-record">
    <template v-for="profile in [storage.active]" :key="profile.id">
        @include('storage-preview::profile-name')
        <dl class="storage-current-detail">
            <div><dt>Tipe</dt><dd v-text="profile.driver === 'local' ? 'Local Laravel' : 'S3'"></dd></div>
            <div><dt>Tes terakhir</dt><dd v-text="profile.test ? testStatus(profile.test) : 'Belum dites'"></dd></div>
        </dl>
    </template>
</div>
<div class="storage-previous-record">
    <h3>Storage sebelumnya</h3>
    <template v-if="storage.previous" v-for="profile in (storage.previous ? [storage.previous] : [])" :key="profile.id">
        @include('storage-preview::profile-name')
    </template>
    <p v-if="!storage.previous" class="storage-muted mb-0">Belum ada profil sebelumnya.</p>
</div>
