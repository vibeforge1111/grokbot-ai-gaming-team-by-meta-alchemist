# Changelog

All notable changes to WebGPU Game Shader Alchemist (`gbf-07-shader-alchemist`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [0.8.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/RHdCWiRYaW5T0do4bqw2T, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [0.8.4] - 2026-12-05

### Changed

- The template is now called "WebGPU Game Shader Alchemist" (it was "TSL and WebGPU Shader Alchemist"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Grade your game's shaders for compile time, backend parity and GPU budgets in any engine, from TSL to WebGPU, then write a local evidence pack and ticket drafts."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (one shader (a TSL node graph or a shader file) and a screenshot of how it should look on your target device). `template.json` carries that line as `firstSend`.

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

- `shader-alchemist-lens-engine-part-2` and `shader-alchemist-lens-engine-part-3`: the files bundled with `shader-alchemist-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `shader-alchemist-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [0.7.0] - 2026-12-02

### Added

- Rubric 0.6.0 adds `profile.budgetDevice` and `profile.budgetScene` guards on `budget:1` so GPU timing grades always capture the target hardware and benchmark scene, with single numbered onboarding questions in `shader-alchemist-getting-started`.
- `engine/check-intake.mjs` now verifies `budget.gpuMs` against `traces/<artifact>.csv` (refusing hand-copied drift) and supports `--write-budget <intake-dir>` to derive `budget.gpuMs` directly from the profiler CSV export.

### Changed

- Removed the stamp-mode route for real packs from `HOW-TO-USE.md` (`engine/build-pack.mjs` refuses stamping real packs when `engine/check-intake.mjs` is present so secret scanning and log verification cannot be bypassed), named `engine/check-intake.mjs` in Option C, and refreshed `MEMORY.md` and `recipe.json` to version 0.7.0.

### Fixed

- Validated every parsed JSON file in `engine/check-intake.mjs` as a non-null plain object so `null` `profile.json` or `safety.json` is refused cleanly instead of passing silently or throwing a raw TypeError.
- Added the synthetic-example label below the `variants.json` example in `skills/shader-graph-and-compile-check/SKILL.md`.

## [0.6.0] - 2026-12-02

### Added

- Rubric 0.5.0 adds per-backend compile coverage (`compile.backendsCompiled` covering `profile.requiredBackends`) on `compile:1` so every required backend translation (such as WGSL and GLSL) must compile cleanly, and updates `fixtures/example-intake/traces/compile-log.txt` and `compile.json` to compile both `webgpu` and `webgl2`.
- `engine/build-pack.mjs` now runs `engine/check-intake.mjs` automatically (verified in `tests/test-check-intake.mjs`), refusing intake files with secrets or mismatched `logReportedSha` claims before packing or copying files.

### Changed

- Redefined `parity.maxDiff` on `parity:2` to record the real measured diff for every compared view (`len(parity.maxDiff) == parity.measuredCases`) and checked `countGt(parity.maxDiff, parityToleranceMax) <= parity.acceptedViews`, removing the synthetic `[0]` placeholder workaround when every view is accepted.
- Aligned `HOW-TO-USE.md` first-run order with `shader-alchemist-getting-started` (onboarding questions first, then synthetic check and real pack), noted writing `engine/check-intake.mjs` from `shader-safety-and-log-check` for skills-only installs, and added the skip-answered-questions instruction.

### Fixed

- Added raw trace/static file steps and `"artifact"` fields to `compile.json` and `variants.json` instructions and examples in `skills/shader-graph-and-compile-check/SKILL.md` so following the skill literally no longer leaves `compile:1`, `compile:2` and the compile-failure blocker unmeasured (U).

## [0.5.0] - 2026-12-02

### Added

- Rubric 0.4.0 adds a `wrong-build-log` release blocker on `safety:2` so logs from another build block the pack instead of earning credit on other lines.
- Added `safety.logReportedSha` (`nonEmpty` guard on `safety:2`), `len(requiredBackends) >= 2` guard on `parity:1`, and `parity.acceptedViews` capped by `profile.acceptedViewsMax` (level 2 on exceed) on `parity:2`.
- Added `engine/check-intake.mjs` (embedded in `shader-safety-and-log-check` and tested in `tests/test-check-intake.mjs`) to scan every intake evidence file for secret patterns and verify `logReportedSha` against `profile.liveSha` before packing.
- Added realistic synthetic raw evidence files in `fixtures/example-intake/` (`traces/compile-log.txt`, `static/parity-report.md`, `traces/gpu-profile.csv`, `static/variants-manifest.txt`, `static/safety-scan.txt`) and GPU frame samples with realistic variation and brief spikes.

### Changed

- Renamed template root avatar file from `profile.json` to `bot-profile.json` so `profile.json` refers only to the owner's intake game profile.
- Updated `cross-backend-shader-parity-gate` with concrete silent-fallback detection (requested vs granted backend, adapter and feature level) and guidance on keeping `maxDiff` nonempty (`[0]`) when every view is explicitly accepted within `acceptedViewsMax`.
- Standardized `budget.measuredCases` to profiler capture sessions, updated `shader-safety-and-log-check` summary and `HOW-TO-USE.md` to list NaN/Inf and reduced-precision checks, and defined `flip-mean` and `pct-pixels-over-delta` in `HOW-TO-USE.md`.

### Fixed

- The example intake names a labelled synthetic capture or trace file for each group whose lines need one. A group file holds written-down numbers, so the kit now treats it as static evidence only.

## [0.4.0] - 2026-12-02

### Added

- Rubric 0.3.0 adds tier-u range guards across counts, GPU timings, memory, diffs, `parityMethod` and `hitchMsThreshold` so negative values or unset definitions read U instead of passing.
- Added `profile.hitchMsThreshold` for `compile:2`, replaced backend count with `profile.requiredBackends` name coverage on `parity:1`, and added `safety.nanInfFrames` and `safety.precisionArtifacts` checks on `safety:2` to catch NaN/Inf propagation and reduced-precision (`half`/`mediump`) shader bugs.
- Added a "When to stop" section to `shader-alchemist-lens-engine` and added plain-English definitions of PSO, TDR, WGSL and GLSL to `HOW-TO-USE.md`.

### Fixed

- Resolved the `parity:2` mismatch contradiction by dropping redundant `parity.mismatches`, scoping `parity.maxDiff` to unaccepted views (with `P.parityMethod` checked by the lens), and switching the worked example from brittle `max-channel-diff` to perceptual `flip-mean`.
- Lowered `budget:1` under-sampled p95 tier from level 3 to level 2 (below pass) and expanded `fixtures/good-pack.json` and `fixtures/example-intake/budget.json` to 120 GPU pass samples (`minGpuSamples: 120`).
- Labelled `fixtures/example-intake/profile.json` with `"synthetic": true` so built synthetic packs remain labelled synthetic.
- Updated `HOW-TO-USE.md` to build via `build-pack.mjs` before grading and fixed the `evidence-pack` "Hands to" line across `HOW-TO-USE.md` and the pipeline guide; clarified intake `profile.json` vs bot `profile.json`, repo-clone-only `fixtures/example-intake`, suggested starting thresholds and up-front `single-backend` approval in `shader-alchemist-getting-started`; aligned `PROMPTS.md` with `routines.json`; and replaced "computed gate" jargon in rubric anchors with "lens".

## [0.3.0] - 2026-12-01

### Breaking

- Split `gpu-budget-and-shader-safety` into `gpu-budget-and-memory-check` and `shader-safety-and-log-check` so GPU timing/memory and secret/log safety have separate, focused skills.

### Added

- Rubric 0.2.0 adds the owner-approved `single-backend` profile (`parity:1` and `parity:2` N/A, 20 points shared across the other eight lines).
- Added release blockers `compile-failure` (`compile.failures > 0`) and `secret-leak` (`safety.secretLeaks > 0`), setting verdict to BLOCKED and grade to 0.
- Added first-use shader/PSO hitch check (`compile.firstUseHitches <= firstUseHitchesMax`) on `compile:2`.
- Added profile-driven parity tolerance (`parityMethod`, `parityToleranceMax`) checked against `parity.maxDiff` on `parity:2`.
- Added variant permutation explosion cap (`variants.total <= variantsMax`) and shader build-time cap (`variants.buildMinutes <= variantBuildMinutesMax`) on `variants:1`.
- Added isolated negative fixtures for every condition across all ten lines plus level-3 GPU sample count cases, and shipped a labelled synthetic `fixtures/example-intake/` folder.

### Changed

- Replaced redundant header-boolean checks on `safety:2` (`identity.json`) with `safety.logMatchesLiveSha` and `safety.unboundedLoops`.
- Added severe-overrun `zero` tiers (`gpuP95SevereMsMax`, `memoryMbSevereMax`), profile-driven `minGpuSamples`, and concrete line-specific anchors for every level.
- Fixed the circular handoff link and contradictory `evidence-pack` wording in `HOW-TO-USE.md` and the pipeline guide.

## [0.2.0] - 2026-12-01

### Changed

- HOW-TO-USE names each intake file and its fields, says `node engine/build-pack.mjs --groups` lists them, and says a real pack with missing files is refused. The old route of copying the sample pack and setting synthetic to false is gone, because an unstamped real pack grades INVALID.
- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The pack producer is now the kit's shared one. It reads its file list from this template's own lens (`node engine/build-pack.mjs --groups`) and refuses a real pack whose evidence files are missing. The old producer wrote a stand-in file for a missing one, and read Playtest's file list in place of this template's.
- The getting-started skill asks one thing per question, covers every profile key the lens reads and names the key.
- Each evidence skill names every field the lens reads with its unit, its output and a stop condition.
- `parity.backendsCompared` is documented as a number. Following the old text made `parity:1` read U.
- The parity skill requires an agreed tolerance and method.
- Two profile keys no line reads are removed from the sample pack.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [0.1.0] - 2026-11-26

### Added

- Preview release of TSL and WebGPU Shader Alchemist: Grade shader compile, backend parity, and GPU budgets for any engine, then write a local evidence pack and ticket drafts. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-07-shader-alchemist` 0.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Pack producer `engine/build-pack.mjs` that can write artifact bytes and a lens-kit 1.3.1 producer receipt from owner-supplied files.
