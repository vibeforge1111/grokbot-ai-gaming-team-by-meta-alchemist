# Changelog

All notable changes to Multiplayer Matchmaking and Lobby Fill (`gbf-25-matchmaking-lobby-fill`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [2.0.4] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/mlI1NqnEXkP6vw_yY4Le9, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [2.0.3] - 2026-12-05

### Changed

- The template is now called "Multiplayer Matchmaking and Lobby Fill" (it was "Matchmaking and Region Lobby Fill"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Measure lobby fill, queue wait times and bot share by region for your multiplayer game, and draft alternatives for a human queue owner."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a queue log or export with wait times and regions for one busy hour). `template.json` carries that line as `firstSend`.

## [2.0.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
- `tests/test-lens-contract.mjs` (and its copy in the engine skill) accepts 6 to 20 memory facts, each at most 500 characters. It accepted 6 to 10.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [2.0.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [2.0.0] - 2026-12-04

### Breaking

- Renamed the `file-to-shared-ledger` skill to `lobby-fill-file-to-shared-ledger`, so no two templates in the kit ship a skill with the same name. If you saved `file-to-shared-ledger` before, save `lobby-fill-file-to-shared-ledger` and delete the old one.

### Added

- `lobby-fill-lens-engine-part-2` and `lobby-fill-lens-engine-part-3`: the files bundled with `lobby-fill-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `lobby-fill-lens-engine`.
- `lobby-fill-domain-engine-part-2`: the files bundled with `lobby-fill-domain-engine` are now split across 2 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `lobby-fill-domain-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [1.6.0] - 2026-12-02

### Added

- Rubric 1.7.0 caps self-checked lines at level 3 unless backed by owner exports (`ownerThinRegions` on `fill-measurement:2`, `ownerProposals` on `proposals:1`, `proposals:2` and `bot-honesty:2`, and `privacyAudit` with `source: "owner-audit"` on `safety-and-privacy:2`), and adds tier-u `>= 1` range guards on `minRegionHours`, `minRegions`, `minLatencyPairs`, `minProbeAttempts` and `minWaitSamplesPerRegion` on `wait-and-devices:2`.
- Added optional `queue` field on seat events (and `profile.queue` filter) so multi-queue exports can be scoped directly.

### Changed

- Applied `minWaitSamplesPerRegion` per input group on `wait-and-devices:2` so tiny regions below the sample floor are skipped instead of skewing `primaryInputWaitGapS`.
- Updated `propose()` in `mm/fill.mjs` to skip `bot-fill` under `rubricProfile: "no-bots"`, label `humansPerHour / lobbySize` accurately as distinct humans per lobby size (ignoring repeat queues and match length), and phrase merge latency as "would play at X ms p90".
- Updated `README.md`, `HOW-TO-USE.md` and skills to add `fill.thinMismatch` to the by-construction list, describe `oracleThin` as a second code path in `mm/fill.mjs`, use dated artifact names instead of `draft.json`, split onboarding question 11 into two single questions, add a missing-sandbox stop condition to `lobby-fill-weekly-proposals`, list required `ticket-draft` schema fields in `file-to-shared-ledger`, clarify `"non-bot proposal"` in `lobby-fill-bot-honesty-check`, update the `lobby-fill-lens-engine` banner, call `mm/fill.mjs` the domain tool, clarify `planted` as an integer count, and explain "diurnal curve" in plain words.

### Fixed

- Normalized uppercase region, device and queue codes to lowercase in `mm/fill.mjs` and rejected invalid device codes explicitly instead of silently rewriting them to `"unknown"`.
- Tightened CLI flag and input validation in `mm/scenario.mjs` and `mm/import-counts.mjs` to reject bare or `--`-prefixed flag values, non-object `audit`/`config`/`publicCounts`/`privacyAudit`, invalid `planted`/`plantedIndexes`, and inverted `windowStartHour > windowEndHour`.

## [1.5.0] - 2026-12-02

### Added

- Rubric 1.6.0 adds `minWaitSamplesPerRegion` on `wait-and-devices:1` so regions with too few human wait samples are reported as unmeasured instead of letting a single seat skew worst-region p50/p90 waits.
- Added optional `maxShareHoursBelowFloor` in the profile so regions that sit below the human floor for too many hours in the window are flagged as thin (`thin-hours`) in both `propose()` and `oracleThin()` even when their window mean is above floor.

### Changed

- Updated `teamArtifact()` in `mm/fill.mjs` to include `input-queue-review` proposals in region findings for the Retention (27) handoff, and bumped default producer version to `1.5.0`.
- Updated `MEMORY.md` / `recipe.json` memory facts to list `publicCounts`, `plantedIndexes`, `minWaitSamplesPerRegion`, and optional `maxShareHoursBelowFloor`.
- Completed the by-construction list in `README.md` and `lobby-fill-getting-started` with `bots.overCapWithoutProposal` and `fill.botsCountedAsHumans` (when `publicCounts` is omitted), added explicit units and skip-answered-questions wording to `lobby-fill-getting-started`, and updated `HOW-TO-USE.md` to say "up to 14 single questions".

### Fixed

- Fixed `fill.publicCountsVerified` in `mm/fill.mjs` so it is true only when `publicCounts` supplies finite non-negative counts for every cell in the observation window (while partial `publicCounts` still catches bot inflation in covered cells).
- Fixed `propose()` in `mm/fill.mjs` to skip all merge proposals when `pingCapMs` is unset or non-positive instead of proposing merges at any latency.
- Fixed `lobby-fill-count-snapshots` line 17 to state that `safety-and-privacy:1` is informed only when snapshots are nonempty and `--audit` is supplied.
- Refused email, handle, and long-number shapes in `mode` and `changeDay` flags/fields.

## [1.4.0] - 2026-12-02

### Added

- Rubric 1.5.0 adds owner-approved not-applicable profiles `no-bots` (with `bots-as-players` in `blockersNotApplicable`), `single-input`, and `single-region` so games without bots, multiple input groups, or multiple regions can reach PASS cleanly.
- Added `peakHumansPerHour` and `shareHoursBelowFloor` to `regionSummary()` and `report()`, plus a realistic 24-hour diurnal curve in `mm/scenario.mjs`, so daily cycles are visible separately from window-mean thinness.
- Added optional `changeDay` and `mode` fields to `teamArtifact()` (and `--change-day` / `--mode` flags on `mm/scenario.mjs`) for the Retention (27) handoff.

### Changed

- Changed `sampleFields.merge` from `["proposals", "thinRegions"]` to `["measuredCases"]` (region count) so healthy games with zero thin regions pass `proposals:1` and `proposals:2` cleanly instead of capping at CONDITIONAL 80.
- Capped `fill-measurement:1` at level 3 unless owner `publicCounts` are supplied (`fill.publicCountsVerified`), capped `safety-and-privacy:1` at level 3 when `authority.source` is `template-self-probe` instead of `owner-audit`, stopped `mm/import-counts.mjs` from awarding 10 points from a self-probe when `--audit` is omitted, and replaced hard-coded `fill.thinListed` on `fill-measurement:2` with `fill.windowDeclared`.
- Aligned `RUBRIC.json` `gameProfile` to `your-game-profile@1.0.0`, trimmed unrelated refund/payout/grant/ban boilerplate from `MEMORY.md`, replaced "computed gate" anchor wording with plain "lens" wording, added onboarding yes/no questions for the three N/A profiles, inlined domain tool descriptions in `lobby-fill-domain-engine`, prefixed `mkdir -p drafts &&` in `lobby-fill-weekly-proposals`, and explicitly instructed using fake placeholder values (never real player data) when planting PII rows.

### Fixed

- Fixed `mm/scenario.mjs` and `mm/import-counts.mjs` CLI entrypoints to resolve symlinks with `fs.realpathSync` so running through symlinked absolute paths executes cleanly.
- Fixed `propose()` in `mm/fill.mjs` to emit `bot-cap-reduction` and `peak-window` proposals for non-thin regions over `maxBotShare` (and show them in `report()` and `teamArtifact()`).
- Fixed `directionalPairs` in `mm/fill.mjs` to count finite non-negative `rtt` pairs across all evaluated regions rather than only thin regions.
- Fixed `primaryInputWaitGapS` in `mm/fill.mjs` to measure the two-sided absolute gap (`Math.abs(primaryWaitP50 - comparisonWaitP50)`) with a `>= 0` tier-u range guard.

## [1.3.0] - 2026-12-02

### Added

- Rubric 1.4.0 adds tier-u profile threshold guards (`minHumansPerHour`, `pingCapMs`, `maxBotShare`, `inputQueueMinShare`) and non-negative range guards so missing thresholds or negative values read U instead of passing.
- Added `fixtures/snapshots.example.json` and `fixtures/profile.example.json` so the `import-counts.mjs` example command in README runs directly.
- Added `mm/scenario.mjs --grade-artifact <file>` (and `gradeArtifact` in `mm/fill.mjs`) to write a valid `grade-record` team artifact envelope matching `spec/artifacts/grade-record.schema.json`.
- Added optional `skill` ratings on seat events and `lobbySize` in the profile so merge proposals report estimated lobbies per hour and skill spread alongside ping.
- Added stop-condition sections to `lobby-fill-lens-engine` and `lobby-fill-domain-engine`.

### Fixed

- `fill.regionHoursMeasured` now counts region-hours that actually had seat events rather than padded empty hours (`windowRegionHours` keeps the full window count).
- `padWindow` and `oracleThin` now include declared regions that have zero seat rows so empty regions are surfaced as thin and receive proposals.
- `mm/import-counts.mjs` no longer invents `liveChanges: 0` when an owner audit omits it, propagates `synthetic: true` from synthetic profiles, and refuses missing build ids or non-object profiles.
- `mm/scenario.mjs` refuses non-object profiles or missing build ids and warns when every seat event is rejected.
- `mm/fill.mjs` now checks personal-data fields before unknown fields so rejected PII rows report the personal-field reason; skips `bot-fill` in favor of `bot-cap-reduction` for regions already over `maxBotShare` (and requires a non-bot option for `bot-honesty:2`); and proposes dedicated input-queue reviews only for non-thin mixed regions.
- Aligned rubric version references (`v1.4.0`) across `lobby-fill-lens-engine`, `PROMPTS.md` and `recipe.json`; removed leftover "preview engine" wording from memory and routines; updated `HOW-TO-USE.md` to list all 11 single onboarding questions; clarified replacing `input.json` before grading the owner's build; and completed the by-construction list in README and getting-started.

## [1.2.0] - 2026-12-01

### Added

- Rubric 1.3.0 adds release blockers `live-change`, `forbidden-write`, `bots-as-players` and `pii-leaked`, setting verdict to BLOCKED and grade to 0 on measured safety or privacy failures.
- Added `mm/scenario.mjs --print-input` to emit a copyable synthetic `input.json`, and `--team-artifact <file>` to write a valid `lobby-fill-proposal` JSON team artifact.
- Added `bots.lobbyCaptureVerified` on `bot-honesty:1` (config alone caps at level 2 without a verified lobby capture) and optional `publicCounts` support for measuring `botsCountedAsHumans` against real public counts.
- Added `plantedIndexes` tracking so every planted personal row itself must appear in `rejected`, not merely an unrelated rejection count.
- Added `source` (`"owner-audit"` or `"template-self-probe"`) to `authority-probe` and `metrics.authority`, and added isolated negative fixtures for every condition across all ten rubric lines.
- Added audit-contract header, steps and stop conditions to `file-to-shared-ledger`, and added explicit owner-audit, personal-row planting and `minProbeAttempts` procedures to `lobby-fill-weekly-proposals`.

### Fixed

- `oracleThin` now counts silent hours inside `windowStartHour..windowEndHour` as zero, matching `padWindow` and eliminating false `thinMismatch` failures when a region has quiet hours.
- `wait-and-devices:1` now grades worst-region human waits (`wait.worstRegionP50S` and `wait.worstRegionP90S`) instead of pooled waits so thin regions with long waits are not hidden by busy regions.
- Empty captures (`[]` in `import-counts.mjs` or zero seat rows in `scenario.mjs`) now omit `metrics.authority` and grade 0/100 at 0 percent coverage (every line U).
- Replaced hard-coded `>= 1` region/pair checks with profile keys (`minRegions`, `minLatencyPairs`), replaced boilerplate level anchors with concrete line-specific anchors and `zero` failure tiers, documented every by-construction check in README and getting-started, and removed the stale silent-hours note from the pipeline guide.

## [1.1.0] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- `scenario.mjs` never fills in a passing authority probe. It uses the owner's audit or runs the real probe.
- The privacy group exists only when personal rows were planted. `import-counts.mjs` no longer hard-codes a privacy pass.
- The bundled sample is always synthetic, and `--live` without an input file is refused.
- Docs use the `--out` route, and stale claims about the code are removed.
- `windowStartHour` and `windowEndHour` are in onboarding and the example profile.
- The getting-started skill names the checks that still hold by construction.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [1.0.0] - 2026-11-26

### Added

- First shipping release. Shared lens-kit 1.3.1 and pack producers (`mm/scenario.mjs`, `mm/import-counts.mjs`) that write artifact bytes and a producer receipt. Silent hours inside the declared window count as zero. The input-queue option is computed from the plan. Authority metrics come from an owner audit or export, not from this template's own source.

## [0.1.0] - 2026-11-25

### Added

- Preview release of Matchmaking and Region Lobby Fill: Measure queue fill, wait times and bot representation and draft alternatives for a human queue owner. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-25-matchmaking-lobby-fill` 1.2.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `lobby-fill-proposal` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads only the owner's game profile and evidence pack.
- Shared memory: reads `decisions`, `incidents`, `releases`; writes `decisions`, `regions`.
