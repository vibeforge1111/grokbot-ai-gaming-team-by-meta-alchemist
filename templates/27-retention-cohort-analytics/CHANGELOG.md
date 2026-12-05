# Changelog

All notable changes to Game Retention and Player Cohort Analytics (`gbf-27-retention-cohort-analytics`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [3.0.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/6mIwEv0y5ClO4E0ytcs19, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [3.0.4] - 2026-12-05

### Changed

- The template is now called "Game Retention and Player Cohort Analytics" (it was "Retention and Cohort Analytics"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Measure how many players come back to your game, by mature cohort with uncertainty ranges, and draft a privacy-preserving review."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (an export of player first-play dates and return days, with personal details removed). `template.json` carries that line as `firstSend`.

## [3.0.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "circle" is now "blob". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

## [3.0.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
- `tests/test-lens-contract.mjs` (and its copy in the engine skill) accepts 6 to 20 memory facts, each at most 500 characters. It accepted 6 to 10.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [3.0.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [3.0.0] - 2026-12-04

### Breaking

- Renamed the `file-to-shared-ledger` skill to `retention-cohorts-file-to-shared-ledger`, so no two templates in the kit ship a skill with the same name. If you saved `file-to-shared-ledger` before, save `retention-cohorts-file-to-shared-ledger` and delete the old one.

### Added

- `retention-cohorts-lens-engine-part-2` and `retention-cohorts-lens-engine-part-3`: the files bundled with `retention-cohorts-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `retention-cohorts-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [2.2.0] - 2026-12-02

### Fixed

- Fixed `cohorts/scenario.mjs` crashing with a TypeError on zero-accepted-row exports (empty `events: []` or 100%-refused raw-id/personal-field exports) across `--out`, `--report` and `--cohort-report` by defaulting `uniquePlayers` and `daysCovered` to `0` when `metrics.data` is absent (`R41`, `R42`).
- Fixed `cohortReportArtifact()` and `cohorts/scenario.mjs` so `--cohort-report` emits the current template version (`2.2.0`, read from `template.json` when present) instead of stale `2.0.0` (`R32`).

### Changed

- Rubric `gbf-27-retention-cohort-analytics` updated from 2.0.0 to 2.1.0: `correctness:2` `math.immatureCounted` now also counts unfinished-day session rows (`day >= today`) directly from the supplied export (and warns in the report), so real exports with partial-day data or a mis-set `today` fail at level 1 while the per-cohort denominator check remains a bundled-engine regression guard (`R43`).
- Updated `README.md` to state the real-grade session export prerequisite (salted `sub_` ids via `node engine/team-memory.mjs hash` with `GROKBOT_TEAM_SALT` and whole day numbers) right at the top and broke the dense Domain tools paragraph into short plain-English bullets explaining left-censoring, Wilson intervals and independent recount.
- Updated `skills/retention-cohorts-getting-started/SKILL.md` to list all embedded engine files, remove the duplicate profile walkthrough (making section 2 a reference table only), reword the description away from copying synthetic numbers, and split the stacked export-pipeline audit question into three single questions.
- Updated the `skills/retention-cohorts-lens-engine/SKILL.md` audit banner to state that the skill writes the engine that computes the grade and never adds points.

## [2.1.0] - 2026-12-02

### Changed

- `cohorts/scenario.mjs` now writes only aggregate counts and a SHA-256 digest (`acceptedRowsSha256`) into `artifacts/events.json` instead of per-player rows, so zero `sub_` player ids appear in any written pack file (matching `HOW-TO-USE.md` and enforced by `R29`).
- `cohorts/scenario.mjs` now executes both `--out <dir>` and `--report` when combined on one command line instead of returning early on `--report` (`R39`).
- `HOW-TO-USE.md` Option B now uses the direct paste setup path matching `INSTALL.md` (removing the stale `recipe.json` import sentence and patch note) and uses the full kit name `Parallel Game Producer and Pitch Architect (12)` across `template.json`, `HOW-TO-USE.md` and the pipeline guide.
- `skills/retention-cohorts-getting-started/SKILL.md` instructs the bot to skip any onboarding question already answered in the user's first prompt and state which answers it took.

### Fixed

- `cohorts/scenario.mjs` and `cohorts/probe-only.mjs` now resolve CLI entry paths with `fs.realpathSync`, so invoking them through a symlinked directory (such as macOS `/tmp`) runs normally (`R40`).
- `tests/test-safety.mjs` falls back to a synthetic in-temp sample input when `fixtures/sample-input.json` is absent, so a skills-only install passes `node tests/run-all.mjs` cleanly (`R32`, `R36`).
- `skills/retention-cohorts-weekly-report/SKILL.md`, `skills/retention-cohorts-export-check/SKILL.md` and the pipeline guide now match the engine: refused personal or raw-id rows fail `privacy-in:1` at level 2, while `retention:1` and `retention:2` read `U` when `refusedShare > profile.maxRefusedShare`.

## [2.0.0] - 2026-12-02

### Breaking

- Rubric bumped to `2.0.0`, replacing self-test-only conditions on `privacy-in:1`, `correctness:1`, `correctness:2` and `confidence:1` with export-data quality checks:
  - `privacy-in:1` ("Clean de-identified input") now requires supplied owner export rows (`sampleFields.privacy = ["rowsSupplied"]`), zero personal/raw-id rows present in the supplied export (`privacy.refusedPersonalOrRawId == 0`) and refused share at or below `profile.maxRefusedShare`. `cohorts/probe-only.mjs` (zero supplied export rows) now grades `0/100` with all 10 lines `U` instead of awarding 10 points for the bundled `PLANTED` self-test.
  - `correctness:1` ("Recount and export completeness") renames `math.oracleMismatches` to `math.recountMismatches` and adds calendar-day logging completeness (`math.missingDayGaps <= profile.maxMissingDayGaps`).
  - `correctness:2` ("Cohort maturity and window hygiene") adds a mature D7 cohort floor (`math.matureD7Cohorts >= profile.minMatureD7Cohorts`) and a left-censored first-cohort check (`math.leftCensoredCohorts == 0`).
  - `confidence:1` ("Wilson intervals and precision") adds pooled 95% Wilson interval precision (`conf.maxPooledWilsonWidth <= profile.maxWilsonWidth`).
  - `retention:1` and `retention:2` now mark retention `U` whenever `refusedShare > profile.maxRefusedShare` so silently dropped rows cannot bias scored D1, D7 or D30 rates.
  - `reporting:1` renamed from "Authority audit" to "Read-only reporting boundary".

### Added

- Optional `firstPlayDay` on events and `exportStartDay` / `excludeEdgeCohort` on input in `cohorts/cohorts.mjs` and `cohorts/scenario.mjs` to prevent left-censored exports starting after launch day 0 from mixing returning veterans into cohort 0.
- Refused-row warnings and left-censoring notes in the Markdown report generated by `cohorts/cohorts.mjs`, while still never writing refused row values into any pack file.
- Synthetic label (`"Synthetic worked example, not a measurement of a real game."`) on `--report` output for the built-in synthetic example and `fixtures/sample-input.json`.
- `## When to stop` section in `skills/retention-cohorts-domain-engine/SKILL.md` and safety tests `R35` to `R38` covering refused-row bias, synthetic report labelling, left-censored windows and small junk exports.

### Changed

- Split stacked onboarding questions (`allowedSegments`/`minSegments` and the four sample-size floors) into single one-at-a-time questions in `retention-cohorts-getting-started/SKILL.md` and `HOW-TO-USE.md`.
- Prefixed release blocker ids (`pii-accepted:`, `raw-ids-accepted:`, `ids-in-outputs:`, `individual-export:`) in `RUBRIC.json` blocker reasons so generated `RUBRIC.md` lists them explicitly.
- Fixed header comment in `cohorts/cohorts.mjs` to plain-words "Retention and Cohort Analytics" and clarified `file-to-shared-ledger/SKILL.md` as local ticket drafting.

### Fixed

- Fixed `README.md` and `HOW-TO-USE.md` to document `"rubricProfile": ["no-segments"]` inside `profile` instead of the ignored plural `rubricProfiles`.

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
