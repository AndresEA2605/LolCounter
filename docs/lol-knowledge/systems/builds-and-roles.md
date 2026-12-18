# Builds, roles, and recommendation confidence

**Reviewed:** 2026-12-18 · **App data:** Data Dragon 16.24.1

## Rules learned from app reviews

- A build is keyed by **champion + position + game context**, not champion alone. Jungle must start with a jungle companion; support must start with a support quest item. A champion class such as enchanter must not override the selected position (Ivern jungle was a concrete failure mode).
- When opening a build from a recommended matchup, transfer the counter's recommended position. For Poppy vs Kayn jungle, the build should open as Poppy jungle rather than Poppy support.
- Champion archetypes are not enough for item choices. Hybrid champions need curated or sourced champion-role pools (Kayn form, Gwen, Ivern are known cases); generic Mage/Fighter/Support tags can create plausible-looking but wrong builds.
- Kayn's Red and Blue forms need distinct paths. Since a generic OP.GG build sample does not identify the eventual form, do not silently merge it with a form-specific recommendation.
- Local item heuristics must be labeled as suggestions. Only claim OP.GG/statistical provenance when a usable sample matches champion, role, and selected build style.
- Role-specific and situational alternatives should remain separate: recommended, defensive, damage, utility. They should explain the trigger, not just list different items.
- Every hardcoded champion or item ID needs validation against the selected patch's Data Dragon data. The existing `npm run audit:data` covers data integrity, but it does not validate current meta correctness.

## Known limits / work to do

- Current item-style scoring is a heuristic based on item stats/tags. It does not simulate champion ability scaling, lane income, damage breakpoints, or inventory opportunity cost.
- The local source data still needs champion-by-champion checks for role viability and hybrid item cores. Passing the ID audit does not prove an item is optimal or even commonly built.
- Add current-patch statistical provenance to each item recommendation: patch, role, mode, region, rank, sample size, and date.
- Ensure a support quest item cannot re-enter a jungle route through OP.GG replacement or fallback paths, and vice versa.
- Explain situational item conditions in novice-friendly terms (e.g. heavy healing, repeated physical damage, shields) and show when to purchase the item.
