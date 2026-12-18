# Knowledge index

| Topic | Scope | Current confidence | Key open issue |
| --- | --- | --- | --- |
| [Jungle matchups and pathing](systems/jungle-matchups.md) | Poppy vs Kayn, early duel, camp steals, first clears, reading enemy starts, route-map anchors | Kayn route: Observed, patch 16.24. Poppy vs Kayn ability interaction: Verified by OP.GG champion tip. Isolated duel outcome: Unknown. New map anchors: user-supplied estimate, not verified. | Verify the six per-side camp anchors; build reliable per-matchup duel and path data; never turn archetype into a certain win prediction. |
| [Builds and roles](systems/builds-and-roles.md) | Position transfer, starts, champion-specific items, build variants | Role-sensitive logic is implemented; item pools still need broader champion and patch review. | Validate each champion-role-style combination against current data and samples. |
| [Patch 16.24.1](patches/16.24.1.md) | App's Data Dragon snapshot and related third-party patch data | Data Dragon integrity is audited in the repository; meta/path samples are separate. | Reconcile app patch label with third-party patch labels and refresh before each patch release. |
| [Research backlog](RESEARCH_BACKLOG.md) | Prioritized research and data quality work | Open | Address duel evidence, path coverage, map calibration, and dynamic plan generation. |

## Update protocol

For every new prompt that teaches the project something reusable:

1. Add the fact or correction to its topic page, including the source and confidence.
2. Add a short dated entry to `LEARNING_LOG.md` describing the prompt, finding, and app implication.
3. Add any newly exposed unknown to `RESEARCH_BACKLOG.md` and remove resolved questions.
4. If evidence conflicts, record both samples and their different filters instead of choosing the more convenient number.
