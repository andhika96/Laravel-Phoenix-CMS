<div class="ac-record">
    <span class="ac-provider" aria-hidden="true">
        <i class="fas" :class="{{ $record }}.driver === 'local' ? 'fa-hdd' : 'fa-cloud'"></i>
    </span>
    <div class="ac-record-value">
        <strong v-text="{{ $record }}.name"></strong>
        <span class="ac-muted ac-path" v-text="{{ $record }}.location"></span>
    </div>
</div>
