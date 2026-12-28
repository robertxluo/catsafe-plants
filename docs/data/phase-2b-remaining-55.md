# Phase 2B · Remaining 55 evidence reviews

**Review date for every entry — 2026-12-28.** Based on Cat Scout `9ca0f27`, the read-only Supabase snapshot and the references below. These are proposed display decisions. They have not been applied or signed off by a veterinarian. See the [first three reviews](phase-2b-sample.md) separately.

## Decision summary

| Existing display | Recommendation | Records |
| --- | --- | ---: |
| Safe for Cats | Keep the non-toxic classification for the cited identity only | 26 |
| Safe for Cats | Unknown · Evidence incomplete while sources disagree | 1 |
| Mildly Toxic | Toxic to cats · Severity unconfirmed | 25 |
| Mildly Toxic | Retain the grade | 1 |
| Highly Toxic | Retain the grade | 2 |

The 26 proposed changes consist of 25 changes in precision and one unresolved classification. All 28 confirmed toxic records belong in Toxic only. The unconfirmed grade is not a lower-risk category. Exclude unknown and toxic records from safe recommendations. Always confirm identity when names overlap. No change to the first three decisions is included in these totals.

## Decisions to review first

1. **Peruvian Lily (#53).** Pause the safe recommendation while reconciling an explicit toxic mechanism in [FDA guidance][fda] with the ASPCA classification. An irritant risk is not the same as the risk established for true lilies.
2. **Cushion Aloe (#20).** This alias resolves to a different plant with an opposing ASPCA classification. Remove the shortcut before relying on the profile. Do not assign a label to the alternate species by editing Aloe vera.
3. **Severity.** Prioritize Kalanchoe and Amaryllis for specialist review of potentially serious exposures. Existing Dracaena and Jade tiers also conflict with the moderate grouping in [ASPCA guidance][house]. Do not silently map moderate to mild.
4. **Identity.** Resolve two palm IDs for the same species (#14 and #17), cross-species aliases, and the broad Sunflower heading (#54). Preserve existing URLs. No photo identities or alternative assignments were audited.
5. **Data hygiene.** Correct the 26 local summary URL fields identified below only after approval. Review the eight clinical descriptions mentioning another animal (#4, #10, #20, #23, #26, #30, #37, #40). Do not copy raw clinical fields to the UI.

## Method and limits

- Compared 55 unique live plant rows and 55 named citation rows with the [SQL seed](../../scripts/sql/seed-mvp-top50-popular.sql). IDs, names, aliases, stored labels, clinical fields and citations matched. Each stored ASPCA URL resolved to the corresponding entry. Every primary page explicitly covers cats and matches the broad live classification. Matching spelling between two sources does not independently validate taxonomy.
- The [summary](top50-seed-summary.json) agrees on names, IDs and tiers. **URL repair** marks a non-URL in the summary, not a failed live citation. The 145 stored aliases appear below. Linked aliases have separate ASPCA entries. A linked name may point to the wrong species. The identity notes control the recommendation. Unlinked names were compared with the main record and, where available, additional sources. Absence from a page is not proof that a name is false.
- Prioritize species-specific veterinary toxicology references, then government and veterinary university guidance, veterinary education, and finally general material. Use botanical sources for identity only. Weigh specificity, directness and recency. Repeated aliases from one database are not independent confirmations.
- Keep a severity badge only with an explicit grade applying to cats or compelling evidence for severe outcomes that applies to cats. A group that explicitly grades cats qualifies. A pet-wide heading, unqualified symptom list or description of individual symptoms alone does not. Severe hazard denotes a credible possible outcome, not the expected result of every exposure. Decisions are bounded by the sources reviewed. Lack of a confirmed tier does not mean no stronger evidence exists.
- A non-toxic decision is restricted to the cited identity. [ASPCA’s database guidance](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants) recognizes digestive upset even for non-toxic plants. Distinguish such signs from an explicit contradictory classification. No treatment guidance is proposed.
- Clinical notes are reviewer summaries. Unless a species is named, the signs are shared or unqualified, not individually verified cat claims. The seed's populated `toxic_parts` fields name agents or possible agents, not plant anatomy. Keep raw fields hidden. No source verification here constitutes a full literature review.

[house]: https://www.aspca.org/news/houseplant-safe-your-pets
[uc]: https://ccah.vetmed.ucdavis.edu/cats/cat-health
[fda]: https://www.fda.gov/animal-veterinary/animal-health-literacy/lovely-lilies-and-curious-cats-dangerous-combination
[dr]: https://www.petpoisonhelpline.com/poison/dracaena/

## Record decisions

Numbers follow the original seed ranks. Each citation is named “ASPCA Animal Poison Control -” followed by the plant name. Each plant heading links to the verified destination. Each entry inherits the review date and evidence rules above.

### 2. [Snake Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/snake-plant) · `snake-plant`

- *Sansevieria trifasciata* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Golden Birds Nest, Mother-in-Law’s Tongue.
- **Identity** — Keep both. Normalize Golden Bird’s Nest punctuation. [NC State](https://plants.ces.ncsu.edu/plants/dracaena-trifasciata/) connects the older name to Dracaena trifasciata.
- **Evidence** — Digestive signs in a shared listing. Saponins are an agent. Do not apply a grade from another Dracaena species.

### 3. [Swiss Cheese Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/swiss-cheese-plant) · `swiss-cheese-plant`

- *Monstera deliciosa* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Ceriman, Cutleaf Philodendron, Hurricane Plant, Mexican Breadfruit, Mother-in-Law.
- **Identity** — Keep Ceriman, Cutleaf Philodendron, Hurricane Plant and Mexican Breadfruit. Hold Mother-in-Law, absent here and too ambiguous for direct identification.
- **Evidence** — Mouth and swallowing signs. Insoluble oxalates are a substance. No feline severity grade.

### 4. [Heartleaf Philodendron](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/heartleaf-philodendron) · `heartleaf-philodendron`

- *Philodendron hederaceum* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Cordatum, [Fiddle-Leaf](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/fiddle-leaf), [Horsehead Philodendron](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/horsehead-philodendron), [Lacy Tree Philodendron](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/lacy-tree-philodendron), [Panda Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/panda-plant), [Philodendron Pertusum](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/philodendron-pertusum).
- **Identity** — Keep Cordatum. Fiddle-Leaf, Horsehead and Panda Plant point to P. bipennifolium, Lacy Tree to P. selloum. Philodendron Pertusum has only genus-level backing. Remove all five from exact identification.
- **Evidence** — Oxalate irritation. The horse exception in the signs field is not cat guidance. [UC Davis][uc] supports irritation at genus level.

### 5. [Peace Lily](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/peace-lily) · `peace-lily`

- *Spathiphyllum* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Mauna Loa Peace Lily.
- **Identity** — Mauna Loa is a named example within Spathiphyllum. Do not transfer the true-lily rating.
- **Evidence** — Oxalate irritation. [FDA][fda] includes cats and describes uncommon airway effects. Its relative comparison is not a feline mild grade. [ASPCA][house] groups pets together.

### 7. [Dracaena](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/dracaena) · `dracaena`

- *Dracaena spp.* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Ribbon Plant.
- **Identity** — Ribbon Plant is a shared search term. Require identity selection. Keep the genus record distinct from its species records.
- **Evidence** — Saponins. Pupil changes are tied to cats. [ASPCA][house] uses moderate, outside the available tiers. [Poison Helpline][dr] supports signs, not a mild grade.

### 8. [Money Tree](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/money-tree) · `money-tree`

- *Pachira aquatica* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Guiana Chestnut, Malabar Chestnut, Saba Nut.
- **Identity** — Guiana and Malabar Chestnut match [NC State](https://plants.ces.ncsu.edu/plants/pachira-aquatica/). Saba Nut appears in [Cal Poly](https://www.selectree.calpoly.edu/tree-detail/1676).
- **Evidence** — ASPCA explicitly says non-toxic but notes possible digestive effects. No toxic agent reported. Empty local fields do not guarantee no effects.

### 9. [Corn Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/corn-plant) · `corn-plant`

- *Dracaena fragrans* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Cornstalk Plant.
- **Identity** — Cornstalk Plant matches. Keep D. fragrans distinguishable from general Dracaena.
- **Evidence** — Saponins and cat pupil changes. [ASPCA][house] specifically includes Corn Plant under moderate. Do not round down.

### 10. [Chinese Evergreen](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/chinese-evergreen) · `chinese-evergreen`

- *Aglaonema modestum* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Aglaonema, Philippine Evergreen.
- **Identity** — Aglaonema is broader than A. modestum. [NC State](https://plants.ces.ncsu.edu/plants/aglaonema/) also associates Philippine Evergreen with A. commutatum. Require a choice for both.
- **Evidence** — Oxalate irritation. Omit the horse exception. [ASPCA][house] has a general pet grouping only.

### 11. [English Ivy](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/english-ivy) · `english-ivy`

- *Hedera helix* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Branching Ivy, California Ivy, Glacier Ivy, [Hahn's Self Branching English Ivy](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/hahns-self-branching-english-ivy), Needlepoint Ivy, Sweetheart Ivy.
- **Identity** — All six names trace to Hedera helix, including the separate Hahn’s entry. Treat cultivar names as examples.
- **Evidence** — Saponins are the agent. Foliage versus berries is an anatomical distinction, not a severity grade. Shared digestive signs only.

### 12. [Jade Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/jade-plant) · `jade-plant`

- *Crassula argentea* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed**
- **Stored names** — [Chinese Jade](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/chinese-jade), [Silver Dollar](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/silver-dollar), [Silver Jade Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/silver-jade-plant).
- **Identity** — [Kew](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A60444794-2) connects C. argentea to C. ovata. Chinese Jade, Silver Dollar and Silver Jade Plant point to C. arborescens. Hold all three.
- **Evidence** — No verified agent. [ASPCA][house] describes usually mild signs but categorizes Jade as moderate. [UC Davis][uc] mentions coordination and cardiac effects. Do not infer mild.

### 13. [Calathea](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/calathea) · `calathea`

- *Calathea spp.* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — [Caeroba](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/caeroba), [Calathea Lancifolia 3](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/calathea-lancifolia-3), [Maranta](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/maranta), [Miniature Maranta](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/miniature-maranta), [Prayer Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/prayer-plant), [Red Veined Prayer](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/red-veined-prayer).
- **Identity** — Caeroba, Prayer Plant, Red Veined Prayer and Maranta map to particular records. Miniature Maranta maps to C. micans. Avoid treating these as genus synonyms. Remove the stray numeral in Calathea Lancifolia 3 after confirming its origin.
- **Evidence** — Genus listing supports non-toxicity. No clinical or anatomical claim. A name from a different genus needs its own identity check.

### 14. [Parlor Palm](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/parlor-palm) · `parlor-palm`

- *Chamaedorea elegans* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Bamboo Palm, [Chamaedorea](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/chamaedorea), [Collinia Elegans](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/collinia-elegans), Dwarf Palm, Good Luck Palm, Miniature Fish Tail.
- **Identity** — Same species as 17. Bamboo Palm, Good Luck Palm and Collinia Elegans are supported. Chamaedorea is broad. Miniature Fish Tail and Dwarf Palm appear joined in the source. Hold both fragments.
- **Evidence** — No signs or agent listed. Same species as Bamboo Palm, not an independent option for counting alternatives.

### 15. [Areca Palm](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/areca-palm) · `areca-palm`

- *Dypsis lutescens* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Golden Butterfly Palm, Yellow Palm.
- **Identity** — Both Golden Butterfly Palm and Yellow Palm match the source. Keep scientific scope visible.
- **Evidence** — No signs or toxic substance reported. Do not apply the label to palms in general.

### 16. [Majesty Palm](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/majesty-palm) · `majesty-palm`

- *Ravenea rivularis* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Majestic Palm, Ravenea Palm.
- **Identity** — Majestic Palm matches [NC State](https://plants.ces.ncsu.edu/plants/ravenea-rivularis/). Ravenea Palm is broader than this species. Use for discovery only.
- **Evidence** — No signs or agent reported.

### 17. [Bamboo Palm](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/bamboo-palm) · `bamboo-palm`

- *Chamaedorea elegans* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — [Chamaedorea](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/chamaedorea), [Collinia Elegans](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/collinia-elegans), Dwarf Palm, Good Luck Palm, Miniature Fish Tail, [Neanthe Bella Palm](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/neanthe-bella-palm).
- **Identity** — Same species as 14. Keep Collinia Elegans, Good Luck Palm and Neanthe Bella Palm. Review broad Chamaedorea and the two split fragments as for 14. Preserve both IDs pending review.
- **Evidence** — No signs or agent listed. Flag duplicate identity in recommendations.

### 18. [Boston Fern](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/boston-fern) · `boston-fern`

- *Nephrolepis exalta bostoniensis* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — [Bold Sword Fern](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/bold-sword-fern), [Crisped Feather Fern](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/crisped-feather-fern), [Dallas Fern](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/dallas-fern), [Dwarf Feather Palm](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/dwarf-feather-palm), [Feather Palm](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/feather-palm), [Roosevelt Fern](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/roosevelt-fern).
- **Identity** — Check the source spelling against [N. exaltata](https://plants.ces.ncsu.edu/plants/nephrolepis-exaltata/). Bold Sword, Crisped Feather, Dallas and Roosevelt ferns map to N. biserrata. Hold the two palm labels pending cultivar verification.
- **Evidence** — The named Boston Fern entry is non-toxic. No clinical fields. Do not extend this decision to the six questionable shortcuts.

### 19. [Christmas Cactus](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/christmas-cactus) · `christmas-cactus`

- *Schlumbergera bridgesii* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — [Shrimp Cactus](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/shrimp-cactus).
- **Identity** — Shrimp Cactus points to S. russelliana. Hold as an exact synonym. [NC State](https://plants.ces.ncsu.edu/plants/schlumbergera-x-buckleyi/) explains the hybrid naming issue.
- **Evidence** — No clinical or anatomical claim. Keep the conclusion tied to the cited Christmas Cactus identity.

### 20. [Aloe](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/aloe) · `aloe`

- *Aloe vera* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — [Barbados Aloe](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/barbados-aloe), [Cushion Aloe](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/cushion-aloe), [True Aloe](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/true-aloe).
- **Identity** — Barbados Aloe and True Aloe map through [A. barbadensis](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A529240-1). Block Cushion Aloe as an exact shortcut. Its ASPCA entry is a different taxon with the opposite classification.
- **Evidence** — Saponins and anthraquinones are chemicals. Do not reuse the horse exception or gel wording as feline feeding advice. [UC Davis][uc] supports signs but no precise grade.

### 21. [Kalanchoe](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/kalanchoe) · `kalanchoe`

- *Kalanchoe spp* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Chandelier Plant, Devil's Backbone, Mother of Millions, Mother-In-Law Plant.
- **Identity** — All four names are listed. Treat them as group search terms, not unique species identifiers.
- **Evidence** — Check the cardiac glycoside spelling. [Pet Poison Helpline](https://www.petpoisonhelpline.com/poison/kalanchoe/) describes possible collapse at higher exposures in a combined discussion. [Veterinary review](https://www.dvm360.com/view/toxicology-brief-kalanchoe-species-poisoning-pets) establishes feline susceptibility. Escalate for feline severity review before retaining any mild wording.

### 22. [Schefflera](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/schefflera) · `schefflera`

- *Schefflera* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Octopus Tree.
- **Identity** — Octopus Tree is listed. Preserve group scope.
- **Evidence** — Oxalate crystals are the agent. Mouth and swallowing effects, no feline grade.

### 23. [Yucca](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/yucca) · `yucca`

- *Yucca spp.* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Spineless Yucca, Yucca Cane.
- **Identity** — [Spineless Yucca](https://plants.ces.ncsu.edu/plants/yucca-gigantea/) is a species example. Verify Yucca Cane as a retail term before exact matching.
- **Evidence** — Saponins. The cat and dog clause concerns vomiting. Do not transfer the horse liver or skin findings to cats.

### 24. [Dieffenbachia](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/dieffenbachia) · `dieffenbachia`

- *Dieffenbachia* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Dumbcane.
- **Identity** — Dumbcane is supported as a group name.
- **Evidence** — Oxalates and an enzyme are agents. Oral and swallowing effects. [ASPCA][house] supplies a pet grouping, not a cat-specific tier.

### 25. [Madagascar Dragon Tree](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/madagascar-dragon-tree) · `madagascar-dragon-tree`

- *Dracaena marginata* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — [Red-Marginated Dracaena](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/red-marginated-dracaena), [Straight-Margined Dracaena](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/straight-margined-dracaena).
- **Identity** — Both marginated Dracaena names have matching species entries.
- **Evidence** — Saponins. Cat pupil changes are identified. [ASPCA][house] places dragon trees in a moderate group. Do not infer mild.

### 26. [Satin Pothos](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/satin-pothos) · `satin-pothos`

- *Scindapsus pictus* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — [Marble Queen](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/marble-queen), [Variegated Philodendron](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/variegated-philodendron).
- **Identity** — Marble Queen points elsewhere in ASPCA and to [Epipremnum](https://plants.ces.ncsu.edu/plants/epipremnum-aureum/) at NC State. Variegated Philodendron is broader than this species. Hold both.
- **Evidence** — Oxalates. Shared oral signs contain a horse exception. No individual feline grade.

### 27. [Baby Rubber Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/baby-rubber-plant) · `baby-rubber-plant`

- *Peperomia obtusifolia* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — American Rubber Plant, [Blunt Leaf Peperomia](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/blunt-leaf-peperomia), Pepper Face, [Rhynchophorum](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/rhynchophorum).
- **Identity** — All three names trace to P. obtusifolia. Keep American Rubber Plant distinct from unqualified Rubber Plant.
- **Evidence** — Explicit non-toxic cat listing. No substantive clinical text.

### 28. [Emerald Ripple Peperomia](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/emerald-ripple-peperomia) · `emerald-ripple-peperomia`

- *Peperomia caperata* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Green Ripple Peperomia, [Little Fantasy Peperomia](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/little-fantasy-peperomia), [Metallic Peperomia](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/metallic-peperomia), [Silver Heart](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/silver-heart).
- **Identity** — The four aliases trace to P. caperata. Use the separately supported Little Fantasy spelling rather than the typo in the main source.
- **Evidence** — No clinical signs. A non-toxic label in the agent field is not a chemical.

### 29. [Prayer Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/prayer-plant) · `prayer-plant`

- *Calathea insignis* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — [Caeroba](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/caeroba), [Calathea Lancifolia 3](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/calathea-lancifolia-3), [Maranta](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/maranta), [Red Veined Prayer](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/red-veined-prayer).
- **Identity** — [NC State](https://plants.ces.ncsu.edu/plants/goeppertia-insignis/) connects the older name to Goeppertia insignis. Caeroba and Red Veined Prayer have support. Keep Maranta ambiguous and hold the numbered Lancifolia label.
- **Evidence** — No clinical signs. Non-toxic is a classification. Reconcile overlap with 13 without merging records automatically.

### 30. [Flamingo Flower](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/flamingo-flower) · `flamingo-flower`

- *Anthurium scherzeranum* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Oilcloth Flower, [Painter's Pallette](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/painters-pallette), Pigtail Plant, Tail Flower.
- **Identity** — Confirm spelling against [NC State](https://plants.ces.ncsu.edu/plants/anthurium-scherzerianum/). Normalize Painter’s Pallette after review. Other three names match.
- **Evidence** — Oxalate irritation. Remove the horse exception from any future feline extract. No cat-specific grade.

### 31. [Phalaenopsis Orchid](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/phalaenopsis-orchid) · `phalaenopsis-orchid`

- *Phalaenopsis sp.* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Moth Orchid.
- **Identity** — Moth Orchid matches. Limit scope to the cited genus.
- **Evidence** — No signs or agent reported.

### 32. [Dancing Doll Orchid](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/dancing-doll-orchid) · `dancing-doll-orchid`

- *Oncidium flexuosum* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — [Golden Shower Orchid](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/golden-shower-orchid).
- **Identity** — Golden Shower Orchid maps to O. sphacelatum. Hold it as an exact synonym for O. flexuosum.
- **Evidence** — The named species is listed non-toxic. No clinical fields.

### 33. [African Violet](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/african-violet) · `african-violet`

- *Saintpaulia spp.* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — [Kenya Violet](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/kenya-violet).
- **Identity** — Kenya Violet resolves to S. confusa, a species example, not a synonym for every African violet.
- **Evidence** — No signs or agent reported.

### 34. [Blushing Bromeliad](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/blushing-bromeliad) · `blushing-bromeliad`

- *Neoregalia spp.* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Aregelia, Crimson Cup, [Neoregelia](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/neoregelia), Ossifragi Vase, [Striped Blushing](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/striped-blushing).
- **Identity** — [NC State](https://plants.ces.ncsu.edu/plants/neoregelia/) supports Neoregelia rather than the seed and ASPCA spelling Neoregalia. Aregelia, Crimson Cup and Ossifragi Vase appear in the entry. Verify Striped Blushing before display.
- **Evidence** — Non-toxic for the cited bromeliad group. No clinical fields. Correct spelling only after identity reconciliation.

### 35. [Hibiscus](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/hibiscus) · `hibiscus`

- *Hibiscus syriacus* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Rose of China, Rose of Sharon.
- **Identity** — Both names appear, including [Rose of China](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/rose-china). Show H. syriacus with Rose of Sharon. Do not generalize the heading to all hibiscus.
- **Evidence** — No symptoms listed. The non-toxic classification is not an ingredient.

### 36. [Gerber Daisy](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/gerber-daisy) · `gerber-daisy`

- *Gerbera jamesonii* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — African Daisy, Barberton Daisy.
- **Identity** — Both aliases are listed. African Daisy is too broad to confirm identity independently.
- **Evidence** — No symptoms or agent reported.

### 37. [Begonia](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/begonia) · `begonia`

- *Begonia spp.* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — [Elephant-Ear Begonia](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/elephant-ear-begonia), [Iron Cross Begonia](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/iron-cross-begonia), [Mapleleaf Begonia](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/mapleleaf-begonia), [Metallic Leaf Begonia](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/metallic-leaf-begonia), [Peace Begonia](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/peace-begonia), [Pink Pearl](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/pink-pearl).
- **Identity** — All six aliases resolve to individual Begonia taxa or cultivars. Use as search examples only.
- **Evidence** — Soluble oxalates are substances. The source attributes kidney failure to grazing animals. It describes vomiting and salivation in cats and dogs and identifies underground portions. Do not infer feline organ failure.

### 38. [Chrysanthemum](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/chrysanthemum) · `chrysanthemum`

- *Chrysanthemum spp.* · `mildly_toxic` → **Retain Mildly Toxic** · URL repair
- **Stored names** — Mum.
- **Identity** — Mum is supported. Do not expand to every plant called a daisy.
- **Evidence** — [ASPCApro](https://www.aspcapro.org/resource/hazardous-or-harmless-discover-which-fall-plants-are-toxic-pets) expressly grades mums as mild for cats as well as dogs and horses. The agent list describes irritants, not anatomy. Shared digestive, skin and coordination signs.

### 39. [Cyclamen](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/cyclamen) · `cyclamen`

- *Cyclamen spp* · `highly_toxic` → **Retain Highly Toxic** · URL repair
- **Stored names** — Sowbread.
- **Identity** — Sowbread matches. Keep group scope clear.
- **Evidence** — Tuber exposure is the anatomical distinction. Saponins are the agent. ASPCA, [UC Davis][uc] for C. persicum and [UC Davis veterinary garden](https://www.vetmed.ucdavis.edu/toxic-plant-garden) for C. coum support serious cardiac and neurologic risk. High is a precautionary hazard tier, not a prediction for every exposure.

### 40. [Amaryllis](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/amaryllis) · `amaryllis`

- *Amaryllis spp.* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Naked Lady.
- **Identity** — Naked Lady appears in the reference. [UC Davis][uc] distinguishes holiday Hippeastrum sold under this name. Require identity confirmation.
- **Evidence** — Lycorine is an agent. Do not copy the horse qualifier. [UC Davis][uc] warns specifically about cats and [Poison Helpline](https://www.petpoisonhelpline.com/poison/amaryllis/) describes serious effects across a broader grouping. Prioritize review of the exact taxon and tier.

### 41. [Tulip](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/tulip) · `tulip`

- *Tulipa spp.* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Garden Tulip.
- **Identity** — Garden Tulip is a descriptive search term. Do not assume every Tulipa species has this exact name.
- **Evidence** — Tulipalins are agents. Bulbs are a higher-concentration part. [ASPCA](https://www.aspca.org/news/do-you-know-which-flowers-and-plants-are-toxic-pets-our-experts-explain) discusses digestive and obstruction risks. No uniform mild grade.

### 42. [Hyacinth](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/hyacinth) · `hyacinth`

- *Hyacinthus orientalis* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — [Garden Hyacinth](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/garden-hyacinth).
- **Identity** — Garden Hyacinth traces to the same species.
- **Evidence** — The suggested alkaloids are uncertain. Preserve uncertainty. [Poison Helpline](https://www.petpoisonhelpline.com/poison/tulip/) distinguishes bulbs from smaller leaf exposures. No cat-specific tier.

### 43. [Daffodil](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/daffodil) · `daffodil`

- *Narcissus spp* · `highly_toxic` → **Retain Highly Toxic** · URL repair
- **Stored names** — Narcissus, Paper White.
- **Identity** — Both group names are supported. Paper White is an example within Narcissus.
- **Evidence** — Alkaloids are agents. Bulbs are implicated but not the only relevant part. [A published feline case](https://pubmed.ncbi.nlm.nih.gov/15072199/) documents severe systemic effects after stem ingestion. [UC Davis][uc] supports the high hazard. Do not reproduce the source typo in the signs list.

### 45. [Cast Iron Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/cast-iron-plant) · `cast-iron-plant`

- *Aspidistra elatior* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Bar Room Plant, Aspidistra.
- **Identity** — Bar Room Plant is supported. [Aspidistra](https://plants.ces.ncsu.edu/plants/aspidistra-elatior/) is also a genus name. Do not imply an exact species match.
- **Evidence** — No clinical fields or anatomical claim.

### 46. [Aluminum Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/aluminum-plant) · `aluminum-plant`

- *Pilea cadieri* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — [Watermelon Pilea](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/watermelon-pilea).
- **Identity** — Watermelon Pilea has a matching species entry. Avoid dropping Pilea from the alias.
- **Evidence** — No signs or substance identified.

### 47. [Friendship Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/friendship-plant) · `friendship-plant`

- *Pilea involucrata* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — [Panamiga](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/panamiga).
- **Identity** — Panamiga resolves to the same species. Keep the botanical name visible.
- **Evidence** — No clinical fields.

### 48. [Polka Dot Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/polka-dot-plant) · `polka-dot-plant`

- *Hypoestes phyllostachya* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Baby’s Tears, Freckle Face, [Pink Splash](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/pink-splash).
- **Identity** — All three aliases have support. Baby’s Tears should be a comparison term rather than unique identification.
- **Evidence** — ASPCA lists possible digestive signs alongside non-toxicity. No confirmed agent. Avoid a guarantee of symptom-free ingestion.

### 49. [Nerve Plant](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/nerve-plant) · `nerve-plant`

- *Fittonia verschaffeltii* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Fittonia, Mosaic Plant.
- **Identity** — Mosaic Plant matches. Fittonia is broad. [NC State](https://plants.ces.ncsu.edu/plants/fittonia-albivenis/) lists the older name under F. albivenis.
- **Evidence** — No signs reported. Non-toxic is not a chemical.

### 50. [Asparagus Fern](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/asparagus-fern) · `asparagus-fern`

- *Asparagus densiflorus cv sprengeri* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed**
- **Stored names** — Lace Fern, Plumosa Fern, Racemose asparagus, Shatavari, Sprengeri Fern.
- **Identity** — Sprengeri is the relevant identifier. [NC State](https://plants.ces.ncsu.edu/plants/asparagus-setaceus/) also uses Lace Fern and Plumosa Fern for another species. Hold those and the broader Racemose asparagus and Shatavari terms for disambiguation.
- **Evidence** — Distinguish contact effects from digestive effects after berry exposure. No agent recorded. [UC Davis][uc] describes signs without a feline grade.

### 51. [Rose](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/rose) · `rose`

- *Rosa Species* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Garden Rose, Florist Rose.
- **Identity** — Garden Rose and Florist Rose are descriptive searches only. Require Rosa identity rather than matching any name containing rose.
- **Evidence** — No clinical signs. Do not present a classification as a substance.

### 52. [Carnation](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/carnation) · `carnation`

- *Dianthus caryophyllus* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Pinks, Wild Carnation, Sweet William.
- **Identity** — Pinks and Wild Carnation are listed. [Sweet William](https://plants.ces.ncsu.edu/plants/dianthus-barbatus/) also identifies D. barbatus. Do not automatically resolve to D. caryophyllus.
- **Evidence** — Shared signs are described as mild, not an independent feline grade. The irritant is unspecified. Review before assigning severity.

### 53. [Peruvian Lily](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/peruvian-lily) · `peruvian-lily`

- *Alstroemeria* · `non_toxic` → **Unknown · Evidence incomplete pending conflict review**
- **Stored names** — Lily of the Incas, Princess Lily, Alstromeria.
- **Identity** — Lily of the Incas and Princess Lily match. Treat Alstromeria as a spelling aid for Alstroemeria. Keep separate from Lilium.
- **Evidence** — ASPCA says non-toxic. [FDA][fda] explicitly describes a toxin and effects in cats after large exposures. [Pet Poison Helpline](https://www.petpoisonhelpline.com/poison/peruvian-lily/) describes irritant glycosides. Hold out of safe suggestions while reconciling definitions. Do not infer the true-lily hazard.

### 54. [Sunflower](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/sunflower) · `sunflower`

- *Helianthus angustifolius* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Swamp Sunflower.
- **Identity** — Use [Swamp Sunflower](https://plants.ces.ncsu.edu/plants/helianthus-angustifolius/) for this record. [Common sunflower](https://plants.ces.ncsu.edu/plants/helianthus-annuus/) is a different species. Do not infer coverage of a bouquet from this record.
- **Evidence** — No clinical fields. The non-toxic decision is restricted to H. angustifolius.

### 55. [Hydrangea](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/hydrangea) · `hydrangea`

- *Hydrangea arborescens* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Hortensia, Hills of Snow, Seven Bark.
- **Identity** — All three names are listed. Keep H. arborescens visible because Hortensia is not a unique identifier.
- **Evidence** — Cyanogenic glycoside describes an agent. The listing emphasizes digestive signs. Do not treat a rare complication as typical or infer a mild tier.

### 56. [Common Snapdragon](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/common-snapdragon) · `common-snapdragon`

- *Antirrhinum majus* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Garden Snapdragon.
- **Identity** — Garden Snapdragon matches the named species.
- **Evidence** — No signs or agent reported.

### 57. [Peony](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/peony) · `peony`

- *Paeonis officinalis* · `mildly_toxic` → **Toxic to cats · Severity unconfirmed** · URL repair
- **Stored names** — Garden Peony, Common Garden Peony.
- **Identity** — Check the source spelling Paeonis against [Kew’s Paeonia officinalis](https://powo.science.kew.org/taxon/711836-1). Both garden names are broad. Reconcile before making species-specific claims.
- **Evidence** — [Poison Helpline](https://www.petpoisonhelpline.com/poison/peony/) corroborates a hazard at genus level. Recheck agent spelling. Digestive signs do not establish a grade.

### 58. [Baby's Breath](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/babys-breath) · `babys-breath`

- *Gypsophila elegans* · `non_toxic` → **Retain non-toxic for this identity**
- **Stored names** — Maidens Breath.
- **Identity** — Maidens Breath matches. Keep G. elegans visible. Do not extend to all florist Gypsophila.
- **Evidence** — ASPCA explicitly lists this species as non-toxic with possible digestive upset. [Pet Poison Helpline](https://www.petpoisonhelpline.com/poison/babys-breath/) discusses irritation at genus level. Retain the narrower decision with caution. Do not publish a substance claim from a genus inference.
