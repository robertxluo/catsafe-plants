import batch from '../../docs/data/phase-2c-batch.json';
import summary from '../../docs/data/top50-seed-summary.json';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDisplaySafetyStatus, plants } from './plants';

const fetchPlants = vi.hoisted(() => vi.fn());

vi.mock('./supabase/plants', () => ({
  loadPlantsFromSupabase: fetchPlants,
  SUPABASE_CONFIG_ERROR: 'Missing configuration',
}));

const key = 'catsafe-plants-data-2c';
const catalog = plants.slice(0, 2).map((plant, index) => ({ ...plant, id: 'fixture-' + index, aka_names: [], search_terms: [] }));

describe('plant catalog recovery', () => {
  beforeEach(() => {
    vi.resetModules();
    fetchPlants.mockReset();
    localStorage.clear();
  });

  it('ignores the previous 58-row cache on first use', async () => {
    localStorage.setItem('catsafe-plants-data', JSON.stringify({ timestamp: Date.now(), plants: summary }));
    fetchPlants.mockResolvedValueOnce(catalog);
    const { loadPlants } = await import('./load-plants');
    expect(await loadPlants()).toEqual(catalog);
  });

  it.each([true, false])('checks cached Calla evidence before refresh (valid %s)', async valid => {
    const row = batch.find(p => p.id === 'calla-lily')!;
    const cached = { ...plants[0], ...row, citations: valid ? [row] : plants[0].citations };
    localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), plants: [cached] }));
    fetchPlants.mockResolvedValueOnce(catalog);
    const { loadPlants } = await import('./load-plants');
    expect(getDisplaySafetyStatus((await loadPlants(row.id))[0])).toBe(valid ? 'toxic' : 'unknown');
  });

  it('removes a stale alias and rejects a changed reference on the first cached render', async () => {
    const stale = { ...plants[0], id: 'aloe', common_name: 'Aloe', scientific_name: 'Aloe vera',
      safety_status: 'mildly_toxic', aka_names: ['Cushion Aloe'], search_terms: ['Cushion Aloe'] };
    localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), plants: [stale] }));
    fetchPlants.mockResolvedValueOnce(catalog);
    const { loadPlants } = await import('./load-plants');
    const [cached] = await loadPlants('aloe');
    expect(cached.aka_names).not.toContain('Cushion Aloe');
    expect(cached.search_terms).toEqual([]);
    expect(getDisplaySafetyStatus(cached)).toBe('unknown');
  });

  it('uses curated photos immediately on a cached visit before the refresh settles', async () => {
    const old = 'https://upload.wikimedia.org/wikipedia/commons/retired.jpg';
    const record = { ...plants[0], id: 'peruvian-lily', primary_image_url: old, photo_urls: [old] };
    localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), plants: [record] }));
    fetchPlants.mockResolvedValueOnce(catalog);
    const { loadPlants } = await import('./load-plants');
    const [cached] = await loadPlants(record.id);
    expect(cached.primary_image_url).toMatch(/^\/plant-photos\/peruvian-lily\//);
    expect(cached.photo_urls).toHaveLength(3);
    expect(cached.citations).toEqual(record.citations);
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

describe('background catalog refresh', () => {
  beforeEach(() => {
    vi.resetModules();
    fetchPlants.mockReset();
    localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), plants: catalog }));
  });

  it('updates every cached reader from one refresh, even if the result is empty', async () => {
    let finish!: (rows: typeof plants) => void;
    fetchPlants.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    const { loadPlants } = await import('./load-plants');
    const home = vi.fn();
    const profile = vi.fn();
    expect(await loadPlants(undefined, home)).toEqual(catalog);
    expect(await loadPlants(catalog[0].id, profile)).toEqual(catalog);
    expect(fetchPlants).toHaveBeenCalledTimes(1);
    expect(home).not.toHaveBeenCalled();
    finish([]);
    await vi.waitFor(() => expect(home).toHaveBeenCalledWith([]));
    expect(profile).toHaveBeenCalledWith([]);
    expect(localStorage.getItem(key)).toBeNull();
  });

  it.each(['beforeunload', 'pagehide'])('cancels a pending refresh on %s and preserves cached data', async (event) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      fetchPlants.mockImplementationOnce((signal: AbortSignal) => new Promise((_, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason));
      }));
      const { loadPlants } = await import('./load-plants');
      const update = vi.fn();
      expect(await loadPlants(undefined, update)).toEqual(catalog);
      const signal = fetchPlants.mock.calls[0][0];
      window.dispatchEvent(new Event(event));
      expect(signal.aborted).toBe(true);
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(log).not.toHaveBeenCalled();
      expect(update).not.toHaveBeenCalled();
      expect(JSON.parse(localStorage.getItem(key)!).plants).toEqual(catalog);
      fetchPlants.mockResolvedValueOnce(plants);
      expect(await loadPlants('uncached')).toEqual(plants);
    } finally {
      log.mockRestore();
    }
  });

  it('reports a genuine background failure while keeping the cache usable', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      fetchPlants.mockRejectedValueOnce(new Error('Offline'));
      const { loadPlants } = await import('./load-plants');
      expect(await loadPlants()).toEqual(catalog);
      await vi.waitFor(() => expect(log).toHaveBeenCalledWith(expect.objectContaining({
        message: expect.stringContaining('Unable to load plant data'),
      })));
      expect(await loadPlants()).toEqual(catalog);
    } finally {
      log.mockRestore();
    }
  });
});
