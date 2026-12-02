---
name: before-after-feel-proof
description: "Compare the same player action before and after a feedback change and record both timing and perception."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-01-game-feel v3.0.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Capture a comparable pair

A before and after comparison is only fair when everything except the feedback change stays the same.

## Before you start

You need the feedback change (a switch on one build, or two builds with their revisions), a recorded input sequence or replay for the action, one target device, and the cue budget in the game profile (`feedbackCueMaxMs`).

## Steps

1. Fix the build, input sequence, seed, device, camera and scenario. Either use an effects switch on one build, or record the revision of each build.
2. Run a **determinism control pair** first: capture two back-to-back runs with the same build, seed, device and inputs and presentation FX **off** in both runs, and compare their final simulation hashes. If those two FX-off runs diverge, same-seed replays are not bit-deterministic in this engine: record NOT_RUN for hash parity (`parity:1` / `parity:2`), say why, and do not report a false FX parity failure.
3. Capture the before (FX-off) run. Record the input, the moment the action takes effect and the first player-facing cue on one clock.
4. Capture the after (FX-on) run with the same inputs and seed. Change nothing else (keep any contracted simulation-time effect such as gameplay hitstop on in both runs).
5. Fill the evidence table below for both runs.
6. Compare the final game state or replay hash of the FX-on and FX-off runs. On a deterministic engine, if the hashes differ, do not hide the mismatch as NOT_RUN: record both hashes as a parity finding (level 0 on `parity:1` for predicted/online traces or `parity:2` for offline replays) and report it.
7. In a test copy, delay one cue on purpose and confirm that the timing comparison shows the change. A comparison that cannot fail proves nothing.
8. Keep the raw ids of both clips or traces and write the receipt rows listed at the end.

Stop and record NOT_RUN (without reporting a before and after result) only when the two runs cannot use the same inputs, seed, device and camera, or when the FX-off vs FX-off determinism control pair diverges. When inputs, seed, device, camera and determinism all hold and the FX-on hash differs from the FX-off hash, record it as a measured parity failure.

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

- `pairedTiming` (`parity:1`, predicted or online games only; offline-only games put offline on/off hashes in `style.offlineWithFx` and `style.offlineNoFx` for `parity:2`): one row per replay pair. Use the replay id as the run key on both sides, keep both `trace` files (`parity:1` requires `trace` artifacts, not `capture`), and compare tick counts before comparing the game state hashes. Keep any contracted simulation-time effect (such as gameplay hitstop) on in both runs so the comparison tests presentation-only effects.
- `readyEmissions` (`readable-feedback:2`): one row per traced ready event, naming the code that emitted the cue and its source line in the measured build.

Gather evidence for `node engine/lens.mjs <pack.json>`.
