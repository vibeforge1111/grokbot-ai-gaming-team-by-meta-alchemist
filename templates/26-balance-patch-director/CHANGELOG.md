# Changelog

All notable changes to Live-Ops Balance Patch Director (`gbf-26-balance-patch-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.1.0] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- `run.mjs` never fills in a passing authority probe. It uses the owner's audit or a real probe.
- The prediction check uses `profile.maxPredictionErrorPct` in place of an exact match, and reads U without it. The fixture outcomes are no longer set equal to the predictions.
- `outlierPct` has no hidden default.
- A parameter with `step` gets whole-number options (8 turns proposes 7 or 9, not 7.2).
- `--live` cannot relabel synthetic data.
- Docs use the `--out` route, and stale preview claims are replaced with what the tool does.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [1.0.0] - 2026-11-26

### Added

- First shipping release. Shared lens-kit 1.3.1 and `balance/run.mjs`, which writes artifact bytes and a producer receipt. Predictions are checked against the next build's observed outcomes. Authority metrics come from an owner audit, not from this template's own source.

## [0.1.0] - 2026-11-25

### Added

- Preview release of Live-Ops Balance Patch Director: Compare configurable numeric parameters with observed outcomes and draft bounded, reversible changes. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-26-balance-patch-director` 1.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `balance-patch-draft` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `support-case-draft`, `cohort-report`, `economy-change-list`.
- Shared memory: reads `decisions`, `incidents`, `balance`, `releases`; writes `decisions`, `balance`.
