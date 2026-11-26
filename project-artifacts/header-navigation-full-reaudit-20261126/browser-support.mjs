import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const playwright = require(process.env.PHOENIX_AUDIT_PLAYWRIGHT);
export const origin = 'https://laravel-13-phoenix.aruna';
export const editorPath = '/awesome_admin/header-navigation';
export const artifactDir = fileURLToPath(new URL('.', import.meta.url));

export async function saveJson(name, value) {
    await writeFile(join(artifactDir, name), JSON.stringify(value, null, 2) + '\n');
}

export function delayForPaint(page) {
    return page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

export async function launch({ width = 1600, height = 1000 } = {}) {
    const browser = await playwright.chromium.launch();
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const saves = [];
    let saveResponse = null;

    // Keep the real editor read-only, including when its Save button is exercised.
    await context.route(origin + editorPath, async route => {
        if (route.request().method() !== 'POST') return route.continue();
        saves.push(route.request().postDataJSON());
        const response = await saveResponse?.(saves.at(-1));
        if (response) return route.fulfill({ json: response.json, status: response.status });
        return route.abort();
    });

    return { browser, context, page, errors, saves, setSaveResponse: callback => { saveResponse = callback; } };
}

export async function openEditor(page) {
    await page.goto(origin + editorPath, { waitUntil: 'domcontentloaded' });
    if (new URL(page.url()).pathname === '/auth/login') {
        const form = page.locator('form[action$="/auth/login"]');
        const loginEmail = process.env.PHOENIX_AUDIT_EMAIL;
        const loginPassword = process.env.PHOENIX_AUDIT_PASSWORD;
        if (!loginEmail || !loginPassword) throw new Error('Missing local test login variables');
        await form.locator('input[name="email"]').fill(loginEmail);
        await form.locator('input[name="password"]').fill(loginPassword);
        await form.locator('input[type="submit"]').click();
        await page.waitForURL(url => url.pathname !== '/auth/login', { timeout: 15000 });
        if (new URL(page.url()).pathname !== editorPath) {
            await page.goto(origin + editorPath, { waitUntil: 'domcontentloaded' });
        }
    }
    await page.locator('#headerPreviewPage[data-preview-state="ready"]').waitFor({timeout: 30000});
    return page.frame({url: origin + editorPath + '/preview-page'});
}

export function currentConfig(page) {
    return page.locator('#jsonOutput').evaluate(element => JSON.parse(element.textContent));
}

export async function openPanel(page, tab, control) {
    await page.locator(`[data-inspector-tab="${tab}"]`).click();
    if (!control) return;
    const group = page.locator(`[data-inspector-panel="${tab}"] details.header-setting-group`).filter({ has: page.locator(control) });
    const summary = group.locator(':scope > summary');
    if (await group.count() && (await group.getAttribute('open')) === null) await summary.click();
}

export function choice(page, control, value) {
    return page.locator(`[data-control="${control}"] button[data-value="${value}"]`).click();
}

export async function scrollStage(page, top) {
    const frame = page.frame({url: origin + editorPath + '/preview-page'});
    await frame.evaluate(y => window.scrollTo({top:y, behavior:'instant'}), top);
    await delayForPaint(frame);
}

export async function setBoxLinked(page, name, linked) {
    const toggle = page.locator('#' + name + 'Linked');
    if (((await toggle.getAttribute('aria-pressed')) === 'true') !== linked) await toggle.click();
}

export async function setSides(page, box, values) {
    for (const [index, side] of ['Top', 'Right', 'Bottom', 'Left'].entries()) {
        await page.locator('#' + box + side).fill(String(values[index]));
    }
}
