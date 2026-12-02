const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('C:/Users/aruna/AppData/Local/npm-cache/_npx/31e32ef8478fbf80/node_modules/playwright');

const root = 'https://laravel-13-phoenix.aruna';
const login = root + '/auth/login';
const fixture = JSON.parse(fs.readFileSync(path.join(__dirname,'.two-factor-fixture.json')));

async function run() {
    const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
    const context = await browser.newContext({ignoreHTTPSErrors:true,viewport:{width:1440,height:900}});
    await context.route('**/*', route => {
        const url = route.request().url();
        return url.startsWith(root + '/') || url.startsWith('data:') ? route.continue() : route.abort();
    });
    const page = await context.newPage();
    const errors = [];
    const checks = [];
    page.setDefaultTimeout(6000);
    page.on('pageerror', error => errors.push(error.message));
    try {
        await page.goto(login);
        const csrf = await page.locator('meta[name="csrf-token"]').getAttribute('content');
        const result = await page.request.post(login, {
            form:{email:fixture.email,password:fixture.password,_token:csrf},
            headers:{Accept:'application/json','X-Requested-With':'XMLHttpRequest'},
        });
        assert.equal((await result.json()).status,'success');
        await page.evaluate(() => localStorage.setItem('sidebar-state','collapsed'));
        await page.goto(root+'/awesome_admin/themes');
        await page.locator('body.ph-theme-arunika-lucent').waitFor();
        const sidebar = page.locator('#sidebar');
        assert(!await sidebar.evaluate(el => el.classList.contains('ph-expanded')));
        const cog = sidebar.locator('.ph-lucent-sidebar-utilities > a[href$="/account"]');
        const railTrigger = sidebar.locator('.ph-lucent-sidebar-utilities .ph-lucent-account-menu-button');
        await railTrigger.waitFor({state:'visible',timeout:3000});
        const [cogBox,triggerBox] = await Promise.all([cog.boundingBox(),railTrigger.boundingBox()]);
        assert(triggerBox.y >= cogBox.y + cogBox.height);
        assert(Math.abs((triggerBox.x+triggerBox.width/2)-(cogBox.x+cogBox.width/2))<2);
        assert.equal(await sidebar.locator('.ph-lucent-account-menu-button').count(),1);
        const profileMenu = sidebar.locator('.ph-sidebar-profile-menu');
        await railTrigger.click();
        await profileMenu.waitFor();
        const menuBounds = await profileMenu.boundingBox();
        const sidebarBounds = await sidebar.boundingBox();
        assert(menuBounds.x >= sidebarBounds.x + sidebarBounds.width && menuBounds.y > 0 && menuBounds.y+menuBounds.height<=900);
        for (const action of ['Profile','Settings','Dark Mode','Theme Color','Logout']) {
            assert(await profileMenu.getByText(action,{exact:true}).isVisible(), action);
        }
        await profileMenu.getByRole('button',{name:'Dark Mode'}).click();
        assert.equal(await page.locator('html').getAttribute('data-bs-theme'),'dark');
        await profileMenu.getByRole('button',{name:'Theme Color'}).click();
        await profileMenu.locator('#color-picker-container .ph-color-switch').first().waitFor();
        const switched = await profileMenu.boundingBox();
        assert(switched.y >= 0 && switched.y + switched.height <= 900);
        await profileMenu.getByRole('button',{name:'Theme Color'}).click();
        await profileMenu.getByRole('button',{name:'Dark Mode'}).click();
        await page.screenshot({path:path.join(__dirname,'collapsed-account.png')});
        await page.keyboard.press('Escape');
        await profileMenu.waitFor({state:'hidden'});
        assert(await railTrigger.evaluate(el => el === document.activeElement));
        checks.push('The single account dropdown sits directly below Settings when collapsed, with all five existing actions');

        const single = sidebar.locator('.list-group-item').filter({has:page.locator('.ph-custom-tooltip')}).first();
        const singleTooltip = single.locator('.ph-custom-tooltip');
        await single.hover();
        await singleTooltip.waitFor();
        await singleTooltip.hover();
        await page.waitForTimeout(350);
        assert(await singleTooltip.evaluate(el => el.classList.contains('ph-show-tooltip')));
        await page.mouse.move(430,190);
        await singleTooltip.waitFor({state:'hidden'});
        checks.push('Single navigation label stays open across the gap and dismisses away from the menu');

        const choice = await sidebar.evaluate(el => {
            const candidates = [...el.querySelectorAll('.ph-floating-submenu')].map(panel => {
                const link = panel.previousElementSibling?.previousElementSibling;
                let sibling = panel.nextElementSibling;
                while (sibling && !sibling.matches('a.list-group-item')) sibling = sibling.nextElementSibling;
                return {panel,link,sibling,count:panel.querySelectorAll('.ph-floating-link').length};
            }).filter(({link}) => link?.matches('a.list-group-item') && link.getBoundingClientRect().height);
            const best = candidates.sort((a,b) => b.count-a.count)[0];
            if (!best) return false;
            const addedSibling = !best.sibling;
            if (addedSibling) {
                best.sibling = el.querySelector('a.list-group-item:has(.ph-custom-tooltip)').cloneNode(true);
                best.panel.after(best.sibling);
            }
            const link = best.panel.querySelector('.ph-floating-link');
            let addedLinks = 0;
            for (let count = best.count; count < 3; count++) {
                link.parentElement.append(link.cloneNode(true));
                addedLinks++;
            }
            best.link.dataset.qaParent = 'true';
            best.panel.dataset.qaPanel = 'true';
            best.sibling.dataset.qaSibling = 'true';
            el.addEventListener('pointermove', event => {
                if (best.sibling.contains(event.target)) el.dataset.qaCrossed = 'true';
            });
            return {addedSibling, addedLinks};
        });
        assert(choice, 'Existing CMS submenu with an adjacent icon');
        const parent = sidebar.locator('[data-qa-parent]');
        const panel = sidebar.locator('[data-qa-panel]');
        const sibling = sidebar.locator('[data-qa-sibling]');
        await parent.scrollIntoViewIfNeeded();
        await parent.hover();
        await panel.waitFor();
        const child = panel.locator('.ph-floating-link').last();
        const [parentBox,childBox,siblingBox,panelBox] = await Promise.all([parent.boundingBox(),child.boundingBox(),sibling.boundingBox(),panel.boundingBox()]);
        const start = {x:parentBox.x+3,y:parentBox.y+parentBox.height/2};
        const end = {x:panelBox.x+9,y:childBox.y+childBox.height/2};
        assert(end.y > siblingBox.y, 'Existing submenu reaches the adjacent icon');
        await page.mouse.move(start.x,start.y);
        for (let step=1;step<=18;step++) {
            await page.mouse.move(start.x+(end.x-start.x)*step/18,start.y+(end.y-start.y)*step/18);
            assert(await panel.evaluate(el=>el.classList.contains('ph-show-popover')), 'Submenu owner stays the same at step '+step);
        }
        assert.equal(await sidebar.getAttribute('data-qa-crossed'),'true','Pointer actually crossed the neighboring icon');
        await parent.hover();
        await page.mouse.move(start.x,start.y);
        await page.mouse.move(start.x,siblingBox.y+siblingBox.height/2,{steps:10});
        assert(!await panel.evaluate(el=>el.classList.contains('ph-show-popover')));
        checks.push('Safe triangle preserves a submenu across an actual sibling icon and releases for intentional vertical movement');

        await sidebar.locator('#ph-lucent-sidebar-toggle').click();
        const expandedTrigger = sidebar.locator('.ph-lucent-sidebar-account .ph-lucent-account-menu-button');
        await expandedTrigger.waitFor();
        await expandedTrigger.click();
        await profileMenu.waitFor();
        assert((await profileMenu.boundingBox()).y > (await expandedTrigger.boundingBox()).y);
        await page.keyboard.press('Escape');
        await sidebar.locator('#ph-lucent-sidebar-toggle').click();
        await railTrigger.waitFor();
        await page.setViewportSize({width:390,height:844});
        const mobileToggle = page.locator('.ph-mobile-sidebar-trigger');
        await mobileToggle.click();
        await expandedTrigger.waitFor();
        await expandedTrigger.click();
        await profileMenu.waitFor();
        assert(await profileMenu.getByText('Logout',{exact:true}).isVisible());
        await page.keyboard.press('Escape');
        await page.setViewportSize({width:1440,height:900});
        await railTrigger.waitFor();
        checks.push('Expanded sidebar and mobile drawer still open the original profile menu, including after resizing');

        await railTrigger.click();
        const logout = profileMenu.locator('a[href$="/auth/logout"]');
        const [logoutResponse] = await Promise.all([
            page.waitForResponse(response => response.url() === root+'/auth/logout'),
            logout.click(),
        ]);
        assert.equal(logoutResponse.status(),302);
        await page.waitForURL(login,{waitUntil:'domcontentloaded'});
        const response = await page.request.get(root+'/account/devices',{headers:{Accept:'application/json'},maxRedirects:0});
        assert.equal(response.status(),401);
        assert.deepEqual(errors,[]);
        checks.push('Logout from the collapsed dropdown ended the isolated real CMS session');
        const report = {browser:browser.version(), checks, errors, hoverFixture:choice};
        fs.writeFileSync(path.join(__dirname,'chrome-results.json'),JSON.stringify(report,null,2));
        console.log(JSON.stringify(report,null,2));
    } finally {
        await browser.close();
    }
}
run().catch(error => { console.error(error); process.exitCode=1; });
