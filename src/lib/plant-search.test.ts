import { describe, expect, it } from 'vitest';
import { plants, type Plant } from './plants';
import { filterMatches, searchPlants } from './plant-search';

function record(name: string, scientific: string, aliases: string[] = []): Plant {
  return { ...plants[0], id: name, common_name: name, scientific_name: scientific, aka_names: aliases };
}

const lily = record('Lily', 'Lilium species', ['Easter Lily', 'Tiger Lily']);
const peruvian: Plant = { ...record('Peruvian Lily', 'Alstroemeria'), safety_status: 'non_toxic' };
const catalog = [
  lily, peruvian, record('Peace Lily', 'Spathiphyllum'),
  record('Golden Pothos', 'Epipremnum aureum', ['Devils Ivy']),
  record('Satin Pothos', 'Scindapsus pictus'),
  record('Spider Plant', 'Chlorophytum comosum', ['Ribbon Plant (Chlorophytum Comosum)']),
  record('Dracaena', 'Dracaena spp.', ['Ribbon Plant']),
  record('Snake Plant', 'Sansevieria trifasciata', ['Mother-in-Law’s Tongue']),
  record('Swiss Cheese Plant', 'Monstera deliciosa'),
  record('Baby Rubber Plant', 'Peperomia obtusifolia'),
  record('Rose', 'Rosa species'),
];

describe('plant name search', () => {
  it.each([
    ["Devil's Ivy", 'Golden Pothos'], ['Devil’s Ivy', 'Golden Pothos'], ['Devils Ivy', 'Golden Pothos'],
    ["mother in law's tongue", 'Snake Plant'], [' spider  PLANT ', 'Spider Plant'],
    ['Epipremnum aureum', 'Golden Pothos'],
  ])('recognizes %s as an exact match', (query, name) => {
    expect(searchPlants(catalog, query).matches).toMatchObject([{ plant: { id: name }, exact: true }]);
  });

  it('preserves every matching identity and displays the original alias', () => {
    expect(searchPlants(catalog, 'ribbon plant').matches).toMatchObject([
      { alias: 'Ribbon Plant (Chlorophytum Comosum)', exact: false },
      { alias: 'Ribbon Plant', exact: true },
    ]);
    expect(searchPlants(catalog, 'rubber plant').matches).toMatchObject([{ exact: false }]);
  });

  it('keeps blank browsing separate from punctuation and deduplicates hits across names', () => {
    expect(searchPlants(catalog, '  ').matches).toHaveLength(catalog.length);
    expect(searchPlants(catalog, " -’ ").matches).toEqual([]);
    const result = searchPlants(catalog, 'lily');
    expect(result.matches.map(({ plant }) => plant.id)).toEqual(['Lily', 'Peruvian Lily', 'Peace Lily']);
    expect(result.suggestions).toEqual([]);
  });

  it.each([
    ['lilies', 'lily', 3], ['peace lilies', 'peace lily', 1], ['roses', 'rose', 1],
    ['pothso', 'pothos', 2], ['pothoss', 'pothos', 2], ['pothosx', 'pothos', 2],
    ['pothis', 'pothos', 2], ['poths', 'pothos', 2], ['monstera delicosa', 'monstera deliciosa', 1],
  ])('returns only a correction for %s until the user searches again', (query, suggestion, count) => {
    expect(searchPlants(catalog, query)).toEqual({ matches: [], suggestions: [suggestion] });
    expect(searchPlants(catalog, suggestion).matches).toHaveLength(count);
  });

  it.each(['zzzxqvnotplant987', 'liy', 'pxtxos', 'monstra delicosa'])('avoids weak guesses for %s', (query) => {
    expect(searchPlants(catalog, query)).toEqual({ matches: [], suggestions: [] });
  });

  it('counts hidden records before pagination and excludes missing evidence from safety filters', () => {
    const { matches } = searchPlants(catalog, 'lily');
    expect(filterMatches(matches, 'safe_only', 'all')).toMatchObject({ hidden: 2, visible: [{ plant: peruvian }] });
    expect(filterMatches(matches, 'safe_only', 'blue')).toEqual({ hidden: 3, visible: [] });
    const uncited = { ...peruvian, citations: [] };
    const many = searchPlants(Array.from({ length: 25 }, (_, id) => ({ ...uncited, id: String(id) })), 'lily');
    expect(filterMatches(many.matches, 'all', 'all').hidden).toBe(0);
    expect(filterMatches(many.matches, 'safe_only', 'all').hidden).toBe(25);
    expect(filterMatches(many.matches, 'toxic_only', 'all').hidden).toBe(25);
  });
});
