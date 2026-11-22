<div class="modal fade ac-dialog" ref="editorModal" :class="draft?.id ? 'ph-modal-update' : 'ph-modal-create'" tabindex="-1" aria-labelledby="storage-editor-title" aria-hidden="true">
                <div class="modal-dialog ph-modal-dialog modal-dialog-centered modal-dialog-scrollable">
                    <form class="modal-content" v-if="draft" v-on:submit.prevent="saveProfile" :aria-busy="busy?.action === 'save'">
                        <div class="modal-header">
                            <h5 class="modal-title" id="storage-editor-title" v-text="draft.id ? 'Edit profil storage' : 'Tambah profil storage'"></h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup" :disabled="busy !== null"></button>
                        </div>
                        <div class="modal-body">
                            <fieldset class="storage-fields" :disabled="busy !== null">
                                <div>
                                    <label class="form-label" for="storage-name">Nama profil</label>
                                    <input class="form-control" id="storage-name" ref="profileName" name="name" v-model.trim="draft.name" required maxlength="80">
                                </div>
                                <div>
                                    <label class="form-label" for="storage-driver">Tipe storage</label>
                                    <select class="form-select" id="storage-driver" v-model="draft.driver">
                                        <option value="local">Local Laravel</option>
                                        <option value="s3" v-if="draft.id !== 'local'">S3</option>
                                    </select>
                                </div>
                            </fieldset>
                            <fieldset class="storage-fields mt-3" v-if="draft.driver === 's3'" :disabled="busy !== null">
                                <div>
                                    <label class="form-label" for="storage-provider">Penyedia S3</label>
                                    <select class="form-select" id="storage-provider" v-model="draft.provider">
                                        <option v-for="(label, provider) in storage.providers" :key="provider" :value="provider" v-text="label"></option>
                                    </select>
                                </div>
                                <div>
                                    <label class="form-label" for="storage-bucket">Bucket</label>
                                    <input class="form-control" id="storage-bucket" v-model.trim="draft.bucket" required maxlength="63">
                                </div>
                                <div>
                                    <label class="form-label" for="storage-region">Region</label>
                                    <input class="form-control" id="storage-region" v-model.trim="draft.region" required maxlength="40">
                                </div>
                                <div>
                                    <label class="form-label" for="storage-prefix">Prefix</label>
                                    <input class="form-control" id="storage-prefix" v-model.trim="draft.root" maxlength="120">
                                </div>
                                <div>
                                    <label class="form-label" for="storage-access-key">Access key</label>
                                    <input class="form-control" type="password" id="storage-access-key" v-model="draft.access_key" autocomplete="new-password" maxlength="200" aria-describedby="storage-s3-help">
                                </div>
                                <div>
                                    <label class="form-label" for="storage-secret-key">Secret key</label>
                                    <input class="form-control" type="password" id="storage-secret-key" v-model="draft.secret_key" autocomplete="new-password" maxlength="250" aria-describedby="storage-s3-help">
                                </div>
                                <p class="storage-muted storage-form-note" id="storage-s3-help">
                                    Endpoint mengikuti konfigurasi server. @{{ draft.credentialsConfigured
                                        ? 'Kosongkan kedua key untuk memakai kredensial tersimpan pada bucket yang sama.'
                                        : 'Kosongkan kedua key untuk memakai kredensial server.' }}
                                </p>
                            </fieldset>
                            <p class="storage-muted mt-3 mb-0" v-else>
                                @{{ draft.location || 'Laravel menyediakan folder tersendiri untuk profil Local baru.' }}
                            </p>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary font-size-inherit" type="button" data-bs-dismiss="modal" :disabled="busy !== null">Batal</button>
                            <button class="btn ph-btn-theme btn-submit-data font-size-inherit" type="submit" :disabled="busy !== null">
                                <span v-if="busy?.action === 'save'" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                @{{ busy?.action === 'save' ? 'Menyimpan…' : 'Simpan profil' }}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
