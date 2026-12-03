import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from '@vue/compiler-dom';
import { compileStyle, parse } from '@vue/compiler-sfc';

const artifacts = dirname(fileURLToPath(import.meta.url));
const repo = resolve(artifacts, '../..');

export function qaImage(repo, index) {
  return join(repo, 'project-artifacts/media-carousel-potongan-samping-preview-20261203', 'foto-' + (100 + index) + '.jpg');
}
const origin = 'http://phoenix-carousel-qa.test';
const modules = {
  container: 'layout/container',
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


const seed = itemCount => `<script>
  const registry = window.PageBuilderElementorV24Widgets;
  const widget = registry.get('media_carousel').defaults();
  const container = registry.get('container').defaults();
  widget.autoplay = false;
  widget.transitionSpeed = 0;
  widget.items = widget.items.slice(0, ${itemCount}).map((item,index)=>({
    ...item,
    title: 'Media ' + (index+1),
    imageUrl: '/qa-images/' + index + '.jpg',
  }));
  window.PAGE_BUILDER_ELEMENTOR_V24_CONTEXT.pageData = {page_name:'Media Carousel QA',status:'draft',vars:[{
    id:'qa-container', type:'container', settings:{...container,displayType:'flex',direction:'column'}, children:[{
      id:'qa-carousel', type:'media_carousel', settings:widget,
    }],
  }]};
</script>`;

const boot = itemCount => '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phoenix Media Carousel QA</title>' +
  styles.map(file => '<link rel="stylesheet" href="/' + file + '">').join('') +
  '</head><body><div id="pbElementorV24App" v-cloak></div>' +
  scripts.map(file => '<script src="/' + file + '"></script>').join('') +
  '<script>window.PAGE_BUILDER_ELEMENTOR_V24_CONTEXT = {mode:"edit",editorVersion:"2.4",saveUrl:"/save",csrfToken:"qa"};' +
  'window["vue3-sfc-loader"] = {loadModule: (path) => import(path)};' +
  'window.PageBuilderElementorV24Widgets.configure(' + JSON.stringify(moduleCatalog) + ');</script>' +
  definitions + runtimes + seed(itemCount) + '<script src="/app.js"></script></body></html>';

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

export async function mountEditor(browser, itemCount = 5) {
  const context = await browser.newContext({ viewport: { width: 1680, height: 920 }, serviceWorkers: 'block' });
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === origin && url.pathname === '/save' && request.method() === 'POST') {
      return route.fulfill({ json: { message: 'Saved' } });
    }
    if (request.method() !== 'GET') return route.abort();
    if (url.hostname === 'www.youtube.com' && url.pathname.startsWith('/embed/')) {
      const body = '<!doctype html><body style="margin:0;display:grid;place-items:center;height:100vh;background:linear-gradient(135deg,#1c3553,#354b76);color:white;font:600 20px system-ui"><span>Video uji Media Carousel</span></body>';
      return route.fulfill({ contentType: 'text/html', body });
    }
    if (url.hostname === 'playground.elementor.com') {
      return route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#b8c4d4"/></svg>' });
    }
    if (url.origin !== origin) return route.abort();
    const photo = /^\/qa-images\/([0-4])\.jpg$/.exec(url.pathname);
    if (photo) return route.fulfill({ path: qaImage(repo, Number(photo[1])) });
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: boot(itemCount) });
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

