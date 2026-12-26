import catalog from './plant-photos.json';
import type { Plant } from './plants';

const photos = new Map(Object.entries(catalog));

function isSupportedSource(src: string) {
  if (src.startsWith('/') && !src.startsWith('//')) return true;
  try {
    const url = new URL(src);
    return ['https:', 'http:'].includes(url.protocol) && !/(^|\.)wikimedia\.org\.?$/i.test(url.hostname);
  } catch {
    return false;
  }
}

// Apply the same gallery to server rows, browser fetches and pre-migration caches.
export function withCatalogPhotos(plant: Plant): Plant {
  const files = photos.get(plant.id);
  if (files) {
    const gallery = files.map((file) => `/plant-photos/${plant.id}/${file}`);
    return { ...plant, primary_image_url: gallery[0], photo_urls: gallery };
  }

  // New records can still supply their own photos before local curation.
  const gallery = plant.photo_urls.filter(isSupportedSource);
  const primary = plant.primary_image_url;
  return {
    ...plant,
    primary_image_url: primary && isSupportedSource(primary) ? primary : gallery[0] ?? null,
    photo_urls: gallery,
  };
}
