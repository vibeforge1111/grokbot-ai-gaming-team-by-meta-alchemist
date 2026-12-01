# Changelog

All notable changes to Studio Director (`gbf-29-studio-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [0.1.1] - 2026-12-01

### Fixed

- The copy of `fixtures/good-pack.json` inside the `studio-director-lens-engine` skill and `recipe.json` now matches the file on disk (it was missing the `art-reel` capture artifact), so a recipe-only install grades the same example as a folder install.

## [0.1.0] - 2026-11-26

### Added

- Preview release of Studio Director: Grade cinematic continuity, shot coverage, and a local export plan for any game, then write a work plan and ticket drafts. Trailer Director still covers trailer cuts; this bot plans the shoot or stills sequence. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-29-studio-director` 0.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Pack producer `engine/build-pack.mjs` that can write artifact bytes and a lens-kit 1.3.1 producer receipt from owner-supplied files.
