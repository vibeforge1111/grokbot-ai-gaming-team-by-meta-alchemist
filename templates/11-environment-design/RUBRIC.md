# Game Level and Environment Design Director: rubric gbf-11-environment-design v1.7.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.0.0 to 1.1.0: anchors made game-agnostic (constants live in the game profile), lens gates added; ids, weights and passAt unchanged; 1.1.0 to 1.1.1: gameProfile generalized to your-game-profile for the public kit and hash recomputed with the documented kit algorithm (spec/RUBRIC_HASH.md); ids, weights, anchors and passAt unchanged; 1.1.1 to 1.1.2: Clarified the public rubric wording and evidence descriptions. Scoring rules and pack fields are unchanged. 1.1.2 to 1.1.3: Evidence descriptions and fixture working directories now refer to the distributed kit. 1.1.3 to 1.1.4: Empty samples and zero case counts earn U. Computed lines require the declared evidence type. 1.1.4 to 1.1.5: Uses approved overlay states, landmark device and versioned sightline receipts. 1.1.5 to 1.2.0: Line, pillar and anchor wording made genre-neutral (ids, weights, conditions and pass marks unchanged); adds owner-selected not-applicable profiles no-location-overlays. 1.2.0 to 1.3.0: Replaces generic level 1 to 3 anchors with concrete per-line anchors; renames environment-consistency:2 to Colour consistency across supported devices to match its deltaE check; adds owner-selected profiles fixed-board and single-display; adds sample field grounding.objectsChecked for the grounding growth check; tightens condition tiers so level 0 is reachable on measured failures and removes always-true population conditions. 1.3.0 to 1.4.0: Adds landmark route visibility (decisionPointsChecked, decisionPointsWithVisibleLandmark against profile.minLandmarkRouteVisibility) to visual-navigation:1; replaces the dead probesRun > 0 condition on camera-occlusion:1 with occlusionProbe.failedProbes == 0 (zero tier); adds locationOverlays.statesObserved and landmarks.decisionPointsChecked to sampleFields; adds tier-u range guards across computed lines; labels every anchor that a computed lens cannot emit. 1.4.0 to 1.5.0: Makes wrong landmark device, unobserved overlay states and omitted display devices return U (tier-u validity guards) instead of level 1 defects; renames camera-occlusion:2 to Cues hidden by scenery; adds profile.captureFps to camera-occlusion:1 sightlines receipts and camera-occlusion:2 so frame counts bind to a capture rate; adds profile.hardOccludedCueFrames (zero tier) and profile.maxOccludedCueFrames (default tier) to camera-occlusion:2 and profile.hardArtDeltaE (zero tier) to environment-consistency:2 so minor and severe breaches separate cleanly. 1.5.0 to 1.6.0: Adds profile.maxFailedProbes (level 2 cap) and profile.hardFailedProbes (level 0 cap) to camera-occlusion:1 and renames it to Sightline probe along approved routes; renames traversal-affordance:2 to Route readability at player height and re-anchors it on gameplay route readability rather than clip presence; ties environment-consistency:2 colour comparisons to devices and materials via receipts.colourSamples (profile.baselineDevice, profile.compareDevices, profile.colourMaterials); adds range guard on profile.minLandmarkPx > 0; adds owner-selected profile no-usable-objects. 1.6.0 to 1.7.0: Aligns camera-occlusion:1 sightlines receipt caps with the line tiers (rayVisible mismatch and cueOccludedFrames over profile.maxOccludedCueFrames cap at level 2; cueOccludedFrames over profile.hardOccludedCueFrames drops to level 0); moves coverage guards on visual-navigation:2 (locationOverlays.statesObserved covers profile.overlayStates) and environment-consistency:2 (consistency.devices covers profile.devices) from tier u to tier h (level 1 measured coverage gap) so missing states or devices never hide measured failures on the same line. Ids, weights and passAt are unchanged.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:a3ae0a0f56da0346241d6a73cf99a8dca567c6adb2476676d79ed9f0ef88566c` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 blocks.
- Evidence: Route captures, sightline probes, device-by-material colour samples and the current environment art reference.

## Approved profiles

- **no-location-overlays**: The game shows no location names or area cards over play. Select only after the owner approves it, before scoring. Weights: visual-navigation:1 = 20, visual-navigation:2 = 0.
- **fixed-board**: The game uses a fixed screen or board with no free camera routes or player movement through spaces. Select only after the owner approves it, before scoring. Weights: camera-occlusion:1 = 0, camera-occlusion:2 = 20, traversal-affordance:1 = 20, traversal-affordance:2 = 0.
- **no-usable-objects**: The game has no usable, interactive or walkable world objects to distinguish from decoration. Select only after the owner approves it, before scoring. Weights: traversal-affordance:1 = 0, traversal-affordance:2 = 20.
- **single-display**: The game ships on a single target display class so cross-device colour comparison does not apply. Select only after the owner approves it, before scoring. Weights: environment-consistency:1 = 20, environment-consistency:2 = 0.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `landmarks`: `landmarksChecked`, `decisionPointsChecked`.
- `locationOverlays`: `statesObserved`.
- `occlusionProbe`: `probesRun`.
- `occlusion`: `routes`.
- `consistency`: `devices`.
- `grounding`: `objectsChecked`.

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Visual navigation | visual-navigation:1 | Landmarks readable along routes at the approved display size | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line visual-navigation:1 |
| Visual navigation | visual-navigation:2 | Location overlays respect critical gameplay | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line visual-navigation:2 |
| Scene composition | scene-composition:1 | Bright, dark and crowded states | 10 | 3 | capture | Judged |
| Scene composition | scene-composition:2 | Prop hierarchy | 10 | 3 | capture | Judged |
| Camera occlusion | camera-occlusion:1 | Sightline probe along approved routes | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line camera-occlusion:1 |
| Camera occlusion | camera-occlusion:2 | Cues hidden by scenery | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line camera-occlusion:2 |
| Usable objects and routes | traversal-affordance:1 | Usable objects vs decoration readable | 10 | 3 | capture | Judged |
| Usable objects and routes | traversal-affordance:2 | Route readability at player height | 10 | 3 | capture | Judged |
| Environment consistency | environment-consistency:1 | Art reference match | 10 | 3 | capture | Judged |
| Environment consistency | environment-consistency:2 | Colour consistency across supported devices | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line environment-consistency:2 |

## Level anchors

### visual-navigation:1 Landmarks readable along routes at the approved display size

- **0**: A landmark disappears or collapses to 0 px on profile.landmarkDevice, or no checked decision point has a visible orienting landmark.
- **1**: Landmarks were captured on the wrong device instead of profile.landmarkDevice (not emitted by this lens; wrong device returns U).
- **2**: Captured on profile.landmarkDevice, but the smallest landmark falls below profile.minLandmarkPx or the share of decision points with a visible landmark falls below profile.minLandmarkRouteVisibility.
- **3**: Every checked landmark meets profile.minLandmarkPx on profile.landmarkDevice and route visibility meets profile.minLandmarkRouteVisibility (not emitted by this lens; passing all conditions scores 4).
- **4**: Every checked landmark remains at or above profile.minLandmarkPx on profile.landmarkDevice and the share of decision points with a visible landmark meets profile.minLandmarkRouteVisibility.
- **U**: UNMEASURED: required evidence missing, stale, wrong build, invalid profile threshold or captured on the wrong device. Earns 0 points, never filed as a defect.

### visual-navigation:2 Location overlays respect critical gameplay

- **0**: One or more unexpected location overlays appear during an approved critical state.
- **1**: One or more states in profile.overlayStates were not observed in the trace.
- **2**: Overlays stayed off in observed states, but timing or state boundaries remain untested (not emitted by this lens; gate emits 0, 1 or 4).
- **3**: All approved critical states are observed with zero unexpected overlays (not emitted by this lens; passing all conditions scores 4).
- **4**: Every state in profile.overlayStates is observed with zero unexpected overlays.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### scene-composition:1 Bright, dark and crowded states

- **0**: A bright, dark or crowded scene state obscures the player, target or active gameplay cue.
- **1**: Multiple scene states lose figure-ground separation so players miss critical cues in routine captures.
- **2**: Default lighting reads, but at least one bright, dark or crowded capture loses clear silhouette separation at a decision point.
- **3**: Bright, dark and crowded captures keep gameplay cues readable; only minor local contrast soft spots remain.
- **4**: Composition, value contrast and silhouettes stay unmistakably readable across bright, dark and crowded captures.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### scene-composition:2 Prop hierarchy

- **0**: Decorative props obscure or overpower the intended focal point across route clips.
- **1**: Props pull the eye away from the focal point in most route clips.
- **2**: The focal point reads in the approach shot but competes with background or foreground props at decision points.
- **3**: The focal point leads the eye in every route clip; only one or two minor competing props remain.
- **4**: Prop scale, framing and spacing cleanly guide the eye to the focal point in every route clip.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### camera-occlusion:1 Sightline probe along approved routes

- **0**: Failed sightline probes exceed profile.hardFailedProbes across the tested routes, or an approved sightlines receipt exceeds profile.hardOccludedCueFrames at profile.captureFps.
- **1**: At least one approved sightlines receipt fails declared case metadata (schema, seed, route, camera, captureFps or expectedVisible; build-pack refuses mismatched metadata on intake).
- **2**: Failed sightline probes stay within profile.hardFailedProbes and receipt cue occlusion stays within profile.hardOccludedCueFrames, but failed probes exceed profile.maxFailedProbes or an approved sightlines receipt misses ray visibility or profile.maxOccludedCueFrames.
- **3**: Failed sightline probes stay within profile.maxFailedProbes and every approved sightlines receipt passes (not emitted by this lens; passing all conditions and receipts scores 4).
- **4**: Failed sightline probes stay within profile.maxFailedProbes and every approved sightline-v1 route receipt passes at profile.captureFps.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Use a sightline-v1 trace containing the world ray, capture frame rate (captureFps) and environment cue occlusion frames for the same seed, route, camera and build.

Match each case in `profile.cases.sightlines` with one row in `receipts.sightlines` by id. Each row needs liveSha and a trace artifact ID. Required fields are schema (text), seed (text), route (text), camera (text), captureFps (positive), rayVisible (bool), expectedVisible (bool), cueOccludedFrames (count).

- `schema == sightline-v1` caps the line at 1 on failure.
- `seed == case.seed` caps the line at 1 on failure.
- `route == case.route` caps the line at 1 on failure.
- `camera == case.camera` caps the line at 1 on failure.
- `captureFps == profile.captureFps` caps the line at 1 on failure.
- `expectedVisible == case.expectedVisible` caps the line at 1 on failure.
- `rayVisible == row.expectedVisible` caps the line at 2 on failure.
- `cueOccludedFrames <= profile.maxOccludedCueFrames` caps the line at 2 on failure.
- `cueOccludedFrames <= profile.hardOccludedCueFrames` caps the line at 0 on failure.

### camera-occlusion:2 Cues hidden by scenery

- **0**: Worst single-route cue occlusion exceeds profile.hardOccludedCueFrames at profile.captureFps.
- **1**: Multiple routes repeatedly lose a needed cue behind geometry (not emitted by this lens; gate emits 0, 2 or 4).
- **2**: Worst single-route cue occlusion stays within profile.hardOccludedCueFrames but exceeds profile.maxOccludedCueFrames at profile.captureFps.
- **3**: Worst single-route cue occlusion stays within profile.maxOccludedCueFrames at profile.captureFps (not emitted by this lens; passing all conditions scores 4).
- **4**: Worst single-route cue occlusion stays within profile.maxOccludedCueFrames across all measured test routes at profile.captureFps.
- **U**: UNMEASURED: required evidence missing, stale, wrong build or captured at a different frame rate than profile.captureFps. Earns 0 points, never filed as a defect.

### traversal-affordance:1 Usable objects vs decoration readable

- **0**: Decorative props routinely look usable or walkable, or usable objects look like inert decoration.
- **1**: Reviewers or testers misclassify usable objects and decoration across several areas.
- **2**: Primary interactive objects read clearly, but secondary props or ledges remain ambiguous in at least one space.
- **3**: Players reliably tell usable or walkable objects from decoration; only isolated minor edge props need tuning.
- **4**: Usable, walkable and cover objects read immediately and consistently apart from decoration in every reviewed space.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### traversal-affordance:2 Route readability at player height

- **0**: Entry, forks or exits cannot be read from player-height gameplay camera clips, so players routinely miss the route or mistake dead ends for valid paths.
- **1**: Major forks, transitions or exits read ambiguously from player height across several reviewed routes.
- **2**: Main paths read at player height, but at least one fork, exit or dead end remains unclear in the reviewed clips.
- **3**: Entry, forks, exits and dead ends read clearly at player height on every approved route, with only minor hesitation points remaining.
- **4**: Entry, forks, exits and dead ends read immediately and unambiguously at player height from the gameplay camera on every approved route.
- **U**: UNMEASURED: required player-height route clips or judgement missing, stale or wrong build. Earns 0 points, never filed as a defect.

### environment-consistency:1 Art reference match

- **0**: Environment lighting, props or materials diverge sharply from the approved art reference.
- **1**: Multiple areas or hero prop sets clash with the current art reference palette, scale or material response.
- **2**: Key areas match the reference, but secondary props, foliage or trim materials noticeably drift.
- **3**: Environment, props and materials match the current art reference with only minor material or value drift.
- **4**: Environment, props and materials match the project's current art reference consistently across all reviewed spaces.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### environment-consistency:2 Colour consistency across supported devices

- **0**: At least one matched material colour sample across supported devices exceeds profile.hardArtDeltaE, breaking visual identity.
- **1**: One or more supported devices in profile.devices were not sampled in consistency.devices, or at least one colourSamples receipt compares a device against itself or disagrees with its approved device, baseline or material case.
- **2**: All non-baseline devices and approved materials are sampled and stay within profile.hardArtDeltaE, but at least one pair exceeds profile.maxArtDeltaE.
- **3**: Every non-baseline device and approved material is sampled and stays within profile.maxArtDeltaE (not emitted by this lens; passing all conditions and receipts scores 4).
- **4**: Every device in profile.compareDevices and material in profile.colourMaterials is sampled against profile.baselineDevice and every matched colour pair stays within profile.maxArtDeltaE.
- **U**: UNMEASURED: required evidence missing, stale, wrong build, invalid profile device setup or incomplete device-by-material matrix. Earns 0 points, never filed as a defect.

Record one colour comparison row per non-baseline device and approved material against profile.baselineDevice, with both sampled hex values from matching lighting and camera framing.

Match each case in `profile.cases.colourSamples` with one row in `receipts.colourSamples` by id. Each row needs liveSha and a capture artifact ID. Required fields are device (text), baseline (text), material (text), hex (color), baselineHex (color).

Cover every combination of device from profile.compareDevices, material from profile.colourMaterials.

Compute `deltaE` using `deltaE(hex, baselineHex)`.

Compute `distinctDevices` using `different(device, baseline)`.

- `device == case.device` caps the line at 1 on failure.
- `baseline == case.baseline` caps the line at 1 on failure.
- `material == case.material` caps the line at 1 on failure.
- `distinctDevices == true` caps the line at 1 on failure.
- `deltaE <= profile.maxArtDeltaE` caps the line at 2 on failure.
- `deltaE <= profile.hardArtDeltaE` caps the line at 0 on failure.
