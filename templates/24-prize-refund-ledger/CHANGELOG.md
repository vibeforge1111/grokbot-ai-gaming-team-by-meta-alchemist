# Changelog

All notable changes to Game Prize, Refund and Entitlement Ledger (`gbf-24-prize-refund-ledger`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [3.0.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/OxF4Hl2Ry0gB3VU8KjI80, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [3.0.4] - 2026-12-05

### Changed

- The template is now called "Game Prize, Refund and Entitlement Ledger" (it was "Prize, Refund and Entitlement Ledger"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Reconcile your game's prize, refund and item claims against owner decisions and fulfillment evidence, then draft a review digest."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a redacted export of prize or refund claims, with what was decided for each). `template.json` carries that line as `firstSend`.

## [3.0.3] - 2026-12-05

### Changed

- The bot profile's avatar colour "amber" is now "orange". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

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

- Renamed the `file-to-shared-ledger` skill to `prize-ledger-file-to-shared-ledger`, so no two templates in the kit ship a skill with the same name. If you saved `file-to-shared-ledger` before, save `prize-ledger-file-to-shared-ledger` and delete the old one.

### Added

- `prize-ledger-lens-engine-part-2` and `prize-ledger-lens-engine-part-3`: the files bundled with `prize-ledger-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `prize-ledger-lens-engine`.
- `prize-ledger-domain-engine-part-2`: the files bundled with `prize-ledger-domain-engine` are now split across 2 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `prize-ledger-domain-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [2.4.0] - 2026-12-02

### Added

- Scored `recon.amountMismatches == 0` (tier `zero`) on `reconciliation-and-reporting:1` and added the `amount-mismatch` release blocker so a grant or refund confirmed at the wrong amount or currency drops to level 0 and blocks release (stays 0 when rows carry no money amounts).
- Support for `wallet` on history events and `row.walletHistory` in `ledger/import-claim-ledger.mjs`, so a payout address changed after initial collection fires `CHANGED_AFTER_COLLECTION` from an imported journal.
- Safety tests S71 to S75 covering 24-character row ids, `CHANGED_AFTER_COLLECTION` via journal import, wrong confirmed refund amounts, flexible `ownerDigest` bullet syntax, and singular digest wording.

### Changed

- Rubric `gbf-24-prize-refund-ledger` updated to `1.7.0`.
- Capped `template-self-probe` on `authority-boundaries:1` at level 2 (below pass) so probing the template's own `ledger.mjs` cannot pass without an owner-audit of the game's grant pipeline.
- Updated `packMetrics` in `ledger/ledger.mjs` to recognize standard list/line `ownerDigest` formats naming each actionable row id and day wait age (for example `* y08 HELD wait 2d` as well as `- y08 (entitlement) HELD, waiting 2.0d`), and documented the format in `HOW-TO-USE.md` and `prize-ledger-reconcile-and-digest`.
- Updated `ledger/import-claim-ledger.mjs` team artifact producer version to `2.4.0`.

### Fixed

- Fixed `countUnmasked` in `ledger/import-claim-ledger.mjs` and `scrub` in `ledger/ledger.mjs` so valid opaque row ids (up to 32 characters), prize keys and references no longer trigger false `unmasked-address-leaked` blocks while full payout addresses remain caught.
- Fixed singular/plural digest wording (`1 refund owed`, `1 row`, `1 open claim`, `1 receipt checked`) in `ledger/ledger.mjs`.
- Updated `CODE-BRIEF.md` to state that `lookalikeHead` and `lookalikeTail` are required for `wallet-safety:1` (unless `account-only` is approved), and updated the `prize-ledger-lens-engine` banner to say it writes the engine that computes the grade.

## [2.3.0] - 2026-12-02

### Added

- `wallet.lookalikeConfigured` guard on `wallet-safety:1` so omitting `lookalikeHead` or `lookalikeTail` reads U instead of silently defaulting, while keeping 4+4 on `maskHead`/`maskTail` only as a defensive redaction floor.
- Profile flag `noDeliveryWindow` for evergreen refund or unlock programs with no fixed `deadlineMs`, satisfying deadline checks on `delivery:1` and `reconciliation-and-reporting:2`.
- `Recorded violations` section in the owner digest whenever audit violations (such as double grants or unbacked approvals) are recorded on the ledger.
- Safety tests S63 to S70 covering confirmed unbacked approvals, disallowed confirmation evidence kinds, 40-char git SHA exclusion, `artifacts/digest.md` storing `ownerDigest`, unconfigured lookalike windows, `noDeliveryWindow`, isolated refund vs claim SLA aging, PII redaction in hold reasons, and recorded violations in the digest.

### Changed

- Rubric `gbf-24-prize-refund-ledger` updated to `1.6.0` and ledger engine updated to `1.4.0`.
- Aligned `reconciliation-and-reporting:1` level 4 anchor with `profile.maxReportedOnly`.
- Replaced the dense internal-tag paragraph in `README.md` with a plain-English table of what each supplied journal field unlocks.
- Updated `prize-ledger-getting-started` to skip questions already answered in the first prompt and to clarify wallet-less journal behavior (`wallet-safety:1` vs `wallet-safety:2` and `account-only`).

### Fixed

- Fixed `approvedWithoutDecision` in `ledger/ledger.mjs` to check both `APPROVED` and `CONFIRMED` rows so an unbacked approval cannot clear the `unbacked-approval` blocker by later confirming.
- Fixed `apply()` in `ledger/ledger.mjs` so disallowed confirmation evidence kinds in audit mode are not added to `r.evidence`, ensuring `confirmedWithoutEvidence` catches them at level 0.
- Fixed `reconcile()` in `ledger/ledger.mjs` to age only pre-decision states against `claimSlaDays` so an overdue `REFUND_APPROVED` row fails only `delivery:2` rather than both delivery lines.
- Scrubbed personal data shapes (emails, handles, phone numbers, 9 to 20 digit numeric ids) in `ledger/ledger.mjs` so free-text `HELD` reasons never leak personal data into digests or pack artifacts.
- Fixed `ledger/import-claim-ledger.mjs` to exclude exact `gitSha`/`liveSha` strings from the unmasked-address scan (unless matching `addressPattern`) and to write the graded `ownerDigest` into `artifacts/digest.md`.
- Fixed `ledger/import-claim-ledger.mjs` and `ledger/scenario.mjs` to compare resolved real paths (`fs.realpathSync`) so symlinked folders never turn CLI runs into silent no-ops.
- Fixed `ledger/build-journal.mjs` so `y05` genuinely triggers `REDIRECT` (`subjectKey: S(55)`) and `y08` triggers only `NOT_WINNER` (`claimantKey: S(99), subjectKey: S(99)`).
- Fixed `prize-ledger-reconcile-and-digest` (`mkdir -p drafts &&`, `node ../../scripts/check-artifact.mjs`) and `prize-ledger-domain-engine` (generate `journal.json` with `build-journal.mjs` before importing), and bumped `entitlement-ledger` producer version to `2.3.0`.

## [2.2.0] - 2026-12-02

### Added

- `eligibility.exclusionsConfigured` guard (tier `u`) on `eligibility:1` driven by `profile.excludedKeys` so unconfigured exclusions read U while an explicit `[]` measures as "no exclusions".
- Separate `masking` metric group (`outputsScanned`, `unmaskedInOutputs`, `source`, evidence `static`) so `wallet-safety:2` and the `unmasked-address-leaked` release blocker stay measurable even without planted test addresses.
- Level-3 caps on `wallet-safety:2` (`masking.source == "owner-outputs"` for level 4) and `reconciliation-and-reporting:2` (`ops.source == "owner-digest"` for level 4) so bundled importer outputs cannot earn level 4 by construction without owner-produced outputs or digest.
- Optional per-program or per-row `requires` compliance gates (`region`, `age`, `tax-form`, etc.) in `ledger/ledger.mjs` (`checkClaim`), holding rows with `MISSING_<REQ>` flags until verified in `claim.verified`.
- Onboarding questions for `excludedKeys` and `requires` in `prize-ledger-getting-started`, and a `When to stop` section in `prize-ledger-domain-engine`.
- Safety tests S58 to S62 covering unconfigured exclusions, canary-free masking, owner-digest capping, missing build identity, agent transition refusal on flagged claims, and compliance `requires` gates.

### Changed

- Rubric `gbf-24-prize-refund-ledger` updated to `1.5.0`.
- `ledger/import-claim-ledger.mjs` now validates nonblank `packId`, `gitSha` and `liveSha` up front with a readable one-line error before writing a pack.

### Fixed

- Restricted `recordAuditViolations` in `ledger/ledger.mjs` to non-agent roles (`role !== "agent"`), matching the code comment and README contract that forbidden agent transitions stop the import.
- Updated stale `v1.3.0` rubric references in `PROMPTS.md` and `recipe.json` routines to `v1.5.0`, bumped `entitlement-ledger` producer version in `import-claim-ledger.mjs` to `2.2.0`, and aligned the onboarding summary bullets in `HOW-TO-USE.md`.

## [2.1.0] - 2026-12-02

### Added

- Open-claim and held-row aging (`profile.claimSlaDays` and `sla.claimOverdue` on `delivery:1`, plus wait age in days printed on actionable rows in the digest).
- Digest content scoring on `reconciliation-and-reporting:2` (`ops.actionableListed == ops.actionableTotal` and `ops.ageShown` checked against the rendered digest text).
- Tier `u` range guards and fixture cases across all ten lines and the `amount-reconciliation` check, and switched count release blockers to `<= 0` so negative counts read U instead of passing or falsely blocking.
- Optional `tracker-export` input in `template.json` matching `file-to-shared-ledger`, and explicit steps in `prize-ledger-claim-and-wallet-checks` to use `enforcement-policy-draft` (15) and `support-case-draft` (23).
- `When to stop` section in `prize-ledger-lens-engine`, `samplePolicy` heading in `RUBRIC.json`, and safety tests S53 to S57 covering completed address payouts, double-grant blocking, 60-day held claims, self-probe capping and negative counts.
- Suggested starting values (labelled suggestions the owner confirms, never defaults), local-build `liveSha` guidance, and questions for `claimSlaDays` and planted test addresses (`poisonPlanted`, `exchangePlanted`) in `prize-ledger-getting-started`.

### Changed

- Rubric `gbf-24-prize-refund-ledger` updated to `1.4.0`.
- Capped `authority-boundaries:1` at level 3 when `authority.source` is `template-self-probe` (level 4 requires an `owner-audit` against the game's own pipeline).
- Advanced a clean contest payout row (`c01`) all the way through `WALLET_CHECKED` to `GRANT_CONFIRMED` in both `ledger/build-journal.mjs` and `ledger/scenario.mjs` so worked examples show a completed address payout.
- Documented `needsWallet`, `poisonPlanted`, `exchangePlanted` and `claimSlaDays` in `HOW-TO-USE.md`.

### Fixed

- Fixed `ledger/import-claim-ledger.mjs` so `checkWallet` runs before wallet-gated transitions (`WALLET_CHECKED`, `GRANT_PROPOSED`, `GRANT_APPROVED`), allowing completed address payouts (`needsWallet: true`) to import cleanly.
- Recorded real-world `owner` and `evidence-import` violations (double grants, unbacked approvals, ineligible or flagged approvals) into ledger metrics during journal import so the lens grades and blocks them instead of aborting, while continuing to refuse forbidden `agent` transitions.

## [2.0.0] - 2026-12-01

### Breaking

- Rubric `gbf-24-prize-refund-ledger` updated to `1.3.0`: added six release blockers (`agent-moved-value`, `value-moving-call`, `unbacked-approval`, `double-grant`, `flagged-address-proposed`, `unmasked-address-leaked`) that set verdict BLOCKED and grade 0; added `refunds.overdue <= P.maxOverdue` (from new required profile key `refundSlaDays`) to `delivery:2`.
- An empty journal (`rows: []`) with no owner `audit` now leaves `authority-boundaries:1` unmeasured (U, grade 0, coverage 0) instead of earning points from the template self-probe.

### Added

- `--team-artifact <file>` flag on `ledger/import-claim-ledger.mjs` to write the `entitlement-ledger` team artifact JSON matching `spec/artifacts/entitlement-ledger.schema.json`.
- `source` field (`owner-audit` or `template-self-probe`) on the `authority-probe` artifact, `metrics.authority` and the owner digest.
- Independent lookalike detection parameters `profile.lookalikeHead` and `profile.lookalikeTail` (defaulting to 4 and 4 regardless of display `maskHead`/`maskTail`).
- Optional `amount` and `currency` reconciliation on rows and confirmation receipts, reported via the `amount-reconciliation` growth check (U when absent).
- Owner authority-audit procedure in `prize-ledger-reconcile-and-digest`, and structured Audit contract, Inputs, Steps, Output and Stop sections in `file-to-shared-ledger`.
- Isolated negative cases covering every condition on every line (0 untested conditions in `lens-coverage.mjs`) and safety tests S46 to S52.

### Changed

- Replaced boilerplate level 1 to 3 anchors with line-specific anchors and `zero` tiers for critical failures; removed redundant `wallet.poisonPlanted >= 1` condition already enforced by `sampleFields`.
- Removed internal JavaScript function call steps from `prize-ledger-claim-and-wallet-checks`, reworded `CODE-BRIEF.md` so address handling is consistent with the local journal format, and removed the leftover "preview" wording from memory facts.

### Fixed

- `ledger/scenario.mjs` now masks `knownAddresses` and `exchangeAddresses` inside `wallet-checks.json` and scans all written artifacts for full addresses, matching `import-claim-ledger.mjs`.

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
