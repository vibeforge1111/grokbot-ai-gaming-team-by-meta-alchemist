# Sound Effects and Adaptive Music Director: rubric gbf-13-audio-director v1.5.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.0.0 to 1.1.0: anchors made game-agnostic (constants live in the game profile), lens gates added; ids, weights and passAt unchanged; 1.1.0 to 1.1.1: gameProfile generalized to your-game-profile for the public kit and hash recomputed with the documented kit algorithm (spec/RUBRIC_HASH.md); ids, weights, anchors and passAt unchanged; 1.1.1 to 1.1.2: Updated the public source note. Scoring rules and pack fields are unchanged. 1.1.2 to 1.1.3: Evidence descriptions and fixture working directories now refer to the distributed kit. 1.1.3 to 1.1.4: Empty samples and zero case counts earn U. Computed lines require the declared evidence type. 1.1.4 to 1.1.5: Adds per-transition, voice stress and timed caption receipts with device and mix budgets. 1.1.5 to 1.2.0: Line, pillar and anchor wording made genre-neutral (ids, weights, conditions and pass marks unchanged); adds owner-selected not-applicable profiles no-music, no-spoken-lines, no-spatial-audio. 1.2.0 to 1.3.0: Evidence pack names made genre-neutral (maxFirstTapHandlerMs to maxFirstInputHandlerMs; firstTapHandlerMs to firstInputHandlerMs; announcerLines to spokenLines; leakedNodesAfter10Matches to leakedNodesAfterRepeatedSessions; autoplayBlockedHandled to startBlockedHandled). Scoring, weights, conditions and pass marks unchanged; rename these fields in packs made for 1.2.0. 1.3.0 to 1.4.0: Removes mandatory ducking from music-and-mix:1 and transitions receipts (ducking moves to the optional music-ducking growth check for games that design sidechain ducking); renames space-and-variety:1 to Spatial direction identification and space-and-variety:2 to Same-cue repeat rate; drops unmeasured warm bytes from load-and-start:1 anchor; adds owner-selected profile no-input-unlock for native builds; writes concrete per-line anchors 0 to 4 and tightens condition tiers. 1.4.0 to 1.5.0: Derives absolute gainJumpDb from gainBeforeDb and gainAfterDb in transitions receipts so both positive jumps and sudden drops are caught; adds essentialStolen == 0 (cap 0) to voiceStress receipts so essential gameplay cues are never stolen; adds variety.maxIdenticalConsecutive <= profile.maxIdenticalConsecutive to space-and-variety:2 (renamed Same-cue repeat rate and sample variety); adds tier-u range guards across computed lines; labels every anchor that a computed lens cannot emit. Ids, weights and passAt are unchanged.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Game profile: your-game-profile@1.0.0. Hash: `sha256:ede9752a123220f553b8e97540ae90b4a2692c09053a63e9c128e0d276952fe6`.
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
- `music`: `statesSpecified`.
- `mix`: `worstCaseRecordings`.
- `voices`: `peakVoices`.
- `spatial`: `directionTrials`.
- `captions`: `spokenLines`.
- `micFallback`: `tested`.
- `ducking`: `triggerCases`.

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Load and start | load-and-start:1 | Load cost and asset streaming | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line load-and-start:1 |
| Load and start | load-and-start:2 | Audio start on first input | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line load-and-start:2 |
| Music and mix | music-and-mix:1 | Music system | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line music-and-mix:1 |
| Music and mix | music-and-mix:2 | Mix and bus structure | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line music-and-mix:2 |
| Loudness and voices | loudness-and-voices:1 | Loudness and true-peak limiting | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line loudness-and-voices:1 |
| Loudness and voices | loudness-and-voices:2 | Active voice cap and stealing on the target device | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line loudness-and-voices:2 |
| Space and variety | space-and-variety:1 | Spatial direction identification | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line space-and-variety:1 |
| Space and variety | space-and-variety:2 | Same-cue repeat rate and sample variety | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line space-and-variety:2 |
| Voice and lifecycle | voice-and-lifecycle:1 | Spoken lines and captions | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line voice-and-lifecycle:1 |
| Voice and lifecycle | voice-and-lifecycle:2 | Lifecycle (mute, backgrounding, start rules, memory) | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line voice-and-lifecycle:2 |

## Level anchors

### load-and-start:1 Load cost and asset streaming

- **0**: Cold audio load bytes exceed profile.maxColdAudioBytes for the first playable session.
- **1**: Startup audio load fails major supported cases (not emitted by this lens; gate emits 0, 2 or 4).
- **2**: Cold audio bytes fit profile.maxColdAudioBytes, but p95 start latency exceeds profile.maxAudioStartMs.
- **3**: Cold audio bytes and p95 start latency meet profile budgets (not emitted by this lens; passing both scores 4).
- **4**: Cold audio bytes and p95 start latency stay within profile budgets.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### load-and-start:2 Audio start on first input

- **0**: First-input audio start p95 handler time exceeds profile.maxFirstInputHandlerMs.
- **1**: First-input trace was captured on the wrong device instead of profile.audioDevice.
- **2**: Common path unlocks audio, but edge cases exceed budget (not emitted by this lens; gate emits 0, 1 or 4).
- **3**: First-input handler passes on profile.audioDevice (not emitted by this lens; passing all conditions scores 4).
- **4**: First-input handler p95 stays within profile.maxFirstInputHandlerMs on profile.audioDevice.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### music-and-mix:1 Music system

- **0**: Music fails its state design or audio scheduling in captures (not emitted by this lens; gate emits 1, 2 or 4).
- **1**: At least one approved transition receipt exceeds profile.maxScheduleErrorMs or absolute gain jump profile.maxGainJumpDb, or mismatches its state or interruption flag.
- **2**: One or more states in music.statesSpecified were not observed in music.statesObserved.
- **3**: All specified music states and transition receipts pass (not emitted by this lens; passing all checks scores 4).
- **4**: Every designed music state is observed and all approved transitions receipts pass timing and absolute gain-jump budgets; stem count is not mandated.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Capture the scheduled beat, measured start and RMS level (dB) before and after the splice, including an interrupted fade. The engine derives the absolute gain jump.

Match each case in `profile.cases.transitions` with one row in `receipts.transitions` by id. Each row needs liveSha and a capture artifact ID. Required fields are fromState (text), toState (text), interruption (bool), scheduleErrorMs (count), gainBeforeDb (number), gainAfterDb (number).

Compute `gainJumpDb` using `absdiff(gainBeforeDb, gainAfterDb)`.

- `fromState == case.fromState` caps the line at 1 on failure.
- `toState == case.toState` caps the line at 1 on failure.
- `interruption == case.interruption` caps the line at 1 on failure.
- `scheduleErrorMs <= profile.maxScheduleErrorMs` caps the line at 1 on failure.
- `gainJumpDb <= profile.maxGainJumpDb` caps the line at 1 on failure.

### music-and-mix:2 Mix and bus structure

- **0**: At least one essential cue margin falls below profile.minCueSeparationDb in worst-case recordings.
- **1**: Essential cues are frequently masked in dense mix captures (not emitted by this lens; gate emits 0 or 4).
- **2**: Normal scenes separate cues, but busy recordings lose clarity (not emitted by this lens; gate emits 0 or 4).
- **3**: Essential cues meet profile.minCueSeparationDb in worst-case recordings (not emitted by this lens; passing the check scores 4).
- **4**: Every essential cue stays at or above profile.minCueSeparationDb in the busiest representative recordings.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### loudness-and-voices:1 Loudness and true-peak limiting

- **0**: Measured true peak or a decoded mixedPeak burst exceeds profile.maxTruePeakDb.
- **1**: Loudness was not taken from a fresh recording, or a mixedPeak burst did not overlap multiple cues.
- **2**: True peak stays within ceiling on a fresh recording, but integrated LUFS drifts outside profile.targetLufs +/- profile.lufsTolerance.
- **3**: Integrated loudness and true peak meet profile targets on a fresh recording (not emitted by this lens; passing all checks scores 4).
- **4**: Integrated loudness and true peak from a fresh recording and every approved mixedPeak case stay within profile limits.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Decode the recorded output from a worst-case overlapping cue burst. Measure true peak with the declared meter and keep the recording.

Match each case in `profile.cases.mixedPeak` with one row in `receipts.mixedPeak` by id. Each row needs liveSha and a capture artifact ID. Required fields are meter (text), simultaneous (positive), truePeakDb (number).

- `simultaneous > 1` caps the line at 1 on failure.
- `truePeakDb <= profile.maxTruePeakDb` caps the line at 0 on failure.

### loudness-and-voices:2 Active voice cap and stealing on the target device

- **0**: Peak active voices exceed profile.voiceCap on the target device, or a voiceStress burst steals an essential gameplay cue.
- **1**: Voices were traced on the wrong device instead of profile.audioDevice, or a voiceStress receipt failed stealing or teardown cleanup.
- **2**: Normal play stays within voiceCap, but stress bursts remain incomplete (not emitted by this lens; gate emits 0, 1 or 4).
- **3**: Peak active voices and stress stealing meet profile.voiceCap on profile.audioDevice (not emitted by this lens; passing all checks scores 4).
- **4**: Peak active voices stay within profile.voiceCap on profile.audioDevice and every approved voiceStress case steals non-essential voices cleanly with zero essential cues stolen and zero active voices after stop.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Trigger overlapping cues beyond the cap while playing essential gameplay cues. Record admitted, stolen, essential cues stolen and remaining voices from the mixer trace.

Match each case in `profile.cases.voiceStress` with one row in `receipts.voiceStress` by id. Each row needs liveSha and a trace artifact ID. Required fields are attempted (positive), cap (positive), peak (positive), stolen (count), essentialStolen (count), activeAfterStop (count).

- `cap == profile.voiceCap` caps the line at 1 on failure.
- `attempted > row.cap` caps the line at 1 on failure.
- `peak <= row.cap` caps the line at 1 on failure.
- `stolen > 0` caps the line at 1 on failure.
- `essentialStolen == 0` caps the line at 0 on failure.
- `activeAfterStop == 0` caps the line at 1 on failure.

### space-and-variety:1 Spatial direction identification

- **0**: Direction identification Wilson lower bound falls below profile.minSpatialDirectionLow.
- **1**: Listeners frequently mislocate sound direction in trials (not emitted by this lens; gate emits 0 or 4).
- **2**: Major angles read, but confidence bound stays below profile.minSpatialDirectionLow (not emitted by this lens; gate emits 0 or 4).
- **3**: Direction identification lower bound meets profile.minSpatialDirectionLow (not emitted by this lens; passing the check scores 4).
- **4**: Direction identification Wilson lower bound meets or exceeds profile.minSpatialDirectionLow in listener trials.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### space-and-variety:2 Same-cue repeat rate and sample variety

- **0**: A single cue repeats faster than profile.maxSameCuePerSecond, creating a cue storm in recordings.
- **1**: Unthrottled cues repeat heavily in dense moments (not emitted by this lens; gate emits 0, 2 or 4).
- **2**: Retrigger rate stays within profile.maxSameCuePerSecond, but identical samples play back-to-back beyond profile.maxIdenticalConsecutive.
- **3**: Repeat rate and consecutive sample variety meet profile limits (not emitted by this lens; passing both checks scores 4).
- **4**: Maximum same-cue repeats per second stay within profile.maxSameCuePerSecond and consecutive identical sample runs stay within profile.maxIdenticalConsecutive.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### voice-and-lifecycle:1 Spoken lines and captions

- **0**: A traced utterance is paired with the wrong caption text.
- **1**: A caption cue mismatches its case or arrives later than profile.maxCaptionOffsetMs.
- **2**: Some spoken lines lack matching captions (captions.captionedMatching differs from captions.spokenLines).
- **3**: Every spoken line has a matching, on-time caption (not emitted by this lens; passing all checks scores 4).
- **4**: Captions match every spoken line event by event and all approved captionEvents cases pass within profile.maxCaptionOffsetMs.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Match each scheduled utterance to its caption and measured absolute onset offset.

Match each case in `profile.cases.captionEvents` with one row in `receipts.captionEvents` by id. Each row needs liveSha and a trace artifact ID. Required fields are cue (text), caption (text), offsetMs (count).

The row count must match `metrics.captions.spokenLines`.

- `cue == case.cue` caps the line at 1 on failure.
- `caption == case.caption` caps the line at 0 on failure.
- `offsetMs <= profile.maxCaptionOffsetMs` caps the line at 1 on failure.

### voice-and-lifecycle:2 Lifecycle (mute, backgrounding, start rules, memory)

- **0**: Audio does not recover after backgrounding or interruption.
- **1**: Audio recovers on resume, but the player's mute setting is not respected.
- **2**: Resume and mute work, but blocked-start handling fails or audio nodes leak after repeated sessions.
- **3**: Resume, mute, blocked-start recovery and session teardown all pass (not emitted by this lens; passing all checks scores 4).
- **4**: Audio starts, mutes, handles blocked start, resumes cleanly after backgrounding and leaks zero nodes across repeated sessions.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
