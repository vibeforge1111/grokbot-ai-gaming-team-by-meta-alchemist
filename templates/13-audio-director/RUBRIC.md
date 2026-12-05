# Sound Effects and Adaptive Music Director: rubric gbf-13-audio-director v1.8.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.0.0 to 1.1.0: anchors made game-agnostic (constants live in the game profile), lens gates added; ids, weights and passAt unchanged; 1.1.0 to 1.1.1: gameProfile generalized to your-game-profile for the public kit and hash recomputed with the documented kit algorithm (spec/RUBRIC_HASH.md); ids, weights, anchors and passAt unchanged; 1.1.1 to 1.1.2: Updated the public source note. Scoring rules and pack fields are unchanged. 1.1.2 to 1.1.3: Evidence descriptions and fixture working directories now refer to the distributed kit. 1.1.3 to 1.1.4: Empty samples and zero case counts earn U. Computed lines require the declared evidence type. 1.1.4 to 1.1.5: Adds per-transition, voice stress and timed caption receipts with device and mix budgets. 1.1.5 to 1.2.0: Line, pillar and anchor wording made genre-neutral (ids, weights, conditions and pass marks unchanged); adds owner-selected not-applicable profiles no-music, no-spoken-lines, no-spatial-audio. 1.2.0 to 1.3.0: Evidence pack names made genre-neutral (maxFirstTapHandlerMs to maxFirstInputHandlerMs; firstTapHandlerMs to firstInputHandlerMs; announcerLines to spokenLines; leakedNodesAfter10Matches to leakedNodesAfterRepeatedSessions; autoplayBlockedHandled to startBlockedHandled). Scoring, weights, conditions and pass marks unchanged; rename these fields in packs made for 1.2.0. 1.3.0 to 1.4.0: Removes mandatory ducking from music-and-mix:1 and transitions receipts (ducking moves to the optional music-ducking growth check for games that design sidechain ducking); renames space-and-variety:1 to Spatial direction identification and space-and-variety:2 to Same-cue repeat rate; drops unmeasured warm bytes from load-and-start:1 anchor; adds owner-selected profile no-input-unlock for native builds; writes concrete per-line anchors 0 to 4 and tightens condition tiers. 1.4.0 to 1.5.0: Derives absolute gainJumpDb from gainBeforeDb and gainAfterDb in transitions receipts so both positive jumps and sudden drops are caught; adds essentialStolen == 0 (cap 0) to voiceStress receipts so essential gameplay cues are never stolen; adds variety.maxIdenticalConsecutive <= profile.maxIdenticalConsecutive to space-and-variety:2 (renamed Same-cue repeat rate and sample variety); adds tier-u range guards across computed lines; labels every anchor that a computed lens cannot emit. Ids, weights and passAt are unchanged. 1.5.0 to 1.6.0: Makes wrong audioDevice, unobserved music states and non-fresh loudness recordings return U (tier-u validity guards) instead of measured defects; renames music-and-mix:2 to Essential cues stand out in the busiest mix; changes transitions scheduleErrorMs to absdiff(actualStartMs, scheduledMs) and adds per-case expectedGainChangeDb (deriving gainChangeDb and gainJumpErrorDb against profile.maxGainJumpDb) so fractional/early timing and intentional loudness shifts work cleanly; changes captionEvents offsetMs to absdiff(captionMs, utteranceMs) and upgrades missing captions (captionedMatching == spokenLines) to zero tier; adds profile.directionChoices, profile.hardSpatialDirectionLow (zero tier) and profile.hardCueSeparationDb (zero tier) so spatial trials record chance rate and both space-and-variety:1 and music-and-mix:2 distinguish partial degradation (level 2) from severe failure (level 0). 1.6.0 to 1.7.0: Moves required music states to profile.musicStates (replacing pack-declared music.statesSpecified); adds profile.hardColdAudioBytes and profile.hardTruePeakDb (level 0 ceilings) beside maxColdAudioBytes and maxTruePeakDb (level 2 budgets); adds profile.minLoudnessWindowS and loudness.recordingDurationS to enforce representative loudness recording length; adds profile.leakSessions and lifecycle.sessionsTested to replace the fixed ten-session leak rule; adds engine/check-intake.mjs to refuse non-stress or mismatched receipt rows before sealing. 1.7.0 to 1.8.0: Adds profile.hardFirstInputHandlerMs (load-and-start:2), profile.hardVoiceCap (loudness-and-voices:2) and profile.hardSameCuePerSecond (space-and-variety:2) so soft breaches cap at level 2 and severe breaches drop to level 0 across all budget lines; moves coverage guards (missing music states on music-and-mix:1 at tier d, short loudness recording on loudness-and-voices:1 at tier h, too few leak sessions on voice-and-lifecycle:2 at tier h) out of tier u so partial coverage never hides measured failures on the same line; adds the optional feedback-latency growth check (latency.actionToSoundMs against profile.minLatencySamples, profile.maxActionToSoundMs and profile.hardActionToSoundMs) and latency.actionToSoundMs in sampleFields. Existing packs must add hardFirstInputHandlerMs, hardVoiceCap and hardSameCuePerSecond to profile.json (or omit a group to leave its line U). Ids, weights and passAt are unchanged.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:075dc3a6ccfc04cfd53919662075caf7f72b15cd4efb2ecc78232329a658c4bf` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 blocks.
- Evidence: Audio evidence includes asset and startup costs, mix measurements, voice usage and playback lifecycle.

## Approved profiles

- **no-input-unlock**: Native or console build whose audio initializes before player input, so browser first-input unlock latency does not apply. Select only after the owner approves it, before scoring. Weights: load-and-start:1 = 20, load-and-start:2 = 0.
- **no-music**: The game has no music system. Select only after the owner approves it, before scoring. Weights: music-and-mix:1 = 0, music-and-mix:2 = 20.
- **no-spoken-lines**: The game has no spoken lines. Select only after the owner approves it, before scoring. Weights: voice-and-lifecycle:1 = 0, voice-and-lifecycle:2 = 20.
- **no-spatial-audio**: The game has no positional or occluded sound. Select only after the owner approves it, before scoring. Weights: space-and-variety:1 = 0, space-and-variety:2 = 20.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `load`: `startLatencyMs`.
- `gesture`: `firstInputHandlerMs`.
- `music`: `statesObserved`.
- `mix`: `worstCaseRecordings`.
- `voices`: `peakVoices`.
- `spatial`: `directionTrials`.
- `captions`: `spokenLines`.
- `lifecycle`: `sessionsTested`.
- `micFallback`: `tested`.
- `ducking`: `triggerCases`.
- `latency`: `actionToSoundMs`.

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Load and start | load-and-start:1 | Load cost and asset streaming | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line load-and-start:1 |
| Load and start | load-and-start:2 | Audio start on first input | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line load-and-start:2 |
| Music and mix | music-and-mix:1 | Music system | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line music-and-mix:1 |
| Music and mix | music-and-mix:2 | Essential cues stand out in the busiest mix | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line music-and-mix:2 |
| Loudness and voices | loudness-and-voices:1 | Loudness and true-peak limiting | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line loudness-and-voices:1 |
| Loudness and voices | loudness-and-voices:2 | Active voice cap and stealing on the target device | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line loudness-and-voices:2 |
| Space and variety | space-and-variety:1 | Spatial direction identification | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line space-and-variety:1 |
| Space and variety | space-and-variety:2 | Same-cue repeat rate and sample variety | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line space-and-variety:2 |
| Voice and lifecycle | voice-and-lifecycle:1 | Spoken lines and captions | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line voice-and-lifecycle:1 |
| Voice and lifecycle | voice-and-lifecycle:2 | Lifecycle (mute, backgrounding, start rules, memory) | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line voice-and-lifecycle:2 |

## Level anchors

### load-and-start:1 Load cost and asset streaming

- **0**: Cold audio load bytes exceed profile.hardColdAudioBytes for the first playable session.
- **1**: Startup audio load fails major supported cases (not emitted by this lens; gate emits 0, 2 or 4).
- **2**: Cold audio bytes stay within profile.hardColdAudioBytes, but exceed profile.maxColdAudioBytes or p95 start latency exceeds profile.maxAudioStartMs.
- **3**: Cold audio bytes and p95 start latency meet profile budgets (not emitted by this lens; passing all conditions scores 4).
- **4**: Cold audio bytes stay within profile.maxColdAudioBytes and p95 start latency stays within profile.maxAudioStartMs.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### load-and-start:2 Audio start on first input

- **0**: First-input audio start p95 handler time exceeds profile.hardFirstInputHandlerMs on profile.audioDevice.
- **1**: First-input trace was captured on the wrong device instead of profile.audioDevice (not emitted by this lens; wrong device returns U).
- **2**: First-input handler p95 stays within profile.hardFirstInputHandlerMs, but exceeds profile.maxFirstInputHandlerMs on profile.audioDevice.
- **3**: First-input handler passes on profile.audioDevice (not emitted by this lens; passing all conditions scores 4).
- **4**: First-input handler p95 stays within profile.maxFirstInputHandlerMs on profile.audioDevice.
- **U**: UNMEASURED: required evidence missing, stale, wrong build or captured on the wrong device. Earns 0 points, never filed as a defect.

### music-and-mix:1 Music system

- **0**: At least one approved transition receipt played the wrong fromState or toState.
- **1**: At least one approved transition receipt exceeds profile.maxScheduleErrorMs or gain error profile.maxGainJumpDb relative to case.expectedGainChangeDb, or mismatches its declared case metadata (build-pack refuses mismatched expectedGainChangeDb on intake).
- **2**: Approved transition receipts pass, but one or more required states in profile.musicStates were not observed in music.statesObserved.
- **3**: All required music states in profile.musicStates and transition receipts pass (not emitted by this lens; passing all checks scores 4).
- **4**: Every music state in profile.musicStates is observed and all approved transitions receipts pass timing and expected gain-change budgets; stem count is not mandated.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Capture scheduledMs, actualStartMs, expectedGainChangeDb and RMS levels (gainBeforeDb, gainAfterDb) across each approved splice, including an interrupted fade. The engine derives scheduleErrorMs = absdiff(actualStartMs, scheduledMs), gainChangeDb = diff(gainAfterDb, gainBeforeDb) and gainJumpErrorDb = absdiff(gainChangeDb, expectedGainChangeDb).

Match each case in `profile.cases.transitions` with one row in `receipts.transitions` by id. Each row needs liveSha and a capture artifact ID. Required fields are fromState (text), toState (text), interruption (bool), scheduledMs (number), actualStartMs (number), expectedGainChangeDb (number), gainBeforeDb (number), gainAfterDb (number).

Compute `scheduleErrorMs` using `absdiff(actualStartMs, scheduledMs)`.

Compute `gainChangeDb` using `diff(gainAfterDb, gainBeforeDb)`.

Compute `gainJumpErrorDb` using `absdiff(gainChangeDb, expectedGainChangeDb)`.

- `fromState == case.fromState` caps the line at 0 on failure.
- `toState == case.toState` caps the line at 0 on failure.
- `interruption == case.interruption` caps the line at 1 on failure.
- `expectedGainChangeDb == case.expectedGainChangeDb` caps the line at 1 on failure.
- `scheduleErrorMs <= profile.maxScheduleErrorMs` caps the line at 1 on failure.
- `gainJumpErrorDb <= profile.maxGainJumpDb` caps the line at 1 on failure.

### music-and-mix:2 Essential cues stand out in the busiest mix

- **0**: At least one essential cue margin falls below profile.hardCueSeparationDb in worst-case stem or bus-metered recordings, burying the cue in the mix.
- **1**: Essential cues are frequently masked in dense mix captures (not emitted by this lens; gate emits 0, 2 or 4).
- **2**: Essential cues stay above profile.hardCueSeparationDb, but at least one falls below profile.minCueSeparationDb in worst-case recordings.
- **3**: Essential cues meet profile.minCueSeparationDb in worst-case recordings (not emitted by this lens; passing all conditions scores 4).
- **4**: Every essential cue stays at or above profile.minCueSeparationDb in the busiest representative recordings.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### loudness-and-voices:1 Loudness and true-peak limiting

- **0**: Measured true peak or a decoded mixedPeak burst exceeds profile.hardTruePeakDb.
- **1**: The loudness recording is shorter than profile.minLoudnessWindowS, or a mixedPeak burst did not overlap multiple cues (build-pack refuses simultaneous <= 1 on intake; non-fresh recordings return U).
- **2**: True peak stays within profile.hardTruePeakDb on a fresh recording of at least profile.minLoudnessWindowS seconds, but true peak exceeds profile.maxTruePeakDb or integrated LUFS drifts outside profile.targetLufs +/- profile.lufsTolerance.
- **3**: Integrated loudness and true peak meet profile targets on a fresh recording (not emitted by this lens; passing all checks scores 4).
- **4**: Integrated loudness and true peak from a fresh recording meeting profile.minLoudnessWindowS and every approved mixedPeak case stay within profile.maxTruePeakDb and profile.lufsTolerance.
- **U**: UNMEASURED: required evidence missing, stale, wrong build or not a fresh recording. Earns 0 points, never filed as a defect.

Decode the recorded output from a worst-case overlapping cue burst. Measure true peak with the declared meter and keep the recording.

Match each case in `profile.cases.mixedPeak` with one row in `receipts.mixedPeak` by id. Each row needs liveSha and a capture artifact ID. Required fields are meter (text), simultaneous (positive), truePeakDb (number).

- `simultaneous > 1` caps the line at 1 on failure.
- `truePeakDb <= profile.maxTruePeakDb` caps the line at 2 on failure.
- `truePeakDb <= profile.hardTruePeakDb` caps the line at 0 on failure.

### loudness-and-voices:2 Active voice cap and stealing on the target device

- **0**: Peak active voices exceed profile.hardVoiceCap on the target device, or a voiceStress burst steals an essential gameplay cue.
- **1**: A voiceStress receipt exceeded cap, left voices active after stop, or did not exercise the cap (build-pack refuses non-stress setups on intake; wrong device returns U).
- **2**: Peak active voices stay within profile.hardVoiceCap on profile.audioDevice and stress stealing passes, but peak voices exceed profile.voiceCap.
- **3**: Peak active voices and stress stealing meet profile.voiceCap on profile.audioDevice (not emitted by this lens; passing all checks scores 4).
- **4**: Peak active voices stay within profile.voiceCap on profile.audioDevice and every approved voiceStress case steals non-essential voices cleanly with zero essential cues stolen and zero active voices after stop.
- **U**: UNMEASURED: required evidence missing, stale, wrong build or traced on the wrong device. Earns 0 points, never filed as a defect.

Trigger overlapping cues beyond the cap while playing essential gameplay cues. Record admitted, stolen, essential cues stolen and remaining voices from the mixer trace.

Match each case in `profile.cases.voiceStress` with one row in `receipts.voiceStress` by id. Each row needs liveSha and a trace artifact ID. Required fields are attempted (positive), cap (positive), peak (positive), stolen (count), essentialStolen (count), activeAfterStop (count).

- `cap == profile.voiceCap` caps the line at 1 on failure.
- `attempted > row.cap` caps the line at 1 on failure.
- `peak <= row.cap` caps the line at 1 on failure.
- `stolen > 0` caps the line at 1 on failure.
- `essentialStolen == 0` caps the line at 0 on failure.
- `activeAfterStop == 0` caps the line at 1 on failure.

### space-and-variety:1 Spatial direction identification

- **0**: Direction identification Wilson lower bound falls below profile.hardSpatialDirectionLow for profile.directionChoices response alternatives.
- **1**: Listeners frequently mislocate sound direction in trials (not emitted by this lens; gate emits 0, 2 or 4).
- **2**: Direction identification stays at or above profile.hardSpatialDirectionLow, but falls below profile.minSpatialDirectionLow.
- **3**: Direction identification lower bound meets profile.minSpatialDirectionLow (not emitted by this lens; passing all conditions scores 4).
- **4**: Direction identification Wilson lower bound meets or exceeds profile.minSpatialDirectionLow across profile.directionChoices response alternatives in listener trials.
- **U**: UNMEASURED: required evidence missing, stale, wrong build, mismatched directionChoices or thresholds at or below chance rate (1 / directionChoices). Earns 0 points, never filed as a defect.

### space-and-variety:2 Same-cue repeat rate and sample variety

- **0**: A single cue repeats faster than profile.hardSameCuePerSecond, creating a cue storm in recordings.
- **1**: Unthrottled cues repeat heavily in dense moments (not emitted by this lens; gate emits 0, 2 or 4).
- **2**: Retrigger rate stays within profile.hardSameCuePerSecond, but exceeds profile.maxSameCuePerSecond or identical samples play back-to-back beyond profile.maxIdenticalConsecutive.
- **3**: Repeat rate and consecutive sample variety meet profile limits (not emitted by this lens; passing all checks scores 4).
- **4**: Maximum same-cue repeats per second stay within profile.maxSameCuePerSecond and consecutive identical sample runs stay within profile.maxIdenticalConsecutive.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### voice-and-lifecycle:1 Spoken lines and captions

- **0**: One or more spoken lines lack matching captions (captions.captionedMatching differs from captions.spokenLines), or a traced utterance is paired with the wrong caption text.
- **1**: A caption cue mismatches its case (refused on intake by build-pack) or its derived onset offset exceeds profile.maxCaptionOffsetMs.
- **2**: Captions cover all spoken lines, with minor timing drift (not emitted by this lens; gate emits 0, 1 or 4).
- **3**: Every spoken line has a matching, on-time caption (not emitted by this lens; passing all checks scores 4).
- **4**: Captions match every spoken line event by event and all approved captionEvents cases pass within profile.maxCaptionOffsetMs.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Match each scheduled utterance (utteranceMs) to its displayed caption (captionMs) and text. The engine derives offsetMs = absdiff(captionMs, utteranceMs) so early, late and fractional-millisecond offsets are measured accurately.

Match each case in `profile.cases.captionEvents` with one row in `receipts.captionEvents` by id. Each row needs liveSha and a trace artifact ID. Required fields are cue (text), caption (text), utteranceMs (number), captionMs (number).

The row count must match `metrics.captions.spokenLines`.

Compute `offsetMs` using `absdiff(captionMs, utteranceMs)`.

- `cue == case.cue` caps the line at 1 on failure.
- `caption == case.caption` caps the line at 0 on failure.
- `offsetMs <= profile.maxCaptionOffsetMs` caps the line at 1 on failure.

### voice-and-lifecycle:2 Lifecycle (mute, backgrounding, start rules, memory)

- **0**: Audio does not recover after backgrounding or interruption.
- **1**: Audio recovers on resume, but the player's mute setting is not respected or fewer than profile.leakSessions sessions were tested.
- **2**: Resume and mute work across at least profile.leakSessions sessions, but blocked-start handling fails or audio nodes leak.
- **3**: Resume, mute, blocked-start recovery and session teardown all pass (not emitted by this lens; passing all checks scores 4).
- **4**: Audio starts, mutes, handles blocked start, resumes cleanly after backgrounding and leaks zero nodes across at least profile.leakSessions sessions.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
