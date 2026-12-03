const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { chromium } = require(process.env.PHOENIX_QA_PLAYWRIGHT);

const live = 'https://laravel-13-phoenix.aruna';
const fixture = 'http://127.0.0.1:18743';
const aliases = {
  'extending-css-bootstrap-5': 'BOOTSTRAP UTILITIES',
  'phoenix-cms': 'PHOENIX COMPONENTS',
  'theme-responsive-typography': 'RESPONSIVE TYPOGRAPHY',
};
const canonical = readFileSync(resolve(__dirname, '../../public/assets/css/shared/phoenix-shared.css'), 'utf8');

async function inspect() {
  const browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.route('**/*', route => {
    const origin = new URL(route.request().url()).origin;
    return origin === live || origin === fixture ? route.continue() : route.abort();
  });
  const output = { browser: 'Chrome ' + browser.version(), endpoints: {}, pages: {} };
  try {
    for (const [alias, label] of Object.entries(aliases)) {
      const url = live + '/assets/css/shared/' + alias + '.css';
      const response = await context.request.get(url);
      const body = await response.body();
      const etag = response.headers().etag;
      const section = canonical.match(new RegExp('/\\* START: ' + label + ' \\*/\\r?\\n([\\s\\S]*?)\\r?\\n/\\* END: ' + label + ' \\*/'))[1];
      assert.equal(response.status(), 200);
      assert.ok(response.headers()['content-type'].startsWith('text/css'));
      assert.deepEqual(body, Buffer.from(section));
      assert.equal(etag, '"' + createHash('sha256').update(body).digest('hex') + '"');
      const notModified = await context.request.get(url, { headers: { 'If-None-Match': etag } });
      assert.equal(notModified.status(), 304);
      assert.equal(response.headers()['set-cookie'], undefined);
      output.endpoints[alias] = { status: response.status(), bytes: body.length, matchingSource: true, conditionalStatus: notModified.status() };
    }

    const targets = [
      ['Laragon /home', live + '/home'],
      ['Laragon /article', live + '/article'],
      ['Laragon /auth/login', live + '/auth/login'],
      ['QA Site Config', fixture + '/awesome_admin/config'],
      ['QA Header Navigation', fixture + '/awesome_admin/header-navigation'],
    ];

    for (const [name, url] of targets) {
      const page = await context.newPage();
      const requests = new Map();
      page.on('response', response => {
        if (response.request().resourceType() === 'stylesheet') {
          requests.set(response.url(), response.status());
        }
      });
      try {
        const response = await page.goto(url, { waitUntil: 'load', timeout: 20000 });
        function readStyles() {
          return {
            links: [...document.querySelectorAll('link[rel~="stylesheet"]')].map(link => link.href),
            inlineStyleElements: document.querySelectorAll('style').length,
            widgetStyles: document.querySelectorAll('[data-pb-module-style]').length,
          };
        }
        output.pages[name] = { status: response.status(), url: page.url(), ...await page.evaluate(readStyles) };
        if (name === 'QA Header Navigation') {
          const iframe = page.frameLocator('#headerPreviewPage');
          await iframe.locator('header.ph-fe-header').waitFor();
          output.pages[name].preview = await iframe.locator('html').evaluate(readStyles);
        }
        output.pages[name].responses = Object.fromEntries(requests);
      } finally {
        await page.close();
      }
    }

    const versions = [];
    for (let index = 0; index < 2; index++) {
      const body = await (await context.request.get(live + '/home')).text();
      const version = body.match(/\/assets\/css\/shared\/phoenix-cms\.css\?v=([^"&]+)/)?.[1];
      versions.push(version);
      if (!index) await new Promise(resolve => setTimeout(resolve, 1200));
    }
    output.homepageSharedCssQueryVersions = versions;
    writeFileSync(resolve(__dirname, 'browser-css.json'), JSON.stringify(output, null, 2) + '\n');
    for (const [name, page] of Object.entries(output.pages)) {
      console.log(name + ' ' + page.status + ' ' + page.links.length + ' CSS links' + (page.preview ? ', iframe ' + page.preview.links.length : ''));
    }
    console.log('Shared CSS alias content and 304 matched for ' + Object.keys(output.endpoints).length + ' endpoints');
    console.log('Homepage phoenix-cms.css query versions ' + versions.join(' -> '));
  } finally {
    await browser.close();
  }
}

inspect().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
