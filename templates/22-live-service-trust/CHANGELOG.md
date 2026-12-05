# Changelog

All notable changes to Live-Service Game Saves, Payments and Trust (`gbf-22-live-service-trust`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [3.0.4] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/mcfwdmmAaSSWwW9Dp-Fm_, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [3.0.3] - 2026-12-05

### Changed

- The template is now called "Live-Service Game Saves, Payments and Trust" (it was "Live Service, Payments and Trust"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Review how your live game saves progress, grants items players own and recovers after service failures. Include payment checks when your game sells items or access."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a short note on how your game saves progress and what players can buy or unlock). `template.json` carries that line as `firstSend`.

## [3.0.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged, except that the ONBOARDING fact's longest sentences are now shorter sentences asking the same questions.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [3.0.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [3.0.0] - 2026-12-04

### Breaking

- Renamed the `file-to-shared-ledger` skill to `live-service-trust-file-to-shared-ledger`, so no two templates in the kit ship a skill with the same name. If you saved `file-to-shared-ledger` before, save `live-service-trust-file-to-shared-ledger` and delete the old one.

### Added

- `live-service-trust-lens-engine-part-2` and `live-service-trust-lens-engine-part-3`: the files bundled with `live-service-trust-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `live-service-trust-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [2.4.0] - 2026-12-02

### Added

- Receipt-level save-loss blocker (`stateLost` count field with `blockOn: ["stateLost"]`) on `recoveryOutcomes` and pack-level `recovery-loss` release blocker (`recovery.unrecovered <= 0`) on `durability-and-recovery:2`, so losing acknowledged progress during a crash or interruption blocks release just like storage loss.
- Compact labelled synthetic minimal offline intake example inside `live-service-trust-getting-started` for skills-only installs, plus an explicit note that `fixtures/example-intake/` lives in the repository.

### Changed

- Rubric `gbf-22-live-service-trust` updated to `1.7.0`. Existing `1.6.0` packs must add `stateLost` to `recoveryOutcomes` rows.
- Defined `expected` and `recovered` save digests in `persistence-fault-injection`, `live-service-trust-getting-started` and `RUBRIC.json` as SHA-256 digests of canonical progress exports (normalised player state with volatile fields dropped, and the owner's expected post-migration canonical export for `migration` cases).
- Updated `no-live-service` to mark the full Operations pillar (`operations:1` and `operations:2`) N/A so offline games under `["no-store", "no-accounts", "no-live-service"]` score 50 points on save durability and crash recovery (25 per line) instead of weighing build-id bookkeeping twice as much as each save line; pack `gitSha`, `liveSha` and per-receipt `liveSha` checks still enforce build identity.
- Updated `file-to-shared-ledger` to draft engine-emitted ticket candidates on `U` lines when a complete receipt row or measured condition failed (citing the engine's note), while still never filing unmeasured lines with no measured failure.

### Fixed

- Added `no-restorable-items` consistently to all profile lists in `README.md`, `PROMPTS.md`, `MEMORY.md` and `live-service-trust-getting-started`, and aligned `MEMORY.md` metric grouping with `README.md` (`privacy` and `rights` for every game; `storage` and `recovery` for every game that saves; `live` and `ops` for a running service).
- Fixed the `check-artifact.mjs` relative path in `rights-privacy-and-safety-review` to show `node ../../scripts/check-artifact.mjs` from the template folder, and synced `fixtures/example-trust-records.json` producer version to `2.4.0`.

## [2.3.0] - 2026-12-02

### Added

- Approved rubric profile `no-restorable-items` for consumables-only stores with no restorable durable entitlements (marks `transactions-and-entitlements:2` N/A and disables `entitlement-restore` while keeping paid-loss and duplicate-grant checks active on `transactions-and-entitlements:1`).
- Negative fixture cases covering every remaining receipt failure cap across `transactionOutcomes`, `storageOutcomes`, `recoveryOutcomes`, `runningBuild`, `rollback`, `privacyReview` and `rightsReview`.
- Consolidated `## Stop` section in `live-service-trust-getting-started` and `## Inputs` sections in `transaction-idempotency-and-entitlement-audit`, `persistence-fault-injection` and `live-ops-incident-drill-and-build-identity`.
- `age` and `support` review topics and realistic labelled synthetic records in `fixtures/example-intake/` (`config/live-config.json`, `traces/storage-trace.json`, `traces/recovery-trace.json`, `static/privacy-policy.json`, `static/rights-inventory.json`, `static/age-rating-record.json`, `static/support-contact-record.json`).

### Changed

- Rubric `gbf-22-live-service-trust` updated to `1.6.0`.
- Updated `live-service-trust-getting-started` to skip questions already answered in the first prompt, check all six embedded engine files, explain that `expected` is the SHA-256 of the starting fixture save before fault injection, and ask about `no-restorable-items`.
- Updated `transaction-idempotency-and-entitlement-audit` and `persistence-fault-injection` to document `"artifact"` trace citations and required receipt fields for `tx`, `storage` and `recovery`.
- Updated `live-ops-incident-drill-and-build-identity` with numbered steps for build identity, and updated `rights-privacy-and-safety-review` to state that every applicable rights/age/safety/support topic needs a case and that `does-not-apply` records stay in the local checklist only (left out of `trust-records` JSON).

### Fixed

- Replaced internal engine tier jargon in `README.md` with plain descriptions of level caps and noted how the kit's pillar weight rule shares points under `["no-store", "no-accounts", "no-live-service"]`.
- Added the accounts and backend owner-call bullet (`no-accounts`, `no-live-service`) to `PROMPTS.md`, and synced `fixtures/example-trust-records.json` producer version to `2.3.0`.

## [2.2.0] - 2026-12-02

### Added

- Profile thresholds `minAuthzProbes`, `minCrossAccountProbes` and `minReplayProbes` plus `authz.crossAccountReadsAttempted` (replacing hard-coded minimums of 3 and ensuring cross-account read isolation is actively probed).
- Restore-specific loss count `restore.lostOnRestore` on `transactions-and-entitlements:2` so a single `tx.lostPaid` failure on line 1 is no longer scored twice across both transaction lines.
- Incident-drill timing checks `ops.detectMinutes <= P.maxDetectMinutes` and `ops.restoreMinutes <= P.maxRestoreMinutes` on `operations:2` with range guards and negative fixtures.
- Plain `blockReason` strings on `transactionOutcomes` and `storageOutcomes` receipt rules so BLOCKED records state why release is blocked rather than the test method.
- A "What it feeds in the pack" section in `live-ops-incident-drill-and-build-identity` naming all `live`, `ops`, `runningBuild` and `rollback` fields.
- Onboarding questions in `live-service-trust-getting-started` for `profile.cases` receipt inventories, probe minimums and incident-drill time targets.

### Changed

- Rubric `gbf-22-live-service-trust` updated to `1.5.0`.
- Switched `entitlement-restore` release blocker to `restore.lostOnRestore <= 0` so negative restore counts read U via the line range guard instead of falsely triggering BLOCKED.

### Fixed

- The example intake names a labelled synthetic trace, config or static evidence file for each group whose lines need one.
- Updated `fixtures/example-trust-records.json` producer version to `2.2.0` and completed the `README.md` Files list (`build-pack.mjs`, `write-pack.mjs`, `team-memory.mjs`, `example-intake/`, `example-trust-records.json`).

## [2.1.0] - 2026-12-02

### Added

- New skill `authorization-and-abuse-boundary-audit` covering `authorization-and-abuse-boundaries:1` and `:2` (`authz`, `replay`), optional growth checks (`storePolicy`, `contestRules`), and optional `fairness-findings` / `enforcement-policy-draft` inputs from Server Fairness (15).
- Server-side store receipt validation (`forged-receipt`) to required `tx.injectedCases` and `transactionOutcomes` on `transactions-and-entitlements:1`.
- Receipt-level save-loss blocking (`stateLost` count field with `blockOn: ["stateLost"]`) on `storageOutcomes` so receipt-proven save loss triggers BLOCKED and grade 0.
- Tier `u` range guards and fixture cases across all count and rate fields (`tx`, `restore`, `authz`, `replay`, `storage`, `recovery`), and switched count release blockers to `<= 0` so negative counts read U instead of falsely blocking.
- Labelled synthetic offline intake folder `fixtures/example-intake/` (`synthetic: true`, `["no-store", "no-accounts", "no-live-service"]`) and an intake-folder layout table in `live-service-trust-getting-started`.
- Steps in `transaction-idempotency-and-entitlement-audit` to read optional `entitlement-ledger` (24) and `economy-change-list` (06).
- Suggested starting values (labelled suggestions the owner confirms, never defaults) and local-build `liveSha` guidance in `live-service-trust-getting-started`.

### Changed

- Rubric `gbf-22-live-service-trust` updated to `1.4.0`.
- Updated the First Prompt in `PROMPTS.md` to name all three rubric profiles (`no-store`, `no-accounts`, `no-live-service`).
- Aligned `live-service-trust-getting-started` and `PROMPTS.md` routine prompt with the audit contract so U lines are never manually labelled "does not apply" outside an owner-approved rubric profile.

### Fixed

- Corrected `tracker-export` source from Bug Desk (18) to the owner's tracker export in `HOW-TO-USE.md` and `template.json`.
- Included zero-tier caps and tier `u` range guards in `README.md`.

## [2.0.0] - 2026-12-01

### Breaking

- Rubric `gbf-22-live-service-trust` updated to `1.3.0`: replaced `replay.peakRequestsPerMinute` with `replay.burstSent` (`> P.maxRequestsPerMinute`) and `replay.burstAcceptedPerMinute` (`<= P.maxRequestsPerMinute`) so rate limiting is proven under burst load; required at least 3 probes for `authz.forbiddenTransitionsAttempted` and `replay.replaysAttempted`.

### Added

- Approved not-applicable profiles `no-accounts` and `no-live-service` alongside `no-store`, so offline games with no store, accounts or backend can reach PASS on the lines that apply to them.
- Release blocker `save-loss` on `durability-and-recovery:1` for confirmed loss of acknowledged saved progress (`storage.stateLost == 0`), aligned to level 0 on both the metric and receipt routes.
- Structured Method, Feeds, Output (including `.grokbot-team/artifacts/trust-records/` JSON schema steps) and Stop sections in `rights-privacy-and-safety-review`, plus synthetic `fixtures/example-trust-records.json`.
- Structured Inputs, Method, Output and Stop sections in `file-to-shared-ledger`.
- Running-service onboarding question in `live-service-trust-getting-started`.
- Isolated negative fixture cases covering every condition on every rubric line and growth check (0 untested conditions in `lens-coverage.mjs`).

### Changed

- Replaced boilerplate level 1 to 3 anchors with line-specific anchors matching the engine's condition tiers and receipt caps.
- Updated `fixtures/good-pack.json` so each `transactionOutcomes` receipt cites its own distinct before/after trace artifact pair.

### Fixed

- Replaced the curly apostrophe in `RUBRIC.json` `source` with a straight apostrophe.
- Corrected the 1.0.2 changelog note to accurately reflect that all four domain skills now have output and stop sections.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- README, HOW-TO-USE and getting-started say an offline game stays CONDITIONAL, because no profile covers the three online lines. The old text said the verdict can reach PASS.
- README defines evidence pack, `packId`, `gitSha` and `liveSha` in plain words.
- The three domain skills have output and stop sections.
- Handoff lines name Ledger (24) and the templates that read the incident report and trust records.
- README says what a real pack needs (artifact files, their digests and a producer receipt) and names the kit's pack writer. The old line sent a copied sample pack to an INVALID grade.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of Live Service, Payments and Trust: Review progress saves, entitlements and recovery after service failures. Include payment checks when your game sells items or access.
- Rubric `gbf-22-live-service-trust` 1.2.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `no-store`.
- Team spec 1.0.0: produces `incident-report` 1.0.0, `trust-records` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `economy-change-list`, `fairness-findings`, `enforcement-policy-draft`, `tracker-export`, `entitlement-ledger`.
- Shared memory: reads `decisions`, `incidents`, `entitlements`, `regions`, `releases`; writes `decisions`, `incidents`, `entitlements`.
