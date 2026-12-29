import catalog from './plant-photos.json';
import summary from '../../docs/data/top50-seed-summary.json';
import batch from '../../docs/data/phase-2c-batch.json';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mapPlantRow } from './supabase/plants';
import { withCatalogPhotos } from './plant-images';
import { plants } from './plants';

const retired = 'https://upload.wikimedia.org/wikipedia/commons/old.jpg';

describe('curated catalog', () => {
  it('serves every reviewed gallery in order, even when the row still references Wikimedia', () => {
    const ids = readdirSync('public/plant-photos', { withFileTypes: true })
      .filter((entry) => entry.isDirectory()).map((entry) => entry.name);
    const expected = [...summary, ...batch].map(row => row.id).sort();
    expect(ids.sort()).toEqual(expected);
    expect(Object.keys(catalog).sort()).toEqual(expected);
    const credits = readFileSync('public/plant-photos/credits.html', 'utf8');
    for (const id of ids) {
      const plant = mapPlantRow({ id, primary_image_url: retired, photo_urls: [retired] }, new Map(), new Map());
      const folder = '/plant-photos/' + id;
      const files = catalog[id as keyof typeof catalog].map(file => folder + '/' + file);
      const section = credits.split(`<h2 id="${id}">`)[1]?.split('</ol>')[0] ?? '';
      const linked = Array.from(section.matchAll(/href="(\/plant-photos\/[^"]+\.(?:jpg|webp))"/g), match => match[1]);
      expect(linked, id).toEqual(files);
      expect(new Set(files).size, id).toBe(3);
      for (const file of files) {
        expect(existsSync('public' + file)).toBe(true);
      }
      if (id === 'sunflower') expect(files.every(file => file.includes('/swamp-'))).toBe(true);
      expect(files, id).toHaveLength(3);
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
