# Jungle matchups, early fights, and pathing

**Reviewed:** 2026-12-18 · **App data:** Data Dragon 16.24.1 · **Stats page patch:** 16.24

## Poppy vs Kayn

### Evidence

| Claim | Label | What the source supports |
| --- | --- | --- |
| Poppy's W can interrupt Kayn's Q dash. | Verified interaction (OP.GG tip) | This creates a tactical tool for Poppy; it does not prove that Poppy wins every early duel. [OP.GG Kayn vs Poppy](https://op.gg/lol/champions/kayn/counters/jungle?target_champion=poppy&type=flex) |
| Kayn's most common first camps in the patch 16.24 page are Blue 44.3%, Raptors 41.3%, Red 10.8%, Wolves 3.6%. | Observed | All regions, broad queue/rank filter on the page, 81,362 matches shown. These describe player choices, not the opponent's known start. [LeagueOfGraphs Kayn jungle paths](https://www.leagueofgraphs.com/champions/jungle-paths/kayn) |
| Kayn's most common listed full route is Blue → Gromp → Wolves → Raptors → Red → Krugs → Scuttle (14.5%, 50.5% game win rate). The next listed route is Raptors → Red → Krugs → Wolves → Blue → Gromp → Scuttle (5.6%, 50.4%). | Observed | Route popularity and whole-game win rate are not duel odds. The second route's Red-first segment can be recognized after seeing Kayn start Raptors. Same source as above. |
| Poppy can contest Kayn early if she is healthy, has W available, and can use the terrain with E. | Heuristic | Conditional on level, health, cooldowns, ally movement, and execution. Public match-up pages do not provide isolated level-3 1v1 win rates. |
| Poppy's jungle path popularity for patch 16.24. | Unknown | OP.GG reports the sample is insufficient for Poppy's jungle paths; do not label a Poppy route as patch-statistically recommended. [OP.GG Poppy jungle paths](https://op.gg/lol/champions/poppy/jungle-paths/jungle?patch=16.24&region=global&tier=emerald_plus&type=ranked). |

### Practical advice currently used in the app

- Show two separate decisions: **early 1v1** and **is the enemy jungle stealable?** A camp steal is a map-state choice; it should not replace the player's clear route.
- For Poppy vs Kayn, surface the sourced W/Q interaction as a **conditional tactical edge**, not a measured duel win. Explain the conditions: W ready, sufficient health, terrain for E, and nearby lane priority.
- For every other pair without reviewed duel evidence, show **uncertain / no 1v1 data** rather than inferring a verdict from champion archetypes.
- A steal is conditional: locate Kayn on the opposite side; check nearby lane priority, health, camp availability, and an exit. If any condition fails, farm or trade camps on the opposite side.
- Kayn route display uses the most common patch 16.24 full clear and first-camp distribution only while the current Data Dragon patch remains in the 16.24 family. State that these are population tendencies, not live tracking.
- The own route shown for Poppy is a general six-camp template, not a verified Poppy path sample for patch 16.24. The UI must keep this caveat visible.
- A leash clue helps identify an opening but is not conclusive: players can start alone or use a non-standard start. Ward/vision confirmation outranks prediction.

### Route map coordinates

| Claim | Label | What the source supports |
| --- | --- | --- |
| The app's pathing image is the user-supplied 1280 × 1103 map. | User-supplied asset | Replaced the previous 1838 × 1149 asset; overlay dimensions and marker scale follow the new image. |
| Blue side: Blue (450,450), Gromp (585,300), Wolves (550,500), Raptors (650,640), Red (520,750), Krugs (410,570). Red side: Blue (850,520), Gromp (1025,450), Wolves (900,400), Raptors (760,320), Red (950,600), Krugs (1010,700). | User estimate, visually cross-checked | Approximate pixel centers given by the user for the new image. Store them per camp and per side; route order must not move them. A visual comparison against a labeled camp reference found no obvious camp-identity mismatch, but it does not certify exact pixel centers because the artwork differs. See the [16.24 research expansion](../patches/16.24-research-expansion.md#camp-marker-review). |

Do not call these official game-world coordinates. Exact center validation still needs a matching terrain/map transform or an in-game capture with camp markers.

## General rules for jungle advice

1. Separate **route frequency**, **full-game matchup win rate**, and **isolated duel outcome**. They answer different questions.
2. Never call a camp “free” just because a champion's archetype is weak early. Verify enemy location, health, level, nearby lane priority, camp state, and escape route.
3. If there is no current-patch sample, label the route as a template or say the route is unknown. Do not invent percentages or a precise route.
4. A clear route depends on where the player wants to finish, which lane can move first, champion clear pattern, starting side, and visible enemy start. The default should be revisited after three camps.
5. The app has no live enemy tracking in its current build plan; all path predictions are pre-game priors unless live-game integration supplies observed state.

## Sources and freshness

- [LeagueOfGraphs Kayn jungle paths](https://www.leagueofgraphs.com/champions/jungle-paths/kayn) — patch 16.24 page, checked 2026-12-18. Page reports 81,362 matches from the last two days at time of review; filters are broad and not a specific rank/region slice.
- [OP.GG Kayn counters in jungle](https://op.gg/lol/champions/kayn/counters/jungle?target_champion=poppy&type=flex) — patch 16.24 champion interaction tip checked 2026-12-18. The page's overall matchup data varies by mode/filter and is not an early duel measurement.
- [OP.GG Poppy jungle paths](https://op.gg/lol/champions/poppy/jungle-paths/jungle?patch=16.24&region=global&tier=emerald_plus&type=ranked) — checked 2026-12-18; sample insufficient.
- [Jungler.GG Poppy path guide](https://jungler.gg/champions/poppy/) — checked 2026-12-18; page was on patch 26.23, so it is not evidence for the app's 16.24 patch snapshot. Use only as a general cross-check, never as a 16.24 statistic.
