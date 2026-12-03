import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const artifacts = dirname(fileURLToPath(import.meta.url));
const repo = resolve(artifacts, '../..');
const moduleRoot = 'resources/pagebuilder_elementor_v24/modules';
const manifestSearch = spawnSync('rg', ['--files', moduleRoot, '-g', 'module.json'], { cwd: repo, encoding: 'utf8' });
assert.equal(manifestSearch.status, 0, manifestSearch.stderr);
const catalog = new Map(await Promise.all(manifestSearch.stdout.trim().split(/\r?\n/).map(async file => {
  const manifest = JSON.parse(await readFile(join(repo, file), 'utf8'));
  const moduleFolder = relative(join(repo, moduleRoot), dirname(join(repo, file))).replaceAll('\\', '/');
  return [manifest.type, { ...manifest, moduleFolder }];
})));

const shared = { viewport: '.pb-pro-carousel__viewport', track: '.pb-pro-carousel__track' };
const widgets = [
  { type: 'image_carousel', root: '.pb-image-carousel', viewport: '.pb-image-carousel__viewport', track: '.pb-image-carousel__track' },
  { type: 'carousel', root: '.pb-pro-carousel', ...shared },
  { type: 'hero_slider', root: '.pb-hero-slider', viewport: '.pb-hero-slider__viewport', track: '.pb-hero-slider__track' },
  { type: 'media_carousel', root: '.pb-pro-media-carousel', ...shared },
  { type: 'reviews', root: '.pb-pro-reviews', ...shared },
  { type: 'slides', root: '.pb-pro-slides', viewport: '.pb-pro-slides__viewport', track: '.pb-pro-slides__track' },
  { type: 'testimonial_carousel', root: '.pb-pro-testimonial-carousel', ...shared },
];
const cases = [
  ...widgets,
  { ...widgets[2], variant: 'vertical' },
  ...['crop', 'coverflow', 'slideshow', 'fade', 'cube'].map(variant => ({ ...widgets[3], variant })),
];

function seedEditor(caseId) {
  const [type, variant] = caseId.split(':');
  const registry = window.PageBuilderElementorV24Widgets;
  const settings = Object.assign(registry.get(type).defaults(), {
    autoplay: false, transitionSpeed: 140, animationSpeed: 140,
    slidesToShow: 1, slidesToShowTablet: 1, slidesToShowMobile: 1,
  });
  const count = variant === 'crop' ? 3 : 4;
  const photos = Array.from({ length: count }, (_, i) => ({
    id: 'qa-image-' + i, url: '/qa-images/' + i + '.jpg', title: 'Slide ' + (i + 1),
  }));
  if (type === 'image_carousel') {
    settings.images = photos;
    settings.imageStretch = true;
  }
  if (Array.isArray(settings.slides)) {
    const originals = settings.slides;
    settings.slides = photos.map((photo, i) => ({
      ...originals[i % originals.length], id: photo.id, imageUrl: photo.url,
      backgroundImage: photo.url, title: photo.title,
    }));
  }
  if (Array.isArray(settings.items)) {
    const originals = settings.items;
    settings.items = photos.map((photo, i) => ({
      ...originals[i % originals.length], id: photo.id, imageUrl: photo.url,
      title: photo.title, name: photo.title,
    }));
  }
  if (variant === 'vertical') settings.direction = 'vertical';
  if (variant === 'fade' || variant === 'cube') settings.effect = variant;
  if (variant === 'slideshow' || variant === 'coverflow') settings.skin = variant;
  if (variant === 'crop' || variant === 'coverflow') {
    Object.assign(settings, { slidesToShow: 3, slidesToShowTablet: 3, slidesToShowMobile: 3 });
  }
  if (variant === 'crop') Object.assign(settings, { sideSlidesMode: 'crop', sideSlidesCrop: '75%' });
  const container = Object.assign(registry.get('container').defaults(), { displayType: 'flex', direction: 'column' });
  window.PAGE_BUILDER_ELEMENTOR_V24_CONTEXT.pageData = {
    page_name: 'Slide Widget Canvas QA', status: 'draft',
    vars: [{ id: 'qa-container', type: 'container', settings: container, children: [{ id: 'qa-widget', type, settings }] }],
  };
}

const exampleFixture = await readFile(join(repo, 'project-artifacts/media-carousel-side-crop-20261203_145551/editor-fixture.mjs'), 'utf8');
const fixtureModules = Object.fromEntries(['container', ...widgets.map(widget => widget.type)].map(type => [type, catalog.get(type).moduleFolder]));
const seedStart = exampleFixture.indexOf('const seed =');
const bootStart = exampleFixture.indexOf('const boot =', seedStart);
assert.ok(seedStart > 0 && bootStart > seedStart);
const inlineSeed = "const seed = itemCount => '<script>(' + " + JSON.stringify(seedEditor.toString()) + " + ')(' + JSON.stringify(itemCount) + ');</script>';\n\n";
const fixture = (exampleFixture.slice(0, seedStart) + inlineSeed + exampleFixture.slice(bootStart))
  .replace(/const modules = \{[\s\S]*?\n\};/, 'const modules = ' + JSON.stringify(fixtureModules, null, 2) + ';')
  .replaceAll('itemCount', 'caseId')
  .replace('caseId = 5', 'caseId');
const fixturePath = join(artifacts, 'widget-editor-fixture.mjs');
await writeFile(fixturePath, fixture);
const { mountEditor } = await import(pathToFileURL(fixturePath));

function frame(page) {
  return page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function position(root, info) {
  return root.evaluate((node, { viewport, track }) => {
    const view = viewport ? node.querySelector(viewport) : node;
    const deck = track ? node.querySelector(track) : view;
    const dots = Array.from(node.querySelectorAll('button[aria-label^="Go to slide "]'));
    const selected = dots.findIndex(button => button.matches('.active, .is-active, [aria-current="true"], [aria-selected="true"]'));
    const rect = view.getBoundingClientRect();
    const offset = deck.getBoundingClientRect();
    return { active: selected >= 0 ? selected + 1 : null, dots: dots.length, width: rect.width, x: offset.left - rect.left, y: offset.top - rect.top,
      runtime: node.getAttribute('data-pb-pro-ready') };
  }, info);
}

async function observeClick(page, root, info, label) {
  const before = await position(root, info);
  const button = root.getByRole('button', { name: label, exact: true });
  if (!(await button.count())) return { before: before.active, after: before.active, works: false, reason: 'control missing' };
  try {
    await button.click({ timeout: 1500 });
    await frame(page);
    const after = await position(root, info);
    return { before: before.active, after: after.active, works: before.active !== after.active };
  } catch (error) {
    return { before: before.active, after: before.active, works: false, reason: error.message.split('\n')[0] };
  }
}

async function drag(page, root, info) {
  const viewport = info.viewport ? root.locator(info.viewport) : root;
  await viewport.evaluate((view, track) => Promise.allSettled((view.querySelector(track) || view).getAnimations().map(animation => animation.finished)), info.track);
  const bounds = await viewport.boundingBox();
  assert.ok(bounds && bounds.width > 50 && bounds.height > 40, info.type + ' viewport');
  const vertical = info.variant === 'vertical';
  const distance = -Math.min(vertical ? bounds.height * .30 : bounds.width * .32, 140);
  const x = bounds.x + 0.52 * bounds.width;
  const y = Math.min(bounds.y + 0.53 * bounds.height, 820);
  await page.mouse.move(x, y);
  await frame(page);
  const before = await position(root, info);
  await page.evaluate(() => { window.widgetDrags = 0; });
  await page.mouse.down();
  await page.mouse.move(x + (vertical ? 0 : distance), y + (vertical ? distance : 0), { steps: 9 });
  await frame(page);
  const held = await position(root, info);
  await page.mouse.up();
  const snap = info.variant === 'crop' ? null : await viewport.locator(info.track).evaluate((deck, vertical) => {
    const offset = () => {
      const rect = deck.getBoundingClientRect();
      const viewport = deck.parentElement.getBoundingClientRect();
      return vertical ? rect.top - viewport.top : rect.left - viewport.left;
    };
    const animations = deck.getAnimations();
    if (!animations.length) return null;
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = 0;
    }
    const start = offset();
    for (const animation of animations) animation.currentTime = animation.effect.getComputedTiming().duration / 2;
    const middle = offset();
    for (const animation of animations) animation.finish();
    return { start, middle, rest: offset() };
  }, vertical);
  await viewport.evaluate((view, track) => Promise.allSettled(view.querySelector(track).getAnimations().map(animation => animation.finished)), info.track);
  const after = await position(root, info);
  const widgetDrags = await page.evaluate(() => window.widgetDrags);
  const shift = Math.round((vertical ? held.y - before.y : held.x - before.x) * 100) / 100;
  return {
    pointerDistance: Math.round(distance), viewportWidth: Math.round(before.width),
    before: before.active, held: held.active, after: after.active, shift,
    changesSlide: before.active !== after.active && widgetDrags === 0,
    followsPointer: Math.sign(shift) === Math.sign(distance) && Math.abs(shift) >= Math.abs(distance) * .5 && before.active === held.active && widgetDrags === 0,
    snap: snap ? { ...snap, releaseDelta: Math.abs(snap.start - (vertical ? held.y : held.x)) } : null,
    widgetDrags, runtime: before.runtime,
  };
}

const browser = await chromium.launch({
  executablePath: 'C:/Users/aruna/AppData/Local/ms-playwright/chromium_headless_shell-1237/chrome-headless-shell-win64/chrome-headless-shell.exe',
});
const report = {
  catalog: { manifests: catalog.size, toolbox: [...catalog.values()].filter(module => module.toolbox).length, slideWidgets: widgets.length },
  cases: [],
  errors: [],
};
try {
  for (const info of cases) {
    const id = [info.type, info.variant].filter(Boolean).join(':');
    const page = await mountEditor(browser, id);
    try {
      page.on('pageerror', error => report.errors.push({ id, error: error.message }));
      await page.evaluate(() => {
        window.widgetDrags = 0;
        document.addEventListener('start', event => {
          if (event.item?.matches('[data-node-id="qa-widget"]')) window.widgetDrags++;
        }, true);
      });
      const root = page.locator('[data-node-id="qa-widget"]').locator(info.root);
      await root.waitFor();
      for (const device of ['Desktop', 'Mobile']) {
        await page.getByTitle(device, { exact: true }).click();
        await root.scrollIntoViewIfNeeded();
        await frame(page);
        const initial = await position(root, info);
        assert.ok(initial.dots >= 2 && initial.active, id + ' has at least two navigation positions');
        await observeClick(page, root, info, 'Go to slide 1');
        const arrow = await observeClick(page, root, info, 'Next slide');
        const dot = await observeClick(page, root, info, 'Go to slide ' + (arrow.after === 1 ? 2 : 1));
        await observeClick(page, root, info, 'Go to slide 1');
        const gesture = await drag(page, root, info);
        const result = { id, device, label: catalog.get(info.type).label, arrow, dot, gesture };
        report.cases.push(result);
        console.log(JSON.stringify({id, device, arrow: arrow.works, dot: dot.works, ...gesture}));
      }
    } catch (error) {
      report.errors.push({ id, error: error.message });
      console.log(JSON.stringify(report.errors.at(-1)));
    } finally {
      await page.context().close();
    }
  }
  await writeFile(join(artifacts, 'canvas-widget-snap.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({tested: report.cases.length, errors: report.errors.length}));
  assert.deepEqual(report.errors, []);
  assert.equal(report.cases.length, cases.length * 2);
  for (const entry of report.cases) {
    const label = entry.id + ' ' + entry.device;
    assert.ok(entry.arrow.works && entry.dot.works, label + ' click navigation');
    assert.ok(entry.gesture.changesSlide && entry.gesture.followsPointer, label + ' follows the pointer and snaps');
    assert.ok(Math.abs(entry.gesture.shift - entry.gesture.pointerDistance) < 2, label + ' matches screen coordinates');
    if (entry.id !== 'media_carousel:crop') {
      const snap = entry.gesture.snap;
      assert.ok(snap && snap.releaseDelta < 2, label + ' release starts from the last held position ' + JSON.stringify(snap));
      assert.ok(Math.min(snap.start, snap.rest) < snap.middle && snap.middle < Math.max(snap.start, snap.rest), label + ' moves toward its resting position during snap');
    }
  }
} finally {
  await browser.close();
}
