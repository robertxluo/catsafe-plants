import { readFileSync } from 'node:fs';

const plants = JSON.parse(readFileSync(new URL('../docs/data/top50-seed-summary.json', import.meta.url)));
const citations = plants.map(row => ({
  plant_id: row.id, source_name: 'ASPCA Animal Poison Control - ' + row.common_name, source_url: row.source_url,
}));

// Only for explicit local browser tests. Never substitute data in deployment checks.
export async function fixtureCatalog(page, origin) {
  if (new URL(origin).hostname !== '127.0.0.1') throw Error('Fixtures require loopback');
  const state = { offline: false, delay: 0 };
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === new URL(origin).origin) return route.continue();
    if (state.delay) await new Promise(resolve => setTimeout(resolve, state.delay));
    if (state.offline || !url.pathname.includes('/rest/v1/')) return route.abort();
    const table = url.pathname.split('/').at(-1);
    const rows = { plants: [...plants, {
      id: 'no-photo', common_name: 'No photo fixture', scientific_name: 'Unreviewed', safety_status: 'non_toxic',
    }], citations, alternatives: [] };
    return route.fulfill({ json: rows[table], headers: { 'access-control-allow-origin': '*' } });
  });
  return state;
}
