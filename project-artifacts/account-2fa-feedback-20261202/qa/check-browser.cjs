const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {chromium, firefox} = require('C:/Users/aruna/AppData/Local/npm-cache/_npx/31e32ef8478fbf80/node_modules/playwright');
const {PNG} = require('../../account-2fa-implementation-20261202/qa/node_modules/pngjs');
const jsQR = require('../../account-2fa-implementation-20261202/qa/node_modules/jsqr');

const engine = process.argv[2] ?? 'chromium';
const origin = 'https://laravel-13-phoenix.aruna';
const apiPath = '/api/v1/auth/login';
const source = JSON.parse(fs.readFileSync(path.join(__dirname, '.two-factor-fixture.json')));
const credentials = {email:source.email,password:source.password};
const evidence = path.join(__dirname, engine);
const errors = [];
const checks = [];
const pass = (text) => { checks.push(text); console.log(text); };
fs.mkdirSync(evidence, {recursive:true});

function totp(secret, step = Math.floor(Date.now() / 30000)) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const bits = Array.from(secret, char => alphabet.indexOf(char).toString(2).padStart(5,'0')).join('');
    const key = Buffer.from((bits.match(/.{8}/g) ?? []).map(byte=>parseInt(byte,2)));
    const counter = Buffer.alloc(8);
    counter.writeBigUInt64BE(BigInt(step));
    const digest = crypto.createHmac('sha1',key).update(counter).digest();
    const offset = digest[19] & 15;
    return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1000000).padStart(6,'0');
}

async function run() {
    const browser = engine === 'firefox' ? await firefox.launch()
        : await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
    try {
        async function page(options = {}) {
            const context = await browser.newContext({ignoreHTTPSErrors:true,viewport:{width:1440,height:920},...options});
            await context.route('**/*', route => {
                const url = route.request().url();
                return url.startsWith(origin + '/') || url.startsWith('data:') ? route.continue() : route.abort();
            });
            const tab = await context.newPage();
            tab.on('pageerror', error => errors.push(new URL(tab.url()).pathname + ' ' + error.message));
            return tab;
        }

        async function go(tab, url) {
            const response = await tab.goto(origin + url,{waitUntil:'domcontentloaded'});
            assert.equal(response.status(),200,'Page ' + url);
            return response;
        }

        async function signIn(tab) {
            await go(tab,'/auth/login');
            const token = await tab.locator('meta[name=csrf-token]').getAttribute('content');
            const response = await tab.request.post(origin + '/auth/login',{
                form:{...credentials,_token:token},
                headers:{Accept:'application/json','X-Requested-With':'XMLHttpRequest'},maxRedirects:0
            });
            assert.equal(response.status(),200,'Web login request');
            assert.equal((await response.json()).status,'success');
        }

        async function probeWeb(tab,status) {
            const response = await tab.request.get(origin + '/account/devices',{headers:{Accept:'application/json'},maxRedirects:0});
            assert.equal(response.status(),status,'Protected browser session');
        }

        async function submitWithSpinner(tab, button, target, keyboard = false) {
            let release;
            const gate = new Promise(resolve => { release = resolve; });
            const url = origin + target;
            await tab.route(url, async route => {
                await gate;
                await route.continue().catch(error => {
                    if (!tab.isClosed()) throw error;
                });
            }, {times:1});
            try {
                if (keyboard) await tab.keyboard.press('Enter');
                else await button.click();
                const spinner = button.locator('.spinner-border.spinner-border-sm');
                await spinner.waitFor({state:'visible',timeout:2500});
                assert(await button.isDisabled(), 'Submit is disabled while request is pending');
                assert((await spinner.evaluate(node=>getComputedStyle(node).animationName)).includes('spinner-border'));
            } finally {
                release();
            }
        }

        async function notice(root, tone, message) {
            const toast = root.locator('.ph-notice-toast.ph-callout-' + tone + '.show').filter({hasText:message});
            await toast.waitFor({timeout:5000});
            assert.equal(await toast.locator('.toast-header-title').innerText(),'Notice');
            return toast;
        }

        const current = await page();
        const old = await page({userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/141.0.0.0 Safari/537.36 Edg/141.0.1.1'});
        await signIn(current);
        await signIn(old);
        await go(current,'/account');
        const menu = current.locator('[data-account-tabs]');
        assert.deepEqual(await menu.locator('[data-account-tab]').evaluateAll(items=>items.map(item=>item.dataset.accountTab)),
            ['general','password','devices','two-factor']);
        await menu.locator('[data-account-tab="two-factor"]').click();
        const panel = current.locator('#account-two-factor-panel');
        const action = name => panel.getByRole('button',{name,exact:true});
        const link = name => panel.getByRole('link',{name,exact:true});
        await link('Set up authenticator').click();
        await panel.getByLabel('Current password').fill('wrong-test-account-password');
        await submitWithSpinner(current,action('Continue'),'/account/two-factor/setup');
        await notice(panel,'danger','The current password is incorrect.');
        await panel.locator('.invalid-feedback').filter({hasText:'The current password is incorrect.'}).waitFor();
        assert(await action('Continue').isEnabled());
        await panel.getByLabel('Current password').fill(source.password);
        await current.route(origin+'/account/two-factor/setup',route=>route.abort(),{times:1});
        await action('Continue').click();
        await notice(panel,'danger','Could not submit your request. Try again.');
        assert(await action('Continue').isEnabled());
        const setupResponse = current.waitForResponse(response=>response.url().endsWith('/account/two-factor/setup') && response.status()===200);
        await action('Continue').click();
        assert((await setupResponse).headers()['cache-control'].includes('no-store'));
        const qr = panel.getByRole('img',{name:'Authenticator setup QR code'});
        await qr.waitFor();
        await notice(panel,'success','Password confirmed.');
        const image = PNG.sync.read(await qr.screenshot());
        const decoded = jsQR(new Uint8ClampedArray(image.data),image.width,image.height);
        assert(decoded,'Decode the QR image rendered by Laravel');
        const uri = new URL(decoded.data);
        assert(uri.protocol==='otpauth:' && uri.hostname==='totp');
        assert(decodeURIComponent(uri.pathname).includes(source.email));
        assert(uri.searchParams.get('issuer'));
        assert.equal(uri.searchParams.get('digits'),'6');
        assert.equal(uri.searchParams.get('period'),'30');
        assert.equal(uri.searchParams.get('algorithm'),'SHA1');
        const key = uri.searchParams.get('secret');
        assert(/^[A-Z2-7]{32}$/.test(key));
        await panel.getByText('Enter setup key manually',{exact:true}).click();
        assert((await panel.locator('[data-two-factor-key]').innerText())===key,'Manual key agrees with QR');

        const activationStep = Math.floor(Date.now() / 30000);
        const activationCode = totp(key,activationStep);
        const wrongCode = activationCode === '000001' ? '000002' : '000001';
        await panel.getByLabel('Authentication code').fill(wrongCode);
        await action('Verify and enable').click();
        await notice(panel,'danger','Enter the current six-digit code');
        await panel.getByLabel('Authentication code').fill(activationCode);
        await action('Verify and enable').click();
        await panel.locator('[data-two-factor-recovery]').first().waitFor({timeout:15000});
        await notice(panel,'success','Two-factor authentication enabled.');
        const codes = await panel.locator('[data-two-factor-recovery]').allTextContents();
        assert.equal(codes.length,8);
        assert.equal(new Set(codes).size,8);
        const downloadPromise = current.waitForEvent('download');
        await action('Download codes').click();
        const download = await downloadPromise;
        assert.equal(download.suggestedFilename(),'phoenix-recovery-codes.txt');
        assert((await fs.promises.readFile(await download.path(),'utf8')).trimEnd()===codes.join('\n'),'Retain exact recovery codes in the download');
        await download.delete();
        await link('Done').click();
        await panel.getByText('Enabled',{exact:true}).waitFor();
        assert.equal(await panel.locator('[data-two-factor-recovery]').count(),0);
        await current.screenshot({path:path.join(evidence,'account-enabled.png'),animations:'disabled'});
        await probeWeb(old,200);
        pass('Activation from the rendered authenticator QR with independent TOTP, manual key, and recovery-code download');

        const mobileAgent = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/141.0.0.0 Mobile Safari/537.36';
        const fresh = await page({viewport:{width:320,height:850},hasTouch:true,userAgent:mobileAgent});
        await fresh.addInitScript(()=>{try{localStorage.setItem('theme','dark')}catch{}});
        await go(fresh,'/auth/login');
        const login = fresh.locator('#ph-form-login-submit form');
        await login.locator('input[name=email]').fill(source.email);
        await login.locator('input[name=password]').fill(source.password);
        await Promise.all([fresh.waitForURL(origin+'/auth/login/2fa'),login.locator('.btn-submit-login').click()]);
        await fresh.getByRole('heading',{name:'Verify your sign-in'}).waitFor();
        assert.equal(await fresh.locator('html').getAttribute('data-bs-theme'),'dark');
        assert(await fresh.locator('.device-limit-card').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        const lockedDevice = await fresh.request.get(origin+'/auth/login/devices',{maxRedirects:0});
        assert.equal(lockedDevice.status(),302);
        await probeWeb(fresh,401);
        await fresh.getByLabel('Authentication code').fill(activationCode);
        await submitWithSpinner(fresh,fresh.getByRole('button',{name:'Verify and continue',exact:true}),'/auth/login/2fa',true);
        await notice(fresh,'danger','fresh authentication code');
        await fresh.locator('#two-factor-login-error').waitFor({state:'visible'});
        assert(await fresh.getByRole('button',{name:'Verify and continue',exact:true}).isEnabled());
        await Promise.all([
            fresh.waitForURL(origin+'/auth/login/2fa?recovery=1'),
            fresh.getByRole('link',{name:'Use a recovery code',exact:true}).click(),
        ]);
        await fresh.getByLabel('Recovery code',{exact:true}).fill(codes[0]);
        await submitWithSpinner(fresh,fresh.getByRole('button',{name:'Verify and continue',exact:true}),'/auth/login/2fa');
        await notice(fresh,'success','Two-factor verification successful.');
        await fresh.waitForURL(origin+'/auth/login/devices',{timeout:7000});
        await probeWeb(fresh,401);
        await probeWeb(old,200);
        const edge = fresh.locator('.device-limit-row').filter({hasText:/Edge/});
        await edge.locator('input').check();
        await fresh.getByRole('button',{name:'Review selection'}).click();
        await Promise.all([fresh.waitForURL(origin+'/dashboard'),fresh.locator('[data-device-confirm]').click()]);
        await probeWeb(old,401);
        await probeWeb(current,200);
        await probeWeb(fresh,200);
        pass('Vue login opens the two-factor challenge before Device Limit, and only the selected browser is signed out');

        const api = await browser.newContext({ignoreHTTPSErrors:true});
        const postApi = (url,data)=>api.request.post(origin+url,{data,headers:{Accept:'application/json'},maxRedirects:0});
        const apiStart = await postApi(apiPath,credentials);
        assert.equal(apiStart.status(),202);
        const request = await apiStart.json();
        assert.equal(request.status,'two_factor_required');
        assert(!request.devices && !request.token);
        const reused = await postApi(apiPath+'/2fa',{challenge_id:request.challenge_id,recovery_code:codes[0]});
        assert.equal(reused.status(),422,'A recovery code cannot be used twice across web and API');
        const apiFactor = await postApi(apiPath+'/2fa',{challenge_id:request.challenge_id,recovery_code:codes[1]});
        assert.equal(apiFactor.status(),409);
        const pending = await apiFactor.json();
        assert(!pending.token && pending.continuation_id);
        const mobile = pending.devices.find(item=>item.platform?.includes('Android'));
        assert(mobile,'Identify the QA Android session to close');
        const confirmPayload = {continuation_id:pending.continuation_id,device_ids:[mobile.id]};
        const competing = await Promise.all([postApi(apiPath+'/devices',confirmPayload),postApi(apiPath+'/devices',confirmPayload)]);
        assert.deepEqual(competing.map(result=>result.status()).sort(),[200,401],'Concurrent device selection consumes the continuation once');
        const issued = competing.find(result=>result.status()===200);
        const token = (await issued.json()).token;
        assert(token);
        const access = await api.request.get(origin+'/api/v1/account',{headers:{Accept:'application/json',Authorization:'Bearer '+token}});
        assert.equal(access.status(),200);
        assert.equal((await postApi(apiPath+'/devices',confirmPayload)).status(),401);
        await probeWeb(fresh,401);
        await probeWeb(current,200);
        pass('Passport requires 2FA before quotas or tokens, rejects spent recovery codes, and consumes the continuation once');

        await go(current,'/account/two-factor');
        assert(await panel.getByText(/Recovery codes remaining: 6\./).isVisible());
        await link('Generate new recovery codes').click();
        await panel.getByLabel('Current password').fill(source.password);
        await action('Generate new recovery codes').click();
        await panel.locator('[data-two-factor-recovery]').first().waitFor();
        await notice(panel,'success','Recovery codes replaced.');
        const next = await panel.locator('[data-two-factor-recovery]').allTextContents();
        assert.equal(next.length,8);
        assert(!next.some(code=>codes.includes(code)));
        await link('Done').click();

        await go(current,'/auth/logout');
        const loginForm = current.locator('#ph-form-login-submit form');
        await loginForm.locator('input[name=email]').fill(source.email);
        await loginForm.locator('input[name=password]').fill(source.password);
        await Promise.all([current.waitForURL(origin+'/auth/login/2fa'),loginForm.locator('.btn-submit-login').click()]);
        const verify = current.getByRole('button',{name:'Verify and continue',exact:true});
        const freshCode = () => totp(key,Math.max(Math.floor(Date.now() / 30000),activationStep + 1));
        await current.getByLabel('Authentication code').fill(freshCode());
        await current.route(origin+'/auth/login/2fa',route=>route.abort(),{times:1});
        await verify.click();
        await notice(current,'danger','Could not verify your sign-in. Try again.');
        assert(await verify.isEnabled());
        await current.getByLabel('Authentication code').fill(freshCode());
        await submitWithSpinner(current,verify,'/auth/login/2fa');
        await notice(current,'success','Two-factor verification successful.');
        await current.waitForURL(origin+'/dashboard',{timeout:7000});
        await probeWeb(current,200);
        pass('Authenticator login shows success before the dashboard when a slot is available and recovers from a network failure');

        const expired = await page();
        await go(expired,'/auth/login');
        const expiredLogin = expired.locator('#ph-form-login-submit form');
        await expiredLogin.locator('input[name=email]').fill(source.email);
        await expiredLogin.locator('input[name=password]').fill(source.password);
        await Promise.all([expired.waitForURL(origin+'/auth/login/2fa'),expiredLogin.locator('.btn-submit-login').click()]);
        await expired.request.get(origin+'/auth/login');
        await expired.getByLabel('Authentication code').fill(wrongCode);
        await expired.getByRole('button',{name:'Verify and continue',exact:true}).click();
        await notice(expired,'danger','Your verification session expired. Please sign in again.');
        await expired.waitForURL(origin+'/auth/login',{timeout:7000});
        await probeWeb(expired,401);
        pass('Invalidated verification shows a danger Notice, then returns to login without creating a session');

        await go(current,'/account/two-factor');
        await link('Turn off 2FA').click();
        await panel.getByLabel('Current password').fill(source.password);
        const disabled = current.waitForResponse(response=>response.url().endsWith('/account/two-factor/disable'));
        await action('Turn off 2FA').click();
        assert.equal((await disabled).status(),200,'Disable 2FA response');
        await panel.getByText('Not set up',{exact:true}).waitFor();
        await notice(panel,'success','Two-factor authentication turned off.');
        assert.deepEqual(errors,[]);
        pass('Recovery-code regeneration and turning off 2FA require re-authentication');
        fs.writeFileSync(path.join(evidence,'results.json'),JSON.stringify({browser:engine,version:browser.version(),checks,errors},null,2));
    } finally {
        await browser.close();
    }
}

run().catch(error => { console.error(error.message); process.exitCode=1; });
