// Run against a local build configured with the fixture URL in context/current-feature.md.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir } from 'node:fs/promises';
import { chromium, webkit } from 'playwright';

const origin = 'http://127.0.0.1:4140';
const fixtures = 'http://127.0.0.1:4139';
const data = {
  plants: [
    { id: 'one', names: ['Parlor Palm', 'Fixture species', 'Sample alias'] },
    { id: 'two', names: ['Test Palm'], safety_status: 'non_toxic' },
  ],
  citations: [{ plant_id: 'one', source_name: 'Fixture citation', source_url: fixtures + '/source' }],
  alternatives: [],
};
const server = createServer((request, response) => {
  const path = new URL(request.url, fixtures).pathname;
  response.setHeader('Access-Control-Allow-Origin', origin);
  response.setHeader(
    'Access-Control-Allow-Headers',
    request.headers['access-control-request-headers'] ?? 'authorization'
  );
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify(data[path.split('/').at(-1)] ?? []));
});
await mkdir('output/playwright', { recursive: true });
const useWebkit = process.argv.includes('--webkit');
const browser = await (useWebkit ? webkit : chromium).launch();
const errors = [];
try {
  await new Promise((resolve, reject) => server.once('error', reject).listen(4139, '127.0.0.1', resolve));
  // The WebKit scroll regression depends on the timing of the route transition.
  const rotationRuns = useWebkit ? 3 : 1;
  for (let run = 0; run < rotationRuns; run++) await checkRotation(browser);
  const page = await browser.newPage();
  page.setDefaultTimeout(7000);
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    // WebKit reports the existing Chromium-only viewport hint on every route.
    if (useWebkit && message.text() === 'Viewport argument key "interactive-widget" not recognized and ignored.')
      return;
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if ([origin, fixtures].includes(url.origin)) return route.continue();
    return route.abort();
  });
  const input = page.getByRole('combobox', { name: 'Search plants by name' });
  const options = page.getByRole('option');
  const visible = (locator) => locator.waitFor({ state: 'visible' });
  const home = async () => {
    await page.goto(origin);
    await visible(page.getByText('Popular plants'));
    await page.evaluate(() => document.fonts.ready);
  };
  for (const [width, height, visibleHeight] of [
    [1440, 900],
    [1920, 800],
    [820, 1180],
    [844, 390, 190],
    [390, 844, 360],
    [320, 640, 360],
  ]) {
    await page.setViewportSize({ width, height });
    await home();
    await visible(page.getByRole('heading', { name: /is this plant safe for your cat/i }));
    await visible(page.getByText('Cat Scout', { exact: true }));
    await visible(page.getByText(/professional veterinary advice/));
    const bounds = await input.boundingBox();
    assert(bounds.width <= 480 && bounds.height === 50 && bounds.y + bounds.height < height);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: 'output/playwright/' + (useWebkit ? 'webkit-' : 'home-') + width + '.png' });
    await input.click();
    await visible(page.getByText('Quick suggestions'));
    assert(await input.evaluate((field) => field.matches(':focus') && getComputedStyle(field).boxShadow !== 'none'));
    if (visibleHeight) {
      await input.fill('Palm');
      await visible(options.last());
      await page.setViewportSize({ width, height: visibleHeight });
      await page.waitForFunction(() => {
        const field = document.querySelector('[role="combobox"]');
        return field === document.activeElement && field.getBoundingClientRect().bottom <= innerHeight;
      });
      await visible(page.getByRole('button', { name: 'Close search' }));
      if (width > height) {
        await options.last().scrollIntoViewIfNeeded();
        const last = await options.last().boundingBox();
        assert(last.y >= 0 && last.y + last.height <= visibleHeight);
        assert.equal(await page.evaluate(() => scrollY), 0);
      }
      await input.fill('Test Palm');
      await visible(options.getByText('Evidence incomplete'));
      await visible(options.getByText('Unknown'));
      for (const control of [input, options.first(), page.getByRole('button', { name: 'Close search' })]) {
        const rect = await control.boundingBox();
        assert(rect.y >= 0 && rect.y + rect.height <= visibleHeight && rect.x >= 0 && rect.x + rect.width <= width);
      }
      await page.getByRole('button', { name: 'Close search' }).click();
      await page.setViewportSize({ width, height });
      assert.equal(await page.evaluate(() => scrollY), 0);
    } else {
      assert.equal(await page.getByRole('button', { name: 'Close search' }).count(), 0);
      await input.press('Escape');
    }
    assert.equal(await options.count(), 0);
  }
  // Reopen the dismissed phone panel and navigate using the on-screen action.
  await input.click();
  await input.fill('  Sample alias  ');
  await visible(options.getByText('Parlor Palm'));
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.waitForURL('**/plants/one?returnTo=%2F');
  await page.getByRole('button', { name: 'Back to Home' }).click();
  await visible(page.getByText('Popular plants'));
  await page.setViewportSize({ width: 1440, height: 900 });
  await input.click();
  for (const term of ['Parlor Palm', 'Fixture species', 'Sample alias']) {
    await input.fill(term);
    await visible(options.getByText('Parlor Palm'));
    assert.equal(await options.count(), 1);
    await input.press('Enter');
    await page.waitForURL('**/plants/one?returnTo=%2F');
    await page.getByRole('button', { name: 'Back to Home' }).click();
    await visible(page.getByText('Popular plants'));
  }
  await input.fill('Palm');
  await visible(options.getByText('Test Palm'));
  await input.press('ArrowDown');
  await visible(page.getByRole('option', { selected: true }).getByText('Parlor Palm'));
  await input.fill('missing');
  await input.press('Enter');
  assert.equal(page.url(), origin + '/');
  await visible(page.getByText(/No plants found/));
  await input.fill('Palm');
  await visible(options.getByText('Test Palm'));
  await input.press('ArrowUp');
  await visible(page.getByRole('option', { selected: true }).getByText('Test Palm'));
  await input.press('Enter');
  await page.waitForURL('**/plants/two?returnTo=%2F');
  await visible(page.getByText('Evidence incomplete').first());
  await page.getByRole('button', { name: 'Back to Home' }).click();
  await visible(page.getByText('Popular plants'));
  await input.click();
  await options.first().click();
  await visible(page.getByRole('link', { name: 'Open source' }));
  assert.equal(await page.getByRole('link', { name: 'Open source' }).getAttribute('href'), fixtures + '/source');
  const popup = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Open source' }).click();
  const source = await popup;
  await source.waitForURL(fixtures + '/source');
  await source.close();
  await home();
  await page.getByRole('button', { name: /Parlor Palm/ }).click();
  await page.waitForURL('**/plants/one?returnTo=%2F');
  await page.getByRole('heading', { level: 1, name: 'Parlor Palm' }).waitFor();
  await page.waitForLoadState('networkidle');
  assert.equal(await page.evaluate(() => scrollY), 0, 'Popular plant navigation must open at the top');
  await home();
  await page.getByRole('button', { name: 'View all' }).click();
  await page.waitForURL(origin + '/plants');
  await home();
  await page.getByRole('button', { name: 'Browse plants' }).click();
  await page.waitForURL(origin + '/plants');
  await visible(page.getByText('Parlor Palm', { exact: true }).first());
  assert.deepEqual(errors, []);
  // Fail the first catalog load with a simulated database error, then let Retry succeed.
  await page.evaluate(() => localStorage.clear());
  let release;
  const pending = new Promise((resolve) => {
    release = resolve;
  });
  await page.route(
    '**/rest/v1/plants?*',
    async (route) => {
      await pending;
      await route.fulfill({ status: 400, json: { message: 'Test failure' } });
    },
    { times: 1 }
  );
  await page.goto(origin);
  await input.click();
  await visible(page.getByText(/Loading plants/));
  release();
  await page.getByRole('button', { name: 'Retry' }).click();
  await visible(page.getByText('Quick suggestions'));
  assert.deepEqual(
    errors.filter((message) => !message.includes('400 (Bad Request)')),
    []
  );
  console.log('Home layout, search, detail, directory and retry passed.');
} finally {
  await browser.close();
  server.close();
}

async function checkRotation(browser) {
  const phone = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  phone.setDefaultTimeout(7000);
  const plants = Array.from({ length: 20 }, (_, i) => ({ id: String(i), names: ['Palm ' + i, 'Fixture species'] }));
  await phone.route('**/rest/v1/plants?*', (route) => route.fulfill({ json: plants }));
  await phone.goto(origin);
  await phone.getByText('Popular plants').waitFor();
  await phone.evaluate(() => document.fonts.ready);
  const input = phone.getByRole('combobox');
  const last = phone.getByRole('option').last();
  const close = phone.getByRole('button', { name: 'Close search' });
  const settle = () =>
    phone.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));

  for (const [offset, action] of [
    [0, 'close'],
    [55, 'escape'],
    [160, 'close'],
    [160, 'select'],
  ]) {
    await phone.evaluate((top) => window.scrollTo(0, top), offset);
    assert.equal(await phone.evaluate(() => scrollY), offset);
    await input.tap();
    await input.fill('Palm');
    await phone.getByRole('option').getByText('Palm 19').waitFor();
    for (const [width, height] of [
      [390, 360],
      [844, 390],
      [844, 190],
      [390, 360],
      [844, 190],
      [390, 844],
    ]) {
      await phone.setViewportSize({ width, height });
      await settle();
      await last.scrollIntoViewIfNeeded();
      assert(await input.evaluate((field) => field === document.activeElement));
    }
    if (action === 'select') {
      await last.tap();
      await phone.waitForURL('**/plants/19?returnTo=%2F');
      await phone.getByRole('button', { name: 'Back to Home' }).waitFor();
      await phone.getByRole('heading', { level: 1, name: 'Palm 19' }).waitFor();
      await phone.waitForLoadState('networkidle');
      await settle();
      assert.equal(await phone.evaluate(() => scrollY), 0, 'Detail must settle at the top after rotation');
      const header = await phone.getByRole('banner').boundingBox();
      assert(header && header.y >= 0 && header.y + header.height <= 844, 'Detail header must be fully visible');
    } else {
      if (action === 'escape') await input.press('Escape');
      else await close.tap();
      await close.waitFor({ state: 'hidden' });
      await settle();
      assert.equal(await phone.evaluate(() => scrollY), offset, 'Restore page after rotation and ' + action);
    }
  }
  await phone.close();
  console.log('Rotation, dismissal and detail scroll passed.');
}
