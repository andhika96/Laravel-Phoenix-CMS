const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.argv[2]);

const origin = 'http://127.0.0.1:18741';
const storagePath = '/awesome_admin/storage';
const cardVariant = process.argv[4];
assert.ok(!cardVariant || ['ringkasan', 'detail', 'koneksi', 'koneksi-rapi'].includes(cardVariant), 'Choose a profile card preview.');
const artifactName = cardVariant === 'koneksi-rapi'
    ? 'profile-cards-jarak-tab-mobile'
    : cardVariant ? 'profile-cards-' + cardVariant : 'tabs-in-panel';
const cardLayout = cardVariant === 'koneksi-rapi' ? 'koneksi' : cardVariant;
const styleFiles = ['manage-users-header-preview.css'];
if (cardVariant) styleFiles.push('profile-card-preview.css');
if (cardVariant === 'koneksi-rapi') styleFiles.push('profile-card-spacing-preview.css');
const stylesheet = styleFiles.map(file => fs.readFileSync(path.join(__dirname, file), 'utf8')).join('\n');
const renderProfileCards = require('./profile-card-preview.cjs');

function previewMarkup(markup) {
    const heading = markup.match(/<header class="storage-heading">[\s\S]*?<\/header>/)?.[0];
    const tabs = markup.match(/<div class="nav nav-underline storage-tabs"[\s\S]*?<\/div>/)?.[0];
    const search = markup.match(/<div class="storage-search">[\s\S]*?<\/div>/)?.[0];
    const sidebarFilter = markup.match(/<div class="storage-filter"[\s\S]*?<\/div>/)?.[0];
    const addButton = heading?.match(/<button[\s\S]*?<\/button>/)?.[0];
    assert.ok(heading && tabs && search && sidebarFilter && addButton, 'Use the original Storage Settings view as the preview base.');
    assert.ok(!markup.includes('storage-pane'), 'The app is serving a previous preview rather than the restored view.');

    const searchControl = search
        .replace('class="storage-search"', 'class="storage-search" v-show="selectedTab === \'profiles\'"')
        .replace('class="form-control"', 'class="form-control bg-body-tertiary"');
    const toolbar = heading
        .replace('class="storage-heading"', 'class="storage-heading" :class="{ \'storage-heading-with-search\': selectedTab === \'profiles\' }"')
        .replace(addButton, () => `
            <div class="storage-preview-actions">
                ${searchControl}
                ${addButton}
            </div>`);
    const tabbar = `
        <div class="ph-content rounded storage-preview-panel">
        <div class="storage-preview-tabbar">
            ${tabs}
            <select class="form-select storage-preview-filter" aria-label="Filter tipe storage"
                v-show="selectedTab === 'profiles'" v-model="filterDriver">
                <option v-for="filter in filters" :key="filter.value" :value="filter.value"
                    v-text="filter.label.split(' ')[0]"></option>
            </select>
        </div>`;

    const preview = markup
        .replace('</head>', () => '<style>' + stylesheet + '</style></head>')
        .replace(search, '')
        .replace(sidebarFilter, '')
        .replace(heading, () => '<div class="ph-content rounded storage-preview-toolbar">' + toolbar + '</div>')
        .replace(tabs, () => tabbar)
        .replace(/(<section id="storage-profiles"[^>]*>)\s*<div class="storage-section-heading">[\s\S]*?(?=<div class="storage-catalog">)/, '$1\n            ')
        .replace(/(<\/section>)(\s*<teleport to="body">)/, '$1\n        </div>$2');
    return cardLayout ? renderProfileCards(preview, cardLayout) : preview;
}

async function capture(page, file) {
    await page.screenshot({ path: path.join(__dirname, 'images', file + '.png'), animations: 'disabled' });
}

async function captureCardPair(page, view) {
    const cards = view.getByRole('tabpanel', { name: 'Profil storage' }).getByRole('article');
    const first = await cards.nth(0).boundingBox();
    const second = await cards.nth(1).boundingBox();
    assert.ok(first && second && first.y === second.y, 'Capture a pair of cards from the first row.');
    const inset = 3;
    await page.screenshot({
        path: path.join(__dirname, 'images', artifactName + '-closeup.png'),
        animations: 'disabled',
        clip: {
            x: first.x - inset,
            y: first.y - inset,
            width: second.x + second.width - first.x + 2 * inset,
            height: Math.max(first.height, second.height) + 2 * inset,
        },
    });
}

async function measure(view) {
    return view.evaluate(root => {
        const get = (selector) => root.querySelector(selector);
        const bounds = (element) => element.getBoundingClientRect();
        const breadcrumb = bounds(get('.storage-breadcrumb'));
        const toolbar = get('.storage-preview-toolbar');
        const title = bounds(get('.storage-heading h1'));
        const tabbar = get('.storage-preview-tabbar');
        const tabs = get('.storage-tabs');
        const add = bounds(get('.storage-preview-actions .btn'));
        const search = bounds(get('.storage-preview-actions .storage-search'));
        const filter = bounds(get('.storage-preview-filter'));
        const panel = get('.storage-preview-panel');
        const cards = get('#storage-profiles .storage-catalog');
        const center = (box) => box.top + box.height / 2;
        return {
            width: innerWidth,
            breadcrumbOutside: breadcrumb.bottom < bounds(toolbar).top,
            tabsOutside: tabs.parentElement === tabbar && !toolbar.contains(tabbar),
            sharedPanel: panel.contains(tabbar) && panel.contains(cards) && panel.contains(get('#storage-active')),
            navLineLimited: parseFloat(getComputedStyle(tabbar).borderBottomWidth) === 0 &&
                parseFloat(getComputedStyle(tabs).borderBottomWidth) > 0 && bounds(tabs).right < filter.left,
            profileHeadingRemoved: get('#storage-profiles .storage-section-heading') === null,
            searchInline: Math.abs(center(search) - center(add)) <= 1 && search.right < add.left,
            titleInline: Math.abs(center(title) - center(add)) <= 1,
            filterAligned: Math.abs(center(filter) - center(bounds(tabs))) <= 1 &&
                filter.left > bounds(tabs).right && Math.abs(filter.right - bounds(tabbar).right) <= 1,
            tabFilterGap: Math.round(filter.left - bounds(tabs).right),
            filterWidth: Math.round(filter.width),
            searchWidth: Math.round(search.width),
            panelGap: Math.round(bounds(panel).top - bounds(toolbar).bottom),
            cardGap: Math.round(bounds(cards).top - bounds(tabbar).bottom),
            toolbarBorder: parseFloat(getComputedStyle(toolbar).borderTopWidth),
            overflow: document.documentElement.scrollWidth > innerWidth + 1,
        };
    });
}

async function verifyProfileCards(view, page) {
    const panel = view.getByRole('tabpanel', { name: 'Profil storage' });
    const cards = panel.getByRole('article');
    assert.equal(await cards.count(), 6);
    assert.equal(await cards.getByRole('switch', { checked: true }).count(), 1);
    assert.equal(await cards.getByText('Tes gagal', { exact: true }).count(), 1);
    if (cardLayout === 'koneksi') {
        assert.equal(await cards.locator('.profile-preview-connection .storage-test').count(), 6);
        assert.equal(await cards.locator('.profile-preview-connection .storage-test-button').count(), 6);
        assert.equal(await cards.locator('.profile-preview-location-line .storage-details-button').count(), 6);
    }
    const layout = await cards.evaluateAll(elements => elements.map(card => {
        const heading = card.querySelector('.storage-profile-heading');
        const body = card.querySelector('.storage-profile-body');
        const footer = card.querySelector('.storage-profile-actions');
        const toggle = heading.querySelector('.storage-profile-switch').getBoundingClientRect();
        return {
            balanced: heading.offsetHeight > 0 && body.offsetHeight > 0 && footer.offsetHeight > 0 &&
                card.scrollWidth <= card.clientWidth + 1,
            toggleTarget: Math.min(toggle.width, toggle.height),
            footerGap: Math.round(parseFloat(getComputedStyle(footer).columnGap)),
            row: Math.round(card.getBoundingClientRect().top),
            footerTop: Math.round(footer.getBoundingClientRect().top),
            locationTop: Math.round(body.querySelector('.profile-preview-location-line')?.getBoundingClientRect().top ?? 0),
            bodyGap: Math.round(footer.getBoundingClientRect().top - body.getBoundingClientRect().bottom),
        };
    }));
    assert.ok(layout.every(card => card.balanced && card.toggleTarget >= 44 && card.footerGap >= 8), JSON.stringify(layout));
    if (cardVariant === 'koneksi-rapi') {
        const rows = Object.groupBy(layout, card => card.row);
        for (const cardsInRow of Object.values(rows)) {
            assert.ok(cardsInRow.every(card => Math.abs(card.footerTop - cardsInRow[0].footerTop) <= 1 &&
                Math.abs(card.locationTop - cardsInRow[0].locationTop) <= 1 && card.bodyGap >= 0), JSON.stringify(cardsInRow));
        }
    }

    await cards.getByRole('button', { name: 'Lihat profil S3 Media' }).click();
    const details = page.getByRole('dialog', { name: 'Detail profil storage' });
    await details.getByText('S3 Media', { exact: true }).waitFor();
    await details.getByRole('button', { name: 'Tutup', exact: true }).last().click();
    await details.waitFor({ state: 'hidden' });

    const switcher = cards.getByRole('switch', { name: 'Aktifkan profil S3 Media' });
    await switcher.click();
    const confirm = page.getByRole('dialog', { name: 'Aktifkan profil storage' });
    await confirm.getByRole('button', { name: 'Batal', exact: true }).click();
    await confirm.waitFor({ state: 'hidden' });
    assert.equal(await switcher.isChecked(), false);
    return layout;
}

(async () => {
    const browser = await chromium.launch({ executablePath: process.argv[3], headless: true });
    try {
        const results = [];
        for (const [width, height] of [[1600, 970], [1024, 800], [390, 844], [320, 740]]) {
            const page = await browser.newPage({
                viewport: { width, height },
                isMobile: width < 600,
                hasTouch: width < 600,
                reducedMotion: 'reduce',
                timezoneId: 'Asia/Jakarta',
            });
            const errors = [];
            page.on('pageerror', error => errors.push(error.message));
            await page.addInitScript(() => {
                localStorage.setItem('theme', 'light');
                localStorage.setItem('theme-color', '#667085');
            });
            await page.route('**/*', async route => {
                const request = route.request();
                const url = new URL(request.url());
                if (url.origin !== origin || !['GET', 'HEAD'].includes(request.method())) return route.abort();
                if (url.pathname !== storagePath || !request.isNavigationRequest()) return route.continue();
                const response = await route.fetch();
                assert.equal(response.status(), 200);
                return route.fulfill({ response, body: previewMarkup(await response.text()) });
            });
            assert.equal((await page.goto(origin + storagePath)).status(), 200);
            const view = page.locator('#ph-app-storage-settings');
            await view.getByRole('tabpanel', { name: 'Profil storage' }).getByRole('article').first().waitFor();
            assert.equal(await view.getByRole('tablist').count(), 1);
            assert.equal(await view.getByRole('searchbox', { name: 'Cari profil' }).count(), 1);
            if (width === 1600) await page.locator('#sidebar-toggle[aria-expanded="true"]').click();
            await page.evaluate(() => document.fonts.ready);

            const metrics = await measure(view);
            assert.ok(metrics.breadcrumbOutside && metrics.tabsOutside && metrics.searchInline && metrics.filterAligned &&
                metrics.sharedPanel && metrics.navLineLimited && metrics.profileHeadingRemoved &&
                metrics.searchWidth > 100 && metrics.searchWidth <= 224 && metrics.cardGap >= 12 &&
                metrics.panelGap >= 12 && metrics.toolbarBorder >= 1 && !metrics.overflow, JSON.stringify(metrics));
            assert.equal(metrics.titleInline, width >= 1024, JSON.stringify(metrics));
            if (cardVariant === 'koneksi-rapi' && width <= 575) {
                assert.ok(metrics.tabFilterGap >= 20 && metrics.filterWidth >= 72, JSON.stringify(metrics));
            }
            if (width === 1600) {
                await capture(page, artifactName + '-desktop');
                if (cardVariant) await captureCardPair(page, view);
            }
            if (width === 390) await capture(page, artifactName + '-mobile');
            if (width === 320) await capture(page, artifactName + '-mobile-320');
            if (cardVariant) metrics.cards = await verifyProfileCards(view, page);

            const profiles = view.getByRole('tabpanel', { name: 'Profil storage' });
            const filter = view.getByRole('combobox', { name: 'Filter tipe storage' });
            const search = view.getByRole('searchbox', { name: 'Cari profil' });
            assert.equal(await profiles.getByRole('article').count(), 6);
            await filter.selectOption('local');
            assert.equal(await profiles.getByRole('article').count(), 3);
            await search.fill('not-a-profile');
            await profiles.getByText('Profil tidak ditemukan').waitFor();
            await search.clear();
            await filter.selectOption('');
            await view.getByRole('tab', { name: 'Konfigurasi aktif' }).click();
            await view.getByRole('tabpanel', { name: 'Konfigurasi aktif' }).getByText('Storage sebelumnya', { exact: true }).waitFor();
            assert.equal(await filter.isVisible(), false);
            assert.equal(await search.isVisible(), false);
            assert.equal(await view.locator('.storage-preview-toolbar').getByRole('tablist').count(), 0);
            if (width === 1600 && !cardVariant) await capture(page, 'tabs-in-panel-configuration');
            await view.getByRole('button', { name: 'Tambah profil', exact: true }).click();
            const modal = page.getByRole('dialog', { name: 'Tambah profil storage' });
            await modal.waitFor();
            await modal.getByRole('button', { name: 'Batal', exact: true }).click();
            await modal.waitFor({ state: 'hidden' });
            assert.deepEqual(errors, []);
            results.push(metrics);
            await page.close();
        }

        const proof = { previewOnly: true, fixtureStorage: true, cardVariant, browser: browser.version(), results };
        fs.writeFileSync(path.join(__dirname, 'qc', artifactName + '-preview.json'), JSON.stringify(proof, null, 2));
        console.log(JSON.stringify(proof, null, 2));
    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
