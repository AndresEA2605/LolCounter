# Knowledge status

**Updated:** 2026-12-18

## What this folder does

It is LoL Counter's persistent research memory: it keeps patch-scoped facts, source links, confidence, app rules learned from reviews, and unresolved questions together. It is documentation, not live game data or a replacement for the app's audited champion/item data.

## Latest knowledge added

- Kayn's patch 16.24 path choices and common clears are now recorded with their source and sample context.
- Poppy W vs Kayn Q is recorded as a useful skill interaction; it is not evidence of a guaranteed 1v1 win.
- OP.GG has insufficient patch 16.24 Poppy path sample, so the app must call its Poppy clear a template.
- A camp steal and the player's own clear are separate decisions. Advice must say **yes/no/conditional**, then list the checks for a safe attempt.
- The app should show the opponent's likely route and make the game plan depend on both junglers; unknown routes must stay unknown.
- Generic archetype-based duel labels are removed: unreviewed jungle pairings now stay explicitly uncertain.
- Kayn's patch 16.24 route is hidden outside its matching Data Dragon patch family; stale route priors are not silently reused.
- AD/AP composition is labeled as a heuristic index, not a measured share of team damage.
- The pathing map asset is the user-supplied 1280 × 1103 image, with explicit per-camp, per-side anchors taken from the user's approximate coordinates.

## What is still missing

- Reliable early-duel evidence for each common jungle matchup; public whole-game win rates cannot answer isolated 1v1 odds.
- Patch-scoped path distributions for Poppy and most other jungle champions, plus stable sample metadata.
- Authoritative verification of the new map's camp-center coordinates for both sides; current anchors are user-supplied approximations.
- Broad matchup-specific plans and champion-role-build evidence, especially for hybrid/flex picks.
- Game-state facts (enemy location/health, lane priority, camp availability). The current plan is pre-game guidance and cannot observe these.

## Best next improvements

1. Source path samples for the most played junglers and expose patch, region, rank, mode, and sample size in the UI.
2. Validate the overlay against actual camp centers and add a way to choose/confirm start camp and intended end lane.
3. Use available player inputs to recalculate the plan, while clearly separating observed state from prediction.
4. Expand the same evidence standard to champion-role build pools and situational item triggers.

See the [research backlog](RESEARCH_BACKLOG.md) for prioritized tasks and the [learning log](LEARNING_LOG.md) for prompt-by-prompt changes.
