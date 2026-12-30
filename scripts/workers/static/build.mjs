import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { catalogDigest, verifiedMarker } from './catalog-digest.mjs';
import { generateImages } from './images.mjs';
import photos from '../../../src/lib/plant-photos.json' with { type: 'json' };

const here = import.meta.dirname;
const root = resolve(here, '../../..');
const mode = process.argv[2];
assert(['fixture', 'preview', 'rehearsal', 'production'].includes(mode), 'Choose fixture, preview, rehearsal or production');
const production = mode === 'production';
const hosted = production || mode === 'preview';
const origin = hosted ? process.env.NEXT_PUBLIC_SUPABASE_URL : 'http://127.0.0.1:3148';
const key = hosted ? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY : 'local-fixture';
if (hosted) {
  assert(origin === 'https://ednmzkwskpsptqkhemwt.supabase.co', 'Unexpected Supabase project');
  assert(key?.startsWith('sb_publishable_'), 'Publishable key required');
}
const baseline = production ? (process.env.CATALOG_DIGEST ?? await catalogDigest(origin, key)) : null;
const env = {
  PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR,
  NEXT_PUBLIC_SUPABASE_URL: origin, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
  WRANGLER_SEND_METRICS: 'false', NEXT_TELEMETRY_DISABLED: '1',
};
const cwd = mkdtempSync(join(tmpdir(), 'cat-scout-' + mode + '-'));
console.log('Workspace', cwd);
const file = path => join(cwd, path);
const write = (path, value) => writeFileSync(file(path), value);
const read = path => readFileSync(file(path), 'utf8');
function overlay(template, path) {
  cpSync(join(here, template + '.template'), file(path));
}

// Apply only to the temporary copy. Fail on source drift instead of silently dropping a guard.
function patch(path, edits) {
  let source = read(path);
  for (const [before, after, count = 1] of edits) {
    assert.equal(source.split(before).length - 1, count, 'Review static adaptation of ' + path);
    source = source.replaceAll(before, after);
  }
  write(path, source);
}

for (const path of ['package.json', 'package-lock.json']) cpSync(join(here, '..', path), file(path));
for (const path of ['src', 'public', 'postcss.config.mjs', 'tsconfig.json']) {
  cpSync(join(root, path), file(path), { recursive: true, filter: p => !p.endsWith('/.DS_Store') });
}
// Only the local rehearsal and production use the new public origin.
if (production || mode === 'rehearsal') {
  for (const [path, count] of [
    ['src/app/layout.tsx', 2], ['src/app/robots.ts', 1],
    ['src/app/sitemap.ts', 1], ['src/lib/corrections.ts', 1],
  ]) {
    patch(path, [['https://catsafe.robertluo.dev', 'https://catscout.app', count]]);
  }
}
const rows = await fetch(origin + '/rest/v1/plants?select=id', {
  headers: { apikey: key }, signal: AbortSignal.timeout(15000),
});
assert(rows.ok, 'Cannot read catalog IDs');
const ids = (await rows.json()).map(row => row.id).sort();
assert.deepEqual(ids, Object.keys(photos).sort(), 'Review catalog and photos before exporting');
write('src/app/plants/ids.json', JSON.stringify(ids));
// Two synthetic routes are only for the repository's local evidence and missing-photo tests.
write('src/app/plants/routes.json', JSON.stringify(mode === 'fixture' ? [...ids, 'rubber-tree', 'no-photo'] : ids));
write('vite.config.mjs', "import vinext from 'vinext'; export default { plugins: [vinext({ prerender: { routes: '*' } })] };");
write('next.config.ts', 'export default { output: "export", images: { unoptimized: true } };');
renameSync(file('src/app/plants/[id]/page.tsx'), file('src/app/plants/[id]/profile.tsx'));
overlay('profile.tsx', 'src/app/plants/[id]/page.tsx');
overlay('page.tsx', 'src/app/plants/page.tsx');
overlay('directory.tsx', 'src/app/plants/directory.tsx');
overlay('catalog.ts', 'src/lib/load-plants.ts');
overlay('image.tsx', 'src/static-image.tsx');
for (const component of ['home-view', 'ui/plant-image']) {
  patch('src/components/' + component + '.tsx', [["from 'next/image'", "from '@/src/static-image'"]]);
}
patch('src/components/plants-directory-view.tsx', [
  [', useSearchParams', ''],
  ['initialPlants?:', 'placeholder?: boolean; query?: string; initialPlants?:'],
  ['{ initialPlants }: PlantsDirectoryViewProps', "{ initialPlants, query = '', placeholder }: PlantsDirectoryViewProps"],
  ['useSearchParams()', 'new URLSearchParams(query)'],
  ['aria-label="Search plant directory"', 'disabled={placeholder} aria-label="Search plant directory"', 2],
  ['// Skip client-side fetch if server already provided the data\n    if (hasServerData) return;', 'if (placeholder) return;'],
  ['[fetchPlants, hasServerData]', '[fetchPlants, placeholder]'],
  ['setIsLoading(true);', 'if (!hasServerData) setIsLoading(true);'],
  ['}, []);\n\n  useEffect(() => {\n    if (placeholder)', '}, [hasServerData]);\n\n  useEffect(() => {\n    if (placeholder)'],
]);
function npm(...args) {
  execFileSync('npm', args, { cwd, env, stdio: 'inherit' });
}
npm('ci', '--no-audit', '--no-fund');
await generateImages(cwd);
npm('run', 'build');

// vinext 1.4.9 omits the two metadata functions from its static output.
const metadata = async name => (await import(pathToFileURL(file('src/app/' + name + '.ts')))).default();
const robots = await metadata('robots');
const sitemap = await metadata('sitemap');
const out = 'dist/client/';
write(out + 'robots.txt', ['User-agent: ' + robots.rules.userAgent, 'Allow: ' + robots.rules.allow,
  'Sitemap: ' + robots.sitemap, ''].join('\n'));
write(out + 'sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  sitemap.map(item => '<url><loc>' + item.url.replaceAll('&', '&amp;') + '</loc><changefreq>' +
    item.changeFrequency + '</changefreq><priority>' + item.priority + '</priority></url>').join('\n') + '</urlset>\n');
const indexing = production ? '' : '/*\n  X-Robots-Tag: noindex\n';
write(out + '_headers', indexing + '/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable\n');
const directory = read(out + 'plants.html');
assert.equal(directory.match(/<button\b[^>]*aria-label="Open details for /g)?.length, 20);
for (const route of ['index', 'plants', 'how-it-works', ...ids.map(id => 'plants/' + id)]) {
  for (const suffix of ['.html', '.txt']) assert(statSync(file(out + route + suffix)).size > 0);
}
if (production) {
  write(out + 'catalog.sha256', verifiedMarker(baseline, await catalogDigest(origin, key)));
}
const assets = readdirSync(file(out), { recursive: true }).filter(name => statSync(file(out + name)).isFile());
assert(assets.length < 20000);
for (const asset of assets) {
  assert(statSync(file(out + asset)).size <= 25 * 1024 * 1024, asset);
  if (hosted && /\.(js|html|txt)$/.test(asset)) {
    assert(!/127\.0\.0\.1:3148|local-fixture/.test(read(out + asset)), 'Local fixture in ' + asset);
  }
}
assert(assets.some(name => name.endsWith('.js') && read(out + name).includes(origin)));
const config = JSON.parse(readFileSync(join(here, 'static.json'), 'utf8'));
if (production) {
  config.name = 'cat-scout';
  config.routes = [{ pattern: 'catscout.app', custom_domain: true }];
  config.preview_urls = false;
  assert(read(out + 'index.html').includes('https://catscout.app'));
  for (const name of assets.filter(name => /\.(html|txt|js|xml)$/.test(name))) {
    assert(!read(out + name).includes('https://catsafe.robertluo.dev'), 'Old public URL in ' + name);
  }
}
if (!hosted) {
  config.name = 'cat-scout-local-fixture';
  config.preview_urls = false;
}
write('static.json', JSON.stringify(config, null, 2));
console.log('Verified', mode, ids.length, 'profiles,', assets.length, 'files in', cwd);

if (production && process.env.GITHUB_ACTIONS === "true") {
  const { appendFileSync } = await import("node:fs");
  appendFileSync(process.env.GITHUB_OUTPUT, `workspace=${cwd}
`);
}
