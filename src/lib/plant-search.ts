import { getDisplaySafetyStatus, isToxicStatus, type FlowerColor, type Plant } from './plants';

interface PlantMatch {
  plant: Plant;
  alias?: string;
  exact: boolean;
}

export function normalizePlantName(name: string) {
  return name.toLowerCase().replace(/['‘’]/g, '').replace(/[-‐‑–—\s]+/g, ' ').trim();
}

function namesOf(plant: Plant) {
  return [plant.common_name, plant.scientific_name, ...plant.aka_names, ...(plant.search_terms ?? [])];
}

function matchPlant(plant: Plant, query: string): PlantMatch | null {
  if (!query) return { plant, exact: false };
  const names = namesOf(plant);
  const normalized = names.map(normalizePlantName);
  const index = normalized.findIndex((name) => name.includes(query));
  if (index === -1) return null;
  const termStart = 2 + plant.aka_names.length;
  const discovery = plant.search_terms?.some(term => normalizePlantName(term) === query);
  return {
    plant,
    alias: index >= 2 && index < termStart ? names[index] : undefined,
    exact: !discovery && normalized.slice(0, termStart).includes(query),
  };
}

// Allow one insertion, deletion, substitution or adjacent transposition in a longer word.
function isTypo(a: string, b: string) {
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) {
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i);
  }
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

function isPlural(input: string, word: string) {
  if (input === word + 's') return true;
  if (word.endsWith('y') && input === word.slice(0, -1) + 'ies') return true;
  return /(s|x|z|ch|sh)$/.test(word) && input === word + 'es';
}

// Suggest a search term, never a plant ID. A shared word like "lily" must reveal every candidate.
function suggestTerms(plants: Plant[], query: string) {
  const words = query.split(' ');
  const plurals = new Set<string>();
  const typos = new Set<string>();
  for (const name of plants.flatMap(namesOf)) {
    const tokens = normalizePlantName(name).split(' ');
    for (let i = 0; i <= tokens.length - words.length; i++) {
      const term = tokens.slice(i, i + words.length);
      const j = words.findIndex((word, index) => word !== term[index]);
      if (j < 0 || words.some((word, index) => index !== j && word !== term[index])) continue;
      if (isPlural(words[j], term[j])) plurals.add(term.join(' '));
      else if (isTypo(words[j], term[j])) typos.add(term.join(' '));
    }
  }
  return [...(plurals.size ? plurals : typos)].sort().slice(0, 3);
}

export function searchPlants(plants: Plant[], input: string) {
  const query = normalizePlantName(input);
  if (input.trim() && !/[\p{L}\p{N}]/u.test(query)) return { matches: [], suggestions: [] };

  const matches = plants.map((plant) => matchPlant(plant, query)).filter((match) => match !== null);
  const suggestions = query && !matches.length ? suggestTerms(plants, query) : [];
  return { matches, suggestions };
}

export function filterMatches(
  matches: PlantMatch[],
  safety: 'safe_only' | 'toxic_only' | 'all',
  color: FlowerColor | 'all'
) {
  const visible = matches.filter(({ plant }) => {
    if (color !== 'all' && !plant.flower_colors.includes(color)) return false;
    const status = getDisplaySafetyStatus(plant);
    if (safety === 'safe_only') return status === 'non_toxic';
    if (safety === 'toxic_only') return isToxicStatus(status);
    return true;
  });
  return { visible, hidden: matches.length - visible.length };
}
