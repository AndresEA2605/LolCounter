# LoL Counter knowledge base

This folder is the project's persistent, source-tracked LoL knowledge: a working memory for game facts, matchup interactions, builds, routes, source quality, and unanswered questions. It is documentation for future research and implementation; it is not automatically shipped as game data.

## How to use it

- Before researching or changing champion advice, check the relevant page in this folder.
- When a prompt reveals a reusable game fact, correction, source, or product rule, update the relevant topic page and append one dated entry to [LEARNING_LOG.md](LEARNING_LOG.md).
- Keep patch-specific facts separate from stable mechanics and heuristics.
- For every changing claim, record the patch, queue/mode, region, rank filter, sample size when available, source URL, and date checked.
- Mark conclusions as **Verified**, **Observed**, **Heuristic**, or **Unknown**. Do not present a sample win rate as a 1v1 result or a popular route as a prediction of a specific live game.
- If a source has no data, preserve that as a finding. Do not fill the gap with invented precision.
- When a knowledge change affects the app, update the knowledge page and application data/code together where appropriate; describe any remaining gap in the backlog.

## Current contents

- [Index](INDEX.md): topics and confidence labels.
- [Status summary](STATUS.md): what this folder does, latest additions, and the main knowledge gaps.
- [Jungle matchups and pathing](systems/jungle-matchups.md): Kayn/Poppy evidence, invade conditions, path predictions, and current limits.
- [Build and role rules](systems/builds-and-roles.md): role-aware item recommendations and failure modes found in the app.
- [Patch snapshot 16.24.1](patches/16.24.1.md): scope and patch-specific observations.
- [Research backlog](RESEARCH_BACKLOG.md): highest-value knowledge gaps to close.
- [Learning log](LEARNING_LOG.md): append-only summary of useful findings by date/prompt.

## Knowledge labels

| Label | Meaning |
| --- | --- |
| Verified | Directly supported by an official source or current-patch data with relevant filters. |
| Observed | Reported by a stats site or guide; include its sample/filter and do not imply causation. |
| Heuristic | Tactical inference from champion kits, common clear archetypes, or game state. Useful, but not a measured outcome. |
| Unknown | Reliable evidence was not found or the sample is too small. Keep the UI explicit about this. |

**Last reviewed:** 2026-12-18. **App snapshot:** Data Dragon 16.24.1; third-party pages label the game patch 16.24. Check patch and filters again before reusing time-sensitive stats.
