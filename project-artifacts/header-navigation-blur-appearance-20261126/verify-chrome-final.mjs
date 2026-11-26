import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir, writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {openEditor, origin, openPanel, choice} from '../header-navigation-full-reaudit-20261126/browser-support.mjs';

const {chromium}=createRequire(import.meta.url)(process.env.PHOENIX_AUDIT_PLAYWRIGHT);
const output=join(dirname(fileURLToPath(import.meta.url)),'chrome-visual-final');
await mkdir(output);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const context=await browser.newContext({viewport:{width:1720,height:820},ignoreHTTPSErrors:true});
const page=await context.newPage();
const report={browser:browser.version()};

async function observe(target, filter) {
    await target.waitForFunction(value=>{
        const header=document.querySelector('.ph-fe-header-configured.is-after-scroll');
        return header && getComputedStyle(header,'::before').backdropFilter===value;
    },filter);
    return target.evaluate(async ()=>{
        const activeHeader=document.querySelector('.ph-fe-header-configured');
        await Promise.race([
            Promise.allSettled(activeHeader.getAnimations({subtree:true}).map(animation=>animation.finished)),
            new Promise(done=>setTimeout(done,550))
        ]);
        const header=document.querySelector('.ph-fe-header-configured');
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=1;
        const ctx=canvas.getContext('2d');
        ctx.fillStyle=getComputedStyle(header).backgroundColor;
        ctx.fillRect(0,0,1,1);
        return {paint:Array.from(ctx.getImageData(0,0,1,1).data),blur:getComputedStyle(header,'::before').backdropFilter};
    });
}

try {
    const frame=await openEditor(page);
    await openPanel(page,'advanced');
    await page.locator('#headerNavigationActive').setChecked(true);
    await choice(page,'headerBehavior','fixed');
    await page.locator('#animateScroll').setChecked(true);
    await page.locator('#transparentStart').setChecked(false);
    await openPanel(page,'layout');
    await page.locator('#innerBg').setChecked(false);
    await openPanel(page,'style');
    await page.locator('#headerBg').fill('#ffffff');
    await page.locator('#scrolledBg').fill('#ffffff');
    await page.locator('#headerBlurBefore').setChecked(false);
    await page.locator('#headerBlurAfter').setChecked(true);
    await page.locator('#headerBlurAfterIntensity').evaluate(el=>{
        el.value=32;
        el.dispatchEvent(new Event('input',{bubbles:true}));
    });
    await frame.evaluate(()=>scrollTo(0,70));
    report.preview=await observe(frame,'blur(32px)');
    assert.ok(Math.abs(report.preview.paint[3]-191)<=1);
    const draft=await frame.evaluate(()=>({
        headerClass:document.querySelector('.ph-fe-header-configured').className,
        styles:document.querySelector('style[data-frontend-header-styles]').textContent
    }));
    await page.locator('#headerBlurHeading').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    const currentHeader=frame.locator('.ph-fe-header-configured');
    report.box=await currentHeader.boundingBox();
    await page.screenshot({path:join(output,'after-scroll-blur.png'),animations:'disabled'});
    await currentHeader.evaluate(el=>el.style.setProperty('--ph-fe-header-blur-after-scroll','none'));
    const control=await observe(frame,'none');
    assert.deepEqual(control.paint,report.preview.paint);
    await page.screenshot({path:join(output,'after-scroll-same-color-no-filter.png'),animations:'disabled'});

    const home=await context.newPage();
    await home.setViewportSize({width:1440,height:400});
    await home.goto(origin+'/home?header-audit=after-scroll-blur',{waitUntil:'load'});
    await home.locator('#ph-app-coverimage').waitFor();
    await home.evaluate(({headerClass,styles})=>{
        const header=document.querySelector('.ph-fe-header');
        const style=document.querySelector('style[data-frontend-header-styles]') || document.createElement('style');
        if(!style.isConnected) document.head.append(style);
        style.textContent=styles;
        header.className=headerClass;
        document.dispatchEvent(new Event('frontend-header-navigation:refresh'));
        scrollTo(0,70);
    },draft);
    report.homeWithDraftStyles=await observe(home,'blur(32px)');
    assert.deepEqual(report.homeWithDraftStyles,report.preview);
    report.passed=true;
} finally {
    await writeFile(join(output,'results.json'),JSON.stringify(report,null,2)+'\n');
    await browser.close();
}

