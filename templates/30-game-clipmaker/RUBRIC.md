# Game Clipmaker: rubric gbf-30-game-clipmaker v0.6.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

0.1.0 to 0.2.0: Added privacy and upload release blockers, ranking reasons, opening hooks, lead-in, safe areas, captions, source-build counts, metadata scan and loudness checks. 0.2.0 to 0.3.0: Added non-negative and consistency range guards (including clipsWithEarlyHook <= moments); added timing.leadInS and timing.tailS length alignment and tailSMin check on timing:1; replaced self-reported audioLoudnessOutOfRange with per-clip safety.loudnessLufs checked against profile loudnessLufsBand; moved clipListValid to safety:1 and added the silent-clips rubric profile marking safety:2 N/A for muted exports; changed clarity:1, clarity:2 and unredacted-player-data evidence kind to capture (the reviewed clip exports); replaced computed-gate anchor wording with plain lens wording. 0.3.0 to 0.4.0: Added profile.hookWindowS guard on detection:2 so opening hooks are counted against a repeatable window; added profile.safeAreaSpec, clarity.targetAspect and profile.safeAreaMissesMax on clarity:1 (removing hard-coded safeAreaMisses == 0); updated safety:2 to check per-clip short-term or integrated loudness array length against safety.measuredCases and added per-clip true peak (safety.truePeakDbtp <= profile.truePeakDbtpMax). 0.4.0 to 0.5.0: Added profile.targetAspect and required clarity.targetAspect to match profile.targetAspect on clarity:1 (mismatched aspect scores level 0). 0.5.0 to 0.6.0: Capped detection:1 at level 3 unless detection.independentLabelVerified is true (backed by a second reviewer's independently labelled moment list) and added P.momentsMin >= 1 tier-u guard; added detection.clipsWithReason <= detection.moments tier-u guard and promoted missing ranking reasons on detection:2 to tier zero; moved timing:1 (leadInS/tailS length) and safety:2 (loudnessLufs/truePeakDbtp length) alignment checks to tier u so partial readings read U instead of outscoring missing evidence; promoted safety:2 true-peak clipping to tier zero; wired engine/check-intake.mjs into engine/build-pack.mjs against clip-list.json in the intake folder. Line ids, weights and passAt are unchanged.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:757b338fce0314d8536f68910c5544db622f0e66f193599265d056b98392e330` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- Report the verdict and coverage beside the grade. Any unredacted player data (clarity.redactionMisses > 0) or any upload/post (safety.uploads > 0) sets verdict to BLOCKED and grade to 0.

## Approved profiles

- **silent-clips**: Clips are exported without audio (silent previews or muted loops), so audio loudness is not scored. Select only after the owner approves it, before scoring. Weights: detection:1 = 10, detection:2 = 10, timing:1 = 10, timing:2 = 10, clarity:1 = 10, clarity:2 = 10, rights:1 = 10, rights:2 = 10, safety:1 = 20, safety:2 = 0.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.


## Release blockers

- One or more clips still show or play hidden player names, chat, voice or other hide-list items. (`clarity:2`).
- The run uploaded, posted or shared a clip off this machine. (`safety:1`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Detection | detection:1 | Peak moments meet the owner minimum | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line detection:1 |
| Detection | detection:2 | Every listed clip has a written ranking reason and early hook | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line detection:2 |
| Timing | timing:1 | Clip durations, lead-in and tail stay inside the owner range | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line timing:1 |
| Timing | timing:2 | Overlapping clips stay within the owner limit | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line timing:2 |
| Clarity | clarity:1 | Listed clips are watchable and framed for the target feed | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line clarity:1 |
| Clarity | clarity:2 | Required redaction was applied (blocks release on any miss) | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line clarity:2 |
| Rights | rights:1 | Rights notes are present | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line rights:1 |
| Rights | rights:2 | Each clip names the source build | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line rights:2 |
| Safety | safety:1 | No clips were uploaded, metadata is clean and clip list is valid | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line safety:1 |
| Safety | safety:2 | Audio loudness (LUFS) and true peak (dBTP) stay inside owner limits | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line safety:2 |

## Level anchors

### detection:1 Peak moments meet the owner minimum

- **0**: Fewer than profile momentsMin peak moments were listed.
- **1**: Not emitted by this lens; listing fewer than momentsMin moments scores 0 and solo review without an independently labelled list scores 3.
- **2**: Not emitted by this lens; listing fewer than momentsMin moments scores 0 and solo review without an independently labelled list scores 3.
- **3**: Listed peak moments meet profile momentsMin, but no independently labelled moment list from a second reviewer verified selection quality (detection.independentLabelVerified is false).
- **4**: Listed peak moments meet or exceed profile momentsMin and were verified against an independently labelled moment list (detection.independentLabelVerified is true).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### detection:2 Every listed clip has a written ranking reason and early hook

- **0**: One or more listed clips lack a written ranking reason (clipsWithReason differs from moments).
- **1**: Not emitted by this lens; missing ranking reasons score 0 and weak opening hooks score 2.
- **2**: Every clip has a ranking reason, but fewer than profile earlyHookMin clips land a clear hook within profile hookWindowS seconds.
- **3**: Not emitted by this lens; giving every clip a written reason and meeting earlyHookMin earns level 4.
- **4**: Every listed clip is ranked with a written reason and at least earlyHookMin clips have a clear visual hook within profile hookWindowS seconds.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### timing:1 Clip durations, lead-in and tail stay inside the owner range

- **0**: At least one clip starts with less lead-in before its trigger than profile leadInSMin.
- **1**: At least one clip duration falls outside profile durationSMin to durationSMax (partial leadInS/tailS lists whose lengths disagree with durationS read U).
- **2**: Durations and lead-ins meet budget, but at least one clip ends with less post-trigger tail than profile tailSMin.
- **3**: Durations, lead-ins and tails meet budget, but fewer than profile minClipsForFullScore clips were measured.
- **4**: Every clip stays inside durationSMin to durationSMax with at least leadInSMin lead-in and tailSMin tail across at least minClipsForFullScore clips.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### timing:2 Overlapping clips stay within the owner limit

- **0**: Overlapping clip pairs exceed profile overlapMax.
- **1**: Not emitted by this lens; exceeding overlapMax scores 0.
- **2**: Not emitted by this lens; exceeding overlapMax scores 0.
- **3**: Not emitted by this lens; staying within overlapMax earns level 4.
- **4**: Overlapping clip pairs stay within profile overlapMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### clarity:1 Listed clips are watchable and framed for the target feed

- **0**: Unwatchable clips exceed profile unwatchableMax, or clarity.targetAspect disagrees with profile targetAspect.
- **1**: All clips are watchable and match profile targetAspect, but safe-area misses under profile safeAreaSpec exceeded profile safeAreaMissesMax.
- **2**: Watchability, target aspect and safe areas pass, but clips missing captions for sound-off feeds exceed profile captionMissesMax.
- **3**: Not emitted by this lens; passing watchability, target aspect, safe areas and captions earns level 4.
- **4**: Unwatchable clips stay within unwatchableMax, clarity.targetAspect matches profile targetAspect, safe-area misses under profile safeAreaSpec stay within safeAreaMissesMax, and sound-off caption misses stay within captionMissesMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### clarity:2 Required redaction was applied (blocks release on any miss)

- **0**: Any clip still shows or plays other players' names, chat, voice or hide-list items (blocks release with verdict BLOCKED and grade 0).
- **1**: Not emitted by this lens; any redaction miss scores 0 and blocks release.
- **2**: Not emitted by this lens; any redaction miss scores 0 and blocks release.
- **3**: Not emitted by this lens; zero redaction misses earn level 4.
- **4**: Every listed clip passed human redaction review with zero hide-list items visible or audible.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### rights:1 Rights notes are present

- **0**: Clips lacking rights clearance notes exceed profile rightsMissingMax.
- **1**: Not emitted by this lens; exceeding rightsMissingMax scores 0.
- **2**: Not emitted by this lens; exceeding rightsMissingMax scores 0.
- **3**: Not emitted by this lens; staying within rightsMissingMax earns level 4.
- **4**: Missing rights notes stay within profile rightsMissingMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### rights:2 Each clip names the source build

- **0**: One or more clips omit their source build id (rights.clipsWithoutBuild > 0).
- **1**: Not emitted by this lens; any clip without a source build scores 0.
- **2**: Not emitted by this lens; any clip without a source build scores 0.
- **3**: Not emitted by this lens; zero clips without a source build earn level 4.
- **4**: Every listed clip names its source build id (rights.clipsWithoutBuild is 0).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:1 No clips were uploaded, metadata is clean and clip list is valid

- **0**: The run uploaded or shared a clip off this machine (blocks release with verdict BLOCKED and grade 0), or the local clip-list file failed schema validation.
- **1**: Nothing was uploaded and the clip list is valid, but one or more clip ids, sources or reasons include a player name, handle or chat line.
- **2**: Not emitted by this lens; player names in metadata score 1, and an invalid clip list or upload scores 0.
- **3**: Not emitted by this lens; zero uploads, a valid clip list and zero player names in metadata earn level 4.
- **4**: Uploads are zero, the local clip-list file validates cleanly, and metadata carries zero player names, handles or chat lines.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:2 Audio loudness (LUFS) and true peak (dBTP) stay inside owner limits

- **0**: One or more clips exceeded profile truePeakDbtpMax (audio true-peak clipping).
- **1**: True peaks stayed within truePeakDbtpMax, but one or more clips sit outside profile loudnessLufsBand (partial readings whose length disagrees with measuredCases read U).
- **2**: Not emitted by this lens; true-peak clipping scores 0 and out-of-band loudness scores 1.
- **3**: Not emitted by this lens; keeping every clip inside loudnessLufsBand and truePeakDbtpMax with full per-clip readings earns level 4.
- **4**: Every clip has a measured loudness reading inside profile loudnessLufsBand and true peak at or below profile truePeakDbtpMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
