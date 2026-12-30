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

Run `npm run smoke:deploy -- --base-url=http://127.0.0.1:3147` in the repository. Stop the local server. For an authorized update of the existing production Worker, use the following commands in the production workspace. Review the dry run and verify the current version and routes before publishing. Keep both the Cloudflare Single Redirect and the Netlify rules in place.

```sh
node_modules/.bin/wrangler deployments status --config static.json
node_modules/.bin/wrangler triggers deploy --config static.json --dry-run --show-diff
node_modules/.bin/wrangler deploy --config static.json --dry-run
node_modules/.bin/wrangler deploy --config static.json
```

Record the new version and repeat the smoke and redirect checks in the [release checklist](../../README.md#production-deployments).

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
