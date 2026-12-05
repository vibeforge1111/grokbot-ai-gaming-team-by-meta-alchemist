# Changelog

All notable changes to Game Cinematics Studio Director (`gbf-29-studio-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [0.8.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/wiqrOfL7hnVdRykVbOLL3, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [0.8.4] - 2026-12-05

### Changed

- The template is now called "Game Cinematics Studio Director" (it was "Studio Director"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Grade in-game cinematics and stills shoots for continuity, shot coverage, pace, rights and camera staging, then write a local work plan (including an export plan) and ticket drafts. Game Trailer and Devlog Director still covers trailer cuts; this bot plans the shoot or stills sequence."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (the shot list or storyboard for one cinematic or stills set, plus 1 to 2 minutes of captured footage). `template.json` carries that line as `firstSend`.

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

- `studio-director-lens-engine-part-2` and `studio-director-lens-engine-part-3`: the files bundled with `studio-director-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `studio-director-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [0.7.0] - 2026-12-02

### Breaking

- Rubric `gbf-29-studio-director` bumped to 0.6.0: removed tier-u extra-label guards on `continuity:2` and `coverage:1` and rewrote `continuity:2` severe share via `missing()` so extra bonus beats or props never inflate coverage or hide real misses behind U; moved `safety.publishes == 0` into `rights:1` (renamed "Clearances are complete and plans stay local") and dropped the redundant `local-only` growth check so unapproved publishes emit one accurately-titled blocker ticket instead of duplicate tickets.

### Changed

- Added a scene-to-scene continuity pass in story order over `profile.checklist` items in `continuity-and-coverage-board`, `HOW-TO-USE.md` and `fixtures/board.example.md` (tracking persistent prop state such as the lit lantern, wardrobe and time-of-day progression across scene boundaries).

### Fixed

- Updated the `studio-director-lens-engine` banner to say it writes the engine that computes the grade.

## [0.6.0] - 2026-12-02

### Breaking

- Rubric `gbf-29-studio-director` bumped to 0.5.0: moved required story beats (`requiredBeats`) and continuity checklist (`checklist`) into `profile.json` and graded `continuity:2` (`continuity.compared`) and `coverage:1` (`coverage.beatsCovered`) directly against those owner-approved profile lists; replaced shared `severeOverLimit` with per-line severe cutoffs (`continuityBreaksSevereMax`, `missingBeatsSevereMax`, `unplannedHoldsSevereMax`, `axisBreaksSevereMax`, `singleSizeBeatsSevereMax`); and added cross-field consistency checks so `longestShotS > runtimeS`, `rights.needsReview > measuredCases`, `rights.missing > measuredCases`, or `beatsWithSingleShotSize > len(requiredBeats)` read U.

### Changed

- Updated `fixtures/board.example.md` and `fixtures/work-plan.example.json` so the owner-approved jump-cut exception between `S02` and `S03` is a genuine jump cut (two consecutive medium shots on the same subject with a brief time skip, followed by `S04` close-up) rather than a cut-in.
- Expanded `fixtures/example-intake/captures/storyboard-frames.json` to list all 11 board rows (`S01` through `S11`).
- Updated `studio-director-lens-engine` to show the `build-pack.mjs <intake-folder> --out <pack-folder>` then `lens.mjs <pack-folder>/pack.json` flow instead of passing an unstamped pack directly, and refreshed `engine/build-pack.mjs` from the shared kit so missing-capture errors give accurate advice for static-only templates.
- Updated `studio-director-getting-started` to skip questions already answered in the first prompt, store `requiredBeats` and `checklist` in `profile.json`, ask for each per-line severe cutoff, and note that `fixtures/example-intake/` is repository-only.

## [0.5.0] - 2026-12-02

### Breaking

- Rubric `gbf-29-studio-director` bumped to 0.4.0: moved all hard-coded severity cutoffs into `profile.json` (`severeOverLimit`, `checklistSevereShare`, `unsourcedSevereShare`, `runtimeSevereShare`), renamed `continuity.charactersOnChecklist` and `continuity.charactersCompared` to `continuity.checklistItems` and `continuity.checklistCompared`, added shot-length rhythm check `pace.longestShotS <= P.maxShotS` on `pace:2`, and split non-blocking `rights.needsReview` (level 3 on `rights:1`) from missing clearance notes (`rights.missing`, which still blocks release).

### Changed

- Fixed `fixtures/board.example.md` so Stone Bridge (`S07-S08`) is Scene 3 and Overlook (`S09-S10`) is Scene 4 (eliminating an unlogged mid-scene location change and updating within-scene pair counts to 6 across fixtures and docs).
- Updated `template.json`, `README.md`, `HOW-TO-USE.md`, and the pipeline guide so they accurately say the template grades continuity, coverage, pace, rights and staging and writes a local export plan (rather than claiming to grade the export plan).
- Clarified in `README.md` and `MEMORY.md` that `continuity` requires both `measuredCases` and `checklistItems`, reworded the rubric version note in plain words, fixed `README.md` handoff link wording, and updated `PROMPTS.md`, `routines.json`, and `studio-director-getting-started`.

## [0.4.0] - 2026-12-02

### Breaking

- Rubric `gbf-29-studio-director` bumped to 0.3.0: made `pace:1` runtime tiers symmetric (out of range by up to 10 percent on either side scores 2; beyond 10 percent short or long scores 0), changed `coverage:2` severe cutoff to 20 percent of `coverage.rows` instead of a fixed row count, and added a zero-tier severe floor on `staging:2` (more than 2 above `singleSizeBeatsMax`).

### Added

- Tier-u range guards across all ten rubric lines and `local-only` growth check (with matching U-expecting cases), rejecting negative counts, `charactersCompared > charactersOnChecklist`, `rowsWithoutSource > rows`, and `runtimeSMin > runtimeSMax` as U, and `<= 0` on release blockers so negative counts read U instead of false BLOCKED.
- `"synthetic": true` in `fixtures/example-intake/profile.json` so building the example intake always keeps the pack synthetic.
- Bundled `fixtures/board.example.md` and `fixtures/work-plan.example.json` in `studio-director-lens-engine` (`engine/ENGINE.json`) so skills-only installs have every cited example file, plus stop conditions in `studio-director-lens-engine`.
- Glossary entries for "Growth check", "P0", and `charactersOnChecklist` (characters, locations and props) in `HOW-TO-USE.md`, and owner-confirmed suggested starting values in `studio-director-getting-started`.

### Fixed

- Fixed off-by-one `stills-only` onboarding skip instruction in `studio-director-getting-started` from questions `9, 10 and 11` to `10, 11 and 12` so `missingBeatsMax` (`coverage:1`) is no longer skipped.
- Fixed worked-example miscounts: added a second shot size (`S10 Close`) for beat `B5` in `fixtures/board.example.md` (11 rows, 45s, 7 within-scene shot pairs matching the skill's definition, within-scene jump-cut exception `S02` to `S03`), added explicit task `id` values (`wave-1`, `wave-2`, `wave-3`) in `fixtures/work-plan.example.json`, and aligned `fixtures/good-pack.json` and `fixtures/example-intake/` with those counts.
- Removed leftover `identity.json` and `validatePack` references from `studio-export-plan-and-safety`, added "camera staging" to `template.json` `summary`, and synced `PROMPTS.md` with `routines.json`.

## [0.3.0] - 2026-12-01

### Breaking

- Rubric `gbf-29-studio-director` bumped to 0.2.0: replaced the tool-hygiene `safety` pillar with `Camera and staging` (`staging:1` screen-direction and eyeline breaks, `staging:2` cut-ready shot variety per beat) and moved `safety.publishes == 0` to a growth check (`local-only`) and release blocker (`unapproved-publish`), dropping the redundant `identity` metric group; replaced self-reported booleans on `continuity:2`, `coverage:2`, and `rights:2` with measurable counts (`charactersCompared`/`charactersOnChecklist`, `rowsWithoutSource`/`rows`, `creditsRows >= 1`); dropped `requiredBeatsMin` from `coverage:1`; renamed `pace.blackFrames` to `pace.unplannedHolds` against `P.unplannedHoldsMax`; hard-coded `rights.missing == 0` (removing `rightsMissingMax`).

### Added

- Approved not-applicable rubric profiles `stills-only` (marks `pace:1` and `pace:2` N/A) and `no-credits` (marks `rights:2` N/A).
- Release blockers `missing-clearance` (`rights.missing > 0`) and `unapproved-publish` (`safety.publishes > 0`), setting verdict to BLOCKED and grade to 0.
- Concrete synthetic worked examples: `fixtures/board.example.md` (10-row shot board), `fixtures/work-plan.example.json` (matching `spec/artifacts/work-plan.schema.json`), and `fixtures/example-intake/` (including `captures/storyboard-frames.json`), aligned with `fixtures/good-pack.json`.
- Graded failure tiers and isolated negative and exact-level fixtures covering every condition in the lens (0 untested conditions).

### Changed

- Replaced boilerplate level 1 to 3 anchors in `RUBRIC.json` and `RUBRIC.md` with plain line-specific anchors.
- Resolved the continuity-break contradiction in `continuity-and-coverage-board`: owner-accepted intentional cuts (jump cuts, time skips) are recorded as `exception` items in `work-plan` (with the reason in `summary`) rather than counted as unmotivated breaks.
- Split stacked questions in `studio-director-getting-started` so every row asks one thing at a time, and fixed the bundled-files instruction in `studio-director-lens-engine`.
- Fixed `studio-export-plan-and-safety` exception wording to place the reason in `summary` per `spec/artifacts/work-plan.schema.json`, and fixed the circular handoff link in `HOW-TO-USE.md`.

## [0.2.0] - 2026-12-01

### Changed

- HOW-TO-USE names each intake file and its fields, says `node engine/build-pack.mjs --groups` lists them, and says a real pack with missing files is refused. The old route of copying the sample pack and setting synthetic to false is gone, because an unstamped real pack grades INVALID.
- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The pack producer is now the kit's shared one. It reads its file list from this template's own lens (`node engine/build-pack.mjs --groups`) and refuses a real pack whose evidence files are missing. The old producer wrote a stand-in file for a missing one, and read Playtest's file list in place of this template's.
- The getting-started skill asks one thing per question, covers every profile key the lens reads and names the key.
- Each evidence skill names every field the lens reads with its unit, its output and a stop condition.
- The three evidence skills have real steps, named fields, outputs and stop conditions. A continuity break is defined by six things to compare.
- New steps write the work plan with the export plan inside it. A media export manifest is written only for files a person already exported.
- A real pack needs one reference file under `captures/`, because a receipt needs a capture or a trace. Documented in the skill, README and HOW-TO-USE.
- Hands to names the real readers, and the manifest format no longer claims the bot exports files.
- Ship blockers say that nothing looks at a picture and that no real pack has been graded yet.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [0.1.1] - 2026-12-01

### Fixed

- The copy of `fixtures/good-pack.json` inside the `studio-director-lens-engine` skill and `recipe.json` now matches the file on disk (it was missing the `art-reel` capture artifact), so a recipe-only install grades the same example as a folder install.

## [0.1.0] - 2026-11-26

### Added

- Preview release of Studio Director: Grade cinematic continuity, shot coverage, and a local export plan for any game, then write a work plan and ticket drafts. Trailer Director still covers trailer cuts; this bot plans the shoot or stills sequence. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-29-studio-director` 0.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Pack producer `engine/build-pack.mjs` that can write artifact bytes and a lens-kit 1.3.1 producer receipt from owner-supplied files.
