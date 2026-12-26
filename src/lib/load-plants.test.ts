import { beforeEach, describe, expect, it, vi } from 'vitest';
import { plants } from './plants';

const fetchPlants = vi.hoisted(() => vi.fn());

vi.mock('./supabase/plants', () => ({
  loadPlantsFromSupabase: fetchPlants,
  SUPABASE_CONFIG_ERROR: 'Missing configuration',
}));

const key = 'catsafe-plants-data';
const catalog = plants.slice(0, 2);

describe('plant catalog recovery', () => {
  beforeEach(() => {
    vi.resetModules();
    fetchPlants.mockReset();
    localStorage.clear();
  });

  it('waits for current data when a previous visit cached an empty catalog', async () => {
    localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), plants: [] }));
    fetchPlants.mockResolvedValueOnce(catalog);
    const { loadPlants } = await import('./load-plants');
    expect(await loadPlants()).toEqual(catalog);
    expect(JSON.parse(localStorage.getItem(key)!).plants).toEqual(catalog);
  });

  it('shares concurrent reads but retries an empty response on the next visit', async () => {
    fetchPlants.mockResolvedValueOnce([]).mockResolvedValueOnce(catalog);
    const { loadPlants } = await import('./load-plants');
    expect(await Promise.all([loadPlants(), loadPlants()])).toEqual([[], []]);
    expect(fetchPlants).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(key)).toBeNull();
    expect(await loadPlants()).toEqual(catalog);
    expect(fetchPlants).toHaveBeenCalledTimes(2);
  });

  it('allows retry after a failed refresh of an empty catalog', async () => {
    localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), plants: [] }));
    fetchPlants.mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce(catalog);
    const { loadPlants } = await import('./load-plants');
    await expect(loadPlants()).rejects.toThrow('Unable to load plant data');
    expect(await loadPlants()).toEqual(catalog);
  });

  it('keeps a populated fresh cache available while refreshing in the background', async () => {
    localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), plants: catalog }));
    fetchPlants.mockResolvedValueOnce(plants);
    const { loadPlants } = await import('./load-plants');
    expect(await loadPlants()).toEqual(catalog);
    expect(fetchPlants).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem(key)!).plants).toEqual(plants);
  });
});

describe('profile lookup with a populated cache', () => {
  const missing = catalog[1];
  const stale = [catalog[0]];

  beforeEach(() => {
    vi.resetModules();
    fetchPlants.mockReset();
    localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), plants: stale }));
  });

  it('shares the refresh and updates both caches when a listed plant was missing', async () => {
    fetchPlants.mockResolvedValueOnce(catalog);
    const { loadPlants } = await import('./load-plants');
    const requests = [loadPlants(), loadPlants(missing.id), loadPlants(missing.id)];
    expect(await Promise.all(requests)).toEqual([stale, catalog, catalog]);
    expect(await loadPlants()).toEqual(catalog);
    expect(JSON.parse(localStorage.getItem(key)!).plants).toEqual(catalog);
    expect(fetchPlants).toHaveBeenCalledTimes(1);
  });

  it('checks a later miss even if the in-memory catalog was already refreshed', async () => {
    fetchPlants.mockResolvedValueOnce(stale).mockResolvedValueOnce(catalog);
    const { loadPlants } = await import('./load-plants');
    await loadPlants();
    expect(await loadPlants(missing.id)).toEqual(catalog);
    expect(fetchPlants).toHaveBeenCalledTimes(2);
  });

  it('reports a failed lookup and retries instead of confirming a missing plant', async () => {
    fetchPlants.mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce(catalog);
    const { loadPlants } = await import('./load-plants');
    await expect(loadPlants(missing.id)).rejects.toThrow('Unable to load plant data');
    expect(await loadPlants(missing.id)).toEqual(catalog);
  });

  it('returns the refreshed catalog for a genuinely unknown ID without repeated requests', async () => {
    fetchPlants.mockResolvedValueOnce(catalog);
    const { loadPlants } = await import('./load-plants');
    const result = await loadPlants('not-a-real-id');
    expect(result).toEqual(catalog);
    expect(result.some((plant) => plant.id === 'not-a-real-id')).toBe(false);
    expect(fetchPlants).toHaveBeenCalledTimes(1);
  });
});
