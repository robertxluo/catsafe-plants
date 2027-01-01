# Current Feature

<!-- On load, add the feature name to the heading and describe the outcome in one sentence. -->

## Status

<!-- Not Started | In Progress | Ready to Commit -->

Not Started

## Goals

<!-- Describe the observable outcome, behavior to preserve and exclusions.
For a fix, include reproduction steps and actual versus expected behavior. -->

## Acceptance Criteria

<!-- Start unchecked. Give each criterion an ID and an independently testable outcome.
Example: - [ ] AC1. Describe the expected behavior. -->

## Plan

<!-- Number the steps in dependency order and reference criterion IDs.
Identify prerequisites, approval gates and material risks. -->

## Verification

<!-- Map checks to criteria. Add regression cases for the main flow and likely failures.
Record expected and actual results. Check items only with current passing evidence.
Explain any blocked, skipped or inapplicable checks. -->

- [ ] `npm run lint` passes.
- [ ] `npm run test:run` passes.
- [ ] `npm run build` passes.
- [ ] `git diff --check` passes and all changed and untracked files have been inspected.
- [ ] Affected workflows and relevant failure and recovery paths are verified.
- [ ] For affected UI, verify the flow in a real browser at mobile and desktop widths, including keyboard navigation, visible focus, layout overflow, and console errors.

## Notes

<!-- Keep one rolling checkpoint that another model can use without the conversation.
Refresh after each meaningful slice, decision, check or blocker and before stopping.
Before lengthy work, record the intended action and leave its result pending.

- Source, branch or workspace, and base revision
- Completed work, remaining criteria and key files inspected
- Decisions, assumptions and approaches ruled out
- Verification commands, results and pending checks
- Blockers, unresolved questions and the exact next step

Replace stale details, preserve valid evidence and omit secrets.
Record the review verdict and reviewed changes separately from delivery. -->

## History

- `2026-02-06 to 2026-02-13` - Built the MVP foundation: initial Next.js app setup, Supabase wiring, searchable home experience, loading/empty/error states, primary plant imagery, detail routes, disclaimer + citation-backed safety content, safe alternatives, paginated `/plants` directory, color/safety filters, and the first Supabase-backed read path.
- `2026-02-12` - Added design-system and UI review foundations: design principles docs, a practical style guide, a reusable design review workflow, DM Sans as the primary font, and a more polished animated landing-page layout.
- `2026-02-13 to 2026-02-16` - Improved discovery UX: keyboard navigation and quick suggestions on home search, popular plants on the landing page, directory search and accessibility improvements, stronger mobile navigation, a redesigned detail image gallery, and expanded image support for Wikimedia Commons-hosted plant photos.
- `2026-02-21` - Established deployment and release safeguards: pinned the repo to Node `24.x`, added CI and deploy smoke testing, updated deployment/runbook documentation, and shipped production metadata plus `sitemap`/`robots` coverage.
- `2026-02-25 to 2026-03-05` - Refined directory architecture and browsing UX: modularized UI components, tightened pagination/filter behavior, added `returnTo` navigation support for detail pages, improved search input styling, shipped mobile search mode, and refined filter interactions/documentation.
- `2026-03-17` - Expanded the catalog and browsing polish: removed the outdated unit-test suite, added more non-toxic and mildly toxic flowers to the seed catalog, improved sorting, and added directory scroll-to-top behavior plus loading skeletons.
- `2026-03-18` - Shipped a broad UI/content polish pass: refreshed homepage, detail, and directory layouts; improved wording and safety presentation; added a reusable `SiteFooter` with plant-request CTA; added touch gestures for the gallery; added Amazon affiliate purchase links; improved loading/navigation feedback; optimized data/image loading with caching; integrated `useDeferredValue` for search responsiveness; and filled safe-alternative coverage across the plant catalog.
- `2026-03-23 to 2026-03-24` - Finalized the latest directory improvements: added a sticky search bar, mobile filter refinement tags with a clear action, iOS/mobile scroll fixes, and migrated the plants directory to server-side rendering with a dedicated loading UI.
- `2026-12-24` - Integrated `feature/landing-page-redesign` (`0b69ade`) into main. Added the Cat Scout homepage, compact search, mobile keyboard and rotation handling, scroll restoration and detail navigation fixes. Node 24 lint, 12 unit tests, production build, diff checks and Chromium/WebKit fixture checks passed. The owner confirmed the physical iPhone walkthrough.
- `2026-12-26` - Integrated the Cat Scout rebrand across the directory and plant profiles, including accessible gallery controls, navigation and scroll restoration, evidence-aware headings and 172 locally served photos for 58 plants. Verified 31 tests, citation audit, production build and PR #1 preview smoke and photo checks.
- `2026-12-26` - Restored the reviewed third photos and credits for Baby Rubber Plant and Emerald Ripple Peperomia. All 58 galleries now contain three verified photos. Updated public plant request links while preserving admin access. PR #2 preview passed smoke, email, fresh and cached gallery checks in Chromium and WebKit.
- `2026-12-26` - `chore/retire-r2-migration` retired the unfinished local R2 uploader and SDK and documented local image hosting. Verified 174 packaged photos and paired review files, retained curation scripts, dependency tree, lint, 31 tests, isolated build and diff checks. Local integration only.
- `2026-12-26` - Integrated `feature/cat-detective-brief` (`f08f7a9`). Added the responsive Cat Scout detective, reduced-motion support, device and social icons and a sharper tabby hero. Node 24 lint, TypeScript, 35 tests, production build, Chromium and WebKit fixture checks passed. Rapid WebKit catalog errors and landscape search overlap also occurred on the baseline. Deferred search and navigation reactions, botanical cap detailing, additional illustrations and the butterfly Easter egg.
- `2026-12-27` - Updated Scout to an orange tabby across the header, footer, favicon, device icons and social card (`8201f84`). Preserved the homepage photo and detective animation. Verified the production build, 35 tests, 58 citations and Chromium and WebKit motion checks.
- `2026-12-28` - Integrated Phase 1 on `feature/plant-search-clarity` (`8897d4a`). Added alias matching, typo and plural suggestions with explicit plant selection, filter recovery and WebKit refresh cancellation. Node 24 lint, TypeScript, 59 tests, production build, 58 citation checks, local smoke, Chromium and WebKit checks passed. The [roadmap](roadmap.md) retains Phases 2–6 and deferred requests.
- `2026-12-28` - Integrated Phase 2A on `feature/trust-and-urgent-help` (`c267187`). Added urgent help, evidence before shopping and safeguards for clinical details and alternatives. Node 24 lint, TypeScript, 64 tests, production build, 58 citation URLs, local smoke and Chromium and WebKit checks passed. [Phases 2B and 2C](roadmap.md#phase-2-delivery-sequence) remain deferred.
- `2026-12-28` - Integrated `fix/scout-ears` (`ca71335`). Matched Scout’s ears and eye highlights and added lime icon backgrounds with 9.5:1 outline contrast. Preserved the photo and compact wordmark. Verified lint, TypeScript, 64 tests, 58 citations, production build, Chromium and WebKit motion, local assets and smoke checks.
- `2026-12-28` - Integrated Phase 2B on `feature/evidence-audit-and-corrections` (`4bee4ff`). Applied 58 app-side evidence reviews, corrected search aliases and 27 local URLs, and added methodology, correction drafts and publication history. No live database changes. Node 24 lint, 79 tests, production build, 58 live citation checks, local smoke, Chromium and WebKit desktop and mobile checks passed. [Phase 2C](roadmap.md#2c--reviewed-additions) remains deferred.

- `2026-12-28` - Integrated Phase 2C on `feature/phase-2c-reviewed-additions` (`feb7c1b`). Added Common Sunflower, Daylily, Lily of the Valley and Calla Lily and corrected Swamp Sunflower photos. Verified live constraints and triggers, then added four plants, four citations and nine alternative links. All original rows were unchanged. Node 24 lint, 85 tests, production build and all 62 live citation checks passed. [Rubber Tree remains deferred](roadmap.md#2c--reviewed-additions).

- `2026-12-28` - Integrated catalog photography on `feature/catalog-photography` (`e547de7`). Refreshed 42 galleries, including both sunflower species, changed 38 covers and adjusted 12 focal positions. Preserved existing files and credits. Verified 186 unique active images in Chromium and WebKit. Node 24 lint, 85 tests, production build, 62 citation checks and local smoke passed.

- `2026-12-30` - Integrated 7db3b24 on main. Added six-hour catalog comparisons and manual check and rebuild options. Lint, 91 tests, Next build, 62 citations, local Worker smoke and 11 condition simulations passed. Push published but the live smoke saw a script 404. Manual rebuild 52703459975 passed, check 52757291957 skipped unchanged data, and production, redirects, 22 live JS/CSS assets and Netlify rollback smoke passed. No scheduled run recorded yet.

- `2026-12-30` - Integrated 3562027 on main. CI 52844780966 deployed prepare 5663df8e and publish 2d63b670. Two transient JS 404s resolved before promotion. Verified 45 shared assets, live inventory, homepage and fingerprint, local repeat assembly, both redirects, site and Netlify fallback smoke. 95 tests, 62 citations, lint and builds passed. Scheduled run 52823457439 skipped unchanged data. Next scheduled slot monitored separately.

- `2027-01-01` - Integrated `fix/swamp-sunflower-correction` (`0dd22c8`). Logged the Swamp Sunflower photo correction and updated Spider Plant and Peruvian Lily ratings. Cached views now reflect refreshed evidence. Node 24 lint, TypeScript, 100 tests, Next.js build, local Workers export, smoke and Chromium and WebKit phone and desktop checks passed, including citation withdrawal and restoration.
