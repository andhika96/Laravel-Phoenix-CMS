<div class="storage-profile-name">
    <span class="storage-provider-icon" aria-hidden="true">
        <i class="fas" :class="profile.driver === 'local' ? 'fa-hdd' : 'fa-cloud'"></i>
    </span>
    <div class="storage-profile-label">
        <strong v-text="profile.name"></strong>
        <span class="storage-location" v-text="profile.location"></span>
    </div>
</div>
