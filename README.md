# Cat Scout

Cat Scout helps cat owners quickly verify whether common houseplants are safe for cats, view source-backed evidence, and discover safer alternatives.

## Canonical Project Docs
- Project brief and technical constraints: `docs/PROJECT.md`
- Atomic launch backlog: `docs/TASKS.md`
- Product requirements: `docs/PRD.md`

## Runtime Policy
- Required Node version: `24.x`
- Runtime is pinned in:
  - `package.json` (`engines.node`)
  - `.nvmrc`

## Local Setup
1. Install Node `24.x`.
2. Install dependencies:
   - `npm install`
3. Create `.env.local` with:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Start the app:
   - `npm run dev`
5. Open:
   - `http://localhost:3000`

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

## Netlify Deployment Setup (SSR/Hybrid)
1. Connect repository to Netlify.
2. Verify build settings in the Netlify dashboard:
   - Build command: `npm run build`
   - Publish directory: `.next`
3. Confirm plugin:
   - `@netlify/plugin-nextjs`
4. Confirm branch strategy:
   - `main` -> Production
   - Pull requests -> Deploy Preview

## Deployment Status
- As of `2026-02-22`, the product owner confirmed:
  - Repository is linked to Netlify.
  - At least one Netlify deployment completed successfully.
- Production URL: `https://catsafe.robertluo.dev/`

## Required Environment Variables By Context

| Context | `NEXT_PUBLIC_SUPABASE_URL` | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| --- | --- | --- |
| Production | Production Supabase URL | Production Supabase publishable key |
| Deploy Preview | Preview Supabase URL | Preview Supabase publishable key |

Optional:
- `CITATION_AUDIT_TIMEOUT_MS` (defaults to `10000`)

## Release Checklist
Run this sequence before production publish:
1. `npm run audit:citations`
2. `npm run lint`
3. `npm run build`
4. `npm run smoke:deploy -- --base-url=<netlify-preview-url>`
5. Open the Netlify deploy preview URL and spot-check:
   - Home search happy path + empty state
   - Detail evidence + alternatives
   - Directory filters + pagination

After production deploy:
1. `npm run smoke:deploy -- --base-url=https://catsafe.robertluo.dev/`
2. Spot-check the same critical path on production:
   - Home search happy path + empty state
   - Detail evidence + alternatives
   - Directory filters + pagination

## Rollback / Incident Basics
If production smoke fails:
1. Roll back to the last known-good Netlify deploy from the Netlify dashboard.
2. Re-run smoke checks on the rolled-back deploy URL.
3. Validate Production env variables were not changed unintentionally.
4. Open a follow-up task in `docs/TASKS.md` with exact failure details.
