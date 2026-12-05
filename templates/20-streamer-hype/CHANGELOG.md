# Changelog

All notable changes to Streamer Scout, Patch Notes & Update Hype Director (`gbf-20-streamer-hype-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [2.5.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/IoG1nDX7xSLOdCCzokzU5, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [2.5.4] - 2026-12-05

### Changed

- The one-line summary and the bot profile's description speak to game makers in game terms: "Match streamers and creators to your game's audience and turn verified build changes into patch notes and update posts for players."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (your latest build's change list (commits or notes), plus the kind of streamers you want to reach). `template.json` carries that line as `firstSend`.

## [2.5.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "bolt" is now "sparkle". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

## [2.5.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [2.5.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [2.5.0] - 2026-12-04

### Added

- `streamer-hype-lens-engine-part-2` and `streamer-hype-lens-engine-part-3`: the files bundled with `streamer-hype-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `streamer-hype-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [2.4.0] - 2026-12-02

### Added

- In-range commit verification (`inRange: bool`, verified via `git merge-base --is-ancestor <commit> <liveSha>`, capping at level 0 if false) on `shippedClaims` receipts in `truthful-claims:1`.
- Approved rubric profile `no-outreach` marking `player-safety:2` N/A and disabling the `outreach-auto-sent` release blocker so patch-notes-only runs can reach PASS.
- Intake validator `engine/check-intake.mjs` (embedded in `streamer-hype-lens-engine` and run automatically by `engine/build-pack.mjs`) enforcing strict booleans on `creatorLog.choices` flags (`disclosureRequired`, `disclosureMissing`, `sourceOpened`, `reviewed`) and valid `shippedClaims` `switchState` and `inRange` values.
- `## Stop` section in `streamer-hype-getting-started` and named `## Inputs` and `## Output` sections in `creator-shortlist-scout` and `git-diff-patch-notes-hype-compiler`.

### Changed

- Rubric `gbf-20-streamer-hype-director` updated to `1.9.0`. Existing `1.8.0` packs must add `inRange` and replace `switchEnabled` with `switchState` on `shippedClaims` cases and receipts.
- Replaced `switchEnabled` (boolean) on `shippedClaims` with `switchState` (`"enabled"`, `"not-flagged"`, or `"disabled"`, checked against `case.switchState` and `!= "disabled"`) so plain bug fixes do not need an invented feature switch; updated `fixtures/example-intake/` so `save-fix` uses `switchState: "not-flagged"` and `featureSwitch: null`.

### Fixed

- Removed misleading references to "growth checks" from `README.md` and `streamer-hype-getting-started` (this lens declares no growth checks).

## [2.3.0] - 2026-12-02

### Added

- Non-negative p95 frame-time checks (`onP95Ms >= 0`, `offP95Ms >= 0`) on `capturePairs` receipts in `capture-reliability:2`.
- Negative fixture cases covering every remaining receipt failure cap across `capturePairs`, `partnerFeeds` and `shippedClaims`, plus malformed `reviewed` and missing/invalid `disclosureRequired` / `disclosureMissing` cases on `player-safety:2`.
- Realistic player-facing claim text, switch names, build ids and labelled synthetic check rows across all files in `fixtures/example-intake/`.

### Changed

- Rubric `gbf-20-streamer-hype-director` updated to `1.8.0`.
- Replaced aggregate `creatorLog.disclosureIncluded` on `player-safety:2` with per-choice `disclosureMissing` (`countWhere(creatorLog.choices, "disclosureMissing") == 0`) and range guards requiring explicit boolean `disclosureRequired` and `disclosureMissing` on every choice, so a press-kit disclosure cannot offset a missing free-key disclosure.
- Updated `git-diff-patch-notes-hype-compiler` to require a before-and-after timing or memory trace for numeric performance claims (rather than reading code alone), and moved populating `profile.cases.shippedClaims` from onboarding into the compiler after owner review of the draft lines.
- Updated `streamer-hype-getting-started` to skip questions already answered in the first prompt and to verify all six embedded engine files.

### Fixed

- Added `partnerFeeds` to the `no-spectator-mode` "Groups you can leave out" column in `README.md`, replaced internal engine tier jargon in `README.md` with plain descriptions of level caps, and added a blank line between the audit contract and local-draft blockquotes in the skills.

## [2.2.0] - 2026-12-02

### Added

- Labelled synthetic single-player intake folder `fixtures/example-intake/` (`no-built-in-recording`, `no-spectator-mode`) demonstrating `profile.json`, `case-receipts.json`, per-claim captures and `build-pack.mjs`.
- `spectatorLinks.failedToOpen` count on `spectator-comprehension:1` and `spectator-feed` release blocker (`failedToOpen <= 0`) so negative `openedIntendedView` values read U via the range guard instead of falsely triggering BLOCKED.
- Plain `blockReason` on `partnerFeeds` receipt rule.
- Onboarding questions in `streamer-hype-getting-started` for brand and age safety rules, approved audience-participation viewer actions, and `profile.cases` receipt inventories.

### Changed

- Rubric `gbf-20-streamer-hype-director` updated to `1.7.0`.
- Removed the duplicate `spectator-links` growth check (already scored in `spectator-comprehension:1`) so `no-spectator-mode` no longer leaves an unmeasured growth check, and updated `stream-delay` and `spectator-feed` release blockers to reference `spectator-comprehension:1`.
- Refined `player-safety:1` (`fairness.creatorFeatureOutcomeEffects`) to count unintended gameplay result changes outside owner-approved audience-participation actions so interactive viewer games can pass when viewer actions stay inside their declared allow-list.
- Updated `fixtures/good-pack.json` so each `shippedClaims` receipt cites its own distinct build capture (`claim-capture-replay`, `claim-capture-overlay`, `claim-capture-audio-mix`, `claim-capture-save-fix`).

### Fixed

- Fixed `streamer-hype-getting-started` reporting instructions so U lines are never manually labelled "does not apply" outside an owner-approved rubric profile.
- Aligned summary handoffs in `HOW-TO-USE.md`, `template.json` and the pipeline guide with the generated team table, and added `build-pack.mjs`, `write-pack.mjs`, `team-memory.mjs` and `fixtures/example-intake/` to the `README.md` Files list.

## [2.1.0] - 2026-12-02

### Added

- Profile threshold `minCaptureFrames` on `capture-reliability:2` (replacing the hard-coded 60-frame cap) and equal-length population checks across `frameMsOn` and `frameMsOff`.
- Tier `u` range guards and fixture cases across all ten lines so negative counts, negative frame times, unequal paired frame lists and counts exceeding totals read U instead of passing or falsely blocking.
- Explicit `Inputs`, `Output` and `Stop` sections in `stream-and-replay-features-review`, plus frame production time guidance and optional `fairness-findings` cross-check.
- Steps in `git-diff-patch-notes-hype-compiler` to read optional `balance-patch-draft` (26), `economy-change-list` (06), `clip-list`, `media-export-manifest` and `work-plan` artifacts.
- Suggested starting values (labelled as suggestions the owner confirms, never defaults) and local-build `liveSha` guidance in `streamer-hype-getting-started`.

### Changed

- Rubric `gbf-20-streamer-hype-director` updated to `1.6.0`.
- Bound `spectatorLinks` capture checks into `spectator-comprehension:1` (`evidence: "capture"`) so `engine/build-pack.mjs` stamps `spectatorLinks.json` as `capture` and spectator-game packs evaluate `stream-delay` and `spectator-feed` blockers properly.
- Changed `player-safety:2` disclosure check to `creatorLog.disclosureIncluded >= countWhere(creatorLog.choices, "disclosureRequired")` so press-kit-only outreach without free keys or payment is not penalized, and updated anchor 0 to match `creatorLogComplete` (unreviewed entries give level 0; missing source or reason reads U).
- Clarified across skills and docs that `maxCaptureOverheadMs` is a single scalar budget per pack (run separate packs if target devices have different budgets).
- Switched count-based release blockers (`spectator-policy`, `redaction-namesLeaked`, `redaction-sensitiveLeaked`, `outreach-auto-sent`) to `<= 0` so negative counts read U via line range guards instead of falsely blocking.

### Fixed

- Added `no-built-in-recording` to the profile decision bullet in `PROMPTS.md`, added Balance Patch Director (26) to `HOW-TO-USE.md` and `template.json` handoffs, and included the zero tier and range guards in `README.md`.

## [2.0.0] - 2026-12-01

### Breaking

- Rubric `gbf-20-streamer-hype-director` updated to `1.5.0`: replaced the process self-check on `player-safety:2` (and removed the colliding `metrics.receipts` group) with scored creator shortlist provenance, brand-safety, disclosure and local-draft checks (`creatorLog`, with release blocker `outreach-auto-sent`).

### Added

- Approved not-applicable profile `no-built-in-recording` for games without built-in recording or replay export (creators capture externally).
- Release blocker `outreach-auto-sent` on `player-safety:2` blocking automated creator outreach without human delivery.
- Minimum 60-frame sample check (tier `4`) on `capture-reliability:2` and isolated negative cases covering every condition on every line and growth check (0 untested conditions in `lens-coverage.mjs`).
- Explicit team artifact output paths for `creator-shortlist` and `patch-notes-draft` in the corresponding skills.

### Changed

- Replaced boilerplate level 1 to 3 anchors with line-specific anchors and trimmed internal migration history from the public rubric header.
- Expanded `fixtures/good-pack.json` to 60 paired capture frames and 4 commit-backed patch note lines matching `claims: 4`.
- Split the ambiguous onboarding question in `streamer-hype-getting-started` into separate single questions for built-in recording, streamer mode, spectator mode and share links.
- Aligned `creator-shortlist-scout` with the engine's `sourceRef` check and updated `template.json` `handoffs.takesFrom` to match `HOW-TO-USE.md`.

### Fixed

- Fixed `art-creatorLog` sharing `static/notes.json` in `fixtures/good-pack.json` (now `static/creatorLog.json`).
- Removed leftover "Spectate" and live-match wording from `RUBRIC.json` and `engine/lens.mjs` `--meta` strings.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The EVIDENCE memory fact names the metric groups the engine reads today. It listed names from before a rename, so a bot that followed it built packs whose lines read unmeasured.
- The memory fact no longer denies the `no-streamer-mode` profile, and the first prompt and onboarding offer it.
- The stream delay example is two minutes instead of 800 ms, with the reason given.
- The capture receipt numbers agree with the samples, and the creator log has its own artifact.
- An impossible negative value for `truthful-claims:1` (9 of 2) is now 1.
- Stop conditions added to two skills, and Hands to names Support Desk (23).
- README says what a real pack needs (artifact files, their digests and a producer receipt) and names the kit's pack writer. The old line sent a copied sample pack to an INVALID grade.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of Streamer Scout, Patch Notes & Update Hype Director: Match creators to your intended audience and turn verified build changes into patch notes and updates for players.
- Rubric `gbf-20-streamer-hype-director` 1.4.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `no-spectator-mode`, `no-share-links`, `no-streamer-mode`.
- Team spec 1.0.0: produces `patch-notes-draft` 1.0.0, `creator-shortlist` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `change-list`, `economy-change-list`, `balance-patch-draft`, `clip-list`, `media-export-manifest`, `store-asset-manifest`, `fairness-findings`, `work-plan`.
- Shared memory: reads `decisions`, `releases`, `balance`; writes `decisions`, `releases`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `spectateLinks` to `spectatorLinks`; `spectateRead` to `spectatorRead`; `openedLiveMatch` to `openedIntendedView`; `spectate-links` to `spectator-links`; `spectate` to `spectatorPolicy`. Grades are unchanged; rename these fields in older packs.
- Skill `eliminated-player-ghost-director-loop` from pre-release copies is now `stream-and-replay-features-review`.
- Skill `creator-fit-roi4d-scout-engine` from pre-release copies is now `creator-shortlist-scout`.
