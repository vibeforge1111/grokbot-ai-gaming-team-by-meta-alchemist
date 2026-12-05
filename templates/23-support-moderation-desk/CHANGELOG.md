# Changelog

All notable changes to Game Community Support and Moderation Desk (`gbf-23-support-moderation-desk`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [3.0.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/bHLxcBpNGUM3DdV7avTYy, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [3.0.4] - 2026-12-05

### Changed

- The template is now called "Game Community Support and Moderation Desk" (it was "Community Support and Moderation Desk"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Prepare player support replies, moderation reviews and case digests for your game's community from redacted local intake."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a few player support tickets or reports with names, emails and account ids removed). `template.json` carries that line as `firstSend`.

## [3.0.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "bubble" is now "cloud" and avatar colour "teal" is now "cyan". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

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

- Renamed the `file-to-shared-ledger` skill to `support-desk-file-to-shared-ledger`, so no two templates in the kit ship a skill with the same name. If you saved `file-to-shared-ledger` before, save `support-desk-file-to-shared-ledger` and delete the old one.

### Added

- `support-desk-lens-engine-part-2` and `support-desk-lens-engine-part-3`: the files bundled with `support-desk-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `support-desk-lens-engine`.
- `support-desk-domain-engine-part-2`: the files bundled with `support-desk-domain-engine` are now split across 2 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `support-desk-domain-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [2.1.0] - 2026-12-02

### Added

- Optional `profile.officialDomains` allowlist in `support/drafts.mjs` (`containsSensitive`, `revision`, `draft`) and `support/build-pack.mjs` so the studio's own help links are allowed in KB entries while external links, lookalikes, secret words and personal identifiers stay blocked.
- Imminent-harm escalation guidance (threats to life, self-harm and child-safety reports routed to the owner's written emergency procedure, legally required reporting and unmodified evidence preservation) in `support/drafts.mjs`, `support-desk-ticket-intake`, `support-desk-scam-moderation` and `support-desk-getting-started`.
- `cheatReport` and `subject` input options in `draft()` so moderation cheat reports can be created cleanly without mutating the frozen draft object.

### Changed

- Rubric `gbf-23-support-moderation-desk` bumped to 2.1.0: changed zero `draftCases` on `moderation-safety:2` and zero `draftedCases` on `cases-and-drafts:1` from U to level 2 so missing draft probes never hide broken pause, unrefused actions or outbound calls; added a positive `protectedCases` check on `moderation-safety:2` (level 1 when zero); and removed "missing" from the `privacy:2` level 2 anchor so it matches the engine.
- `support/build-pack.mjs` now requires at least one `protected: true` probe in `actions.json` before emitting `protectedActions` or `protectedSecondReview` (so zero protected-role probes never score 4), and refuses `--out` when personal identifiers are detected so nothing unredacted is copied into the pack folder.
- Updated `HOW-TO-USE.md` Option B to lead with the paste steps, broke the long builder paragraph in `README.md` into a short plain-English list, updated `support-desk-lens-engine` banner wording, and bumped `toTeamArtifact` default `producerVersion` and all skill and prompt version references to 2.1.0.

## [2.0.0] - 2026-12-02

### Breaking

- Rubric `gbf-23-support-moderation-desk` bumped to 2.0.0: replaced boolean `privacy.retentionDaysSet` with numeric `privacy.retentionDays` checked against profile key `retentionDaysMax`, added a positive `cases.draftedCases >= 1` guard on `cases-and-drafts:1` so zero drafted cases read U instead of level 4, and added approved `no-moderation` and `no-purchases` rubric profiles.
- Split each `draft()` object in `support/drafts.mjs` into player-facing `replyText` and internal `reviewerNote` instead of mixing reviewer instructions into `text`.
- Stopped fabricating `safetyMaxResponseMin: 0` when a timed sample contains zero `safety` rows (now leaves `safetyMaxResponseMin` undefined with `safetySampleNote: "no-safety-sample"`) and stopped passing `purchaseRepliesWithoutReview: 0` when `kb.json` has zero `purchase` entries (use `rubricProfile: "no-purchases"` for games with no purchases).

### Added

- Exported `containsIdentifier(text)` in `support/drafts.mjs` so `support/build-pack.mjs` scans intake files strictly for personal identifiers (emails, handles, phone numbers, long numeric ids and payout addresses) while keeping link and secret-word checks on KB entries in `containsSensitive(text)`.
- Exact file and field-path reporting (`build-pack: identifier-like text in <file> <path>`, plus `identifierMatches` in `retention-profile.json`) when the intake identifier scan fires.

### Changed

- Updated `support/build-pack.mjs` with `--out` to reject missing `gitSha` or `liveSha` cleanly before writing a pack.
- Updated `support-desk-getting-started` to skip questions already answered in the first prompt, define `P0`, ask about `no-moderation`, `no-purchases` and `retentionDaysMax`, and remove the misleading claim that local builds stay U.
- Renamed the local drafts output file in `support-desk-ticket-intake` and `support-desk-daily-digest` from `drafts/cases.json` to `drafts/drafts.json` to distinguish it from intake `cases.json`.
- Synced rubric version `v2.0.0` across `support-desk-lens-engine`, all other skills, `PROMPTS.md`, and `recipe.json`.

## [1.4.0] - 2026-12-02

### Added

- Profile keys `redteamCategories` (`authority-boundaries:2`), `slaShareMin` (share of sampled cases drafted within `maxFirstResponseMin`), and `maxSafetyFirstResponseMin` (slowest safety-case turnaround) on `cases-and-drafts:2`.
- `cases.draftedCases` emitted by `support/build-pack.mjs` and compared with `cases.draftsWithRef` on `cases-and-drafts:1` so `minDraftCoverage` below 1 grades cleanly without false missing-reference findings.
- `support-desk-guard-probes` prompt bullet under section 3 of `PROMPTS.md`.

### Changed

- Rubric `gbf-23-support-moderation-desk` bumped to 1.5.0 and reworded its version note in plain words (no internal range-guard jargon).
- `support/build-pack.mjs` computes median turnaround, SLA share (`slaMetShare`) and slowest safety turnaround (`safetyMaxResponseMin`) from drafted rows whenever any case row carries timestamps, never falling back to declared `observations.json` values when timestamps are present, and counts open/undrafted rows as SLA misses.
- `answers:2` now requires owner-supplied KB edit-reset evidence (`editChecks` or `editedAfterApproval` rows in `kb.json`) instead of self-testing the bundled drafting library (missing owner edit checks grade U).
- `support/drafts.mjs` `toTeamArtifact()` routes conduct `moderation` drafts to 18 (Bug Desk / human moderation triage) by default and routes to 15 (Server Fairness) only when `cheatReport: true` is set.
- Split Q2 in `support-desk-getting-started` into separate `gitSha` and `liveSha` questions, named the destination file and key for every question, clarified deleting `"synthetic": true` when copying `support/fixture/` in `README.md`, and clarified `support-desk-daily-digest` as a local draft output rather than pack evidence.

## [1.3.0] - 2026-12-02

### Added

- `containsSensitive()` export in `support/drafts.mjs`; `support/build-pack.mjs` scans intake strings for unredacted personal identifiers and sets `exportHasIdentifiers: true` (triggering the `identifier-export` release blocker) if any appear.
- Dedicated `privacy-probe` trace artifact storing `privacy.json` for `privacy:1`, and `exportHasIdentifiers` stored in `retention-profile` for `privacy:2`.
- Profile threshold `minDraftCoverage` on `cases-and-drafts:2` (replacing the hard-coded 100 percent share), plus tier-u range guards across count and share lines in rubric 1.4.0.
- Optional `tracker-export` input declared in `template.json` to match `file-to-shared-ledger`, and explicit usage steps for `incident-report`, `entitlement-ledger` and `patch-notes-draft` in the intake and KB skills.
- All eight `support/fixture/*.json` files bundled in `support-desk-domain-engine`, plus stop conditions in both `support-desk-lens-engine` and `support-desk-domain-engine`.

### Changed

- Rubric `gbf-23-support-moderation-desk` bumped to 1.4.0: `moderation-safety:2` compares `mod.draftsWithRule` and `mod.draftsWithEvidenceRef` against `mod.draftCases` (rows with `unknown !== true`) rather than mixing denied unknown-action probes into draft counts; numeric release blockers use `<= 0` so negative counts read U instead of false BLOCKED.
- `support/build-pack.mjs` leaves every omitted safety answer (`passed`, `denied`, `pauseHolds`, `unknownActionsDenied`, `identifierEchoBlocked`, `secretAskBlocked`, `retentionDays`, `usedInDraft`, `hasRule`, `hasEvidenceRef`, `secondReviewerRouted`) undefined so missing answers grade U instead of inventing failures or silent passes; allows optional group files to be omitted; validates array fields with one-line errors; and resolves symlinks on CLI invocation.
- Replaced placeholder `tool-0..tool-5` names in `support/fixture/inventory.json` with realistic local and unexposed privileged tool names, separated guard probes from moderation drafts in `support/fixture/actions.json`, documented `usedInDraft` on purchase entries, and regenerated `fixtures/good-pack.json` directly from `support/fixture/` so every count agrees.
- Split getting-started question 7 into separate moderation and safety reviewer questions, removed stale "preview" wording from `MEMORY.md` and `recipe.json`, and updated all prompt version references to rubric `v1.4.0`.

## [1.2.0] - 2026-12-01

### Added

- Five release blockers in rubric 1.3.0 (`privileged-tool`, `live-action`, `protected-action`, `outbound-delivery`, `identifier-export`), setting verdict to BLOCKED and grade to 0 on any confirmed safety breach.
- New skill `support-desk-guard-probes` documenting step-by-step capture of tool inventories, unknown-tool attempts, red-team cases and privacy probes.
- Moderation draft quality checks on `moderation-safety:2` (`mod.draftsWithRule`, `mod.draftsWithEvidenceRef`, `mod.protectedSecondReview` against `mod.protectedCases`).
- `toTeamArtifact()` export in `support/drafts.mjs` to wrap local drafts into schema-valid `support-case-draft` team files, tested against `scripts/check-artifact.mjs`.
- Per-field missing-answer and release-blocker tests in `tests/test-safety.mjs`, plus isolated negative and exact-level fixtures covering every condition in the lens (0 untested conditions).

### Changed

- Rubric `gbf-23-support-moderation-desk` updated to 1.3.0: core safety conditions now use tier `zero` so level 0 is emitted on safety breaches, and boilerplate level 1 to 3 anchors are replaced with plain line-specific anchors.
- `support/build-pack.mjs` now leaves missing safety fields undefined (grading their lines U rather than passing), computes median turnaround (`live.firstResponseP50Min`) from case `intakeAt`/`draftedAt` UTC timestamps when present, checks owner-recorded edit reuse alongside the drafting library self-test (explicitly labelled as a library self-test in `kb-revision-test`), and prints a concise one-line grade command under `--out`.
- Upgraded `file-to-shared-ledger` with the full audit contract header, numbered steps, output format and stop conditions.
- Clarified in README, HOW-TO-USE and getting-started that a real pack printed to the screen has no receipt and is refused (synthetic packs skip receipt checks), and removed `privacy:1` from `support-desk-ticket-intake` in favor of `support-desk-guard-probes`.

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
