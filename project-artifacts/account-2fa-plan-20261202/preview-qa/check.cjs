const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('C:/Users/aruna/AppData/Local/npm-cache/_npx/31e32ef8478fbf80/node_modules/playwright');
const output = __dirname;
const preview = pathToFileURL(path.join(output, 'browser-preview.html')).href;
const errors = [];

async function run() {
  const browser = await chromium.launch({executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  try {
    async function open(options) {
      const page = await browser.newPage(options);
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(preview);
      return page.frameLocator('iframe');
    }
    const f = await open({viewport:{width:1056,height:835},colorScheme:'light'});
    const button = name => f.getByRole('button', {name, exact:true});
    const see = name => f.getByRole('heading', {name, exact:true}).waitFor({timeout:5000});
    const alert = text => f.getByRole('alert').filter({hasText:text}).waitFor({timeout:5000});
    const password = () => f.getByLabel('Current password');
    const totp = () => f.getByLabel('Authentication code');
    const recovery = () => f.getByLabel('Recovery code',{exact:true});
    await see('Two-Factor Authentication');
    assert.deepEqual((await f.locator('.settings-nav button').allTextContents()).map(text=>text.trim()),[
      'General','Password','Signed-in Devices','Two-Factor Authentication'
    ]);
    await button('Signed-in Devices').click();
    await see('Signed-in Devices');
    await button('Two-Factor Authentication').click();
    await f.locator('#phoenix-2fa-preview').screenshot({path:path.join(output,'account-light.png')});
    await button('Set up authenticator').click();
    await password().fill('bad');
    await button('Continue').click();
    await alert('Kata sandi demo belum sesuai.');
    await button('Isi kata sandi demo').click();
    await password().press('Enter');
    await button('Enter setup key manually').click();
    assert(await button('Copy key').isVisible());
    await totp().fill('111111');
    await button('Verify and enable').click();
    await alert('Kode demo belum sesuai.');
    await totp().fill('123456');
    await button('Verify and enable').click();
    await see('Recovery codes');
    assert.equal(await f.locator('.recovery-list li').count(),8);
    const old = await f.locator('.recovery-list li').first().innerText();
    await button('Download codes').click();
    assert((await f.getByLabel('Preview file recovery codes (.txt)').inputValue()).includes(old));
    await button('Done').click();
    await button('Generate new recovery codes').click();
    await password().fill('phoenix-demo');
    await totp().fill('123456');
    await button('Generate new codes').click();
    const current = await f.locator('.recovery-list li').first().innerText();
    assert.notEqual(old,current);
    await button('Done').click();
    await button('Sign-in').click();
    await button('Simulate sign-in').click();
    await see('Verify your sign-in');
    await totp().fill('111111');
    await button('Verify and continue').click();
    await alert('Kode demo belum sesuai.');
    assert.equal(await f.getByRole('heading',{name:'Device limit reached'}).count(),0);
    await totp().fill('123456');
    await button('Verify and continue').click();
    await see('Device limit reached');
    assert(await button('Sign out and continue').isDisabled());
    await f.getByLabel('Safari · iPhone').check();
    await button('Sign out and continue').click();
    await see("You're signed in");
    assert(await f.getByText('Sesi Safari · iPhone telah dikeluarkan.').isVisible());
    await button('Try another sign-in').click();
    await f.getByLabel('Simulasikan Device Limit penuh').uncheck();
    await button('Simulate sign-in').click();
    await button('Use a recovery code').click();
    await recovery().fill(old);
    await button('Verify and continue').click();
    await alert('Recovery code tidak valid atau sudah dipakai.');
    await recovery().fill(current);
    await button('Verify and continue').click();
    await see("You're signed in");
    await button('Try another sign-in').click();
    await button('Simulate sign-in').click();
    await button('Use a recovery code').click();
    await recovery().fill(current);
    await button('Verify and continue').click();
    await alert('Recovery code tidak valid atau sudah dipakai.');
    await button('Account').click();
    assert(await f.getByText(/Aktif sejak .* 7 recovery code tersisa\./).isVisible());
    await button('Turn off 2FA').click();
    await password().fill('phoenix-demo');
    await totp().fill('123456');
    await button('Turn off 2FA').click();
    assert(await f.getByText('Not set up',{exact:true}).isVisible());

    const small = await open({viewport:{width:352,height:900},colorScheme:'light',isMobile:true,hasTouch:true});
    await small.getByRole('button',{name:'Ganti mode terang atau gelap'}).click();
    assert.equal(await small.locator('#phoenix-2fa-preview').getAttribute('data-theme'),'dark');
    await small.getByRole('button',{name:'Set up authenticator',exact:true}).click();
    await small.getByRole('button',{name:'Isi kata sandi demo',exact:true}).click();
    await small.getByRole('button',{name:'Continue',exact:true}).click();
    assert(await small.getByRole('img',{name:'Contoh tampilan kode QR demo'}).isVisible());
    const sizes = await small.locator('#phoenix-2fa-preview').evaluate(el=>[el.clientWidth,el.scrollWidth]);
    assert(sizes[0] >= 300 && sizes[1] <= sizes[0]+1, JSON.stringify(sizes));
    const [devices, twoFactor] = await small.locator('.settings-nav button').evaluateAll(items =>
      items.slice(-2).map(el => el.getBoundingClientRect().top));
    assert(twoFactor > devices, 'Two-Factor Authentication appears below Signed-in Devices on mobile');
    await small.locator('#phoenix-2fa-preview').screenshot({path:path.join(output,'setup-dark-mobile.png')});
    assert.deepEqual(errors, []);
    const result = {widths:[1024,sizes[0]],checks:[
      'Account menu order and tab changes', 'Password and OTP validation and manual key', 'Eight recovery codes and text preview',
      'Regeneration replaces codes', 'Device Limit appears only after valid authentication',
      'Recovery code is single-use', 'Disable flow', 'Mobile dark theme and overflow'
    ],errors};
    fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(result,null,2));
    console.log(JSON.stringify(result));
  } finally {
    await browser.close();
  }
}

run().catch(error=>{console.error(error);process.exitCode=1;});
