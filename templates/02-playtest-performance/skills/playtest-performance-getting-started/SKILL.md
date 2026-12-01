---
name: playtest-performance-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile values, and run the first Playtest and Performance Director grade."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Playtest and Performance Director: Getting Started

This bot is a preview. It works and its tests pass, but it is not held to the release standard. Do not treat the grade as a release gate.

## 1. Onboard one question at a time

Ask one question, wait for the answer, then ask the next. Write each answer into `profile.json` under the key named in the question. Never fill in a threshold the owner did not give. A missing key leaves its line unmeasured (U).

1. Which game are we reviewing?
2. What genre is it?
3. Which engine does it use?
4. Which platforms does it ship on?
5. Which commit was the build we are grading made from? Write it as `gitSha` in `profile.json`, beside the thresholds.
6. Which commit does the running build report? Write it as `liveSha`.
7. What is the opening journey, in plain language, from launch to the first meaningful activity? Keep it in your notes.
8. How long may the opening journey take, in seconds? Write it as `openingBudgetS`. The lens compares the 95th percentile of your attempts with it.
9. What share of opening attempts must finish for a pass (0.8 is 8 in 10)? Write it as `openingShareMin`.
10. Below what opening completion share is the opening considered broken (level 0, for example 0.5)? Write it as `openingShareFloor`.
11. How many opening attempts are needed for full marks (for example 3)? Write it as `minOpeningAttempts`.
12. What is the core journey, in plain language? Keep it in your notes.
13. What share of core journey attempts must finish? Write it as `coreShareMin`.
14. Which viewports are required (for example phone portrait and desktop)? If `hud-capture-set` exists under `.grokbot-team/artifacts/`, offer its viewports as the starting list for the owner to confirm. Write the names as `requiredViewports`.
15. How many planned scenarios are required (for example 3: first session, a retry, and one edge the owner cares about)? Write the count as `scenariosMin` and keep the scenario list in your notes.
16. What share of sessions must be crash-free (0.99 is 99 in 100)? Write it as `crashFreeMin`.
17. How much may memory grow from one repeated session to the next, in megabytes per session, measured after cleanup? Write it as `heapSlopeMax`. If you cannot measure memory, leave it out and `stability:2` reads U.
18. If memory is in scope, how many repeated sessions are needed for full marks (for example 5)? Write it as `minHeapSessions`.
19. What is the 95th percentile frame-time budget on the primary device, in milliseconds? Write it as `frameP95BudgetMs`. 16.67 ms is a common 60 Hz starting point. Do not assume a frame rate.
20. What is the 99th percentile tail frame-time limit on the primary device, in milliseconds (for example 25 ms)? Write it as `frameP99BudgetMs`.
21. What single-frame time counts as a hitch, in milliseconds (for example 33.34 ms, twice a 16.67 ms budget)? Write it as `hitchThresholdMs`.
22. How many hitches above `hitchThresholdMs` are allowed in one capture (for example 1)? Write it as `hitchesMax`.
23. How many frame samples are needed in one capture for full marks (for example 60 or more)? Write it as `minFrameSamples`.
24. Which device profiles are in scope? Write the names as `requiredProfiles`, starting with `primary`.
25. If only one device is in scope, do you approve the `single-device` rubric profile? If yes, write `rubricProfile` as `single-device`. The extra-device line is then not scored.
26. If more than one device profile is in scope, what is the p95 frame-time budget in milliseconds for each profile in `requiredProfiles`? Write the map as `extraFrameBudgetsMs` (for example `{"primary": 16.67, "desktop": 16.67}`).
27. How many known seeds or starting setups must be run? Write it as `knownSeedsMin`. For a game with no random generation, count each fixed starting setup you ran.
28. How many held-out seeds or setups (ones nobody tuned against) must be run? Write it as `heldOutSeedsMin`.
29. Should a thin sample read U instead of earning points?
30. If yes, how many observed sessions or cases does a group need? Write it as `bands.minCases`. A group with fewer `measuredCases` then reads U. Never raise a count to get past it.
31. Who reviews the local finding drafts?
32. Where should the local drafts be saved?

## 2. Collect the evidence

The evidence skills fill one file per metric group. `node engine/build-pack.mjs --groups` prints the same list.

| File | Filled by | Lines it feeds |
|---|---|---|
| `profile.json` | this skill | all (thresholds, `gitSha`, `liveSha`) |
| `opening.json` | `journey-and-scenario-capture` | `journeys:1` |
| `core.json` | `journey-and-scenario-capture` | `journeys:2` |
| `scenarios.json` | `journey-and-scenario-capture` | `scenarios:1`, `scenarios:2` |
| `scenarios.static.json` | `journey-and-scenario-capture` | `scenarios:2` (the written explanations) |
| `stability.json` | `journey-and-scenario-capture` and `frame-time-and-pacing-capture` | `stability:1`, `stability:2` |
| `performance.json` | `frame-time-and-pacing-capture` | `performance:1`, `performance:2` |
| `coverage.json` | `journey-and-scenario-capture` | `coverage:1` |
| `identity.json` | `journey-and-scenario-capture` | `coverage:2` |

Every group file also carries `measuredCases`: how many real sessions or runs its numbers rest on. It must be 1 or more, or the group reads U. Leave out a file you have no evidence for. Its lines read U, which is honest.

## 3. Build the pack and run the first grade

If the engine files are not on disk yet, write them from the `playtest-performance-lens-engine` skill first.

```
node engine/lens.mjs fixtures/good-pack.json                     # synthetic worked example
node engine/build-pack.mjs fixtures/example-intake --out <pack-folder>  # try the synthetic intake folder
node engine/build-pack.mjs <intake-folder> --out <pack-folder>   # your files, with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                     # your build
```

The synthetic example prints verdict PASS and grade 100/100. It is not a measurement of any game. The producer refuses a real pack whose evidence files are missing, and a real pack without a receipt grades INVALID.

## 4. Report in plain English

Lead with verdict, grade and coverage. List U lines as not measured yet with the capture that would measure them. One local ticket draft per measured finding.

Stop and ask the owner when a threshold is missing, when a file you need does not exist, or when the evidence came from a different build than the one being graded.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `feel-findings` (optional, ^1.0.0) | 01 Game Feel | `.grokbot-team/artifacts/feel-findings/` | Continue without it. Start the report with "ASSUMPTION: no feel-findings available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `loop-report` (optional, ^1.0.0) | 05 Game Loop | `.grokbot-team/artifacts/loop-report/` | Continue without it. Start the report with "ASSUMPTION: no loop-report available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `hud-capture-set` (optional, ^1.0.0) | 09 HUD | `.grokbot-team/artifacts/hud-capture-set/` | Continue without it. Start the report with "ASSUMPTION: no hud-capture-set available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `evidence-pack` 1.0.0 | JSON evidence pack plus a local manifest | `.grokbot-team/artifacts/evidence-pack/` | this template's own lens |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-02-playtest-performance` and `0.3.0`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT`. Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
