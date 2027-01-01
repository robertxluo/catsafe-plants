# Reviewing Cat Scout corrections

The [first three](phase-2b-sample.md) and [remaining 55](phase-2b-remaining-55.md) document the initial review. They describe the baseline before local URL repairs. The [review file](../../src/lib/plant-reviews.json) is keyed by the existing ID. The [summary](top50-seed-summary.json) mirrors the original names and grades, not the display decisions.

1. Keep the email private. Reproduce the reported name, filter, source or selected slide on the canonical profile. Compare the original plant ID and scientific name, source title and URL, or the gallery path and [photo credits](../../public/plant-photos/credits.html). Never run the destructive seed to correct a single row.
2. Check the exact botanical scope and cat classification before grading severity. Follow the source hierarchy in the [audit method](phase-2b-remaining-55.md#method-and-limits). Keep raw signs and chemicals hidden. Escalate Kalanchoe and Amaryllis for more precise severity evidence. See the [individual decisions](#individual-decisions) for Spider Plant and Peruvian Lily. Decline unsupported changes privately. Record unresolved evidence separately without reporter details.
3. For an approved correction, update the review with dated evidence. Only change the shared review date when all records are rechecked. For a later individual review add a per-record date. Match the original name, scientific identity and stored tier. Check the exact ASPCA source convention in [evidence.ts](../../src/lib/evidence.ts). Changed citations or identities require fresh review. Use aliases only for confirmed names and terms for discovery needing selection. Keep IDs and profile URLs stable. Add supporting links to [profile evidence](../../src/components/plant-evidence.tsx).
4. Check both fresh and cached results, safety filters, suggestions, alternative pools, the direct profile and email draft. Run npm run lint, npm run test:run and npm run build with Node 24. Start the build with npm run start -- -H 127.0.0.1 -p 3147. Run npm run smoke:deploy -- --base-url=http://127.0.0.1:3147 --local-fixtures and node scripts/check-evidence.mjs against that server. These tests intercept catalog calls. With approval, run npm run audit:citations separately for live URL health.
5. Obtain owner approval for live writes and release separately. Once the fix is live and verified, add the public entry newest first in [corrections.ts](../../src/lib/corrections.ts) with ID, name, actual publication date, change and supporting URL. Never include a draft, email address or reporter identity. Check the affected profile link and the methodology page in the published build.

## Individual decisions

### Swamp Sunflower photo correction

The first Netlify production release containing `feb7c1b` was `c24f759` (deploy `6b33096ce6b42af3c98f3e94`). It was published on December 28, 2026 at 17:14 Pacific (December 29 at 01:14 UTC). The earlier release was `d4d72d2`. Use the first date in the public log. The [Phase 2C notes](phase-2c-local.md) distinguish this correction from the later gallery refresh. The [credits](../../public/plant-photos/credits.html#sunflower) identify the current photographs and archive the original cover.

### Rating review on December 31, 2026

The owner reported manually checking both plants and requested the Safe for Cats label. The date above records the source recheck. The owner reconfirmed both ratings on January 1, 2027 (Pacific time). These editorial decisions supersede the two Phase 2B holds. The label follows the ASPCA classification for the named plant. Eating it can still cause symptoms.

- **Spider Plant** (*Chlorophytum comosum*). The [ASPCA species entry](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/spider-plant) and [April 2026 guide](https://www.aspca.org/news/do-you-know-which-flowers-and-plants-are-toxic-pets-our-experts-explain) agree. They carry more weight than the [older general article](https://www.aspca.org/news/houseplant-safe-your-pets), which describes mild toxicity. Keep the stomach upset caution and older source visible.
- **Peruvian Lily** (*Alstroemeria*). Use the [ASPCA cat-specific listing](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/peruvian-lily) for the classification. The [FDA](https://www.fda.gov/animal-veterinary/animal-health-literacy/lovely-lilies-and-curious-cats-dangerous-combination) describes a toxin that can cause stomach upset after large exposures. [Pet Poison Helpline](https://www.petpoisonhelpline.com/poison/peruvian-lily/) identifies irritant compounds. Both distinguish this from kidney injury associated with true lilies. Retain the digestive warning beside the rating and the source details under Evidence. Never transfer this classification to a generic “lily” search, *Lilium* or *Hemerocallis*.

Keep both decisions conditional on matching identity, stored status and citation. Verify the published changes before adding dated rating entries to the public log.

### Checking cached ratings

Run `node scripts/check-evidence.mjs` against the local fixture build. It loads each reviewed profile, removes its citation on reload and restores it on the next reload without clearing storage. The open profile must switch to Unknown after the refresh and recover when the citation returns. Next.js shares the background read with views using cached data. The static export reads current data directly.
