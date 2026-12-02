const assert = require('node:assert/strict');
const {writeFileSync} = require('node:fs');
const {join} = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium, firefox} = require('C:/Users/aruna/AppData/Local/npm-cache/_npx/31e32ef8478fbf80/node_modules/playwright');

async function run() {
  const engine = process.argv[2] ?? 'chromium';
  const browser = engine === 'firefox' ? await firefox.launch() :
    await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const url = pathToFileURL(join(__dirname,'preview-qa.html')).href;
  const errors = [];
  const checks = [];
  async function open(options) {
    const page = await browser.newPage(options);
    page.setDefaultTimeout(6000);
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url,{waitUntil:'domcontentloaded'});
    const view = page.frameLocator('iframe');
    const root = view.locator('#lucent-sidebar-preview');
    await root.waitFor();
    return {page,view,root};
  }
  const is = (locator, name, value) => locator.evaluate((el, args) => el.getAttribute(args[0]) === args[1], [name,value]);
  try {
    const {page,view,root} = await open({viewport:{width:1050,height:920}});
    const account = view.getByRole('button',{name:'Open profile menu'});
    const profile = view.locator('#lc-profile-menu');
    const toggle = view.locator('.lc-sidebar-toggle');
    assert(await is(root,'data-sidebar','collapsed'));
    await account.click();
    await profile.waitFor();
    assert((await profile.boundingBox()).x > (await account.boundingBox()).x + (await account.boundingBox()).width);
    await view.getByRole('button',{name:'Dark Mode'}).click();
    assert(await is(root,'data-theme','dark'));
    await view.getByRole('button',{name:'Dark Mode'}).click();
    await page.screenshot({path:join(__dirname,engine+'-collapsed-account.png')});
    await page.keyboard.press('Escape');
    assert(await profile.isHidden());
    await toggle.click();
    assert(await is(root,'data-sidebar','expanded'));
    await account.click();
    assert((await profile.boundingBox()).y > (await account.boundingBox()).y + (await account.boundingBox()).height);
    await page.keyboard.press('Escape');
    await toggle.click();
    checks.push('Expanded and collapsed profile menus open from the same ellipsis and close with Escape');

    const workflow = view.locator('.lc-nav-button[aria-label="Workflow Editor"]');
    await workflow.hover();
    const workflowLink = view.locator('.lc-single').getByRole('button',{name:'Workflow Editor',exact:true});
    await workflowLink.hover();
    await page.waitForTimeout(360);
    assert(await workflowLink.isVisible());
    await workflowLink.click();
    assert(await view.getByRole('heading',{name:'Workflow Editor'}).isVisible());
    await view.getByRole('button',{name:'Back to Manage Themes'}).click();
    checks.push('Single menu flyout remains interactive after leaving the icon');

    const parent = view.locator('.lc-nav-button[aria-label="Manage Content"]');
    const sibling = view.locator('.lc-nav-button[aria-label="Workflow Editor"]');
    await view.getByRole('checkbox',{name:'Tampilkan area safe triangle'}).check();
    await parent.hover();
    const submenuItem = view.getByRole('button',{name:'File Manager',exact:true});
    const [origin,goal] = await Promise.all([parent.boundingBox(),submenuItem.boundingBox()]);
    const start = {x:origin.x + 5,y:origin.y + origin.height/2};
    const end = {x:goal.x + 18,y:goal.y + goal.height/2};
    await page.mouse.move(start.x,start.y);
    await view.locator('.lc-shell').evaluate(el => {
      el.addEventListener('pointermove', event => {
        const target = event.target.closest('.lc-nav-button');
        if (target?.getAttribute('aria-label') === 'Workflow Editor') el.dataset.crossedSibling = 'true';
      });
    });
    for (let i=1;i<=20;i++) {
      await page.mouse.move(start.x+(end.x-start.x)*i/20,start.y+(end.y-start.y)*i/20);
      assert(await is(parent,'aria-expanded','true'), 'Current parent stays open for every diagonal step');
      if (i===8) await page.screenshot({path:join(__dirname,engine+'-safe-triangle.png')});
    }
    assert(await is(view.locator('.lc-shell'),'data-crossed-sibling','true'), 'The diagonal actually crossed Workflow Editor');
    assert(await is(sibling,'aria-expanded','false'));
    await submenuItem.click();
    assert(await view.getByRole('heading',{name:'File Manager'}).isVisible());
    await view.getByRole('button',{name:'Back to Manage Themes'}).click();
    await parent.hover();
    const parentBox = await parent.boundingBox();
    const siblingBox = await sibling.boundingBox();
    await page.mouse.move(parentBox.x+9,parentBox.y+parentBox.height/2);
    await page.mouse.move(parentBox.x+9,siblingBox.y+siblingBox.height/2,{steps:8});
    assert(await is(sibling,'aria-expanded','true'));
    assert(await is(parent,'aria-expanded','false'));
    checks.push('Diagonal pointer travel crosses a sibling while preserving the intended submenu, and vertical travel switches immediately');

    await parent.focus();
    await page.keyboard.press('ArrowRight');
    assert(await view.getByRole('button',{name:'Manage Articles'}).evaluate(el => el === document.activeElement));
    await page.keyboard.press('Escape');
    assert(await is(parent,'aria-expanded','false'));
    await account.click();
    await view.getByRole('button',{name:'Logout',exact:true}).click();
    assert(await view.getByRole('heading',{name:'Signed out'}).isVisible());
    await view.getByRole('button',{name:'Sign in to preview'}).click();
    assert(await is(root,'data-sidebar','collapsed'));
    checks.push('Keyboard can reach a submenu and logout is simulated without leaving the preview');

    const touch = await open({viewport:{width:320,height:820},hasTouch:true});
    await touch.view.getByRole('button',{name:'Open profile menu'}).tap();
    await touch.view.locator('#lc-profile-menu').waitFor();
    const bounds = await touch.view.locator('#lc-profile-menu').boundingBox();
    assert(bounds.x+bounds.width<=320);
    await touch.view.getByRole('button',{name:'Open profile menu'}).tap();
    assert(await touch.view.locator('#lc-profile-menu').isHidden());
    await touch.view.getByRole('button',{name:'Manage Content',exact:true}).tap();
    await touch.view.getByRole('button',{name:'File Manager',exact:true}).tap();
    await touch.view.getByRole('heading',{name:'File Manager'}).waitFor({state:'visible'});
    assert(await touch.root.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    assert.deepEqual(errors,[]);
    checks.push('Menu actions and navigation are usable by touch at 320 px without horizontal overflow');
    const results = {engine, version:browser.version(), checks, errors};
    writeFileSync(join(__dirname,engine+'-qa.json'), JSON.stringify(results,null,2));
    console.log(JSON.stringify(results,null,2));
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
