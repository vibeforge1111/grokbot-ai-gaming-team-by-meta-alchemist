---
name: game-feel-audit
description: "Measure how fast and how clearly the game answers the actions players use most, in any genre and any engine, and gather the evidence for each Game Feel rubric line."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-01-game-feel v3.0.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Audit input and feedback

Pick the actions players repeat most. For each one, name the first visible, audible or haptic cue that tells the player the action worked. Examples:

| Genre | Action | First cue |
|---|---|---|
| 2D platformer | Jump | The character leaves the ground; the jump sound starts |
| Mobile puzzle game | Swap two tiles | The tiles start to move; a click or a short vibration |
| Turn-based strategy | Confirm a move | The unit starts to move; a confirm sound |
| Racing game | Brake | The car slows; brake lights and tyre sound |
| Narrative adventure | Pick a dialogue choice | The choice highlights; the next line starts |
| Farming or life sim | Water a crop | The watering animation and splash sound start |
| 3D arena game | Attack | The swing starts; a hit flash and impact sound on contact |

This works in any engine (Unity, Unreal, Godot, a custom engine or a browser build). Log the input time and the cue start on one clock, from an engine trace, a high-speed video or a test harness, and put the numbers in the pack.

## Before you start

You need:

- The build id (`gitSha` and `liveSha`) and playable builds on the devices in `profile.inputDevices`.
- The owner-approved game profile (`pack.profile`) with budgets, `minLatencySamples`, `latencyRunIds`, `journeyTasks`, `viewports`, any approved `rubricProfile` entries, and the owner's written design contract of intended style effects.
- Optional team inputs when present under `.grokbot-team/artifacts/`: `hud-capture-set` (09), `audio-mix-report` (13), `atlas-manifest` (17) and `loop-report` (05).

## Steps

1. **Delay and repeat runs** (`response:1`, `readable-feedback:1`). List only devices you can actually capture in `profile.inputDevices` (omitting an uncapturable device such as a gamepad in a headless browser avoids making the whole line U). Record input time, action-takes-effect time and first cue time on one clock for each control in `profile.inputDevices` across each run id in `profile.latencyRunIds` (at least three runs recommended, and at least `profile.minLatencySamples` samples per run so p95 is meaningful), comparing each run's end-to-end input-to-response p95 against that device's approved `case.maxP95Ms`. Say whether the end-to-end trace stops at simulation state change or display frame. Fill `latency`, `receipts.deviceLatency` and `hitFeedback` (one boolean per device in `visualByDevice` and `secondCueByDevice` for audio or haptic confirmation, matching `len(profile.inputDevices)`, checked against `profile.secondCueMinDevices`, plus action-takes-effect to first confirmation cue latencies in `cueLatencyMs`, compared against `profile.feedbackCueMaxMs`).
2. **Buffered and held input** (`response:2`). Test a press made just before the game can act on it (a jump pressed just before landing, a move queued during an animation) and a held input (hold to accelerate, charge, drag or fast-forward text). Record them in `heldInput`. `onlineMatchesOffline` asks whether held input behaves the same in the real game mode as in a practice or test scene. If your game has no buffered or held input, the owner can approve the `no-held-input` profile so `response:2` reads N/A and `heldInput` can be left out.
3. **Ready cues** (`readable-feedback:2`). If something becomes ready again (an ability recharges, a crop is ready to harvest, it is the player's turn, a boost refills), trace that its cue fires exactly once each time and record `readyCue` and `receipts.readyEmissions` (naming the emitting caller and source line). If nothing becomes ready again, the owner can approve `no-ready-cue` so `readable-feedback:2` reads N/A.
4. **Task on every control** (`control-intent:1`). Complete each task in `profile.journeyTasks` on each control in `profile.inputDevices` and record `tasks` (`devices`) and `receipts.inputTasks`. When the game supports two or more controls in `profile.inputDevices`, also test one mid-task device switch and record `tasks.deviceSwitchOk` (checked by the optional `mid-task-device-switch` growth check beside the grade); single-device games omit `tasks.deviceSwitchOk`.
5. **Targeting intent and parity** (`control-intent:2`). If the game has aimed, selected or steered input, run `assist-and-forgiveness-check` to populate `targeting` (`errorP95` in `profile.targetingErrorUnit`, `assistDocumented`, `devices`, `hitRates`, and optional `assistStrengthNotes` documenting per-device assist tuning or a no-assist policy). If the game has no aimed, selected or steered input, the owner can approve `no-aiming`.
6. **Camera framing and hazard warnings** (`camera-comfort:1`). Check each viewport in `profile.viewports`: count off-screen hazards that hurt or fail the player **without** a prior on-screen indicator or audio warning cue (`camera.unwarnedOffscreenHazards`), and measure edge hazard visibility (`camera.edgeHazardVisibleRatio`). Hazards intentionally off screen (such as racing rivals behind or flank spawns) with a prior warning cue do not count as unwarned. If nothing can hurt or fail the player from off screen, the owner can approve `no-hazards`.
7. **Reduced motion** (`camera-comfort:2`). List the motion reductions your settings promise (`reducedMotion.promised`: shake, flash, zoom). Turn the setting on, replay the same camera path, confirm each one is applied (`reducedMotion.applied`), and measure residual shake (`reducedMotion.shakePxWhenReduced`). If the game has no shake, flash or camera zoom effects, the owner can approve `no-motion-fx`.
8. **Predicted and online simulation timing parity** (`parity:1`). For online or client-predicted games, first run an **FX-off vs FX-off determinism control pair** on the same build, seed, device and inputs. If two FX-off runs produce different hashes (non-deterministic simulation), record NOT_RUN, say why, and leave `simTiming` out so `parity:1` grades U instead of blaming presentation FX. When the control pair matches, replay the same inputs and seed on the predicted path with presentation-only feedback effects (flashes, particles, camera shake, sound, haptics) on and off, and compare tick counts and final simulation hashes in `simTiming` (`predictedWithFx`, `predictedNoFx`) and `receipts.pairedTiming` using `trace` artifacts. Effects on the owner's design contract that intentionally change simulation time (such as gameplay hitstop) stay ON in both traces of a pair. If the game is offline only, the owner can approve `offline-only` so `parity:1` reads N/A while offline FX parity stays scored under `parity:2`.
9. **Offline simulation parity and contracted style effects** (`parity:2`). First run an **FX-off vs FX-off determinism control pair** offline on the same build, seed, device and inputs. If those two FX-off runs diverge because the engine's physics or simulation is not bit-deterministic, record NOT_RUN for offline hash parity, explain why, and omit `style.offlineWithFx` and `style.offlineNoFx` so `parity:2` reads U rather than grading level 0 for non-determinism the FX did not cause. When the control pair matches, replay the same inputs and seed offline with presentation-only feedback effects on and off (keeping contracted simulation-time effects such as gameplay hitstop ON in both runs) and record `style.offlineWithFx` and `style.offlineNoFx` (a mismatch on a deterministic engine is level 0). Read the owner's written design contract (`style.designContractPresent`) and list every contracted style effect in `style.contractEffects` (for example `hitstop-3f`, `impact-flash`, `coyote-time`, or `["none"]` when the contract explicitly specifies zero style effects). Confirm each contracted effect appears at its contracted behaviour in build captures (`style.observedEffects`), and count any uncontracted or off-spec style effects (`style.outOfContractEffects`). Never mark down an effect the owner listed on the design contract.
10. **Prove the check can fail.** In a test copy, remove one feedback cue and confirm that your evidence check reports it missing. Keep both captures and the build id.

## When to stop

- No playable build or required target device is available for a capture: record NOT_RUN for those cases and leave their metric groups out of the pack so they grade U.
- The FX-off vs FX-off determinism control pair diverges on same-seed replay: record NOT_RUN for hash parity (`simTiming` and `style.offlineWithFx`/`offlineNoFx`) and explain that the simulation is not bit-deterministic; never report non-determinism as an FX parity failure.
- The owner has not set the profile budgets, `minLatencySamples` or the written design contract: stop and ask before grading. Never substitute default thresholds.
- A finding requires changing game rules, balance or simulation hitstop timing rather than presentation feedback: stop and hand a local ticket draft to the owner.

## What you hand back

- The populated metric groups (`latency`, `heldInput`, `hitFeedback`, `readyCue`, `tasks`, `targeting`, `camera`, `reducedMotion`, `simTiming`, `style`) and receipt rows (`deviceLatency`, `readyEmissions`, `inputTasks`, `pairedTiming`) with raw artifact ids, ready for `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`.
- A local `feel-findings` file (`.grokbot-team/artifacts/feel-findings/<UTC date>-<label>.json`) listing any late or missing HUD or audio cues with the action, device, measured delay, pack id and capture ids, for HUD Designer (09), Audio Director (13), Playtest (02), Game Loop (05) and Sprites (17).
- One local ticket draft per measured finding for human review.

Gather evidence for `node engine/lens.mjs <pack.json>`.
