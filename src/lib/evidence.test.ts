import { describe, expect, it } from 'vitest';
import summary from '../../docs/data/top50-seed-summary.json';
import { mapPlantRow } from './supabase/plants';
import { getDisplaySafetyStatus, getSafeAlternatives } from './plants';
import { filterMatches, searchPlants } from './plant-search';

const catalog = summary.map(row => mapPlantRow(row, new Map([[row.id, [{
  source_name: 'ASPCA Animal Poison Control - ' + row.common_name, source_url: row.source_url,
}]]]), new Map())!);
const find = (id: string) => catalog.find(row => row.id === id)!;

describe('reviewed catalog', () => {
  it('applies every audit decision across the filters', () => {
    expect(new Set(catalog.map(p => p.id)).size).toBe(58);
    const ids = (status: string) => catalog.filter(p => getDisplaySafetyStatus(p) === status).map(p => p.id);
    expect(ids('unknown')).toEqual(['spider-plant', 'peruvian-lily']);
    expect(ids('toxic')).toHaveLength(26);
    expect(ids('toxic')).toContain('golden-pothos');
    expect(ids('highly_toxic')).toEqual(['cyclamen', 'daffodil', 'lily']);
    expect(ids('mildly_toxic')).toEqual(['chrysanthemum']);
    const { matches } = searchPlants(catalog, '');
    expect(filterMatches(matches, 'safe_only', 'all').hidden).toBe(32);
    expect(filterMatches(matches, 'toxic_only', 'all').hidden).toBe(28);
  });
  it('rejects stale or unreviewed claims', () => {
    const p = find('areca-palm');
    for (const change of [{ id: 'new' }, { common_name: 'Other' }, { scientific_name: 'Other' },
      { citations: [] }, { citations: [...p.citations, ...p.citations] },
      { citations: [{ ...p.citations[0], source_url: 'https://example.org' }] },
      { citations: [{ ...p.citations[0], source_name: 'Different' }] },
      { safety_status: 'mildly_toxic' as const }]) {
      expect(getDisplaySafetyStatus({ ...p, ...change })).toBe('unknown');
    }
  });
  it('removes misleading names and preserves discovery without exact shortcuts', () => {
    for (const term of ['Cushion Aloe', 'Panda Plant', 'Marble Queen', 'Miniature Fish Tail']) {
      expect(searchPlants(catalog, term).matches).toEqual([]);
    }
    expect(searchPlants(catalog, 'Amaryllis').matches).toMatchObject([{ exact: false }]);
    expect(find('lily').common_name).toBe('True Lily (Lilium)');
    expect(find('sunflower').common_name).toBe('Swamp Sunflower');
    expect(searchPlants(catalog, 'Easter Lily').matches).toMatchObject([{ exact: false }]);
    expect(searchPlants(catalog, 'Devils Ivy').matches).toMatchObject([{ alias: 'Devil’s Ivy', exact: true }]);
    expect(searchPlants(catalog, 'Ribbon Plant').matches).toHaveLength(2);
  });
  it('excludes conflicts from either pool and avoids duplicate palm identities', () => {
    const a = find('parlor-palm'), b = find('bamboo-palm');
    const pool = [a, b, find('spider-plant'), find('peruvian-lily'), find('golden-pothos')];
    expect(getSafeAlternatives({ ...find('lily'), alternatives: ['spider-plant', b.id] }, pool)).toEqual([b]);
    expect(getSafeAlternatives(a, pool)).toEqual([]);
  });
});
