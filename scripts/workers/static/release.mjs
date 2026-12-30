import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const origin = 'https://catscout.app/';
const inventory = 'release-assets.json';
const isStatic = path => path.startsWith('_next/static/');
const digest = data => createHash('sha256').update(data).digest('hex');
const encode = files => JSON.stringify(files, Object.keys(files).sort());

function valid(path) {
  assert(/^[A-Za-z0-9_./-]+$/.test(path) && !path.split('/').some(p => !p || p === '.' || p === '..'),
    'Unsafe release path');
  assert(!['_headers', '_redirects', '_worker.js', inventory].includes(path), 'Reserved release path');
}

export function manifest(folder) {
  const files = Object.create(null);
  for (const path of readdirSync(folder, { recursive: true })) {
    if (path === '_headers' || !statSync(join(folder, path)).isFile()) continue;
    valid(path);
    files[path] = digest(readFileSync(join(folder, path)));
  }
  return files;
}

async function each(paths, task) {
  const queue = [...paths];
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (queue.length) await task(queue.pop());
  }));
}

async function download(path, optional = false) {
  const route = path === 'index.html' ? '' : path.replace(/\.html$/, '');
  const response = await fetch(origin + route, { redirect: 'error', signal: AbortSignal.timeout(20000) });
  if (optional && response.status === 404) return null;
  assert.equal(response.status, 200, path + ' HTTP ' + response.status);
  const type = response.headers.get('content-type') || '';
  if (path.endsWith('.js')) assert.match(type, /javascript/, path);
  if (path.endsWith('.css')) assert.match(type, /text\/css/, path);
  return Buffer.from(await response.arrayBuffer());
}

// The last single-stage release predates the inventory. Only accept its exact file set.
async function bootstrap(next, read) {
  const home = (await read('index.html')).toString();
  const vite = JSON.parse(await read('.vite/manifest.json'));
  const id = home.match(/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}/)?.[0];
  const paths = new Set([
    ...Object.keys(next).filter(path => !isStatic(path)),
    ...Object.values(vite).map(entry => entry.file),
    ...home.matchAll(/_next\/static\/[\w./-]+\.(?:woff2|css)/g).map(match => match[0]),
    ...['_buildManifest.js', '_ssgManifest.js'].map(name => '_next/static/' + id + '/' + name),
  ]);
  const files = Object.create(null);
  await each(paths, async path => {
    valid(path);
    files[path] = digest(await read(path));
  });
  console.log('Bootstrap inventory', paths.size, digest(encode(files)));
  assert.equal(digest(encode(files)), '0938ddaeab902bdd062bfc34c2cb17d44e0f6544245213f07833ea3d29246f21', 'Unknown release without an inventory');
  return files;
}

export function headers(paths) {
  // Wildcards would also make missing chunks immutable. Default to revalidation on overflow.
  const assets = paths.filter(isStatic);
  if (assets.length > 99) return '';
  return assets.map(path => '/' + path + '\n  Cache-Control: public, max-age=31536000, immutable\n').join('');
}

function save(folder, path, content) {
  const target = join(folder, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

export async function prepare(root, request = download) {
  const candidate = join(root, 'dist/client');
  const bridge = join(root, 'prepare');
  const next = manifest(candidate);
  const cache = new Map();
  async function read(path) {
    if (!cache.has(path)) cache.set(path, await request(path));
    return cache.get(path);
  }
  const live = await request(inventory, true);
  const old = live ? JSON.parse(live) : await bootstrap(next, read);
  const previous = Object.keys(old);
  const incoming = Object.keys(next);
  for (const files of [old, next]) {
    assert(files['index.html'] && files['catalog.sha256'] && Object.keys(files).some(isStatic), 'Incomplete release');
    for (const path of Object.keys(files)) {
      valid(path);
      assert.match(files[path], /^[a-f0-9]{64}$/);
      if (isStatic(path) && next[path]) assert.equal(files[path], next[path], 'Conflicting asset ' + path);
    }
  }
  const union = [...new Set([...previous, ...incoming].filter(isStatic))];
  assert(Math.max(previous.length, incoming.length) + union.length + 2 < 20000);
  mkdirSync(bridge);
  await each(previous, async path => {
    const data = next[path] === old[path] ? readFileSync(join(candidate, path)) : await read(path);
    assert.equal(digest(data), old[path], 'Live asset mismatch ' + path);
    save(bridge, path, data);
    if (isStatic(path) && !next[path]) save(candidate, path, data);
  });
  for (const path of union) {
    if (!old[path]) save(bridge, path, readFileSync(join(candidate, path)));
  }
  // Record only each release's native files so retained chunks expire after one successor.
  for (const [folder, files] of [[bridge, old], [candidate, next]]) {
    save(folder, inventory, encode(files));
    save(folder, '_headers', headers(union));
  }
  const config = JSON.parse(readFileSync(join(root, 'static.json'), 'utf8'));
  assert.equal(config.name, 'cat-scout');
  config.assets.directory = './prepare';
  save(root, 'prepare.json', JSON.stringify(config));
  console.log('Prepared', previous.length, 'live files and', incoming.length, 'incoming files with', union.length, 'shared assets');
}

export async function verify(folder, request = download) {
  const files = verificationPaths(folder);
  await each(files, async path => {
    const expected = readFileSync(join(folder, path));
    assert(expected.equals(await request(path)), 'Production mismatch ' + path);
  });
  console.log('Verified', files.length, 'live files including both sets of static assets');
}

function verificationPaths(folder) {
  const assets = readdirSync(join(folder, '_next/static'), { recursive: true })
    .map(path => '_next/static/' + path).filter(path => statSync(join(folder, path)).isFile());
  return [inventory, 'index.html', 'catalog.sha256', ...assets];
}

if (import.meta.main) {
  const [mode, root] = process.argv.slice(2);
  if (mode === 'prepare') {
    await prepare(root);
  } else {
    assert(['bridge', 'final'].includes(mode));
    const folder = join(root, mode === 'bridge' ? 'prepare' : 'dist/client');
    for (let attempt = 1; ; attempt++) {
      try {
        await verify(folder);
        break;
      } catch (error) {
        if (attempt >= 12) throw error;
        console.warn(error.message);
        await delay(5000);
      }
    }
  }
}
