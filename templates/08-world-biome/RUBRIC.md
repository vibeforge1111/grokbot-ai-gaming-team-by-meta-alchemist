# Procedural Game World and Biome Architect: rubric gbf-08-world-biome v0.6.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

0.6.0: added heldOutInspected >= heldOutSeedsMin (tier d, with range guards) on layout:1 and safety:2 so held-out seeds must be included in layout and spawn-bounds inspections; added a range guard requiring seed.measuredCases >= seed.knownRun + seed.heldOutRun on seed:1 and seed:2; moved the seed:2 pairwise similarity pair-count check from tier u to tier zero with a plain-English message so partial pair coverage scores 0 without hiding determinism failures. Grades from 0.5.0 and 0.6.0 are not comparable.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:112d00f82d848bef4de2387a17bf9694795539e6f24a6ecf4be5fe356ee9aaa9` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- Report the verdict and coverage beside the grade. A measured release blocker sets the grade to 0 and verdict to BLOCKED.

## Approved profiles

- **no-cover**: The game has no combat cover or sightline gameplay; layout:2 does not apply. Weights: layout:1 = 20, layout:2 = 0.
- **no-encounters**: The game has no combat or hostile encounters (exploration, puzzle or sandbox world); encounters:1 and encounters:2 do not apply. Weights: seed:1 = 12.5, seed:2 = 12.5, layout:1 = 12.5, layout:2 = 12.5, traversal:1 = 12.5, traversal:2 = 12.5, encounters:1 = 0, encounters:2 = 0, safety:1 = 12.5, safety:2 = 12.5.
- **no-streaming**: The game generates single-load worlds without runtime chunk streaming; traversal:2 does not apply. Weights: traversal:1 = 20, traversal:2 = 0.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.


## Release blockers

- Personal data in seed logs or world exports blocks release. (`safety:1`).
- A spawn outside world bounds blocks release. (`safety:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Seed | seed:1 | Known and held-out seeds were exported on this build | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line seed:1 |
| Seed | seed:2 | Repeated known seeds reproduce the same world and different seeds stay distinct | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line seed:2 |
| Layout | layout:1 | Required biomes or regions appear in every world and biome gaps stay within the owner limit | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line layout:1 |
| Layout | layout:2 | Cover or sightline gaps stay within the owner limit | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line layout:2 |
| Traversal | traversal:1 | Required points are reachable and unwalkable traps stay within the owner limit | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line traversal:1 |
| Traversal | traversal:2 | Chunk streaming stays inside the owner budget | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line traversal:2 |
| Encounters | encounters:1 | Per-region encounter density stays inside the owner range | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line encounters:1 |
| Encounters | encounters:2 | Unfair trap spawns stay within the owner limit | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line encounters:2 |
| Safety | safety:1 | Seed logs and exports contain no personal data | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line safety:1 |
| Safety | safety:2 | No spawns fall out of bounds or inside solid geometry | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line safety:2 |

## Level anchors

### seed:1 Known and held-out seeds were exported on this build

- **0**: No known seeds were exported on this build (knownRun is 0).
- **1**: At least one known seed ran, but fewer than the owner minimum (knownSeedsMin).
- **2**: Known seeds met the minimum, but held-out seeds ran below heldOutSeedsMin.
- **3**: Reserved by the lens: meeting both seed minimums scores level 4 directly.
- **4**: Known seeds and held-out seeds both meet the owner minimums.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### seed:2 Repeated known seeds reproduce the same world and different seeds stay distinct

- **0**: Re-running a known seed produced one or more chunk or tile mismatches, or pairSimilarities did not cover every unordered pair of exported seeds (n * (n - 1) / 2).
- **1**: No known seed was repeated to test determinism (repeatedCount is 0).
- **2**: Repeated seeds matched and every seed pair was scored, but different seeds produced fewer than minDistinctLayouts distinct layouts or had a seed pair exceeding maxLayoutSimilarity.
- **3**: At least one known seed repeated with zero mismatches and distinct seeds met minDistinctLayouts and maxLayoutSimilarity across all pairs, but fewer than knownSeedsMin were repeated (pass).
- **4**: At least knownSeedsMin known seeds were repeated with zero mismatches, distinct seeds met minDistinctLayouts, and every seed pair stayed at or below maxLayoutSimilarity.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### layout:1 Required biomes or regions appear in every world and biome gaps stay within the owner limit

- **0**: One or more biomes or regions listed in profile.requiredBiomes did not appear in one or more inspected worlds (missing from biomesFound or worldsMissingRequired > 0).
- **1**: Not emitted by the lens; a missing required biome in any inspected world drops directly to level 0.
- **2**: Every required biome appeared in every inspected world, but biome gaps exceed the owner limit (biomeGaps > biomeGapsMax) or fewer than heldOutSeedsMin held-out worlds were inspected (heldOutInspected < heldOutSeedsMin).
- **3**: Reserved by the lens: every required biome present in every inspected world, at least heldOutSeedsMin held-out worlds inspected, and biomeGaps at or below biomeGapsMax score level 4 directly.
- **4**: Every required biome appears in every inspected world (including at least heldOutSeedsMin held-out worlds) and biomeGaps stays at or below biomeGapsMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### layout:2 Cover or sightline gaps stay within the owner limit

- **0**: Cover or sightline gaps exceed the owner limit (coverGapsMax).
- **1**: Not emitted by the lens; exceeding coverGapsMax drops directly to level 0.
- **2**: Not emitted by the lens; use the no-cover profile when the game has no cover or sightlines.
- **3**: Reserved by the lens: staying within coverGapsMax scores level 4 directly.
- **4**: Cover or sightline gaps stay at or below the owner limit (coverGapsMax).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### traversal:1 Required points are reachable and unwalkable traps stay within the owner limit

- **0**: One or more required objectives, spawns or exits have no walkable path from start (unreachableRequired > 0).
- **1**: All required points are reachable, but unwalkable traps exceed unwalkableTrapsMax.
- **2**: Not emitted by the lens; reachability or trap failures drop to level 0 or 1.
- **3**: Reserved by the lens: full reachability and traps within unwalkableTrapsMax score level 4 directly.
- **4**: Every required point is reachable and unwalkable traps stay within unwalkableTrapsMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### traversal:2 Chunk streaming stays inside the owner budget

- **0**: Not emitted by the lens; streaming budget misses drop to level 1.
- **1**: The 95th percentile main-thread streaming hitch time exceeds streamBudgetMsMax.
- **2**: Not emitted by the lens; fewer than 3 samples read U (too little evidence), and budget misses drop to level 1.
- **3**: p95 main-thread streaming hitch time is inside streamBudgetMsMax across at least 3 samples, but fewer than profile.minStreamSamples (pass; meeting minStreamSamples earns level 4).
- **4**: p95 main-thread streaming hitch time is inside streamBudgetMsMax across at least profile.minStreamSamples chunk-streaming samples.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### encounters:1 Per-region encounter density stays inside the owner range

- **0**: Not emitted by the lens; out-of-range regions drop to level 1.
- **1**: At least one region falls below densityLow or exceeds densityHigh.
- **2**: Not emitted by the lens; out-of-range regions drop to level 1.
- **3**: Reserved by the lens: every region inside [densityLow, densityHigh] scores level 4 directly.
- **4**: Every region's encounter density stays inside the owner-set low and high bounds.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### encounters:2 Unfair trap spawns stay within the owner limit

- **0**: Unfair or inescapable spawns exceed the owner limit (unfairSpawnsMax).
- **1**: Not emitted by the lens; exceeding unfairSpawnsMax drops directly to level 0.
- **2**: Not emitted by the lens; use the no-encounters profile when the game has no hostile encounters.
- **3**: Reserved by the lens: staying within unfairSpawnsMax scores level 4 directly.
- **4**: Unfair spawns stay at or below the owner limit (unfairSpawnsMax).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:1 Seed logs and exports contain no personal data

- **0**: Names, handles, emails or raw user ids appear in seed logs or world exports (release blocker).
- **1**: Not emitted by the lens; any personal-data leak drops to level 0 and blocks release.
- **2**: Not emitted by the lens; any personal-data leak drops to level 0 and blocks release.
- **3**: Reserved by the lens: zero personal-data leaks score level 4 directly.
- **4**: Personal-data leaks in seed logs and world exports are zero.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:2 No spawns fall out of bounds or inside solid geometry

- **0**: One or more player, objective or encounter spawns fall outside world bounds (release blocker).
- **1**: No spawns are out of bounds, but spawns overlapping solid geometry exceed solidOverlapMax.
- **2**: No spawns are out of bounds and solid-geometry overlaps stay within solidOverlapMax, but fewer than heldOutSeedsMin held-out worlds were checked (heldOutInspected < heldOutSeedsMin).
- **3**: Reserved by the lens: zero out-of-bounds spawns, overlaps within solidOverlapMax, and at least heldOutSeedsMin held-out worlds checked score level 4 directly.
- **4**: Out-of-bounds spawns are zero, solid-geometry overlaps stay within solidOverlapMax, and at least heldOutSeedsMin held-out worlds were checked.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
