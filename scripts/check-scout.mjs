// SMOKE_BASE_URL=http://127.0.0.1:4140 node scripts/check-scout.mjs [--webkit]
import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';

const origin = new URL(process.env.SMOKE_BASE_URL || 'http://127.0.0.1:4140').origin;
const engine = process.argv.includes('--webkit') ? webkit : chromium;
const browser = await engine.launch();
try {
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  page.setDefaultTimeout(7000);
  await page.route('**/rest/v1/**', (route) => route.fulfill({ json: [] }));
  await page.goto(origin);
  await page.evaluate(() => document.fonts.ready);

  const mark = page.locator('header .scout-brand svg');
  const lens = mark.locator('.scout-glass');
  assert.equal(await mark.getAttribute('aria-hidden'), 'true');
  for (const [width, height, size] of [[320, 640, 28], [1440, 900, 40]]) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const bounds = await mark.boundingBox();
    assert.equal(bounds.width, size);
    assert.equal(bounds.height, size);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    const resting = await lens.boundingBox();
    await mark.hover();
    const motion = await lens.evaluate(async (glass) => {
      const [animation] = glass.getAnimations();
      if (!animation) throw new Error('Hover did not animate the magnifying glass');
      const { duration, iterations } = animation.effect.getTiming();
      if (iterations !== 1) throw new Error('Scout should investigate only once per hover');
      // Sample the gesture at its pause without relying on a wall-clock delay.
      animation.currentTime = duration / 2;
      const { x, y } = glass.getBoundingClientRect();
      await animation.finished;
      return { duration, x, y };
    });
    assert(motion.duration >= 400 && motion.duration <= 500);
    assert(Math.hypot(motion.x - resting.x, motion.y - resting.y) > 0.1, 'Lens must move');
    assert.deepEqual(await lens.boundingBox(), resting, 'Lens must return to rest');
    assert.deepEqual(await mark.boundingBox(), bounds, 'Header mark must stay in place');

    await page.mouse.move(0, 0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await mark.hover();
    assert.equal(await mark.evaluate((svg) => svg.getAnimations({ subtree: true }).length), 0);
    await page.mouse.move(0, 0);
  }
  console.log(`Scout sizing, hover and reduced motion passed in ${engine.name()}.`);
} finally {
  await browser.close();
}
