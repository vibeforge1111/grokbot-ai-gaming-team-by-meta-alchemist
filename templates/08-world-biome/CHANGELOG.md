# Changelog

All notable changes to Procedural Game World and Biome Architect (`gbf-08-world-biome`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [0.8.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/Q9kGY6tuZkrbXxt3U0l2M, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [0.8.4] - 2026-12-05

### Changed

- The template is now called "Procedural Game World and Biome Architect" (it was "Procedural World and Biome Architect"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Grade seeded world generation, biomes, traversal and encounter placement in your game, then write a local evidence pack and ticket drafts."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (one seed and a top-down screenshot or map export of the world it makes, plus your engine). `template.json` carries that line as `firstSend`.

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

- `world-biome-lens-engine-part-2` and `world-biome-lens-engine-part-3`: the files bundled with `world-biome-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `world-biome-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [0.7.0] - 2026-12-02

### Added

- Held-out world inspection checks (`layout.heldOutInspected >= heldOutSeedsMin` on `layout:1` and `bounds.heldOutInspected >= heldOutSeedsMin` on `safety:2`, with range guards and negative fixture cases) so held-out seeds must be inspected for biome coverage and spawn bounds, not only exported.
- Range guard tying `seed.measuredCases >= seed.knownRun + seed.heldOutRun` on `seed:1` and `seed:2` with negative fixture cases.
- Bundled the labelled synthetic `fixtures/example-intake/` folder into `world-biome-lens-engine` so skills-only installs can run the example intake without the repository.

### Changed

- Rubric `gbf-08-world-biome` updated to `0.6.0`.
- Moved the `seed:2` pairwise similarity count check from tier `u` to tier `zero` with a plain-English reason so partial pair coverage scores 0 without hiding determinism failures.
- Updated `fixtures/example-intake/layout.json` and `fixtures/good-pack.json` so all 4 synthetic worlds (including the held-out world) are accounted for in layout and spawn-bounds checks.

### Fixed

- Refined the personal-data scan rule in `encounter-placement-and-world-safety` so ordinary biome, prop or spawn `name` fields and non-personal URLs are not flagged as personal-data leaks, and removed the inaccurate claim about local user-home file paths in `engine/team-memory.mjs`.
- Updated the `world-biome-lens-engine` contract banner to say it writes the engine that computes the grade rather than gathers evidence.
- Fixed the `check-artifact.mjs` path in `traversal-and-cover-audit` to show `node ../../scripts/check-artifact.mjs` from the template folder.

## [0.6.0] - 2026-12-02

### Added

- Per-world required-biome check (`layout.worldsMissingRequired == 0`) on `layout:1` with range guards and negative fixture cases, so a required biome must appear in every inspected world rather than only in the union across worlds.
- Owner profile key `minStreamSamples` (at least 3) on `traversal:2`, replacing the hard-coded 20-sample threshold for level 4.
- Pair-count range guard on `seed:2` requiring pairwise similarities for all unordered pairs of exported seeds (`measuredCases * (measuredCases - 1) / 2`), with a negative fixture for under-reported pairs.
- Realistic labelled synthetic rows in `fixtures/example-intake/traces/traversal-trace.json`, `encounters-trace.json` and `bounds-trace.json`.

### Changed

- Rubric `gbf-08-world-biome` updated to `0.5.0`.
- Updated `world-biome-getting-started` to skip questions already answered in the first prompt, split the similarity metric and threshold into separate questions, document JSON array syntax for combining multiple approved profiles, and ask for `minStreamSamples`.
- Updated `traversal-and-cover-audit` to count unreachable routes from an incoming `layout-brief` into `unreachableRequired`, and updated `encounter-placement-and-world-safety` to specify the personal-data and secret scan patterns from `engine/team-memory.mjs`.

### Fixed

- Updated `README.md` to link directly to `Works with other templates` without internal generator phrasing, and synced `fixtures/example-layout-brief.json` producer version to `0.6.0`.

## [0.5.0] - 2026-12-02

### Added

- Pairwise layout similarity check (`max(seed.pairSimilarities) <= profile.maxLayoutSimilarity`) on `seed:2` with `[0, 1]` range guards and negative fixture cases, so near-duplicate worlds are caught even when their full hashes differ.
- Owner threshold `profile.biomeGapsMax` on `layout:1`, plus onboarding questions defining biome gaps and cover or sightline gaps.

### Changed

- Rubric `gbf-08-world-biome` updated to `0.4.0`.
- Split stacked onboarding questions in `world-biome-getting-started` so every item asks one question at a time.
- Updated `traversal-and-cover-audit` to read only incoming `layout-brief` files produced by `gbf-11-environment-design`, avoiding self-reads of `gbf-08-world-biome` outputs.
- Updated `streamBudgetMsMax` in `fixtures/good-pack.json` and `fixtures/example-intake/profile.json` from 50 ms to 33 ms to match the 30 fps streaming guidance.
- Aligned the weekly routine prompt in `PROMPTS.md` verbatim with `routines.json`.

### Fixed

- The example intake names a labelled synthetic trace file under `traces/` for each group whose lines need trace evidence, and `HOW-TO-USE.md` and the evidence skills now document `"artifact"` on trace groups.
- Updated `fixtures/example-layout-brief.json` producer version to `0.5.0`, removed the stale evidence-pack handoff wording from `HOW-TO-USE.md` and the pipeline guide, and added a plain-English explanation of range guards in `world-biome-lens-engine`.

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
