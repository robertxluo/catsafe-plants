import { withReviewedNames } from '@/src/lib/evidence';
import { withCatalogPhotos } from './plant-images';
import type { Plant } from '@/src/lib/plants';
import { loadPlantsFromSupabase, SUPABASE_CONFIG_ERROR } from '@/src/lib/supabase/plants';

const LOAD_PLANTS_ERROR = 'Unable to load plant data. Please try again.';
const CACHE_KEY = 'catsafe-plants-data-2c';
const CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

let catalog: Plant[] | null = null;
let inFlight: Promise<Plant[]> | null = null;

function readCatalog(): Plant[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    const { timestamp, plants } = JSON.parse(cached);
    if (Date.now() - timestamp < CACHE_TTL_MS && Array.isArray(plants) && plants.length > 0) {
      return plants.map(withCatalogPhotos).map(withReviewedNames);
    }
  } catch {
    // Storage can be unavailable or contain invalid data.
  }
  return null;
}

async function refreshCatalog(signal?: AbortSignal): Promise<Plant[]> {
  try {
    const plants = await loadPlantsFromSupabase(signal);
    signal?.throwIfAborted();
    catalog = plants.length ? plants : null;
    if (typeof window !== 'undefined') {
      try {
        if (catalog) localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), plants }));
        else localStorage.removeItem(CACHE_KEY);
      } catch {
        // A storage failure must not discard the network result.
      }
    }
    return plants;
  } catch (err) {
    if (err instanceof Error && err.message === SUPABASE_CONFIG_ERROR) throw err;
    throw new Error(LOAD_PLANTS_ERROR);
  } finally {
    inFlight = null;
  }
}

export async function loadPlants(requiredId?: string, onRefresh?: (plants: Plant[]) => void): Promise<Plant[]> {
  const fromStorage = catalog === null;
  catalog ??= readCatalog();

  // Only a current response can confirm that a requested profile is missing.
  if (!catalog || (requiredId && !catalog.some((plant) => plant.id === requiredId))) {
    return (inFlight ??= refreshCatalog());
  }

  if (fromStorage && !inFlight) {
    // An outgoing document no longer needs its speculative refresh.
    const controller = new AbortController();
    const cancel = () => controller.abort();
    // WebKit can reject fetches during navigation before pagehide fires.
    window.addEventListener('beforeunload', cancel, { once: true });
    window.addEventListener('pagehide', cancel, { once: true });
    inFlight = refreshCatalog(controller.signal);
    void inFlight.catch((error) => {
      if (!controller.signal.aborted) console.error(error);
    }).finally(() => {
      window.removeEventListener('beforeunload', cancel);
      window.removeEventListener('pagehide', cancel);
    });
  }
  // Each view receiving cached rows also needs the result of the shared read.
  // The request owner handles errors and cancellation. Keep the cache on failure.
  if (onRefresh && inFlight) void inFlight.then(onRefresh, () => {});
  return catalog;
}
