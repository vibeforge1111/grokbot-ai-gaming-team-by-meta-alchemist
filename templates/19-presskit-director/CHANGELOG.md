# Changelog

All notable changes to Store Page & Presskit Director (`gbf-19-store-presskit-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.3.0] - 2026-12-02

### Added

- Rubric `gbf-19-store-presskit-director` 1.6.0: aligned `hookPreviews` `visible` cap with `firstScreen.hookVisibleByViewport` at level 2 (removing the anchor overlap between levels 1 and 2); added level-2 intermediate bands on `share-metadata:1`, `icons-and-install:1`, `icons-and-install:2`, `media:1` and `media:2` so partial misses score level 2 instead of level 0.
- Shipped read-only `presskit/scan.mjs` (zero dependencies) and `tests/test-scan.mjs` to list folder or `.zip` archive members, inspect PNG/JPEG/PDF/markup metadata and flag private paths, hostnames, keys and tokens, outputting JSON ready for `archiveReview`.
- Shipped `fixtures/example-intake/` (synthetic `profile.json`, group files, `case-receipts.json` and labelled synthetic evidence files) so newcomers can run `engine/build-pack.mjs` end to end.

### Changed

- Split stacked obligation-links and contrast questions in `store-presskit-getting-started` into single-question turns.
- Updated `README.md`, `PROMPTS.md` and `MEMORY.md` to state plainly that every line in this rubric is computed (removing leftover judged-line boilerplate).
- Replaced `"your-game-profile@1.0.0"` in `RUBRIC.json` and `RUBRIC.md` with `"owner-configured (pack.profile)"`.

### Fixed

- Capitalized `. A pack needs status VALID` in `MEMORY.md` and `recipe.json`.

## [1.2.0] - 2026-12-02

### Added

- Rubric `gbf-19-store-presskit-director` 1.5.0: added per-feature `featureEvidence` receipt on `entrance-and-copy:2` (binding each advertised feature to a current-build capture artifact), split store art contrast into `storeArt.smallTextPairs`/`minStoreArtContrastSmall` (4.5:1) and `storeArt.largeTextPairs`/`minStoreArtContrastLarge` (3:1), and added tier-u range guards on count metrics (`featuresWithEvidence`, `renderedOk`, `decodedLive`, `decodedCurrentBuild`, `formatsPassing`).
- Negative fixture cases for `featureEvidence`, small and large store art contrast, and every tier-u range guard.
- Real feature names, icon file paths and media deliverable names in `fixtures/good-pack.json` (compared via `len(...)` in `engine/lens.mjs`).
- "Words used here" glossary defining P0, `gitSha`, `liveSha`, U and NOT_RUN in `README.md`, and exact `store-asset-manifest` item mapping (`destination`, `assetKind`, `path`, `reviewed`) in `presskit-zip-zero-leak-compiler`.

### Changed

- Split stacked onboarding questions in `store-presskit-getting-started`, added `engine/build-pack.mjs` and `engine/write-pack.mjs` to onboarding, added suggested owner starting values, and documented `case-receipts.json` and `build-pack.mjs` in `README.md` and `HOW-TO-USE.md`.
- Added lowest-contrast background sampling and outline guidance in `store-art-format-auditor`.
- Wired optional upstream artifacts (`clip-list`, `hud-capture-set`, `pitch-draft`, `atlas-manifest`) into the domain skills, `template.json` `whenMissing` notes, and `HOW-TO-USE.md` `Takes from`.

### Fixed

- Removed the contradiction in `store-presskit-getting-started` that omitted `no-store-icons` from the approved profiles note.
- Documented level-0 caps alongside 1, 2 and 3 in `README.md`.

## [1.1.0] - 2026-12-01

### Added

- Rubric `gbf-19-store-presskit-director` 1.4.0 with `presskit-leak` release blocker on `presskit-and-obligations:1` (plus `blockOn` for archive metadata and content leak hits) and approved `no-store-icons` profile.
- Profile-driven `requiredPresskit`, `requiredObligations` and `minPreviewDestinations` fields in `pack.profile`, replacing hard-coded lists and a true-by-construction `>= 1` check in `engine/lens.mjs`.
- Negative fixture cases covering every condition in `engine/lens.mjs`.
- `What this fills in the pack` and explicit `Stop:` condition in `presskit-zip-zero-leak-compiler`.

### Changed

- Replaced boilerplate level 1 to 3 anchors with per-line anchors matching engine tiers, and shortened the `migration` note in `RUBRIC.json`.
- Clarified WCAG contrast rules in `store-art-format-auditor` and `store-presskit-getting-started` (4.5:1 small text, 3:1 large title text, logos exempt and checked at smallest tile size), updating the worked example to 3:1 for large title text.

### Fixed

- Renamed synthetic fixture artifact paths in `fixtures/good-pack.json` so every destination format and decoded screenshot has its own matching filename instead of reused generic names.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The EVIDENCE memory fact names the metric groups the engine reads today. It listed names from before a rename, so a bot that followed it built packs whose lines read unmeasured.
- The worked example uses store-shaped format cases labelled as samples, six media items and a fuller archive.
- An impossible negative value for `media:1` (6 of 2) is now 1.
- Stop conditions added to two skills, a stacked question split, and Hands to names App Store (28).
- README says what a real pack needs (artifact files, their digests and a producer receipt) and names the kit's pack writer. The old line sent a copied sample pack to an INVALID grade.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of Store Page & Presskit Director: Prepare store copy, screenshots and press assets that show what players actually do in your game, then check each destination's requirements.
- Rubric `gbf-19-store-presskit-director` 1.3.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `no-own-web-page`.
- Team spec 1.0.0: produces `store-asset-manifest` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `media-export-manifest`, `clip-list`, `hud-capture-set`, `access-report`, `trust-records`, `pitch-draft`, `atlas-manifest`.
- Shared memory: reads `decisions`, `releases`; writes `decisions`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `capsules` to `storeArtFormats`; `entrance` to `firstScreen`; `cards` to `linkPreviews`. Grades are unchanged; rename these fields in older packs.
- Skill `capsule-grid-safezone7-auditor` from pre-release copies is now `store-art-format-auditor`.
- Skill `above-fold-hook300-tag-optimizer` from pre-release copies is now `store-copy-and-metadata-checker`.
- Skill `steam-presskit-getting-started` from pre-release copies is now `store-presskit-getting-started`.
- Skill `steam-presskit-lens-engine` from pre-release copies is now `store-presskit-lens-engine`.
