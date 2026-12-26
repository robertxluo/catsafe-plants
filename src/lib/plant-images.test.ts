import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mapPlantRow } from './supabase/plants';
import { withCatalogPhotos } from './plant-images';
import { plants } from './plants';

const retired = 'https://upload.wikimedia.org/wikipedia/commons/old.jpg';

describe('curated catalog', () => {
  it('serves every reviewed gallery in order, even when the row still references Wikimedia', () => {
    const ids = readdirSync('public/plant-photos', { withFileTypes: true })
      .filter((entry) => entry.isDirectory()).map((entry) => entry.name);
    expect(ids).toHaveLength(58);
    for (const id of ids) {
      const plant = mapPlantRow({ id, primary_image_url: retired, photo_urls: [retired] }, new Map(), new Map());
      const folder = '/plant-photos/' + id;
      const files = readdirSync('public' + folder).sort().map((file) => folder + '/' + file);
      expect(files.length).toBeGreaterThan(0);
      expect(plant?.primary_image_url).toBe(files[0]);
      expect(plant?.photo_urls).toEqual(files);
    }
  });

  it('replaces every Peruvian Lily slide and preserves non-image fields', () => {
    const original = { ...plants[0], id: 'peruvian-lily', primary_image_url: retired, photo_urls: [retired, retired] };
    const result = withCatalogPhotos(original);
    expect(result.photo_urls).toHaveLength(3);
    expect(result.photo_urls.every((url) => existsSync('public' + url))).toBe(true);
    expect(result).toEqual({ ...original, primary_image_url: result.photo_urls[0], photo_urls: result.photo_urls });
    expect(original.primary_image_url).toBe(retired);
  });

  it('keeps other sources for new plants and uses the existing empty fallback for Wikimedia-only records', () => {
    const plant = { ...plants[0], id: 'new-plant', primary_image_url: retired, photo_urls: [retired] };
    expect(withCatalogPhotos(plant)).toMatchObject({ primary_image_url: null, photo_urls: [] });
    expect(withCatalogPhotos({ ...plant, photo_urls: [retired, '/new.jpg'] }))
      .toMatchObject({ primary_image_url: '/new.jpg', photo_urls: ['/new.jpg'] });
  });
});
