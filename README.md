# Cat Scout

Cat Scout helps cat owners check a plant before bringing it home. Search by the name on the nursery label, compare photos, and see which sources support the rating.

[**Try Cat Scout**](https://catscout.app) · [Browse the directory](https://catscout.app/plants) · [How ratings work](https://catscout.app/how-it-works)

<p>
  <img src="docs/screenshots/home-desktop.png" width="74%" alt="Desktop homepage with a plant search box between white orchids and an orange tabby">
  <img src="docs/screenshots/profile-mobile.png" width="23.5%" alt="Mobile Swiss Cheese Plant profile with its scientific name, rating, evidence link and photo gallery">
</p>

[Mobile photo credits and licenses](https://catscout.app/plant-photos/credits#swiss-cheese-plant) · Maja Dumat, David J. Stang and Giorgio Marini

## What you can do

- **Find a plant.** Search by common name, botanical name or alias. Try `monstera delicosa` to see how Cat Scout handles a misspelling.
- **Check the match.** Compare three photos on the [Swiss Cheese Plant profile](https://catscout.app/plants/swiss-cheese-plant), then follow **View evidence** to see the source behind the rating.
- **Explore alternatives.** Filter the directory by safety rating and flower color, or browse suggested alternatives on a plant profile.
- **Get urgent help.** The header keeps emergency contact information available even if the catalog fails to load.

## How it works

Cat Scout uses Next.js, React, TypeScript and Tailwind CSS. Supabase stores the catalog, citations and alternatives. Cloudflare Workers serves the static production build.

### A typo can suggest a plant, but it can't select one

The [search logic](src/lib/plant-search.ts) tries direct matches first. If you accept a spelling suggestion, Cat Scout runs a new search and waits for you to select a plant. Even a single result needs confirmation because similar names can refer to different species.

### A rating needs matching evidence

The [evidence check](src/lib/evidence.ts) compares each plant's identity, stored rating and citation with its [reviewed record](src/lib/plant-reviews.json). A missing or mismatched citation produces **Unknown**, even if the database marks the plant as safe. The same rule keeps unverified plants out of safe alternatives.

### Catalog changes can ship independently of code

The [production export](scripts/workers/README.md) generates a page for each plant. A [scheduled check](.github/workflows/ci.yml) compares the Supabase catalog with the published version every six hours. A change triggers a rebuild. If the data changes again during export, the release stops so the published pages reflect the catalog that passed validation.

## Testing

- **Unit and component tests.** Run `npm run test:run` for Vitest coverage of [search and filters](src/lib/plant-search.test.ts), [evidence conflicts](src/lib/evidence.test.ts) and [catalog loading](src/lib/load-plants.test.ts).
- **Browser checks.** After [local setup](#local-development), run the commands below in separate terminals. Playwright checks spelling corrections, filtered results, urgent help and profile navigation. Fixtures intercept browser requests only. The server still needs a configured Supabase catalog to render the directory.
- **Citation audit.** Run `npm run audit:citations` separately with Supabase configured. It checks the catalog and contacts external sources to verify URL health.

```sh
# Terminal 1
npm run build
npm run start -- -H 127.0.0.1 -p 3199

# Terminal 2, once the server is ready
npm run smoke:deploy -- --base-url=http://127.0.0.1:3199 --local-fixtures
```

## Local development

Use Node.js 24 as specified in [`.nvmrc`](.nvmrc). Install the locked dependencies with `npm ci`.

Create `.env.local` with the URL and read-only publishable key for a Supabase project containing the Cat Scout catalog. Never use a service role key.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Run `npm run dev` and open [localhost:3000](http://localhost:3000). To test a production build locally, run `npm run build` followed by `npm run start`.

## Project documentation

[Project overview](context/project-overview.md) · [Requirements](docs/PRD.md) · [Launch tasks](docs/TASKS.md) · [Evidence review](docs/data/evidence-maintenance.md)

## Repo Commands
- `npm run dev` -> start local dev server
- `npm run build` -> create production build
- `npm run start` -> run built app
- `npm run lint` -> run ESLint
- `npm run audit:citations` -> verify citation completeness + URL health
- `npm run smoke:deploy -- --base-url=<url>` -> browser smoke check for deploy URLs
- `SMOKE_BASE_URL=http://localhost:3000 node scripts/check-scout.mjs` checks the header mascot at phone and desktop sizes in Chromium. Append `--webkit` for WebKit. The script uses an empty catalog fixture and checks hover, return to rest and reduced motion.

## Plant search

Home and directory search use `src/lib/plant-search.ts` to match common names, botanical names and aliases. If no name matches, the app can suggest up to three catalog terms. It checks common English plurals and a single edit or adjacent letter swap in one word of at least four characters. Direct matches take priority.

Choosing a correction searches again. Open a profile by selecting a result explicitly, even when a correction yields only one plant. On the homepage, use the arrow keys and Enter to choose a visible result. Scrolling past the highlight clears it. Changes to capitalization, spacing or punctuation that preserve the corrected name still require selection. A directly typed, unique exact match also supports Enter. In the directory, **Show all matches** clears safety and color filters while retaining the query.

Run `npm run test:run` for matching and filter cases. The browser smoke check uses the seeded Monstera and lily records to exercise correction confirmation and hidden matches.

## Urgent help and profile evidence

The shared [urgent help dialog](src/components/ui/urgent-help.tsx) stays available without a loaded catalog. Verify the escalation wording against the [ASPCA plant guide](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants) and check the [ASPCA Poison Control destination and fee notice](https://www.aspca.org/pet-care/aspca-poison-control) before changing them. The browser smoke test inspects the link without contacting the service.

The seed stores substances under `toxic_parts` and includes mixed-species descriptions. Profiles withhold these fields pending cat-specific review. Both assigned and supplemental alternatives must have a non-toxic display status with citation evidence. See the [remaining roadmap](context/roadmap.md#phase-2-delivery-sequence).

## Curated plant photos

The local catalog maps 186 photos from `public/plant-photos` to 62 plant IDs. Previous files and credits remain available for older links. The archived Sunfola photo now appears under Common Sunflower only. The order in `src/lib/plant-photos.json` controls the gallery and the first file is the primary. Both fresh Supabase records and existing browser caches use the same mapping. Unlisted plants can use other catalog sources or the built-in placeholder. The app skips Wikimedia image URLs.

To change a gallery, update its local files, the ordered list and the corresponding section of [Photo credits](public/plant-photos/credits.html). Preserve the source, author, license and any required notices. Verify species and check both square galleries and 4:3 cards. For off-center subjects, adjust the file-specific position in `src/components/ui/plant-image.tsx`. The six GNU FDL photographs are byte copies of the curated JPEGs. Other photos use WebP. Each plant has three manually reviewed photos. Use the current per-plant manifest when checking replacements.

Run `npm run test:run` and check the profile with an existing cache and in a fresh browser. No storage service, import job or database update is needed.

## Production deployments

[Cat Scout](https://catscout.app) serves static assets from the Cloudflare Worker `cat-scout`. The [static build instructions](scripts/workers/README.md) cover local testing and manual recovery. The export needs Node 24, `npm ci`, the production `NEXT_PUBLIC_SUPABASE_URL` and its read-only `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Never use a service role key.

### Automatic releases

GitHub Actions runs the deploy job after CI passes on pushes to `main`. The `cat-scout` GitHub environment allows only that branch. Store the two Supabase values above and `CLOUDFLARE_API_TOKEN` as environment secrets, plus `CLOUDFLARE_ACCOUNT_ID` as an environment variable. The token needs Individual Workers Editor for cat-scout only. The [two-stage release](scripts/workers/README.md#publishing-and-recovery) makes old and new static assets available together, verifies them, then switches the pages without editing domain bindings.

### Catalog updates

At 00:17, 06:17, 12:17 and 18:17 UTC, CI compares a stable SHA-256 fingerprint of the public plants, citations and alternatives tables with [the live fingerprint](https://catscout.app/catalog.sha256). Unchanged data skips installation, verification and deployment. A difference or a missing marker (404) triggers the normal release from main. Failed or truncated reads stop the check. The release compares the catalog before citation validation and after export, aborting on drift. New or removed plants still require a matching photo manifest.

For urgent changes, open [Actions → CI](https://github.com/robertxluo/catsafe-plants/actions/workflows/ci.yml), choose **Run workflow**, select `main` and use `rebuild` to publish regardless of the fingerprint. Choose `check` for a read-only comparison. The CLI equivalents are `gh workflow run ci.yml --ref main -f mode=rebuild` and `gh workflow run ci.yml --ref main -f mode=check`.

[GitHub schedules](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) can run late. For public repositories GitHub disables schedules after 60 days without repository activity. Re-enable the workflow in Actions if needed. The pause variable below also suppresses scheduled checks.

A failed preflight leaves production unchanged. A failed live smoke check requires manual investigation and possibly rollback.

### Release checklist

1. Run `npm run audit:citations`, `npm run lint`, `npm run test:run` and `npm run build`.
2. Smoke-test the static export locally and run `npm run smoke:deploy -- --base-url=https://catscout.app` after release.
3. Open `/plants?q=lily` on www.catscout.app and catsafe.robertluo.dev. Both should redirect permanently to the matching HTTPS apex URL with the query intact.
4. Check search, empty results, filters, pagination, profile photos and evidence.

### Rollback

Set the GitHub repository variable `PAUSE_CAT_SCOUT` to `true` to pause new releases and check for in-flight deployments. In Cloudflare, prefer the verified `prepare` version for the affected release to restore the previous pages with both sets of assets. Verify the apex and redirects again before resuming releases.

Keep Netlify connected to main with the Next.js plugin, `npm run build` and `.next`. The old hostname redirects through netlify.toml. Smoke-test the immutable pre-redirect Netlify deploy URL before restoring it. Publishing that deploy restores the old host only. Moving the apex back needs a separate domain and TLS change. Avoid redirect loops and verify both hosts before changing traffic.
