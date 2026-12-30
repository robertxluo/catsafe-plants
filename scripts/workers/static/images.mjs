import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import photos from '../../../src/lib/plant-photos.json' with { type: 'json' };

export async function generateImages(cwd) {
  const publicDir = join(cwd, 'public');
  const paths = Object.entries(photos).flatMap(([id, names]) =>
    names.map(name => '/plant-photos/' + id + '/' + name));
  paths.push('/cat-landing.webp');
  const sources = {};
  async function resize() {
    while (paths.length) {
      const path = paths.pop();
      const image = sharp(join(publicDir, path));
      const { width } = await image.metadata();
      const widths = path === '/cat-landing.webp' ? [480, 768, 1280, 1920] : [64, 128, 384, 640, 960];
      const candidates = [];
      for (const size of widths.filter(size => size < width)) {
        const url = '/sizes/' + size + path + '.webp';
        const file = join(publicDir, url);
        await mkdir(join(file, '..'), { recursive: true });
        await image.clone().rotate().resize(size).webp({ quality: 82 }).toFile(file);
        candidates.push(url + ' ' + size + 'w');
      }
      sources[path] = [...candidates, path + ' ' + width + 'w'].join(', ');
    }
  }
  await Promise.all(Array.from({ length: 4 }, resize));
  await writeFile(join(cwd, 'src/static-images.json'), JSON.stringify(sources));
}
