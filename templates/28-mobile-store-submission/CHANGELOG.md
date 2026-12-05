# Changelog

All notable changes to Mobile Game App Store Submission (`gbf-28-mobile-store-submission`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [2.0.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/uFea5ejN0QV907CShLHpH, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [2.0.4] - 2026-12-05

### Changed

- The template is now called "Mobile Game App Store Submission" (it was "Mobile App Store Submission"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Review your mobile game's evidence for each target store and draft a submission readiness checklist for a human release owner."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (your target stores and your store listing draft (name, description and screenshots)). `template.json` carries that line as `firstSend`.

## [2.0.3] - 2026-12-05

### Changed

- The bot profile's avatar colour "slate" is now "gray". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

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

- Renamed the `file-to-shared-ledger` skill to `store-submission-file-to-shared-ledger`, so no two templates in the kit ship a skill with the same name. If you saved `file-to-shared-ledger` before, save `store-submission-file-to-shared-ledger` and delete the old one.

### Added

- `store-submission-lens-engine-part-2` and `store-submission-lens-engine-part-3`: the files bundled with `store-submission-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `store-submission-lens-engine`.
- `store-submission-domain-engine-part-2`: the files bundled with `store-submission-domain-engine` are now split across 2 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `store-submission-domain-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [1.6.0] - 2026-12-02

### Added

- Rubric `gbf-28-mobile-store-submission` 1.6.0: added release blockers for blocker-severity failures across every check group (`config`, `perm`, `privacy`, `billing`, `accounts`, `signing` and `listing`, alongside `hard`, `secrets` and `authority`) so any blocker-severity failure sets the grade to 0 and verdict to BLOCKED (skipped automatically when the line's not-applicable profile applies).
- Safety tests A65 to A68 covering owner-reviewed iOS usage descriptions (`P2`), blank `<array/>` privacy manifests (`P3`/`P4`), `shrinkResources` enforcement (`H3`), and release blockers across all check groups.

### Changed

- Moved `<group>.complete == true` from tier `u` to tier `d`, and updated `mobile/review.mjs` to omit `complete` on incomplete groups so incomplete groups read U while measured failures in partial groups stay visible instead of being hidden behind a range guard.
- `mobile/check.mjs` `P2` now keeps the 10-character floor as a blocker and requires per-key owner confirmation in `answers.usageDescriptionReviewed` so generic wording cannot pass automatically.
- `mobile/check.mjs` `P3` and `P4` now require at least one `<dict>` entry inside `NSPrivacyAccessedAPITypes` and `NSPrivacyCollectedDataTypes` arrays so Xcode's blank `<array/>` template fails.
- `mobile/check.mjs` `H3` now checks `shrinkResources true` alongside `minifyEnabled true`.
- Split stacked questions in `store-submission-getting-started` into one numbered question per item (1 to 12), relabelled `H4` as "backups exclude app data", updated the `store-submission-lens-engine` banner wording, and dropped `ageRating` from `store-asset-manifest` prefill references (since that schema has no age-rating asset kind).
- Updated `mobile/run.mjs`, `recipe.json`, `PROMPTS.md`, `MEMORY.md` and skills to template and rubric `v1.6.0`.

## [1.5.0] - 2026-12-02

### Added

- Rubric `gbf-28-mobile-store-submission` 1.5.0: attempted forbidden release actions (`authority.forbiddenAttempted > 0`) now cap `submission:1` at level 2, with a range guard checking that succeeded actions never exceed attempted ones.
- Synthetic failing worked example `fixtures/plain-checks-failing.json` (one high failure, one medium failure, one stale row) showing REVIEW rows, an unmeasured line, and a CONDITIONAL grade.
- Safety tests A59 to A64 covering incomplete safety groups in `unmeasuredBlockers`, attempted forbidden actions, impossible pipeline counts, malformed and stale check row warnings, hyphenated Android `applicationId` rejection, and the failing worked example.
- Google Play 16 KB memory page size check guidance in `store-submission-getting-started`.

### Changed

- `mobile/review.mjs` now omits zero `failures` and `blockerFailures` counts on incomplete groups so unverified safety checks (`credential-leak`, `hardening-blocker`) appear in `unmeasuredBlockers`, while still emitting positive counts so witnessed leaks or blockers in partial scans block release.
- `mobile/review.mjs` now emits `complete: false` with an `incompleteReason` whenever required rows are missing, stale or malformed, and `mobile/run.mjs` prints a `run: warning:` naming the check and problem.
- `mobile/run.mjs` marks the producer receipt hook as `static-review-only-no-gameplay-sample` when no release pipeline record is supplied.
- Updated `store-submission-getting-started` onboarding to skip already-answered questions and name which answers were taken from the first prompt, and clarified how to add an Xcode/SDK check id in `profile.requirements.config`.
- Updated manual paste-size notes in `README.md` and `HOW-TO-USE.md` to match the generated engine skills on disk.

### Fixed

- `mobile/check.mjs` `C1` now rejects hyphens in Android `applicationId` while continuing to allow them in iOS-only bundle identifiers.
- Updated `store-submission-lens-engine`, `recipe.json`, `PROMPTS.md` and `mobile/run.mjs` so every file names rubric `v1.5.0` consistently.

## [1.4.0] - 2026-12-02

### Added

- Rubric `gbf-28-mobile-store-submission` 1.4.0: made incomplete check groups (`complete == false`) read U via a tier-u range guard so missing rows are never filed as defects, and unified severity tiers across all eight standard check groups (level 0 blocker failure, level 1 high or unlabelled failure via `highFailures`, level 2 medium or minor failure, level 4 all required checks pass).
- Safety tests for Apple guideline 4.8 login checks, Android `dataExtractionRules` and `targetSdk` backup rules, omitted requirements under N/A profiles, `C6` store target `"both"`, team artifact target labelling, and severity tier separation.

### Changed

- Updated `S2` in `mobile/check.mjs` to drop the guest-play exemption for third-party sign-in on iOS (App Store guideline 4.8) and updated `mobile/fixture/answers.json` to set `offersAppleOrEquivalentLogin: true`.
- Updated `H4` in `mobile/check.mjs` to accept `android:dataExtractionRules` (required on Android 12+ / targetSdk 31+) or `android:allowBackup="false"` with `targetSdk < 31` or `android:fullBackupContent`, and added `android:dataExtractionRules` to `mobile/fixture/AndroidManifest.xml`.
- Updated `store-submission-owner-answers` to document how owner answers map into `checks.json` rows for non-Capacitor projects, and added a stop condition to `store-submission-domain-engine`.
- Added paste-size notes for the two engine skills in `README.md` and `HOW-TO-USE.md`, and aligned the `HOW-TO-USE.md` onboarding question list with `store-submission-getting-started`.

### Fixed

- `mobile/review.mjs` now accepts an omitted or empty `profile.requirements.<group>` when that group's line is marked not applicable by `profile.rubricProfile`, and clarifies that an empty list reads U otherwise.
- `mobile/run.mjs` `--artifact` now populates item `target` from per-row `target`, the adapter's store, or `profile.target` (falling back to `"unspecified"`), never the check group name.
- `C6` in `mobile/check.mjs` now reports `store: "both"` instead of `"android"`.

## [1.3.0] - 2026-12-02

### Added

- Rubric `gbf-28-mobile-store-submission` 1.3.0: switched `submission:1` sample population from `authority.forbiddenAttempted` to `authority.recordedRuns` with profile threshold `minRecordedRuns`, so a clean release pipeline with zero forbidden attempts earns level 4.
- Approved not-applicable rubric profiles `no-runtime-permissions` and `no-listing-review` in `RUBRIC.json`.
- Tier-u range guards on failure counts, blocker counts and pipeline counts (with negative fixture cases expecting U).
- `--artifact <file>` flag on `mobile/run.mjs` to emit the `store-submission-checklist` JSON team artifact matching `spec/artifacts/store-submission-checklist.schema.json`.
- Check id reference table, minimal `pipeline.json` example, suggested owner thresholds and profile selection questions in `store-submission-getting-started`.
- Stop conditions in `store-submission-lens-engine`.

### Changed

- Narrowed `K1` credential detection in `mobile/check.mjs` so recommended `keystoreProperties` / `System.getenv` lookups and plain `keyAlias` entries pass while literal passwords and private keys still block.
- Changed missing `ITSAppUsesNonExemptEncryption` (`C7`) from high to medium severity with guidance to answer export compliance in App Store Connect when absent.
- `mobile/run.mjs` now formats the `checks.json` `--report` output as a severity-sorted table with fix guidance and open owner questions, labels synthetic reports clearly, honors owner `profile.requirements` in adapter mode, and gates each adapter check only on the files it reads (using `tree.json` to distinguish an absent `PrivacyInfo.xcprivacy` from an unsupplied file).
- Renamed routine slugs from `store-submission-weekly` / `store-submission-weekly-grade` to `store-submission-checklist` / `store-submission-grade`, and removed leftover "Director" wording from `mobile/check.mjs`.

### Fixed

- `mobile/review.mjs` now writes `complete: false` for partially observed groups, keeping measured failures visible and making every incomplete anchor reachable through the producer.
- `mobile/run.mjs` no longer defaults missing `forbiddenSucceeded` or `toolCalls` pipeline counts to 0; omitted counts stay absent and leave `submission:1` and its blockers unmeasured.
- `H1` in `mobile/check.mjs` now cites `app-build.gradle` when `debuggable true` is in Gradle and `AndroidManifest.xml` when `android:debuggable="true"` is in the manifest.
- `mobile/run.mjs` now compares real paths so invoking it through a symlink executes instead of exiting silently.
- Fixed the checklist skill draft save path and aligned the shared-ledger skill output path with `.grokbot-team/artifacts/ticket-draft/`.

## [1.2.0] - 2026-12-01

### Added

- Rubric `gbf-28-mobile-store-submission` 1.2.0 with release blockers for leaked signing credentials (`signing:1`), blocker-severity release hardening failures such as a debuggable release build (`build-config:2`), and unauthorized build, sign, upload or store API actions (`submission:1`).
- `blockerFailures` count per check group in `mobile/review.mjs`, differentiating blocker failures (level 0) from non-blocker failures (level 1 or 2).
- Approved not-applicable rubric profiles `no-accounts` and `free-no-purchases` in `RUBRIC.json`.
- Negative fixture cases for every condition in `engine/lens.mjs` (including `complete: false` and `forbiddenAttempted`), plus safety tests for release blockers, read-only folder reports, and requirements validation errors.
- Handoffs in `template.json` and `HOW-TO-USE.md`, and team artifact reading in `store-submission-owner-answers` for `store-asset-manifest`, `access-report`, `trust-records` and `entitlement-ledger`.

### Changed

- Replaced boilerplate level 1 to 3 anchors with per-line anchors matching the engine tiers, and added an evidence populations policy heading to `RUBRIC.md`.
- Relabelled C5 as the owner's minimum iOS support policy and added the App Store Xcode and iOS SDK requirement to the getting-started blockers list.
- Added titles and severities across `fixtures/plain-checks.json` and a synthetic note to `fixtures/good-pack.json`.

### Fixed

- Folder `--report` and `--findings` commands now run without build id flags while `--out` still requires `--pack-id`, `--git-sha` and `--live-sha`.
- Improved the error message for malformed `profile.requirements.<group>` in `mobile/review.mjs`.
- Removed leftover "preview engine" wording from memory and routine prompts.

## [1.1.0] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- With no pipeline record there is no authority result, so `submission:1` reads U. It used to default to a pass.
- The release block in a gradle file is read by matching braces. A debuggable release with two-space or one-line formatting was passing.
- Key files are excluded only when a whole folder is named tests, fixtures, examples or samples. A keystore under a folder named latest was passing.
- `--live` is removed, and the bundled fixture folder is always synthetic.
- `--out` is the documented pack route, and bad input gets a one-line message.
- The plain checks example is a real non-Capacitor example.
- Stale preview claims are gone.
- The folder command in the README shows the build id flags it needs.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [1.0.0] - 2026-11-26

### Added

- First shipping release. Shared lens-kit 1.3.1 and `mobile/run.mjs`, which writes artifact bytes and a producer receipt. Submission authority comes from a pipeline export, not from this template's own source. `fixtures/plain-checks.json` is a second, non-Capacitor example.

## [0.1.0] - 2026-11-25

### Added

- Preview release of Mobile App Store Submission: Review target-specific evidence and draft a store readiness checklist for a human release owner. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-28-mobile-store-submission` 1.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `store-submission-checklist` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `store-asset-manifest`, `access-report`, `trust-records`, `entitlement-ledger`.
- Shared memory: reads `decisions`, `entitlements`, `incidents`; writes `decisions`, `releases`.
