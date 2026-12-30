// Use only local fixtures for failure, correction and removal simulations.
import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
import { rows } from '../../catalog-fixture.mjs';

const base = 'http://127.0.0.1:3147';
const directory = await fetch(base + '/plants');
assert.equal(directory.status, 200);
assert.match(directory.headers.get('cache-control'), /must-revalidate/);
assert.equal((await directory.text()).match(/<button\b[^>]*aria-label="Open details for /g)?.length, 20);
assert.equal((await fetch(base + '/plants', {
  headers: { 'If-None-Match': directory.headers.get('etag') },
})).status, 304);
assert.equal((await fetch(base + '/plants/not-in-the-catalog')).status, 404);

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.setDefaultTimeout(10000);
    let mode = 'hold';
    let release;
    const hold = new Promise(resolve => { release = resolve; });
    await page.route(url => url.origin !== base, async route => {
      const url = new URL(route.request().url());
      assert.equal(url.origin, 'http://127.0.0.1:3148');
      const table = url.pathname.split('/').at(-1);
      let data = rows[table];
      if (mode === 'hold') await hold;
      if (table === 'plants') {
        if (mode === 'empty') data = [];
        if (mode === 'removed') data = data.filter(plant => plant.id !== 'golden-pothos');
      }
      return route.fulfill({ json: data, headers: { 'access-control-allow-origin': '*' } });
    });
    const cards = page.locator('button[aria-label^="Open details for "]:visible');
    await page.goto(base + '/plants?q=lily&safety=toxic_only', { waitUntil: 'domcontentloaded' });
    await page.locator('.animate-skeleton-shimmer').first().waitFor();
    assert.equal(await cards.count(), 0);
    release();
    await cards.first().waitFor();
    assert.equal(await cards.count(), 5);
    mode = 'removed';
    await page.goto(base + '/plants?q=pothos');
    await cards.first().waitFor();
    assert.equal(await cards.count(), 1);
    assert.match(await cards.first().getAttribute('aria-label'), /Satin Pothos/);
    const img = cards.first().locator('img');
    await img.evaluate(image => image.decode());
    assert.match(await img.evaluate(image => image.currentSrc), /\/sizes\/\d+\/plant-photos\//);
    mode = 'empty';
    await page.goto(base + '/plants');
    await page.getByRole('button', { name: 'Retry' }).waitFor();
    assert.equal(await cards.count(), 0);
    mode = 'restored';
    await page.getByRole('button', { name: 'Retry' }).click();
    await cards.first().waitFor();
    assert.equal(await cards.count(), 20);
    await page.route('**/plant-photos/golden-pothos/**', route => route.abort());
    await page.goto(base + '/plants?q=pothos');
    await page.getByTestId('directory-placeholder-golden-pothos').waitFor();
    assert.equal(await cards.count(), 2);
    console.log(engine.name(), 'filtered loading, removal, responsive image, empty catalog, retry and fallback passed');
  } finally {
    await browser.close();
  }
}
