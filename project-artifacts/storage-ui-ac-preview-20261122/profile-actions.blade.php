<div class="storage-actions">
    <button class="btn btn-outline-secondary storage-test-button" type="button" v-on:click="testConnection(profile)"
        :aria-label="'Test Connection ' + profile.name" :aria-busy="isTesting(profile)" :disabled="busy !== null">
        <span v-if="isTesting(profile)" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
        @{{ isTesting(profile) ? 'Menguji…' : 'Test Connection' }}
    </button>
    <button class="btn btn-outline-secondary" type="button" v-on:click="openEditor(profile, $event)"
        :aria-label="'Edit ' + profile.name" :disabled="busy !== null">Edit</button>
    <div class="dropdown" v-if="canActivate(profile) || profile.removable">
        <button class="btn btn-outline-secondary storage-options" type="button" data-bs-toggle="dropdown"
            :aria-label="'Opsi ' + profile.name" aria-expanded="false" :disabled="busy !== null">
            <i class="fas fa-ellipsis-h" aria-hidden="true"></i>
        </button>
        <ul class="dropdown-menu dropdown-menu-end">
            <li v-if="canActivate(profile)">
                <button class="dropdown-item" type="button" v-on:click="openConfirmation('activate', profile, $event)">
                    <i class="far fa-check-circle fa-fw me-1" aria-hidden="true"></i> Aktifkan profil
                </button>
            </li>
            <li v-if="profile.removable">
                <button class="dropdown-item text-danger" type="button" v-on:click="openConfirmation('remove', profile, $event)">
                    <i class="far fa-trash-alt fa-fw me-1" aria-hidden="true"></i> Hapus profil
                </button>
            </li>
        </ul>
    </div>
</div>
