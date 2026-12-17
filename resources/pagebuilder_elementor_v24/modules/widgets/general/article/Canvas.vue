<template>
    <div class="pb-article-canvas" :aria-busy="loading">
        <p v-if="!html && loading" role="status">Loading articles…</p>
        <p v-if="failed" role="status">The article preview could not load. <button type="button" @click.stop="loadPreview">Retry</button></p>
        <iframe v-if="html" ref="frame" :srcdoc="html" :style="{height: height + 'px'}" sandbox="allow-same-origin" title="Article widget preview" tabindex="-1" @load="measurePreview"></iframe>
    </div>
</template>

<script>
export default {
    name: 'ArticleWidgetCanvas',
    props: { item: { type: Object, required: true }, responsiveDevice: { type: String, default: 'desktop' } },
    data() { return { html: '', height: 160, loading: false, failed: false, pending: null, observer: null }; },
    computed: {
        payload() {
            const { archiveTemplate = '', archivePerPage = 0, archiveOptions = {} } = this.item.settings || {};
            return JSON.stringify({ node: this.item.id, settings: { archiveTemplate, archivePerPage, archiveOptions }, device: this.responsiveDevice });
        },
    },
    watch: { payload() { this.loadPreview(); } },
    mounted() { this.loadPreview(); },
    beforeUnmount() {
        this.pending?.abort();
        this.observer?.disconnect();
    },
    methods: {
        async loadPreview() {
            this.pending?.abort();
            const controller = new AbortController();
            this.pending = controller;
            this.loading = true;
            this.failed = false;
            try {
                const context = window.PAGE_BUILDER_ELEMENTOR_V24_CONTEXT;
                const response = await fetch(context.articleWidget.previewUrl, {
                    method: 'POST', credentials: 'same-origin', signal: controller.signal,
                    headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': context.csrfToken, Accept: 'text/html' },
                    body: this.payload,
                });
                if (!response.ok || response.redirected) throw new Error('Article preview unavailable');
                const html = await response.text();
                if (!controller.signal.aborted) this.html = html;
            } catch (error) {
                if (!controller.signal.aborted) this.failed = true;
            } finally {
                if (!controller.signal.aborted) this.loading = false;
            }
        },
        measurePreview() {
            this.observer?.disconnect();
            const content = this.$refs.frame?.contentDocument?.querySelector('[data-article-widget-preview]');
            if (!content) return;
            const updateHeight = () => { this.height = Math.ceil(content.getBoundingClientRect().height); };
            updateHeight();
            if (typeof ResizeObserver !== 'undefined') {
                this.observer = new ResizeObserver(updateHeight);
                this.observer.observe(content);
            }
        },
    },
};
</script>

<style scoped>
.pb-article-canvas, .pb-article-canvas iframe { display: block; width: 100%; min-width: 0; }
.pb-article-canvas iframe { border: 0; pointer-events: none; }
.pb-article-canvas p { padding: 1rem; margin: 0; }
</style>
