---
name: live-ops-incident-drill-and-build-identity
description: "Record which build is really published or running and compare it with the graded build; for a game with a running service, also review an owner-run health, incident and rollback drill."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-22-live-service-trust v1.7.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. A line that does not apply to your game is marked not applicable only through an approved rubric profile.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> - A measured release blocker sets the grade to 0 and the verdict to BLOCKED, whatever the other lines score.

Created by @meta_alchemist (https://x.com/meta_alchemist).

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Review service operations

Two checks for games with a deployed backend, server or hosted web build: live build identity (`operations:1`) and the incident and rollback drill (`operations:2`). An offline or client-only build approves the `no-live-service` rubric profile before scoring so both `operations:1` and `operations:2` read N/A (pack `gitSha`, `liveSha` and per-receipt `liveSha` checks still enforce build identity).

## Inputs

- Owner-approved `profile.json` (`gitSha`, `liveSha`, `profile.cases.runningBuild`, plus `maxDetectMinutes`, `maxRestoreMinutes` and `profile.cases.rollback` when the game runs a deployed service).
- Published or running build config export stored under `config/` (for `live.json` and `receipts.runningBuild`).
- For running services only: owner-run isolated incident and rollback drill logs stored under `traces/` (for `ops.json` and `receipts.rollback`).

## Build identity (every game)

1. Identify the running or published build identifier (`liveSha`) and the source revision it was built from (`gitSha`). For an offline game, this is the build players download from the store page; for an online game, it is the build the servers are running.
2. Save the running configuration file under `config/` and compute its SHA-256 digest (`configuration`).
3. Record `liveShaRecorded`, `liveBehindRecorded` (whether how far the live build is behind source was recorded) and `runningConfigRecorded` in `live.json`, citing the config file id in `"artifact"`.
4. Add one row per approved case in `receipts.runningBuild` matching `pack.gitSha` and `pack.liveSha`. Feeds `operations:1`.

## Incident drill and rollback (running services only)

1. Select health signals that represent the player journey. A puzzle game's cloud save service might track save success and restore time. A multiplayer service might also track session starts, queue delay and reconnect outcomes.
2. Review a rehearsal run by the owner in an isolated test deployment. Production evidence is read-only.
3. Keep any incident message, paging or rollback instructions as a local draft for the human.
4. Record when the issue was detected (`ops.detectMinutes`, compared against `profile.maxDetectMinutes`), which signals changed, how long recovery took (`ops.restoreMinutes`, compared against `profile.maxRestoreMinutes`), how recovery was verified and which build was restored. Include what happened to work in progress, such as a save or an active session.
5. Label recovery paths that were never exercised as unmeasured.

Feeds `operations:2`, with one row per approved case in `receipts.rollback`. A game with no running service approves the `no-live-service` rubric profile before scoring so both `operations:1` and `operations:2` read N/A and their 20 points are shared over the remaining lines.

Keep the drill log and acceptance criteria beside the grade so an independent reviewer can verify the outcome.

## What it feeds in the pack

- `live` (`live.json`, citing a config file under `config/` in `"artifact"`): `liveShaRecorded` (bool), `liveBehindRecorded` (bool), `runningConfigRecorded` (bool) and `measuredCases` (positive integer). For each approved case in `profile.cases.runningBuild`, one row in `receipts.runningBuild` carrying `id`, `liveSha`, `artifact` (config file id), `source` (must match `pack.gitSha`), `running` (must match `pack.liveSha`) and `configuration` (SHA-256 hex digest of running config). Feeds `operations:1`.
- `ops` (`ops.json`, running services only, citing a trace file under `traces/` in `"artifact"`): `healthSignals` (bool), `incidentDrill` (bool), `detectMinutes` (non-negative minutes, checked against `profile.maxDetectMinutes`), `restoreMinutes` (non-negative minutes, checked against `profile.maxRestoreMinutes`), `rollbackExercised` (bool) and `measuredCases` (positive integer). For each approved case in `profile.cases.rollback`, one row in `receipts.rollback` carrying `id`, `liveSha`, `artifact` (trace file id), `target` (intended rollback build), `restored` (must match `target`), `isolated` (must be true) and `ownerRole` (role that ran the drill). Feeds `operations:2`.

## Output

The `live` group with its `receipts.runningBuild` rows, the `ops` group with its `receipts.rollback` rows when the game has a running service, a local drill summary, and a local `incident-report` draft saved under `.grokbot-team/artifacts/incident-report/<UTC date>-incident.json` matching `spec/artifacts/incident-report.schema.json` (items with `incidentId`, `started`, `ended`, `impact`, `cause`, `status`). Grade with `node engine/lens.mjs <pack.json>`.

## Stop

- The published or running build cannot be identified: stop and ask the owner. The grade is only valid for a named build.
- The drill was not rehearsed in an isolated test deployment: record NOT_RUN for `operations:2`. Never trigger a rollback, a page or an incident message yourself.
- The game has no running service: leave the `live` and `ops` groups out and use the owner-approved `no-live-service` profile so `operations:1` and `operations:2` read N/A (pack `gitSha`, `liveSha` and per-receipt `liveSha` still enforce build identity).

Record skipped capture or execution as NOT_RUN.
