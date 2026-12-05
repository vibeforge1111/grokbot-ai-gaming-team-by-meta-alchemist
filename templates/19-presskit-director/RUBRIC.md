# Game Store Page & Presskit Director: rubric gbf-19-store-presskit-director v2.0.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

2.0.0: moved Screenshot and GIF readiness into icons-and-install:2 (pillar renamed Icons and current-build media) and Contrast and legibility into media:1 (pillar renamed Store art and legibility, keeping Store art and logo formats on media:2) so the no-store-icons profile shifts icon weight onto Screenshot and GIF readiness instead of doubling contrast; moved entrance-and-copy:1 viewport coverage (firstScreen.viewports covers P.viewports) from tier u to tier d so missing viewports score level 2 without hiding a stale build, and moved the hookVisibleByViewport/viewports list-length mismatch from tier d to tier u; presskit/scan.mjs now inspects OOXML (DOCX/PPTX/XLSX), ODF (ODT/ODS/ODP), MP4/MOV, WebP, GIF and nested ZIP metadata and excludes uninspected binary files from scanned so archiveReview drops to level 1 when any file is not inspected. Pack field names are unchanged.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:c638b8fb39876219762f66ae992fe7b049b05312601d979579000cc2faefab49` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 (open release-stopping bug) or a confirmed presskit leak sets the grade to 0 and verdict to BLOCKED.
- Evidence: Use media from the reviewed build, decoded delivery files, destination previews and rights records.

## Approved profiles

- **no-own-web-page**: The game has no web page the owner controls; its 20 points are shared over the other lines. Select only after the owner approves it, before scoring. Weights: entrance-and-copy:1 = 12.5, entrance-and-copy:2 = 12.5, share-metadata:1 = 0, share-metadata:2 = 0, icons-and-install:1 = 12.5, icons-and-install:2 = 12.5, media:1 = 12.5, media:2 = 12.5, presskit-and-obligations:1 = 12.5, presskit-and-obligations:2 = 12.5.
- **no-store-icons**: No chosen destination requires separate install or site icon files from you; Screenshot and GIF readiness (icons-and-install:2) takes the pillar points. Select only after the owner approves it, before scoring. Weights: icons-and-install:1 = 0, icons-and-install:2 = 20.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `firstScreen`: `viewports`.
- `copy`: `features`.
- `meta`: `present`.
- `linkPreviews`: `destinationsPreviewed`.
- `icons`: `urls`.
- `storeArt`: `smallTextPairs`, `largeTextPairs`.
- `media`: `items`.
- `storeArtFormats`: `formatsChecked`.
- `presskit`: `has`.
- `locClaims`: `advertisedLocales`.

## Release blockers

- The presskit archive scan found a secret, private path, internal hostname, hidden system file, or sensitive metadata (such as GPS, email, author/owner info or a private path in image, document or video metadata). (`presskit-and-obligations:1`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| First screen and copy | entrance-and-copy:1 | Store page first screen | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line entrance-and-copy:1 |
| First screen and copy | entrance-and-copy:2 | Storefront hook copy | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line entrance-and-copy:2 |
| Share metadata | share-metadata:1 | Page metadata on pages you control | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line share-metadata:1 |
| Share metadata | share-metadata:2 | Link preview cards | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line share-metadata:2 |
| Icons and current-build media | icons-and-install:1 | Required icons load and decode | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line icons-and-install:1 |
| Icons and current-build media | icons-and-install:2 | Screenshot and GIF readiness | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line icons-and-install:2 |
| Store art and legibility | media:1 | Contrast and legibility | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line media:1 |
| Store art and legibility | media:2 | Store art and logo formats | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line media:2 |
| Presskit and obligations | presskit-and-obligations:1 | Presskit completeness | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line presskit-and-obligations:1 |
| Presskit and obligations | presskit-and-obligations:2 | Rights, age, privacy and support links | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line presskit-and-obligations:2 |

## Level anchors

### entrance-and-copy:1 Store page first screen

- **0**: First screen is not captured from a fresh build.
- **1**: An approved hookPreviews receipt fails a viewport or previewVersion match.
- **2**: A hook is below the fold (in metrics or hookPreviews), or one or more approved viewports in profile.viewports were not captured.
- **3**: Not awarded separately: fresh captures on every viewport with passing hookPreviews earn level 4.
- **4**: Fresh build capture of each store page first screen on every approved viewport, with all hookPreviews cases passing.
- **U**: UNMEASURED: hookVisibleByViewport length disagrees with viewports, or required evidence is missing, stale or wrong build. Earns 0 points, never filed as a defect.

Inspect hook visibility for each named viewport in a local or approved preview.

Match each case in `profile.cases.hookPreviews` with one row in `receipts.hookPreviews` by id. Each row needs liveSha and a capture artifact ID. Required fields are viewport (text), visible (bool), previewVersion (text).

Cover every combination of viewport from profile.viewports.

- `viewport == case.viewport` caps the line at 1 on failure.
- `previewVersion == case.previewVersion` caps the line at 1 on failure.
- `visible == true` caps the line at 2 on failure.

### entrance-and-copy:2 Storefront hook copy

- **0**: Storefront copy, tags or badges claim at least one feature without current build evidence.
- **1**: An approved featureEvidence receipt mismatches its feature name, cites the wrong capture artifact, or reports verified false.
- **2**: Not awarded separately: unverified feature claims give level 0 and featureEvidence receipt failures give level 1.
- **3**: Not awarded separately: every advertised feature backed by a passing featureEvidence receipt earns level 4.
- **4**: Every advertised feature has current build evidence and all approved featureEvidence cases pass.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Bind each advertised feature claim to its own approved current-build capture artifact.

Match each case in `profile.cases.featureEvidence` with one row in `receipts.featureEvidence` by id. Each row needs liveSha and a static artifact ID. Required fields are feature (text), evidence (artifact:capture), verified (bool).

The row count must match `metrics.copy.features`.

- `feature == case.feature` caps the line at 1 on failure.
- `evidence == case.evidence` caps the line at 1 on failure.
- `verified == true` caps the line at 1 on failure.

### share-metadata:1 Page metadata on pages you control

- **0**: None of the required meta tags in profile.requiredMeta are present on a live page you control.
- **1**: Not awarded separately: no required tags gives level 0 and partial tag coverage gives level 2.
- **2**: One or more required meta tags in profile.requiredMeta are missing, though at least one required tag is present.
- **3**: Not awarded separately: every required tag present on live pages you control earns level 4.
- **4**: Every required meta tag in profile.requiredMeta is present on live pages you control.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### share-metadata:2 Link preview cards

- **0**: One or more previewed link cards fail to render cleanly.
- **1**: Not awarded separately: broken link cards give level 0 and too few previewed destinations give level 2.
- **2**: Fewer share destinations were previewed than profile.minPreviewDestinations.
- **3**: Not awarded separately: meeting minPreviewDestinations with all cards rendering cleanly earns level 4.
- **4**: At least profile.minPreviewDestinations share destinations were previewed and every link card rendered cleanly.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### icons-and-install:1 Required icons load and decode

- **0**: None of the required store or site icons load and decode.
- **1**: Not awarded separately: zero decoded icons gives level 0 and partial decode gives level 2.
- **2**: One or more required store or site icons fail to load and decode, though at least one decodes.
- **3**: Not awarded separately: every required icon decoding cleanly earns level 4.
- **4**: Every required icon loads and decodes on the live destination.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### icons-and-install:2 Screenshot and GIF readiness

- **0**: None of the screenshots or clips were decoded from the current build.
- **1**: An approved decodedMedia receipt fails (item mismatch, wrong build or failed decode).
- **2**: One or more screenshots or clips were not decoded from the current build, though at least one decoded cleanly.
- **3**: Not awarded separately: all media decoded from the current build with passing decodedMedia receipts earn level 4.
- **4**: Every screenshot and clip is decoded from the current build and all approved decodedMedia cases pass.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Match the decoded media and rights reference to each final deliverable.

Match each case in `profile.cases.decodedMedia` with one row in `receipts.decodedMedia` by id. Each row needs liveSha and a capture artifact ID. Required fields are item (text), decodedBuild (text), license (artifact:static), decoded (bool).

The row count must match `metrics.media.items`.

- `item == case.item` caps the line at 1 on failure.
- `decodedBuild == pack.liveSha` caps the line at 1 on failure.
- `decoded == true` caps the line at 1 on failure.

### media:1 Contrast and legibility

- **0**: Small text contrast falls below even profile.minStoreArtContrastLarge at displayed size.
- **1**: Not awarded separately: severe small-text contrast failure gives level 0 and smaller contrast misses give level 2.
- **2**: Small text falls below profile.minStoreArtContrastSmall (while meeting profile.minStoreArtContrastLarge) or large title text falls below profile.minStoreArtContrastLarge.
- **3**: Not awarded separately: all small and large text pairs meeting their contrast floors earn level 4.
- **4**: All small text pairs meet profile.minStoreArtContrastSmall and all large title text pairs meet profile.minStoreArtContrastLarge at displayed size.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### media:2 Store art and logo formats

- **0**: None of the checked store art or logo formats pass their destination spec.
- **1**: An approved destinationFormats receipt fails (wrong destination, format, spec version, dimensions or safe zone).
- **2**: One or more required store art or logo formats fail their destination spec, though at least one passes.
- **3**: Not awarded separately: all formats passing against recorded spec versions earn level 4.
- **4**: Every required store image format passes against its recorded destination spec version and all destinationFormats cases pass.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Check each required format for each destination against its own spec version. Keep a local preview artifact for the reviewed bytes.

Match each case in `profile.cases.destinationFormats` with one row in `receipts.destinationFormats` by id. Each row needs liveSha and a capture artifact ID. Required fields are destination (text), format (text), version (text), width (positive), height (positive), safeZoneClear (bool).

The row count must match `metrics.storeArtFormats.formatsChecked`.

- `destination == case.destination` caps the line at 1 on failure.
- `format == case.format` caps the line at 1 on failure.
- `version == case.version` caps the line at 1 on failure.
- `width == case.width` caps the line at 1 on failure.
- `height == case.height` caps the line at 1 on failure.
- `safeZoneClear == true` caps the line at 1 on failure.

### presskit-and-obligations:1 Presskit completeness

- **0**: The presskit archive scan finds a leak (secret, private path, internal hostname, hidden system file, or sensitive metadata such as GPS, email or author/owner info); blocks release.
- **1**: An approved archiveReview receipt has a stale digest or did not scan every archive member.
- **2**: The presskit is missing one or more items required by profile.requiredPresskit.
- **3**: Not awarded separately: complete presskit with clean post-packaging archive scan earns level 4.
- **4**: Every item in profile.requiredPresskit is present, the archive scan is clean and all archiveReview cases pass.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Identify the final archive by digest and count scanned members and metadata hits after extraction.

Match each case in `profile.cases.archiveReview` with one row in `receipts.archiveReview` by id. Each row needs liveSha and a static artifact ID. Required fields are finalDigest (sha256), scannedDigest (sha256), members (positive), scanned (positive), metadataHits (count), contentHits (count), reviewer (text).

A confirmed failure on metadataHits, contentHits blocks release, including when another case is missing.

- `scannedDigest == row.finalDigest` caps the line at 1 on failure.
- `scanned == row.members` caps the line at 1 on failure.
- `metadataHits == 0` caps the line at 0 on failure.
- `contentHits == 0` caps the line at 0 on failure.

### presskit-and-obligations:2 Rights, age, privacy and support links

- **0**: Rights records for third-party assets, fonts or music are missing.
- **1**: Not awarded separately: missing rights records give level 0 and missing obligation links give level 2.
- **2**: One or more links required by profile.requiredObligations (such as age, privacy or support) are missing from trust records.
- **3**: Not awarded separately: rights records present with all required trust links earns level 4.
- **4**: Rights records are present and every item in profile.requiredObligations links to published trust records.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
