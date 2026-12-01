# Changelog

All notable changes to Community Support and Moderation Desk (`gbf-23-support-moderation-desk`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.1.0] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- `support/build-pack.mjs` is documented, with its intake files. The docs no longer say no tool writes a pack.
- A missing answer no longer counts as a pass: a probe with no `pauseHolds` result, or no unknown-action probe at all, reads as a miss.
- Knowledge-base approval follows the reviewer's `approvedRevisions` list. An edited entry loses approval.
- A fixture folder marked synthetic always gives a synthetic pack.
- The sensitive-text filter also refuses links without a scheme, handles, phone numbers and more payout address formats.
- Bad or missing input prints one line and exits 1.
- An unanswered safety field is a miss, never a pass: a tool with no exposure answer, a probe with no live or executed answer, a case with no outbound count, and a privacy file with no answer for direct contact or identifiers all count against their lines. An intake without them used to grade PASS.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [1.0.0] - 2026-11-26

### Added

- First shipping release. Shared lens-kit 1.3.1 and `support/build-pack.mjs`, which writes artifact bytes and a producer receipt from owner-supplied intake. Grades come from that intake, not from this template's own source. Worked examples: a crisis draft, a protected-role case, and an empty queue.

## [0.1.0] - 2026-11-25

### Added

- Preview release of Community Support and Moderation Desk: Prepare support replies, moderation reviews and case digests from redacted local intake. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-23-support-moderation-desk` 1.2.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `support-case-draft` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `incident-report`, `entitlement-ledger`, `patch-notes-draft`.
- Shared memory: reads `decisions`, `incidents`, `entitlements`, `releases`, `balance`; writes `decisions`, `incidents`.
