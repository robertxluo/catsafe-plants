import { readFileSync } from 'node:fs';

const plants = JSON.parse(readFileSync(new URL('../docs/data/top50-seed-summary.json', import.meta.url)));
const batch = JSON.parse(readFileSync(new URL('../docs/data/phase-2c-batch.json', import.meta.url)));
plants.push(...batch);
const alternatives = batch.flatMap(row => row.alternatives.map(safe => ({
  toxic_plant_id: row.id, safe_plant_id: safe,
})));
const citations = plants.map(row => ({
  plant_id: row.id, source_name: row.source_name ?? 'ASPCA Animal Poison Control - ' + row.common_name, source_url: row.source_url,
}));

export const rows = { plants, citations, alternatives };

// Only for explicit local browser tests. Never substitute data in deployment checks.
export async function fixtureCatalog(page, origin) {
  if (new URL(origin).hostname !== '127.0.0.1') throw Error('Fixtures require loopback');
  const state = { offline: false, delay: 0, hold: null, missingCitation: null };
  await page.route(url => url.origin !== new URL(origin).origin, async route => {
    const url = new URL(route.request().url());
    if (state.hold) await state.hold;
    if (state.delay) await new Promise(resolve => setTimeout(resolve, state.delay));
    if (state.offline || !url.pathname.includes('/rest/v1/')) return route.abort();
    const table = url.pathname.split('/').at(-1);
    if (table === 'citations' && state.missingCitation) {
      const json = citations.filter(row => row.plant_id !== state.missingCitation);
      return route.fulfill({ json, headers: { 'access-control-allow-origin': '*' } });
    }
    const missingPhoto = {
      id: 'no-photo', common_name: 'No photo fixture', scientific_name: 'Unreviewed', safety_status: 'non_toxic',
    };
    const result = table === 'plants' && page.url().endsWith('/plants/no-photo')
      ? [...plants, missingPhoto] : rows[table];
    return route.fulfill({ json: result, headers: { 'access-control-allow-origin': '*' } });
  });
  return state;
}
