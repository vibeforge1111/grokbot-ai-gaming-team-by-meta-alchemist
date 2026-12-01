# Changelog

All notable changes to Procedural World and Biome Architect (`gbf-08-world-biome`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

### Fixed

- The example intake names a labelled synthetic capture or trace file for each group whose lines need one. A group file holds written-down numbers, so the kit now treats it as static evidence only.

## [0.4.0] - 2026-12-02

### Added

- Seed variety check (`seed.distinctLayouts >= P.minDistinctLayouts`) on `seed:2`, with matching fields in `fixtures/good-pack.json`, `fixtures/example-intake/` and onboarding questions.
- Range guards (tier `u`) and negative fixture cases across all ten lines so negative counts, negative timings, inverted encounter bounds (`densityLow > densityHigh`), and impossible ratios (`repeatedCount > knownRun`, `distinctLayouts > measuredCases`) read U instead of passing or falsely blocking.
- A "When to stop" section in `world-biome-lens-engine`.
- Suggested starting values (labelled as suggestions the owner confirms, never defaults) and local-build `liveSha` guidance in `world-biome-getting-started`.

### Changed

- Rubric `gbf-08-world-biome` updated to `0.3.0`.
- Removed the hard-coded `min(densityByRegion) > 0` level-0 failure on `encounters:1` so peaceful hubs or safe zones work when `densityLow` is 0 (or when excluded from `densityByRegion`).
- Changed `traversal:2` fewer-than-3-samples check from a level-2 defect to a range guard (U), and defined `streamMs` in `traversal-and-cover-audit` as main-thread frame-time hitch spikes during chunk streaming rather than background async load time.
- Switched release blockers `pii-in-seed-logs` and `out-of-bounds-spawn` to `<= 0` so negative counts read U via the line range guard instead of falsely blocking release.

### Fixed

- Added `"synthetic": true` to `fixtures/example-intake/profile.json` so packs built from the example intake stay labelled synthetic.
- Added the missing synthetic example label to the `safety.json` snippet in `encounter-placement-and-world-safety`.

## [0.3.0] - 2026-12-01

### Breaking

- Rubric `gbf-08-world-biome` updated to `0.2.0`: grades from `0.1.0` and `0.2.0` are not comparable. Replaced the redundant build-identity group (`identity.json`) on `safety:2` with spawn bounds and geometry overlap checks (`bounds.json`). Switched `encounters:1` from a single global density to per-region `densityByRegion`, added `requiredBiomes` / `biomesFound` to `layout:1`, added `unreachableRequired` reachability to `traversal:1`, moved `heldOutRun` to `seed:1`, and added `repeatedCount` to `seed:2`.

### Added

- Approved not-applicable profiles `no-cover`, `no-encounters` and `no-streaming` in `RUBRIC.json` and the getting-started skill.
- Release blockers `pii-in-seed-logs` (`safety:1`) and `out-of-bounds-spawn` (`safety:2`).
- Labelled synthetic intake folder `fixtures/example-intake/` and sample `fixtures/example-layout-brief.json`.
- Walkable-route definition question in `world-biome-getting-started` and an incoming `layout-brief` read step in `traversal-and-cover-audit`.

### Changed

- Replaced boilerplate level 1 to 3 anchors with line-specific anchors and graded condition tiers (`zero`, `h`, `d`, `4`), with isolated negative and boundary cases covering every condition.
- Updated line titles on `layout:2`, `traversal:1` and `encounters:2` to match their owner-configured limits.
- Updated `seeded-world-repeatability-check` to repeat every known seed for full marks (level 4) while keeping at least one clean repeat at level 3.
- Updated `traversal:2` to require at least 20 streaming samples for level 4 (3 to 19 samples within budget earn level 3).

### Fixed

- Removed the circular link between `HOW-TO-USE.md` and `README.md#team-handoffs`.

## [0.2.0] - 2026-12-01

### Changed

- HOW-TO-USE names each intake file and its fields, says `node engine/build-pack.mjs --groups` lists them, and says a real pack with missing files is refused. The old route of copying the sample pack and setting synthetic to false is gone, because an unstamped real pack grades INVALID.
- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The pack producer is now the kit's shared one. It reads its file list from this template's own lens (`node engine/build-pack.mjs --groups`) and refuses a real pack whose evidence files are missing. The old producer wrote a stand-in file for a missing one, and read Playtest's file list in place of this template's.
- The getting-started skill asks one thing per question, covers every profile key the lens reads and names the key.
- Each evidence skill names every field the lens reads with its unit, its output and a stop condition.
- The promised layout brief now has write steps, and Hands to names Prop and Rig (03) and Server Fairness (15).
- The seed skill gives a per-chunk hash method and says it covers one platform only.
- A profile key no line reads is removed from the sample pack.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [0.1.0] - 2026-11-26

### Added

- Preview release of Procedural World and Biome Architect: Grade seeded world generation, traversal, and encounter placement for any engine, then write a local evidence pack and ticket drafts. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-08-world-biome` 0.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Pack producer `engine/build-pack.mjs` that can write artifact bytes and a lens-kit 1.3.1 producer receipt from owner-supplied files.
