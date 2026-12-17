<template>
    <div class="pb-widget-settings pb-widget-settings--article">
        <div class="pb-tab-nav" role="tablist" aria-label="Article settings">
            <button type="button" class="pb-tab-btn pb-tab-btn-icon" :class="{active: editor.settingsTab === 'content'}" role="tab" :aria-selected="editor.settingsTab === 'content'" @click="editor.settingsTab = 'content'"><i class="fas fa-edit" aria-hidden="true"></i><span>Content</span></button>
            <button type="button" class="pb-tab-btn pb-tab-btn-icon" :class="{active: editor.settingsTab === 'style'}" role="tab" :aria-selected="editor.settingsTab === 'style'" @click="editor.settingsTab = 'style'"><i class="fas fa-adjust" aria-hidden="true"></i><span>Style</span></button>
            <button type="button" class="pb-tab-btn pb-tab-btn-icon" :class="{active: editor.settingsTab === 'advanced'}" role="tab" :aria-selected="editor.settingsTab === 'advanced'" @click="editor.settingsTab = 'advanced'"><i class="fas fa-gear" aria-hidden="true"></i><span>Advanced</span></button>
        </div>
        <div v-if="editor.settingsTab === 'content'" class="pb-tab-content">
            <details class="pb-collapsible" open>
                <summary>Articles</summary>
                <div class="pb-collapsible-body">
                    <label class="pb-form-group"><span class="pb-form-label">List template</span>
                        <select class="pb-select" v-model="node.settings.archiveTemplate">
                            <option value="">Site default</option>
                            <option v-for="(label, key) in config.templates" :key="key" :value="key">{{ label }}</option>
                        </select>
                    </label>
                    <label class="pb-form-group"><span class="pb-form-label">Articles per page</span>
                        <select class="pb-select" v-model.number="node.settings.archivePerPage">
                            <option :value="0">Site default</option>
                            <option v-for="count in [12, 18, 24]" :key="count" :value="count">{{ count }}</option>
                        </select>
                    </label>
                </div>
            </details>
            <details class="pb-collapsible" open>
                <summary>Article detail</summary>
                <div class="pb-collapsible-body">
                    <div class="pb-form-label">{{ config.detailLabel }}</div>
                    <button type="button" class="btn btn-sm btn-outline-secondary w-100" @click="openOptions('detail')">Detail options for the site</button>
                </div>
            </details>
        </div>
        <div v-if="editor.settingsTab === 'style'" class="pb-tab-content">
            <details class="pb-collapsible" open>
                <summary>Template options</summary>
                <div class="pb-collapsible-body">
                    <button type="button" class="btn btn-sm btn-outline-secondary w-100" @click="openOptions('archive')">Customize list template</button>
                </div>
            </details>
        </div>
        <div v-if="editor.settingsTab === 'advanced'" class="pb-tab-content">
            <component :is="editor.widgetAdvancedControls" :node="node" :responsive-device="editor.responsiveDevice" :show-cache-settings="false" :elementor-choices="true" @responsive-device="editor.setResponsiveDevice" @choose-media="editor.chooseMedia(node.settings, $event)" @clear-media="editor.clearMedia(node.settings, $event)" />
        </div>
        <Teleport to="body">
            <dialog ref="dialog" class="pb-article-settings-dialog" aria-labelledby="pb-article-settings-title" @cancel.prevent="closeOptions">
                <header>
                    <h2 id="pb-article-settings-title">{{ surface === 'detail' ? 'Article detail settings' : 'Article widget settings' }}</h2>
                    <button type="button" class="btn-close" aria-label="Close article settings" @click="closeOptions"></button>
                </header>
                <iframe v-if="surface" ref="frame" :src="surface === 'detail' ? config.detailUrl : config.optionsUrl" title="Article template options" @load="sendArchiveOptions"></iframe>
            </dialog>
        </Teleport>
    </div>
</template>

<script>
export default {
    name: 'ArticleWidgetSettings',
    props: { node: { type: Object, required: true }, editor: { type: Object, required: true } },
    data() {
        return {
            config: window.PAGE_BUILDER_ELEMENTOR_V24_CONTEXT.articleWidget,
            surface: '',
        };
    },
    mounted() { window.addEventListener('message', this.applyArchiveOptions); },
    beforeUnmount() { window.removeEventListener('message', this.applyArchiveOptions); },
    methods: {
        openOptions(surface) {
            this.surface = surface;
            this.$refs.dialog.showModal();
        },
        closeOptions() {
            this.$refs.dialog.close();
            this.surface = '';
        },
        sendArchiveOptions() {
            if (this.surface !== 'archive') return;
            const { archiveTemplate, archivePerPage, archiveOptions } = this.node.settings;
            this.$refs.frame.contentWindow.postMessage({
                type: 'phoenix-article-widget-load',
                archiveTemplate,
                archivePerPage,
                archiveOptions: JSON.parse(JSON.stringify(archiveOptions || {})),
            }, window.location.origin);
        },
        applyArchiveOptions(event) {
            if (this.surface !== 'archive' || event.origin !== window.location.origin || event.source !== this.$refs.frame?.contentWindow || event.data?.type !== 'phoenix-article-widget-apply') return;
            const { archiveTemplate, archivePerPage, archiveOptions } = event.data;
            if (!Object.hasOwn(this.config.templates, archiveTemplate) || ![12, 18, 24].includes(archivePerPage)) return;
            Object.assign(this.node.settings, { archiveTemplate, archivePerPage, archiveOptions });
            this.closeOptions();
        },
    },
};
</script>

<style>
.pb-article-settings-dialog { width: min(1120px, calc(100vw - 2rem)); max-width: none; height: min(850px, calc(100dvh - 2rem)); padding: 0; border: 1px solid #d9e1ec; border-radius: 12px; overflow: hidden; }
.pb-article-settings-dialog[open] { display: flex; flex-direction: column; }
.pb-article-settings-dialog::backdrop { background: rgb(19 30 49 / 55%); }
.pb-article-settings-dialog header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .75rem 1rem; border-bottom: 1px solid #d9e1ec; }
.pb-article-settings-dialog h2 { margin: 0; font-size: 1rem; }
.pb-article-settings-dialog iframe { flex: 1; min-height: 0; width: 100%; border: 0; }
</style>
