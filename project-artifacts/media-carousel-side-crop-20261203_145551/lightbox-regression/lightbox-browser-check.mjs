import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from '@vue/compiler-dom';
import { compileStyle, parse } from '@vue/compiler-sfc';

const artifacts = dirname(fileURLToPath(import.meta.url));
const repo = resolve(artifacts, '../../..');
const origin = 'http://phoenix-lightbox.test';
const modules = {
  container: 'layout/container',
  hero_slider: 'widgets/pro/hero-slider',
  media_carousel: 'widgets/pro/media-carousel',
};
const moduleCatalog = {};
const assets = new Map();
const scripts = [
  'node_modules/vue/dist/vue.global.prod.js',
  'node_modules/axios/dist/axios.min.js',
  'public/assets/plugins/sortable/sortable.1.10.2.min.js',
  'public/assets/plugins/vue/plugins/vue-draggable/js/vuedraggable.4.0.1.umd.min.js',
  'public/assets/vendor/pb-picker/picker.min.js',
  'public/js/pagebuilder_elementor_v24/frontend-runtime.js',
  'public/js/pagebuilder_elementor_v24/widget-registry.js',
];
const styles = [
  'node_modules/bootstrap/dist/css/bootstrap.min.css',
  'node_modules/bootstrap-icons/font/bootstrap-icons.css',
  'public/assets/plugins/fontawesome/5.15.3/css/all.min.css',
  'public/assets/vendor/pb-picker/picker.min.css',
  'public/assets/css/pagebuilder/elementor-v24/frontend_elementor_v24.css',
  'public/assets/css/pagebuilder/elementor-v24/pagebuilder_elementor_v24.css',
];
let definitions = '';
let runtimes = '';
for (const [type, folder] of Object.entries(modules)) {
  const directory = join(repo, 'resources/pagebuilder_elementor_v24/modules', folder);
  const manifest = JSON.parse(await readFile(join(directory, 'module.json'), 'utf8'));
  const routes = {};
  for (const [key, name] of Object.entries(manifest.assets)) {
    if (key === 'view') continue;
    const route = '/fixture/' + type + '/' + key + extname(name);
    routes[key] = route;
    assets.set(route, join(directory, name));
  }
  moduleCatalog[type] = { ...manifest, assets: routes };
  definitions += '<script src="' + routes.definition + '"></script>';
  if (routes.runtime) runtimes += '<script src="' + routes.runtime + '"></script>';
  if (routes.styles) styles.push(routes.styles.slice(1));
}
scripts.forEach(file => assets.set('/' + file, join(repo, file)));
styles.filter(file => !file.startsWith('fixture/')).forEach(file => assets.set('/' + file, join(repo, file)));
assets.set('/app.js', join(repo, 'public/js/pagebuilder_elementor_v24/app.js'));

const boot = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phoenix Lightbox QA</title>' +
  styles.map(file => '<link rel="stylesheet" href="/' + file + '">').join('') +
  '</head><body><div id="pbElementorV24App" v-cloak></div>' +
  scripts.map(file => '<script src="/' + file + '"></script>').join('') +
  '<script>window.PAGE_BUILDER_ELEMENTOR_V24_CONTEXT = {mode:"create",editorVersion:"2.4"};' +
  'window["vue3-sfc-loader"] = {loadModule: (path) => import(path)};' +
  'window.PageBuilderElementorV24Widgets.configure(' + JSON.stringify(moduleCatalog) + ');</script>' +
  definitions + runtimes + '<script src="/app.js"></script></body></html>';

async function vueModule(file, route) {
  const { descriptor, errors } = parse(await readFile(file, 'utf8'), { filename: file });
  assert.equal(errors.length, 0, String(errors[0] ?? ''));
  const scope = 'data-v-' + route.replace(/\W/g, '-');
  const css = descriptor.styles.map(style => compileStyle({ filename: file, id: scope, source: style.content, scoped: style.scoped }).code).join('\n');
  const render = compile(descriptor.template.content, { mode: 'function', prefixIdentifiers: true }).code;
  return descriptor.script.content.replace(/export\s+default/, 'const fixtureComponent =') +
    '\nfixtureComponent.render = (function(Vue){' + render + '})(window.Vue);' +
    '\nfixtureComponent.__scopeId = ' + JSON.stringify(scope) + ';' +
    '\nconst style = document.createElement("style"); style.textContent = ' + JSON.stringify(css) + ';' +
    '\ndocument.head.insertBefore(style, document.head.querySelector("style")); export default fixtureComponent;';
}

export async function mountEditor(browser) {
  const context = await browser.newContext({ viewport: { width: 1680, height: 920 }, serviceWorkers: 'block' });
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() !== 'GET') return route.abort();
    if (url.hostname === 'www.youtube.com' && url.pathname.startsWith('/embed/')) {
      const body = '<!doctype html><body style="margin:0;display:grid;place-items:center;height:100vh;background:linear-gradient(135deg,#1c3553,#354b76);color:white;font:600 20px system-ui"><span>Video uji Media Carousel</span></body>';
      return route.fulfill({ contentType: 'text/html', body });
    }
    if (url.hostname === 'playground.elementor.com') {
      return route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#b8c4d4"/></svg>' });
    }
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: boot });
    const file = assets.get(url.pathname);
    if (file?.endsWith('.vue')) {
      return route.fulfill({ contentType: 'text/javascript', body: await vueModule(file, url.pathname) });
    }
    if (file) return route.fulfill({ path: file });
    if (url.pathname.includes('/webfonts/') || url.pathname.includes('/font/fonts/')) {
      return route.fulfill({ path: join(repo, url.pathname.slice(1)) });
    }
    return route.fulfill({ status: 404, body: '' });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8500);
  await page.goto(origin, { waitUntil: 'domcontentloaded' });
  await page.locator('.canvas-region').waitFor();
  return page;
}

export function settingsField(scope, label) {
  return scope.getByText(label, { exact: true }).locator('xpath=ancestor::div[contains(@class,"pb-form-group")][1]');
}

export async function openVideo(page) {
  await page.getByRole('button', { name: /Hero Slider/ }).click();
  await page.locator('.pb-hero-slider').waitFor();
  await page.getByTitle('Back to Elements').click();
  await page.getByRole('button', { name: /Media Carousel/ }).click();
  const sidebar = page.locator('.side-panel');
  const firstSlide = sidebar.locator('.pb-pro-repeater__item').first();
  await firstSlide.waitFor();
  const header = firstSlide.locator('.pb-pro-repeater__header');
  if (await header.getAttribute('aria-expanded') !== 'true') await header.click();
  await settingsField(firstSlide, 'Type').locator('select').selectOption('video');
  await settingsField(firstSlide, 'Video Link').locator('input').fill('https://www.youtube.com/watch?v=M7lc1UVf-VE');
  await page.locator('.pb-pro-media-carousel').getByRole('button', { name: 'Play video', exact: true }).click();
  await page.locator('.pb-pro-media-lightbox[role=dialog]').waitFor();
}

export async function checkBounds(page, screenshot) {
  const boxes = await page.evaluate(() => {
    const bounds = (elem) => {
      const { left, right, top, bottom, width, height } = elem.getBoundingClientRect();
      return { left, right, top, bottom, width, height };
    };
    const region = bounds(document.querySelector('.canvas-region'));
    const bar = bounds(document.querySelector('.canvas-toolbar'));
    const dialog = document.querySelector('.pb-pro-media-lightbox[role=dialog]');
    const close = dialog.querySelector('button');
    const preview = { left: region.left, right: region.right, top: bar.bottom, bottom: region.bottom };
    return {
      preview,
      overlay: bounds(dialog),
      video: bounds(dialog.querySelector('iframe')),
      close: bounds(close),
      closeHit: close.contains(document.elementFromPoint(bounds(close).left + 22, bounds(close).top + 22)),
      overPreview: dialog.contains(document.elementFromPoint(preview.left + 4, preview.top + 4)),
    };
  });
  if (screenshot) await page.screenshot({ path: join(artifacts, screenshot) });
  const { preview, overlay, video, close, closeHit, overPreview } = boxes;
  for (const edge of ['left', 'right', 'top', 'bottom']) {
    assert.ok(Math.abs(overlay[edge] - preview[edge]) < 2,
      'Overlay ' + edge + ' berbeda dari preview. ' + JSON.stringify(boxes));
  }
  assert.ok(overPreview);
  assert.ok(closeHit && close.top >= overlay.top && close.right <= overlay.right);
  assert.ok(video.left >= overlay.left && video.right <= overlay.right &&
    video.top >= overlay.top && video.bottom <= overlay.bottom);
  assert.ok(Math.abs((video.left + video.right) - (overlay.left + overlay.right)) < 2);
  assert.ok(Math.abs((video.top + video.bottom) - (overlay.top + overlay.bottom)) < 2);
  assert.ok(Math.abs(video.width / video.height - 16 / 9) < 0.02);
  return boxes;
}
