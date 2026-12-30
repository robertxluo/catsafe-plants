// @vitest-environment node
import { afterEach, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { headers, manifest, prepare, verify } from '../scripts/workers/static/release.mjs';

const roots: string[] = [];
const chunks = '_next/static/chunks/';
const read = (folder: string) => async (path: string) => readFileSync(join(folder, path));

function release(name: string) {
  const root = mkdtempSync(join(tmpdir(), 'test-release-'));
  roots.push(root);
  const folder = join(root, 'dist/client');
  mkdirSync(join(folder, chunks), { recursive: true });
  writeFileSync(join(root, 'static.json'), JSON.stringify({ name: 'cat-scout', assets: {} }));
  for (const file of ['index.html', 'catalog.sha256', 'plants.txt', chunks + name + '.js', chunks + name + '.css']) {
    writeFileSync(join(folder, file), name);
  }
  return { root, folder, bridge: join(root, 'prepare') };
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true });
});

function live() {
  const { folder } = release('old');
  writeFileSync(join(folder, 'release-assets.json'), JSON.stringify(manifest(folder)));
  return folder;
}

it('changes pages only at promotion and carries assets through one successor', async () => {
  const { root, folder, bridge } = release('new');
  await prepare(root, read(live()));
  for (const stage of [bridge, folder]) {
    const get = read(stage);
    await verify(stage, get);
    for (const path of ['index.html', 'catalog.sha256', 'plants.txt']) {
      expect(String(await get(path))).toBe(stage === bridge ? 'old' : 'new');
    }
    for (const name of ['old', 'new']) {
      for (const ext of ['js', 'css']) expect(String(await get(chunks + name + '.' + ext))).toBe(name);
    }
    expect(String(await get('_headers'))).not.toContain('*');
  }
  const third = release('third');
  await prepare(third.root, read(folder));
  await expect(read(third.folder)(chunks + 'old.js')).rejects.toThrow(/ENOENT/);
  expect(String(await read(third.folder)(chunks + 'new.js'))).toBe('new');
});

it('blocks promotion when a chunk is missing or stale', async () => {
  const { root, bridge } = release('new');
  await prepare(root, read(live()));
  const file = join(bridge, chunks + 'new.js');
  const remote = read(bridge);
  await expect(verify(bridge, async path => path === chunks + 'new.js' ? Buffer.from('wrong') : remote(path)))
    .rejects.toThrow(/mismatch/);
  const expected = release('new');
  await prepare(expected.root, read(live()));
  rmSync(file);
  await expect(verify(expected.bridge, remote)).rejects.toThrow(/ENOENT/);
});

it('rejects reusing a hashed URL for different bytes and changed live assets', async () => {
  const old = live();
  const next = release('new');
  writeFileSync(join(next.folder, chunks + 'old.js'), 'other');
  await expect(prepare(next.root, read(old))).rejects.toThrow(/Conflicting/);
  writeFileSync(join(old, 'index.html'), 'unexpected');
  await expect(prepare(release('third').root, read(old))).rejects.toThrow(/mismatch/);
});

it('rejects traversal in remote inventories and limits immutable caching to known files', async () => {
  const old = live();
  const path = join(old, 'release-assets.json');
  const files = JSON.parse(readFileSync(path, 'utf8'));
  files['../outside'] = files['index.html'];
  writeFileSync(path, JSON.stringify(files));
  await expect(prepare(release('new').root, read(old))).rejects.toThrow(/Unsafe/);
  expect(headers(['index.html', chunks + 'x.js'])).toBe('/' + chunks + 'x.js\n  Cache-Control: public, max-age=31536000, immutable\n');
});
