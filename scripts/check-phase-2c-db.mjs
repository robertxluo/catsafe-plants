// Disposable PostgreSQL only. No network connection or database URL.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { PGlite } = createRequire(import.meta.url)('@electric-sql/pglite');
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const batch = JSON.parse(read('../docs/data/phase-2c-batch.json'));
const sql = read('./sql/phase-2c-additions.sql');
const db = new PGlite('memory://');
const rows = async query => (await db.query(query)).rows;
async function snapshot() {
  return {
    plants: await rows('SELECT * FROM plants ORDER BY id'),
    citations: await rows('SELECT * FROM citations ORDER BY plant_id, source_url'),
    alternatives: await rows('SELECT * FROM alternatives ORDER BY toxic_plant_id, safe_plant_id'),
  };
}
async function rejectUnchanged(pattern) {
  const before = await snapshot();
  await assert.rejects(db.exec(sql), pattern);
  await db.exec('ROLLBACK');
  assert.deepEqual(await snapshot(), before);
}
try {
  // Model the seed's public columns and keys. Production policies and triggers are outside this check.
  await db.exec(`
    CREATE TABLE plants(id text PRIMARY KEY, common_name text, scientific_name text,
      aka_names text[], flower_colors text[], primary_image_url text, photo_urls text[],
      safety_status text CHECK (safety_status IN ('non_toxic','unknown','mildly_toxic','highly_toxic')),
      symptoms text, toxic_parts text);
    CREATE TABLE citations(plant_id text REFERENCES plants, source_name text, source_url text,
      PRIMARY KEY (plant_id, source_url));
    CREATE TABLE alternatives(toxic_plant_id text REFERENCES plants, safe_plant_id text REFERENCES plants,
      PRIMARY KEY (toxic_plant_id, safe_plant_id));
  `);
  await db.exec(read('./sql/seed-mvp-top50-popular.sql'));
  const original = await snapshot();
  assert.equal(original.plants.length, 58);
  await db.exec("INSERT INTO plants(id) VALUES ('daylily')");
  await rejectUnchanged(/already exists/);
  await db.exec("DELETE FROM plants WHERE id = 'daylily'");
  await db.exec("ALTER TABLE citations ADD CONSTRAINT interrupt CHECK (plant_id <> 'calla-lily')");
  await rejectUnchanged(/interrupt/);
  await db.exec('ALTER TABLE citations DROP CONSTRAINT interrupt');
  await db.exec(sql.replace(/COMMIT;\s*$/, 'ROLLBACK;'));
  assert.deepEqual(await snapshot(), original);
  await db.exec(sql);
  const after = await snapshot();
  assert.equal(after.plants.length, 62);
  for (const key of Object.keys(original)) {
    const ids = new Set(original.plants.map(row => row.id));
    assert.deepEqual(after[key].filter(row => ids.has(row.id ?? row.plant_id ?? row.toxic_plant_id)), original[key]);
  }
  for (const { source_name, source_url, alternatives, ...plant } of batch) {
    const photos = [1, 2, 3].map(n => '/plant-photos/' + plant.id + '/' + n + '.webp');
    assert.deepEqual(after.plants.find(p => p.id === plant.id), { ...plant, symptoms: null,
      toxic_parts: null, primary_image_url: photos[0], photo_urls: photos });
    assert.deepEqual(after.citations.filter(c => c.plant_id === plant.id), [{ plant_id: plant.id, source_name, source_url }]);
    assert.deepEqual(after.alternatives.filter(a => a.toxic_plant_id === plant.id).map(a => a.safe_plant_id), alternatives.sort());
  }
  await rejectUnchanged(/already exists/);
  console.log('Local PostgreSQL passed: collision, interruption, rollback, 58 preserved, 4 added, citations, alternatives, rerun.');
} finally {
  await db.close();
}
