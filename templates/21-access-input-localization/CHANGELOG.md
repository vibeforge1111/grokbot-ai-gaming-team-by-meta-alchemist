# Changelog

All notable changes to Access, Input and Localization QA (`gbf-21-access-input-localization`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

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
