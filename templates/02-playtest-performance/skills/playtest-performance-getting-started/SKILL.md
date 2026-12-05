---
name: playtest-performance-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile values, and run the first Game Playtest and Performance Director grade."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Game Playtest and Performance Director: Getting Started

This bot is a preview. It works and its tests pass, but it is not held to the release standard. Do not treat the grade as a release gate.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: a recording or your notes from one playtest session, plus the device it ran on and the frame rate you are aiming for. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question, wait for the answer, then ask the next. Skip any question the first prompt already answered, and say which answers you took from it. Write each answer into the intake folder's `profile.json` (your game profile, separate from the template root's `bot-profile.json` avatar file) under the key named in the question. Suggested starting values below are only suggestions the owner must confirm or change; never fill in a threshold the owner did not confirm. A missing key leaves its line unmeasured (U).

1. Which game are we reviewing?
2. What genre is it?
3. Which engine does it use?
4. Which platforms does it ship on?
5. Which commit was the build we are grading made from? Write it as `gitSha` in the intake folder's `profile.json`, beside the thresholds.
6. Which commit does the running build report? Write it as `liveSha`. If the build has no live deployment yet, use the commit id for both `gitSha` and `liveSha` and add a `note` saying it is a local build.
7. Is only one device profile in scope, or more than one? If only one device is in scope, ask up front: "Do you approve the `single-device` rubric profile so `performance:2` reads N/A and `performance:1` takes 20 points?" If approved, write `"rubricProfile": "single-device"`.
8. What is the opening journey, in plain language, from launch to the first meaningful activity? Write the confirmed description as `openingJourney` in `profile.json` so every weekly run measures the same journey.
9. How long may the opening journey take, in seconds (suggested starting value: 20 s)? Write the confirmed limit as `openingBudgetS`. The lens compares the 95th percentile of your attempts with it.
10. What share of opening attempts must finish for a pass (suggested starting value: 0.8, meaning 8 in 10)? Write it as `openingShareMin`.
11. Below what opening completion share is the opening considered broken (level 0; suggested starting value: 0.5)? Write it as `openingShareFloor`.
12. How many opening attempts are needed for full marks (suggested starting value: 3)? Write it as `minOpeningAttempts`.
13. What is the core journey, in plain language? Write the confirmed description as `coreJourney` in `profile.json` so every weekly run measures the same journey.
14. What share of core journey attempts must finish (suggested starting value: 0.8)? Write it as `coreShareMin`.
15. Which viewports are required (suggested starting list: `["phone-portrait", "desktop"]`)? If `hud-capture-set` exists under `.grokbot-team/artifacts/`, offer its viewports as the starting list for the owner to confirm. Write the names as `requiredViewports`.
16. How many planned scenarios are required (suggested starting value: 3: first session, a retry, and one edge the owner cares about)? Write the count as `scenariosMin` and keep the scenario list in your notes.
17. What share of sessions must be crash-free (suggested starting value: 0.99, meaning 99 in 100)? Write it as `crashFreeMin`.
18. How many stability sessions are needed for full marks on crash-free share (suggested starting value: 100, because a 0.99 target cannot be verified from a handful of sessions)? Write it as `minStabilitySessions`. Fewer sessions cap `stability:1` at level 3.
19. How much may memory grow from one repeated session to the next, in megabytes per session, measured after cleanup (suggested starting value: 1 MB per session)? Write it as `heapSlopeMax`. If you cannot measure memory, leave it out and `stability:2` reads U.
20. If memory is in scope, how many repeated sessions are needed for full marks (suggested starting value: 5)? Write it as `minHeapSessions`.
21. Which device is the primary device for frame-time captures (for example `"primary-desktop"` or a specific model name)? Write it as `primaryDevice`.
22. What display refresh rate, in Hz, does the primary device run at (suggested starting value: 60)? Write it as `refreshHz`.
23. What is the 95th percentile present-interval budget on the primary device, in milliseconds (suggested starting value: 17.7 ms for a vsynced 60 Hz target, giving ~1 ms jitter headroom above 16.67 ms; measure time between consecutive presented frames such as PresentMon `MsBetweenPresents` / `MsBetweenDisplayChange` or browser `requestAnimationFrame` intervals)? Write it as `frameP95BudgetMs`. Do not assume a frame rate.
24. What is the 99th percentile tail frame-time limit on the primary device, in milliseconds (suggested starting value: 25 ms)? Write it as `frameP99BudgetMs`.
25. What single-frame time counts as a hitch, in milliseconds (suggested starting value: 25 ms, 1.5 times a 16.67 ms refresh interval, to count every single missed vblank cleanly without sitting on the 33.34 ms vsync boundary; or 41.7 ms, 2.5 times refresh, to count only multi-frame stalls)? Write it as `hitchThresholdMs`.
26. How many hitches per minute above `hitchThresholdMs` are allowed (suggested starting value: 2 per minute)? Write it as `hitchesPerMinMax`.
27. What is the 95th percentile consecutive frame-to-frame delta limit, in milliseconds (suggested starting value: 3.0 ms)? Write it as `pacingDeltaP95MaxMs`.
28. How many frame samples are needed in one capture on the primary device for full marks (suggested starting value: 1800 frames, about 30 seconds at 60 Hz, so p99 is a real tail estimate rather than the single slowest frame)? Write it as `minFrameSamples`.
29. If more than one device profile is in scope (not `single-device`), which additional device profiles (beyond the primary device) must be measured? Write the names as `extraProfiles` (suggested starting list: `["desktop", "mid-phone"]`).
30. For each additional device profile in `extraProfiles`, what is its p95 frame-time budget in milliseconds? Write the map as `extraFrameBudgetsMs` (suggested starting map: `{"desktop": 17.7, "mid-phone": 20.0}`). Do not repeat `primary` here; `performance:1` already grades it from raw frames.
31. If additional device profiles are in scope, how many frame samples must each additional device capture contain for full marks (suggested starting value: 300 frames, about 5 seconds at 60 Hz)? Write it as `minExtraFrameSamples`.
32. How many known seeds or starting setups must be run (suggested starting value: 3)? Write it as `knownSeedsMin`. For a game with no random generation, count each fixed starting setup you ran.
33. How many held-out seeds or setups (ones nobody tuned against) must be run (suggested starting value: 1)? Write it as `heldOutSeedsMin`.
34. Should a thin sample read U instead of earning points?
35. If yes, how many observed sessions or cases does a group need? Write it as `bands.minCases`. A group with fewer `measuredCases` then reads U. Never raise a count to get past it.
36. Who reviews the local finding drafts?
37. Where should the local drafts be saved?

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

If the engine files are not on disk yet, write `engine/lens-kit.mjs`, `engine/lens.mjs`, `engine/team-memory.mjs`, `engine/write-pack.mjs`, `engine/build-pack.mjs` and `engine/check-intake.mjs` from the `playtest-performance-lens-engine` skill and its parts first, and write `engine/prepare-intake.mjs` from the `frame-time-and-pacing-capture` skill.

```
node engine/lens.mjs fixtures/good-pack.json                           # synthetic worked example
node engine/prepare-intake.mjs <intake-folder> --write                 # derive present deltas, extra-device p95Ms, and check traceReportedSha vs liveSha
node engine/build-pack.mjs <intake-folder> --out <pack-folder>         # runs engine/check-intake.mjs automatically and builds with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                           # your build
```

(In a repo clone, you can also test the synthetic passing intake `fixtures/example-intake` or the synthetic failing intake `fixtures/example-failing-intake` with `build-pack.mjs`; a skills-only install does not bundle those folders and builds directly from your own `<intake-folder>`.)

The synthetic example prints verdict PASS and grade 100/100. It is not a measurement of any game. The producer refuses a real pack whose evidence files are missing, and a real pack without a receipt grades INVALID. A synthetic intake whose `profile.json` sets `"synthetic": true` keeps `"synthetic": true` on the built pack and grade record.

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
| `grade-record` 1.0.0 | JSON (the engine's grade record inside the team artifact envelope) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-02-playtest-performance` and `0.8.4`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
