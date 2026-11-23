<div class="modal fade storage-dialog" ref="editorModal" :class="draft?.id ? 'ph-modal-update' : 'ph-modal-create'"
    tabindex="-1" aria-labelledby="storage-editor-title" aria-hidden="true">
    <div class="modal-dialog ph-modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <form class="modal-content" v-if="draft" v-on:submit.prevent="saveProfile" :aria-busy="busy?.action === 'save'">
            <div class="modal-header">
                <h5 class="modal-title" id="storage-editor-title" v-text="draft.id ? 'Edit profil storage' : 'Tambah profil storage'"></h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup" :disabled="busy !== null"></button>
            </div>
            <div class="modal-body">
                <div class="bg-body-secondary p-3 rounded">
                    <fieldset :disabled="busy !== null">
                        <div class="mb-3">
                            <label class="form-label" for="storage-name">Nama profil</label>
                            <input class="form-control font-size-inherit" id="storage-name" ref="profileName" name="name" v-model.trim="draft.name" required maxlength="80">
                        </div>
                        <div>
                            <label class="form-label" for="storage-driver">Tipe storage</label>
                            <select class="form-select font-size-inherit" id="storage-driver" v-model="draft.driver"
                                :aria-describedby="draft.driver === 'local' ? 'storage-local-help' : null">
                                <option value="local">Local Laravel</option>
                                <option value="s3" v-if="draft.id !== 'local'">S3</option>
                            </select>
                        </div>
                    </fieldset>

                    <template v-if="draft.driver === 's3'">
                        <div class="border-top mt-3 pt-3">
                            <fieldset :disabled="busy !== null">
                                <legend class="float-none fw-semibold mb-2">Konfigurasi S3</legend>
                                <div class="row g-3">
                                    <div class="col-12 col-sm-6">
                                        <label class="form-label" for="storage-provider">Penyedia S3</label>
                                        <select class="form-select font-size-inherit" id="storage-provider" v-model="draft.provider" aria-describedby="storage-s3-endpoint">
                                            <option v-for="(label, provider) in storage.providers" :key="provider" :value="provider" v-text="label"></option>
                                        </select>
                                    </div>
                                    <div class="col-12 col-sm-6">
                                        <label class="form-label" for="storage-bucket">Bucket</label>
                                        <input class="form-control font-size-inherit" id="storage-bucket" v-model.trim="draft.bucket" required maxlength="63">
                                    </div>
                                    <div class="col-12 col-sm-6">
                                        <label class="form-label" for="storage-region">Region</label>
                                        <input class="form-control font-size-inherit" id="storage-region" v-model.trim="draft.region" required maxlength="40">
                                    </div>
                                    <div class="col-12 col-sm-6">
                                        <label class="form-label" for="storage-prefix">Prefix</label>
                                        <input class="form-control font-size-inherit" id="storage-prefix" v-model.trim="draft.root" maxlength="120">
                                    </div>
                                </div>
                                <p class="form-text mt-2 mb-0" id="storage-s3-endpoint">Endpoint mengikuti konfigurasi server.</p>
                            </fieldset>
                        </div>

                        <div class="border-top mt-3 pt-3">
                            <fieldset :disabled="busy !== null">
                                <legend class="float-none fw-semibold mb-2">Kredensial S3</legend>
                                <div class="row g-3">
                                    <div class="col-12 col-sm-6">
                                        <label class="form-label" for="storage-access-key">Access key</label>
                                        <input class="form-control font-size-inherit" type="password" id="storage-access-key" v-model="draft.access_key" autocomplete="new-password" maxlength="200" aria-describedby="storage-s3-help">
                                    </div>
                                    <div class="col-12 col-sm-6">
                                        <label class="form-label" for="storage-secret-key">Secret key</label>
                                        <input class="form-control font-size-inherit" type="password" id="storage-secret-key" v-model="draft.secret_key" autocomplete="new-password" maxlength="250" aria-describedby="storage-s3-help">
                                    </div>
                                </div>
                                <p class="form-text mt-2 mb-0" id="storage-s3-help">
                                    @{{ draft.credentialsConfigured
                                        ? 'Kosongkan kedua key untuk memakai kredensial tersimpan pada bucket yang sama.'
                                        : 'Kosongkan kedua key untuk memakai kredensial server.' }}
                                </p>
                            </fieldset>
                        </div>
                    </template>
                    <p class="form-text mt-2 mb-0" id="storage-local-help" v-else>
                        @{{ draft.location || 'Laravel menyediakan folder tersendiri untuk profil Local baru.' }}
                    </p>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary btn-cancel-submit font-size-inherit me-2" type="button" data-bs-dismiss="modal" :disabled="busy !== null">Batal</button>
                <button class="btn ph-btn-theme btn-submit-data font-size-inherit" type="submit" :disabled="busy !== null">
                    <span v-if="busy?.action === 'save'" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                    @{{ busy?.action === 'save' ? 'Menyimpan…' : 'Simpan profil' }}
                </button>
            </div>
        </form>
    </div>
</div>
