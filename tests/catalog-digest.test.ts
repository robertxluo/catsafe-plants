// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { catalogDigest, changed, verifiedMarker } from '../scripts/workers/static/catalog-digest.mjs';

const origin = 'https://ednmzkwskpsptqkhemwt.supabase.co';
const key = 'sb_publishable_fixture';
const catalog = {
  plants: [{ id: 'a', aka: ['one', 'two'] }, { id: 'b' }],
  citations: [{ plant_id: 'a', source_url: 'https://example.org' }],
  alternatives: [{ toxic_plant_id: 'a', safe_plant_id: 'b' }],
};

function digest(data: Record<string, unknown[]>) {
  return catalogDigest(origin, key, async url => {
    const table = new URL(String(url)).pathname.split('/').pop()!;
    const rows = data[table];
    return Response.json(rows, { headers: { 'content-range': '0-0/' + rows.length } });
  });
}

describe('catalog fingerprint', () => {
  it('ignores row and key ordering but retains ordered array values', async () => {
    const baseline = await digest(catalog);
    const reordered = [{ id: 'b' }, { aka: ['one', 'two'], id: 'a' }];
    expect(await digest({ ...catalog, plants: reordered })).toBe(baseline);
    reordered[1].aka?.reverse();
    expect(await digest({ ...catalog, plants: reordered })).not.toBe(baseline);
  });

  it.each(Object.keys(catalog))('detects changes to %s', async table => {
    const baseline = await digest(catalog);
    const edited = await digest({ ...catalog, [table]: [{ id: 'updated' }] });
    expect(() => verifiedMarker(baseline, edited)).toThrow(/changed during export/);
    expect(await changed(edited, async () => new Response(baseline))).toBe(true);
  });

  it('detects removal of the last alternative and skips unchanged releases', async () => {
    const baseline = await digest(catalog);
    expect(await digest({ ...catalog, alternatives: [] })).not.toBe(baseline);
    expect(await changed(baseline, async () => new Response(verifiedMarker(baseline, baseline)))).toBe(false);
    expect(await changed(baseline, async () => new Response(null, { status: 404 }))).toBe(true);
  });

  it('fails on incomplete reads, API errors and malformed deployed fingerprints', async () => {
    await expect(catalogDigest(origin, key, async () =>
      Response.json([{}], { headers: { 'content-range': '0-0/2' } }))).rejects.toThrow(/Incomplete/);
    const unavailable = async () => new Response(null, { status: 503 });
    await expect(catalogDigest(origin, key, unavailable)).rejects.toThrow(/Cannot read/);
    await expect(changed('x', unavailable)).rejects.toThrow(/Cannot read/);
    await expect(changed('x', async () => new Response('invalid'))).rejects.toThrow(/Invalid/);
  });
});
