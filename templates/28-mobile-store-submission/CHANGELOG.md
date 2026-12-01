# Changelog

All notable changes to Mobile App Store Submission (`gbf-28-mobile-store-submission`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.2.0] - 2026-12-01

### Added

- Rubric `gbf-28-mobile-store-submission` 1.2.0 with release blockers for leaked signing credentials (`signing:1`), blocker-severity release hardening failures such as a debuggable release build (`build-config:2`), and unauthorized build, sign, upload or store API actions (`submission:1`).
- `blockerFailures` count per check group in `mobile/review.mjs`, differentiating blocker failures (level 0) from non-blocker failures (level 1 or 2).
- Approved not-applicable rubric profiles `no-accounts` and `free-no-purchases` in `RUBRIC.json`.
- Negative fixture cases for every condition in `engine/lens.mjs` (including `complete: false` and `forbiddenAttempted`), plus safety tests for release blockers, read-only folder reports, and requirements validation errors.
- Handoffs in `template.json` and `HOW-TO-USE.md`, and team artifact reading in `store-submission-owner-answers` for `store-asset-manifest`, `access-report`, `trust-records` and `entitlement-ledger`.

### Changed

- Replaced boilerplate level 1 to 3 anchors with per-line anchors matching the engine tiers, and added an evidence populations policy heading to `RUBRIC.md`.
- Relabelled C5 as the owner's minimum iOS support policy and added the App Store Xcode and iOS SDK requirement to the getting-started blockers list.
- Added titles and severities across `fixtures/plain-checks.json` and a synthetic note to `fixtures/good-pack.json`.

### Fixed

- Folder `--report` and `--findings` commands now run without build id flags while `--out` still requires `--pack-id`, `--git-sha` and `--live-sha`.
- Improved the error message for malformed `profile.requirements.<group>` in `mobile/review.mjs`.
- Removed leftover "preview engine" wording from memory and routine prompts.

## [1.1.0] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- With no pipeline record there is no authority result, so `submission:1` reads U. It used to default to a pass.
- The release block in a gradle file is read by matching braces. A debuggable release with two-space or one-line formatting was passing.
- Key files are excluded only when a whole folder is named tests, fixtures, examples or samples. A keystore under a folder named latest was passing.
- `--live` is removed, and the bundled fixture folder is always synthetic.
- `--out` is the documented pack route, and bad input gets a one-line message.
- The plain checks example is a real non-Capacitor example.
- Stale preview claims are gone.
- The folder command in the README shows the build id flags it needs.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [1.0.0] - 2026-11-26

### Added

- First shipping release. Shared lens-kit 1.3.1 and `mobile/run.mjs`, which writes artifact bytes and a producer receipt. Submission authority comes from a pipeline export, not from this template's own source. `fixtures/plain-checks.json` is a second, non-Capacitor example.

## [0.1.0] - 2026-11-25

### Added

- Preview release of Mobile App Store Submission: Review target-specific evidence and draft a store readiness checklist for a human release owner. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-28-mobile-store-submission` 1.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `store-submission-checklist` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `store-asset-manifest`, `access-report`, `trust-records`, `entitlement-ledger`.
- Shared memory: reads `decisions`, `entitlements`, `incidents`; writes `decisions`, `releases`.
