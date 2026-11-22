<label class="form-label ac-form-label" for="{{ $selectId }}">Profil tujuan</label>
<select class="form-select" id="{{ $selectId }}" ref="{{ $selectRef }}" v-model="candidateId" :disabled="busy !== null">
    <option value="">Pilih profil</option>
    <option v-for="profile in storage.profiles" :key="profile.id" :value="profile.id"
        :disabled="profile.active && !profile.pending" v-text="profile.name"></option>
</select>
<div v-if="candidateProfile" class="ac-target-details">
    <span class="ac-muted" v-text="candidateProfile.location"></span>
    <span class="ac-test-status"
        :class="candidateProfile.test?.passed ? 'text-success-emphasis' : candidateProfile.test ? 'text-danger-emphasis' : 'ac-muted'"
        v-text="candidateProfile.test ? (candidateProfile.test.passed ? 'Tes lulus' : 'Tes gagal') : 'Belum dites'"></span>
</div>
