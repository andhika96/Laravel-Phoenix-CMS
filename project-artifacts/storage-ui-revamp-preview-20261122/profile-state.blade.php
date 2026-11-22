<div class="storage-state" v-if="profile.active || profile.previous || profile.pending">
    <span class="badge" :class="profile.active ? 'text-bg-success' : 'text-bg-secondary'" v-if="profile.active || profile.previous"
        v-text="profile.active ? 'Aktif' : 'Sebelumnya'"></span>
    <span v-if="profile.pending" class="storage-muted">Revisi belum aktif</span>
</div>
