# Changelog

All notable changes to Streamer Scout, Patch Notes & Update Hype Director (`gbf-20-streamer-hype-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [2.0.0] - 2026-12-01

### Breaking

- Rubric `gbf-20-streamer-hype-director` updated to `1.5.0`: replaced the process self-check on `player-safety:2` (and removed the colliding `metrics.receipts` group) with scored creator shortlist provenance, brand-safety, disclosure and local-draft checks (`creatorLog`, with release blocker `outreach-auto-sent`).

### Added

- Approved not-applicable profile `no-built-in-recording` for games without built-in recording or replay export (creators capture externally).
- Release blocker `outreach-auto-sent` on `player-safety:2` blocking automated creator outreach without human delivery.
- Minimum 60-frame sample check (tier `4`) on `capture-reliability:2` and isolated negative cases covering every condition on every line and growth check (0 untested conditions in `lens-coverage.mjs`).
- Explicit team artifact output paths for `creator-shortlist` and `patch-notes-draft` in the corresponding skills.

### Changed

- Replaced boilerplate level 1 to 3 anchors with line-specific anchors and trimmed internal migration history from the public rubric header.
- Expanded `fixtures/good-pack.json` to 60 paired capture frames and 4 commit-backed patch note lines matching `claims: 4`.
- Split the ambiguous onboarding question in `streamer-hype-getting-started` into separate single questions for built-in recording, streamer mode, spectator mode and share links.
- Aligned `creator-shortlist-scout` with the engine's `sourceRef` check and updated `template.json` `handoffs.takesFrom` to match `HOW-TO-USE.md`.

### Fixed

- Fixed `art-creatorLog` sharing `static/notes.json` in `fixtures/good-pack.json` (now `static/creatorLog.json`).
- Removed leftover "Spectate" and live-match wording from `RUBRIC.json` and `engine/lens.mjs` `--meta` strings.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The EVIDENCE memory fact names the metric groups the engine reads today. It listed names from before a rename, so a bot that followed it built packs whose lines read unmeasured.
- The memory fact no longer denies the `no-streamer-mode` profile, and the first prompt and onboarding offer it.
- The stream delay example is two minutes instead of 800 ms, with the reason given.
- The capture receipt numbers agree with the samples, and the creator log has its own artifact.
- An impossible negative value for `truthful-claims:1` (9 of 2) is now 1.
- Stop conditions added to two skills, and Hands to names Support Desk (23).
- README says what a real pack needs (artifact files, their digests and a producer receipt) and names the kit's pack writer. The old line sent a copied sample pack to an INVALID grade.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of Streamer Scout, Patch Notes & Update Hype Director: Match creators to your intended audience and turn verified build changes into patch notes and updates for players.
- Rubric `gbf-20-streamer-hype-director` 1.4.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `no-spectator-mode`, `no-share-links`, `no-streamer-mode`.
- Team spec 1.0.0: produces `patch-notes-draft` 1.0.0, `creator-shortlist` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `change-list`, `economy-change-list`, `balance-patch-draft`, `clip-list`, `media-export-manifest`, `store-asset-manifest`, `fairness-findings`, `work-plan`.
- Shared memory: reads `decisions`, `releases`, `balance`; writes `decisions`, `releases`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `spectateLinks` to `spectatorLinks`; `spectateRead` to `spectatorRead`; `openedLiveMatch` to `openedIntendedView`; `spectate-links` to `spectator-links`; `spectate` to `spectatorPolicy`. Grades are unchanged; rename these fields in older packs.
- Skill `eliminated-player-ghost-director-loop` from pre-release copies is now `stream-and-replay-features-review`.
- Skill `creator-fit-roi4d-scout-engine` from pre-release copies is now `creator-shortlist-scout`.
