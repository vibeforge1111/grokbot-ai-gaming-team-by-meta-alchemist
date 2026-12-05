# Changelog

All notable changes to Game Clipmaker (`gbf-30-game-clipmaker`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [0.8.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/ZmXm1_c_9j--SLqiezDWX, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [0.8.4] - 2026-12-05

### Changed

- The one-line summary and the bot profile's description speak to game makers in game terms: "Find the peak moments in your gameplay recordings and build a local clip list, then write ticket drafts. Game Trailer and Devlog Director still covers trailer-shaped cuts; this bot finds in-match moments."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (one recorded match or play session (a file or a link), plus where the clips will be posted). `template.json` carries that line as `firstSend`.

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

- `game-clipmaker-lens-engine-part-2` and `game-clipmaker-lens-engine-part-3`: the files bundled with `game-clipmaker-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `game-clipmaker-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [0.7.0] - 2026-12-02

### Added

- Wired `engine/check-intake.mjs` (self-contained, embedded in `game-clipmaker-lens-engine` and referenced by `LENS.intakeCheck`) into `engine/build-pack.mjs`, so every pack build verifies `<intake>/clip-list.json` against `detection.json`, `timing.json`, `rights.json` and `safety.json` and refuses mismatches automatically.
- Rubric 0.6.0 caps `detection:1` at level 3 unless `detection.independentLabelVerified` is true (verified against a second reviewer's independently labelled moment list), adds `P.momentsMin >= 1` and `detection.clipsWithReason <= detection.moments` tier-u range guards, promotes missing ranking reasons (`detection:2`) and true-peak clipping (`safety:2`) to tier `zero` so total failures score 0, and moves array-length alignment checks on `timing:1` and `safety:2` to tier `u` so partial readings read U instead of outscoring missing evidence.

### Changed

- Standardized `measuredCases` to clips in the list across all five metric groups (`peak-moment-and-timecode-pass` and `check-clips.mjs --write`).
- Updated `clip-list-safety-and-identity` to run `check-clips.mjs --write` after `safety.json` is written, defined `missing` explicitly in `clip-clarity-and-rights-check` step 4, added `P.hookWindowS > 0` to `peak-moment-and-timecode-pass` lens summary, named `check-intake.mjs` and `check-clips.mjs` in `HOW-TO-USE.md` Option C, updated `fixtures/example-intake/static/safety-audit.md` to say "Short-term (3s max) loudness" with true-peak range, and bumped `fixtures/clip-list.example.json` producer version to `0.7.0`.

### Fixed

- Fixed `checkClipList` to fail when `safety.playerNamesInMetadata` is omitted or non-integer (preventing omitted fields from passing past PII hits), to fail when `--write` updates 0 group files, to reject `null`/non-object JSON cleanly, and to reject bare or flag-prefixed `--intake` with exit 2.

## [0.6.0] - 2026-12-02

### Added

- Rubric 0.5.0 adds `profile.targetAspect` and requires `clarity.targetAspect == profile.targetAspect` on `clarity:1` (a mismatched aspect ratio scores level 0 instead of passing any non-empty string).

### Changed

- Updated `MEMORY.md`, `memory.json`, and `recipe.json` memory facts to list `hookWindowS`, `targetAspect`, `safeAreaSpec`, `safeAreaMissesMax`, and `truePeakDbtpMax`.
- Clarified the exact scope of `engine/check-clips.mjs` metadata scanning (handles starting with `@`, emails, and `chat:` quotes; bare player names or gamertags still require the by-eye review step) across `clip-list-safety-and-identity`, `game-clipmaker-getting-started`, and `HOW-TO-USE.md`.
- Noted writing `engine/check-clips.mjs` from `clip-list-safety-and-identity` for skills-only installs, added the `targetAspect` onboarding question and skip-answered-questions wording to `game-clipmaker-getting-started`, and bumped `fixtures/clip-list.example.json` producer version to `0.6.0`.

### Fixed

- Fixed `engine/check-clips.mjs --write` to preserve any higher `safety.playerNamesInMetadata` count recorded by eye (`Math.max`) instead of overwriting it with the regex hit count.
- Fixed `engine/check-clips.mjs` verify mode to cross-check `detection.json` (`moments` and `clipsWithReason`) against the clip list.
- Regenerated `fixtures/example-intake/captures/clip-review-01.txt` so clip-01 through clip-05 sources, timecodes, and triggers match `traces/moment-log.csv` and `fixtures/clip-list.example.json`.

## [0.5.0] - 2026-12-02

### Added

- Rubric 0.4.0 adds `profile.hookWindowS` (`detection:2`), `profile.safeAreaSpec`, `clarity.targetAspect` and `profile.safeAreaMissesMax` (`clarity:1`, replacing hard-coded `safeAreaMisses == 0`), per-clip true peak (`safety.truePeakDbtp <= profile.truePeakDbtpMax`) and array-length alignment (`len(loudnessLufs) == safety.measuredCases`, `len(truePeakDbtp) == safety.measuredCases`) on `safety:2`.
- Added zero-dependency `engine/check-clips.mjs` (embedded in `clip-list-safety-and-identity` and tested in `tests/test-check-clips.mjs`) to validate `clip-list` shape, timecodes, overlaps, `build` ids, rights notes and metadata PII and derive or cross-check intake metrics directly.
- Replaced the 1-line placeholder in `fixtures/example-intake/captures/clip-review-01.txt` with a realistic per-clip review log covering framing, captions, redaction, short-term LUFS and true peak dBTP.

### Changed

- Split the stacked silent-clips onboarding row in `game-clipmaker-getting-started` into single questions and added onboarding questions for `hookWindowS`, `safeAreaSpec`, `safeAreaMissesMax` and `truePeakDbtpMax`.
- Marked `trigger` clearly as an optional Clipmaker extension on `clip-list` items (aligned with `spec/artifacts/clip-list.schema.json`), named `node scripts/check-artifact.mjs` alongside portable `engine/check-clips.mjs`, and updated `fixtures/clip-list.example.json` producer version to `0.5.0`.
- Renamed template root avatar file from `profile.json` to `bot-profile.json`, defined LUFS and dBTP in `HOW-TO-USE.md`, and named `"rubricProfile": "silent-clips"` explicitly in `README.md` and `HOW-TO-USE.md`.

## [0.4.0] - 2026-12-02

### Added

- Rubric 0.3.0 adds tier-u non-negative range guards across all counts, `detection.clipsWithEarlyHook <= detection.moments`, array length checks (`len(timing.leadInS) == len(timing.durationS)` and `len(timing.tailS) == len(timing.durationS)`), and post-trigger tail grading (`timing.tailS >= tailSMin`).
- Added the `silent-clips` approved rubric profile (marking `safety:2` N/A and giving `safety:1` 20 points) for teams exporting muted clips without audio.
- Added optional `trigger` timecodes to `fixtures/clip-list.example.json` (version `0.4.0`) and shipped realistic synthetic evidence files (`traces/moment-log.csv`, `captures/clip-review-01.txt`, `static/rights-notes.md`, `static/safety-audit.md`) inside `fixtures/example-intake/`.
- Added a "When to stop" section and full `build-pack.mjs` commands to `game-clipmaker-lens-engine`.

### Fixed

- `safety:2` now checks per-clip `safety.loudnessLufs` directly against `profile.loudnessLufsBand`, so omitting `loudnessLufsBand` honestly leaves `safety:2` U; moved `safety.clipListValid` onto `safety:1`.
- Changed `clarity:1`, `clarity:2` and the `unredacted-player-data` blocker evidence kind from `static` to `capture` so citing reviewed clip captures works as expected, and documented each group's evidence kind across README, HOW-TO-USE and skills.
- Labelled `fixtures/example-intake/profile.json` with `"synthetic": true` so built synthetic packs remain labelled synthetic.
- Resolved the redaction-drop rule in `clip-list-safety-and-identity` (also scanning `source` paths), inlined the `clip-list` JSON shape in `peak-moment-and-timecode-pass`, marked `fixtures/example-intake/` repo-clone-only, updated `HOW-TO-USE.md` to build via `build-pack.mjs`, aligned `PROMPTS.md` with `routines.json`, matched `clarity:2` naming in README, and replaced "computed gate" jargon in rubric anchors with "lens".

## [0.3.0] - 2026-12-01

### Added

- Rubric 0.2.0 adds release blockers `unredacted-player-data` (`clarity.redactionMisses == 0`) and `unauthorized-upload` (`safety.uploads == 0`), setting verdict to BLOCKED and grade to 0 on any violation.
- Added editor craft checks: written ranking reasons (`detection.clipsWithReason`) and opening hooks (`detection.clipsWithEarlyHook`) on `detection:2`, pre-trigger lead-in (`timing.leadInS >= leadInSMin`) on `timing:1`, aspect-ratio safe areas (`clarity.safeAreaMisses`) and sound-off captions (`clarity.captionMisses`) on `clarity:1`, player-name metadata scan (`safety.playerNamesInMetadata`) on `safety:1`, and clip-list schema validation plus audio loudness (`safety.clipListValid`, `safety.audioLoudnessOutOfRange`) on `safety:2`.
- Added isolated negative fixtures for every condition across all ten lines plus level-3 clip-count case, and shipped a labelled synthetic `fixtures/example-intake/` folder.

### Changed

- Removed `redactionMissesMax` and `uploads` from `pack.profile` so privacy misses and uploads can never be waived through configuration.
- Replaced boolean `rights.sourceBuildPresent` with count `rights.clipsWithoutBuild`, removed the old `identity.json` header booleans from `safety:2`, moved `minClipsForFullScore` and `unwatchableMax` into `pack.profile`, split stacked onboarding questions in `game-clipmaker-getting-started`, updated `fixtures/clip-list.example.json` producer version to `0.3.0`, fixed the circular handoff link in `HOW-TO-USE.md`, and replaced boilerplate level anchors with concrete line-specific anchors.

## [0.2.0] - 2026-12-01

### Changed

- HOW-TO-USE names each intake file and its fields, says `node engine/build-pack.mjs --groups` lists them, and says a real pack with missing files is refused. The old route of copying the sample pack and setting synthetic to false is gone, because an unstamped real pack grades INVALID.
- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The pack producer is now the kit's shared one. It reads its file list from this template's own lens (`node engine/build-pack.mjs --groups`) and refuses a real pack whose evidence files are missing. The old producer wrote a stand-in file for a missing one, and read Playtest's file list in place of this template's.
- The getting-started skill asks one thing per question, covers every profile key the lens reads and names the key.
- Each evidence skill names every field the lens reads with its unit, its output and a stop condition.
- Other players' names, chat and voice are always hidden before a clip leaves the machine. Stated in the skills, README, HOW-TO-USE and a memory fact.
- A peak moment and a timecode are defined, with a ranking order and an overlap rule.
- A new step writes the clip list, with a synthetic example file.
- The worked example agrees with itself: five moments, five durations.
- Ship blockers say the lines count what is listed and do not prove the list holds the best moments.
- Docs say a person hides other players' names, chat and voice, and that the bot only lists what to hide and counts the misses. The allowed number of misses is written as 0.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [0.1.0] - 2026-11-26

### Added

- Preview release of Game Clipmaker: Grade peak-moment detection and a local clip list from gameplay recordings, then write ticket drafts. Trailer Director still covers trailer-shaped cuts; this bot finds in-match moments. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-30-game-clipmaker` 0.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Pack producer `engine/build-pack.mjs` that can write artifact bytes and a lens-kit 1.3.1 producer receipt from owner-supplied files.
