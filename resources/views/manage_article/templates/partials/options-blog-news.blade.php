<section v-if="optionsModal.section === 'blog-news' && surface === 'archive' && activeTemplateKey === 'blog-news' && optionsModal.value.balanced_grid" id="article-template-option-panel-blog-news" role="tabpanel" aria-labelledby="article-template-option-tab-blog-news" tabindex="-1" class="article-template-options-section">
    <div class="article-template-options-section__heading"><span><i class="fas fa-th" aria-hidden="true"></i></span><div><h5>{{ t('Blog & News cards') }}</h5><small>{{ t('Set how the article grid and its cards are displayed.') }}</small></div></div>
    <div class="article-template-options-fields article-template-editorial-journal-fields">
        <fieldset class="article-template-editorial-journal-group">
            <legend>{{ t('Card appearance') }}</legend>
            <label>{{ t('Section title') }}<input class="form-control" maxlength="80" v-model="optionsModal.value.balanced_grid.latest_title"></label>
            <label>{{ t('Card style') }}<select class="form-select" v-model="optionsModal.value.balanced_grid.card_style"><option value="flat">{{ t('Flat') }}</option><option value="outline">{{ t('Outline') }}</option><option value="elevated">{{ t('Elevated') }}</option></select></label>
            <label>{{ t('Text alignment') }}<select class="form-select" v-model="optionsModal.value.balanced_grid.text_align"><option value="left">{{ t('Left') }}</option><option value="center">{{ t('Center') }}</option></select></label>
            @foreach (['card_padding' => 'Card padding', 'card_radius' => 'Card radius'] as $field => $label)
                @php($unitKind = $field === 'card_radius' ? 'radius' : 'spacing')
                <label>{{ t($label) }}<span class="article-template-unit-control"><input class="form-control" type="number" min="0" :max="dimensionMax('balanced_grid.{{ $field }}', '{{ $unitKind }}')" :step="dimensionStep('balanced_grid.{{ $field }}', '{{ $unitKind }}')" :value="dimensionValue('balanced_grid.{{ $field }}', '{{ $unitKind }}')" @input="setDimensionValue('balanced_grid.{{ $field }}', $event.target.value, '{{ $unitKind }}')"><select class="form-select" aria-label="{{ t($label.' unit') }}" :value="dimensionUnit('balanced_grid.{{ $field }}', '{{ $unitKind }}')" @change="setDimensionUnit('balanced_grid.{{ $field }}', $event.target.value, '{{ $unitKind }}')"><option v-for="unit in unitChoices('{{ $unitKind }}')" :key="unit" :value="unit">@{{ unit }}</option></select></span></label>
            @endforeach
        </fieldset>
        <fieldset class="article-template-editorial-journal-group">
            <legend>{{ t('Grid gap') }}</legend>
            <div class="article-template-device-tabs" role="group" aria-label="{{ t('Device') }}"><button v-for="device in ['desktop', 'tablet', 'mobile']" :key="device" type="button" :class="{ active: optionsDevice === device }" :aria-pressed="optionsDevice === device" @click="selectOptionsDevice(device)">@{{ deviceProfiles[device].label }}</button></div>
            <label>{{ t('Gap') }}<span class="article-template-unit-control"><input class="form-control" type="number" min="0" :max="dimensionMax('balanced_grid.gap.'+optionsDevice)" :step="dimensionStep('balanced_grid.gap.'+optionsDevice)" :value="dimensionValue('balanced_grid.gap.'+optionsDevice)" @input="setDimensionValue('balanced_grid.gap.'+optionsDevice, $event.target.value)"><select class="form-select" aria-label="{{ t('Grid gap unit') }}" :value="dimensionUnit('balanced_grid.gap.'+optionsDevice)" @change="setDimensionUnit('balanced_grid.gap.'+optionsDevice, $event.target.value)"><option v-for="unit in unitChoices()" :key="unit" :value="unit">@{{ unit }}</option></select></span></label>
        </fieldset>
        <fieldset class="article-template-editorial-journal-group">
            <legend>{{ t('Visible elements') }}</legend>
            @foreach (['show_category' => 'Show category', 'show_excerpt' => 'Show excerpt', 'show_date' => 'Show date', 'show_author' => 'Show author', 'show_reading_time' => 'Show reading time', 'show_read_more' => 'Show Read article link'] as $field => $label)
                <label class="form-check form-switch"><input class="form-check-input" type="checkbox" v-model="optionsModal.value.balanced_grid.{{ $field }}"><span class="form-check-label">{{ t($label) }}</span></label>
            @endforeach
            <label v-if="optionsModal.value.balanced_grid.show_excerpt">{{ t('Excerpt lines') }}<input class="form-control" type="number" min="1" max="5" step="1" v-model.number="optionsModal.value.balanced_grid.excerpt_lines"></label>
        </fieldset>
    </div>
</section>
