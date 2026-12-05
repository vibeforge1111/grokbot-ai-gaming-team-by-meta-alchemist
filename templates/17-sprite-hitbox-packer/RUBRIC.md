# 2D Game Sprite Atlas & Hitbox Packer: rubric gbf-17-sprite-hitbox-packer v1.8.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.8.0: removed the full-product axes constraint on icons:2 atlasMatrix so profile.cases.atlasMatrix lists only the shipped (device, sizePx, filter, mip) combinations, with axis membership and uniqueness checked by engine/check-intake.mjs; updated reward-art:2 tierSeparation receipts to require drawnFirst and drawnSecond colours sampled from the capture, checking drift against case.first/case.second within profile.maxTierPaletteDeltaE and deriving distance from the drawn colours; moved icons.devices covers P.devices (icons:1) and heightLayer.reproCases >= P.minHeightReproCases (hit-shape:2) from tier u to tier d so partial coverage scores level 2 without hiding measured failures. Add drawnFirst and drawnSecond to 1.7.0 tierSeparation receipt rows.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:3cf84a48817a253c4455a1f99a632236a337f06d3ffd2dd7ffbdfa579b662731` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 (open release-stopping bug) blocks.
- Evidence: Decoded assets, atlas samples and hit-shape overlays captured at gameplay scale.

## Approved profiles

- **no-height-layer**: The game has no height or depth layer for overlapping objects. Select only after the owner approves it, before scoring. Weights: hit-shape:1 = 20, hit-shape:2 = 0.
- **no-item-tiers**: Items have no colour tiers or rarity levels. Select only after the owner approves it, before scoring. Weights: reward-art:1 = 20, reward-art:2 = 0.
- **no-install-icons**: The game ships no installable web or app icons from this atlas; their 20 points are shared over the other lines. Select only after the owner approves it, before scoring. Weights: icons:1 = 12.5, icons:2 = 12.5, install-icons:1 = 0, install-icons:2 = 0, reward-art:1 = 12.5, reward-art:2 = 12.5, texture-weight:1 = 12.5, texture-weight:2 = 12.5, hit-shape:1 = 12.5, hit-shape:2 = 12.5.
- **no-hit-shapes**: Sprites carry no gameplay hit, collision or click shapes; their 20 points are shared over the other lines. Select only after the owner approves it, before scoring. Weights: icons:1 = 12.5, icons:2 = 12.5, install-icons:1 = 12.5, install-icons:2 = 12.5, reward-art:1 = 12.5, reward-art:2 = 12.5, texture-weight:1 = 12.5, texture-weight:2 = 12.5, hit-shape:1 = 0, hit-shape:2 = 0.
- **no-item-art**: The game has no item, collectible or reward art at all; their 20 points are shared over the other lines. Select only after the owner approves it, before scoring. Weights: icons:1 = 12.5, icons:2 = 12.5, install-icons:1 = 12.5, install-icons:2 = 12.5, reward-art:1 = 0, reward-art:2 = 0, texture-weight:1 = 12.5, texture-weight:2 = 12.5, hit-shape:1 = 12.5, hit-shape:2 = 12.5.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `icons`: `devices`.
- `atlas`: `combosRequired`, `combosChecked`.
- `install`: `urls`.
- `iconSet`: `sizesPresent`.
- `tierPalette`: `pairs`.
- `weight`: `bytesPerScene`.
- `decode`: `referenced`.
- `heightLayer`: `reproCases`.
- `atlasDims`: `measuredCases`.

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Icons | icons:1 | Small icons readable at real scale | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line icons:1 |
| Icons | icons:2 | Atlas integrity across mips and filters | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line icons:2 |
| Install icons | install-icons:1 | Manifest and install icons resolve | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line install-icons:1 |
| Install icons | install-icons:2 | Icon set completeness | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line install-icons:2 |
| Item and tier art | reward-art:1 | Item art readable | 10 | 3 | capture | Judged |
| Item and tier art | reward-art:2 | Tier colours consistent and distinct | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line reward-art:2 |
| Texture weight | texture-weight:1 | Asset bytes per scene | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line texture-weight:1 |
| Texture weight | texture-weight:2 | Every referenced asset decodes | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line texture-weight:2 |
| Hit shape | hit-shape:1 | Hit shapes traced to the gameplay code that uses them | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line hit-shape:1 |
| Hit shape | hit-shape:2 | Height or depth layer repro | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line hit-shape:2 |

## Level anchors

### icons:1 Small icons readable at real scale

- **0**: Captured small icons show texture bleed pixels at real display scale.
- **1**: Not awarded separately: bleed pixels give level 0 and size, contrast or missing-device gaps give level 2.
- **2**: Captured icons display smaller than profile.minIconPx, fall below profile.minIconContrast against their measured background, or omit one or more devices in profile.devices.
- **3**: Not awarded separately: all required devices at or above minIconPx and minIconContrast with zero bleed earn level 4.
- **4**: Small icons are captured on every required device at or above profile.minIconPx and profile.minIconContrast with zero bleed pixels.
- **U**: UNMEASURED: required evidence, contrast pairs or thresholds are missing, stale or from another build. Earns 0 points, never filed as a defect.

### icons:2 Atlas integrity across mips and filters

- **0**: Any tested device, size, filter or mip combination exhibits visible texture bleed.
- **1**: An approved atlasMatrix receipt row mismatches its declared device, size, filter or mip.
- **2**: Fewer atlas combinations were checked than atlas.combosRequired.
- **3**: Not awarded separately: full atlas matrix coverage with zero bleed earns level 4.
- **4**: Every mip, filter, size and device combination is checked and all approved atlasMatrix cases pass with zero bleed.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Capture each shipped device, size, filter and mip combination approved in profile.cases.atlasMatrix, including the border pixels used to count bleed.

Match each case in `profile.cases.atlasMatrix` with one row in `receipts.atlasMatrix` by id. Each row needs liveSha and a capture artifact ID. Required fields are device (text), sizePx (positive), filter (text), mip (count), bleedPixels (count).

The row count must match `metrics.atlas.combosRequired`.

- `device == case.device` caps the line at 1 on failure.
- `sizePx == case.sizePx` caps the line at 1 on failure.
- `filter == case.filter` caps the line at 1 on failure.
- `mip == case.mip` caps the line at 1 on failure.
- `bleedPixels == 0` caps the line at 0 on failure.

### install-icons:1 Manifest and install icons resolve

- **0**: One or more install icon URLs fail to resolve or decode in the running build.
- **1**: Not awarded separately: failed icon loads give level 0 and unseparated live-behind status gives level 2.
- **2**: All icons decode, but a running build that lags source is not reported separately from a source failure.
- **3**: Not awarded separately: all icons resolving with live-behind separation earns level 4.
- **4**: Every install icon URL resolves and decodes in the running build, with live-behind reported separately from source failures.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### install-icons:2 Icon set completeness

- **0**: None of the required icon sizes in profile.requiredIconSizes are present in the build.
- **1**: Not awarded separately: no required sizes gives level 0 and a partial set gives level 2.
- **2**: One or more required icon sizes from profile.requiredIconSizes are missing, though at least one required size is present.
- **3**: Not awarded separately: all required icon sizes present earn level 4.
- **4**: Every required install icon size in profile.requiredIconSizes is present in the build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### reward-art:1 Item art readable

- **0**: Item or collectible art is unreadable or indistinguishable at real displayed size on target devices.
- **1**: Major item silhouettes blur or lose key details on at least one supported device.
- **2**: Common items read cleanly, but smaller or crowded item art remains hard to tell apart.
- **3**: All required item art reads cleanly at displayed size with only minor detail softness.
- **4**: Every item, collectible or medal reads sharply at its smallest displayed size across all supported devices.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### reward-art:2 Tier colours consistent and distinct

- **0**: Two distinct tiers collapse to identical colour (delta E 0) in captured output or in normal or simulated colour vision.
- **1**: An approved tierSeparation receipt row binds the wrong tier reference colours relative to profile.cases.tierSeparation.
- **2**: Drawn tier colours drift past profile.maxTierPaletteDeltaE, captured tier separation falls below profile.minTierDeltaE, or simulated colour-vision separation falls below profile.minTierCvdDeltaE.
- **3**: Not awarded separately: palette drift, captured tier separation and colour-vision separation within budget earn level 4.
- **4**: Tier art stays within profile.maxTierPaletteDeltaE of reference rules, simulated colour-vision separation meets profile.minTierCvdDeltaE, and every approved tierSeparation capture meets profile.minTierDeltaE between its drawn colours.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Sample the drawn hex colours (drawnFirst, drawnSecond) for each approved pair of distinct tiers from the build capture, verify each drawn colour stays within profile.maxTierPaletteDeltaE of its approved reference (first, second), and derive separation from the drawn colours.

Match each case in `profile.cases.tierSeparation` with one row in `receipts.tierSeparation` by id. Each row needs liveSha and a capture artifact ID. Required fields are first (color), second (color), drawnFirst (color), drawnSecond (color).

Compute `driftFirst` using `deltaE(first, drawnFirst)`.

Compute `driftSecond` using `deltaE(second, drawnSecond)`.

Compute `distance` using `deltaE(drawnFirst, drawnSecond)`.

- `first == case.first` caps the line at 1 on failure.
- `second == case.second` caps the line at 1 on failure.
- `driftFirst <= profile.maxTierPaletteDeltaE` caps the line at 2 on failure.
- `driftSecond <= profile.maxTierPaletteDeltaE` caps the line at 2 on failure.
- `distance > 0` caps the line at 0 on failure.
- `distance >= profile.minTierDeltaE` caps the line at 2 on failure.

### texture-weight:1 Asset bytes per scene

- **0**: At least one representative scene exceeds profile.hardMaxTextureBytesPerScene.
- **1**: Not awarded separately: exceeding hardMaxTextureBytesPerScene gives level 0 and smaller overruns give level 2.
- **2**: At least one representative scene exceeds profile.maxTextureBytesPerScene while staying within profile.hardMaxTextureBytesPerScene.
- **3**: Not awarded separately: every scene within profile.maxTextureBytesPerScene earns level 4.
- **4**: Texture download bytes stay within profile.maxTextureBytesPerScene across every representative scene.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### texture-weight:2 Every referenced asset decodes

- **0**: One or more referenced assets fail to resolve or decode.
- **1**: Assets decoded only in a partial build rather than a complete build.
- **2**: Not awarded separately: failed decodes give level 0 and incomplete builds give level 1.
- **3**: Not awarded separately: full decode in a complete build earns level 4.
- **4**: Every referenced asset resolves and decodes in a complete build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### hit-shape:1 Hit shapes traced to the gameplay code that uses them

- **0**: Hit shape claims come only from a debug or diagnostic overlay instead of real gameplay logic.
- **1**: An approved frameColliders receipt mismatches the frame, caller function, collider id, box geometry (boxX, boxY, boxW, boxH), pixel hash, pivot, trim or rotation consumed by gameplay code.
- **2**: Not awarded separately: diagnostic-only claims give level 0 and frameColliders mismatches give level 1.
- **3**: Not awarded separately: real gameplay traces with matching frameColliders receipts earn level 4.
- **4**: Hit shape claims trace the gameplay interaction logic (damage, collision, pickup or click), not diagnostics, and all approved frameColliders cases pass.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Match the frame, gameplay caller function, collider id and frame-local box geometry (boxX, boxY, boxW, boxH) consumed by gameplay interaction logic to the exported frame manifest. Frames may share pixels while retaining distinct pivots.

Match each case in `profile.cases.frameColliders` with one row in `receipts.frameColliders` by id. Each row needs liveSha and a trace artifact ID. Required fields are sourceWidth (positive), sourceHeight (positive), trimX (count), trimY (count), rotated (bool), frame (text), caller (text), collider (text), boxX (number), boxY (number), boxW (positive), boxH (positive), pixels (sha256), pivotX (number), pivotY (number).

- `frame == case.frame` caps the line at 1 on failure.
- `caller == case.caller` caps the line at 1 on failure.
- `collider == case.collider` caps the line at 1 on failure.
- `boxX == case.boxX` caps the line at 1 on failure.
- `boxY == case.boxY` caps the line at 1 on failure.
- `boxW == case.boxW` caps the line at 1 on failure.
- `boxH == case.boxH` caps the line at 1 on failure.
- `pixels == case.pixels` caps the line at 1 on failure.
- `pivotX == case.pivotX` caps the line at 1 on failure.
- `pivotY == case.pivotY` caps the line at 1 on failure.
- `sourceWidth == case.sourceWidth` caps the line at 1 on failure.
- `sourceHeight == case.sourceHeight` caps the line at 1 on failure.
- `trimX == case.trimX` caps the line at 1 on failure.
- `trimY == case.trimY` caps the line at 1 on failure.
- `rotated == case.rotated` caps the line at 1 on failure.

### hit-shape:2 Height or depth layer repro

- **0**: One or more height or depth layer repro cases fail to resolve by the declared model.
- **1**: Not awarded separately: failing repro cases give level 0 and fewer than profile.minHeightReproCases captured cases give level 2.
- **2**: Captured height or depth repro cases resolve, but fewer than profile.minHeightReproCases cases were captured.
- **3**: Not awarded separately: meeting minHeightReproCases with all cases resolving earns level 4.
- **4**: At least profile.minHeightReproCases height or depth repro cases are captured and every case resolves by the declared model.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
