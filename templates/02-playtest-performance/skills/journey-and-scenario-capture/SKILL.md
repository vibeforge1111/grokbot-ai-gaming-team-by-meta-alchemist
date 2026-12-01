---
name: journey-and-scenario-capture
description: "Use when capturing the opening journey, core journey, planned scenarios, session stability, coverage and trace-to-build verification. Works for browser or native builds using the owner's tools or manual runs."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Journey and scenario capture

Use this skill to fill `opening.json`, `core.json`, `scenarios.json`, `scenarios.static.json`, `stability.json`, `coverage.json` and `identity.json`. It works whether the game runs in a browser (canvas or WebGL) or as a native desktop, mobile or console build.

This skill does not ship a Playwright runner or any other driver. Use a runner the owner already has, or walk the journeys by hand and record timestamps and logs.

## You need

- The journey descriptions, scenario list, and `openingBudgetS`, `openingShareMin`, `openingShareFloor`, `minOpeningAttempts`, `coreShareMin`, `scenariosMin`, `requiredViewports`, `crashFreeMin`, `knownSeedsMin` and `heldOutSeedsMin` in `profile.json`. Stop and ask the owner if one is missing.
- The build being graded, running where you can reach it.
- Optional team inputs under `.grokbot-team/artifacts/`:
  - `loop-report`: use its core loop steps to draft the opening journey, core journey and planned scenarios for the owner to confirm.
  - `hud-capture-set`: reuse its viewport list as the starting `requiredViewports` to confirm with the owner, and note any HUD clip or overlap seen during journeys.
  - `feel-findings`: include action or control edges it flagged inside the planned scenarios.

## Opening journey (`opening.json`, a capture)

1. Run the opening journey, from launch to the first meaningful activity, at least `minOpeningAttempts` times.
2. Record `durationS`: a list with the time each finished attempt took, in seconds. The lens compares the 95th percentile with `openingBudgetS`.
3. Record `completedShare`: finished attempts divided by attempts (a number from 0 to 1, checked against `openingShareFloor` and `openingShareMin`).
4. Record `measuredCases`: how many attempts you ran.

```json
{ "durationS": [8, 9, 10], "completedShare": 1, "measuredCases": 3 }
```

The values above are a synthetic example.

## Core journey (`core.json`, a trace)

1. Run the core journey on each viewport listed in `requiredViewports`.
2. Record `viewportsCompleted`: the list of viewport names that finished it, spelled as in `requiredViewports`.
3. Record `completedShare` and `measuredCases` (attempts run) as above.

## Scenarios (`scenarios.json`, a trace, and `scenarios.static.json`)

1. Record `planned`: how many scenarios were planned. Must meet `profile.scenariosMin`.
2. Record `missingTrace`: planned scenarios that have no trace. Must be 0 (feeds `scenarios:1`).
3. Record `failedUnrecorded`: scenarios that failed and left no failure record. Must be 0 (feeds `scenarios:2`).
4. Record `unexplainedFails`: failed scenarios that are neither explained nor tagged as a known issue the owner already accepted. Must be 0 (feeds `scenarios:2`).
5. Record `measuredCases`: how many scenarios you ran.
6. Write `scenarios.static.json` as either an object `{ "note": "...", "failedScenarios": [...] }` or a list of failed-scenario entries (each naming the scenario and its explanation or known-issue tag; empty list if none failed). This file is the static evidence for `scenarios:2`.

## Stability (`stability.json`, a trace)

1. Record `crashFreeShare`: sessions with no crash divided by sessions run (checked against `crashFreeMin`).
2. Record `unexplainedErrors`: errors in the console or log that nobody has explained. Must be 0.
3. Record `measuredCases`: how many sessions you ran. The `heapPostCleanupMb` list in this file comes from the `frame-time-and-pacing-capture` skill.

## Coverage and trace verification (`coverage.json` and `identity.json`, static)

1. In `coverage.json`, record `viewportsRun` (the list of viewport names actually run), `knownSeedsRun` and `heldOutSeedsRun` (counts), and `measuredCases` (runs completed).
2. In `identity.json`, record:
   - `traceReportedSha`: the exact commit or build string printed inside the captured trace (a non-empty string; if blank or omitted, `coverage:2` reads U).
   - `traceMatchesLiveSha`: `true` only when `traceReportedSha` equals `profile.liveSha` (`false` if any trace disagreed or came from another build; a mismatch is a release blocker `wrong-build-trace`, setting verdict BLOCKED and grade 0). Run `node engine/prepare-intake.mjs <intake-folder>` to verify `traceReportedSha === profile.liveSha` automatically before packing.
   - `captureConditionsRecorded`: `true` only when capture length, vertical sync state and power mode are written into the capture notes.
   - `measuredCases`: how many captured sessions were checked against `liveSha` and capture conditions.

## How to capture

- If the owner has Playwright, Cypress, or another test runner, drive the journeys with that runner and keep its traces. Do not add a new dependency to this repo.
- If they do not, walk the same journeys by hand, take timestamps, and write the files above.
- Redact personal data, account names, and secrets from traces before they go into the intake folder.

## Output

The files above for the intake folder, plus one local ticket draft per measured finding.

## Stop when

- A journey or scenario was not run. Leave it out. Do not invent a completed journey. The line reads U.
- The build you can reach reports a different commit than `liveSha`. Stop and verify the build before grading.

Do not file issues, open pull requests, or send a report. The human reviews the local drafts.
