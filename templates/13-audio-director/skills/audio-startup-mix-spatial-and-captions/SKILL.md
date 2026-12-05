---
name: audio-startup-mix-spatial-and-captions
description: "Measure audio cold load and first-input unlock latency, essential-cue mix separation, spatial direction identification trials and spoken-line caption timing on target hardware."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-13-audio-director v1.8.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Measure startup, mix margin, spatial cues and captions

Use this skill to gather measured evidence for the four audio pillars not covered by bus voice-stealing or music transitions: cold load and first-input unlock (`load-and-start:1` and `:2`), essential-cue separation in dense mixes (`music-and-mix:2`), listener direction identification (`space-and-variety:1`), and spoken-line caption accuracy and timing (`voice-and-lifecycle:1`).

## 0. Check inputs and approved profiles

Before measuring, confirm with the owner which approved profiles apply in `pack.profile.rubricProfile`:

- `no-input-unlock`: skip Step 1b (`gesture`) for native or console builds whose audio initializes before player input.
- `no-spatial-audio`: skip Step 3 (`spatial`) if the game has no positional or occluded sound.
- `no-spoken-lines`: skip Step 4 (`captions` and `captionEvents`) if the game has no spoken lines.

If `feel-findings` from Game Feel (01) or `dialogue-draft` from NPC and Lore (14) exist under `.grokbot-team/artifacts/`, read them first: `feel-findings` names cues that must stand out in Step 2, and `dialogue-draft` names the spoken lines to check in Step 4. If either is missing, note the assumption and confirm the list with the owner.

## 1. Measure cold load and first-input unlock (`load-and-start:1` and `:2`)

1. **Cold load and start latency (`load` group, `trace` artifact):**
   - Clear the local cache or run a fresh cold start of the build.
   - Record `load.coldBytes`: total audio bytes fetched or loaded into memory before the first playable moment.
   - Trigger the first playable sound across repeated cold-start trials and record every measured delay from trigger to audio output in `load.startLatencyMs` (an array of non-negative milliseconds; the engine evaluates `p95(load.startLatencyMs)` against `profile.maxAudioStartMs`, and `load.coldBytes` against `profile.maxColdAudioBytes` for level 2 and `profile.hardColdAudioBytes` for level 0).
   - Save the trace file under `traces/` and cite its id in `load.artifact`.
2. **First-input unlock (`gesture` group, `trace` artifact; skip if `no-input-unlock` is approved):**
   - On `profile.audioDevice`, measure the handler time (milliseconds) from the player's first tap, click or key press until the audio context enters the running state across repeated fresh loads.
   - Record `gesture.device` (must equal `profile.audioDevice`; a wrong device returns U) and `gesture.firstInputHandlerMs` (array of non-negative milliseconds; the engine checks `p95(gesture.firstInputHandlerMs)` against `profile.maxFirstInputHandlerMs` for level 2 and `profile.hardFirstInputHandlerMs` for level 0).
   - Save the trace under `traces/` and cite its id in `gesture.artifact`.
3. **In-play action-to-sound feedback latency (`latency` group, `trace` artifact, optional `feedback-latency` growth check):**
   - Confirm `profile.minLatencySamples` (at least 20 samples so p95 is meaningful), `profile.maxActionToSoundMs` (soft budget) and `profile.hardActionToSoundMs` (hard ceiling) with the owner.
   - On `profile.audioDevice`, trigger gameplay feedback events (such as hit, jump or UI confirm) across at least `profile.minLatencySamples` actions during active play and record the delay in milliseconds from input event to audible output onset in `latency.actionToSoundMs` alongside `latency.device`.
   - Save the trace under `traces/` and cite its id in `latency.artifact`. The engine checks `p95(latency.actionToSoundMs)` against `profile.maxActionToSoundMs` (level 2) and `profile.hardActionToSoundMs` (level 0), and caps at level 1 if fewer than `profile.minLatencySamples` samples were recorded.

## 2. Measure essential-cue margin in the busiest mix (`music-and-mix:2`)

1. Pick the busiest gameplay moments agreed with the owner (for example a crowded fight, a final lap or a combo chain). Because a single mixed recording cannot separate an essential cue from the bed behind it, capture synchronized per-bus or stem recordings (the essential-cue bus isolated from the concurrent background bed buses: music, ambience and non-essential SFX) or export the engine or middleware profiler's synchronized per-bus loudness meters for the exact same moment (`mix.worstCaseRecordings` is the positive count of moments captured).
2. For each essential gameplay cue in those synchronized bus captures, compute the loudness margin (dB) between the cue's short-term loudness (or band-limited RMS in the cue's primary frequency range) on the essential-cue bus and the concurrent background bed bus at the same timestamps.
3. Write the margins into `mix.essentialCueMarginDb` (an array of numbers in dB, one per measured essential cue across the worst-case captures) and cite the capture file in `mix.artifact`.
4. The engine compares `min(mix.essentialCueMarginDb)` against `profile.minCueSeparationDb` (level 2 if below) and `profile.hardCueSeparationDb` (level 0 if below).

## 3. Run listener direction trials (`space-and-variety:1`; skip if `no-spatial-audio` is approved)

1. Confirm `profile.directionChoices`: the exact number of direction choices the listener can pick on each trial (for example `2` for left/right, `4` for front/back/left/right, or `8` compass bins; must be at least 2). Because chance rate is `1 / directionChoices`, `profile.hardSpatialDirectionLow` and `profile.minSpatialDirectionLow` must both be strictly above `1 / directionChoices` or the line returns U.
2. Play isolated and in-mix positional cues on headphones or speakers matching the target platform without visual hints, and ask listeners to select the direction from the `directionChoices` alternatives.
3. Record `spatial.directionChoices` (must match `profile.directionChoices`), `spatial.directionTrials` (positive integer count of completed trials) and `spatial.directionCorrect` (count of correct choices) in `spatial.json`, citing the capture recording in `spatial.artifact`.
4. The engine checks `wilsonLow(spatial.directionCorrect, spatial.directionTrials)` against `profile.hardSpatialDirectionLow` (level 0 if below) and `profile.minSpatialDirectionLow` (level 2 if below).

## 4. Verify spoken lines and caption timing (`voice-and-lifecycle:1`; skip if `no-spoken-lines` is approved)

1. Before capture, agree on the spoken lines to test and list every one in `profile.cases.captionEvents` with `{ id, cue, caption }`.
2. During a traced run of the current build (`liveSha`), record for every spoken line:
   - `captions.spokenLines`: total approved spoken lines checked (must match the number of `captionEvents` rows).
   - `captions.captionedMatching`: count of spoken lines whose displayed caption text matched the approved script (any mismatch drops the line to level 0).
   - In `case-receipts.json` under `captionEvents`, one row per approved case with `id`, `liveSha`, `artifact` (a `trace` file id), `cue`, `caption`, `utteranceMs` (measured audio onset timestamp in milliseconds, fractional values allowed) and `captionMs` (measured on-screen caption appearance timestamp in milliseconds).
3. The engine derives `offsetMs = absdiff(captionMs, utteranceMs)` so both early and late captions (including fractional milliseconds) are checked accurately against `profile.maxCaptionOffsetMs`. A wrong caption text drops the line to level 0; an offset above `profile.maxCaptionOffsetMs` or a cue mismatch caps the line at level 1.

## 5. Hand back

- Intake group files (`load.json`, `gesture.json`, `mix.json`, `spatial.json`, `captions.json`), `case-receipts.json` (`captionEvents` rows) and their raw files under `traces/` and `captures/`.
- Entries for the local `audio-mix-report` (essential-cue margins and caption offsets with measured values and targets).

## Stop conditions

- If the target device (`profile.audioDevice`) or a running build is unavailable, record NOT_RUN and omit the affected group files so their lines read U; never substitute desktop measurements or estimates.
- If `profile.directionChoices` is not agreed, or `profile.minSpatialDirectionLow` / `profile.hardSpatialDirectionLow` are at or below chance rate (`1 / directionChoices`), stop and confirm them with the owner before running listener trials.
- If `profile.cases.captionEvents` is not approved before capture, stop and agree on the spoken-line list with the owner before logging `captionEvents` rows.

Gather evidence for `node engine/lens.mjs <pack.json>`.
