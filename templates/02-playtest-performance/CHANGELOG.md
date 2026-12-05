# Changelog

All notable changes to Game Playtest and Performance Director (`gbf-02-playtest-performance`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [0.8.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/Bi0Dgy7Qq8KvLWYowKSlq, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [0.8.4] - 2026-12-05

### Changed

- The template is now called "Game Playtest and Performance Director" (it was "Playtest and Performance Director"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Find where playtesters get stuck and where the frame rate drops in your game, then write a local evidence pack and ticket drafts."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a recording or your notes from one playtest session, plus the device it ran on and the frame rate you are aiming for). `template.json` carries that line as `firstSend`.

## [0.8.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "circle" is now "blob". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

## [0.8.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [0.8.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [0.8.0] - 2026-12-04

### Added

- `playtest-performance-lens-engine-part-2`, `playtest-performance-lens-engine-part-3` and `playtest-performance-lens-engine-part-4`: the files bundled with `playtest-performance-lens-engine` are now split across 4 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `playtest-performance-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [0.7.0] - 2026-12-02

### Added

- Rubric 0.6.0 adds `profile.minStabilitySessions` (tier-4 sample floor with `>= 1` tier-u guard on `stability:1`), `profile.primaryDevice` and `profile.refreshHz` (tier-u guards on `performance:1`), and `profile.minExtraFrameSamples` (tier-4 sample floor on `performance:2`).
- Added extra-device `sampleCount` and `p95Ms` range guards on `performance:2` so missing, zero, negative or non-numeric values read U instead of passing.

### Changed

- Replaced required inline `frameMs` arrays on `performance:2` `deviceProfiles` rows with `trace` (raw CSV base name under `traces/`), derived `sampleCount` and derived `p95Ms`, keeping large real captures compact while `engine/check-intake.mjs` verifies both values against the raw CSV before packing.
- Made `engine/check-intake.mjs` self-contained (zero import of `prepare-intake.mjs`) so skills-only installs run every intake check cleanly from `playtest-performance-lens-engine`.
- Updated suggested `hitchThresholdMs` from `33.34` ms (on a 60 Hz vsync boundary) to `25` ms (1.5x refresh interval) and expanded synthetic extra-device CSVs to 300 frames (5 s at 60 Hz).
- Updated `HOW-TO-USE.md` to remove the stamp route for real packs (the producer now refuses stamping when intake checks exist), name `prepare-intake.mjs` and `check-intake.mjs` under Option C, update `PROMPTS.md` to `17.7` ms, add standalone `stability.json` `artifact`/`measuredCases` guidance to `frame-time-and-pacing-capture`, add `Producer (12)` on `ticket-draft` in `README.md`, and fix `capture_length_s=27.2` in `fixtures/example-failing-intake/static/identity-check.txt`.

### Fixed

- Rejected `null` or non-object JSON files cleanly in `engine/check-intake.mjs` and `engine/prepare-intake.mjs`, and rejected bare or flag-prefixed `--trace` arguments with exit 2.

## [0.6.0] - 2026-12-02

### Added

- Rubric 0.5.0 requires raw present-interval arrays (`frameMs`) on every `performance.deviceProfiles` row on `performance:2` so extra devices are computed from raw captures rather than hand-typed `p95Ms` numbers.
- Added `engine/check-intake.mjs` (embedded in `frame-time-and-pacing-capture`) so `engine/build-pack.mjs` automatically checks `traceReportedSha` against `profile.liveSha`, verifies every `frameDeltaMs` entry against `|primaryFrameMs[i] - primaryFrameMs[i - 1]|` and raw trace CSV values, and verifies every extra device's `p95Ms` against its raw `frameMs` intervals before packing.
- Added synthetic extra-device raw CSV traces (`traces/desktop-frames.csv` and `traces/mid-phone-frames.csv`) to `fixtures/example-intake/` and `fixtures/example-failing-intake/`.

### Changed

- Updated suggested 60 Hz present-interval budget from `16.67` ms to `17.7` ms (refresh interval plus ~1 ms vsync/compositor jitter headroom) across `README.md`, `HOW-TO-USE.md`, `playtest-performance-getting-started`, and synthetic fixtures so smooth vsynced 60 Hz captures do not fail on normal scatter.
- Aligned `HOW-TO-USE.md` first-run description with `playtest-performance-getting-started` (onboarding questions first, then synthetic check and real pack), noted writing `engine/prepare-intake.mjs` and `engine/check-intake.mjs` from `frame-time-and-pacing-capture` for skills-only installs, added the skip-answered-questions instruction, and removed internal tier wording from `frame-time-and-pacing-capture`.

### Fixed

- Added raw evidence file steps and `"artifact"` fields to every group section and example in `skills/journey-and-scenario-capture/SKILL.md` so following the skill literally no longer leaves five capture/trace lines unmeasured (U).

## [0.5.0] - 2026-12-02

### Added

- Rubric 0.4.0 adds release blockers `crash-free-below-budget` (`stability:1`) and `wrong-build-trace` (`coverage:2`) so crashing builds or wrong-build traces return verdict BLOCKED and grade 0 instead of earning credit on other lines.
- Added `engine/prepare-intake.mjs` (embedded in `frame-time-and-pacing-capture` and tested in `tests/test-prepare-intake.mjs`) to derive `primaryFrameMs` and `frameDeltaMs` from raw present-interval or timestamp CSV traces and verify `traceReportedSha` against `profile.liveSha` before packing.
- Added `profile.openingJourney` and `profile.coreJourney` (`nonEmpty` guards on `journeys:1` and `journeys:2`) so journey definitions travel in `profile.json` across weekly runs.
- Added realistic synthetic raw evidence files in `fixtures/example-intake/` (including a 1,800-row `traces/present-frames.csv`) and a synthetic failing intake `fixtures/example-failing-intake/` showing a failing `performance:1` line and drafted ticket.

### Changed

- Redefined `performance:1` `primaryFrameMs` as per-frame present intervals (such as PresentMon `MsBetweenPresents` or browser rAF intervals), derived capture duration directly from `sum(primaryFrameMs) / 60000` (removing self-reported `captureMinutes`), and added a tier-u guard requiring `len(frameDeltaMs) == len(primaryFrameMs) - 1`.
- Renamed template root avatar file from `profile.json` to `bot-profile.json`, defined `bands` (`profile.bands.minCases`) in `HOW-TO-USE.md`, named `"rubricProfile": "single-device"` explicitly in `README.md` and `HOW-TO-USE.md`, and replaced "computed gate" anchor wording with plain "lens" wording.

### Fixed

- The example intake names a labelled synthetic capture or trace file for each group whose lines need one. A group file holds written-down numbers, so the kit now treats it as static evidence only.

## [0.4.0] - 2026-12-02

### Added

- Rubric 0.3.0 adds tier-u range guards on completion shares, crash-free share, durations, frame times, pacing deltas, capture minutes, heap values and counts so impossible values (such as negative frame times or shares above 1) read U instead of passing.
- Added consecutive frame-to-frame pacing check (`frameDeltaMs` p95 against `pacingDeltaP95MaxMs`) and normalized hitches on `performance:1` to hitches per minute (`hitchesPerMinMax` with `captureMinutes`).
- Added `identity.traceReportedSha` on `coverage:2` and renamed the line honestly to "Capture conditions and build-match confirmation recorded".
- Added a "When to stop" section to `playtest-performance-lens-engine`.

### Fixed

- Replaced self-reported `profilesMeasured` and duplicated `primary` budget on `performance:2` with `coversTasks` over `extraProfiles` and `deviceProfiles`, so omitting a required device row drops `performance:2` to level 0 instead of passing.
- Expanded `fixtures/good-pack.json` and `fixtures/example-intake/performance.json` to 1,800 synthetic frames (30 s at 60 Hz, `minFrameSamples: 1800`) and labelled `fixtures/example-intake/profile.json` with `"synthetic": true` so built example packs stay synthetic.
- Defined frame time as frame production time (not display interval), added suggested starting thresholds and up-front `single-device` profile confirmation to `playtest-performance-getting-started`, noted skipping already-answered questions and repo-clone-only `fixtures/example-intake`, updated `HOW-TO-USE.md` to build via `build-pack.mjs` before grading, aligned `PROMPTS.md` with `routines.json`, fixed `scenarios.static.json` shape wording, and fixed `evidence-pack` consumer claims across README, HOW-TO-USE and the pipeline guide.

## [0.3.0] - 2026-12-01

### Breaking

- Renamed `autonomous-browser-playtest` to `journey-and-scenario-capture` and `frame-pacing-and-gpu-profiler` to `frame-time-and-pacing-capture` so skill names match what the preview actually ships and measures.

### Added

- Rubric 0.2.0 adds frame pacing checks on `performance:1` (`p99` budget `frameP99BudgetMs`, hitch count above `hitchThresholdMs` within `hitchesMax`, and profile-driven `minFrameSamples`).
- Added profile-driven per-device frame budgets (`extraFrameBudgetsMs`) checked against `performance.deviceProfiles` via `withinShare` on `performance:2`.
- Added isolated negative fixtures for every condition across all ten lines, plus level-0, level-2 and level-3 tier cases.
- Shipped a labelled synthetic intake folder under `fixtures/example-intake/` so newcomers can test `engine/build-pack.mjs` and inspect a stamped pack with a producer receipt.
- Documented how optional team inputs (`feel-findings`, `loop-report`, `hud-capture-set`) are used in the capture skills.

### Changed

- Replaced redundant header-boolean checks on `coverage:2` with `identity.traceMatchesLiveSha` and `identity.captureConditionsRecorded`, and standardized `measuredCases` to capture sessions across `performance.json` and `identity.json`.
- Separated `scenarios:1` (trace coverage with profile-driven `scenariosMin`) from `scenarios:2` (`failedUnrecorded` and `unexplainedFails`), moved hard-coded minimums (`minOpeningAttempts`, `minHeapSessions`, `openingShareFloor`) into the profile, expanded `fixtures/good-pack.json` to 120 synthetic frame samples, and replaced boilerplate level anchors with concrete line-specific anchors and `zero` failure tiers.

## [0.2.0] - 2026-12-01

### Changed

- HOW-TO-USE names each intake file and its fields, says `node engine/build-pack.mjs --groups` lists them, and says a real pack with missing files is refused. The old route of copying the sample pack and setting synthetic to false is gone, because an unstamped real pack grades INVALID.
- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The pack producer is now the kit's shared one. It reads its file list from this template's own lens (`node engine/build-pack.mjs --groups`) and refuses a real pack whose evidence files are missing. The old producer wrote a stand-in file for a missing one.
- The getting-started skill asks one thing per question, covers every profile key the lens reads and names the key.
- Each evidence skill names every field the lens reads with its unit, its output and a stop condition.
- The lens-engine skill carried the engine twice. It now has one copy.
- The frame skill gives capture conditions and asks for the longest frame in the report.
- The `minCases` guidance no longer suggests raising counts.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

### Added

- `engine/build-pack.mjs` writes a pack and a lens-kit 1.3.1 producer receipt from owner-supplied journey and frame files, or by stamping an existing pack. This template stays preview until it has worked examples from at least two real games and a live capture grade.

## [0.1.0] - 2026-11-26

### Added

- First preview of Playtest and Performance Director. It grades opening and core journeys, planned scenarios, stability, owner-set frame-time budgets, and coverage. Skills cover getting started, frame pacing (GPU counters optional), and scripted browser playtests when the game runs in a browser. The README lists the remaining ship blockers.
