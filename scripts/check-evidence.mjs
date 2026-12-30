import assert from 'node:assert/strict';
import photos from '../src/lib/plant-photos.json' with { type: 'json' };
import { chromium, webkit } from 'playwright';
import { fixtureCatalog } from './catalog-fixture.mjs';

const base = 'http://127.0.0.1:3147';
async function check(engine, mobile) {
  const browser = await engine.launch();
  const page = await browser.newPage({
    viewport: mobile ? { width: 375, height: 812 } : { width: 1366, height: 900 },
    hasTouch: mobile, isMobile: mobile, reducedMotion: mobile ? 'reduce' : 'no-preference',
  });
  const state = await fixtureCatalog(page, base);
  const errors = [];
  const warnings = new Set();
  page.on('pageerror', error => errors.push([page.url(), error.message]));
  page.on('console', entry => {
    if (engine === webkit && entry.text() === 'Viewport argument key "interactive-widget" not recognized and ignored.') {
      warnings.add(entry.text());
      return;
    }
    if (entry.type() === 'error' && !state.offline) errors.push([page.url(), entry.text()]);
  });
  page.setDefaultTimeout(7500);
  const button = name => page.getByRole('button', { name, exact: true });
  const visible = text => page.getByText(text, { exact: true }).first().waitFor();
  // Allow the local image emulator to finish before the next full navigation.
  const goto = path => page.goto(base + path, { waitUntil: 'load', timeout: 30000 });
  const fits = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  try {
    state.delay = 450;
    await goto('/plants/golden-pothos?returnTo=private');
    await page.locator('.animate-skeleton-shimmer').first().waitFor();
    await visible('Severity unconfirmed');
    state.delay = 0;
    await fits();
    if (mobile) await button('Next image').tap();
    else await button('Next image').press('Enter');
    const report = button('Report a correction');
    await report.click();
    const dialog = page.getByRole('dialog');
    const draft = dialog.getByLabel('Email draft', { exact: true });
    for (const category of ['Name or alias', 'Safety or source', 'Photo']) {
      await dialog.getByRole('combobox').selectOption(category);
      const text = await draft.inputValue();
      assert(text.includes(category) && text.includes('https://catsafe.robertluo.dev/plants/golden-pothos'));
      assert(!text.includes('private'));
      assert.equal(text.includes('Photo 2 of 3 — /plant-photos/golden-pothos/'), category === 'Photo');
    }
    await dialog.getByLabel('Describe the issue').fill('猫 & Lily\nBcc: test');
    const href = new URL(await dialog.getByRole('link').getAttribute('href'));
    assert.deepEqual([...href.searchParams.keys()], ['subject', 'body']);
    assert.equal(href.pathname, 'robertluo.dev@gmail.com');
    await dialog.getByLabel('Supporting link').fill('javascript:x');
    await dialog.getByRole('alert').waitFor();
    assert.equal(await dialog.getByRole('link').count(), 0);
    await dialog.getByLabel('Supporting link').fill('https://example.org');
    await dialog.getByLabel('Describe the issue').fill('猫'.repeat(800));
    await dialog.getByText(/too long/).waitFor();
    await button('Copy draft').click();
    await dialog.getByText(/copy it manually/).waitFor();
    assert(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth));
    await button('Cancel').click();
    await page.locator('[aria-label="Go to image 2"][aria-current=true]').waitFor();
    await page.waitForFunction(() => document.activeElement?.textContent === 'Report a correction');
    await page.locator('#evidence a[href="/how-it-works"]').click();
    await visible('No corrections have been published yet.');
    await fits();
    await button('Urgent help').click();
    await button('Close urgent help').click();
    await button('Close urgent help').waitFor({ state: 'hidden' });
    await page.goBack({ waitUntil: 'domcontentloaded' });
    await visible('Severity unconfirmed');
    await goto('/plants/spider-plant');
    await visible('Evidence incomplete');
    await visible('Unknown');
    await goto('/plants/lily');
    await visible('True Lily (Lilium)');
    await visible('Highly Toxic');
    for (const [id, title, label] of [
      ['daylily', 'Daylily', 'Highly Toxic'],
      ['lily-of-the-valley', 'Lily of the Valley', 'Highly Toxic'],
      ['common-sunflower', 'Common Sunflower', 'Safe for Cats'],
      ['sunflower', 'Swamp Sunflower', 'Safe for Cats'],
      ['calla-lily', 'Calla Lily', 'Toxic to cats'],
    ]) {
      await goto('/plants/' + id);
      await page.getByRole('heading', { name: title, exact: true }).waitFor();
      await page.locator('main header').getByText(label, { exact: true }).waitFor();
      await page.locator('#evidence time').waitFor();
      const gallery = page.getByRole('group', { name: title + ' image carousel' });
      for (let n = 1; n <= 3; n++) {
        if (n > 1) await button('Next image').click();
        const image = gallery.getByRole('img', { name: title + ' photo ' + n + ' of 3' });
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(img => img.decode());
        if (id === 'common-sunflower' && n === 1) {
          assert.equal(await image.evaluate(img => getComputedStyle(img).objectPosition), '50% 32%');
        }
        const file = photos[id][n - 1];
        assert(decodeURIComponent(await image.getAttribute('src')).includes('/plant-photos/' + id + '/' + file));
      }
      await fits();
    }
    await visible('Severity unconfirmed');
    await visible('Safe alternatives');
    await report.click();
    await dialog.getByRole('combobox').selectOption('Photo');
    assert((await draft.inputValue()).includes(`Photo 3 of 3 — /plant-photos/calla-lily/${photos['calla-lily'][2]}`));
    await button('Cancel').click();
    await goto('/plants?page=4');
    await visible('Page 4 of 4');
    assert.equal(await page.locator('button[aria-label^="Open details for "]').count(), 2);
    await goto('/plants?q=lily&safety=toxic_only');
    await button('Open details for Calla Lily, Toxic to cats').waitFor();
    assert.equal(await page.locator('button[aria-label^="Open details for "]').count(), 5);
    await goto('/plants?q=sunflower');
    await button('Open details for Common Sunflower, Safe for Cats').waitFor();
    await button('Open details for Swamp Sunflower, Safe for Cats').waitFor();
    await goto('/plants?q=rubber%20plant');
    await page.getByText(/Baby Rubber Plant is a different species/).waitFor();
    await goto('/plants/rubber-tree');
    await visible('Plant not found.');
    await goto('/plants/no-photo');
    await visible('Evidence incomplete');
    await report.click();
    await dialog.getByRole('combobox').selectOption('Photo');
    assert((await draft.inputValue()).includes('No photo selected'));
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await goto('/plants?q=Cushion%20Aloe');
    await visible('No plants found for that name');
    await page.locator('footer a[href="/how-it-works"]').click();
    await page.getByRole('heading', { level: 1, name: 'How Cat Scout works' }).waitFor();
    await page.waitForURL(base + '/how-it-works', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.clear());
    state.offline = true;
    await goto('/plants/golden-pothos');
    await button('Retry').waitFor({ timeout: 20000 });
    await button('Urgent help').click();
    await button('Close urgent help').click();
    state.offline = false;
    await button('Retry').click();
    await visible('Severity unconfirmed');
    for (const warning of warnings) console.warn(engine.name(), warning);
    assert.deepEqual(errors, []);
    console.log(engine.name(), mobile ? 'mobile' : 'desktop', 'passed');
  } catch (error) {
    console.error(engine.name(), mobile, page.url(), errors, error.message);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}
for (const engine of [chromium, webkit]) await Promise.all([check(engine, false), check(engine, true)]);
