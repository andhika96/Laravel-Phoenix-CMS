<div class="cards-destination-summary">
    <span class="cards-provider" :class="{ 'cards-provider-s3': {{ $record }}.driver === 's3' }" aria-hidden="true">
        <i class="fas" :class="{{ $record }}.driver === 's3' ? 'fa-cloud' : 'fa-hdd'"></i>
    </span>
    <div>
        <strong v-text="{{ $record }}.name"></strong>
        <span class="cards-muted d-block" v-text="{{ $record }}.location"></span>
    </div>
</div>
