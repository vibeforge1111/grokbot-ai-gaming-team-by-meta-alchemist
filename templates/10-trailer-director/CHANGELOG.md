# Changelog

All notable changes to Game Trailer and Devlog Director (`gbf-10-trailer-director`, formerly Stream-to-Devlog & Trailer Cut Director `gbf-10-trailer-cut-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [3.2.4] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/rBNGWcOeZEo3rbXVZpmQp, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [3.2.3] - 2026-12-05

### Changed

- The template is now called "Game Trailer and Devlog Director" (it was "Trailer Director"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Turn recorded gameplay into a game trailer or devlog. Pick the moments that show what playing feels like, frame them for each platform and check the cut for anything private."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (2 to 5 minutes of recorded gameplay from your current build, plus where the cut will be posted). `template.json` carries that line as `firstSend`.

## [3.2.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [3.2.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [3.2.0] - 2026-12-04

### Added

- `trailer-director-lens-engine-part-2` and `trailer-director-lens-engine-part-3`: the files bundled with `trailer-director-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `trailer-director-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [3.1.0] - 2026-12-02

### Changed

- Rubric `gbf-10-trailer-director` updated from 3.0.0 to 3.1.0: rewrote the `accessible-delivery:1` level 0, 1 and 2 anchors into clear, grammatical plain English (no logic or threshold changes).
- Updated `MEMORY.md` (via `recipe.json`), `HOW-TO-USE.md` and `PROMPTS.md` to cite rubric v3.1.0 and specify that the human story review (`readable-story:2`) covers the main wide cut rather than every format.
- Updated `trailer-director-getting-started` to list all six embedded engine files, split the stacked cut-length and loudness-target/tolerance questions into single questions, and note that `fixtures/example-intake/` lives in the repository clone rather than a skills-only install.
- Updated `multi-aspect-smart-framing-exporter` handback summary to name both `cropChecks` and `decodedCuts` receipts.

## [3.0.0] - 2026-12-02

### Breaking

- Updated rubric `gbf-10-trailer-director` from 2.0.0 to 3.0.0:
  - Moved per-cut loudness and true-peak receipt checks out of `technical-export:1` (`decodedCuts`) into `accessible-delivery:2` (`cutLoudness`) so loudness is scored once instead of twice; `decodedCuts` now checks video dimensions, frame rate, codec, per-cut length and the static `rights` artifact only.
  - Upgraded `composition:1` from a single `cropFraming.cut` string to `profile.cropCuts`, `cropFraming.cutsChecked` and per-crop `receipts.cropChecks` so every non-wide delivery cut (9:16, 1:1, 4:5) is framing-checked.

### Added

- Failing negative test cases for every `editDecisions`, `cropChecks`, `finalReview`, `decodedCuts`, `captionAlignment` and `cutLoudness` receipt check, plus synthetic export rows in `fixtures/example-intake/` capture and static files.
- Onboarding question in `trailer-director-getting-started` for `cases.captionAlignment[].maxOffsetMs` with a suggested starting value, plus instructions on recording `readable-story:2` in `judgements.json` and skipping questions already answered in the first prompt.

### Fixed

- Fixed `beat-sync-and-secret-redaction-gate` and `trailer-director-getting-started` to list all required `captionAlignment` receipt fields (`id`, `cue`, `caption`, `captionMs`, `cueMs`) instead of `cueId`.
- Clarified in `multi-aspect-smart-framing-exporter` and `trailer-director-getting-started` that under `no-music`, every `decodedCuts` row still cites a static "no music used" `rights` artifact.
- Fixed handoff template names in `template.json`, `README.md`, `HOW-TO-USE.md` and the pipeline guide to match the kit's real names (`Streamer Scout, Patch Notes & Update Hype Director`, `Studio Director`, `Parallel Game Producer and Pitch Architect`).
- Added a runnable `fixtures/example-intake` build-and-grade example and the real-pack producer-receipt refusal note to `README.md` Quick start, and replaced internal tier wording in `README.md`.

## [2.0.0] - 2026-12-02

### Breaking

- Renamed template and rubric id from `gbf-10-trailer-cut-director` to `gbf-10-trailer-director` and display name to **Trailer Director**.
- `receipts.captionAlignment` rows now record `captionMs` and `cueMs` (milliseconds) instead of pre-computed `offsetMs`, and the engine derives `offsetMs = abs(captionMs - cueMs)` so both early and late captions are checked symmetrically against `maxOffsetMs`.
- `captions.matchedCues <= captions.totalCues` is now a tier-u validity guard (invalid cue counts grade U rather than level 0).
- Sensitive hits (`hits > 0`) on any `receipts.finalReview` channel (`picture`, `audio`, `captions`, `title`, `filename`, `metadata`) now trigger a release blocker (verdict BLOCKED, grade 0), matching `redaction.namesVisibleUnredacted > 0`.

### Added

- Synthetic example intake folder (`fixtures/example-intake/`) showing how to build a real pack with `engine/build-pack.mjs` (using `wide-only` and `no-music` profiles and both early and late caption cues).
- Negative fixtures verifying that `finalReview` channel hits on `picture` and `audio` return verdict BLOCKED and that both early and late caption offsets exceeding `maxOffsetMs` drop `accessible-delivery:1` below pass.

### Changed

- Updated `trailer-director-getting-started` Section 2 and Section 3 to build packs via `engine/build-pack.mjs` and to distinguish intake `profile.json` from game profile (`pack.profile`) and case receipts (`case-receipts.json`) from the producer receipt (`pack.producerReceipt`).
- Prefixed release blocker ids (`unlicensed-music:` and `unredacted-sensitive:`) into `RUBRIC.json` blocker reasons so generated `RUBRIC.md` shows the exact blocker ids.
- Fixed the `export-recovery` growth check area in `README.md` from `export-recovery` to `platform-exports` to match `RUBRIC.json`.

## [1.2.0] - 2026-12-02

### Added

- Per-cut length, integrated loudness and true-peak checks (`lengthS`, `integratedLufs`, `targetLufs`, `truePeakDb` against `case.maxLengthS`, `case.targetLufs`, `case.lufsTolerance` and `case.maxTruePeakDb`) on `decodedCuts` receipts so wide and vertical cuts can enforce different platform limits.
- Tier-u range guards across all numeric rubric lines and growth checks (negative counts, checked claims above claims made, scanned frames above total frames, zero length, negative sync drift), each backed by a negative fixture expecting U.
- Suggested starting values (labelled as suggestions the owner confirms, never defaults) in `trailer-director-getting-started`.

### Changed

- Rubric `gbf-10-trailer-cut-director` updated from 1.4.0 to 1.5.0: `authentic-gameplay:2` now checks `claims.claimsChecked == claims.claimsMade` instead of a fixed minimum floor (`minClaimsChecked`); `no-music` profile declares explicit unchanged weight on `technical-export:1` so `RUBRIC.md` renders cleanly without an empty weights list.
- Split all stacked questions in `trailer-director-getting-started` into single questions asked one at a time.
- Fixed `README.md` to document zero-tier (`level 0`) condition caps and corrected the `accessible-delivery:2` row to match the rubric (`sound.checkedOnDecodedFile` level 0 on failure, `sound.truePeakDb` level 1 on failure).

## [1.1.0] - 2026-12-01

### Added

- Profiles `wide-only`, `no-captions-needed` and `no-music` in rubric `1.4.0` so wide-only deliveries, cuts with no speech or captionable sounds and music-free cuts can reach PASS without unmeasured lines holding the verdict at CONDITIONAL.
- Release blockers `unlicensed-music` (skipped under `no-music`) and `unredacted-sensitive` so unlicensed tracks or unredacted sensitive frames turn the verdict to BLOCKED instead of letting a file pass.
- Opening hook timing (`edl.firstGameplayS <= P.maxHookS`) and required end-card items (`edl.endCardHas covers P.endCardItems`) inside `readable-story:1`.
- Support for visibly labelled earlier-build comparison shots in devlogs across `authentic-gameplay:1` and `receipts.editDecisions` (`expectedBuild` and `requireBuildLabel`).
- Safe-area and platform-overlay clearance check (`technical-export:2`, `safeAreas`) replacing interrupted-render recovery on the scored rubric; interrupted-render recovery is kept as the `export-recovery` growth check.
- Negative fixture coverage for every automated condition and for judged line `readable-story:2`.

### Changed

- Rubric bumped to `1.4.0` with per-line level 0 to 4 anchors matching the engine tiers and a thresholded `claims.claimsChecked >= P.minClaimsChecked` check in `authentic-gameplay:2`.
- Worked example (`fixtures/good-pack.json`) updated so length, frame counts, shot frame ranges and caption cue counts are internally consistent.
- Removed the stale 9:16 group-name note from `multi-aspect-smart-framing-exporter` and `README.md`, and aligned handoff lists with `template.json`.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- Skill, README and HOW-TO-USE say the same thing about music rights: `licensed-music` is not scored, a cut can still PASS, and the owner holds the file back.
- `gameplay-moment-finder` writes the `clip-list`, and `beat-sync-and-secret-redaction-gate` writes the `media-export-manifest`.
- README and HOW-TO-USE state there are no not-applicable profiles, so a wide-only delivery stays CONDITIONAL.
- Worked example: a real codec name, and shot counts that agree.
- README says what a real pack needs (artifact files, their digests and a producer receipt) and names the kit's pack writer. The old line sent a copied sample pack to an INVALID grade.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of Stream-to-Devlog & Trailer Cut Director: Turn recorded gameplay into a devlog or trailer. Choose moments that show the player experience, frame them for each destination and check the cut for sensitive information.
- Rubric `gbf-10-trailer-cut-director` 1.3.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `clip-list` 1.0.0, `media-export-manifest` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `hud-capture-set`, `audio-mix-report`, `change-list`, `pitch-draft`.
- Shared memory: reads `decisions`, `releases`; writes `decisions`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `framing916` to `cropFraming`; unused exports.desktopWidth and exports.phoneHeight removed from the worked example. Grades are unchanged; rename these fields in older packs.
- Skill `ffmpeg-peak-action-and-clutch-detector` from pre-release copies is now `gameplay-moment-finder`.
