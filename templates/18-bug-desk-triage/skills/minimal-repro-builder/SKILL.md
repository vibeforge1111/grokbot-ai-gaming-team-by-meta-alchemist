---
name: minimal-repro-builder
description: "Use when turning a crash, desync or player report into a replay that fails on the affected build, shrinking it to the smallest input that still fails, checking that captures show real play, and deciding when a flaky bug may leave flaky status."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-18-bug-desk-triage v1.8.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Build a minimal repro

A repro (reproduction) is a recorded set of steps or inputs that makes the bug happen again on the same build. A minimal repro is the shortest one that still fails. A desync is when two copies of the game (two players, or a client and a server) disagree about the game state.

Rubric lines this feeds: `reproducibility:1`, `reproducibility:2` and `evidence-completeness:1`.

## Method

1. Record recent play. Keep a rolling buffer of the last stretch of play: the random seed, the player inputs and the key game state, plus server messages if the game has a server. Choose the length to suit the game's update or turn rate. Examples (illustrative): a racing game keeps the last few seconds of inputs at its fixed update rate; a turn-based strategy game keeps the last few turns and the seed; a narrative adventure keeps the choice log and the save slot; a mobile puzzle game keeps the board state and the tap sequence.
2. Save on failure. On a crash or desync, save the buffer with the build id. Agree on a time and attempt budget with the owner first. Record attempts, successful reproductions and elapsed time on the same build. If the replay could not run, record NOT_RUN.
3. Shrink. Remove half of the input stream and keep the cut if the bug still happens; repeat with smaller pieces (this is called delta debugging). Stop when removing any single step makes the bug go away.
4. Flaky bugs. A flaky bug happens on some runs and not others. Use the 95% Wilson lower bound `p_low` of `reproduced / attempts` from Step 2 (the conservative lowest true failure rate still consistent with the observed sample) to set the required clean-run count: to reach 95% confidence that the bug is gone, require `max(profile.flakyRunsRequired, ceil(ln(0.05) / ln(1 - p_low)))` clean runs in a row (for example: 17 runs when 4 of 10 reproduced, 27 runs when 3 of 10 reproduced, 26 runs when 5 of 20 reproduced), keeping `profile.flakyRunsRequired` as the minimum floor. Each flaky report keeps flaky status until its own repeated clean runs meet that criterion (record boolean `fixedBelowCriterion: true` if anyone closes it below either the Wilson-bound count or the floor, `false` otherwise; omitting the boolean fails intake). List in `flaky.reports` only flaky reports proposed to leave flaky status: `{ id, attempts, reproduced, cleanRuns, fixedBelowCriterion }` (flaky reports that are rightly kept open stay out of `flaky.reports` so they are never penalised; `engine/build-pack.mjs` enforces the Wilson lower-bound formula and required boolean on intake). If zero flaky reports are proposed to leave flaky status on this build, ask the owner to approve the `no-flaky-reports` profile before scoring so `reproducibility:2` reads N/A instead of U.
5. High-priority reports. Every high-priority report needs either a working replay (`outcome: "reproduced"`, `reproduced: true`, `handled: true`) or an honest cannot-reproduce record (`outcome: "cannot-reproduce"`, `reproduced: false`, `attempts >= profile.minReplayAttempts`, a non-empty `routingNote` stating what extra information was requested from the reporter, and `handled: true`). Write one row per ticket in `repro.highPriority` with `id`, `outcome` and `handled`. Take the ticket list from a dated read-only `tracker-export`. Record one row per approved case in `receipts.intakeReplay` with `ticket`, `signature`, `attempts`, `reproduced`, `outcome`, `handled`, optional `routingNote` (required for `cannot-reproduce`), `rewind` (the trace artifact id of the replay attempts) and `acceptance` (what the replay or routing outcome shows).
6. Captures of real play. A finding about play needs a capture of the play itself, not only a menu or a loading screen. The pack counts these as `captures.playFindings` (findings that claim something about a play session) and `captures.playFindingsWithActionCapture` (how many of them have a capture of the actual action). A play session means any active game loop: a level, a run, a race, a puzzle board, a story chapter or a round.

## Stop conditions

- If the affected build is unavailable or the replay harness cannot run, record NOT_RUN and leave `repro`, `flaky` or `intakeReplay` out so their lines stay U.
- Stop shrinking once removing any single input step stops the failure or the agreed attempt budget is reached.
- Never extrapolate a flaky pass from fewer than `profile.flakyRunsRequired` clean runs on that specific report.

## Negative fixture

Remove the input that triggers the bug from a recorded repro and confirm the replay no longer reproduces it, so the check fails.

## Pitfalls

- A replay on a different build is not a repro. Record the build id.
- A capture of the title screen or a loading bar does not show the bug. Capture the action.
- Calling a flaky bug fixed after one clean run.

Gather evidence for: `node engine/lens.mjs <pack.json>` (see `bug-desk-triage-lens-engine`).
