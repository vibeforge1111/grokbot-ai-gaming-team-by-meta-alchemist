# Game Prop and Rig Director: rubric gbf-03-prop-rig v3.1.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

3.0.0 to 3.1.0: adds profile.minFrames (minimum frame count floor, tier-u range guard) to collider-agreement:2 (len(probe.msPerFrame) >= profile.minFrames) and scene-budget:1 (len(scene.frameMs) >= profile.minFrames) so p95 requires a real trace sample count instead of a handful of frames. Existing packs must add profile.minFrames (suggested 20 or more) and supply at least that many frames in probe.msPerFrame and scene.frameMs.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:ddba96b38549aa1e4b06d5f248fa66c8b77cef5fdb842ab79be61b232cd1591c` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 blocks.
- Evidence: Gameplay-camera captures, collider overlays, art references and render measurements for the target build.

## Approved profiles

- **static-props**: Props are static (never held, attached, animated through extreme poses or using a per-frame floor probe). Select only after the owner approves it, before scoring. Weights: silhouette:1 = 20, silhouette:2 = 0, animation-and-weapon-clearance:1 = 0, animation-and-weapon-clearance:2 = 20, collider-agreement:1 = 20, collider-agreement:2 = 0.
- **no-attached-props**: Assets have rigs or locomotion but no held or attached props to check at extreme poses. Select only after the owner approves it, before scoring. Weights: silhouette:1 = 20, silhouette:2 = 0.
- **hand-authored**: Props and rigs are hand-authored with no procedural seed generator. Select only after the owner approves it, before scoring. Weights: visual-consistency:1 = 20, visual-consistency:2 = 0.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `silhouette`: `viewports`.
- `attachedPropSilhouette`: `extremesChecked`.
- `clearance`: `posesChecked`.
- `grounding`: `footGapCm`.
- `colliders`: `iou`.
- `probe`: `msPerFrame`.
- `scene`: `frameMs`.
- `artRef`: `paletteDeltaE`.
- `variation`: `sameSeedHashes`.
- `animation`: `clipsChecked`.
- `assetBudget`: `assets`.

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Silhouette | silhouette:1 | Readable silhouettes at the gameplay camera | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line silhouette:1 |
| Silhouette | silhouette:2 | Held or attached prop silhouette at extreme poses | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line silhouette:2 |
| Animation and attachment clearance | animation-and-weapon-clearance:1 | Rig integrity and extreme-pose clearance | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line animation-and-weapon-clearance:1 |
| Animation and attachment clearance | animation-and-weapon-clearance:2 | Grounding on slopes | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line animation-and-weapon-clearance:2 |
| Collider agreement | collider-agreement:1 | Visible shape vs collision shape overlay | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line collider-agreement:1 |
| Collider agreement | collider-agreement:2 | Floor probe cost | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line collider-agreement:2 |
| Scene budget | scene-budget:1 | Prop test-scene and per-class asset budgets | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line scene-budget:1 |
| Scene budget | scene-budget:2 | LOD transitions | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line scene-budget:2 |
| Visual consistency | visual-consistency:1 | One current art reference | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line visual-consistency:1 |
| Visual consistency | visual-consistency:2 | Reproducible variation | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line visual-consistency:2 |

## Level anchors

### silhouette:1 Readable silhouettes at the gameplay camera

- **0**: One or more required assets cannot be identified at the gameplay camera (silhouette.unreadableMembers > 0).
- **1**: All members were identifiable, but one or more viewports in profile.viewports were not captured (silhouette.viewports).
- **2**: Viewports and readability pass, but WCAG luminance silhouette contrast falls below profile.minSilhouetteContrast or on-screen height falls below profile.minSilhouettePx.
- **3**: Not emitted by this automated line; passing readability, viewport coverage, contrast and height checks gives level 4.
- **4**: Players can distinguish every required asset across all profile viewports at or above profile.minSilhouetteContrast (WCAG luminance ratio) and profile.minSilhouettePx.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### silhouette:2 Held or attached prop silhouette at extreme poses

- **0**: A held or attached prop disappears or becomes unreadable at an extreme pose (attachedPropSilhouette.unreadableAtExtremes > 0).
- **1**: Not emitted by this automated line; unreadable props give level 0 and omitted extreme poses give level 2.
- **2**: No tested extreme pose was unreadable, but one or more poses in profile.requiredExtremes were not checked (attachedPropSilhouette.extremesChecked).
- **3**: Not emitted by this automated line; checking every pose in profile.requiredExtremes with zero unreadable props gives level 4.
- **4**: Held or attached props remain identifiable across every extreme pose in profile.requiredExtremes in recorded clips.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### animation-and-weapon-clearance:1 Rig integrity and extreme-pose clearance

- **0**: Rig exceeds the engine skin-weight limit (rig.maxInfluences > profile.maxSkinInfluences) or contains unmapped bones (rig.unmappedBones > 0).
- **1**: Rig root orientation is wrong (rig.rootOrientationOk is false), fewer than profile.minimumPoses poses were checked (clearance.posesChecked < profile.minimumPoses), or a poseSweep receipt row fails clip or pose identity against profile.cases.poseSweep.
- **2**: Rig skin weights, bone mapping, root orientation and pose count pass, but rig joint count exceeds profile.maxJoints or measured penetration (max(clearance.penetrationCm) or a poseSweep receipt depthCm) exceeds profile.maxPenetrationCm.
- **3**: Not emitted by this automated line; passing rig integrity, pose count and penetration limits across all poseSweep receipts gives level 4.
- **4**: Rig meets profile.maxSkinInfluences, zero unmapped bones, valid root orientation and profile.maxJoints; attached geometry stays within profile.maxPenetrationCm across at least profile.minimumPoses extreme poses, and every poseSweep receipt passes.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Capture maximum penetration for every approved clip and pose.

Match each case in `profile.cases.poseSweep` with one row in `receipts.poseSweep` by id. Each row needs liveSha and a capture artifact ID. Required fields are clip (text), pose (text), depthCm (number).

The row count must match `metrics.clearance.posesChecked`.

- `clip == case.clip` caps the line at 1 on failure.
- `pose == case.pose` caps the line at 1 on failure.
- `depthCm <= profile.maxPenetrationCm` caps the line at 2 on failure.

### animation-and-weapon-clearance:2 Grounding on slopes

- **0**: Not emitted by this automated line; a slope missing from receipts gives U, a metrics-vs-receipts or slopeContacts identity mismatch gives level 1, and a foot or base gap above profile.maxFootGapCm gives level 2.
- **1**: A slopeContacts receipt row does not match its approved slopeDeg in profile.cases.slopeContacts, or grounding.slopeDegTested disagrees with profile.requiredSlopesDeg.
- **2**: Foot or base gap (max(grounding.footGapCm) or a slopeContacts gapCm) exceeds profile.maxFootGapCm.
- **3**: Not emitted by this automated line; passing grounding within profile.maxFootGapCm across every slope in profile.requiredSlopesDeg and every slopeContacts receipt gives level 4.
- **4**: Grounding stays within profile.maxFootGapCm on every slope in profile.requiredSlopesDeg, and every slopeContacts receipt passes.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Measure the foot or base gap on every approved slope and cite the captured support surface.

Match each case in `profile.cases.slopeContacts` with one row in `receipts.slopeContacts` by id. Each row needs liveSha and a capture artifact ID. Required fields are slopeDeg (number), gapCm (number), surface (text).

Cover every combination of slopeDeg from profile.requiredSlopesDeg.

- `slopeDeg == case.slopeDeg` caps the line at 1 on failure.
- `gapCm <= profile.maxFootGapCm` caps the line at 2 on failure.

### collider-agreement:1 Visible shape vs collision shape overlay

- **0**: Not emitted by this automated line; colliderViews identity or invalid area mismatches give level 1, and IoU below profile.minColliderIoU or case.minIoU gives level 2.
- **1**: A colliderViews receipt row fails asset, view, colliderType, tool or valid area (intersection <= union) checks.
- **2**: Overlay IoU falls below profile.minColliderIoU (the global floor, set <= min of minColliderIoUByType) or the per-collider-type case.minIoU on at least one turntable view.
- **3**: Not emitted by this automated line; passing every turntable view at or above its collider-type IoU minimum gives level 4.
- **4**: Rendered and collision shapes meet their approved per-collider-type IoU tolerances across every turntable view in colliderViews.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Identify the asset, view, collider proxy type (box, capsule, convex-hull or mesh) and toolchain version for each turntable sample. Set each case.minIoU from profile.minColliderIoUByType so simple gameplay proxies are judged against realistic overlap targets.

Match each case in `profile.cases.colliderViews` with one row in `receipts.colliderViews` by id. Each row needs liveSha and a capture artifact ID. Required fields are asset (text), view (text), colliderType (text), tool (text), intersection (count), union (positive).

The row count must match `metrics.colliders.iou`.

Compute `iou` using `ratio(intersection, union)`.

- `asset == case.asset` caps the line at 1 on failure.
- `view == case.view` caps the line at 1 on failure.
- `colliderType == case.colliderType` caps the line at 1 on failure.
- `tool == case.tool` caps the line at 1 on failure.
- `intersection <= row.union` caps the line at 1 on failure.
- `iou >= case.minIoU` caps the line at 2 on failure.

### collider-agreement:2 Floor probe cost

- **0**: Per-frame floor probe allocates heap memory every frame (probe.allocBytesPerFrame > 0).
- **1**: Not emitted by this automated line; per-frame allocations give level 0 and exceeding profile.floorProbeBudgetMs gives level 2.
- **2**: Zero per-frame allocations, but p95 floor probe time (p95(probe.msPerFrame), across at least profile.minFrames frames) exceeds profile.floorProbeBudgetMs.
- **3**: Not emitted by this automated line; zero allocations and p95 within profile.floorProbeBudgetMs across at least profile.minFrames frames give level 4.
- **4**: For rigged or moving assets that probe the ground each frame, p95 probe time stays within profile.floorProbeBudgetMs across at least profile.minFrames frames with zero per-frame allocations (static props mark this N/A via static-props).
- **U**: UNMEASURED: required evidence missing, stale, wrong build, or fewer than profile.minFrames frames recorded. Earns 0 points, never filed as a defect.

### scene-budget:1 Prop test-scene and per-class asset budgets

- **0**: Not emitted by this automated line; exceeding per-class triangle budgets gives level 1, and exceeding texture-memory, draw-call or prop test-scene p95 frame-time budgets gives level 2.
- **1**: At least one asset in assetBudget.assets exceeds its assetClass triangle limit in profile.maxTrianglesByClass.
- **2**: Every asset meets its per-class triangle limit, but at least one asset exceeds its profile.maxTextureBytesByClass limit, scene draw calls exceed profile.maxDrawCalls, or prop test-scene p95 frame time (p95(scene.frameMs), across at least profile.minFrames frames) exceeds profile.frameP95BudgetMs.
- **3**: Not emitted by this automated line; staying within per-class triangle and texture-memory limits plus draw-call and prop test-scene frame-time budgets across at least profile.minFrames frames gives level 4.
- **4**: Every asset in assetBudget.assets meets its class limits in profile.maxTrianglesByClass and profile.maxTextureBytesByClass, and the prop test scene stays within profile.frameP95BudgetMs across at least profile.minFrames frames and within profile.maxDrawCalls on the weakest target device.
- **U**: UNMEASURED: required evidence missing, stale, wrong build, unlisted assetClass, fewer than profile.minFrames frames recorded, or invalid negative metric. Earns 0 points, never filed as a defect.

### scene-budget:2 LOD transitions

- **0**: Visible LOD popping occurs at gameplay distances (lod.popEventsAtGameplayDistance > 0).
- **1**: Not emitted by this automated line; visible LOD pops give level 0 and excess LOD swap thrashing gives level 2.
- **2**: No visible LOD popping was seen, but LOD swap rate (lod.swapsPerSecondMax) exceeds profile.maxLodSwapsPerSecond.
- **3**: Not emitted by this automated line; zero visible pops and swap rate within profile.maxLodSwapsPerSecond give level 4.
- **4**: LOD transitions show zero visible popping at gameplay distances and stay within profile.maxLodSwapsPerSecond.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### visual-consistency:1 One current art reference

- **0**: The art reference version does not match profile.currentArtRefVersion (artRef.referenceVersion) or assets fail scale reference matching (artRef.scaleRefMismatch > 0).
- **1**: Not emitted by this automated line; missing reference or scale mismatch gives level 0 and palette drift gives level 2.
- **2**: Reference version and scale match pass, but palette colour drift (max(artRef.paletteDeltaE)) exceeds profile.maxPaletteDeltaE.
- **3**: Not emitted by this automated line; matching the current art reference on version, scale and palette gives level 4.
- **4**: Characters, props and scenery match the current artRef.referenceVersion on scale and stay within profile.maxPaletteDeltaE on a contact sheet.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### visual-consistency:2 Reproducible variation

- **0**: The same seed produces different geometry digests in two independent export runs (seedRuns mesh != repeatMesh or variation.sameSeedHashes disagree).
- **1**: A seedRuns receipt reused the same run id (firstRun == repeatRun) or compared different seeds.
- **2**: Not emitted by this automated line; mesh drift gives level 0 and invalid repeat-run receipts give level 1.
- **3**: Not emitted by this automated line; identical digests across independent repeat exports give level 4.
- **4**: Procedural variation is reproducible from a seed across independent export runs, and every approved seedRuns case passes (hand-authored assets mark this N/A via hand-authored).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Repeat the same seed with a fresh exporter run and compare the output geometry digests.

Match each case in `profile.cases.seedRuns` with one row in `receipts.seedRuns` by id. Each row needs liveSha and a static artifact ID. Required fields are firstRun (text), repeatRun (text), seed (text), repeatSeed (text), mesh (sha256), repeatMesh (sha256).

- `firstRun != row.repeatRun` caps the line at 1 on failure.
- `seed == row.repeatSeed` caps the line at 1 on failure.
- `mesh == row.repeatMesh` caps the line at 0 on failure.
