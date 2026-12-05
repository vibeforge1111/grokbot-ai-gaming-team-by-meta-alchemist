# Changelog

All notable changes to Game Level and Environment Design Director (`gbf-11-environment-design`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [3.0.4] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/LrpcWJm2gwgMTIbY_eHHy, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [3.0.3] - 2026-12-05

### Changed

- The template is now called "Game Level and Environment Design Director" (it was "Environment Design Director"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Review your levels' layout, sightlines and visual cues so players can spot landmarks and find their way through your game's spaces."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a screenshot or a 30 second walk-through of one level, plus where the player starts and where they should go). `template.json` carries that line as `firstSend`.

## [3.0.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [3.0.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [3.0.0] - 2026-12-04

### Breaking

- Renamed the `entry-scene-optional-interactions` skill to `environment-design-entry-scene-optional-interactions`, so no two templates in the kit ship a skill with the same name. If you saved `entry-scene-optional-interactions` before, save `environment-design-entry-scene-optional-interactions` and delete the old one.

### Added

- `environment-design-lens-engine-part-2` and `environment-design-lens-engine-part-3`: the files bundled with `environment-design-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `environment-design-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [2.5.0] - 2026-12-02

### Added

- Unit test `tests/check-intake.test.mjs` covering valid intake checks, sightline receipt metadata mismatches, `baselineDevice` inside `compareDevices`, self-comparing colour samples, colour metadata mismatches and missing `consistency.pairs` hex pairs.
- Single-question onboarding steps for approving `profile.cases` (`sightlines` and `colourSamples`) and confirming the scene and target device before the first grade.

### Changed

- Rubric `gbf-11-environment-design` updated to v1.7.0: aligned `camera-occlusion:1` sightlines receipt caps with the line tiers (`rayVisible` mismatch and `cueOccludedFrames` over `profile.maxOccludedCueFrames` cap at level 2; `cueOccludedFrames` over `profile.hardOccludedCueFrames` drops to level 0); moved coverage guards on `visual-navigation:2` (`locationOverlays.statesObserved` covers `profile.overlayStates`) and `environment-consistency:2` (`consistency.devices` covers `profile.devices`) from tier `u` to tier `h` (level 1 measured coverage gap) so missing states or devices never hide measured failures on the same line.
- Updated worked sightline traces in `fixtures/example-intake/traces/` to continuous per-frame run-length logs at 60 fps (with a 1-frame occlusion run in `sample-sightlines-approach.json`) so the trace supports the reported `cueOccludedFrames` count.

### Fixed

- Added `no-usable-objects` to the approved profile lists in `PROMPTS.md`, `HOW-TO-USE.md` and the README Start here first prompt so every page names all four profiles.
- Updated `environment-design-getting-started` to reference all seven files embedded in `environment-design-lens-engine` (including `engine/check-intake.mjs`) and note that `fixtures/example-intake/` lives in the repo checkout rather than a skills-only install.

## [2.4.0] - 2026-12-02

### Added

- Approved rubric profile `no-usable-objects` for games with no usable, interactive or walkable world objects to separate from decoration.
- Profile keys `maxFailedProbes` and `hardFailedProbes` for `camera-occlusion:1` so probe tolerance comes from the game profile rather than hard-coded zero tolerance.
- Per-device, per-material colour comparison receipts (`receipts.colourSamples`) with `profile.baselineDevice`, `profile.compareDevices` and `profile.colourMaterials` on `environment-consistency:2`, plus `engine/check-intake.mjs` to refuse mismatched sightline or colour-sample case metadata before sealing a pack.
- Range guard `profile.minLandmarkPx > 0` on `visual-navigation:1` and negative fixtures covering every receipt test in `sightlines` and `colourSamples`.
- Multi-row labelled synthetic sample data inside every file under `fixtures/example-intake/captures/`, `traces/` and `static/`.

### Changed

- Rubric `gbf-11-environment-design` updated to v1.6.0: renamed `camera-occlusion:1` to "Sightline probe along approved routes" (removing unexplained internal wording), renamed `traversal-affordance:2` to "Route readability at player height" and re-anchored it on gameplay route readability instead of clip presence.
- Updated `environment-design-getting-started` to skip questions already answered by the first prompt, propose `no-usable-objects` where applicable, explain how to record visual judgements in `judgements.json`, and list suggested starting values for the new profile keys.
- Updated `MEMORY.md` and `README.md` to explain real-pack sealing with `engine/build-pack.mjs`, list all omitted keys under `single-display`, and use plain wording for condition caps.

### Fixed

- Removed the unused "shared use as NOT_RUN" sentence from `sightline-silhouette-and-value-composition-gate`.

## [2.3.0] - 2026-12-02

### Added

- Synthetic intake folder `fixtures/example-intake/` with labelled placeholder evidence files so newcomers can run `engine/build-pack.mjs` end to end.
- Profile keys `captureFps`, `hardOccludedCueFrames` and `hardArtDeltaE` in `RUBRIC.json`, `fixtures/good-pack.json` and onboarding so occlusion frame budgets bind to a capture rate and both `camera-occlusion:2` and `environment-consistency:2` separate minor breaches (level 2) from severe breaches (level 0).
- Synthetic `allowedMaterials` and `maxGap` keys in `fixtures/good-pack.json` so the worked example matches the onboarding table.

### Changed

- Rubric `gbf-11-environment-design` updated to v1.5.0: wrong `landmarks.device`, unobserved `overlayStates`, wrong `occlusion.captureFps` and omitted `consistency.devices` now return `U` (tier-u validity guards) instead of level 1 defects; `camera-occlusion:2` renamed from "Occlusion overlays" to "Cues hidden by scenery"; `sightlines` case receipts now record and check `captureFps`.

### Fixed

- Clarified in `sightline-silhouette-and-value-composition-gate` and `environment-design-getting-started` that `occlusion.occludedCueFrames` is the worst single-route count at `profile.captureFps`, not a sum across routes.
- Clarified in `placement-and-support-surface-auditor` that `metrics.grounding.rejected` counts failed objects, not per-cell failure entries.
- Clarified in `README.md` and `environment-design-getting-started` that sealing a real pack with `engine/build-pack.mjs` needs at least one capture or trace artifact alongside static `grounding` checks, and named intake `profile.json` and case receipts apart from `pack.profile` and `producerReceipt`.

## [2.2.0] - 2026-12-02

### Added

- Landmark route visibility check on `visual-navigation:1` (`decisionPointsChecked`, `decisionPointsWithVisibleLandmark` against `profile.minLandmarkRouteVisibility`), plus an explicit pixel-size measurement rule in the set-dressing and getting-started skills.
- Tier-u range guards across all computed lines and the `grounding` growth check, with matching negative fixtures expecting `U`.
- Suggested starting values (labelled as suggestions the owner confirms or changes), `allowedMaterials` and `maxGap` onboarding keys, and local-build `liveSha` guidance in `environment-design-getting-started`.
- Explicit `whenMissing` guidance for optional `hud-capture-set` in `template.json`.

### Changed

- Rubric `gbf-11-environment-design` updated to v1.4.0: replaced the dead `occlusionProbe.probesRun > 0` condition on `camera-occlusion:1` with `occlusionProbe.failedProbes == 0` (zero tier), added `locationOverlays.statesObserved` and `landmarks.decisionPointsChecked` to `sampleFields`, and labelled every anchor that a computed lens cannot emit.
- Updated `fixtures/good-pack.json` sightline cases to use a player-height `player-follow` camera instead of `overview`.

### Fixed

- `environment-design-getting-started` now directs portable installs to write all six files listed in `environment-design-lens-engine`.
- `environment-set-dressing-and-grounding-director` now points fixed-screen and board games to the `fixed-board` profile instead of leaving route lines U.
- `README.md` now documents the zero-tier cap and range guards alongside hard, normal and level-4-only caps.
- Standardised references to Prop and Rig (03) in `HOW-TO-USE.md` and `placement-and-support-surface-auditor`.

## [2.1.0] - 2026-12-01

### Added

- Approved rubric profiles `fixed-board` (marks route sightlines and route clips N/A for fixed screens or boards) and `single-display` (marks cross-device colour comparison N/A for single-display games).
- Engine growth check `grounding` (`grounding.objectsChecked`, `grounding.rejected <= profile.maxRejectedPlacements`) backed by the support-surface auditor's `assessFootprint` output, with negative fixtures.
- Measured failure fixtures covering every computed condition and tier (device mismatch, missing overlay states, zero-pixel landmark, missing device in colour comparison, sightline ray mismatch).

### Changed

- Rubric `gbf-11-environment-design` updated to v1.3.0: concrete per-line level 1 to 3 anchors across all judged and computed lines, renamed `environment-consistency:2` to "Colour consistency across supported devices" to match its `deltaE` check, tightened condition tiers so level 0 is reachable, and removed always-true population conditions (`landmarksChecked >= 1`, `occlusion.routes >= 1`).
- Replaced placeholder `"Example only."` judgement notes in `fixtures/good-pack.json` with realistic synthetic review notes.
- Updated `template.json` handoffs to match `HOW-TO-USE.md` and added plain explanations for `P.` and `deltaEMax` in `README.md`.
- Added explicit stop conditions and colour-sampling guidance to the domain skills, and split the remaining stacked first question in `environment-design-getting-started`.

## [2.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- Stacked onboarding questions are split into single questions.
- Worked example agrees with itself: the landmark device is one of the listed devices.
- A new step writes the layout brief.
- README says a fixed-board game usually stays CONDITIONAL, and says what a real pack needs.
- Hands to and Takes from name the real readers and inputs.

## [2.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [2.0.0] - 2026-11-25

### Breaking

- The optional entry-scene skill (interactive decorations on a title, menu or hub screen) is renamed `entry-scene-optional-interactions`; the old name carried an internal codename. The method is the same. Save the skill again under its new name and update any routine or prompt that names it.

## [1.0.0] - 2026-11-25

### Added

- First public release of Environment Design Director: Review placement, sightlines and visual cues so players can identify landmarks and navigate the spaces in your game.
- Rubric `gbf-11-environment-design` 1.2.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `no-location-overlays`.
- Team spec 1.0.0: produces `layout-brief` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `asset-budget-report`, `hud-capture-set`.
- Shared memory: reads `decisions`, `releases`; writes `decisions`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `regionCards` to `locationOverlays`; `cardStates` to `overlayStates`. Grades are unchanged; rename these fields in older packs.
- Skill `scene-graph-curb-and-surface-uniformity-auditor` from pre-release copies is now `placement-and-support-surface-auditor`.
