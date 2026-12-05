# Changelog

All notable changes to Game Store Page & Presskit Director (`gbf-19-store-presskit-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [2.1.4] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/NnWCyNuh6ylZghQ1iKFhH, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [2.1.3] - 2026-12-05

### Changed

- The template is now called "Game Store Page & Presskit Director" (it was "Store Page & Presskit Director"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Prepare your game's store page copy, screenshots and press kit so they show what players actually do, then check each store's requirements."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (your store page link or draft copy, plus 3 to 5 screenshots). `template.json` carries that line as `firstSend`.

## [2.1.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [2.1.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [2.1.0] - 2026-12-04

### Added

- `store-presskit-lens-engine-part-2` and `store-presskit-lens-engine-part-3`: the files bundled with `store-presskit-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `store-presskit-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [2.0.0] - 2026-12-02

### Breaking

- Renamed skill `presskit-zip-zero-leak-compiler` to `presskit-assembly-and-leak-scan` so the name accurately describes what the skill does.
- Rubric `gbf-19-store-presskit-director` 2.0.0: moved Screenshot and GIF readiness into `icons-and-install:2` (pillar renamed "Icons and current-build media") and Contrast and legibility into `media:1` (pillar renamed "Store art and legibility", keeping Store art and logo formats on `media:2`) so the `no-store-icons` profile moves icon weight onto Screenshot and GIF readiness instead of doubling contrast. Pack metric group and field names are unchanged.

### Added

- Expanded `presskit/scan.mjs` to inspect OOXML documents (DOCX, PPTX, XLSX `docProps/core.xml`, `app.xml`, `custom.xml`, document XML and embedded media), ODF documents (ODT, ODS, ODP `meta.xml` and embedded media), MP4 and MOV containers (`udta`/`meta`/`ilst` atoms, GPS `©xyz`/`loci`, author/owner atoms and XMP), WebP (`EXIF` and `XMP ` chunks), GIF (comment and application extensions), and nested `.zip` archives.
- Added `uninspected` member list and `allMembersInspected` to `presskit/scan.mjs` output; unrecognized binary formats are excluded from `scanned` so `archiveReview` (`scanned == row.members`) drops to level 1 instead of claiming an uninspected file was scanned clean.
- Added tests in `tests/test-scan.mjs` covering DOCX, stripped DOCX, ODT, MP4 GPS, WebP EXIF/XMP, nested ZIP, and uninspected binary files dropping `presskit-and-obligations:1` to level 1.

### Changed

- Moved `firstScreen.viewports covers P.viewports` (`entrance-and-copy:1`) from tier `u` to tier `d` so missing viewports score level 2 without hiding a stale build, and moved the `hookVisibleByViewport`/`viewports` list-length mismatch from tier `d` to tier `u` (range guard).
- Split stacked onboarding question 1 in `store-presskit-getting-started` into single numbered questions and added explicit questions for `profile.cases.decodedMedia` and `profile.cases.archiveReview`.
- Updated the Stop condition in `presskit-assembly-and-leak-scan` so player names and private chat are clearly listed under manual review rather than the automated scanner.
- Updated `PROMPTS.md`, `README.md`, `HOW-TO-USE.md`, `MEMORY.md`, skills and the pipeline guide to rubric `v2.0.0` and template `2.0.0`.

## [1.4.0] - 2026-12-02

### Added

- Rubric `gbf-19-store-presskit-director` 1.7.0: bound each `featureEvidence` receipt row to its approved per-feature capture artifact (`evidence == case.evidence`) so one store-page capture cannot back every advertised feature; gave each of the six synthetic worked-example features its own capture artifact (`cap-feature-*`).
- Added `--expect-digest <sha256>` to `presskit/scan.mjs` so handoff checks compare the final archive's SHA-256 against the previously scanned digest (`scannedDigest != finalDigest` fails `archiveReview` at level 1).
- Embedded `presskit/scan.mjs` byte for byte inside `skills/presskit-zip-zero-leak-compiler/SKILL.md` so chat-only and recipe installs can write and run it without the repository folder.
- Producer test `tests/test-build-pack.mjs` covering `fixtures/example-intake` round-trip grading and missing-file refusal, plus expanded `tests/test-scan.mjs` tests for routine metadata vs sensitive leaks, `--expect-digest` stale-archive detection, basename-only `target`, and skill embed parity.
- Realistic synthetic sample rows (5 to 6 rows each) in the `fixtures/example-intake/` capture and trace files.

### Changed

- Changed `entrance-and-copy:1` viewport coverage (`firstScreen.viewports covers P.viewports`) so uncaptured viewports read U instead of scoring level 2 with a ticket.
- Narrowed `presskit/scan.mjs` metadata leak detection so sensitive metadata (private paths, hostnames, secrets, emails, GPS tags, author/owner tags, hidden system files) blocks release via `metadataHits` while routine tool tags (such as PNG `Software: Aseprite`) are reported as non-blocking `metadataNotes`.
- Updated `store-presskit-getting-started` onboarding to skip already-answered questions and name which answers came from the first prompt, and to write `presskit/scan.mjs` from `presskit-zip-zero-leak-compiler` when absent.
- Updated Option C in `HOW-TO-USE.md` to copy `presskit/`, added the folder/rubric/skill naming note and missing files (`engine/build-pack.mjs`, `fixtures/example-intake/`, `presskit/scan.mjs`) to `README.md`.

### Fixed

- `presskit/scan.mjs` now records `path.basename(target)` in its JSON `target` field instead of the full local machine path, preventing local user paths from entering the evidence pack.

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
