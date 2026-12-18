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
