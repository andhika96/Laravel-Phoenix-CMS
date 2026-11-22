<template v-for="profile in [editable({{ $record }})].filter(Boolean)" :key="profile.id">
    <div class="ac-connection-actions">
        <button class="btn btn-outline-secondary" type="button" v-on:click="testConnection(profile)" :disabled="busy !== null"
            :aria-busy="isTesting(profile)" :aria-label="'Test Connection ' + profile.name">
            <span v-if="isTesting(profile)" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
            <span v-text="isTesting(profile) ? 'Menguji…' : profile.revision === {{ $record }}.revision ? 'Test Connection' : 'Test draf'"></span>
        </button>
        <button class="btn btn-outline-secondary" type="button" v-on:click="openEditor(profile, $event)" :disabled="busy !== null"
            :aria-label="'Edit ' + profile.name">Edit</button>
    </div>
</template>
