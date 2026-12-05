# Changelog

All notable changes to Gaussian Splat Cleaner for Game Worlds (`gbf-16-gaussian-splat-cleaner`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [0.8.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/YC1p15MCSqBk209ALZtbY, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [0.8.4] - 2026-12-05

### Changed

- The template is now called "Gaussian Splat Cleaner for Game Worlds" (it was "Gaussian Splat Cleaner"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Grade cleanup, continuity and navigation proxies for the Gaussian splat captures you want as game worlds, then write a local evidence pack and ticket drafts."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (one Gaussian splat capture (a .splat file) of a scene you want in your game, or screenshots of it). `template.json` carries that line as `firstSend`.

## [0.8.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "circle" is now "blob". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

## [0.8.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [0.8.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [0.8.0] - 2026-12-04

### Added

- `splat-cleaner-lens-engine-part-2` and `splat-cleaner-lens-engine-part-3`: the files bundled with `splat-cleaner-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `splat-cleaner-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [0.7.0] - 2026-12-02

### Breaking

- Rubric `gbf-16-gaussian-splat-cleaner` bumped to 0.6.0: moved `continuity:2` `sourceDigests` into its own `lineage` metric group (`lineage.json`, evidence type `config`) so source digests come from a cleaned-file lineage metadata header artifact under `config/` verified by `engine/check-intake.mjs` rather than a typed duplicate of `profile.sourceDigests`.

### Added

- `engine/check-intake.mjs` (embedded in `splat-cleaner-lens-engine` and run automatically by `engine/build-pack.mjs`) to verify `lineage.sourceDigests` against the `config/` lineage header and verify `cleanup.perViewDrops` against `preCleanupFidelity` minus `heldOutFidelity`, with `--write` to sync both automatically, plus `tests/test-check-intake.mjs`.
- Labelled synthetic failing worked example at `fixtures/example-failing-intake/` showing residual floaters, localized over-cleaning on a single held-out view, and a seam break.

### Changed

- Replaced idealized uniform `-0.1` drops and `1111...` placeholder digest in `fixtures/example-intake/` and `fixtures/good-pack.json` with varied per-view gains and small thin-structure losses plus a real SHA-256 digest of a synthetic capture label and `config/cleaned-lineage.json`.
- Updated `splat-cleaner-getting-started` to ask for the owner's `severityScale` and reserve `P0` strictly for the two release blockers (`source-overwrite` and `pii-leak`).
- Updated `HOW-TO-USE.md` and the pipeline guide to drop Economy (06) from the splat change-list prose handoff (noting the generated team table lists all generic `change-list` readers) and to build real packs from an intake folder instead of stamping a ready pack.

### Fixed

- Updated the `splat-cleaner-lens-engine` banner to say it writes the engine that computes the grade.

## [0.6.0] - 2026-12-02

### Breaking

- Rubric `gbf-16-gaussian-splat-cleaner` bumped to 0.5.0: added `cleanup.perViewDrops` and profile key `fidelityViewDropMax` on `cleanup:2` so localized over-cleaning in any single held-out view is caught even when the mean drop stays within `fidelityDropMax`, with a consistency check tying `perViewDrops` to `preCleanupFidelity` minus `heldOutFidelity`.

### Changed

- Removed the stale unreferenced `fixtures/example-intake/traces/cleaner-log.txt` and expanded `fixtures/example-intake/traces/navigation-trace.json` to 20 synthetic walk-test route rows matching `navigation.json`.
- Updated `splat-source-safety` stop condition to omit only `sourceOverwrites` (keeping `piiLeaks` when scanned) instead of dropping both safety lines to U.
- Updated `splat-cleaner-getting-started` to skip questions already answered in the first prompt, ask for `fidelityViewDropMax`, and clarify that `fixtures/example-intake/` is repository-only.
- Aligned the `HOW-TO-USE.md` and pipeline guide handoff lines with the generated team table (listing Economy (06), Trailer (10) and Patch Notes (20) for `change-list`).

## [0.5.0] - 2026-12-02

### Breaking

- Rubric `gbf-16-gaussian-splat-cleaner` bumped to 0.4.0: added `preCleanupFidelity`, `fidelityDropMax` and `fidelityMax` on `cleanup:2` to detect over-cleaning relative to the uncleaned splat and reject out-of-range SSIM or PSNR values; split `minSamples` into `minHeldOutViews` (`cleanup:2`) and `minFrameSamples` (`budget:2`); replaced the hard-coded 0.5 severe floor on `navigation:2` with `walkPassSevereMin`; replaced plain-string `sourceSha256` on `continuity:2` with 64-hex-validated `sourceDigests`; and classified `budget:1` and `budget:2` as `trace` evidence so viewer frame traces satisfy the producer receipt under `no-proxy`.

### Added

- Fixed-camera-path synthetic viewer trace (`traces/viewer-budget-trace.csv`) with 300 frame samples in `fixtures/example-intake/` and `fixtures/good-pack.json`, plus 8 synthetic held-out view fidelity samples before and after cleanup.

### Changed

- Updated `floater-and-seam-cleanup-review` so residual `floatersLeft` is counted by an independent inspection pass rather than the cleaner that pruned the splat.
- Split stacked onboarding questions in `splat-cleaner-getting-started`, fixed `ticket-draft` `confidence` to `"confirmed"`, wired `draftsDir` to local draft output, and restricted `sourceCapture`, `reviewer`, and `draftsDir` to role labels and repo-relative paths.
- Removed Economy (06) from the splat change-list handoff line in `HOW-TO-USE.md` and the pipeline guide, reworded the rubric version note in plain words, fixed `README.md` handoff link wording, and updated `MEMORY.md`, `PROMPTS.md`, and `routines.json`.

### Fixed

- The example intake names a labelled synthetic capture or trace file for each group whose lines need one. A group file holds written-down numbers, so the kit now treats it as static evidence only.

## [0.4.0] - 2026-12-02

### Breaking

- Rubric `gbf-16-gaussian-splat-cleaner` bumped to 0.3.0: replaced the toy `probePoints`/`injectedIndices` check and unused `floaterK`/`floaterMult` profile keys with owner-cleaner planted-floater recall (`cleanup.injectedRemoved / cleanup.injectedTotal >= P.injectedRecallMin`), added `fidelityMetric` (`psnr` or `ssim`) unit binding on `cleanup:2`, and replaced fixed absolute severity cliffs (`+5`, `+3`, `+2`, `1.5x`, `3` samples) with profile keys (`floatersSevereMax`, `seamBreaksSevereMax`, `holesSevereMax`, `budgetSevereMultiplier`, `minSamples`).
- Renamed `splat-source-safety-and-identity` to `splat-source-safety` (matching its content after `identity.json` was removed).

### Added

- Tier-u range guards across all ten rubric lines (with matching U-expecting cases), including `walkTestsPassed <= walkTestsRun` so impossible counts read U instead of passing, and `<= 0` on release blockers so negative counts read U instead of false BLOCKED.
- `"synthetic": true` in `fixtures/example-intake/profile.json` so building the example intake always produces a synthetic pack.
- Explicit mapping from engine `tickets` to `spec/artifacts/ticket-draft.schema.json` in `splat-cleaner-getting-started`, stop conditions in `splat-cleaner-lens-engine`, and a "Producer receipt" glossary entry in `HOW-TO-USE.md`.

### Changed

- Updated held-out fidelity documentation to compare against held-out ground-truth reference photos rather than the noisy uncleaned splat, and defined frame time as frame production time rather than display refresh interval.
- Split stacked onboarding questions in `splat-cleaner-getting-started`, added 64-hex `sourceSha256` validation and owner-confirmed suggested starting points, removed internal function name `knnOutliers` from rubric copy, and synced `PROMPTS.md` with `routines.json`.

## [0.3.0] - 2026-12-01

### Breaking

- Rubric `gbf-16-gaussian-splat-cleaner` bumped to 0.2.0: replaced four self-reported booleans (`cleanup.beforeAfterReviewed`, `continuity.sameCapture`, `budget.measured`, `navigation.proxyPresent`) with measurable checks (`cleanup.heldOutFidelity`, `continuity.sourceSha256`, `budget.memoryMb` + `budget.frameMs`, `navigation.walkTestsPassed`/`walkTestsRun`), added `injectedCaught` probe points on `cleanup:1`, hard-coded `safety.sourceOverwrites == 0` (removing the `profile.sourceOverwrites` threshold), and dropped the redundant `identity` metric group from `safety:2`.

### Added

- Approved not-applicable rubric profile `no-proxy` so backdrop captures without a walkable proxy grade cleanly without permanent U lines, plus explicit `traces/` cleaner-log instructions in `splat-proxy-and-budget-check` and `splat-cleaner-getting-started`.
- Release blockers `source-overwrite` (`safety:1`) and `pii-leak` (`safety:2`), setting verdict to BLOCKED and grade to 0 on any source overwrite or personal-data leak.
- Graded failure tiers and isolated negative and exact-level fixtures covering every condition in the lens (0 untested conditions).
- Labelled synthetic intake folder at `fixtures/example-intake/` including `traces/cleaner-log.txt`.

### Changed

- Renamed `cleanup:1`, `continuity:1`, and `navigation:1` so line names match the owner-configured limits rather than claiming hard zero.
- Replaced generic level 1 to 3 anchors in `RUBRIC.json` and `RUBRIC.md` with plain line-specific anchors.
- Updated `floater-and-seam-cleanup-review` so `change-list` entries use game build SHAs in `buildFrom`/`buildTo` and keep capture IDs in `area`/`change`.
- Fixed circular handoff link in `HOW-TO-USE.md` to point to its own "Works with other templates" section.

## [0.2.0] - 2026-12-01

### Changed

- HOW-TO-USE names each intake file and its fields, says `node engine/build-pack.mjs --groups` lists them, and says a real pack with missing files is refused. The old route of copying the sample pack and setting synthetic to false is gone, because an unstamped real pack grades INVALID.
- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The pack producer is now the kit's shared one. It reads its file list from this template's own lens (`node engine/build-pack.mjs --groups`) and refuses a real pack whose evidence files are missing. The old producer wrote a stand-in file for a missing one, and read Playtest's file list in place of this template's.
- The getting-started skill asks one thing per question, covers every profile key the lens reads and names the key.
- Each evidence skill names every field the lens reads with its unit, its output and a stop condition.
- Skills name `continuity.sameCapture` and `budget.measured`, which two lines read, and drop a field no line reads.
- The promised change list now has write steps.
- Docs say how to get a receipt when no proxy is in scope.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [0.1.0] - 2026-11-26

### Added

- Preview release of Gaussian Splat Cleaner: Grade splat cleanup, continuity, and navigation proxies from owner-supplied captures, then write a local evidence pack and ticket drafts. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-16-gaussian-splat-cleaner` 0.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Pack producer `engine/build-pack.mjs` that can write artifact bytes and a lens-kit 1.3.1 producer receipt from owner-supplied files.
