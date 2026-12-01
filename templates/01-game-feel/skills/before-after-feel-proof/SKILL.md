---
name: before-after-feel-proof
description: "Compare the same player action before and after a feedback change and record both timing and perception."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-01-game-feel v1.4.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Capture a comparable pair

A before and after comparison is only fair when everything except the feedback change stays the same.

## Before you start

You need the feedback change (a switch on one build, or two builds with their revisions), a recorded input sequence or replay for the action, one target device, and the cue budget in the game profile (`feedbackCueMaxMs`).

## Steps

1. Fix the build, input sequence, device, camera and scenario. Either use an effects switch on one build, or record the revision of each build.
2. Capture the before run. Record the input, the moment the action takes effect and the first player-facing cue on one clock.
3. Capture the after run with the same inputs and seed. Change nothing else.
4. Fill the evidence table below for both runs.
5. Compare the final game state or replay hash of the two runs. They must match.
6. In a test copy, delay one cue on purpose and confirm that the timing comparison shows the change. A comparison that cannot fail proves nothing.
7. Keep the raw ids of both clips and write the receipt rows listed at the end.

Stop when the two runs cannot use the same inputs, device and camera, or when the game state differs between them. The pair is then not comparable: record NOT_RUN, say why, and do not report a before and after result.

Examples of a fair pair:

- **2D platformer:** the same recorded jump sequence on the same level, before and after a new landing sound.
- **Mobile puzzle game:** the same seeded board and the same swaps, before and after a new snap vibration.
- **Racing game:** the same replayed lap on the same car and track, before and after a new impact shake.
- **Narrative adventure:** the same dialogue path from the same save, before and after a new choice highlight.

| Evidence | What to record |
|---|---|
| Responsiveness | Input-to-cue times, the sample count and the device |
| Readability | Matched clips at playback size and what the reviewer saw |
| Gameplay parity | Final state or replay hash for the same inputs |
| Performance | Frame-time distribution and the peak number of effects at once |
| Accessibility | The same sequence with the game's reduced-motion or sound alternatives on |

## What you hand back

The two clips with their raw ids, the filled table, the two game state hashes, and a one-line result for each row of the table: better, worse, or no measured change. A perception note names who looked and what they saw.

## Receipt rows this skill fills

A receipt is one row per approved test case with the measured values (see `node engine/lens.mjs --meta` for the fields).

- `pairedTiming` (`parity:1`): one row per replay pair. Use the replay id as the run key on both sides, keep both trace files, and compare tick counts before comparing the game state hashes. Keep any contracted simulation-time effect (such as gameplay hitstop) on in both runs so the comparison tests presentation-only effects.
- `readyEmissions` (`readable-feedback:2`): one row per traced ready event, naming the code that emitted the cue and its source line in the measured build.

Gather evidence for `node engine/lens.mjs <pack.json>`.
