// Models provider behavior. No API writes, external redirect following or edits to hosts/DNS.
import assert from 'node:assert/strict';
import { createServer, request } from 'node:http';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, webkit } from 'playwright';
import { fixtureCatalog } from '../../catalog-fixture.mjs';

const apex = 'https://catscout.app';
const legacy = 'https://catsafe.robertluo.dev';
const www = 'https://www.catscout.app';
const assets = 'http://127.0.0.1:3147';
const next = 'http://127.0.0.1:3150';
const profile = '/plants/golden-pothos?returnTo=%2Fplants%3Fq%3Dpothos';
const filtered = '/plants?q=lily&safety=toxic_only';
const paths = ['/', filtered, profile, '/plants?q=a+b&q=%26%2B&empty=&returnTo=%2Fplants%3Fq%3Da%2520b%26page%3D2'];

assert(process.argv[2], 'Pass the workspace printed by build.mjs rehearsal');
const workspace = resolve(process.argv[2]);
const { makeDraft } = await import(pathToFileURL(resolve(workspace, 'src/lib/corrections.ts')));
const encoded = makeDraft({ id: 'test /?#', name: 'Test', category: 'Name or alias', description: '', source: '' });
for (const body of [encoded.text, new URL(encoded.href).searchParams.get('body')]) {
  assert(body.includes(apex + '/plants/test%20%2F%3F%23'));
}

// Redirects are exact-host only. Match the Netlify forced splat and Cloudflare
// dynamic redirect in the runbook. Never parse or rebuild nested query parameters.
function redirect(url, phase) {
  const { hostname, protocol, pathname, search } = url;
  const suffix = pathname + search;
  if (hostname === 'catsafe.robertluo.dev') {
    if (phase === 'cutover') return apex + suffix;
    if (protocol === 'http:') return legacy + suffix;
  }
  if (hostname === 'www.catscout.app' || (hostname === 'catscout.app' && protocol === 'http:')) {
    return apex + suffix;
  }
  return null;
}

async function trace(start, phase, cached = false) {
  const visited = new Set();
  let url = new URL(start);
  for (;;) {
    assert(!visited.has(url.href) && visited.size < 3, 'Redirect loop at ' + url.href);
    visited.add(url.href);
    const location = redirect(url, cached && url.origin === legacy ? 'cutover' : phase);
    if (!location) break;
    url = new URL(location);
  }
  assert([legacy, apex].includes(url.origin));
  const host = url.origin === apex ? assets : next;
  const response = await fetch(host + url.pathname + url.search, { redirect: 'manual' });
  assert.equal(response.status, 200, start);
  const html = await response.text();
  assert(html.includes('Cat Scout') && html.includes(url.origin), 'Unexpected origin for ' + start);
  return { final: url.href, hops: visited.size - 1 };
}

for (const path of paths) {
  for (const host of [legacy, www, apex]) {
    for (const scheme of ['http:', 'https:']) {
      const start = scheme + host.slice(6) + path;
      assert.deepEqual(await trace(start, 'cutover'), { final: apex + path, hops: Number(start !== apex + path) });
      const restored = (host === legacy ? legacy : apex) + path;
      assert.deepEqual(await trace(start, 'rollback'), { final: restored, hops: Number(start !== restored) });
    }
  }
  assert.deepEqual(await trace(legacy + path, 'rollback', true), { final: apex + path, hops: 1 });
}
for (const host of [assets, next, 'https://preview.workers.dev', 'https://deploy-preview-1--catsafe.netlify.app',
  'https://www.catscout.app.example.org', 'https://other.robertluo.dev']) {
  assert.equal(redirect(new URL(host + profile), 'cutover'), null);
}
console.log('24 cutover, 24 rollback, 4 cached redirects and 6 excluded hosts passed');

const sitemap = await (await fetch(assets + '/sitemap.xml')).text();
assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]), [apex + '/', apex + '/plants']);
assert((await (await fetch(assets + '/robots.txt')).text()).includes('Sitemap: ' + apex + '/sitemap.xml'));
assert.equal((await fetch(assets + '/cat-scout-preview.jpg')).status, 200);

// Use real HTTP 301s with loopback destinations so the browser cannot reach the public domains.
let phase = 'cutover';
let outage = false;
async function gateway(origin) {
  const server = createServer((req, res) => {
    const location = redirect(new URL(origin + req.url), phase);
    if (location) return res.writeHead(301, { Location: assets + location.slice(apex.length) }).end();
    // The same loopback host now serves the unmodified Next app.
    const upstream = request(next + req.url, {
      method: req.method, headers: { ...req.headers, host: new URL(next).host },
    }, response => {
      res.writeHead(response.statusCode, response.headers);
      response.pipe(res);
    });
    upstream.on('error', () => res.writeHead(502).end());
    req.pipe(upstream);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return { server, url: 'http://127.0.0.1:' + server.address().port };
}
const oldHost = await gateway(legacy);
const wwwHost = await gateway(www);
try {
  for (const [engine, mobile] of [[chromium, false], [webkit, true]]) {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: mobile ? { width: 375, height: 812 } : { width: 1366, height: 900 },
        isMobile: mobile, hasTouch: mobile });
      page.setDefaultTimeout(12000);
      await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async text => { window.copied = text; } },
      }));
      phase = 'cutover';
      outage = false;
      // Mock the data service and inject a failure only at the local apex.
      await fixtureCatalog(page, assets);
      await page.route(assets + '/**', route => outage
        ? route.fulfill({ status: 503, body: 'Local rehearsal outage' }) : route.continue());
      for (const { url } of [wwwHost, oldHost]) {
        await page.route(url + '/**', route => route.continue());
        const response = await page.goto(url + profile);
        assert.equal(response.status(), 200);
        assert.equal((await response.request().redirectedFrom().response()).status(), 301);
        assert.equal(page.url(), assets + profile);
        await page.getByRole('button', { name: 'Report a correction' }).click();
        const draft = await page.getByLabel('Email draft', { exact: true }).inputValue();
        const mail = new URL(await page.getByRole('link', { name: 'Open email draft' }).getAttribute('href'));
        assert.equal(mail.protocol, 'mailto:');
        assert.equal(mail.pathname, 'robertluo.dev@gmail.com');
        await page.getByRole('button', { name: 'Copy draft' }).click();
        // Textarea values normalize CRLF to LF.
        assert.equal((await page.evaluate(() => window.copied)).replaceAll('\r\n', '\n'), draft);
        for (const body of [draft, mail.searchParams.get('body')]) {
          assert(body.split(/\r?\n/).includes(apex + '/plants/golden-pothos') && !body.includes('returnTo'));
        }
      }
      await page.goto(oldHost.url + filtered);
      await page.getByRole('button', { name: /Open details for Calla Lily/ }).waitFor();
      assert.equal(page.url(), assets + filtered);
      assert.equal(await page.getByRole('button', { name: /^Open details for / }).count(), 5);
      await page.goto(assets);
      for (const [selector, attribute, suffix] of [
        ['link[rel="canonical"]', 'href', '/'], ['meta[property="og:url"]', 'content', '/'],
        ['meta[property="og:image"]', 'content', '/cat-scout-preview.jpg'],
        ['meta[name="twitter:image"]', 'content', '/cat-scout-preview.jpg'],
      ]) assert.equal(new URL(await page.locator(selector).first().getAttribute(attribute)).href, apex + suffix);
      // After removing the legacy rule, the Next app must answer on its own again.
      outage = true;
      // Playwright may skip request interception after a redirect, so probe the failed target directly.
      assert.equal((await page.goto(assets + profile)).status(), 503);
      phase = 'rollback';
      const restored = await page.goto(oldHost.url + profile);
      assert.equal(restored.status(), 200);
      assert.equal(restored.request().redirectedFrom(), null);
      assert.equal(page.url(), oldHost.url + profile);
      await page.getByRole('button', { name: 'Report a correction' }).click();
      const original = await page.getByLabel('Email draft', { exact: true }).inputValue();
      assert(original.includes(legacy + '/plants/golden-pothos') && !original.includes(apex));
      console.log(engine.name(), '301 navigation, filters, metadata, clipboard, mail and restored Next profile passed');
    } finally {
      await browser.close();
    }
  }
} finally {
  oldHost.server.close();
  wwwHost.server.close();
}
