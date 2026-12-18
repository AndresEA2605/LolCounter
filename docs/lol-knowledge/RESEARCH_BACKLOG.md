# LoL knowledge backlog

Prioritized by risk of giving a novice confidently wrong advice.

## P0 — Make matchup guidance safe and useful

- [x] Replace broad `EARLY_FIGHTERS` vs `FARMING_JUNGLERS` duel verdicts with a reviewed pair rule or “no reliable duel evidence.” The UI now keeps non-reviewed pairs uncertain; archetypes no longer imply a measured result.
- Build a source-backed jungle-path data set for common junglers, including patch, region, rank, queue, sample size, first-camp distribution, and route sequences. A small Graves/Kindred/Poppy snapshot is documented in [the research expansion](patches/16.24-research-expansion.md), but the path pages are cross-patch monthly aggregates or too thin; this task remains open until patch-scoped data is available.
- [x] Visually cross-check the camp identity of all 12 map anchors against a labeled Summoner's Rift camp map; no obvious camp mismatch was found. See the research snapshot.
- Precisely verify all 12 pixel centers against a matching in-game terrain image and a known map-to-image transform; existing points remain approximate user-map coordinates.
- Make the plan respond to player-selected first camp/side, intended end lane, and enemy start observed through an optional manual input. Without live data, label predictions as priors.
- Review the Poppy vs Kayn advice: the W/Q interaction is sourced, but there is no public isolated level-3 duel result. Keep the conditional wording and capture the retreat conditions.

## P1 — Improve broader matchup and build knowledge

- Cover jungle pairings using current-patch samples; distinguish full-game win rates from early duels and invade outcomes.
- Validate champion-role-specific build cores and starter items across all five roles, including flex picks and champions with several viable playstyles. A small patch-16.24 jungle build snapshot for Graves, Kindred, Poppy, and Kayn is in [the research expansion](patches/16.24-research-expansion.md); it is not role-wide coverage or a situational-item model.
- Capture support-economy and jungle-economy constraints, completed-item order, boots, first recall, and when a situational purchase is actually worth delaying core.
- Record anti-heal, penetration, and defense decisions against current champion kits and item systems by patch.
- Add route and build behavior for alternative champion forms/modes (Kayn form, jungle pets, and champions with distinct role builds).

## P2 — Turn knowledge into maintainable app data

- Store source metadata beside each curated recommendation rather than keeping provenance only in prose or UI labels.
- Add an audit that checks every recommendation's patch IDs, role, source, and confidence label; separately review whether the advice is good.
- Define an expiry policy for fast-changing stats (recheck on patch change; mark old samples stale).
- Add a review queue for unsupported claims and thin samples; block “verified” labels when metadata is missing.
- Use match-state inputs only when available: enemy location, health, levels, nearby lane priority, camp availability, and objectives. Never infer these as observed facts from champion select.

## Current UI-specific questions

- The labeled-map comparison found no obvious camp-identity mismatch. Are the dots pixel-centered? Still open: verify against a matching current in-game terrain image and known image transform.
- Which route source will be used for Poppy in patch 16.24, given OP.GG's insufficient sample? Until resolved, the current route must remain labeled a template.
- Can path pages expose consistent sample metadata through a stable API rather than scraping HTML or manually copying values?
- How should novice-facing advice explain “lane priority,” “leash,” “quadrant,” “counter-gank,” and “trade camps” in one short sentence each?
