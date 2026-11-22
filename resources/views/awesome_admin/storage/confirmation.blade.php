<div class="modal fade storage-dialog" ref="confirmationModal" :class="confirmation?.action === 'remove' ? 'ph-modal-delete' : 'ph-modal-update'"
    tabindex="-1" aria-labelledby="storage-confirmation-title" aria-describedby="storage-confirmation-message" aria-hidden="true">
    <div class="modal-dialog ph-modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <form class="modal-content" v-if="confirmation" v-on:submit.prevent="confirmChange">
            <div class="modal-header">
                <h5 class="modal-title" id="storage-confirmation-title" v-text="confirmation.action === 'activate' ? 'Aktifkan profil storage' : 'Hapus profil storage'"></h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup" :disabled="busy !== null"></button>
            </div>
            <div class="modal-body">
                <div class="bg-body-secondary rounded p-3" v-if="confirmation.action === 'activate'">
                    <p class="mb-0" id="storage-confirmation-message">
                        <strong v-text="confirmation.profile.name"></strong> akan dipakai untuk upload baru.
                    </p>
                </div>
                <div class="bg-body-secondary rounded p-4 text-center" v-else>
                    <i class="fad fa-trash-alt fs-4 text-danger mb-3" aria-hidden="true"></i>
                    <p class="mb-0" id="storage-confirmation-message">
                        Hapus konfigurasi <strong v-text="confirmation.profile.name"></strong> dari daftar profil?
                    </p>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary btn-cancel-submit font-size-inherit me-2" type="button" ref="cancelConfirmation"
                    data-bs-dismiss="modal" :disabled="busy !== null">Batal</button>
                <button class="btn btn-submit-data font-size-inherit" :class="confirmation.action === 'activate' ? 'ph-btn-theme' : 'btn-danger'"
                    type="submit" :disabled="busy !== null">
                    <span v-if="busy?.action === confirmation.action" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                    @{{ confirmation.action === 'activate' ? 'Aktifkan profil' : 'Hapus profil' }}
                </button>
            </div>
        </form>
    </div>
</div>
