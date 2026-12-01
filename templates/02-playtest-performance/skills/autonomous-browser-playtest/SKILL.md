---
name: autonomous-browser-playtest
description: "Use when the game runs in a browser and you want scripted journeys for the opening, core session, scenarios, and coverage lines. Skip it when the game is not in a browser."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Autonomous browser playtest

Use this skill to fill the journey, scenario, stability, coverage and identity files when the game runs in a browser (for example a canvas or WebGL build). If the game is a native, console, or mobile binary without a browser target, capture the same journeys by hand or with the owner's own tools and write the same files.

This skill does not ship a Playwright runner or any other browser driver. It describes how to script journeys with a runner the owner already has, or how to record the same steps by hand.

## You need

- The journey descriptions, the scenario list, and `openingBudgetS`, `openingShareMin`, `coreShareMin`, `requiredViewports`, `crashFreeMin`, `knownSeedsMin` and `heldOutSeedsMin` in the profile. Stop and ask the owner if one is missing.
- The build being graded, running where you can reach it.

## Opening journey (`opening.json`, a capture)

1. Run the opening journey, from launch to the first meaningful activity, at least three times.
2. Record `durationS`: a list with the time each finished attempt took, in seconds. The lens compares the 95th percentile with `openingBudgetS`.
3. Record `completedShare`: finished attempts divided by attempts (a number from 0 to 1).
4. Record `measuredCases`: how many attempts you ran.

```json
{ "durationS": [8, 9, 10], "completedShare": 1, "measuredCases": 3 }
```

The values above are a synthetic example.

## Core journey (`core.json`, a trace)

1. Run the core journey on each required viewport.
2. Record `viewportsCompleted`: the list of viewport names that finished it, spelled as in `requiredViewports`.
3. Record `completedShare` and `measuredCases` as above.

## Scenarios (`scenarios.json`, a trace, and `scenarios.static.json`)

1. Record `planned`: how many scenarios were planned. Three or more are needed for full marks.
2. Record `missingTrace`: planned scenarios that have no trace. It must be 0.
3. Record `failedUnrecorded`: scenarios that failed and left no record. It must be 0.
4. Record `unexplainedFails`: failed scenarios that are neither explained nor tagged as a known issue the owner already accepted. It must be 0.
5. Record `measuredCases`: how many scenarios you ran.
6. Write `scenarios.static.json` with one entry per failed scenario: its name, and the explanation or the known-issue tag. If nothing failed, write an empty list. This file is the evidence for `scenarios:2`.

## Stability (`stability.json`, a trace)

1. Record `crashFreeShare`: sessions with no crash divided by sessions run.
2. Record `unexplainedErrors`: errors in the console or log that nobody has explained. It must be 0.
3. Record `measuredCases`: how many sessions you ran. The memory list in this file comes from the `frame-pacing-and-gpu-profiler` skill.

## Coverage and identity (`coverage.json` and `identity.json`, static)

1. In `coverage.json`, record `viewportsRun` (the list of viewport names actually run), `knownSeedsRun` and `heldOutSeedsRun` (counts), and `measuredCases` (how many runs).
2. In `identity.json`, record `gitShaPresent` and `liveShaPresent` (true when the pack names the commit the build was made from and the commit the running build reported), and `measuredCases` as 1.

## How to capture

- If the owner has Playwright, Cypress, or another browser runner, drive the journeys with that runner and keep its traces. Do not add a new dependency to this repo.
- If they do not, walk the same journeys by hand, take timestamps, and write the files above.
- Redact personal data, account names, and secrets from traces before they go into the intake folder.

## Output

The files above for the intake folder, plus one local ticket draft per measured finding.

## Stop when

- A journey or scenario was not run. Leave it out. Do not invent a completed journey. The line reads U.
- The build you can reach is not the build being graded.

Do not file issues, open pull requests, or send a report. The human reviews the local drafts.
