# Learning log

Append a short entry here whenever a user prompt produces reusable LoL knowledge, a correction, a source, or a product rule. Keep topic pages current too.

## 2026-12-18 — Jungle matchup and route guidance

- **Prompt / correction:** The jungle guide must state plainly whether an early duel is favorable and whether camps are stealable; stealing is a separate decision from changing the clear route. It must show the opponent's likely route and adapt the game plan to both junglers.
- **Research:** On the patch 16.24 Kayn path page, first-camp shares are Blue 44.3%, Raptors 41.3%, Red 10.8%, Wolves 3.6%; the most common listed full clear is Blue → Gromp → Wolves → Raptors → Red → Krugs → Scuttle (14.5%, 50.5% game win rate). These are population choices/outcomes, not a live prediction or duel probability.
- **Matchup mechanic:** OP.GG says Poppy W can interrupt Kayn Q. This gives Poppy a conditional tactical tool, but does not prove a guaranteed level-3 1v1 win. No public isolated duel rate was found.
- **Data gap:** OP.GG's selected patch 16.24 Poppy jungle-path query says the sample is insufficient. A Poppy clear in the app must be labeled a general template, not observed patch meta.
- **Product rule:** Show duel verdict and steal verdict separately; make enemy path selectable alongside the user's path; keep the game plan pair-specific; expose “unknown/insufficient sample” rather than inventing route data.
- **Files / app implication:** Findings stored in `systems/jungle-matchups.md`, `patches/16.24.1.md`, and `RESEARCH_BACKLOG.md`; current app logic still needs broadening and its archetype duel heuristic needs tightening.
