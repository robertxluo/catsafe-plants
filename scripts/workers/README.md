# Cat Scout Workers builds

## Production static release

The live site is [catscout.app](https://catscout.app). Only production mode builds an indexable export with the public catalog and apex URLs.

Build from the repository root with Node 24, root dependencies, and the approved production Supabase URL and publishable key in .env.local. Run the citation audit and recheck the public data before each release. The production mode generates apex URLs, removes the preview noindex header and creates an assets-only config for cat-scout with the single catscout.app custom domain. It never copies .env.local into the export.

```sh
npm run audit:citations
node --env-file=.env.local scripts/workers/static/build.mjs production
```

Set PRODUCTION_WORKSPACE to the fresh absolute directory printed by the build. Check the generated static.json and serve the release locally in a separate terminal.

```sh
cd "$PRODUCTION_WORKSPACE"
node_modules/.bin/wrangler dev --local --config static.json --ip 127.0.0.1 --port 3147
```

Run `npm run smoke:deploy -- --base-url=http://127.0.0.1:3147` in the repository.

### Publishing and recovery

Use [Actions → CI](https://github.com/robertxluo/catsafe-plants/actions/workflows/ci.yml) on main with mode `rebuild` for manual releases. A direct Wrangler deploy of the fresh export would bypass the protections below.

1. The runner reconstructs the live release from `/release-assets.json`, a sorted inventory of paths and SHA-256 hashes. It reuses byte-identical local files and verifies downloads for the rest. The original single-stage release has a one-time pinned inventory digest. An unknown release, invalid file or conflicting static URL blocks publishing.
2. The `prepare` version serves the live HTML, data and catalog fingerprint with both sets of `/_next/static/` assets. Only known files get immutable caching. If there are more than 99 such paths, all use default revalidation.
3. The runner compares the homepage, fingerprint, inventory and every shared asset against the local bytes twice, at least 60 seconds apart. A single location cannot prove global propagation. It checks the branch head again before publishing new pages.
4. The `publish` version switches to new pages with the same static assets. The runner repeats the byte checks and browser smoke test. Only the native assets appear in each inventory, bounding retention to one previous release. Older tabs may need a refresh after multiple deployments.

To rehearse locally, run the following from the repository root with a fresh production workspace. It reads the live site and only writes local files. Run once per workspace.

```sh
node scripts/workers/static/release.mjs prepare "$PRODUCTION_WORKSPACE"
```

Serve `prepare.json` and `static.json` in turn with Wrangler as above, then smoke-test each. If preparation fails after switching traffic, the previous pages remain active. If the new pages fail, pause publishing and roll back to the matching verified `prepare` version in Cloudflare. That version has both asset sets. Recheck the site, fingerprint and redirects before resuming. Keep the [Netlify fallback](../../README.md#rollback) available.

## Static verification

Use vinext 1.4.9 and React 19.3.1 in the isolated build. Leave the root Next.js and Netlify dependencies unchanged.

Use Node 24, root dependencies including the lockfile's Sharp installation, and the isolated lockfile in this directory. Each build creates a fresh temporary workspace and prints its path. The build installs the trial dependencies and fetches the fonts. Keep the Wrangler configuration outside the build until Vite finishes so vinext exports the static files without the Cloudflare SSR plugin. Only dist/client is served.

### Local verification

Start the fixture server from the repository root. In a second terminal build the fixture and use its printed workspace for Wrangler.

```sh
node scripts/serve-catalog-fixture.mjs
```

```sh
node scripts/workers/static/build.mjs fixture
cd "$FIXTURE_WORKSPACE"
node_modules/.bin/wrangler dev --config static.json --local --ip 127.0.0.1 --port 3147
```

Set FIXTURE_WORKSPACE to the path printed by the build. In another terminal at the repository root run these checks sequentially.

```sh
npm run smoke:deploy -- --base-url=http://127.0.0.1:3147 --local-fixtures
node scripts/workers/static/check.mjs
node scripts/check-evidence.mjs
```

The local export adds two synthetic profile routes for evidence tests. Only simulate failures locally. Stop the servers after checking. Never upload the fixture directory.

Rebuild and retest for every catalog release, including corrections, removals, photo changes and additions. The export checks the catalog against plant-photos.json and requires mapped citations. The browser excludes new IDs until their routes exist. An old export can still show an earlier snapshot before hydration. Coordinate updates and validate the snapshot against the intended release before any production switch.
