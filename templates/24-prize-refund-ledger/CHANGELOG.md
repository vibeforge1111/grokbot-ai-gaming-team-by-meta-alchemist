# Changelog

All notable changes to Prize, Refund and Entitlement Ledger (`gbf-24-prize-refund-ledger`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.1.0] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- `engine/lens.mjs` weighted the `account-only` profile differently from RUBRIC.json. It now matches the rubric (12.5 on each of the eight remaining lines), and the contract test compares profiles and release blockers.
- The importer and the scenario run the real authority probe when the journal has no audit. A typed-in passing result is gone.
- `build-journal.mjs` marks its journal synthetic, and `scenario.mjs` refuses `--live`.
- With no `slaDays` in the profile nothing is counted as overdue, and the digest says so.
- Every instruction that redirected a pack to a file is replaced with `--out`, because a redirected pack has no receipt and grades INVALID.
- Stale preview claims are gone.
- The wallet-checks artifact holds masked addresses only. It used to hold the full known and exchange address lists. The unmasked-address count now covers everything the run writes, not only the digest.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [1.0.0] - 2026-11-26

### Added

- First shipping release. Shared lens-kit 1.3.1 and `ledger/import-claim-ledger.mjs`, which writes artifact bytes and a producer receipt from an owner-prepared journal, including claim and wallet checks. Grades come from that journal and an owner audit file, not from this template's own source. The account-only rubric profile follows the kit's not-applicable rule.

## [0.1.0] - 2026-11-25

### Added

- Preview release of Prize, Refund and Entitlement Ledger: Reconcile local claim histories against owner decisions and fulfillment evidence, then draft a review digest. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-24-prize-refund-ledger` 1.2.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `account-only`.
- Team spec 1.0.0: produces `entitlement-ledger` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `support-case-draft`, `enforcement-policy-draft`.
- Shared memory: reads `decisions`, `incidents`, `releases`; writes `decisions`, `entitlements`.
