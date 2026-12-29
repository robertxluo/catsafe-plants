# Phase 2C · Four candidate reviews

Reviewed 2026-12-28 against d4d72d2. Research only. These are editorial recommendations under the [Phase 2B rules](phase-2b-remaining-55.md#method-and-limits). No veterinarian has signed off on these decisions. The [Common Sunflower pilot](phase-2c-local.md) is separate.

## Scope and decision

Prepare Daylily, Lily of the Valley and Calla Lily alongside Common Sunflower. Hold Rubber Tree. This would bring the existing 58 records to 62 if all four pass integration checks. No new toxic or disputed record qualifies as a safe alternative. Keep the separate Swamp Sunflower gallery correction in scope.

Compared the 58 local records, aliases and search terms. A filtered read of Supabase plants returned only Baby Rubber Plant, Peace Lily, Lily and Peruvian Lily. The four existing citation rows matched their expected URL slugs. No proposed ID or matching new scientific identity was found. Recheck before insert. The veterinary links used for the decisions below resolved successfully. HTTP status alone does not establish the claims.

### Daylily · daylily

- **Scope.** [NC State](https://plants.ces.ncsu.edu/plants/hemerocallis/) recognizes Daylily and Day Lily for Hemerocallis. Review at genus level, Hemerocallis spp. Use Day Lily as an alias. Keep Lilium separate. Do not add Tiger Lily as a daylily shortcut.
- **Highly Toxic.** [ASPCA](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/day-lilies-many-varieties) specifically identifies cat toxicity and potentially fatal kidney failure. The [FDA][fda] confirms the genus and severe outcome. Do not infer a toxin name.
- **Photo shortlist.** NC State’s orange flower by Randy Harter (CC BY 4.0), potted plant by Fuguz (CC BY 2.0) and yellow flower with leaves by Cathy Dewitt (CC BY 4.0). Label as examples of the genus.

### Lily of the Valley · lily-of-the-valley

- **Scope.** [NC State](https://plants.ces.ncsu.edu/plants/convallaria-majalis/) identifies Convallaria majalis. Existing normalization handles Lily-of-the-valley. Do not alias to Lily, Lilium or all Convallaria.
- **Highly Toxic.** [ASPCA](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/lily-valley) confirms the species and cat toxicity. [FDA][fda] describes potentially life-threatening abnormal heart rhythms. [ASPCA guidance](https://www.aspca.org/news/which-lilies-are-toxic-pets) corroborates serious poisoning. Do not reuse the kidney warning for true lilies.
- **Photo shortlist.** NC State’s white bells by H Zell (CC BY-SA 3.0), spring leaves and blooms by Susan Strine (CC BY 2.0), red fruits by H Zell (CC BY-SA 3.0).

### Calla Lily · calla-lily

- **Scope.** Limit to [Zantedeschia aethiopica](https://plants.ces.ncsu.edu/plants/zantedeschia-aethiopica/). Use White Arum and Florist’s Calla for this species. Require a selection for Calla Lily and Arum Lily. Avoid broad Trumpet Lily or African Lily shortcuts. Do not generalize to every florist hybrid.
- **Toxic to cats · Severity unconfirmed.** [ASPCA](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/calla-lily) confirms this identity and cat toxicity. [FDA][fda] describes irritation and distinguishes the mechanism from true lilies. A [feline overview](https://www.petpoisonhelpline.com/uncategorized/are-lilies-poisonous-to-cats/) describes possible mild poisoning across a mixed group that includes Peruvian Lily. The [dedicated entry](https://www.petpoisonhelpline.com/poison/calla-lily/) notes rare airway swelling in pets. Treat the group wording as qualified, without a firm grade for this species. No high rating inferred from the rare complication.
- **Storage issue.** The existing database tiers lack a generic toxic value. Evaluate storing unknown with an explicit reviewed toxic display decision bound to this exact citation, identity and stored state. Do not enable it without verifying the behavior of every consumer, including stale caches. Never store a guessed mild grade. Defer insertion if this cannot be represented safely.
- **Photo shortlist.** NC State’s open white bloom by Tracie Hall (CC BY-SA 2.0), May 19 flowering group by Cathy DeWitt (CC BY 4.0) and wavy leaf edge by Kathleen Moore (CC BY 4.0).

### Rubber Tree · rubber-tree · defer

- **Scope.** [Ficus elastica](https://plants.ces.ncsu.edu/plants/ficus-elastica/). Potential names include Rubber Fig and Indian Rubber Tree. Treat Rubber Plant as shared with Baby Rubber Plant. Avoid Indian Rubber Plant as an exact shortcut because the [ASPCA record](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/indian-rubber-plant) covers Ficus benjamina. Keep Peperomia obtusifolia independent.
- **Unresolved classification.** [Pet Poison Helpline](https://www.petpoisonhelpline.com/poison/rubber-tree-plant/) describes irritation from F. elastica and [Dr. Candy Akers](https://www.journeysmobilevet.com/is-rubber-plant-toxic-to-cats/) identifies toxicity to cats. [VPIS](https://www.vpisglobal.com/wp-content/uploads/2024/07/Pet-safe-plants-version-1.pdf#page=4) lists the same species as suitable for pet households. [Cats Protection](https://www.cats.org.uk/media/9597/cats-and-indoor-plants.pdf#page=1) recommends caution. The different standards for household suitability and irritant toxicity remain unresolved. Seek a species-specific veterinary toxicology clarification for cats before deciding. No severity, public placeholder or alternative eligibility.
- **Photo leads only.** NC State’s houseplant by Margaret Shear (CC BY-SA 4.0), variegated leaf by Kathleen Moore (CC BY 2.0) and young plant by Hope Duckworth (CC BY 4.0).

## Verification and follow-up

- Inspected 16 NC State previews. The 12 shortlisted views are linked through the respective species galleries above. Verify original files, attribution, reuse terms, identity, crops and credit notices before import. Preserve the original Swamp Sunflower assets and URL when correcting its displayed gallery.
- Ran existing search in memory with three proposed lily records. “Lily” returned six distinct choices without an exact shortcut. “Lilies”, “day lilies” and “daylilies” suggested search terms. “Rubber plant” currently finds Baby Rubber Plant only as a partial match. Keep this ambiguity visible without implying Ficus is covered.
- Match exact source names and URLs per record. Two ASPCA slugs differ from the proposed IDs. Do not silently rewrite their URLs. Keep old review dates. No application, asset or database changes were tested or made.

[fda]: https://www.fda.gov/animal-veterinary/animal-health-literacy/lovely-lilies-and-curious-cats-dangerous-combination
