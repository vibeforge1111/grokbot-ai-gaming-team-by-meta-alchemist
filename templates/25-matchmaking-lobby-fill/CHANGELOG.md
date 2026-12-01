# Changelog

All notable changes to Matchmaking and Region Lobby Fill (`gbf-25-matchmaking-lobby-fill`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.1.0] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- `scenario.mjs` never fills in a passing authority probe. It uses the owner's audit or runs the real probe.
- The privacy group exists only when personal rows were planted. `import-counts.mjs` no longer hard-codes a privacy pass.
- The bundled sample is always synthetic, and `--live` without an input file is refused.
- Docs use the `--out` route, and stale claims about the code are removed.
- `windowStartHour` and `windowEndHour` are in onboarding and the example profile.
- The getting-started skill names the checks that still hold by construction.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [1.0.0] - 2026-11-26

### Added

- First shipping release. Shared lens-kit 1.3.1 and pack producers (`mm/scenario.mjs`, `mm/import-counts.mjs`) that write artifact bytes and a producer receipt. Silent hours inside the declared window count as zero. The input-queue option is computed from the plan. Authority metrics come from an owner audit or export, not from this template's own source.

## [0.1.0] - 2026-11-25

### Added

- Preview release of Matchmaking and Region Lobby Fill: Measure queue fill, wait times and bot representation and draft alternatives for a human queue owner. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-25-matchmaking-lobby-fill` 1.2.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `lobby-fill-proposal` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads only the owner's game profile and evidence pack.
- Shared memory: reads `decisions`, `incidents`, `releases`; writes `decisions`, `regions`.
