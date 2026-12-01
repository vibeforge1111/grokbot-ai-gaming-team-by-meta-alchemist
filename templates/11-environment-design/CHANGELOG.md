# Changelog

All notable changes to Environment Design Director (`gbf-11-environment-design`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [2.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- Stacked onboarding questions are split into single questions.
- Worked example agrees with itself: the landmark device is one of the listed devices.
- A new step writes the layout brief.
- README says a fixed-board game usually stays CONDITIONAL, and says what a real pack needs.
- Hands to and Takes from name the real readers and inputs.

## [2.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [2.0.0] - 2026-11-25

### Breaking

- The optional entry-scene skill (interactive decorations on a title, menu or hub screen) is renamed `entry-scene-optional-interactions`; the old name carried an internal codename. The method is the same. Save the skill again under its new name and update any routine or prompt that names it.

## [1.0.0] - 2026-11-25

### Added

- First public release of Environment Design Director: Review placement, sightlines and visual cues so players can identify landmarks and navigate the spaces in your game.
- Rubric `gbf-11-environment-design` 1.2.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `no-location-overlays`.
- Team spec 1.0.0: produces `layout-brief` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `asset-budget-report`, `hud-capture-set`.
- Shared memory: reads `decisions`, `releases`; writes `decisions`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `regionCards` to `locationOverlays`; `cardStates` to `overlayStates`. Grades are unchanged; rename these fields in older packs.
- Skill `scene-graph-curb-and-surface-uniformity-auditor` from pre-release copies is now `placement-and-support-surface-auditor`.
