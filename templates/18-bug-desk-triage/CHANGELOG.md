# Changelog

All notable changes to Game Bug Desk and Playtest Triage Director (`gbf-18-bug-desk-triage`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.6.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/QoQH9RygcC3DrlwsRYwuz, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [1.6.4] - 2026-12-05

### Changed

- The template is now called "Game Bug Desk and Playtest Triage Director" (it was "Playtest Bug Desk and Repro Triage Director"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Turn playtest feedback into reproducible local bug drafts, group duplicate reports and verify fixes against the build players saw."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a few raw bug reports from one playtest (chat messages, notes or a form export)). `template.json` carries that line as `firstSend`.

## [1.6.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "octagon" is now "shield". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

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

- `bug-desk-triage-lens-engine-part-2` and `bug-desk-triage-lens-engine-part-3`: the files bundled with `bug-desk-triage-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `bug-desk-triage-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [1.5.0] - 2026-12-02

### Added

- Honest `cannot-reproduce` handling on `reproducibility:1`: a high-priority report that spends at least `profile.minReplayAttempts` replay attempts without reproducing and records a non-empty `routingNote` asking for extra information counts as `handled: true` (enforced on intake by `engine/check-intake.mjs`, with worked synthetic case `B-3` in `fixtures/good-pack.json` and `fixtures/example-intake/`).
- Lens-level `S0` to `S3` severity validation directly inside `severity:1` (tier `d`) alongside `engine/check-intake.mjs`, so invalid labels like `S9` fail even without intake hooks.
- Five new unit checks in `tests/check-intake.test.mjs` covering omitted `fixedBelowCriterion`, Wilson lower-bound counts, under-budget `cannot-reproduce`, missing `routingNote` and `repro.highPriority` vs `intakeReplay` parity.

### Changed

- Rubric `gbf-18-bug-desk-triage` updated to v1.8.0: swapped `correct-dedup:1` condition tiers so falsely merging distinct bugs drops to level 0 (tier `zero`) while leaving a confirmed same-root duplicate unmerged caps at level 2 (tier `d`), matching `correct-dedup:2`; switched `requiredFlakyCleanRuns` in `engine/check-intake.mjs` from the point estimate `reproduced / attempts` to the 95% Wilson lower bound (`wilson(reproduced, attempts)[0]`) and required boolean `fixedBelowCriterion` on every `flaky.reports` row so omitting it can never bypass the check. Existing packs must add `minReplayAttempts` to `profile.json`, `outcome` and `handled` to `repro.highPriority` and `receipts.intakeReplay`, and boolean `fixedBelowCriterion` plus Wilson-bound `cleanRuns` to `flaky.reports`.

### Fixed

- Closed the `fixedBelowCriterion` omission bypass in `engine/check-intake.mjs`.
- Updated `PROMPTS.md` setup notes from stale share-link wording to `external-integration-intake`.
- Updated `bug-desk-triage-getting-started` to reference all seven files embedded in `bug-desk-triage-lens-engine`, note that `fixtures/example-intake/` lives in the repo checkout, and ask single-focus questions for `minReplayAttempts`, `profile.cases` and target device/scenes.

## [1.4.0] - 2026-12-02

### Added

- `engine/check-intake.mjs` and `tests/check-intake.test.mjs` enforcing: valid `S0` to `S3` severity labels on every ticket in `severity.tickets`, exact scope parity between `priority: "P0"` tickets and `severity.p0ScopesUsed`, the 95% rate-based flaky criterion `max(flakyRunsRequired, ceil(ln(0.05) / ln(1 - reproduced / attempts)))` using `attempts` and `reproduced` on `flaky.reports`, and receipt case/build metadata validation before sealing a pack.
- Negative fixture cases covering every receipt test in `intakeReplay`, `buildLag` and `closureReview`, plus range guards on `flaky.reports.attempts` and `reproduced`.
- Multi-row labelled synthetic sample exports (redacted tracker rows, replay input traces and `git log` history slices) inside every file under `fixtures/example-intake/config/`, `static/` and `traces/`.

### Changed

- Rubric `gbf-18-bug-desk-triage` updated to v1.7.0: added `attempts` and `reproduced` to `flaky.reports` with range guards, generalised the optional `share-link-intake` growth check to `external-integration-intake` (`integrationIntake`) and removed it from default onboarding.
- Updated `bug-desk-triage-getting-started` to skip questions already answered by the first prompt, split the stacked tracker question into two single questions, and align `sla` and `crashIntake` evidence types (`static`) with `engine/build-pack.mjs --groups`.
- Updated `MEMORY.md` and `README.md` to explain real-pack sealing with `engine/build-pack.mjs` and `engine/check-intake.mjs`, and to document `severity.p0ScopesUsed` parity directly in `README.md`.

## [1.3.0] - 2026-12-02

### Added

- Synthetic intake folder `fixtures/example-intake/` (including `populations.json`, `case-receipts.json` and labelled evidence files) so newcomers can run `engine/build-pack.mjs` end to end.
- Statistical flaky-exit guidance (`ceil(ln(0.05) / ln(1 - p))` from measured failure rate `p = reproduced / attempts`, keeping `profile.flakyRunsRequired` as the minimum floor) in `bug-desk-triage-getting-started` and `minimal-repro-builder`.

### Changed

- Rubric `gbf-18-bug-desk-triage` updated to v1.6.0: added `countWhereNot(severity.tickets,'severity') == 0` (default tier) and P0 summary consistency `ratio(len(severity.p0ScopesUsed), len(severity.tickets)) == valueShare(severity.tickets,'priority','P0')` (hard tier) to `severity:1` so missing severity fields and omitted P0 tickets are caught; added partial-compliance level 2 tiers to `evidence-completeness:1` and `severity:2` so partial lapses separate from total failure (level 0); added `caseId` to `severity.tickets` in `fixtures/good-pack.json` and regenerated Pixel Pantry template 18 packs and grades.

### Fixed

- Fixed `issue-draft-and-fix-verification` negative fixture note from `level 0` to `level 1` for self-verification (`verifier == fixer`) to match `RUBRIC.md` and `engine/lens.mjs`.
- Removed the leftover `"match"` terminology sentence from `README.md` and `bug-desk-triage-getting-started`.
- Synced `no-flaky-reports` wording in `HOW-TO-USE.md` and `MEMORY.md` to include "or all stay open as flaky".
- Clarified in `README.md` and `bug-desk-triage-getting-started` that sealing a real pack with `engine/build-pack.mjs` needs at least one trace or capture artifact alongside static triage checks, noted citing `traces/` files in `sla.json` and `crashIntake.json`, and named intake `profile.json` and case receipts apart from `pack.profile` and `producerReceipt`.

## [1.2.0] - 2026-12-02

### Added

- Tier-u range guards across computed lines and growth checks, with matching negative fixtures expecting `U`.
- Explicit documentation of `populations.json` (`intakeReplay` and `closureReview` read-only export records and their four fields), `mismatch.measuredCases`, `liveBehind.measuredCases`, and `dedup` `trace + static` artifact wiring in `README.md`, `bug-desk-triage-getting-started` and `issue-draft-and-fix-verification`.
- Suggested starting values (labelled as suggestions the owner confirms or changes) and local-build `liveSha` guidance in `bug-desk-triage-getting-started` and `README.md`.
- Explicit `whenMissing` guidance for optional `incident-report` and `support-case-draft` in `template.json`.

### Changed

- Rubric `gbf-18-bug-desk-triage` updated to v1.5.0: scoped `flaky.reports` on `reproducibility:2` strictly to flaky reports proposed to leave flaky status so open flaky reports with fewer clean runs are not penalised; dropped missing raw verification artifacts (`rawArtifacts: false`) and failed `closureReview` replays (`passed: false`) on `closure-quality:1` to level 0 while keeping self-verification (`verifier == fixer`) at level 1 so both anchors 0 and 1 are reachable; separated severity (`S0` to `S3`) from P0 priority scoping in `severity:1`, skills and `good-pack.json`; labelled every anchor that a computed lens cannot emit; regenerated Pixel Pantry template 18 packs and grades.
- Standardised the template name to "Playtest Bug Desk and Repro Triage Director" across docs and metadata, and listed all real team inputs (`tracker-export`, `ticket-draft`, `incident-report`, `support-case-draft`) in `template.json` `handoffs.takesFrom` and `HOW-TO-USE.md`.

### Fixed

- `bug-desk-triage-getting-started` now directs portable installs to write all six files listed in `bug-desk-triage-lens-engine`, and tells reports to surface measured findings on a U line when receipts are incomplete.
- Removed judged-line boilerplate from `README.md`, `MEMORY.md` and `PROMPTS.md` since all ten rubric lines are computed, and documented the zero-tier cap and range guards in `README.md`.

## [1.1.0] - 2026-12-01

### Added

- Approved rubric profiles `no-flaky-reports` (`reproducibility:2` N/A, `reproducibility:1` takes 20 points) and `no-audit-defects` (`severity:2` N/A, `severity:1` takes 20 points) so clean builds with zero flaky reports or zero audit mistakes can reach PASS once owner-approved.
- Measured failure fixtures covering every computed condition and tier across all 10 rubric lines and all 3 growth checks (including same-root auto-merge, missing confidence, missing raw closure artifacts and per-report flaky clean runs).
- Explicit `change-list` output step in `issue-draft-and-fix-verification`, explicit team-input mapping (`tracker-export`, `ticket-draft`, `incident-report`, `support-case-draft`) in `duplicate-report-grouping`, and stop conditions across all four domain skills.

### Changed

- Rubric `gbf-18-bug-desk-triage` updated to v1.4.0: replaced scalar flaky counters and the always-true `flakyReports >= 0` condition with per-report rows `flaky.reports` (`id`, `cleanRuns`, `fixedBelowCriterion`); wrote concrete per-line level 0 to 4 anchors and tightened condition tiers.
- Rewrote leftover engine `why` strings in plain genre-neutral wording, explained `P.` notation in `README.md`, removed the internal history note about older "lenses" text, and split the stacked first onboarding question into single questions.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- README shows `p0-response` against `p0ResponseHours` in your profile (the old text named a fixed 24 hours), and `reproducibility:2` shows its third condition.
- Getting-started asks for `p0ResponseHours`.
- Build lag is explained in triage terms.
- The issue-draft skill lists the ticket fields inline for chat-only use.
- Hands to names Producer, Economy, Trailer and Patch Notes.
- Worked example: the duplicate pairs list matches its counts.
- README says what a real pack needs (artifact files, their digests and a producer receipt) and names the kit's pack writer. The old line sent a copied sample pack to an INVALID grade.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of Playtest Bug Desk & Repro Triage Director: Turn playtest observations into reproducible local issue drafts, group duplicate reports and verify fixes against the affected build.
- Rubric `gbf-18-bug-desk-triage` 1.3.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `ticket-draft` 1.0.0, `change-list` 1.0.0, `grade-record` 1.0.0; reads `tracker-export`, `ticket-draft`, `incident-report`, `support-case-draft`.
- Shared memory: reads `decisions`, `incidents`, `releases`; writes `decisions`, `releases`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `matchLinesWithActionCapture` to `playFindingsWithActionCapture`; `matchLines` to `playFindings`; `routedToGrowth` to `routedToLinkOwner`; `share-attribution-intake` to `share-link-intake`; the fixed 24-hour limit in the p0-response check to profile key p0ResponseHours. Grades are unchanged; rename these fields in older packs.
- Skill `trace-minhash-crash-deduper` from pre-release copies is now `duplicate-report-grouping`.
- Skill `flightbox-600tick-repro-minimizer` from pre-release copies is now `minimal-repro-builder`.
- Skill `impact-score-git-ast-bisecter` from pre-release copies is now `severity-and-regression-bisect`.
- Skill `bug-repro-to-github-issue` from pre-release copies is now `issue-draft-and-fix-verification`.
