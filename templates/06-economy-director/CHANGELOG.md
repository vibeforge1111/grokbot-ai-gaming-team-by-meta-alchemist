# Changelog

All notable changes to Game Economy Director (`gbf-06-game-economy-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.6.4] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/X9qf4Ot3ko3o1-gA1hyBq, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [1.6.3] - 2026-12-05

### Changed

- The one-line summary and the bot profile's description speak to game makers in game terms: "Model sources and sinks for your game's currencies and rewards, compare progression paths, and simulate how balance changes affect player choices."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (your list of currencies or rewards, with where each one comes from and where it is spent (a spreadsheet export is fine)). `template.json` carries that line as `firstSend`.

## [1.6.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [1.6.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [1.6.0] - 2026-12-04

### Added

- `economy-director-lens-engine-part-2` and `economy-director-lens-engine-part-3`: the files bundled with `economy-director-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `economy-director-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [1.5.0] - 2026-12-02

### Added

- Added self-contained `engine/check-intake.mjs` (auto-run by `engine/build-pack.mjs` and embedded in `economy-director-lens-engine`) to verify `entitlementDrills` `discrepancy == |observed - expected|` (preventing a zeroed discrepancy from bypassing release blockers), Bonferroni Wilson bounds and backing drop tables for `randomRewards.json`, `progression.measuredAssumptions`, and count consistency between metric files and JSON trace/simulation logs.
- Added a second labelled synthetic intake (`fixtures/example-store-intake/`) covering a game with a store, 3-tier Bonferroni random rewards, two save paths (`storageReplay` receipts), and sandbox `entitlementDrills` receipts (using `no-combat` only).
- Rubric 1.8.0 adds `randomRewards.tiersChecked`, `adjustedLow` and `adjustedHigh` on `loot-access:1` so a multi-tier Bonferroni PASS from `engine/check-odds.mjs` aligns end-to-end with `engine/lens.mjs`; adds `progression.measuredAssumptions >= 1` (tier 4) on `progression:1` so all-assumed progression models cap at level 3; and adds a non-negative range guard on `paidEdge.paidPowerItems`.

### Changed

- Updated `engine/check-odds.mjs` to emit `tiersChecked`, `adjustedLow` and `adjustedHigh` (plus optional `--artifact`), reject bare or flag-like CLI values with exit 2, and validate JSON objects/arrays cleanly.
- Added plain-English definitions of Wilson interval, relative 95 percent Wilson width and Bonferroni correction to `README.md` and `resource-sources-and-sinks-model`, documented the `<drop-table.json>` schema, and reconciled assumed-input guidance in `resource-sources-and-sinks-model`.
- Added `## When to stop`, `engine/team-memory.mjs` and `engine/check-intake.mjs` setup notes, and `traces/` artifact guidance for `storage` and `payments` to `economy-director-getting-started`; completed `## Files` and fixed the four-profile description of `fixtures/example-intake` in `README.md`; updated template 22's name to Live Service, Payments and Trust; and removed internal `blockOn`/`blockReason` wording from `RUBRIC.json`.

### Fixed

- Reconciled synthetic `fixtures/example-intake/` counts (`balance.json` vs `traces/balance-trace.json`, `rewards.json` vs `traces/rewards-trace.json`, and `static/sim-cohort-log.json` `medianCi95` `[12, 13]` and `p10Days: 11` matching `case-receipts.json`).

## [1.4.0] - 2026-12-02

### Added

- Rubric 1.7.0 adds `profile.savePaths` and requires `len(rewards.duplicateGrantsByPath) == profile.savePaths` on `reward-fairness:1` so every supported save path is verified instead of accepting a single entry for a multi-path game.
- Added Bonferroni multiple-comparison control (family-wise alpha 0.05 across all tiers) to `engine/check-odds.mjs` so correctly configured multi-tier drop tables do not false-fail by chance.

### Changed

- Renamed boolean `freeVsPaid.assumptionsStated` to `freeVsPaid.assumptionsWritten` on `reward-fairness:2` so it no longer collides in name with the `progression.assumptionsStated` list of `{ name, value, source }` objects.
- Removed the silent `0.25` default threshold from `engine/check-odds.mjs`; callers must supply `--max-rel-width <n>` or `--profile <profile.json>` (or keep a `profile.json` with `maxRewardRelativeWidth` next to the drop table).
- Added the skip-answered-questions instruction, `savePaths` question, and `engine/check-odds.mjs` embed note to `economy-director-getting-started`, and removed internal tier wording from `README.md`.

### Fixed

- Added raw trace file and `"artifact"` instructions for `reachability`, `rewards`, and `balance` in `skills/resource-sources-and-sinks-model/SKILL.md` and for `timeToDefeat` in `skills/combat-timing-auditor/SKILL.md` so following either skill literally no longer leaves those trace lines unmeasured (U).

## [1.3.0] - 2026-12-02

### Added

- Rubric 1.6.0 adds a `discrepancy` count field with `blockOn` and `blockReason` to `entitlementDrills` receipts so a payment drill disagreement sets verdict BLOCKED and grade 0, backed by a BLOCKED fixture.
- Added zero-dependency multi-tier drop-table checker `engine/check-odds.mjs` (embedded in `resource-sources-and-sinks-model` and tested in `tests/test-check-odds.mjs`) to verify every tier in a chest or pack table against its 95 percent Wilson interval and emit the worst failing or rarest tier for `randomRewards.json`.
- Added an onboarding step in `economy-director-getting-started` to build `profile.cases` (`simulationRun`, `storageReplay`, `entitlementDrills`, `modelInputs`) one active system at a time.
- Replaced one-line example files under `fixtures/example-intake/` with realistic synthetic reachability walk, 40-run seeded simulation log, source-sink config, retry trace and balance reconciliation trace.

### Changed

- Changed `loot-access:1` relative Wilson width denominator from `rare / drops` to `randomRewards.configuredRate` so a broken 0-percent drop table (`rare: 0`) fails cleanly at level 1 instead of dividing by zero to U, with a negative fixture.
- Required `progression.assumptionsStated` entries on `progression:1` to carry `name`, `value` and `source` (`measured` or `assumed`) so bare label strings fail at level 0.
- Defined `simulationRun` `lowDays` to `highDays` consistently as the 95 percent confidence interval of the median completion time (which shrinks with more replicates), keeping the 10th to 90th percentile spread of individual player outcomes reported separately.

### Fixed

- The example intake names a labelled synthetic capture or trace file for each group whose lines need one. A group file holds written-down numbers, so the kit now treats it as static evidence only.

## [1.2.0] - 2026-12-02

### Added

- Rubric 1.5.0 promotes source-sink flow (`flow.sinkToSourceRatio` inside `profile.sinkToSourceBand`) directly into scored line `progression:1`, adds a configured-odds check (`randomRewards.configuredRate` inside the observed 95 percent Wilson interval) on `loot-access:1`, adds `meta-diversity` growth check (`meta.normalizedEntropy >= profile.minChoiceEntropy`), and adds tier-u non-negative and range guards across counts, shares and rates.
- Added `simulationRun` receipt tests comparing `estimateDays` against `pack.metrics.progression.stepDaysEstimate`, `highDays` against `row.horizon`, and `repetitions` against `profile.minSimulationRuns`, plus isolated negative fixtures covering every receipt test across all four receipt rules.
- Shipped a labelled synthetic profile-reduced farming-sim intake folder under `fixtures/example-intake/` (`no-combat`, `no-store`, `no-random-rewards`, `single-save-path`, `"synthetic": true`), built and graded inside `tests/test-lens-contract.mjs`.

### Fixed

- Added `engine/build-pack.mjs` and `engine/write-pack.mjs` build steps across `HOW-TO-USE.md`, `README.md` and `economy-director-getting-started`.
- Replaced vague run-count advice in `monte-carlo-meta-balancer` with `profile.minSimulationRuns` and a 95 percent interval half-width stop rule, and changed `simulation` NOT_RUN guidance to `{"status": "NOT_RUN"}` so drafts validate cleanly against `economy-change-list.schema.json`.
- Clarified in `README.md` that unscored store growth checks still appear as `U` under `no-store` without affecting coverage or PASS; added level-0 cap note to `README.md`; updated `PROMPTS.md` and the weekly routine to cite all four approved profiles and report N/A separately from U; trimmed verbose pre-release migration text from `RUBRIC.json`; removed unused "Focus fire" glossary entry from `combat-timing-auditor`; and guarded `RUBRIC.json` reads in `tests/test-lens-contract.mjs` for portable installs.

## [1.1.0] - 2026-12-01

### Added

- Rubric 1.4.0 adds owner-approved profiles `no-random-rewards` and `single-save-path`, so a game without combat, a store, random rewards or a second save path can reach PASS at 100 percent coverage.
- Added the `source-sink-flow` growth check (`flow.sinkToSourceRatio` against `profile.sinkToSourceBand`) to flag runaway hoards and starvation drains.
- Added payment release blockers (`failed-payment-grant`, `duplicate-payment-grant`, `paid-item-lost`) that set verdict to BLOCKED and grade to 0 when a paid-game pack records a grant or loss error (automatically skipped under `no-store`).
- Added isolated negative fixtures for every condition across all ten rubric lines and all three growth checks, plus level-3 and single-save-path cases.
- Added "When to stop" and "What you hand back" sections to `combat-timing-auditor`, and documented how each optional team input and the `economy-change-list` output are used across the skills.

### Changed

- Decoupled `loot-access:2` from `randomRewards`, replaced `rewards.duplicateGrantsA`/`duplicateGrantsB` with `rewards.duplicateGrantsByPath`, moved fixed engine minimums into profile keys (`minAssumptions`, `minRetries`, `minBalanceOperations`, `minFailurePathTests`), switched `loot-access:1` to relative Wilson interval width (`maxRewardRelativeWidth`), and added boolean `timeToDefeat.labelledSimulated`.
- Replaced boilerplate level 1 to 3 anchors with concrete line-specific anchors and `zero` failure tiers, and updated lens `why` strings to genre-neutral wording.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The EVIDENCE memory fact names the metric groups the engine reads today. It listed names from before a rename, so a bot that followed it built packs whose lines read unmeasured.
- README pack table names the real function (`multiAttackerMaxErr`), and a glossary of terms the page no longer uses is replaced by the three minimums fixed in the engine.
- README and the sources-and-sinks skill say which lines read U with no random rewards or with one save path.
- Both domain skills gained a stop condition and a list of what they hand back.
- Hands to now includes Balance Patch (26).
- Worked example: the step estimate sits inside its own range, and the progression simulation has its own config artifact.
- README says what a real pack needs (artifact files, their digests and a producer receipt) and names the kit's pack writer. The old line sent a copied sample pack to an INVALID grade.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of Game Economy Director: Model sources and sinks for a currency or reward, compare progression paths, and simulate how balance changes affect player choices.
- Rubric `gbf-06-game-economy-director` 1.3.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `no-combat`, `no-store`.
- Team spec 1.0.0: produces `economy-change-list` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `change-list`, `tracker-export`, `loop-report`, `cohort-report`, `balance-patch-draft`, `entitlement-ledger`.
- Shared memory: reads `decisions`, `balance`, `entitlements`, `releases`; writes `decisions`, `balance`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `perWeaponP50S` to `perAttackP50S`; `maxFocusFireErrS` to `maxMultiAttackerErrS`; `focusFire` to `multiAttacker`; `ttkBandS` to `timeToDefeatBandS`; `maxLootIntervalWidth` to `maxRewardIntervalWidth`; `maxTierDays` to `maxProgressStepDays`; `tierDaysEstimate` to `stepDaysEstimate`; `minF2pShareOfPaid` to `minFreeShareOfPaid`; `freeItemsPerSeason` to `freeItemsPerPeriod`; `paidItemsPerSeason` to `paidItemsPerPeriod`; `passEdge` to `paidEdge`; `passItems` to `paidOfferItems`; `pass-paid-edge` to `paid-advantage`; `ttk` to `timeToDefeat`; `loot` to `randomRewards`; `f2p` to `freeVsPaid`; focusFireMaxErr (engine function) to multiAttackerMaxErr. Grades are unchanged; rename these fields in older packs.
- Skill `ttk-and-combat-envelope-auditor` from pre-release copies is now `combat-timing-auditor`.
- Skill `machinations-faucet-sink-solver` from pre-release copies is now `resource-sources-and-sinks-model`.
