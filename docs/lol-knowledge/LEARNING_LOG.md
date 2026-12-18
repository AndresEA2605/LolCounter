# Learning log

Append a short entry here whenever a user prompt produces reusable LoL knowledge, a correction, a source, or a product rule. Keep topic pages current too.

## 2026-12-18 — Jungle matchup and route guidance

- **Prompt / correction:** The jungle guide must state plainly whether an early duel is favorable and whether camps are stealable; stealing is a separate decision from changing the clear route. It must show the opponent's likely route and adapt the game plan to both junglers.
- **Research:** On the patch 16.24 Kayn path page, first-camp shares are Blue 44.3%, Raptors 41.3%, Red 10.8%, Wolves 3.6%; the most common listed full clear is Blue → Gromp → Wolves → Raptors → Red → Krugs → Scuttle (14.5%, 50.5% game win rate). These are population choices/outcomes, not a live prediction or duel probability.
- **Matchup mechanic:** OP.GG says Poppy W can interrupt Kayn Q. This gives Poppy a conditional tactical tool, but does not prove a guaranteed level-3 1v1 win. No public isolated duel rate was found.
- **Data gap:** OP.GG's selected patch 16.24 Poppy jungle-path query says the sample is insufficient. A Poppy clear in the app must be labeled a general template, not observed patch meta.
- **Product rule:** Show duel verdict and steal verdict separately; make enemy path selectable alongside the user's path; keep the game plan pair-specific; expose “unknown/insufficient sample” rather than inventing route data.
- **Files / app implication:** Findings stored in `systems/jungle-matchups.md`, `patches/16.24.1.md`, and `RESEARCH_BACKLOG.md`; current app logic still needs broadening and its archetype duel heuristic needs tightening.

## 2026-12-18 — Correct camp marker coordinates

- **Prompt / correction:** The fifth marker labeled Blue was still plotted in the river; it must sit on the Blue Sentinel camp, not simply somewhere along the jungle route.
- **Change:** Repositioned the Blue camp anchor and adjusted the six-camp anchors against the supplied map artwork. The route now stays within the jungle clearings instead of crossing the river for Blue.
- **Remaining validation:** Check every numbered camp against an authoritative current map for both side orientations; only Blue was explicitly identified by the user, so the other anchors still need independent confirmation.
- **Rule:** Validate each waypoint by its camp identity, not by whether the polyline looks plausible or remains inside a broad jungle area.

## 2026-12-18 — Correct Raptors marker

- **Prompt / correction:** The third marker (Raptors/Picuchillos) was also in the wrong place.
- **Change:** Moved the Raptors anchor onto the visible circular raptor camp. While checking the terrain crop, repositioned Red and Krugs onto their visible camp clearings as well.
- **Remaining validation:** These anchors now match the supplied artwork visually; all six still need cross-checking against a current authoritative map and the red-side mirrored view.

## 2026-12-18 — Lock jungle camp markers to camp anchors

- **Prompt / correction:** Kayn's enemy-side route still placed markers in the wrong areas. The user asked for each point to represent only its named camp and never drift when route/side controls change.
- **Regression / correction:** A later coordinate rewrite moved every camp and made both route views wrong. It was reverted to the previously corrected anchors: Blue [500,600], Gromp [460,500], Wolves [620,680], Raptors [875,715], Red [945,840], Krugs [735,805].
- **Validation needed:** Keep these known corrections and verify them against the supplied art before changing more points. The positions are fixed artwork coordinates, not live camp detection.
- **Rule:** Store map positions per camp, never per step number. A path changes ordering and connecting lines only; it must not redefine where a camp is.

## 2026-12-18 — Make matchup advice usable after champion select

- **Prompt / correction:** The player may already have locked in a champion, so a counter recommendation alone is not enough; they still need the build for their actual pick. The jungle guide also became harder to scan after compressing it into narrow columns.
- **Change:** Added a searchable any-champion build entry point beside counter results and reshaped jungle advice into three readable, matchup-specific action rows.
- **Rule:** Recommendations should remain optional guidance. Always make it easy to get role-appropriate item advice for the champion the player actually chose.
- **Remaining improvement:** Let the player explicitly select their role in this quick build entry when the counter lane is set to “All,” instead of relying on the champion's inferred primary lane.

## 2026-12-18 — Replace the pathing map and re-anchor all six camps

- **Prompt / correction:** The user supplied an updated 1280 × 1103 pathing image and asked to swap the existing map and place every camp coordinate correctly.
- **Change:** Replaced `public/summoners-rift-pathing.webp` with the supplied image. `JunglePathingGuide` now stores a distinct anchor for each camp **and side** instead of mirroring one blue-side set; route controls still change only the line order and marker numbers. Map size, `viewBox`, `aspectRatio`, and marker scale now follow the new image.
- **Coordinates supplied by the user (approximate pixels on 1280 × 1103):** Blue side — Blue (450,450), Gromp (585,300), Wolves (550,500), Raptors (650,640), Red (520,750), Krugs (410,570). Red side — Blue (850,520), Gromp (1025,450), Wolves (900,400), Raptors (760,320), Red (950,600), Krugs (1010,700).
- **Confidence:** User-supplied estimate, not an official game map coordinate. The assistant could not visually inspect the image in this model, so the values were taken directly from the user rather than inferred.
- **Rule:** Keep positions per camp and per side, never per route step. Do not replace explicit per-side anchors with diagonal reflection unless the map is proven symmetric.


## 2026-12-18 — Consolidate product presentation and evidence labels

- **Prompt / correction:** Improve the application as a complete product, not only as a color refresh; make matchup advice, source freshness, and UI state clearer.
- **Product rule:** A broad champion archetype is not evidence of an isolated jungle duel result. Keep unreviewed pairings uncertain, reserve conditional claims for sourced interactions, and scope static route samples to their documented patch.
- **Change:** The jungle route sample is gated to Data Dragon 16.24.x; non-reviewed duel verdicts no longer infer an edge from archetype. AD/AP percentages are labeled as a heuristic index rather than measured team damage.
- **Documentation correction:** Removed the obsolete README claim that the app detects the live League client; this build has no Live Client Data API integration.
- **UI system:** Consolidated the visual tokens into a restrained deep-teal / warm-gold palette, reduced animated backdrop effects, established a consistent card and control system, and added a source/limitations footer.
- **Files / tests:** Added regression tests for evidence boundaries and patch gating; corrected a build test that incorrectly required five items from a sparse synthetic fixture.

## 2026-12-18 — Expand sourced jungle and build snapshots

- **Research snapshot:** Added a cited OP.GG/Data Dragon patch-16.24 note for Graves, Kindred, Poppy, and Kayn, with Global/Ranked Solo-Duo/Emerald+ filters and sample sizes. OP.GG path data for Graves/Kindred is pooled across the recent month and multiple patches; Poppy remains insufficient for a reliable path recommendation.
- **Matchup boundary:** Captured a Graves-vs-Kindred full-game matchup row (1,230 games) while keeping it separate from early-duel evidence. No isolated 1v1 conclusion was added.
- **Build boundary:** Recorded the most common displayed item trios as popularity snapshots, not causal or situational purchase rules. Kayn's extracted row does not distinguish forms.
- **Map review:** Cross-checked all 12 current camp markers against a labeled map. No clear camp-identity mismatch appeared, but exact pixel centering remains open because the reference art is not pixel-aligned to the app image.
- **Files:** `patches/16.24-research-expansion.md`, `systems/jungle-matchups.md`, `STATUS.md`, and `RESEARCH_BACKLOG.md`. The research note contains the source list and remaining caveats.
