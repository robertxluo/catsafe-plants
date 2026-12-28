# Cat Scout roadmap

Phases 1, 2A and 2B added search recovery, urgent help and evidence reviews. Phase 2C remains deferred until a catalog batch is approved. After Phase 3, launch publicly and gather feedback (Phase 4), build the iOS app (Phase 5), then expand regional and language support based on demand (Phase 6).

Use the [feature brief](current-feature.md) to define each phase and its checks before implementation.

Prioritize mistakes that can change someone's decision about a plant, then gaps in coverage, then ways to browse and shop. The links distinguish Reddit feedback from features observed on Plant Smart. The proposed Cat Scout responses are product ideas unless marked as existing behavior.

## Phase 1 — Search clarity and recovery · Complete

| Problem and evidence | Phase 1 behavior |
| --- | --- |
| A [reader missed Pothos under P](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7i8tpp/) despite finding it in search. Plant Smart returned three Pothos cards. Cat Scout previously hid the matching alias for both “Ribbon Plant” results. | **C1–C3.** Match the names already in the catalog despite punctuation or spacing. Show the matching alias, photo, botanical name and status. Require confirmation for partial or ambiguous matches. |
| Filters can hide other identities. “Lily” has three different labels in the seed, but “Safe only” leaves one result. | **C4.** Show “Filters hide 2 of 3 matches” and offer “Show all matches” without erasing the query. |
| [Plant Smart search](https://plantsm.art/) missed [Boston Fern](https://plantsm.art/safe/) and [Devil's Ivy](https://plantsm.art/plant/epipremnum-aureum/) despite listing them elsewhere. A typo produced the same reassuring message. | **C5–C7.** Keep all statuses searchable together. Explain uncertainty, offer spelling help and [missing-plant reporting](https://plantsm.art/contribute/), and keep recovery accessible on mobile and by keyboard. Distinguish missing records from failed loads. |

**How to verify** — Run the [search tests](../src/lib/plant-search.test.ts) and [browser smoke checks](../scripts/smoke-deploy.mjs), including unique, ambiguous, filtered, missing and failed lookups. The full A–Z index and any catalog expansion come later.

## Phase 2 — Trust, urgent help and catalog coverage · High priority

| Problem and source | Proposed response and way to check it |
| --- | --- |
| The [maker described conflicting answers and ad clutter](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/). On [Cat Scout profiles](../src/components/detail-view.tsx), shopping precedes detailed guidance on mobile. | Put existing guidance and a direct Evidence link above shopping. Borrow [Plant Smart's emergency access](https://plantsm.art/emergency/) across pages. Verify that a phone user can reach help from home, results or a profile without identifying a plant or passing an affiliate link. Independently verify any new instructions, country-specific contacts, hours and fees before publication. |
| [Readers questioned whether AI generated the safety information](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7i402z/). A live link alone cannot establish what a source supports. | Keep named citations, explain [where data comes from](https://plantsm.art/attributions/) and how labels are assigned. Audit the [seed mapping](../docs/data/top50-popularity-method.md) of substances into “Toxic Parts” and symptoms mentioning other animals. Trace each claim to cat-specific evidence and retain “Unknown” when evidence is incomplete. |
| People want to know who maintains a reference and how errors get fixed. Plant Smart has a [founder story](https://plantsm.art/why/), [public changelog](https://plantsm.art/updates/) and [correction channel](https://plantsm.art/contribute/). | Identify the maintainer, explain review and add “Report a correction” for a record, name or photo. Check that a report identifies the record, a reviewer can verify it and a published correction has a dated entry. |
| The [missing sunflower report](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7kdq2q/) illustrates a coverage gap. Cat Scout's 58-record seed already includes Sunflower. | Expand in reviewed batches based on requests for indoor plants, potted flowers and bouquets. **200+ verified plants** is a proposed long-term target. Check names, photos, citations and evidence for every addition. Never fill a quota with unsupported labels. |
| Some [readers start with Google](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7i8tpp/) or [compare the tool with Wikipedia](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7iofqm/). | Give visitors a reason to stay. Test whether someone landing directly on a profile can confirm the plant, see its cat-specific status, open the evidence and find a suitable alternative without a second search. |
| Readers praised [playful, simple navigation](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7irifa/) but questioned [constant hover movement, misleading tags and unexplained arrows](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7i5l08/). | Keep Scout's personality and free, account-free access. Make controls distinct from labels, remove misleading arrows and limit movement. Check touch, focus, hover and reduced motion on the same controls. |

### Phase 2 delivery sequence

Phase 2A delivered urgent help and profile safeguards. Phase 2B applied [review decisions](../docs/data/evidence-maintenance.md) in the app. Phase 2C needs separate approval.

### 2B — Evidence audit and corrections

- [x] **B1. Review 58 records.** Record each ID, identity and aliases, named source and URL, scope of cat-specific evidence, status and severity support, symptoms, substances versus parts, review date, decision and unresolved issues. Check aliases derived from genus matches. Suppress unsupported details. Flag unsupported classifications as Unknown with incomplete evidence consistently across profiles, results, filters and alternatives. Resolve conflicting sources before publishing a stronger label.
- [x] **B2. Explain the process.** Link a public “How Cat Scout works” page from Evidence and the footer. Identify the approved maintainer, source selection, label meanings, uncertainty, review process, role of automation and affiliate relationship. Do not imply veterinary review or credentials without documentation.
- [x] **B3. Report and track.** “Report a correction” on each profile opens a prefilled draft to the existing public inbox with plant ID, canonical URL, name, issue category and optional supporting source. Identify the specific image for photo reports. Offer a copyable address and details if mail cannot open. Keep missing-plant requests separate. Each verified published correction has a dated public entry with plant, change and supporting reference. Never display reporter data, fabricate entries or send automatically.

### 2C — Reviewed additions

- [ ] **C1. Add one approved batch.** Select requested indoor plants, potted flowers or bouquet plants after checking existing names and aliases. For each addition check stable ID, botanical identity, label support, citations, reviewed photos and credits, search, profile and eligible alternatives. Hold incomplete candidates out of the batch. Preserve existing IDs, links and records. Document accepted and deferred candidates.

## Phase 3 — Browse, compare and find alternatives · High priority

| Wishlist and current coverage | Proposed response and way to check it |
| --- | --- |
| Readers requested [severity filtering](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7idl4c/). Cat Scout currently groups all three toxic labels. | Allow separate filters for existing severity levels. Check each against the displayed label, including missing evidence. Keep active filters visible and reversible. |
| Readers requested [an A–Z index under common and scientific names](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7is4p8/). Plant Smart [added one](https://plantsm.art/plants/). | Offer letter jumps and cross-references for every reviewed common name, alias and botanical name. Check that all entries lead to the same profiles as text search and preserve distinct matches for shared names. |
| [Readers wanted safe-plant photos](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7xfwis/). Cat Scout already has three local photos per seed record. Plant Smart's [safe collection](https://plantsm.art/safe/) shows mini galleries and credits. | Link a dedicated **Safe for Cats** collection to `/plants?safety=safe_only` from home. Test a compact photo grid with brief identifying traits and access to credited photos. Keep readable safety text even in the smallest view. Verify the collection excludes unknown and uncited records. |
| Plant Smart groups shape, family, region, symptoms and severity under one filter menu. A shopper may recognize the form but lack a name. | Explore indoor plant, flowering plant and bouquet categories, then growth-form filters such as vines, shrubs, trees and herbs. Consider family browsing where useful. Verify attributes before filtering and check that combined filters still allow recovery. |
| [Flower buyers](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7iofqm/) want a quick decision. In the seed, 27 of 30 toxic-labeled plants share five alternatives. The UI shuffles and pads up to six while the [project brief](project-overview.md) specifies 3–5. | Agree on the count first. Check evidence and current status for both assigned and extra suggestions. Prefer stable, visually similar alternatives with a short reason based on the original plant's color, form or use. Confirm that losing evidence removes an option and that repeat visits preserve relevant choices. |

## Phase 4 — Public web launch and user feedback

After Phase 3, introduce the improved Cat Scout site to cat owners. The [project overview](project-overview.md) already records a deployment. This milestone covers release verification, public outreach and learning how people use the site.

1. **Verify the release.** Follow the project's citation audit, lint, unit tests, build and preview smoke checks. After an authorized release, run production smoke checks and walk through search, missing results, evidence, urgent help and alternatives on a phone and desktop. Record the release revision, results and any blockers.
2. **Launch publicly.** With owner approval, share the verified site with cat owners and invite them to check a nursery label, compare similar names or find an alternative. Use the existing contact and plant-request channels for voluntary feedback.
3. **Review real use.** Summarize failed lookups, missing plants, confusing labels and repeat tasks. Ask what people wanted to do away from the site, such as checking a plant offline, using a camera or revisiting a saved collection. Separate firsthand Cat Scout feedback from the earlier Reddit research.

**Outcome** — Record the launch evidence, prioritize web fixes and recommend one iPhone task based on what people actually tried. If demand is unclear, record the missing evidence and test the idea with users before investing in a native build.

## Phase 5 — iOS app

Use the Phase 4 findings to choose a small first release. Keep public web profiles easy to discover and use the app for repeat tasks on the go. Native development is outside the web MVP.

**Before starting** — Review the results of Phases 1–3, public feedback, catalog coverage and whether the existing Supabase data can support both clients. Treat 200+ verified plants as a planning target. Strong demand can justify an earlier start with fewer records. Confirm the first use case, framework and any service or cost decisions with the owner.

**Shared behavior** — Reuse plant IDs, names, sources and safety rules. Compare the same fixtures on web and iOS for search, profiles, alternatives and urgent help. Check that ambiguous names stay distinct and missing evidence still shows “Unknown”.

**Candidate iOS features** — Choose one based on the launch findings. The remaining ideas stay on the wishlist.

| Idea | User task and safeguard |
| --- | --- |
| Offline catalog | Look up a plant without reception. Show when the catalog last refreshed, handle missing or stale data explicitly and check that corrections appear after reconnecting. |
| Bouquet checker | Check several flowers together and see each result. Keep unidentified stems visible and avoid a blanket safety verdict. |
| Shopping mode | Check several nursery labels in succession on a phone without losing the previous comparison. |
| My Plants | Save, revisit and remove plants on the same device without an account. Explain what happens if local storage is unavailable or cleared. |
| Shareable safety cards | Share a plant's identity, status and source link. Give the recipient a way to check the current profile when the record changes. |
| Photo identification | Suggest possible matches for explicit visual and botanical confirmation. Allow “none of these”. Review image privacy, cost and any provider before choosing an approach. Never infer safety from a photo alone. |
| Home Screen widgets | Reopen a saved plant or start a lookup from the Home Screen. Verify that the shortcut opens the intended task and handles a removed record. |

## Phase 6 — Regional discovery and language · Based on demand

| Reader wishlist | Proposed response and way to check it |
| --- | --- |
| [Search by location](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7i45vh/) and [clarify international coverage](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7jtx1e/). Plant Smart added continent and country filters and maps wild observations. | Explain the US focus of the current indoor and bouquet seed. Explore a manual country or region filter for learning about local plants. Distinguish wild occurrence from retail availability. Verify that unknown geography never makes a plant appear safe or unsearchable. |
| [English common names can be unfamiliar](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7yygtd/). Readers asked for [additional languages](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7ng8e8/). | Start with verified multilingual aliases tied to botanical identities. Check that each name finds the intended profile and shows ambiguities. Full interface and evidence translation require separate review beyond the MVP. |

## Deferred requests and boundaries

| Source | Decision to revisit |
| --- | --- |
| A reader suggested [clickable symptom tags](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7i5l08/) to browse plants sharing a symptom. Plant Smart separately offers [reverse symptom ranking](https://plantsm.art/symptoms/). | Consider descriptive browsing only after reviewing cat-specific symptom data and urgent-help access. Keep static tags visually distinct in the meantime. Exclude automated diagnosis and ranking a likely culprit. |
| Readers requested [other animals, including chickens](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p88mnpc/), and flagged [uneven coverage for horses](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7xfwis/). | Keep Cat Scout cat-specific. Expanding species would require independent evidence for each animal and consistent coverage across collections. |
| Readers requested [foods, fumes, materials and other household hazards](https://www.reddit.com/r/InternetIsBeautiful/comments/1w5utet/comment/p7nt4k0/). | Keep plants and flowers as the product boundary. A general hazard reference needs a separate scope and sourcing plan. |
| Plant Smart publishes a [public API](https://plantsm.art/api/). | Defer an API or external data import until there is a defined user need and a plan for rights, provenance and maintenance. |
