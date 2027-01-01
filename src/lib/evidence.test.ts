import batch from '../../docs/data/phase-2c-batch.json';
import { reviewedEvidence } from './evidence';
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
    expect(ids('unknown')).toEqual([]);
    expect(ids('toxic')).toHaveLength(26);
    expect(ids('toxic')).toContain('golden-pothos');
    expect(ids('highly_toxic')).toEqual(['cyclamen', 'daffodil', 'lily']);
    expect(ids('mildly_toxic')).toEqual(['chrysanthemum']);
    const { matches } = searchPlants(catalog, '');
    expect(filterMatches(matches, 'safe_only', 'all').hidden).toBe(30);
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
  it.each(['spider-plant', 'peruvian-lily'])('includes reviewed %s in safe results and alternatives', id => {
    const plant = find(id);
    expect(getDisplaySafetyStatus(plant)).toBe('non_toxic');
    const { matches } = searchPlants(catalog, plant.common_name);
    expect(filterMatches(matches, 'safe_only', 'all').visible.map(m => m.plant.id)).toContain(id);
    expect(filterMatches(matches, 'toxic_only', 'all').visible.map(m => m.plant.id)).not.toContain(id);
    for (const alternatives of [[], [id]]) {
      expect(getSafeAlternatives({ ...find('lily'), alternatives }, [plant])).toEqual([plant]);
    }
  });
  it.each(['spider-plant', 'peruvian-lily'])('excludes %s when evidence is lost or swapped', id => {
    const plant = find(id);
    expect(reviewedEvidence(plant)).toBeDefined();
    for (const citations of [[], find('lily').citations]) {
      const row = { ...plant, citations };
      expect(reviewedEvidence(row)).toBeUndefined();
      expect(getDisplaySafetyStatus(row)).toBe('unknown');
      const { matches } = searchPlants([row], plant.common_name);
      expect(matches).toHaveLength(1);
      expect(filterMatches(matches, 'safe_only', 'all').visible).toEqual([]);
      expect(filterMatches(matches, 'toxic_only', 'all').visible).toEqual([]);
      for (const alternatives of [[], [id]]) {
        expect(getSafeAlternatives({ ...find('lily'), alternatives }, [row])).toEqual([]);
      }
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
    const pool = [a, b, { ...find('spider-plant'), citations: [] },
      { ...find('peruvian-lily'), citations: find('lily').citations }, find('golden-pothos')];
    expect(getSafeAlternatives({ ...find('lily'), alternatives: ['spider-plant', b.id] }, pool)).toEqual([b]);
    expect(getSafeAlternatives(a, pool)).toEqual([]);
  });
});

describe('Phase 2C additions', () => {
  const additions = batch.map(row => mapPlantRow(row, new Map([[row.id, [row]]]),
    new Map([[row.id, row.alternatives]]))!);
  const all = [...catalog, ...additions];
  const calla = additions.find(row => row.id === 'calla-lily')!;
  it('matches exact evidence, preserving every prior identity and date', () => {
    expect(new Set(all.map(row => row.id)).size).toBe(62);
    expect(additions.map(getDisplaySafetyStatus)).toEqual(['non_toxic', 'highly_toxic', 'highly_toxic', 'toxic']);
    for (const row of all) {
      const updated = ['spider-plant', 'peruvian-lily'].includes(row.id);
      expect(reviewedEvidence(row)?.reviewedOn).toBe(updated ? '2026-12-31' : '2026-12-28');
    }
    expect(calla.safety_status).toBe('unknown');
    const { matches } = searchPlants(all, '');
    expect(filterMatches(matches, 'safe_only', 'all').visible).toHaveLength(29);
    expect(filterMatches(matches, 'toxic_only', 'all').visible).toHaveLength(33);
    expect(filterMatches(matches, 'toxic_only', 'white').visible.map(m => m.plant.id)).toContain(calla.id);
    expect(getSafeAlternatives(find('lily'), [calla])).toEqual([]);
    expect(getSafeAlternatives(calla, additions)).toEqual([additions[0]]);
  });
  it('requires explicit storage and exact identity before applying the Calla decision', () => {
    for (const safety_status of [null, undefined, 'invalid', 'non_toxic', 'highly_toxic', 'mildly_toxic']) {
      const row = mapPlantRow({ ...calla, safety_status }, new Map([[calla.id, calla.citations]]), new Map())!;
      expect(getDisplaySafetyStatus(row)).toBe('unknown');
    }
    for (const change of [{ scientific_name: 'Other' }, { common_name: 'Other' }, { citations: [] },
      { citations: find('lily').citations }, { citations: [...calla.citations, ...calla.citations] }]) {
      const row = { ...calla, ...change };
      expect(getDisplaySafetyStatus(row)).toBe('unknown');
      expect(getSafeAlternatives({ ...find('lily'), alternatives: [calla.id] }, [row])).toEqual([]);
    }
  });
  it('keeps shared names selectable and preserves spelling recovery', () => {
    for (const row of additions) {
      for (const term of [row.scientific_name, row.common_name, ...row.aka_names]) {
        expect(searchPlants(all, term).matches.map(m => m.plant.id)).toContain(row.id);
      }
    }
    expect(searchPlants(all, 'sunflower').matches.map(m => m.plant.id)).toEqual(['sunflower', 'common-sunflower']);
    expect(searchPlants(all, 'lily').matches).toHaveLength(6);
    expect(searchPlants(all, 'lilies').suggestions).toEqual(['lily']);
    expect(searchPlants(all, 'daylilies').suggestions).toEqual(['daylily']);
    for (const term of ['rubber plant', 'calla lily', 'lily', 'sunflower']) {
      expect(searchPlants(all, term).matches.some(m => m.exact)).toBe(false);
    }
    expect(searchPlants(all, 'rubber tree').matches).toEqual([]);
  });
});
