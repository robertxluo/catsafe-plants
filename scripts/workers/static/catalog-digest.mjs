import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';

const tables = ['plants', 'citations', 'alternatives'];
const marker = 'https://catscout.app/catalog.sha256';

function canonical(_key, value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]));
}

export async function catalogDigest(origin, key, request = fetch) {
  assert.equal(origin, 'https://ednmzkwskpsptqkhemwt.supabase.co', 'Unexpected Supabase project');
  assert(key?.startsWith('sb_publishable_'), 'Publishable key required');
  const snapshot = await Promise.all(tables.map(async table => {
    const response = await request(origin + '/rest/v1/' + table + '?select=*', {
      headers: { apikey: key, Prefer: 'count=exact' },
      signal: AbortSignal.timeout(15000),
      redirect: 'error',
    });
    assert(response.ok, 'Cannot read ' + table);
    const rows = await response.json();
    const total = response.headers.get('content-range')?.split('/')[1];
    assert(Array.isArray(rows) && String(rows.length) === total, 'Incomplete ' + table);
    assert(rows.length || table === 'alternatives', 'Empty ' + table);
    // Ignore row and object key order. Preserve array order and duplicate rows.
    return [table, rows.map(row => JSON.stringify(row, canonical)).sort()];
  }));
  return createHash('sha256').update(JSON.stringify(snapshot)).digest('hex');
}

export function verifiedMarker(baseline, current) {
  assert.equal(current, baseline, 'Catalog changed during export. Rebuild before publishing.');
  return baseline + '\n';
}

export async function changed(digest, request = fetch) {
  const response = await request(marker, { signal: AbortSignal.timeout(15000), redirect: 'error' });
  if (response.status === 404) return true; // Bootstrap a release without a fingerprint.
  assert(response.ok, 'Cannot read deployed catalog fingerprint');
  const live = (await response.text()).trim();
  assert.match(live, /^[a-f0-9]{64}$/, 'Invalid deployed catalog fingerprint');
  return live !== digest;
}

if (import.meta.main) {
  const digest = await catalogDigest(process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (process.argv[2] === 'check') {
    const rebuild = await changed(digest);
    console.log(rebuild ? 'Catalog changed or marker absent. Rebuild required.' : 'Catalog unchanged. Skipping build.');
    appendFileSync(process.env.GITHUB_OUTPUT, 'rebuild=' + rebuild + '\n');
  } else {
    assert.equal(process.argv[2], 'digest');
    console.log(digest);
  }
}
