# Changelog

All notable changes to Parallel Game Producer and Pitch Architect (`gbf-12-parallel-game-producer`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.1.0] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- `engine/plan.mjs`: a role is no longer an exclusive lock. Two tasks for one role share a wave while their hours fit `profile.hoursByRole`; otherwise the second moves to a later wave. Lock conflicts now come only from named locks.
- A missing field is named in the planner's error.
- Getting-started questions 1, 2 and 10 are split into single questions.
- The team table marks `tracker-export` optional, and Quick start opens with the planner.
- Three places in the README and the handoffs skill still called a role a lock. They now match the planner.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of Parallel Game Producer and Pitch Architect: Plan parallel work against actual capacity, reconcile ticket rows and turn verified project evidence into a local pitch deck draft.
- Rewritten from scratch with a dependency planner (engine/plan.mjs); replaces a held-back version.
- Rubric `gbf-12-parallel-game-producer` 2.0.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `work-plan` 1.0.0, `pitch-draft` 1.0.0, `grade-record` 1.0.0; reads `tracker-export`, `grade-record`, `ticket-draft`, `cohort-report`, `store-submission-checklist`.
- Shared memory: reads `decisions`, `incidents`, `entitlements`, `balance`, `regions`, `releases`; writes `decisions`, `releases`.
