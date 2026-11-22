<div class="modal fade ph-modal-read cards-dialog" ref="detailsModal" tabindex="-1" aria-labelledby="cards-details-title" aria-hidden="true">
    <div class="modal-dialog ph-modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content" v-if="detailProfile">
            <div class="modal-header">
                <h5 class="modal-title" id="cards-details-title">Detail profil storage</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup" ref="detailsClose"></button>
            </div>
            <div class="modal-body">
                @include('cards-preview::destination-summary', ['record' => 'detailProfile'])
                <dl class="cards-details-fields">
                    <dt>Tipe storage</dt>
                    <dd v-text="detailProfile.driver === 's3' ? storage.providers[detailProfile.provider] : 'Local Laravel'"></dd>
                    <dt v-if="detailProfile.driver === 's3'">Region</dt>
                    <dd v-if="detailProfile.driver === 's3'" v-text="detailProfile.region"></dd>
                    <dt>Peran</dt>
                    <dd v-text="detailProfile.active ? 'Storage aktif' : detailProfile.previous ? 'Storage sebelumnya' : 'Profil tersimpan'"></dd>
                    <dt>Tes koneksi</dt>
                    <dd v-text="detailProfile.test ? testStatus(detailProfile.test) : 'Belum dites'"></dd>
                </dl>
            </div>
            <div class="modal-footer">
                <button class="btn btn-outline-danger font-size-inherit me-auto" type="button" v-if="detailProfile.removable"
                    v-on:click="fromDetails('remove')" :disabled="busy !== null">Hapus profil</button>
                <button class="btn btn-secondary font-size-inherit" type="button" data-bs-dismiss="modal">Tutup</button>
                <button class="btn ph-btn-theme font-size-inherit" type="button" v-on:click="fromDetails('edit')" :disabled="busy !== null">Edit profil</button>
            </div>
        </div>
    </div>
</div>
