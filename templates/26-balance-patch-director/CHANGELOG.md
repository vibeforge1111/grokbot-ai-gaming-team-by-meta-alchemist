# Changelog

All notable changes to Live-Ops Balance Patch Director (`gbf-26-balance-patch-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [2.0.0] - 2026-12-01

### Breaking

- Bumped rubric `gbf-26-balance-patch-director` from 1.1.0 to 1.2.0: renamed `profile.outlierPct` and `metrics.telemetry.outliersListed` to `profile.offTargetPct` and `metrics.telemetry.offTargetListed`, added `metrics.notes.internalLeaks` on `patch-notes:1`, replaced `proposals.items >= 1` with `proposals.leversRecommended <= P.maxLevers` on `patch-notes:2`, and added release blockers `live-change`, `repo-write` and `defs-mutated`.
- Post-release `outcomes` rows now require `shipped` (`{ id, shipped, observed }`) so predictions are checked against the value actually shipped rather than the tool's recommendation; rows missing `shipped` are skipped.
- `metrics.telemetry.observations` now reports the minimum `cases` count across all observations instead of a pooled sum.

### Added

- Release blockers `live-change` (`authority:1`), `repo-write` (`authority:1`) and `defs-mutated` (`authority:2`) that set verdict BLOCKED and grade 0 when triggered.
- External game-data integrity check via `audit.defsBeforeSha` and `audit.defsAfterSha` (`defsCheckSource: "owner-export-hash"`).
- `--notes-file <draft.md>` flag and `input.notesDraft` support in `balance/run.mjs` so `patch-notes:1` can grade owner-edited patch notes (`notes.source: "owner-edited-draft"`) and catch leaked internal parameter ids or owner instructions (`notes.internalLeaks`).
- `--team-artifact <file>` flag in `balance/run.mjs` to write a schema-valid `balance-patch-draft` JSON artifact.
- Per-parameter `model: "proportional" | "none"` in `balance/director.mjs` (holding non-proportional metrics instead of projecting) plus sampling interval notes (95% Wilson or rough `+/-100/sqrt(n)%`) in proposal drafts.
- Isolated failing fixtures for every condition across all 10 rubric lines (0 untested conditions) and expanded safety tests in `tests/test-safety.mjs`.

### Changed

- Made `director.render(items, true)` (`--notes`) player-facing: skips unresolved requests, drops internal follow-up instructions, and uses player-facing labels instead of internal parameter ids.
- Updated `balance-director-post-release-read` to keep previous-build `evidence:1` checks and new-build `evidence:2` packs strictly build-separated.
- Replaced generic level 1 to 3 anchors in `RUBRIC.json` with line-specific anchors and `zero` tiers for critical failures; expanded `file-to-shared-ledger` with Audit contract v1, Inputs, Steps, Output and Stop; disclosed all by-construction tool checks in `README.md` and `balance-director-getting-started`.
- Removed stale "preview engine" wording from memory facts, routines and pipeline guide.

### Fixed

- Empty capture with no requests, no observations and no `audit` now leaves `authority:1` and `authority:2` UNMEASURED (`U`) instead of running the self-probe for a free pass.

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
