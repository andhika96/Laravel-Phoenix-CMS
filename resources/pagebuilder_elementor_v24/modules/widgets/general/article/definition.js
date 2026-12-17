(function (registry) {
    'use strict';

    function defaults() {
        return { ...registry.advancedDefaults(), archiveTemplate: '', archivePerPage: 0, archiveOptions: {} };
    }

    registry.register({
        type: 'article',
        defaults,
        normalize(node) {
            const settings = { ...defaults(), ...(node.settings || {}) };
            const templates = window.PAGE_BUILDER_ELEMENTOR_V24_CONTEXT?.articleWidget?.templates || {};
            if (!Object.hasOwn(templates, settings.archiveTemplate)) settings.archiveTemplate = '';
            const perPage = Number(settings.archivePerPage);
            settings.archivePerPage = [12, 18, 24].includes(perPage) ? perPage : 0;
            settings.archiveOptions = Object.fromEntries(Object.entries(settings.archiveOptions || {}).filter(([key, value]) =>
                Object.hasOwn(templates, key) && value && typeof value === 'object' && !Array.isArray(value)
            ));
            settings.cacheMode = 'default';
            registry.normalizeAdvanced(settings);
            node.settings = settings;
            return node;
        },
    });
})(window.PageBuilderElementorV24Widgets);
