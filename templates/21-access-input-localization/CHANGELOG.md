# Changelog

All notable changes to Game Accessibility, Controls and Localization QA (`gbf-21-access-input-localization`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [2.1.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/fuPf9wl3WynOHRy6-7Vgd, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [2.1.4] - 2026-12-05

### Changed

- The template is now called "Game Accessibility, Controls and Localization QA" (it was "Access, Input and Localization QA"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Check whether players can navigate, read and control your game with every supported controller, keyboard, touch screen, language and accessibility setting."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a screenshot of your settings menu, plus the inputs and languages you support). `template.json` carries that line as `firstSend`.

## [2.1.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "hexagon" is now "hex" and avatar colour "teal" is now "cyan". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

## [2.1.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged, except that the ONBOARDING fact's longest sentences are now shorter sentences asking the same questions.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [2.1.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [2.1.0] - 2026-12-04

### Added

- `access-input-localization-lens-engine-part-2` and `access-input-localization-lens-engine-part-3`: the files bundled with `access-input-localization-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `access-input-localization-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [2.0.1] - 2026-12-02

### Added

- Added 60 fps ramped luminance flash tests (5 Hz blocking at grade 0 and 2 Hz passing at grade 100) to `tests/test-build-pack.mjs` to exercise peak-to-trough flash detection in `lens-kit` 1.4.0 in both directions.
- Added onboarding questions in `access-input-localization-getting-started` for `navigationRecovery`, `cueMatches` and `stringGuard` case lists so every receipt family in the rubric is agreed during setup.

### Fixed

- Switched `tests/test-build-pack.mjs` root path resolution to `fileURLToPath` so the test runs cleanly on Windows and in folders whose paths contain spaces.
- Replaced the undefined "audit corrections list" phrase in `draft-ledger-ticket` with a concrete local `corrections.md` file in the owner's drafts folder.

## [2.0.0] - 2026-12-02

### Breaking

- Renamed skill `file-to-shared-ledger` to `draft-ledger-ticket` to match the local-draft safety default (nothing is filed automatically; the human reviews and files). Update saved skill names and prompts that invoke `file-to-shared-ledger`.

### Added

- Rubric `gbf-21-access-input-localization` 1.6.0 (lens `1.6.0`): added `journey.devicesTested` and `journey.tasksTested` to `input:1` (with `sampleFields.journey: ["devicesTested"]`) so untested devices or tasks read `U` with no false ticket while tested failures grade level 0.
- Producer test `tests/test-build-pack.mjs` covering `fixtures/example-intake/` round-trip grading, missing-artifact refusal on a real intake folder, untested-device `U` vs tested-failure level-0 behavior on `input:1`, and negative flash rate handling (`unmeasuredBlockers` includes `flash-safety`).
- Enriched the 10 main synthetic intake evidence files under `fixtures/example-intake/` with realistic multi-row sample observations.

### Changed

- Removed unused `flash.flashAreaShare` from `motion-and-flash-comfort:2` and clarified across rubric, README and `motion-flash-comfort-check` that `luminanceSeries`, `maxFlashesPerSecond` and `redFlashesPerSecond` are measured over the whole frame or qualifying flash area per the safety guideline (excluding small sub-threshold icons).
- Aligned `localeCaptures` `truncations == 0` receipt failure cap on `localization-readiness:2` to level 0 (matching `locale.truncations == 0` and anchor 0).
- Wired optional `.grokbot-team/artifacts/hud-capture-set/` (from HUD 09) directly into `readability-and-caption-evidence` as candidate scenes for rendered text size, contrast and colour-backup checks.
- Promoted menus and error-state onboarding out of the conditional sound branch in `access-input-localization-getting-started` into its own top-level question (asked even under `no-information-sound`), and added explicit instructions to skip already-answered first-prompt questions and name which answers were taken.
- Pointed the synthetic intake walkthrough commands in `README.md`, `HOW-TO-USE.md` and `access-input-localization-getting-started` to `/tmp/pack-21` so trying the example does not leave untracked files in the template folder.

### Fixed

- Synced `engine/lens.mjs` `lensVersion` to `1.6.0` alongside rubric `v1.6.0`.

## [1.3.0] - 2026-12-02

### Added

- Rubric `gbf-21-access-input-localization` 1.5.0: added `menuChecks` (menu x device `reachable` receipt) and `errorChecks` (`saysWhat` and `saysNext` receipt) to `captions-and-assistive-info:2`, and upgraded `motion-and-flash-comfort:2` with WCAG luminance series evaluation (`flashesPerSecondMax(flash.luminanceSeries, flash.fps)` + `luminance-flash-safety` release blocker), saturated-red flash rate (`flash.redFlashesPerSecond <= P.maxRedFlashesPerSecond` + `red-flash-safety` release blocker), and `flash.flashAreaShare` range guards (`0..1`).
- Runnable synthetic intake folder `fixtures/example-intake/` covering all 10 metric groups, `profile.json`, `case-receipts.json` and labelled placeholder evidence files so owners can test `engine/build-pack.mjs` end to end before building their own pack.
- Negative fixture cases for `menuChecks` (unreachable menu, mismatched device), `errorChecks` (missing what/next guidance), `luminanceSeries`, `redFlashesPerSecond`, non-positive `fps`, and out-of-range `flashAreaShare`.

### Changed

- Updated `RUBRIC.json` `gameProfile` from placeholder `"your-game-profile@1.0.0"` to `"owner-configured (pack.profile)"` and removed unused `pseudoExpansion` from `fixtures/good-pack.json` (pseudo-locale expansion is configured per case via `case.minExpansion` in `profile.cases.localeCaptures`).
- Split stacked locale-viewport and pseudo-locale expansion onboarding question in `access-input-localization-getting-started/SKILL.md` into two separate questions and added `maxRedFlashesPerSecond` and `menus`/`errorChecks` prompts.

### Fixed

- Corrected `README.md`, `motion-flash-comfort-check/SKILL.md` and `access-input-localization-getting-started/SKILL.md` to state accurately that `promisedReductions: 0` without `motionPairs` receipts leaves `motion-and-flash-comfort:1` at `U` with a measured level-2 finding and candidate ticket (and fails at level 2 directly when `motionPairs` receipts exist).
- Aligned `access-report` `area` guidance in `access-input-localization-getting-started/SKILL.md` and `file-to-shared-ledger/SKILL.md` to the five `spec/artifacts/access-report.schema.json` enum values (`input`, `readability`, `motion`, `captions`, `locale`).
- Replaced judged-lines boilerplate in `README.md`, `PROMPTS.md` and `MEMORY.md` with plain statements that every line in this rubric is computed, and capitalized `. A pack needs` in `MEMORY.md`.

## [1.2.0] - 2026-12-02

### Added

- Rubric `gbf-21-access-input-localization` 1.4.0: made `navigationRecovery` remap and disconnect expectations per-case (`expectRemapped`/`expectRecovered`, allowing `"na"` on built-in touch screens while testing `focusRestored` on every device); added `reducedAmplitude < row.normalAmplitude` check to `motionPairs`; split `readability:1` contrast into normal (`text.pairs`/`minContrast`) and large text (`text.largePairs`/`minContrastLarge`); added caption legibility fields (`textPx >= minCaptionPx`, `backgroundPlate`, `speakerLabelled`) to `cueMatches`; added `expansionRatio >= case.minExpansion` and `rtlLayoutOk` to `localeCaptures`; added tier-u range guards on count and pixel metrics.
- Negative fixture cases for `navigationRecovery` remap/disconnect failures, unreduced motion vs `normalAmplitude`, large-text contrast, caption legibility, pseudo-locale expansion, RTL layout, and every tier-u range guard.
- Clear measurement definitions for overlay text visibility, smallest-viewport text sizing, and contrast with opaque outlines/plates in `readability-and-caption-evidence`, plus `access-report` JSON item mapping (`area`, `finding`, `blocker`) in `access-input-localization-getting-started` and `file-to-shared-ledger`.

### Changed

- Updated `access-input-localization-getting-started` to include `engine/build-pack.mjs`, `engine/write-pack.mjs` and `engine/team-memory.mjs`, document the `build-pack.mjs` intake workflow (including `case-receipts.json`), split stacked follow-up questions, add suggested owner starting values and per-case `maxAmplitude` onboarding, and list all four approved profiles in reporting.
- Wired `dialogue-draft` (14) into `readability-and-caption-evidence` and `string-inventory-and-pseudo-locale`, and aligned `Takes from` in `template.json` and `HOW-TO-USE.md`.
- Updated `README.md` and `HOW-TO-USE.md` Quick start and intake instructions to include `build-pack.mjs` and `case-receipts.json`.

### Fixed

- Fixed `README.md` `input:1` failure level description (`level 0 on failure`, not level 1), documented level-0 caps, trimmed stray spaces inside code spans, and fixed the missing comma in `MEMORY.md` onboarding fact.

## [1.1.0] - 2026-12-01

### Added

- Rubric `gbf-21-access-input-localization` 1.3.0 with approved not-applicable profiles `no-information-sound` and `no-motion-effects` (flash safety continues to block release under every profile).
- Condition `motion.promisedReductions >= len(P.motionScenarios)` on `motion-and-flash-comfort:1` (with `motion.measuredCases` as sample population) so a game with declared motion scenarios and zero reduction options fails at level 2 instead of reading U.
- Negative fixture cases covering every condition in `engine/lens.mjs`.
- `Output` section and explicit `Stop:` condition in `skills/file-to-shared-ledger/SKILL.md`, plus platform text-size guidance in `readability-and-caption-evidence` and `access-input-localization-getting-started`.

### Changed

- Replaced boilerplate level 1 to 3 anchors with per-line anchors matching engine tiers, and shortened the `migration` note in `RUBRIC.json`.

### Fixed

- Renamed leftover `lobby`, `match` and `rematch` case and artifact ids in `fixtures/good-pack.json` to `title-screen`, `core-play` and `play-again`, and fixed `de-wide`/`de-compact` artifact paths.
- Aligned `fixtures/good-pack.json` summary counts (`motion.promisedReductions`, `motion.appliedInPairedCaptures`, `motion.measuredCases`, `remap.measuredCases`, `locale.measuredCases`) with their receipt rows.
- Fixed outdated "without a mouse or touch" menu wording in `HOW-TO-USE.md` and the pipeline guide to match supported-input menu checks.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- Touch-only games are told to measure menus with touch. The old text told them to leave the line unmeasured.
- The flash skill explains area, luminance change and saturated red, and no longer claims a check the engine does not make.
- The worked example has real caption text and one real locale.
- An impossible negative value for captions (20 of 2) is now 1.
- Stop conditions added to four skills, and Hands to names the real readers.
- README says what a real pack needs (artifact files, their digests and a producer receipt) and names the kit's pack writer. The old line sent a copied sample pack to an INVALID grade.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of Access, Input and Localization QA: Check whether players can navigate, read and control your game across supported inputs, languages and accessibility settings.
- Rubric `gbf-21-access-input-localization` 1.2.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `single-language`, `single-input`.
- Team spec 1.0.0: produces `access-report` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `hud-capture-set`, `audio-mix-report`, `tracker-export`, `dialogue-draft`.
- Shared memory: reads `decisions`, `releases`; writes `decisions`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `navigableByKeyboardAndPad` to `navigableWithSupportedInputs`; `lobby` to `title-screen`; `rematch` to `play-again`; `match` to `core-play`; `pad` to `gamepad`; `mouse` to `keyboard-mouse`. Grades are unchanged; rename these fields in older packs.
