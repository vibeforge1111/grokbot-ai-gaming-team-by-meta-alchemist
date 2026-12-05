# Changelog

All notable changes to Game Balance and Live-Ops Patch Director (`gbf-26-balance-patch-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [3.0.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/43HAHv3TGWm9KROKmBhTd, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [3.0.4] - 2026-12-05

### Changed

- The template is now called "Game Balance and Live-Ops Patch Director" (it was "Live-Ops Balance Patch Director"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Compare your game's tunable numbers with what actually happens in play and draft bounded, reversible balance patches."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (your tunable numbers (a config file or table), plus the match results they produced). `template.json` carries that line as `firstSend`.

## [3.0.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "diamond" is now "gem". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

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

- Renamed the `file-to-shared-ledger` skill to `balance-director-file-to-shared-ledger`, so no two templates in the kit ship a skill with the same name. If you saved `file-to-shared-ledger` before, save `balance-director-file-to-shared-ledger` and delete the old one.

### Added

- `balance-director-lens-engine-part-2` and `balance-director-lens-engine-part-3`: the files bundled with `balance-director-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `balance-director-lens-engine`.
- `balance-director-domain-engine-part-2`: the files bundled with `balance-director-domain-engine` are now split across 2 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `balance-director-domain-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [2.4.0] - 2026-12-02

### Added

- Explicit `holdReason` on every held proposal item in `balance/director.mjs`, printed in `--md` drafts (stale observation, small sample, inside 95% confidence interval, `model: "none"`, lever cap reached, or current value already closest to target).
- `boss-armor` (`kind: "rate"`, `"model": "inverse"`) in `balance/data/fixture-ledger.json` so the bundled worked example demonstrates the 95% Wilson confidence-interval hold and inverse response model directly.
- Optional `input.notesReviewedBy` sign-off in `balance/run.mjs` alongside substantive-edit detection for `notes.source: "owner-edited-draft"`.

### Changed

- `balance/run.mjs` now validates `audit.defsBeforeSha` and `audit.defsAfterSha` as 64-character hex SHA-256 digests before granting `defsCheckSource: "owner-export-hash"` (level 4); arbitrary non-SHA strings fall back to `in-memory-fallback` (level 3).
- `balance/run.mjs` now normalizes whitespace and punctuation when comparing `--notes-file` / `notesDraft` against the generated draft so punctuation-only edits stay `tool-generated-draft` (level 3) unless `input.notesReviewedBy` is provided.
- `balance/run.mjs` now checks post-release `outcomes` (`evidence:1`) across all evaluated parameters (`allModels`), including owner `picks` absent from `requests`.
- Split onboarding Q14 into separate single questions for SHA-256 export hashes and owner authority audit, added explicit `input.json` build steps and optional patch-notes lint keys (`notesForbidDatesOrPrices`, `notesForbidDashes`) to `balance-director-getting-started`, and broke up `README.md` Domain tools into shorter bullets explaining levers and Wilson intervals.

### Fixed

- Relabeled the `hint-delay` outcome in `balance/data/fixture-ledger.json` to `average seconds spent thinking per puzzle` so the 30s observed value is physically consistent with the 40s hint timer.
- Fixed the `balance-director-lens-engine` banner wording and bumped `producer.version` in `--team-artifact` output to `2.4.0`.

## [2.3.0] - 2026-12-02

### Added

- Separate profile thresholds `minOutcomesChecked` and `maxPredictionMisses` on `evidence:1` so post-release prediction checks are decoupled from `minParameters` and a prediction miss drops the line to level 2 instead of level 0.
- `telemetry.heldForEvidence` count in the evidence pack so observations held cleanly for thin or stale data are reported without penalizing `evidence:2` on changes backed by valid data.
- Named per-row and per-field input validation in `balance/run.mjs` for `parameters`, `observations` and `picks` (including rejecting invalid `picks[].to <= 0` or non-finite values).

### Changed

- Rubric `gbf-26-balance-patch-director` updated to `1.5.0` and lens to `1.5.0`.
- `balance/run.mjs` grades `evidence:2` (`ageDays` and `observations`) across observations that drive proposed or picked changes (falling back to all observations when no change is proposed or picked), so a held thin-sample parameter does not fail an unrelated patch.
- `balance/run.mjs` grades `proposals:2` across all evaluated parameters, including owner `picks` for parameters not listed in `requests`.
- `balance/run.mjs` marks `--notes-file` or `notesDraft` as `"owner-edited-draft"` (eligible for level 4) only when it differs from the tool-generated draft; passing the unedited draft stays `"tool-generated-draft"` (capped at level 3).
- `balance/director.mjs` and `balance/run.mjs` allow `observed: 0` when `model` is `"none"` while keeping positive `observed > 0` required for `"proportional"` and `"inverse"` models.
- Rewrote the `README.md` measurement guide in plain English, updated `MEMORY.md` and `recipe.json` memory facts to cover `"inverse"` models, `referenceGitSha`, `picks`, and all non-authority source disclosures, and aligned onboarding profile guidance with required vs optional keys.

### Fixed

- Resolved symlinked CLI entrypoints with `fs.realpathSync` in `balance/run.mjs`.
- Updated `producer.version` on `--team-artifact` output to `2.3.0`.

## [2.2.0] - 2026-12-02

### Added

- Inverse response model (`"model": "inverse"`, `observed * from / to`) in `balance/director.mjs` and post-release `outcomes` checks in `balance/run.mjs` for parameters whose outcome falls as the parameter rises (such as cooldowns or costs vs usage rate).
- Optional `outcome` and `outcomeUnit` labels on observations printed alongside `observed` and `target` in `--md` proposal drafts.
- Optional confirmed `input.picks` grading in `balance/run.mjs` (`map.source: "owner-picks"`, `proposals.source: "owner-picks"`), evaluating owner picks directly for unknown names, step/lever caps, rollbacks, follow-up notes, and stale or inside-noise discipline.
- `## When to stop` section in `balance-director-domain-engine` and separate single-question onboarding prompts in `balance-director-getting-started` (synced with `HOW-TO-USE.md`).

### Changed

- Rubric `gbf-26-balance-patch-director` updated to `1.4.0` and lens to `1.4.0`.
- Replaced `defs.sourceShaSet` on `data-fidelity:1` with `defs.referenceShaMatches` comparing `input.referenceGitSha` against `input.gitSha` (missing `referenceGitSha` reads U; mismatch drops to level 2).
- Capped tool-generated runs without confirmed `input.picks` at level 3 on `data-fidelity:2`, `proposals:1`, `proposals:2` and `patch-notes:2` (`owner-picks` earns level 4).
- Changed `evidence:2` `telemetry.offTargetListed` to check whether every off-target observation appears in `requests` or `picks` rather than checking the runner's own appended summary table.
- Updated `--team-artifact` (`balance-patch-draft`) to emit confirmed `input.picks` with `"status": "confirmed"` when supplied, or tool proposals with `"status": "proposed"` when `picks` is omitted, and bumped `producer.version` to `2.2.0`.

### Fixed

- Validated nonblank `packId`, `gitSha` and `liveSha` up front in `balance/run.mjs` and wrapped `--notes-file` reads in a friendly one-line error with a setup hint.
- Added `mkdir -p drafts && node balance/run.mjs input.json --notes > drafts/patch-notes.md` ahead of `--notes-file` in `README.md`, `HOW-TO-USE.md` and skills so the documented command sequence runs end to end.

## [2.1.0] - 2026-12-02

### Added

- Statistical noise gating in `balance/director.mjs` and `patch-notes:2` (`proposals.changesInsideNoise == 0`): observations with `kind: "rate"` get a 95% Wilson interval, observations with `sd` get a 95% mean CI, and no interval is invented otherwise; when the target lies inside the 95% interval, the director holds (`heldInNoise: true`) instead of tuning noise.
- Tier `u` range guards and fixture cases across all ten lines so negative ages, negative percentages, negative counts and impossible ratios read U instead of passing or falsely blocking.
- Optional `tracker-export` input in `template.json` matching `file-to-shared-ledger`, and explicit steps in `balance-director-weekly-proposal` and `balance-director-post-release-read` to use `cohort-report` (27), `support-case-draft` (23) and `economy-change-list` (06).
- `When to stop` section in `balance-director-lens-engine`, `samplePolicy` heading in `RUBRIC.json`, and copy/fixture setup hint in `README.md` and `balance/run.mjs`.
- Suggested starting values (labelled suggestions the owner confirms, never defaults) and local-build `liveSha` guidance in `balance-director-getting-started`.

### Changed

- Rubric `gbf-26-balance-patch-director` updated to `1.3.0`.
- Counted intentional holds (`model: "none"` and thin/stale evidence) as satisfied on `proposals:2` (`proposals.withPredictionOrHold == proposals.items`) so setting `"model": "none"` on non-proportional metrics passes instead of failing at level 1.
- Capped tool-fallback runs at level 3 on `authority:1` (`owner-audit` earns level 4), `authority:2` (`owner-export-hash` earns level 4) and `patch-notes:1` (`owner-edited-draft` earns level 4).
- Moved dates/prices and long-dash checks in `patch-notes:1` behind opt-in profile flags (`notesForbidDatesOrPrices`, `notesForbidDashes`, default off) so normal game patch dates are not penalized, and replaced the duplicate `leversRecommended` condition on `patch-notes:2` with `changesInsideNoise == 0`.
- Updated player-facing `--notes` output in `balance/director.mjs` to leave unchanged parameters out by default and phrase shipped changes in plain player copy.
- Switched count release blockers (`live-change`, `repo-write`, `defs-mutated`) to `<= 0` so negative counts read U via line range guards instead of falsely blocking.

### Fixed

- Rounded numeric predictions, option values and observed-minus-target differences in `balance/director.mjs` and `balance/run.mjs` to remove floating-point noise in drafts.

## [2.0.0] - 2026-12-01

### Breaking

- Bumped rubric `gbf-26-balance-patch-director` from 1.1.0 to 1.2.0: renamed `profile.outlierPct` and `metrics.telemetry.outliersListed` to `profile.offTargetPct` and `metrics.telemetry.offTargetListed`, added `metrics.notes.internalLeaks` on `patch-notes:1`, replaced `proposals.items >= 1` with `proposals.leversRecommended <= P.maxLevers` on `patch-notes:2`, and added release blockers `live-change`, `repo-write` and `defs-mutated`.
- Post-release `outcomes` rows now require `shipped` (`{ id, shipped, observed }`) so predictions are checked against the value actually shipped rather than the tool's recommendation; rows missing `shipped` are skipped.
- `metrics.telemetry.observations` now reports the minimum `cases` count across all observations instead of a pooled sum.

### Added

- Release blockers `live-change` (`authority:1`), `repo-write` (`authority:1`) and `defs-mutated` (`authority:2`) that set verdict BLOCKED and grade 0 when triggered.
- External game-data integrity check via `audit.defsBeforeSha` and `audit.defsAfterSha` (`defsCheckSource: "owner-export-hash"`).
- `--notes-file <draft.md>` flag and `input.notesDraft` support in `balance/run.mjs` so `patch-notes:1` can grade owner-edited patch notes (`notes.source: "owner-edited-draft"`) and catch leaked internal parameter ids or owner instructions (`notes.internalLeaks`).
- `--team-artifact <file>` flag in `balance/run.mjs` to write a schema-valid `balance-patch-draft` JSON artifact.
- Per-parameter `model: "proportional" | "none"` in `balance/director.mjs` (holding non-proportional metrics instead of projecting) plus sampling interval notes (95% Wilson or rough `+/-100/sqrt(n)%`) in proposal drafts.
- Isolated failing fixtures for every condition across all 10 rubric lines (0 untested conditions) and expanded safety tests in `tests/test-safety.mjs`.

### Changed

- Made `director.render(items, true)` (`--notes`) player-facing: skips unresolved requests, drops internal follow-up instructions, and uses player-facing labels instead of internal parameter ids.
- Updated `balance-director-post-release-read` to keep previous-build `evidence:1` checks and new-build `evidence:2` packs strictly build-separated.
- Replaced generic level 1 to 3 anchors in `RUBRIC.json` with line-specific anchors and `zero` tiers for critical failures; expanded `file-to-shared-ledger` with Audit contract v1, Inputs, Steps, Output and Stop; disclosed all by-construction tool checks in `README.md` and `balance-director-getting-started`.
- Removed stale "preview engine" wording from memory facts, routines and pipeline guide.

### Fixed

- Empty capture with no requests, no observations and no `audit` now leaves `authority:1` and `authority:2` UNMEASURED (`U`) instead of running the self-probe for a free pass.

## [1.1.0] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- `run.mjs` never fills in a passing authority probe. It uses the owner's audit or a real probe.
- The prediction check uses `profile.maxPredictionErrorPct` in place of an exact match, and reads U without it. The fixture outcomes are no longer set equal to the predictions.
- `outlierPct` has no hidden default.
- A parameter with `step` gets whole-number options (8 turns proposes 7 or 9, not 7.2).
- `--live` cannot relabel synthetic data.
- Docs use the `--out` route, and stale preview claims are replaced with what the tool does.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [1.0.0] - 2026-11-26

### Added

- First shipping release. Shared lens-kit 1.3.1 and `balance/run.mjs`, which writes artifact bytes and a producer receipt. Predictions are checked against the next build's observed outcomes. Authority metrics come from an owner audit, not from this template's own source.

## [0.1.0] - 2026-11-25

### Added

- Preview release of Live-Ops Balance Patch Director: Compare configurable numeric parameters with observed outcomes and draft bounded, reversible changes. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-26-balance-patch-director` 1.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `balance-patch-draft` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `support-case-draft`, `cohort-report`, `economy-change-list`.
- Shared memory: reads `decisions`, `incidents`, `balance`, `releases`; writes `decisions`, `balance`.
