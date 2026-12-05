# Changelog

All notable changes to First Session Director (starter) (`kit-00-starter-template`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.1.0] - 2026-12-04

### Added

- `starter-template-lens-engine-part-2`: the files bundled with `starter-template-lens-engine` are now split across 2 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `starter-template-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of First Session Director (starter): Starter example: grades the first session of a game for time to fun, clarity, friction, stability and a reason to return.
- Rubric `kit-00-starter-template` 1.0.1 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads only the owner's game profile and evidence pack.
- Shared memory: reads `decisions`; writes `decisions`.
