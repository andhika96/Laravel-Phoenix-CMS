import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { reversalChecks, runScenarios } from './scenarios.mjs';

const name = process.argv[2] || 'chromium';
const phase = process.argv[3] || 'after';
if (name === 'webkit') process.env.PLAYWRIGHT_BROWSERS_PATH = fileURLToPath(new URL('./browser-runtime/', import.meta.url));
const require = createRequire(import.meta.url);
const playwright = require(process.env.PHOENIX_AUDIT_PLAYWRIGHT);
const executable = {
    chrome: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    edge: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    brave: process.env.PHOENIX_AUDIT_BRAVE,
    uc: process.env.PHOENIX_AUDIT_UC,
}[name];
if (['chrome', 'edge', 'brave', 'uc'].includes(name) && !executable) throw new Error('Missing ' + name + ' binary');
const browserType = name === 'webkit' ? playwright.webkit : playwright.chromium;
const result = { name, phase, cases: [], errors: [] };
let browser;
try {
    browser = await browserType.launch({ executablePath: executable, headless: true });
    result.version = browser.version();
    const page = await browser.newPage({ viewport: { width: 1440, height: 380 }, ignoreHTTPSErrors: true });
    page.on('pageerror', error => result.errors.push(error.message));
    const response = await page.goto('https://laravel-13-phoenix.aruna/home', { waitUntil: 'domcontentloaded' });
    result.http = response.status();
    await page.locator('.splide__pagination__page.is-active').waitFor({ timeout: 10000 });
    await runScenarios((fn, arg) => page.evaluate(fn, arg), async deltas => {
        await page.mouse.move(400, 210);
        for (const delta of deltas) await page.mouse.wheel(0, delta);
    }, phase === 'before' ? ['momentum', 'three fast swipes', 'immediate reverse', 'last to first then first to last'] :
        phase === 'trusted' ? reversalChecks : null,
    test => {
        result.cases.push(test);
        console.log(name, test.name, test.passed ? 'pass' : JSON.stringify(test.failures));
    });
} catch (error) {
    result.failure = error.stack;
    console.error(String(error.message));
} finally {
    await browser?.close();
    await writeFile(new URL(`./${name}-${phase}.json`, import.meta.url), JSON.stringify(result, null, 2) + '\n');
}
if (result.failure || result.errors.length || result.cases.some(test => !test.passed)) process.exitCode = 1;
