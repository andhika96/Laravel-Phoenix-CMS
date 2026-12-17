(function () {
    'use strict';

    document.addEventListener('change', (event) => {
        if (event.target.matches?.('[data-pb-article-widget] [data-article-category-select]')) {
            event.target.form?.requestSubmit();
        }
    });

    document.addEventListener('input', (event) => {
        const search = event.target;
        if (!search.matches?.('[data-pb-article-widget] [data-article-category-search]')) return;
        const panel = search.closest('.article-reading-list__categories');
        const term = search.value.trim().toLocaleLowerCase();
        let matches = 0;
        panel.querySelectorAll('[data-article-category-link]').forEach((link) => {
            link.hidden = !(link.dataset.categoryLabel || '').includes(term);
            if (!link.hidden) matches += 1;
        });
        const empty = panel.querySelector('[data-article-category-no-results]');
        if (empty) empty.hidden = matches > 0;
    });

    document.addEventListener('submit', (event) => {
        if (event.target.matches?.('[data-pb-article-widget] [data-article-category-search-form]')) event.preventDefault();
    });
})();
