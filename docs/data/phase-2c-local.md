# Phase 2C · Local batch and release boundary

The [four additions](phase-2c-batch.json) extend the original 58 records. [Candidate review](phase-2c-four-candidates.md) explains the deferred Rubber Tree and the three lily decisions. The two sunflower profiles have independent IDs and galleries.

- Common Sunflower (*Helianthus annuus*) uses [Comal Pet Hospital](https://comalpethospital.com/blog/non-toxic-plants-for-cats/) for cats and [VPIS](https://www.vpisglobal.com/wp-content/uploads/2024/07/Pet-safe-plants-version-1.pdf#page=4) for context. [NC State](https://plants.ces.ncsu.edu/plants/helianthus-annuus/) and [Texas A&M](https://rangeplants.tamu.edu/plant/common-sunflower-annual-sunflower/) support the names. The original [ASPCA record](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/sunflower) covers *H. angustifolius* only. Keep /plants/sunflower for Swamp Sunflower.
- At the Phase 2C release, the [photo credits](../../public/plant-photos/credits.html) retained the three retired files. The old primary was identified as a different species on [Commons](https://commons.wikimedia.org/wiki/File:Sunflower_sky_backdrop.jpg). All three original Phase 2C views were from the [NC State Swamp Sunflower gallery](https://plants.ces.ncsu.edu/plants/helianthus-angustifolius/). The first uses a public domain image from USCapitol. The second shows narrow leaves and the third shows the back of a flower. The 15 new WebP images retain their original framing. The later photography refresh supersedes this selection. See the [current manifest](../../src/lib/plant-photos.json) and credits for active galleries. The original sky photo now belongs to Common Sunflower.
- Calla Lily uses the existing unknown database value because the database cannot encode toxicity without a grade. Only the reviewed app maps the explicit value plus the correct ID, names and single matching ASPCA citation to Toxic to cats with Severity unconfirmed. New consumers must apply this rule before filtering or recommending. Older clients may show Unknown. Missing or changed evidence cannot yield a safe badge.
- The review date for each addition is explicit in [plant-reviews.json](../../src/lib/plant-reviews.json). The original 58 keep their shared review date. No changes to old database rows or the historical reset script are required.

## Reproduce without live services

Use Node 24 and the repository dependencies. Run the isolated SQL rehearsal with a temporary, offline copy of PGlite 0.3.15 from the npm cache. It exercises the historical seed only in memory, on modeled tables. It does not require database credentials.

```sh
tmp=$(mktemp -d)
npm install --prefix "$tmp" --offline --ignore-scripts --no-audit --no-fund @electric-sql/pglite@0.3.15
NODE_PATH="$tmp/node_modules" node scripts/check-phase-2c-db.mjs
```

For browser checks start the loopback service in a separate terminal with `node scripts/serve-catalog-fixture.mjs`. Use the following in a fresh shell. Both variables must be set **before building** because the server-rendered directory loads separately from the browser. The build fetches fonts and the citation audit reads public source pages.

```sh
export NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3148
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=local-fixture
npm run lint
npm run test:run
npm run audit:citations
npm run build
npm run start -- -H 127.0.0.1 -p 3147
```

In another terminal run `npm run smoke:deploy -- --base-url=http://127.0.0.1:3147 --local-fixtures` and `node scripts/check-evidence.mjs`. Check page 4 has two records, sunflower shows two identities, and the third Calla Lily image can be reported. Stop both servers and discard the fixture build before any release.

## Live work requires separate approval

1. Check actual schema, allowed values, constraints, triggers, policies and consumers against [the additive SQL](../../scripts/sql/phase-2c-additions.sql). Confirm the existing alternative IDs and citations. Snapshot affected rows and counts. Do not proceed if a consumer silently treats unknown as safe or if the database rejects Calla Lily’s stored tier. Do not substitute a severity.
2. Coordinate the app release and insert so the new client can interpret the records. Build with the real target configuration. Do not publish a fixture build. Do not run the historical seed. Apply the additive transaction once. Verify four plant rows, four citations, nine assigned associations and unchanged original rows. Check cold and cached results, the old sunflower URL, the live citation audit and production smoke. Publish the verified sunflower photo correction with its actual live date only after verification.
3. On failure before commit, roll back the transaction. For a separately approved post-commit rollback, compare the four IDs and all related rows to the original snapshot and the exact insert set. Stop on drift or new references. In one transaction remove only the nine inserted pairs, then the four inserted citations, then the four new plants. Verify prior counts and contents before commit. Restore the prior app revision and invalidate affected caches. Preserve original photos and all original records.
