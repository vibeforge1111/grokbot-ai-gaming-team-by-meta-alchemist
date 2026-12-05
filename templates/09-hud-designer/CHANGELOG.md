# Changelog

All notable changes to HUD and Game UI Designer (`gbf-09-hud-ui-designer`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [2.3.4] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/mnK9L6Tqeb0QEQ42eH-Kv, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [2.3.3] - 2026-12-05

### Changed

- The one-line summary and the bot profile's description speak to game makers in game terms: "Check whether players can read your game's HUD and operate its controls on each target device, and list first-session friction for the owner."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a screenshot of your HUD in a busy moment, taken on your smallest target screen). `template.json` carries that line as `firstSend`.

## [2.3.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged, except that the ONBOARDING fact's longest sentences are now shorter sentences asking the same questions.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [2.3.1] - 2026-12-05

### Changed

- Question 2 is in plain words: the build ids, with `git rev-parse HEAD`, and a label when there is no git.
- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [2.3.0] - 2026-12-04

### Added

- `hud-designer-lens-engine-part-2` and `hud-designer-lens-engine-part-3`: the files bundled with `hud-designer-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `hud-designer-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [2.2.0] - 2026-12-02

### Changed

- Rubric `gbf-09-hud-ui-designer` updated from 2.1.0 to 2.2.0: `operability:2` and `responsive-behaviour:1` now enforce `profile.sizeUnit` in `["dp", "pt", "px"]` as a tier-u range guard so missing or unknown size units grade U instead of comparing raw numbers with no declared unit.
- Updated `MEMORY.md` (via `recipe.json`) to cite rubric v2.2.0 and align both the audit contract and onboarding facts with single-palette `cvd.paletteA` plus optional `cvd.paletteB`.
- Updated `fixtures/good-pack.json` to include a second desktop navigation viewport (`desktop-1920`) with matching `actionBounds` cases and receipts, and set realistic `measuredCases` totals (`16` for text, orientation and expansion across 4 states x 4 viewports; `4` for strings and HUD chrome). Updated `fixtures/example-intake/text.json` to `measuredCases: 4`.
- Updated `hud-designer-getting-started` to list all six embedded engine files, split stacked onboarding questions (`sizeUnit`/`referenceHeightPx`, `cvd.paletteA`/`cvd.paletteB`, weakest device/busy scene), and note that `fixtures/example-intake/` lives in the repository clone rather than a skills-only install.
- Updated `event-cues-and-recaps` and `first-30s-onboarding-and-friction-killer` to name the required `retryInput.runs` population field for `optional-retry`.

### Added

- Failing negative test cases for invalid `profile.sizeUnit` on `operability:2` and `responsive-behaviour:1`, and for `actionBounds#wrong-viewport` on `operability:1`.

## [2.1.0] - 2026-12-02

### Changed

- Rubric `gbf-09-hud-ui-designer` updated from 2.0.0 to 2.1.0: `readable-combat-states:2` ("Colour distinction and greyscale survival") now checks the tested HUD palette (`cvd.paletteA`) and greyscale survival so single-palette games can measure the line without a second theme, while an optional second or alternate palette (`cvd.paletteB`) is verified in the `secondary-palette-cvd` growth check beside the grade.
- Updated `live-hud-updates-and-cost` and `wcag-luminance-and-ui-frame-gate` to record per-frame UI pass time directly from engine profiler markers instead of subtracting a separate hidden-HUD run (kept as a sanity check only).
- Added a runnable `fixtures/example-intake` build-and-grade example to `README.md` Quick start, defined "p95" in plain words, replaced internal tier wording in `README.md` and fixed the outdated "from an action game" description of `fixtures/good-pack.json`.
- Split the `contrastElements` and non-text contrast ratio questions in `hud-designer-getting-started`, added a rule to skip questions already answered in the first prompt, clarified units for touch spacing and UI frame time, and aligned growth-check artifact kind notes with `engine/build-pack.mjs --groups`.

### Added

- Failing negative test cases for every `elementContrast` and `actionBounds` receipt check, plus synthetic export rows in `fixtures/example-intake/` evidence files (showing a single-palette mobile puzzle intake).

## [2.0.0] - 2026-12-02

### Breaking

- Renamed density-independent profile and metric fields in rubric `gbf-09-hud-ui-designer` v2.0.0 from `Px` names to size names: `profile.minTextPx` to `profile.minTextSize`, `profile.minTouchTargetPx` to `profile.minTouchTarget`, `text.minPxLargeViewport` to `text.minSizeLargeViewport`, and `text.minPxSmallViewport` to `text.minSizeSmallViewport`. Older packs must rename these fields and add `profile.minUiFrames`, `profile.minTouchSpacing` and `touch.minSpacing`. (`touch.targetPx` and line id `readable-combat-states` stay unchanged for compatibility with kit fixtures.)

### Added

- Touch-target edge-to-edge spacing check (`touch.minSpacing >= profile.minTouchSpacing`) on `operability:2` with a range guard for non-negative spacing budgets, negative fixtures and getting-started onboarding question.
- Minimum frame count guard (`len(uiCost.uiMs) >= profile.minUiFrames` and `profile.minUiFrames >= 1`) on `measured-ui-cost:1` so UI p95 requires a real trace sample count instead of a single frame, with 20 frames in the synthetic worked example.
- Synthetic example intake folder (`fixtures/example-intake/`) showing intake `profile.json`, metric group files, `case-receipts.json`, and labelled synthetic capture, trace and static evidence files for `engine/build-pack.mjs`.

### Changed

- Defined `responsive-behaviour:1` as rendered font size (em box in `profile.sizeUnit`, not cap height) across `RUBRIC.json`, `localization-and-layout-check`, `hud-designer-getting-started` and `README.md` so measurements match platform dp and pt font-size floors.
- Updated `hud-designer-getting-started` Section 3 to build and stamp real packs through `engine/build-pack.mjs` instead of passing a hand-edited pack directly to `engine/lens.mjs`, and separated the wording for intake `profile.json` vs game profile and case receipts vs producer receipt.

## [1.2.0] - 2026-12-02

### Added

- Tier-u range guards across metric lines and growth checks so impossible values (negative counts, reachable actions above total HUD actions, zero text or touch sizes, negative frame times, out-of-range percentages or rates) grade U with a reason instead of a misleading pass or failure, each backed by a negative fixture expecting U.
- Explicit keyboard and gamepad focus and `actionBounds` capture steps in `localization-and-layout-check`, and a getting-started question for `minGlancePassRate`.
- Suggested starting values (labelled as suggestions the owner confirms, never defaults) and explicit capture definitions for frame production time, text outlines, dimmed overlays, text-size viewports and builds without a live deployment.

### Changed

- Rubric `gbf-09-hud-ui-designer` updated from 1.3.0 to 1.4.0: `no-text` now marks `information-priority:2`, `responsive-behaviour:1` and `measured-ui-cost:2` N/A so wordless games can reach PASS; renamed the `measured-ui-cost` pillar to "UI cost and text expansion" and explained the weight transfer; rewrote unreachable level 0 anchors clearly with "Not emitted" wording.
- Split stacked getting-started questions into one question per turn and aligned UI budget guidance across all skills and docs to the single-scalar `uiBudgetMs` on the weakest supported device (never pooling fast and slow devices in `uiCost.uiMs`).
- Clarified that `contrast.source` is self-declared and checked by the reviewer, that `contrast.pairs` holds text pairs checked against `profile.minContrast` while per-element minimums live in `receipts.elementContrast`, and that combining `no-touch` and `touch-only` marks the whole Operability pillar N/A in the shared engine.

## [1.1.0] - 2026-12-01

### Added

- New skill `localization-and-layout-check` covering the string inventory and hard-coded string scan, rendered text size measurement, orientation and safe-area checks, and pseudo-localized text expansion.
- Approved `no-text` rubric profile (`information-priority:2` N/A, `information-priority:1` = 20) for games without player-facing text.
- `hud-hierarchy` growth check (`hierarchy.glancePassRate >= P.minGlancePassRate`) paired with a timed glance test in `first-30s-onboarding-and-friction-killer`.
- Size unit fields (`profile.sizeUnit`, `profile.referenceHeightPx`) for text and touch measurements, and failing negative fixtures for every rubric condition.

### Changed

- Rubric `gbf-09-hud-ui-designer` updated from 1.2.0 to 1.3.0: `operability:1` `actionBounds` now uses `profile.navInputs` and `profile.navViewports` so mixed desktop and phone games do not have to test impossible keyboard-on-phone or touch-on-desktop combinations; level 0 to 4 anchors are written per line to match the engine's condition tiers.
- Added colour-blindness palette extraction (protan, deutan and tritan Machado 2009 simulation plus greyscale) and touch target measurement steps to `wcag-luminance-and-ui-frame-gate`.
- Reworded the template summary so it accurately reflects what is graded and marks the first-session friction list as advisory.
- Updated `HOW-TO-USE.md` and the pipeline guide so handoff lists include all optional inputs (`feel-findings`, `atlas-manifest`, `loop-report`) and all `hud-capture-set` readers.
- Raised worked example `minTextPx` to 14 dp at 720p reference height and replaced impossible `actionBounds` rows with realistic desktop navigation cases.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The EVIDENCE memory fact names the metric groups the engine reads today. It listed names from before a rename, so a bot that followed it built packs whose lines read unmeasured.
- Circular wording about readable game states replaced in README, three skills and the memory fact.
- Four stacked getting-started questions are split into single questions.
- The four domain skills gained stop conditions and what they hand back.
- The handoff table matches the manifest: `grade-record` goes to Producer.
- Worked example: real viewport sizes with per-control bounds, and per-state colours that match the contrast pairs.
- README says what a real pack needs (artifact files, their digests and a producer receipt) and names the kit's pack writer. The old line sent a copied sample pack to an INVALID grade.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of HUD and Game UI Designer: Check whether players can read the information they need, operate the controls and understand their first session on each target device.
- Rubric `gbf-09-hud-ui-designer` 1.2.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `no-touch`, `touch-only`, `fixed-orientation`, `single-language`.
- Team spec 1.0.0: produces `hud-capture-set` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `feel-findings`, `atlas-manifest`, `loop-report`.
- Shared memory: reads `decisions`, `releases`; writes `decisions`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `padReachableActions` to `navReachableActions`; `minPxAt1280` to `minPxLargeViewport`; `minPxPhone` to `minPxSmallViewport`; `screenCoverPctMaxCombat` to `screenCoverPctMaxDuringPlay`; `final-fight` to `busiest-moment`; `death` to `fail-state`. Grades are unchanged; rename these fields in older packs.
- Skill `zero-dom-thrash-combat-hud` from pre-release copies is now `live-hud-updates-and-cost`.
- Skill `near-miss-recap-and-damage-radar` from pre-release copies is now `event-cues-and-recaps`.
