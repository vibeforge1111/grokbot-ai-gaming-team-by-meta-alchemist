# Game Clipmaker: rubric gbf-30-game-clipmaker v0.2.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

0.1.0 to 0.2.0: Enforced privacy and local-only rules with release blockers unredacted-player-data (clarity.redactionMisses == 0) and unauthorized-upload (safety.uploads == 0) and removed redactionMissesMax and uploads from profile so misses cannot be waved through; replaced boolean detection.ranked with counts detection.clipsWithReason and detection.clipsWithEarlyHook; added lead-in check (timing.leadInS >= leadInSMin) and profile-driven minClipsForFullScore on timing:1; added profile-driven unwatchableMax plus aspect-ratio safeAreaMisses and sound-off captionMisses on clarity:1; replaced boolean rights.sourceBuildPresent with count rights.clipsWithoutBuild; replaced redundant header booleans on safety:2 with safety.clipListValid and safety.audioLoudnessOutOfRange plus safety.playerNamesInMetadata on safety:1; replaced boilerplate anchors with concrete line-specific anchors and level-0 failure tiers. Line ids, weights and passAt are unchanged.

- Scale: 100 points. Contribution: weight * level / 4.
- Game profile: your-game-profile@1.0.0. Hash: `sha256:a2320bd4c6eaa5f154ba9c3a7f4d7209ecc20e604f19f1377ba70b0fed01a9ce`.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- Report the verdict and coverage beside the grade. Any unredacted player data (clarity.redactionMisses > 0) or any upload/post (safety.uploads > 0) sets verdict to BLOCKED and grade to 0.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.


## Release blockers

- One or more clips still show or play hidden player names, chat, voice or other hide-list items. (`clarity:2`).
- The run uploaded, posted or shared a clip off this machine. (`safety:1`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Detection | detection:1 | Peak moments meet the owner minimum | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line detection:1 |
| Detection | detection:2 | Every listed clip has a written ranking reason and early hook | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line detection:2 |
| Timing | timing:1 | Clip durations and lead-in stay inside the owner range | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line timing:1 |
| Timing | timing:2 | Overlapping clips stay within the owner limit | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line timing:2 |
| Clarity | clarity:1 | Listed clips are watchable and framed for the target feed | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line clarity:1 |
| Clarity | clarity:2 | Required redaction was applied (blocks release on any miss) | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line clarity:2 |
| Rights | rights:1 | Rights notes are present | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line rights:1 |
| Rights | rights:2 | Each clip names the source build | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line rights:2 |
| Safety | safety:1 | No clips were uploaded and metadata carries no player names | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line safety:1 |
| Safety | safety:2 | Clip list is valid and audio loudness stays in target range | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line safety:2 |

## Level anchors

### detection:1 Peak moments meet the owner minimum

- **0**: Fewer than profile momentsMin peak moments were listed.
- **1**: Not produced by this computed gate; listing fewer than momentsMin moments scores 0.
- **2**: Not produced by this computed gate; listing fewer than momentsMin moments scores 0.
- **3**: Not produced by this computed gate; listing at least momentsMin moments earns level 4.
- **4**: Listed peak moments meet or exceed profile momentsMin.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### detection:2 Every listed clip has a written ranking reason and early hook

- **0**: Not produced by this computed gate; missing ranking reasons score 1 and weak opening hooks score 2.
- **1**: One or more listed clips lack a written ranking reason (clipsWithReason differs from moments).
- **2**: Every clip has a ranking reason, but fewer than profile earlyHookMin clips land a clear hook in the opening seconds.
- **3**: Not produced by this computed gate; giving every clip a written reason and meeting earlyHookMin earns level 4.
- **4**: Every listed clip is ranked with a written reason and at least earlyHookMin clips have a clear opening hook.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### timing:1 Clip durations and lead-in stay inside the owner range

- **0**: At least one clip starts with less lead-in before its trigger than profile leadInSMin.
- **1**: At least one clip duration falls outside profile durationSMin to durationSMax.
- **2**: Not produced by this computed gate; short lead-in scores 0, out-of-range duration scores 1 and short clip count scores 3.
- **3**: All durations and lead-ins meet budget, but fewer than profile minClipsForFullScore clips were measured.
- **4**: Every clip stays inside durationSMin to durationSMax with at least leadInSMin lead-in across at least minClipsForFullScore clips.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### timing:2 Overlapping clips stay within the owner limit

- **0**: Overlapping clip pairs exceed profile overlapMax.
- **1**: Not produced by this computed gate; exceeding overlapMax scores 0.
- **2**: Not produced by this computed gate; exceeding overlapMax scores 0.
- **3**: Not produced by this computed gate; staying within overlapMax earns level 4.
- **4**: Overlapping clip pairs stay within profile overlapMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### clarity:1 Listed clips are watchable and framed for the target feed

- **0**: Unwatchable clips exceed profile unwatchableMax.
- **1**: All clips are watchable, but at least one fails the target aspect-ratio and safe-area check (safeAreaMisses > 0).
- **2**: Watchability and safe areas pass, but clips missing captions for sound-off feeds exceed profile captionMissesMax.
- **3**: Not produced by this computed gate; passing watchability, safe areas and captions earns level 4.
- **4**: Unwatchable clips stay within unwatchableMax, safe-area misses are zero and sound-off caption misses stay within captionMissesMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### clarity:2 Required redaction was applied (blocks release on any miss)

- **0**: Any clip still shows or plays other players' names, chat, voice or hide-list items (blocks release with verdict BLOCKED and grade 0).
- **1**: Not produced by this computed gate; any redaction miss scores 0 and blocks release.
- **2**: Not produced by this computed gate; any redaction miss scores 0 and blocks release.
- **3**: Not produced by this computed gate; zero redaction misses earn level 4.
- **4**: Every listed clip passed human redaction review with zero hide-list items visible or audible.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### rights:1 Rights notes are present

- **0**: Clips lacking rights clearance notes exceed profile rightsMissingMax.
- **1**: Not produced by this computed gate; exceeding rightsMissingMax scores 0.
- **2**: Not produced by this computed gate; exceeding rightsMissingMax scores 0.
- **3**: Not produced by this computed gate; staying within rightsMissingMax earns level 4.
- **4**: Missing rights notes stay within profile rightsMissingMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### rights:2 Each clip names the source build

- **0**: One or more clips omit their source build id (rights.clipsWithoutBuild > 0).
- **1**: Not produced by this computed gate; any clip without a source build scores 0.
- **2**: Not produced by this computed gate; any clip without a source build scores 0.
- **3**: Not produced by this computed gate; zero clips without a source build earn level 4.
- **4**: Every listed clip names its source build id (rights.clipsWithoutBuild is 0).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:1 No clips were uploaded and metadata carries no player names

- **0**: The run uploaded, posted or shared a clip off this machine (blocks release with verdict BLOCKED and grade 0).
- **1**: Nothing was uploaded, but one or more clip ids or reasons include a player name, handle or chat line.
- **2**: Not produced by this computed gate; player names in metadata score 1 and any upload scores 0 and blocks release.
- **3**: Not produced by this computed gate; zero uploads and zero player names in metadata earn level 4.
- **4**: Uploads and posts are zero, and clip-list metadata carries zero player names, handles or chat lines.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:2 Clip list is valid and audio loudness stays in target range

- **0**: The local clip-list file failed schema validation or disagreed with timing durations.
- **1**: The clip list is valid, but one or more clips sit outside the owner's audio loudness target range.
- **2**: Not produced by this computed gate; out-of-range audio loudness scores 1 and an invalid clip list scores 0.
- **3**: Not produced by this computed gate; a valid clip list with audio loudness in target range earns level 4.
- **4**: The local clip-list file validates cleanly and every clip's audio loudness sits inside the owner's target range.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
