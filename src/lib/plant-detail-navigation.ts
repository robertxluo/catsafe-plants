const DIRECTORY_PATH = '/plants';
const HOME_PATH = '/';
const BASE_URL = 'http://localhost';

export function buildPlantDetailHref(id: string, returnTo: string) {
  return `/plants/${id}?returnTo=${encodeURIComponent(returnTo)}`;
}

export function sanitizeReturnTo(value: string | null | undefined) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return DIRECTORY_PATH;
  }

  try {
    const url = new URL(value, BASE_URL);

    if (url.origin !== BASE_URL) {
      return DIRECTORY_PATH;
    }

    if (url.pathname !== HOME_PATH && url.pathname !== DIRECTORY_PATH) {
      return DIRECTORY_PATH;
    }

    return `${url.pathname}${url.search}`;
  } catch {
    return DIRECTORY_PATH;
  }
}

export function getBackLabelForReturnTo(returnTo: string) {
  return returnTo === HOME_PATH ? 'Back to Home' : 'Back to Directory';
}

export function buildDirectoryHref(search: string, key: 'safety' | 'color' | 'q' | 'page', value: string) {
  const params = new URLSearchParams(search);
  const isDefault = key === 'page' ? value === '1' : key !== 'q' && value === 'all';
  if (value && !isDefault) params.set(key, value);
  else params.delete(key);
  if (key !== 'page') params.delete('page');
  return params.size ? DIRECTORY_PATH + '?' + params : DIRECTORY_PATH;
}

// One return trip within this tab. Do not persist search history in storage.
interface DirectoryPosition {
  url: string;
  card: string;
  cardTop: number;
  filtersOpen: boolean;
}

type DirectoryTarget = DirectoryPosition | 'top' | null;

let directoryPosition: DirectoryTarget = null;

export function getDirectoryPosition() {
  return directoryPosition === 'top' ? null : directoryPosition;
}

export function setDirectoryPosition(position: DirectoryTarget) {
  directoryPosition = position;
}

// Both the loading shell and the loaded directory can mount during the same visit.
export function consumeDirectoryStart() {
  if (directoryPosition !== 'top') return false;
  directoryPosition = null;
  return true;
}
