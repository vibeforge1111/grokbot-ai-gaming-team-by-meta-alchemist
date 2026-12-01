# Changelog

All notable changes to TSL and WebGPU Shader Alchemist (`gbf-07-shader-alchemist`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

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
