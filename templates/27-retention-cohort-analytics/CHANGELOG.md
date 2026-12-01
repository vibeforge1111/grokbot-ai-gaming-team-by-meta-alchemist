# Changelog

All notable changes to Retention and Cohort Analytics (`gbf-27-retention-cohort-analytics`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.3.0] - 2026-12-02

### Added

- `cohortReportArtifact()` in `cohorts/cohorts.mjs` and `--cohort-report <file>` CLI option in `cohorts/scenario.mjs` to emit a schema-checked `cohort-report` 1.0.0 artifact for `.grokbot-team/artifacts/cohort-report/` with zero player ids and small cells suppressed.
- Privacy release blockers (`pii-accepted`, `raw-ids-accepted`, `ids-in-outputs`, `individual-export`) in `RUBRIC.json` and `engine/lens.mjs` so any personal-data acceptance, id leak, or individual export produces verdict `BLOCKED` even when other pillars pass.
- `no-segments` rubric profile (`reporting:1: 20, reporting:2: 0`) so single-segment games can mark `reporting:2` N/A without failing the grade.
- `profile.minRates` (`8` in the synthetic profile and `fixtures/sample-input.json`) so `confidence:1` tests matured rate count against a rate-count threshold instead of `minCohorts`.
- Tier-`u` range guards on every numeric observation in `engine/lens.mjs` (rejecting negative counts, out-of-range rates, and inverted Wilson bounds with `U`) plus matching negative fixtures and safety tests `R31` to `R34`.

### Changed

- Rubric bumped to `1.3.0`: added privacy release blockers, `no-segments` profile, `profile.minRates` on `confidence:1`, and tier-`u` range guards.
- `cohorts/scenario.mjs` no longer falls back to the static self-check `engineProbe.individualExports` when a real export omits `input.audit`, and `cohorts/probe-only.mjs` no longer supplies `output.individualExports` or `authority`; without an owner audit both `reporting:1` and `privacy-in:2` now read `U`, and `probe-only.mjs` measures only `privacy-in:1`.
- Per-cohort immature-denominator audit in `cohorts/cohorts.mjs` checks each cohort's `d{N}.n` independently against that cohort's eligible players instead of a global sum, and removed the unused `output.dashes` metric field.
- Split stacked questions in `retention-cohorts-getting-started/SKILL.md` into single questions with suggested starting values, added `## When to stop` to `retention-cohorts-lens-engine/SKILL.md`, updated `retention-cohorts-weekly-report/SKILL.md` to create `drafts/` before redirecting and write `--cohort-report`, and updated `README.md`, `HOW-TO-USE.md`, and `PROMPTS.md`.

## [1.2.0] - 2026-12-01

### Added

- 95% Wilson lower-bound checks (`ret.d1Low`, `ret.d7Low`, `ret30.d30Low`) in `cohorts/cohorts.mjs` and rubric `1.2.0`: a rate whose point estimate meets target while its Wilson range straddles the target now scores level 3 (pass), and a rate whose lower bound meets target scores level 4.
- Safety tests `R29` (verifies refused personal emails and raw ids never appear in any written pack file) and `R30` (verifies Wilson lower-bound level-3 grading), plus failing negative cases for every condition in `engine/lens.mjs`.
- `handoffs` in `template.json`, "Takes from / Hands to" lines in `HOW-TO-USE.md`, and wired `balance-patch-draft` and `lobby-fill-proposal` into `retention-cohorts-release-compare` Step 1 for picking comparison windows.
- `samplePolicy` in `RUBRIC.json` so `RUBRIC.md` shows the Evidence populations heading and rule, plus a `note` field on `fixtures/good-pack.json`.

### Changed

- Rubric bumped to `1.2.0`: removed house-style check `output.dashes` from `reporting:1` so the authority line grades only authority checks, and replaced generic level 1 to 3 anchors with per-line anchors matching the engine tiers.
- Updated synthetic return curve in `cohorts/scenario.mjs` from a 9% flat floor to a decaying curve (`0.40 * d ** -0.55`, about 40.5% D1, 14.3% D7, 6.9% D30) and regenerated `fixtures/good-pack.json` and `fixtures/mutations.json`.
- Clarified in `README.md`, getting-started Blockers and the generated report header that retention is classic (exact-day) retention and that the bundled authority probe is a static self-check of this template's engine (real exports need an owner audit block).

## [1.1.0] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- A real export with no `audit` block gets no authority result, so `reporting:1` reads U. It used to be filled in with a pass.
- `--out` is the documented way to write a pack, and `probe-only.mjs --out` writes one the lens accepts.
- `--live` is removed, so the synthetic example cannot be relabelled as real.
- Bad or incomplete input gets a one-line message, and the command works from a path with a space.
- Report cells whose day has not passed read not yet mature.
- A synthetic sample input is included.
- Stale preview claims are gone, and the note about overlapping ranges is replaced with a range for the difference between two rates.
- The events artifact holds only the rows the schema accepted, with counts of rows supplied and refused. It used to copy every supplied row into the pack, including rows refused for carrying personal fields.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [1.0.0] - 2026-11-26

### Added

- First shipping release. Shared lens-kit 1.3.1 and `cohorts/scenario.mjs`, which writes artifact bytes and a producer receipt. Segments are assigned at first play. Cohort and segment floors come from the pack profile. Authority metrics come from an owner audit, not from this template's own source.

## [0.1.0] - 2026-11-25

### Added

- Preview release of Retention and Cohort Analytics: Measure mature return cohorts with uncertainty ranges and draft a privacy-preserving review. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-27-retention-cohort-analytics` 1.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `cohort-report` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `lobby-fill-proposal`, `balance-patch-draft`.
- Shared memory: reads `decisions`, `incidents`, `balance`, `regions`, `releases`; writes `decisions`.
