const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {writeFileSync} = require('node:fs');
const {join} = require('node:path');
const {chromium} = require('C:/Users/aruna/AppData/Local/npm-cache/_npx/31e32ef8478fbf80/node_modules/playwright');

const origin = 'https://laravel-13-phoenix.aruna';
const themes = process.argv.slice(2).length ? process.argv.slice(2) :
    ['arunika_lucent','arunika_aurora','arunika_prism','arunika_equinox','default','calm_green'];
const target = (theme) => origin + '/awesome_admin/themes?sidebar_qa=' + theme;
const probe = (locator, cls) => locator.evaluate((node, name) => node.classList.contains(name), cls);

async function renderTheme(browser, theme, html, options = {}) {
    const context = await browser.newContext({ignoreHTTPSErrors:true,viewport:{width:1440,height:900},...options});
    const page = await context.newPage();
    const errors = [];
    const missingAssets = [];
    page.setDefaultTimeout(5000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
        if (response.status() >= 400 && response.url().startsWith(origin+'/assets/')) {
            missingAssets.push(new URL(response.url()).pathname);
        }
    });
    await context.addInitScript(() => localStorage.setItem('sidebar-state','collapsed'));
    await context.route('**/*', route => {
        const url = route.request().url();
        if (url === target(theme)) return route.fulfill({contentType:'text/html; charset=utf-8',body:html});
        return url.startsWith(origin+'/') || url.startsWith('data:') ? route.continue() : route.abort();
    });
    await page.goto(target(theme));
    const sidebar = page.locator('#sidebar, #ph-app-sidebar-menu.arv7-sidebar');
    await sidebar.waitFor();
    await sidebar.locator('xpath=self::*[contains(@class,"ph-sidebar-hover-managed")]').waitFor();
    return {context,page,sidebar,errors,missingAssets};
}

async function prepareRows(sidebar) {
    return sidebar.evaluate(root => {
        const legacy = root.classList.contains('arv7-sidebar');
        if (legacy) assertBrowser(root.classList.contains('arv7-sidebar-collapsed'),'The server rendered the saved collapsed state');
        const groupSelector = legacy ? '.multi-collapse .ph-list-group-submenu' : '.ph-floating-submenu';
        const linkSelector = legacy ? '.ph-list-group-subitem[href]' : '.ph-floating-link';
        const groups = [...root.querySelectorAll(groupSelector)].filter(panel =>
            (legacy ? panel.closest('.multi-collapse').previousElementSibling : panel.previousElementSibling?.previousElementSibling)?.matches('a.list-group-item')
        );
        assertBrowser(groups.length > 0,'The rendered CMS supplied at least one submenu');
        const panel = groups.sort((a,b) => b.querySelectorAll(linkSelector).length - a.querySelectorAll(linkSelector).length)[0];
        const popup = legacy ? panel.closest('.multi-collapse') : panel;
        const owner = legacy ? popup.previousElementSibling : popup.previousElementSibling.previousElementSibling;
        assertBrowser(owner.matches('a.list-group-item'),'The actual trigger owns the submenu');

        const label = legacy ? root.querySelector('.multi-collapse > .ph-list-group-submenu-single') : root.querySelector('.ph-custom-tooltip');
        const single = legacy ? label.parentElement.previousElementSibling : label.closest('a.list-group-item');
        const singleCarrier = legacy ? label.parentElement : label;
        single.dataset.qaSingle = 'yes';
        singleCarrier.dataset.qaSinglePanel = 'yes';

        let neighbor = popup.nextElementSibling;
        while (neighbor && !neighbor.matches('a.list-group-item')) neighbor = neighbor.nextElementSibling;
        const addedSibling = !neighbor;
        if (addedSibling) {
            neighbor = single.cloneNode(true);
            neighbor.removeAttribute('data-qa-single');
            neighbor.querySelector('[data-qa-single-panel]')?.removeAttribute('data-qa-single-panel');
            popup.after(neighbor);
            if (legacy) {
                const clone = singleCarrier.cloneNode(true);
                clone.removeAttribute('data-qa-single-panel');
                neighbor.after(clone);
            }
        }

        const links = panel.querySelectorAll(linkSelector);
        assertBrowser(links.length > 0,'The submenu includes actual destination links');
        const addedLinks = Math.max(0,4-links.length);
        const realLink = links[links.length-1];
        for (let i=0;i<addedLinks;i++) realLink.parentElement.append(realLink.cloneNode(true));
        owner.dataset.qaOwner = 'yes';
        popup.dataset.qaPopup = 'yes';
        panel.dataset.qaPanel = 'yes';
        neighbor.dataset.qaNeighbor = 'yes';
        document.addEventListener('pointermove', event => {
            if (neighbor.contains(event.target)) root.dataset.qaCrossed = 'true';
        });
        return {legacy,addedSibling,addedLinks,linkSelector};

        function assertBrowser(condition, message) {
            if (!condition) throw new Error(message);
        }
    });
}

async function run() {
    const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
    const output = {};
    try {
        for (const theme of themes) {
            const html = execFileSync('php',[join(__dirname,'render-theme.php'),theme],{encoding:'utf8'});
            assert(html.includes('/assets/js/themes/sidebar-hover.js'),theme+' loads the production script from Blade');
            const {context,page,sidebar,errors,missingAssets} = await renderTheme(browser,theme,html);
            try {
                const fixture = await prepareRows(sidebar);
                const single = sidebar.locator('[data-qa-single]');
                const singlePanel = sidebar.locator('[data-qa-single-panel]');
                const owner = sidebar.locator('[data-qa-owner]');
                const popup = sidebar.locator('[data-qa-popup]');
                const panel = sidebar.locator('[data-qa-panel]');
                const neighbor = sidebar.locator('[data-qa-neighbor]');
                const singleClass = fixture.legacy ? 'ph-sidebar-hover-visible' : 'ph-show-tooltip';
                const popupClass = fixture.legacy ? 'ph-sidebar-hover-visible' : 'ph-show-popover';

                await single.hover();
                const singleTarget = fixture.legacy ? singlePanel.locator('.ph-list-group-submenu-single') : singlePanel;
                await singleTarget.waitFor();
                await singleTarget.hover();
                await page.waitForTimeout(275);
                assert(await probe(singlePanel,singleClass), theme+' retains a hovered single menu');
                await page.mouse.move(540,90);
                await singleTarget.waitFor({state:'hidden'});

                await owner.hover();
                await panel.waitFor();
                const [ownerBox,panelBox,childBox,neighborBox] = await Promise.all([
                    owner.boundingBox(),panel.boundingBox(),panel.locator(fixture.linkSelector).last().boundingBox(),neighbor.boundingBox(),
                ]);
                const start = {x:ownerBox.x+3,y:ownerBox.y+ownerBox.height/2};
                const finish = {x:panelBox.x+8,y:childBox.y+childBox.height/2};
                await page.mouse.move(start.x,start.y);
                for(let step=1;step<=20;step++) {
                    await page.mouse.move(start.x+(finish.x-start.x)*step/20,start.y+(finish.y-start.y)*step/20);
                    assert(await probe(popup,popupClass),theme+' retains the original panel at step '+step);
                    if (fixture.legacy && await sidebar.getAttribute('data-qa-crossed') === 'true') {
                        const visible = await sidebar.locator('.multi-collapse .ph-list-group-submenu:visible, .multi-collapse .ph-list-group-submenu-single:visible').count();
                        assert.equal(visible,1,theme+' keeps only the intended submenu visible');
                    }
                }
                assert.equal(await sidebar.getAttribute('data-qa-crossed'),'true',theme+' crossed another icon');
                assert(await probe(owner,'ph-sidebar-hover-owner'));
                await owner.hover();
                await page.mouse.move(start.x,start.y);
                await page.mouse.move(start.x,neighborBox.y+neighborBox.height/2,{steps:8});
                assert(!await probe(popup,popupClass),theme+' switches away for vertical movement');

                await owner.evaluate(el => el.focus({preventScroll:true}));
                assert(await owner.evaluate(el=>el===document.activeElement),theme+' focuses the trigger');
                await page.keyboard.press('Enter');
                assert(await probe(popup,popupClass),theme+' opens the same submenu via native keyboard activation');
                assert(await panel.evaluate(el=>el.contains(document.activeElement)),theme+' focuses a submenu link');
                await page.keyboard.press('Escape');
                assert(await owner.evaluate(el=>el===document.activeElement),theme+' restores focus after dismissal');
                assert(!await probe(popup,popupClass));
                assert.deepEqual(errors,[]);
                output[theme] = {checks: ['single menu reached','diagonal crossed sibling','vertical movement switched','keyboard open and Escape'], errors,missingAssets:[...new Set(missingAssets)],fixture};
                console.log(theme+' passed');
            } finally {
                await context.close();
            }
        }
        writeFileSync(join(__dirname,'chrome-all-themes-results.json'),JSON.stringify({version:browser.version(),themes:output},null,2));
    } finally {
        await browser.close();
    }
}
run().catch(error => { console.error(error); process.exitCode=1; });
