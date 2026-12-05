# Game Feel Director: rubric gbf-01-game-feel v3.0.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

2.1.0 to 3.0.0: renames hitFeedback.audioByDevice to hitFeedback.secondCueByDevice (accepting audio or haptic confirmation per device) and adds profile.secondCueMinDevices (owner sets len(inputDevices) when every device has audio or haptics, or 0 for an explicitly visual-only or muted build); list-length mismatches on hitFeedback.visualByDevice, hitFeedback.secondCueByDevice and targeting.hitRates now act as tier-u range guards so partial lists grade U instead of scoring above missing evidence. Older packs must rename hitFeedback.audioByDevice to hitFeedback.secondCueByDevice and add profile.secondCueMinDevices.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:1c3cce68a5e6aa851830f8f2a4b0283a51839cd2d63f89164675b54a688155cb` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 blocks.
- Evidence: Input traces, matched feedback captures and simulation replays from the build under review.

## Approved profiles

- **no-aiming**: The game has no aimed, selected or steered input to compare with intent. Select only after the owner approves it, before scoring. Weights: control-intent:1 = 20, control-intent:2 = 0.
- **no-hazards**: Nothing in the game can hurt the player or make them fail from off screen. Select only after the owner approves it, before scoring. Weights: camera-comfort:1 = 0, camera-comfort:2 = 20.
- **offline-only**: The game has no online or predicted simulation path to compare, so parity:1 reads N/A while parity:2 takes 20 points and still scores offline FX-to-simulation timing parity. Select only after the owner approves it, before scoring. Weights: parity:1 = 0, parity:2 = 20.
- **no-held-input**: The game has no buffered or held input actions. Select only after the owner approves it, before scoring. Weights: response:1 = 20, response:2 = 0.
- **no-ready-cue**: Nothing in the game enters a cooldown or becomes ready again. Select only after the owner approves it, before scoring. Weights: readable-feedback:1 = 20, readable-feedback:2 = 0.
- **no-motion-fx**: The game has no screen shake, flash or camera zoom motion effects to reduce. Select only after the owner approves it, before scoring. Weights: camera-comfort:1 = 20, camera-comfort:2 = 0.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `latency`: `runs`.
- `heldInput`: `bufferedPressHonored`.
- `hitFeedback`: `visualByDevice`.
- `readyCue`: `emitCounts`.
- `tasks`: `devices`.
- `targeting`: `errorP95`, `hitRates`.
- `camera`: `viewports`.
- `reducedMotion`: `promised`.
- `style`: `contractEffects`.

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Response | response:1 | Input-to-action latency sample | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line response:1 |
| Response | response:2 | Buffered and held input behaviour | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line response:2 |
| Readable feedback | readable-feedback:1 | Action feedback capture | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line readable-feedback:1 |
| Readable feedback | readable-feedback:2 | Ready-again cues | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line readable-feedback:2 |
| Control intent | control-intent:1 | Input task completion | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line control-intent:1 |
| Control intent | control-intent:2 | Input intent and targeting parity | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line control-intent:2 |
| Camera comfort | camera-comfort:1 | Camera framing and hazard warnings | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line camera-comfort:1 |
| Camera comfort | camera-comfort:2 | Reduced motion respected | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line camera-comfort:2 |
| Parity | parity:1 | Predicted and online simulation timing parity | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line parity:1 |
| Parity | parity:2 | Offline simulation parity and contracted style effects | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line parity:2 |

## Level anchors

### response:1 Input-to-action latency sample

- **0**: Not emitted by this automated line; missing coverage scores U, missing devices or runs or too few samples give level 1, and exceeding a device budget gives level 2.
- **1**: A supported input device in profile.inputDevices was omitted, fewer runs than profile.latencyRunIds were recorded, or a deviceLatency receipt fails device, run, seed or profile.minLatencySamples.
- **2**: All supported devices and runs have enough samples, but at least one deviceLatency run has p95 latency above its device budget (case.maxP95Ms).
- **3**: Not emitted by this automated line; passing coverage, sample size and p95 latency checks gives level 4.
- **4**: Input response p95 meets each device budget (case.maxP95Ms) across every supported device and every run in profile.latencyRunIds, with at least profile.minLatencySamples per run.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Record independent runs for every input listed in profile.inputDevices (list only devices you can capture), each with at least profile.minLatencySamples observations. Compare each run p95 against that device budget (case.maxP95Ms).

Match each case in `profile.cases.deviceLatency` with one row in `receipts.deviceLatency` by id. Each row needs liveSha and a capture artifact ID. Required fields are device (text), run (text), seed (text), samples (positive), latencyMs (samples).

Cover every combination of device from profile.inputDevices, run from profile.latencyRunIds.

Compute `p95Ms` using `p95(latencyMs)`.

Compute `sampleCount` using `length(latencyMs)`.

- `device == case.device` caps the line at 1 on failure.
- `run == case.run` caps the line at 1 on failure.
- `seed == case.seed` caps the line at 1 on failure.
- `p95Ms <= case.maxP95Ms` caps the line at 2 on failure.
- `samples == row.sampleCount` caps the line at 1 on failure.
- `sampleCount >= profile.minLatencySamples` caps the line at 1 on failure.

### response:2 Buffered and held input behaviour

- **0**: A buffered press is dropped (countFalse(heldInput.bufferedPressHonored) > 0).
- **1**: Buffered presses work, but held input behaves differently between online and offline modes (heldInput.onlineMatchesOffline is false).
- **2**: Buffered presses and mode parity pass, but held-input cadence drift exceeds profile.heldInputMaxDeltaPct.
- **3**: Not emitted by this automated line; passing buffered press, mode parity and cadence checks gives level 4.
- **4**: Every buffered press is honoured and held input matches across modes within profile.heldInputMaxDeltaPct.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### readable-feedback:1 Action feedback capture

- **0**: The visual action confirmation cue is missing on a supported device (countFalse(hitFeedback.visualByDevice) > 0).
- **1**: Visual cues are present, but fewer than profile.secondCueMinDevices supported devices deliver a second (audio or haptic) confirmation cue in hitFeedback.secondCueByDevice.
- **2**: Visual and required second cues are present, but action-to-cue latency (milliseconds from when the action takes effect to first confirmation cue in hitFeedback.cueLatencyMs) exceeds profile.feedbackCueMaxMs.
- **3**: Not emitted by this automated line; passing visual, second-cue and action-to-cue latency checks gives level 4.
- **4**: Visual confirmation cues appear on every supported device, at least profile.secondCueMinDevices devices deliver an audio or haptic second cue, and the first cue arrives within profile.feedbackCueMaxMs after the action takes effect.
- **U**: UNMEASURED: required evidence missing, stale, wrong build, list length mismatch against profile.inputDevices, or profile.secondCueMinDevices outside 0..len(profile.inputDevices). Earns 0 points, never filed as a defect.

### readable-feedback:2 Ready-again cues

- **0**: A ready-again event emits zero cues (countLt(readyCue.emitCounts, 1) > 0 or a readyEmissions receipt records emits == 0).
- **1**: Not emitted by this automated line; missed ready cues give level 0 and duplicate ready cues give level 2.
- **2**: Every ready event fired at least once, but at least one ready event fired more than once (readyCue.emitCounts > 1 or a readyEmissions receipt records emits > 1).
- **3**: Not emitted by this automated line; emitting exactly once on every traced ready event gives level 4.
- **4**: Every ready-again event (cooldown done, turn start, crop ready) emits its configured cue exactly once, traced to file and line in readyEmissions.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Identify the emitting caller and count once per traced ready event.

Match each case in `profile.cases.readyEmissions` with one row in `receipts.readyEmissions` by id. Each row needs liveSha and a trace artifact ID. Required fields are caller (text), sourceLine (positive), emits (count).

The row count must match `metrics.readyCue.emitCounts`.

- `emits >= 1` caps the line at 0 on failure.
- `emits <= 1` caps the line at 2 on failure.

### control-intent:1 Input task completion

- **0**: Not emitted by this automated line; missing devices or failed inputTasks receipts give level 1.
- **1**: A supported device in profile.inputDevices was omitted from tasks.devices, or an inputTasks receipt failed completion or identity.
- **2**: Not emitted by this automated line; missing devices or failed inputTasks receipts give level 1.
- **3**: Not emitted by this automated line; completing all inputTasks across every supported device gives level 4.
- **4**: The full profile task matrix completes across every supported input device and all inputTasks cases pass.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Capture the same profile task on each supported input.

Match each case in `profile.cases.inputTasks` with one row in `receipts.inputTasks` by id. Each row needs liveSha and a capture artifact ID. Required fields are device (text), task (text), completed (bool).

Cover every combination of device from profile.inputDevices, task from profile.journeyTasks.

- `device == case.device` caps the line at 1 on failure.
- `task == case.task` caps the line at 1 on failure.
- `completed == true` caps the line at 1 on failure.

### control-intent:2 Input intent and targeting parity

- **0**: Aimed, selected or steered input misses its target beyond profile.targetingErrorP95Max in profile.targetingErrorUnit (max(targeting.errorP95)).
- **1**: Targeting accuracy passes, but one or more devices in profile.targetingDevices were omitted from targeting.devices.
- **2**: Targeting accuracy and device coverage pass, but assist or no-assist rules are undocumented (targeting.assistDocumented is false) or target-acquisition rate spread across targeting.hitRates exceeds profile.assistParityTolerance.
- **3**: Not emitted by this automated line; passing accuracy, documentation and targeting parity gives level 4.
- **4**: Aimed, selected or steered input stays within profile.targetingErrorP95Max (in profile.targetingErrorUnit: deg, px, dp, pt, tiles or pct) on every device, assist or no-assist rules are documented, and measured target-acquisition rates in targeting.hitRates stay within profile.assistParityTolerance across all profile.targetingDevices.
- **U**: UNMEASURED: required evidence missing, stale, wrong build, targeting.hitRates length mismatch against profile.targetingDevices, or unsupported targetingErrorUnit. Earns 0 points, never filed as a defect.

### camera-comfort:1 Camera framing and hazard warnings

- **0**: An off-screen hazard hurts or fails the player without a prior on-screen indicator or audio warning cue (camera.unwarnedOffscreenHazards > 0).
- **1**: Zero unwarned off-screen hazard hits occurred, but one or more viewports in profile.viewports were not captured (camera.viewports).
- **2**: All viewports were captured with zero unwarned off-screen hits, but edge hazard visibility ratio falls below profile.edgeHazardVisibleMin.
- **3**: Not emitted by this automated line; passing unwarned-hazard, viewport coverage and edge-visibility checks gives level 4.
- **4**: Zero off-screen hazards hurt or fail the player without a prior on-screen or audio warning cue, and edge hazards stay visible at or above profile.edgeHazardVisibleMin across every viewport in the game profile.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### camera-comfort:2 Reduced motion respected

- **0**: One or more promised reduced-motion effects in reducedMotion.promised were not applied (missing(reducedMotion.applied, reducedMotion.promised) > 0).
- **1**: Not emitted by this automated line; an unapplied reduction gives level 0 and excess camera shake gives level 2.
- **2**: Every promised reduction is applied, but residual camera shake (reducedMotion.shakePxWhenReduced) exceeds profile.reducedMotionShakeMaxPx.
- **3**: Not emitted by this automated line; applying every promised reduction within the shake cap gives level 4.
- **4**: Every promised reduced-motion reduction (shake, flash, zoom) is applied in a paired capture and camera shake stays within profile.reducedMotionShakeMaxPx.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### parity:1 Predicted and online simulation timing parity

- **0**: Presentation-only feedback effects alter the predicted simulation digest (simTiming.predictedWithFx != simTiming.predictedNoFx), or a pairedTiming receipt shows onHash != offHash.
- **1**: Simulation hashes match, but a pairedTiming receipt fails device, seed, run or tick-count comparability.
- **2**: Not emitted by this automated line; hash divergence gives level 0 and incomparable replay pairs give level 1.
- **3**: Not emitted by this automated line; identical hashes across comparable predicted replay traces give level 4.
- **4**: Presentation feedback effects never change simulation timing in predicted or online paths on comparable same-seed traces (contracted simulation-time effects such as gameplay hitstop stay on in both traces of a pair).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Compare equal-length traces from the same build, seed, device, predicted simulation path and input replay with presentation feedback effects on and off. Effects on the design contract that intentionally alter simulation time (such as gameplay hitstop) stay on in both traces of a pair.

Match each case in `profile.cases.pairedTiming` with one row in `receipts.pairedTiming` by id. Each row needs liveSha and a trace artifact ID. Required fields are device (text), onSeed (text), offSeed (text), onRun (text), offRun (text), onTicks (positive), offTicks (positive), offArtifact (artifact:trace), onHash (sha256), offHash (sha256).

- `device == case.device` caps the line at 1 on failure.
- `onSeed == case.seed` caps the line at 1 on failure.
- `offSeed == row.onSeed` caps the line at 1 on failure.
- `onRun == row.offRun` caps the line at 1 on failure.
- `onTicks == row.offTicks` caps the line at 1 on failure.
- `onHash == row.offHash` caps the line at 0 on failure.

### parity:2 Offline simulation parity and contracted style effects

- **0**: No written owner design contract exists (style.designContractPresent is false), or presentation-only feedback effects alter the offline simulation digest (style.offlineWithFx != style.offlineNoFx).
- **1**: Offline simulation hashes match and a design contract exists, but one or more contracted style effects in style.contractEffects were not observed in build captures (style.observedEffects).
- **2**: Offline simulation hashes match and every contracted style effect was observed, but an uncontracted or out-of-spec style effect appeared in captures (style.outOfContractEffects > 0).
- **3**: Not emitted by this automated line; matching offline simulation hashes plus observing every contracted style effect with zero out-of-contract effects gives level 4.
- **4**: Offline same-seed simulation hashes stay identical with presentation-only effects on and off (keeping contracted simulation-time effects such as gameplay hitstop on in both runs), the owner's written design contract is present, every contracted style effect (or ["none"] when zero style effects are contracted) is observed in captures, and zero out-of-contract effects appear.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
