# Changelog

All notable changes to Playtest and Performance Director (`gbf-02-playtest-performance`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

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
