# Changelog

All notable changes to Game SFX and Adaptive Music Director (`gbf-13-audio-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.6.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/9yr8BlzrUVH7rrAfwK_VH, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [1.6.4] - 2026-12-05

### Changed

- The template is now called "Game SFX and Adaptive Music Director" (it was "Sound Effects and Adaptive Music Director"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Review your game's sound effects, adaptive music transitions and mix levels against what each action must tell the player and each device's budget."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a 30 to 60 second gameplay clip with sound on, plus the devices your players use). `template.json` carries that line as `firstSend`.

## [1.6.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "circle" is now "blob" and avatar colour "purple" is now "violet". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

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

- `audio-director-lens-engine-part-2` and `audio-director-lens-engine-part-3`: the files bundled with `audio-director-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `audio-director-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [1.5.0] - 2026-12-02

### Added

- Optional `feedback-latency` growth check (`latency.actionToSoundMs` and `latency.device` against `profile.audioDevice`, `profile.minLatencySamples >= 20`, `profile.maxActionToSoundMs` and `profile.hardActionToSoundMs`) covering in-play action-to-audible latency for hit, jump and UI feedback, with worked synthetic samples in `fixtures/good-pack.json` and `fixtures/example-intake/`.
- Hard budget ceilings `profile.hardFirstInputHandlerMs` (`load-and-start:2`), `profile.hardVoiceCap` (`loudness-and-voices:2`) and `profile.hardSameCuePerSecond` (`space-and-variety:2`) so minor budget breaches cap at level 2 and severe breaches drop to level 0 across all budget lines.
- Unit test `tests/check-intake.test.mjs` covering valid intake checks, non-stress `voiceStress` runs, single-cue `mixedPeak` bursts, and mismatched `transitions` / `captionEvents` metadata.

### Changed

- Rubric `gbf-13-audio-director` updated to v1.8.0: added `hardFirstInputHandlerMs`, `hardVoiceCap` and `hardSameCuePerSecond` soft/hard tiers; moved coverage guards (missing `profile.musicStates` on `music-and-mix:1` at tier `d`, short loudness recording on `loudness-and-voices:1` at tier `h`, too few leak sessions on `voice-and-lifecycle:2` at tier `h`) out of tier `u` so partial coverage never hides measured failures on the same line. Existing packs must add `hardFirstInputHandlerMs`, `hardVoiceCap` and `hardSameCuePerSecond` to `profile.json` (or omit a group to leave its line U).
- Updated `minLoudnessWindowS` guidance and worked examples from 60 s to 1800 s (30 minutes of representative play per ASWG-R001, allowing a shorter documented window for a vertical slice), and expanded worked p95 latency arrays (`load.startLatencyMs`, `gesture.firstInputHandlerMs`, `latency.actionToSoundMs`) to 20 varied samples each.
- Streamlined `audio-director-getting-started` from 39 sequential questions to 13 single-focus onboarding questions, letting each measuring skill confirm its own group thresholds when that group is captured, referencing all seven files embedded in `audio-director-lens-engine`, and noting that `fixtures/example-intake/` lives in the repo checkout.

## [1.4.0] - 2026-12-02

### Added

- Profile keys `musicStates` (replacing pack-declared `music.statesSpecified` so required music states come from the approved game profile), `hardColdAudioBytes` and `hardTruePeakDb` (level 0 ceilings beside `maxColdAudioBytes` and `maxTruePeakDb` level 2 budgets), `minLoudnessWindowS` (minimum representative loudness recording length in seconds) and `leakSessions` (replacing the hard-coded ten-session leak rule).
- `engine/check-intake.mjs` to refuse non-stress `voiceStress` runs, single-cue `mixedPeak` bursts, and mismatched `transitions`/`captionEvents` case metadata before sealing a pack.
- Negative fixture cases covering every receipt test in `transitions`, `mixedPeak`, `voiceStress` and `captionEvents`, plus all new soft/hard bands and range guards.
- Multi-row labelled synthetic sample meter, profiler and trace data inside every file under `fixtures/example-intake/captures/` and `traces/`.

### Changed

- Rubric `gbf-13-audio-director` updated to v1.7.0 with soft and hard cold-load and true-peak bands, profile-owned `musicStates`, owner-set `minLoudnessWindowS` and `leakSessions`, and updated anchors.
- Updated `audio-director-getting-started` to skip questions already answered by the first prompt, split stacked questions (first-input unlock and music ducking), and replace owner-chosen `micNoiseFloorRms`/`micTriggerRms` with calibration window plus `micTriggerMarginDb` above the device-measured noise floor.
- Updated `audio-startup-mix-spatial-and-captions` to require synchronized per-bus/stem captures or middleware per-bus meters when measuring essential-cue margin over the background bed.
- Updated `sound-effect-bus-and-voice-limits` to state a total `voiceCap` plus any per-bus limits kept in project settings, and updated `MEMORY.md` to explain real-pack sealing with `engine/build-pack.mjs`.

## [1.3.0] - 2026-12-02

### Added

- New skill `audio-startup-mix-spatial-and-captions` giving step-by-step measurement procedures and pack field mappings for `load-and-start:1` and `:2`, `music-and-mix:2`, `space-and-variety:1` and `voice-and-lifecycle:1`.
- Synthetic intake folder `fixtures/example-intake/` with labelled placeholder evidence files so newcomers can run `engine/build-pack.mjs` end to end.
- Profile keys `directionChoices` (number of listener direction alternatives, enforcing thresholds above chance `1 / directionChoices`), `hardSpatialDirectionLow` (zero tier on `space-and-variety:1`) and `hardCueSeparationDb` (zero tier on `music-and-mix:2`).
- Per-case `expectedGainChangeDb` on `transitions` cases and receipts so deliberate loudness shifts between states pass while unexpected jumps or drops fail against `profile.maxGainJumpDb`.

### Changed

- Rubric `gbf-13-audio-director` updated to v1.6.0: wrong `audioDevice`, unobserved music states and non-fresh loudness recordings now return `U` (tier-u validity guards) instead of measured defects; renamed `music-and-mix:2` from "Mix and bus structure" to "Essential cues stand out in the busiest mix"; `transitions` receipts now record `scheduledMs` and `actualStartMs` (deriving `scheduleErrorMs = absdiff(actualStartMs, scheduledMs)`) and `captionEvents` receipts now record `utteranceMs` and `captionMs` (deriving `offsetMs = absdiff(captionMs, utteranceMs)`) so early starts and fractional milliseconds are handled accurately; missing captions (`captionedMatching == spokenLines`) is now a zero-tier gate.

### Fixed

- Split the five optional microphone onboarding questions in `audio-director-getting-started` into individual single questions instead of one stacked follow-up.
- Fixed internal loudness consistency in `fixtures/good-pack.json` so the worst-case overlapping `mixedPeak` burst (`-1.4` dBTP) is louder than the whole-session peak (`-2.1` dBTP).
- Named intake `profile.json` and case receipts (`case-receipts.json` / `pack.receipts`) apart from `pack.profile` and `producerReceipt` in `README.md` and `audio-director-getting-started`.

## [1.2.0] - 2026-12-02

### Added

- Essential-cue protection check (`essentialStolen == 0`, cap 0) in `voiceStress` receipts on `loudness-and-voices:2`, plus priority-preserving voice stealing in `sound-effect-bus-and-voice-limits`.
- Back-to-back identical sample variety check (`variety.maxIdenticalConsecutive <= profile.maxIdenticalConsecutive`) on `space-and-variety:2`.
- Tier-u range guards across computed lines and growth checks, with matching negative fixtures expecting `U`.
- Explicit optional microphone profile keys (`micFocusLossRule`, `micNoiseFloorRms`, `micCalibrationWindowMs`, `micSmoothingAlpha`, `micTriggerRms`) in `optional-microphone-input` and `audio-director-getting-started`.
- Suggested starting values (labelled as suggestions the owner confirms or changes) and local-build `liveSha` guidance in `audio-director-getting-started` and `README.md`.
- Explicit `whenMissing` guidance for optional `dialogue-draft` in `template.json`.

### Changed

- Rubric `gbf-13-audio-director` updated to v1.5.0: `transitions` receipts now record `gainBeforeDb` and `gainAfterDb` and derive absolute `gainJumpDb = absdiff(gainBeforeDb, gainAfterDb)` so sudden drops as well as spikes are caught; renamed `space-and-variety:2` to "Same-cue repeat rate and sample variety"; labelled every anchor that a computed lens cannot emit (including `music-and-mix:1` level 0).
- Standardised the template name to "Sound Effects and Adaptive Music Director" (short name "Audio (13)") across docs and metadata.

### Fixed

- Resolved native-build contradiction in `README.md` and `audio-director-getting-started`: native builds now point directly to `no-input-unlock` for `load-and-start:2` and the closest native interruption case for `lifecycle.startBlockedHandled`.
- Listed `measuredCases` beside `loudness`, `variety` and `lifecycle` in `README.md` and `sound-effect-bus-and-voice-limits`.
- `audio-director-getting-started` now directs portable installs to write all six files listed in `audio-director-lens-engine`, and tells reports to surface measured findings on a U line when receipts are incomplete.
- Removed judged-line boilerplate from `README.md`, `MEMORY.md` and `PROMPTS.md` since all ten rubric lines are computed, and documented the zero-tier cap and range guards in `README.md`.

## [1.1.0] - 2026-12-01

### Added

- Approved rubric profile `no-input-unlock` (`load-and-start:2` N/A, `load-and-start:1` takes 20 points) for native or console builds whose audio initializes before player input.
- Optional `music-ducking` growth check (`ducking.triggerCases`, `ducking.minDuckDbObserved >= profile.minDuckDb`) so games that use sidechain ducking under dialogue or key SFX test it separately from music state transitions, while games without ducking pass cleanly.
- Measured failure fixtures covering every computed condition and tier across all 10 rubric lines and both growth checks.
- Concrete item schema table and examples for writing `audio-mix-report` in `audio-director-getting-started`, and explicit stop conditions in the sound bus, adaptive music and microphone skills.

### Changed

- Rubric `gbf-13-audio-director` updated to v1.4.0: removed mandatory ducking from `music-and-mix:1` and `transitions` receipts; renamed `space-and-variety:1` to "Spatial direction identification" and `space-and-variety:2` to "Same-cue repeat rate"; dropped unmeasured warm bytes from `load-and-start:1` anchor and `good-pack.json`; wrote concrete per-line level 0 to 4 anchors and removed always-true `mix.worstCaseRecordings >= 1`.
- Differentiated interrupted transition and second caption event timings in `fixtures/good-pack.json` so the synthetic example reflects realistic differences.
- Updated `template.json` handoffs to match `HOW-TO-USE.md` and explained `P.` notation in `README.md`.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The EVIDENCE memory fact names the metric groups the engine reads today. It listed names from before a rename, so a bot that followed it built packs whose lines read unmeasured.
- Stacked onboarding questions are split into one per profile key, with common loudness reference points marked as references, not defaults.
- Caption rows in the worked example carry real caption text.
- An impossible negative case (20 captioned of 2 spoken) is now 1 of 2.
- The team table matches the manifest: grade records go to Producer (12).

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of Sound Effects & Adaptive Music Director: Review sound effects, music transitions and mix levels against your game's feedback needs and device budgets.
- Rubric `gbf-13-audio-director` 1.3.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `no-music`, `no-spoken-lines`, `no-spatial-audio`.
- Team spec 1.0.0: produces `audio-mix-report` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `feel-findings`, `dialogue-draft`.
- Shared memory: reads `decisions`, `releases`; writes `decisions`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `maxFirstTapHandlerMs` to `maxFirstInputHandlerMs`; `firstTapHandlerMs` to `firstInputHandlerMs`; `announcerLines` to `spokenLines`; `leakedNodesAfter10Matches` to `leakedNodesAfterRepeatedSessions`; `autoplayBlockedHandled` to `startBlockedHandled`. Grades are unchanged; rename these fields in older packs.
- Skill `zzfx-procedural-audio-bus` from pre-release copies is now `sound-effect-bus-and-voice-limits`.
- Skill `acoustic-gameplay-and-mic-rms-mechanics` from pre-release copies is now `optional-microphone-input`.
