# Trailer Director: rubric gbf-10-trailer-director v3.0.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

2.0.0 to 3.0.0: stops double-scoring loudness and true peak by moving per-cut loudness and true-peak receipt checks out of technical-export:1 decodedCuts into accessible-delivery:2 cutLoudness (technical-export:1 now covers video/container format, length, decode and AV sync only, while accessible-delivery:2 owns all loudness and true-peak checks); upgrades composition:1 from a single cropFraming.cut string to profile.cropCuts, cropFraming.cutsChecked and per-crop cropChecks receipts so every non-wide delivery cut (9:16, 1:1, 4:5) is framing-checked.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:6933048d3d849c09abecc9254d8b88fe828e643f81e69daeaf327f0631423d9e` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or a measured release blocker blocks release with grade 0.
- Evidence: Source recordings, an edit list, decoded exports, safe-area checks and caption tracks from the reviewed cut.

## Approved profiles

- **wide-only**: The trailer or devlog ships in wide format only, with no cropped cut. Select only after the owner approves it, before scoring. Weights: composition:1 = 0, composition:2 = 20.
- **no-captions-needed**: The cut has no speech, narration or essential non-visual audio cues to caption. Select only after the owner approves it, before scoring. Weights: accessible-delivery:1 = 0, accessible-delivery:2 = 20.
- **no-music**: The cut contains no music tracks, so the unlicensed-music release blocker does not apply (all line weights stay unchanged). Select only after the owner approves it, before scoring. Weights: technical-export:1 = 10.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `shots`: `total`.
- `claims`: `claimsMade`.
- `edl`: `decisionsRecorded`.
- `cropFraming`: `shots`.
- `redaction`: `framesScanned`, `totalFrames`.
- `safeAreas`: `cutsChecked`.
- `recovery`: `interruptionsInjected`.
- `captions`: `totalCues`.
- `licensing`: `tracks`.

## Release blockers

- unlicensed-music: The cut uses an unlicensed music track (licensing.licensedTracks != licensing.tracks). Clear or replace every track before release. (`technical-export:1`).
- unredacted-sensitive: Unredacted player names or sensitive information appear in the exported cut (redaction.namesVisibleUnredacted > 0 or any finalReview channel hits > 0). (`composition:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Authentic gameplay | authentic-gameplay:1 | Build-bound shots | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line authentic-gameplay:1 |
| Authentic gameplay | authentic-gameplay:2 | No unavailable features implied | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line authentic-gameplay:2 |
| Readable story | readable-story:1 | Opening hook, end card and edit decisions | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line readable-story:1 |
| Readable story | readable-story:2 | Action readable in the main wide cut | 10 | 3 | capture | Judged |
| Composition | composition:1 | Action and essential UI kept in every approved crop | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line composition:1 |
| Composition | composition:2 | Sensitive information redacted | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line composition:2 |
| Technical export | technical-export:1 | Approved delivery cuts exported and decoded | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line technical-export:1 |
| Technical export | technical-export:2 | Safe areas and platform overlay clearance | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line technical-export:2 |
| Accessible delivery | accessible-delivery:1 | Captions | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line accessible-delivery:1 |
| Accessible delivery | accessible-delivery:2 | Sound check | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line accessible-delivery:2 |

## Level anchors

### authentic-gameplay:1 Build-bound shots

- **0**: A shot comes from an unapproved build or an older-build devlog comparison shot lacks an on-screen label (shots.unlabelledOlderBuildShots > 0 or non-comparison shots != shots.fromGradedBuild).
- **1**: Not emitted by this automated line; unapproved or unlabelled older-build shots give level 0 and unnamed shots give level 2.
- **2**: All shots match approved builds and labels, but at least one shot is not named in the pack (shots.namedInPack != shots.total).
- **3**: Not emitted by this automated line; binding every shot to the graded build (or an approved, on-screen-labelled comparison build for devlogs) and naming every shot gives level 4.
- **4**: Every shot is named in the pack and comes from the graded build (or, for a before-and-after devlog, is an approved comparison shot visibly labelled on screen as an earlier build).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### authentic-gameplay:2 No unavailable features implied

- **0**: A shot, caption or title implies gameplay or a feature absent from the build (claims.unavailableImplied > 0).
- **1**: Not emitted by this automated line; implying an unavailable feature gives level 0 and leaving any claim in claims.claimsMade unchecked gives level 2.
- **2**: No unavailable feature was flagged, but not every claim in the cut was checked (claims.claimsChecked != claims.claimsMade).
- **3**: Not emitted by this automated line; auditing every claim in claims.claimsMade with zero unavailable features implied gives level 4.
- **4**: Every claim made in the cut (claims.claimsChecked == claims.claimsMade) is audited against the build and none implies unavailable gameplay.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### readable-story:1 Opening hook, end card and edit decisions

- **0**: No source clip record exists (edl.sourceClipsRecorded is false).
- **1**: Source clips exist, but edit decisions are incomplete (edl.decisionsRecorded < shots.total) or an editDecisions receipt fails shot, expectedBuild, buildLabelVisible or frame-order checks.
- **2**: Edit decisions are complete, but the opening hook delays gameplay past profile.maxHookS (edl.firstGameplayS) or the end card omits required items in profile.endCardItems (edl.endCardHas).
- **3**: Not emitted by this automated line; passing hook timing, end-card items and all editDecisions receipts gives level 4.
- **4**: Real gameplay appears within profile.maxHookS, the end card includes every item in profile.endCardItems, and every approved editDecisions receipt passes.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Match each source shot and its owner-approved expectedBuild to its final edit decision on the same timeline. For devlog before-and-after comparison shots from an earlier build, set case.requireBuildLabel to true and verify the on-screen earlier-build label.

Match each case in `profile.cases.editDecisions` with one row in `receipts.editDecisions` by id. Each row needs liveSha and a static artifact ID. Required fields are shot (text), sourceBuild (text), buildLabelVisible (bool), sourceClip (artifact:capture), inFrame (count), outFrame (positive), decision (text).

The row count must match `metrics.shots.total`.

- `shot == case.shot` caps the line at 1 on failure.
- `sourceBuild == case.expectedBuild` caps the line at 1 on failure.
- `buildLabelVisible == case.requireBuildLabel` caps the line at 1 on failure.
- `outFrame > row.inFrame` caps the line at 1 on failure.

### readable-story:2 Action readable in the main wide cut

- **0**: A named reviewer judges the action unreadable at playback size in the main wide cut.
- **1**: Major moments or transitions lose the subject or cause and effect at playback size.
- **2**: Some moments read, but pacing or framing obscures key actions in the main wide cut.
- **3**: Subjects and intended action read clearly across the cut with only minor pacing blemishes (pass).
- **4**: Subjects, pacing and intended action read effortlessly at playback size throughout the main wide cut.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### composition:1 Action and essential UI kept in every approved crop

- **0**: A cropped cut loses an action point in at least one shot (cropFraming.shotsWithActionPoint != cropFraming.shots or a cropChecks receipt has shotsWithActionPoint != shots).
- **1**: One or more non-wide crops in profile.cropCuts were skipped (cropFraming.cutsChecked) or a cropChecks receipt fails cut or shot-count identity.
- **2**: Action points survive every crop, but essential UI context is lost in at least one cropped cut (cropFraming.hudContextKept or a cropChecks receipt hudContextKept is false).
- **3**: Not emitted by this automated line; keeping every action point and essential UI context across every cut in profile.cropCuts gives level 4.
- **4**: Every shot in every cropped cut listed in profile.cropCuts keeps its action point and essential UI context, and all cropChecks receipts pass (wide-only deliveries mark this N/A via wide-only).
- **U**: UNMEASURED: required evidence missing, stale, wrong build, or a crop in profile.cropCuts is absent from profile.deliveryCuts. Earns 0 points, never filed as a defect.

Verify framing for every non-wide cropped cut listed in profile.cropCuts (such as 9:16 vertical, 1:1 square or 4:5 portrait).

Match each case in `profile.cases.cropChecks` with one row in `receipts.cropChecks` by id. Each row needs liveSha and a capture artifact ID. Required fields are cut (text), shots (positive), shotsWithActionPoint (count), hudContextKept (bool).

Cover every combination of cut from profile.cropCuts.

- `cut == case.cut` caps the line at 1 on failure.
- `shots == case.shots` caps the line at 1 on failure.
- `shotsWithActionPoint == row.shots` caps the line at 0 on failure.
- `hudContextKept == true` caps the line at 2 on failure.

### composition:2 Sensitive information redacted

- **0**: A final cut contains a confirmed unredacted sensitive item (redaction.namesVisibleUnredacted > 0 or a finalReview receipt hits > 0; also blocks release).
- **1**: No hit was reported, but frame scanning was incomplete (redaction.framesScanned != redaction.totalFrames) or a finalReview receipt failed cut, channel or checkedUnits coverage.
- **2**: Not emitted by this automated line; unredacted sensitive items give level 0 (and block release) and incomplete scanning gives level 1.
- **3**: Not emitted by this automated line; full-frame scanning and clean finalReview receipts across every cut and channel give level 4.
- **4**: Every frame and review channel of every final cut is scanned with zero unredacted player names or sensitive items, and all finalReview receipts pass.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Review every final cut and channel, including audio, picture, captions, titles, filename and embedded metadata. Review the rendered file after packaging.

Match each case in `profile.cases.finalReview` with one row in `receipts.finalReview` by id. Each row needs liveSha and a capture artifact ID. Required fields are cut (text), channel (text), expectedUnits (positive), checkedUnits (positive), hits (count), reviewer (text), deliverable (artifact:capture).

Cover every combination of cut from profile.deliveryCuts, channel from profile.reviewChannels.

A confirmed failure on hits blocks release, including when another case is missing.

- `cut == case.cut` caps the line at 1 on failure.
- `channel == case.channel` caps the line at 1 on failure.
- `expectedUnits == case.expectedUnits` caps the line at 1 on failure.
- `checkedUnits == row.expectedUnits` caps the line at 1 on failure.
- `hits == 0` caps the line at 0 on failure.

### technical-export:1 Approved delivery cuts exported and decoded

- **0**: No real rendered export exists (exports.rendered is false).
- **1**: An export exists, but independent decoding failed (exports.independentDecodeOk is false) or a decodedCuts receipt failed width, height, fps or codec checks.
- **2**: Exports decode cleanly, but length exceeds profile.maxLengthS or a cut case.maxLengthS, or audio-video sync drift exceeds profile.maxAvSyncMs.
- **3**: Not emitted by this automated line; passing render, decode, length, sync and all decodedCuts cases gives level 4.
- **4**: Every approved delivery cut renders and decodes independently at its target width, height, fps, codec and per-cut maxLengthS, within profile.maxAvSyncMs.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Compare independent decoder output against each required delivery format, including dimensions, frame rate, encoding, per-cut length and rights artifact (loudness and true peak are checked under accessible-delivery:2 cutLoudness).

Match each case in `profile.cases.decodedCuts` with one row in `receipts.decodedCuts` by id. Each row needs liveSha and a capture artifact ID. Required fields are width (positive), height (positive), fps (number), codec (text), lengthS (number), decoder (text), rights (artifact:static).

Cover every combination of id from profile.deliveryCuts.

- `width == case.width` caps the line at 1 on failure.
- `height == case.height` caps the line at 1 on failure.
- `fps == case.fps` caps the line at 1 on failure.
- `codec == case.codec` caps the line at 1 on failure.
- `lengthS <= case.maxLengthS` caps the line at 2 on failure.

### technical-export:2 Safe areas and platform overlay clearance

- **0**: Captions, titles or essential UI are clipped outside safe areas in an exported cut (safeAreas.clippedCaptionsOrUi > 0).
- **1**: No clipped items were recorded, but one or more delivery cuts in profile.deliveryCuts were not checked (safeAreas.cutsChecked).
- **2**: All cuts were checked with no clipping, but captions or titles collide with destination platform buttons or overlays (safeAreas.platformOverlayCollisions > 0).
- **3**: Not emitted by this automated line; checking every delivery cut with zero clipping and zero platform overlay collisions gives level 4.
- **4**: Every delivery cut in profile.deliveryCuts keeps titles, captions and essential UI inside safe areas and clear of destination platform buttons.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### accessible-delivery:1 Captions

- **0**: Not emitted by this automated line; missing caption tracks or impossible caption counts read U, text or match-count mismatches give level 1, and cue timing offsets above case.maxOffsetMs below profile.minCaptionMatch give level 2.
- **1**: A captionAlignment receipt mismatches cue identity or caption text below profile.minCaptionMatch, or reported matches disagree with decoded cues.
- **2**: Decoded caption match rate falls below profile.minCaptionMatch or absolute cue timing offset (absdiff(captionMs, cueMs)) exceeds case.maxOffsetMs below the approved minimum.
- **3**: Every speech cue has a decoded observation and the measured match rate meets profile.minCaptionMatch, with at least one minor mismatch (pass).
- **4**: Decoded captions match speech and key sounds across every approved captionAlignment case (cuts with no speech or key sounds to caption mark this N/A via no-captions-needed).
- **U**: UNMEASURED: required evidence missing, stale, wrong build, or impossible caption counts. Earns 0 points, never filed as a defect.

Match each expected speech cue to the decoded caption track by ID and timestamps in milliseconds (captionMs and cueMs; offsetMs is derived as absdiff(captionMs, cueMs) so both early and late captions are measured).

Match each case in `profile.cases.captionAlignment` with one row in `receipts.captionAlignment` by id. Each row needs liveSha and a capture artifact ID. Required fields are cue (text), caption (text), captionMs (count), cueMs (count).

The row count must match `metrics.captions.totalCues`.

Compute `offsetMs` using `absdiff(captionMs, cueMs)`.

For caption and offsetMs, count matched cases against `metrics.captions.matchedCues`. A partial match at or above `profile.minCaptionMatch` earns level 3. Below that minimum, apply the listed failure caps.

- `cue == case.cue` caps the line at 1 on failure.
- `caption == case.caption` caps the line at 1 on failure.
- `offsetMs <= case.maxOffsetMs` caps the line at 2 on failure.

### accessible-delivery:2 Sound check

- **0**: Loudness was not measured on the decoded export file (sound.checkedOnDecodedFile is false).
- **1**: Decoded files were measured, but true peak (sound.truePeakDb or a cutLoudness receipt truePeakDb) exceeds its limit, or a cutLoudness targetLufs does not match profile.cases.cutLoudness.
- **2**: True peak passes, but integrated loudness (sound.integratedLufs or a cutLoudness receipt) is outside its target plus or minus tolerance.
- **3**: Not emitted by this automated line; measuring integrated loudness and true peak on every decoded delivery cut within profile bounds gives level 4.
- **4**: Integrated loudness and true peak are measured on every decoded delivery cut and stay within profile.targetLufs, profile.lufsTolerance, profile.maxTruePeakDb and every approved cutLoudness case.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Measure integrated loudness (LUFS) and true peak (dBTP) on every decoded delivery cut in profile.deliveryCuts (single authoritative loudness gate; not duplicated in technical-export:1).

Match each case in `profile.cases.cutLoudness` with one row in `receipts.cutLoudness` by id. Each row needs liveSha and a capture artifact ID. Required fields are integratedLufs (number), targetLufs (number), truePeakDb (number), decoder (text).

Cover every combination of id from profile.deliveryCuts.

Compute `lufsDelta` using `absdiff(integratedLufs, targetLufs)`.

- `targetLufs == case.targetLufs` caps the line at 1 on failure.
- `lufsDelta <= case.lufsTolerance` caps the line at 2 on failure.
- `truePeakDb <= case.maxTruePeakDb` caps the line at 1 on failure.
