# Changelog

All notable changes to Game Feel Director (`gbf-01-game-feel`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [3.1.4] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/Re5_NQib2IjTGBGD6c30P, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [3.1.3] - 2026-12-05

### Changed

- The bot profile's description starts with the template's name and summary.
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a 20 to 30 second clip of your core action (a jump, shot, hit or turn) or a link to a playable build, plus the device it runs on). `template.json` carries that line as `firstSend`.

## [3.1.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged, except that the ONBOARDING fact's longest sentences are now shorter sentences asking the same questions.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [3.1.1] - 2026-12-05

### Changed

- Questions 1 to 3 are in plain words: where the game's project is, the build ids (with `git rev-parse HEAD`, and a label when there is no git), and how to capture evidence. The ONBOARDING memory fact gives `secondCueMinDevices` as a suggested value to confirm, not a default, and follows the order of the questions.
- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [3.1.0] - 2026-12-04

### Added

- `game-vibes-lens-engine-part-2` and `game-vibes-lens-engine-part-3`: the files bundled with `game-vibes-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `game-vibes-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [3.0.0] - 2026-12-02

### Breaking

- Rubric `gbf-01-game-feel` updated from 2.1.0 to 3.0.0: renamed `hitFeedback.audioByDevice` to `hitFeedback.secondCueByDevice` (accepting audio or haptic confirmation cues per device) and added `profile.secondCueMinDevices` (owner sets `len(inputDevices)` when every device ships audio or haptics, or `0` for an explicitly visual-only or muted-by-default build). Older packs must rename `hitFeedback.audioByDevice` to `hitFeedback.secondCueByDevice` and add `profile.secondCueMinDevices`.
- Changed list-length mismatch checks on `hitFeedback.visualByDevice`, `hitFeedback.secondCueByDevice` and `targeting.hitRates` from level 1 failures to tier-u range guards so partial lists grade U (0 points) instead of scoring above missing evidence.

### Changed

- Fixed `MEMORY.md` (via `recipe.json`) so the audit contract cites rubric v3.0.0 and the onboarding fact names profile key `feedbackCueMaxMs` (instead of metric key `hitFeedback.cueLatencyMs`) plus `secondCueMinDevices`.
- Updated `game-vibes-getting-started` to list all six embedded engine files, split stacked onboarding questions (actions vs first cues; contracted effects vs simulation-time effects), drop the duplicate `targetingDevices` tag, ask for `secondCueMinDevices` and the test scene, and note that `fixtures/example-intake/` lives in the repository clone rather than a skills-only install.
- Made `fixtures/example-intake/` internally consistent for an offline 2D keyboard platformer by approving `no-aiming` (removing `targeting.json` and the cursor-select capture row) and varying latency samples between runs.

### Added

- Failing negative test cases for `profile.secondCueMinDevices` bounds and list-length range guards on `readable-feedback:1` and `control-intent:2`.

## [2.1.0] - 2026-12-02

### Changed

- Rubric `gbf-01-game-feel` updated from 2.0.0 to 2.1.0:
  - Split the `readyEmissions` receipt test on `readable-feedback:2` into `emits >= 1` (level 0) and `emits <= 1` (level 2) so duplicate ready cues consistently give level 2 across both metrics and receipts.
  - Moved `tasks.deviceSwitchOk` out of `control-intent:1` into the optional `mid-task-device-switch` growth check beside the grade so single-device games do not have to record an impossible mid-task device switch, and dropped `deviceSwitchOk` from the single-device `fixtures/example-intake/tasks.json`.
- Required an FX-off vs FX-off determinism control pair before running FX-on vs FX-off hash parity in `game-feel-audit`, `before-after-feel-proof`, `ship-juice-module` and `README.md` (if two FX-off runs diverge, record NOT_RUN instead of blaming presentation FX).
- Resolved the contradiction in `before-after-feel-proof` (hash divergence on a deterministic same-seed replay is a parity finding, not NOT_RUN) and fixed `ship-juice-module` and `before-after-feel-proof` to specify `trace` artifacts for `parity:1` (`pairedTiming`, predicted/online paths) and `style.offlineWithFx` / `style.offlineNoFx` for `parity:2` (offline games).
- Renamed the leftover `"offline"` case id in `fixtures/good-pack.json` `pairedTiming` to `"online"`, fixed `MEMORY.md` to name profile key `feedbackCueMaxMs`, added a runnable `fixtures/example-intake` build-and-grade example to `README.md` Quick start, replaced internal tier wording in `README.md`, and added a rule in `game-vibes-getting-started` to skip questions already answered in the first prompt.

### Added

- Failing negative test cases for `deviceLatency`, `readyEmissions`, `inputTasks` and `pairedTiming` receipt checks, plus synthetic export rows in `fixtures/example-intake/` capture and trace files.

## [2.0.0] - 2026-12-02

### Breaking

- Updated rubric `gbf-01-game-feel` from 1.5.0 to 2.0.0:
  - Removed unused `profile.inputLatencyP95MsByDevice`; per-device latency budgets live solely in `profile.cases.deviceLatency[].maxP95Ms`.
  - Replaced degrees-only `targeting.errorDegP95` and `profile.targetingErrorP95Deg` with unit-declared `targeting.errorP95`, `profile.targetingErrorP95Max` and `profile.targetingErrorUnit` (`deg`, `px`, `dp`, `pt`, `tiles` or `pct`), and renamed `profile.assistedDevices`, `targeting.assistDevices` and `targeting.assistHitRates` to `profile.targetingDevices`, `targeting.devices` and `targeting.hitRates` so single-device zero-assist aiming games and cursor/tile selection games can score cleanly without misapplying `no-aiming`.
  - Replaced `camera.hazardsOffscreen` with `camera.unwarnedOffscreenHazards` so off-screen hazards that give a prior on-screen or audio warning cue are not treated as level-0 failures.
  - Moved offline presentation-FX simulation hash parity (`style.offlineWithFx == style.offlineNoFx`) into `parity:2` so offline-only games (which mark `parity:1` N/A) still score offline FX-to-simulation timing parity while `parity:1` covers online and client-predicted paths.

### Added

- Synthetic example intake folder (`fixtures/example-intake/`) showing an offline 2D platformer intake with `offline-only`, pixel targeting error, single-device zero-assist targeting, `case-receipts.json`, and labelled synthetic capture and trace files for `engine/build-pack.mjs`.

### Changed

- Unified the template display name to Game Feel Director across `template.json`, `recipe.json`, docs and skills (keeping `game-vibes-getting-started` and `game-vibes-lens-engine` skill filenames for backwards compatibility).
- Defined `hitFeedback.cueLatencyMs` explicitly as milliseconds from action-takes-effect to the first readable confirmation cue, reconciling `feedbackCueMaxMs` with end-to-end input latency budgets.
- Documented `["none"]` in `style.contractEffects` / `style.observedEffects` for games whose written design contract intentionally specifies zero style effects.
- Updated `game-vibes-getting-started` Section 3 to build and stamp real packs through `engine/build-pack.mjs`, and separated the wording for intake `profile.json` vs game profile and case receipts vs producer receipt.

## [1.2.0] - 2026-12-02

### Added

- Per-device latency budgets (`case.maxP95Ms` and `profile.inputLatencyP95MsByDevice`) on `deviceLatency` receipts so mouse, touch and gamepad each keep realistic budgets.
- Device coverage checks on `readable-feedback:1` (`len(hitFeedback.visualByDevice) == len(P.inputDevices)` and `len(hitFeedback.audioByDevice) == len(P.inputDevices)`) with failing negative fixtures.
- Tier-u range guards across metric lines so negative counts, negative latencies and out-of-range ratios grade U with a reason, each backed by a negative fixture expecting U.
- Suggested starting values (labelled as suggestions the owner confirms, never defaults) in `game-vibes-getting-started`, plus guidance on listing only capturable devices in `inputDevices` and setting `liveSha` without a live deployment.

### Changed

- Rubric `gbf-01-game-feel` updated from 1.4.0 to 1.5.0: `response:1` checks `latency.runs >= len(P.latencyRunIds)` instead of a hard-coded 3-run floor; `control-intent:1` caps missing device coverage at level 1 consistently with `response:1`; `control-intent:2` compares per-device outcome hit-rate parity (`targeting.assistHitRates`) instead of requiring equal raw assist strength, keeping raw strength values as documentation; `response:1` and `control-intent:1` unreachable level 0 anchors use clear "Not emitted" wording.
- Split all stacked questions in `game-vibes-getting-started` into single questions asked one at a time.
- Aligned `README.md` "Owner calls" with `HOW-TO-USE.md` "Decisions only you make".

## [1.1.0] - 2026-12-01

### Added

- Owner-approved not-applicable profiles `no-held-input` (`response:2`), `no-ready-cue` (`readable-feedback:2`) and `no-motion-fx` (`camera-comfort:2`), alongside `no-aiming`, `no-hazards` and `offline-only`.
- Minimum sample count enforcement (`profile.minLatencySamples`) on `deviceLatency` receipts so p95 is computed from enough observations, plus 20 samples per run in the worked example.
- Failing negative fixtures for every rubric condition.

### Changed

- Rubric `gbf-01-game-feel` updated from 1.3.0 to 1.4.0: `parity:2` now checks build captures against the owner's written design contract (`style.contractEffects`, `style.observedEffects`, `style.outOfContractEffects`) instead of grading reviewer conduct; `control-intent:2` compares assist strength across any `profile.assistedDevices` (`targeting.assistDevices`, `targeting.assistStrengths`) instead of hard-coding touch and gamepad; level 0 to 4 anchors are written per line to match engine condition tiers.
- Clarified in `parity:1`, `ship-juice-module`, `game-feel-audit` and `before-after-feel-proof` that contracted simulation-time effects (such as gameplay hitstop) stay on in both traces of a paired replay while presentation-only effects toggle.
- Added Before you start, When to stop, What you hand back, and steps for `control-intent:2` and `parity:2` to `game-feel-audit`.
- Replaced old shooter wording in engine `why` strings and fixed `camera threats` to `camera hazards` in memory facts.
- Updated handoff bullets in `HOW-TO-USE.md` and the pipeline guide to match `template.json` (`hud-capture-set`, `audio-mix-report`, `atlas-manifest`, `loop-report`, and all five `feel-findings` readers).
- Updated `pairedTiming` fixture cases from `"desktop"` to `"mouse"` so the device matches `profile.inputDevices`.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The EVIDENCE memory fact names the metric groups the engine reads today. It listed names from before a rename, so a bot that followed it built packs whose lines read unmeasured.
- README, HOW-TO-USE and the getting-started skill say which lines always apply, which have profiles, and which stay unmeasured without the feature, in place of a claim that every line fits any genre.
- Documented that `control-intent:2` compares aim help on touch with gamepad, so a game that aims on only one of those reads U.
- The handoff table matches the manifest: `grade-record` goes to Producer.
- `ship-juice-module` and `before-after-feel-proof` gained named inputs, ordered steps and stop conditions.
- Stale wording removed, and the example latency values are believable.
- README says what a real pack needs (artifact files, their digests and a producer receipt) and names the kit's pack writer. The old line sent a copied sample pack to an INVALID grade.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of Game Vibes Director: Measure how quickly a game responds to input and how clearly its camera, sound and visuals communicate each action.
- Rubric `gbf-01-game-feel` 1.3.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `no-aiming`, `no-hazards`, `offline-only`.
- Team spec 1.0.0: produces `feel-findings` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `hud-capture-set`, `audio-mix-report`, `atlas-manifest`, `loop-report`.
- Shared memory: reads `decisions`, `releases`; writes `decisions`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `heldFireMaxDeltaPct` to `heldInputMaxDeltaPct`; `heldFire` to `heldInput`; `onlineMatchesPractice` to `onlineMatchesOffline`; `damagingThreatsOffscreen` to `hazardsOffscreen`; `edgeThreatVisibleRatio` to `edgeHazardVisibleRatio`; `edgeThreatVisibleMin` to `edgeHazardVisibleMin`; `aimErrorP95Deg` to `targetingErrorP95Deg`; `aim` to `targeting`. Grades are unchanged; rename these fields in older packs.
- Skill `elevation-aim-assist-and-cliff-ledge-save` from pre-release copies is now `assist-and-forgiveness-check`.
