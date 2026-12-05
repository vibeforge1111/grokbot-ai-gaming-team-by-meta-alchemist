---
name: world-biome-lens-engine
description: "Use when you need to grade a World and Biome pack: write the engine files from this skill and run them."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill writes the engine that computes the grade; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# World and Biome lens engine

A full copy of the kit already has these files; check they are there and do not write them again. Each file under "Bundled files" below has its path in the heading. Write any that are missing to that path, byte for byte (Node 18 or newer, no dependencies). Then run:

```
node engine/lens.mjs fixtures/good-pack.json                     # synthetic worked example
node engine/lens.mjs --meta                                      # weights, metric fields and thresholds per line
node engine/build-pack.mjs --groups                              # the intake files a real pack is built from
node engine/build-pack.mjs <intake-folder> --out <pack-folder>   # build a real pack with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                     # grade it
```

Lead with verdict, grade and coverage. Record a capture you could not run as NOT_RUN. This skill never invents a measurement.

## When to stop

- Stop if `engine/lens.mjs` returns `INVALID` or `engine/build-pack.mjs` refuses a missing evidence file. Fix the intake or evidence file instead of inventing numbers.
- Stop and ask the owner if a threshold is missing from `profile.json` or if a range guard marks an impossible value as U (a range guard turns an impossible value, such as a negative count or a similarity above 1, into U instead of a measured failure).
- Stop if a release blocker fires (`pii-in-seed-logs` or `out-of-bounds-spawn`); report the blocker and keep all ticket drafts local.

## Bundled files

These files come in three skills, so each paste stays under 64 KB: this one, `world-biome-lens-engine-part-2` and `world-biome-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path.

### engine/lens.mjs

```
// Procedural Game World and Biome Architect lens 1.5.0 for rubric gbf-08-world-biome v0.6.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.5.0","rubric":{"id":"gbf-08-world-biome","version":"0.6.0","hash":"sha256:112d00f82d848bef4de2387a17bf9694795539e6f24a6ecf4be5fe356ee9aaa9","sampleFields":{},"releaseBlockers":[{"id":"pii-in-seed-logs","line":"safety:1","evidence":"static","condition":["safety.piiLeaks","<=",0,"zero"],"reason":"Personal data in seed logs or world exports blocks release.","fixture":{"metrics.safety.piiLeaks":1}},{"id":"out-of-bounds-spawn","line":"safety:2","evidence":"trace","condition":["bounds.outOfBoundsSpawns","<=",0,"zero"],"reason":"A spawn outside world bounds blocks release.","fixture":{"metrics.bounds.outOfBoundsSpawns":1}}],"lines":[{"id":"seed:1","weight":10,"passAt":3,"evidence":"static","name":"Known and held-out seeds were exported on this build","level4":"Known seeds and held-out seeds both meet the owner minimums.","level0":"No known seeds were exported on this build (knownRun is 0)."},{"id":"seed:2","weight":10,"passAt":3,"evidence":"static","name":"Repeated known seeds reproduce the same world and different seeds stay distinct","level4":"At least knownSeedsMin known seeds were repeated with zero mismatches, distinct seeds met minDistinctLayouts, and every seed pair stayed at or below maxLayoutSimilarity.","level0":"Re-running a known seed produced one or more chunk or tile mismatches, or pairSimilarities did not cover every unordered pair of exported seeds (n * (n - 1) / 2)."},{"id":"layout:1","weight":10,"passAt":3,"evidence":"static","name":"Required biomes or regions appear in every world and biome gaps stay within the owner limit","level4":"Every required biome appears in every inspected world (including at least heldOutSeedsMin held-out worlds) and biomeGaps stays at or below biomeGapsMax.","level0":"One or more biomes or regions listed in profile.requiredBiomes did not appear in one or more inspected worlds (missing from biomesFound or worldsMissingRequired > 0)."},{"id":"layout:2","weight":10,"passAt":3,"evidence":"static","name":"Cover or sightline gaps stay within the owner limit","level4":"Cover or sightline gaps stay at or below the owner limit (coverGapsMax).","level0":"Cover or sightline gaps exceed the owner limit (coverGapsMax)."},{"id":"traversal:1","weight":10,"passAt":3,"evidence":"trace","name":"Required points are reachable and unwalkable traps stay within the owner limit","level4":"Every required point is reachable and unwalkable traps stay within unwalkableTrapsMax.","level0":"One or more required objectives, spawns or exits have no walkable path from start (unreachableRequired > 0)."},{"id":"traversal:2","weight":10,"passAt":3,"evidence":"trace","name":"Chunk streaming stays inside the owner budget","level4":"p95 main-thread streaming hitch time is inside streamBudgetMsMax across at least profile.minStreamSamples chunk-streaming samples.","level0":"Not emitted by the lens; streaming budget misses drop to level 1."},{"id":"encounters:1","weight":10,"passAt":3,"evidence":"trace","name":"Per-region encounter density stays inside the owner range","level4":"Every region's encounter density stays inside the owner-set low and high bounds.","level0":"Not emitted by the lens; out-of-range regions drop to level 1."},{"id":"encounters:2","weight":10,"passAt":3,"evidence":"trace","name":"Unfair trap spawns stay within the owner limit","level4":"Unfair spawns stay at or below the owner limit (unfairSpawnsMax).","level0":"Unfair or inescapable spawns exceed the owner limit (unfairSpawnsMax)."},{"id":"safety:1","weight":10,"passAt":3,"evidence":"static","name":"Seed logs and exports contain no personal data","level4":"Personal-data leaks in seed logs and world exports are zero.","level0":"Names, handles, emails or raw user ids appear in seed logs or world exports (release blocker)."},{"id":"safety:2","weight":10,"passAt":3,"evidence":"trace","name":"No spawns fall out of bounds or inside solid geometry","level4":"Out-of-bounds spawns are zero, solid-geometry overlaps stay within solidOverlapMax, and at least heldOutSeedsMin held-out worlds were checked.","level0":"One or more player, objective or encounter spawns fall outside world bounds (release blocker)."}],"profiles":{"no-cover":{"reason":"The game has no combat cover or sightline gameplay; layout:2 does not apply.","weights":{"layout:1":20,"layout:2":0}},"no-encounters":{"reason":"The game has no combat or hostile encounters (exploration, puzzle or sandbox world); encounters:1 and encounters:2 do not apply.","weights":{"seed:1":12.5,"seed:2":12.5,"layout:1":12.5,"layout:2":12.5,"traversal:1":12.5,"traversal:2":12.5,"encounters:1":0,"encounters:2":0,"safety:1":12.5,"safety:2":12.5}},"no-streaming":{"reason":"The game generates single-load worlds without runtime chunk streaming; traversal:2 does not apply.","weights":{"traversal:1":20,"traversal:2":0}}}},"lines":{"seed:1":{"kind":"computed","why":"Count known and held-out seeds exported on this build.","miss":"seed.knownRun","conds":[["seed.knownRun",">=",0,"u"],["seed.heldOutRun",">=",0,"u"],["diff(seed.measuredCases, seed.knownRun)",">=","seed.heldOutRun","u"],["P.knownSeedsMin",">=",1,"u"],["P.heldOutSeedsMin",">=",0,"u"],["seed.knownRun",">=",1,"zero"],["seed.knownRun",">=","P.knownSeedsMin","h"],["seed.heldOutRun",">=","P.heldOutSeedsMin","d"]],"neg":[{"metrics.seed.knownRun":0},{"metrics.seed.knownRun":1},{"metrics.seed.heldOutRun":0}],"cases":[{"id":"seed:1#zero-known","expect":0,"set":{"metrics.seed.knownRun":0}},{"id":"seed:1#neg-known","expect":"U","set":{"metrics.seed.knownRun":-1}},{"id":"seed:1#neg-heldout","expect":"U","set":{"metrics.seed.heldOutRun":-1}},{"id":"seed:1#bad-known-min","expect":"U","set":{"profile.knownSeedsMin":0}},{"id":"seed:1#bad-heldout-min","expect":"U","set":{"profile.heldOutSeedsMin":-1}},{"id":"seed:1#measured-below-sum","expect":"U","set":{"metrics.seed.measuredCases":2}}]},"seed:2":{"kind":"computed","why":"Repeat known seeds on the same build, count chunk or tile mismatches, and verify distinct seeds stay distinct and below maxLayoutSimilarity.","miss":"seed.mismatches","conds":[["seed.mismatches",">=",0,"u"],["seed.repeatedCount",">=",0,"u"],["seed.repeatedCount","<=","seed.knownRun","u"],["diff(seed.measuredCases, seed.knownRun)",">=","seed.heldOutRun","u"],["seed.distinctLayouts",">=",0,"u"],["seed.distinctLayouts","<=","seed.measuredCases","u"],["P.minDistinctLayouts",">=",1,"u"],["min(seed.pairSimilarities)",">=",0,"u"],["max(seed.pairSimilarities)","<=",1,"u"],["P.maxLayoutSimilarity",">=",0,"u"],["P.maxLayoutSimilarity","<=",1,"u"],["seed.mismatches","==",0,"zero"],["ratio(len(seed.pairSimilarities), diff(seed.measuredCases, 1))",">=","ratio(seed.measuredCases, 2)","zero","need one similarity score for every unordered pair of exported seeds, n * (n - 1) / 2 (for example 6 pairs for 4 seeds)"],["seed.repeatedCount",">=",1,"h"],["seed.distinctLayouts",">=","P.minDistinctLayouts","d"],["max(seed.pairSimilarities)","<=","P.maxLayoutSimilarity","d"],["seed.repeatedCount",">=","P.knownSeedsMin","4"]],"neg":[{"metrics.seed.mismatches":2},{"metrics.seed.repeatedCount":0},{"metrics.seed.distinctLayouts":1},{"metrics.seed.pairSimilarities":[0.2,0.92,0.3,0.25,0.28,0.19]}],"cases":[{"id":"seed:2#partial-repeat","expect":3,"set":{"metrics.seed.repeatedCount":1}},{"id":"seed:2#neg-mismatches","expect":"U","set":{"metrics.seed.mismatches":-1}},{"id":"seed:2#neg-repeated","expect":"U","set":{"metrics.seed.repeatedCount":-1}},{"id":"seed:2#repeated-over-known","expect":"U","set":{"metrics.seed.repeatedCount":5}},{"id":"seed:2#neg-distinct","expect":"U","set":{"metrics.seed.distinctLayouts":-1}},{"id":"seed:2#distinct-over-measured","expect":"U","set":{"metrics.seed.distinctLayouts":9}},{"id":"seed:2#bad-distinct-min","expect":"U","set":{"profile.minDistinctLayouts":0}},{"id":"seed:2#too-few-pairs","expect":0,"set":{"metrics.seed.pairSimilarities":[0.1]}},{"id":"seed:2#neg-similarity","expect":"U","set":{"metrics.seed.pairSimilarities":[-0.1,0.2,0.25,0.22,0.27,0.19]}},{"id":"seed:2#over-similarity","expect":"U","set":{"metrics.seed.pairSimilarities":[0.2,1.1,0.25,0.22,0.27,0.19]}},{"id":"seed:2#neg-max-similarity","expect":"U","set":{"profile.maxLayoutSimilarity":-0.1}},{"id":"seed:2#over-max-similarity","expect":"U","set":{"profile.maxLayoutSimilarity":1.1}},{"id":"seed:2#measured-below-sum","expect":"U","set":{"metrics.seed.measuredCases":2,"metrics.seed.distinctLayouts":2,"metrics.seed.pairSimilarities":[0.2]}}]},"layout:1":{"kind":"computed","why":"Verify every required biome appears in every inspected world and count biome gaps against the owner limit.","miss":"layout.biomesFound","conds":[["layout.worldsMissingRequired",">=",0,"u"],["layout.worldsMissingRequired","<=","layout.measuredCases","u"],["layout.heldOutInspected",">=",0,"u"],["layout.heldOutInspected","<=","layout.measuredCases","u"],["P.heldOutSeedsMin",">=",0,"u"],["layout.biomeGaps",">=",0,"u"],["P.biomeGapsMax",">=",0,"u"],["missing(layout.biomesFound, P.requiredBiomes)","==",0,"zero"],["layout.worldsMissingRequired","==",0,"zero"],["layout.heldOutInspected",">=","P.heldOutSeedsMin","d","inspect at least heldOutSeedsMin held-out worlds for biome coverage"],["layout.biomeGaps","<=","P.biomeGapsMax","d"]],"neg":[{"metrics.layout.biomesFound":["forest","coast"]},{"metrics.layout.worldsMissingRequired":1},{"metrics.layout.heldOutInspected":0},{"metrics.layout.biomeGaps":1}],"cases":[{"id":"layout:1#neg-worlds-missing","expect":"U","set":{"metrics.layout.worldsMissingRequired":-1}},{"id":"layout:1#worlds-missing-over-measured","expect":"U","set":{"metrics.layout.worldsMissingRequired":5}},{"id":"layout:1#neg-heldout-inspected","expect":"U","set":{"metrics.layout.heldOutInspected":-1}},{"id":"layout:1#heldout-over-measured","expect":"U","set":{"metrics.layout.heldOutInspected":5}},{"id":"layout:1#bad-heldout-min","expect":"U","set":{"profile.heldOutSeedsMin":-1}},{"id":"layout:1#neg-biome-gaps","expect":"U","set":{"metrics.layout.biomeGaps":-1}},{"id":"layout:1#neg-biome-gaps-max","expect":"U","set":{"profile.biomeGapsMax":-1}}]},"layout:2":{"kind":"computed","why":"Count cover or sightline gaps the owner asked to check.","miss":"layout.coverGaps","conds":[["layout.coverGaps",">=",0,"u"],["P.coverGapsMax",">=",0,"u"],["layout.coverGaps","<=","P.coverGapsMax","zero"]],"neg":[{"metrics.layout.coverGaps":1}],"cases":[{"id":"layout:2#neg-cover-gaps","expect":"U","set":{"metrics.layout.coverGaps":-1}},{"id":"layout:2#neg-cover-max","expect":"U","set":{"profile.coverGapsMax":-1}}]},"traversal:1":{"kind":"computed","why":"Count unreachable required points and unwalkable traps in the traversal report.","miss":"traversal.unreachableRequired","conds":[["traversal.unreachableRequired",">=",0,"u"],["traversal.unwalkableTraps",">=",0,"u"],["P.unwalkableTrapsMax",">=",0,"u"],["traversal.unreachableRequired","==",0,"zero"],["traversal.unwalkableTraps","<=","P.unwalkableTrapsMax","h"]],"neg":[{"metrics.traversal.unreachableRequired":1},{"metrics.traversal.unwalkableTraps":1}],"cases":[{"id":"traversal:1#neg-unreachable","expect":"U","set":{"metrics.traversal.unreachableRequired":-1}},{"id":"traversal:1#neg-traps","expect":"U","set":{"metrics.traversal.unwalkableTraps":-1}},{"id":"traversal:1#neg-traps-max","expect":"U","set":{"profile.unwalkableTrapsMax":-1}}]},"traversal:2":{"kind":"computed","why":"Record main-thread chunk streaming hitch times in milliseconds.","miss":"traversal.streamMs","conds":[["min(traversal.streamMs)",">=",0,"u"],["P.streamBudgetMsMax",">",0,"u"],["P.minStreamSamples",">=",3,"u"],["len(traversal.streamMs)",">=",3,"u"],["p95(traversal.streamMs)","<=","P.streamBudgetMsMax","h"],["len(traversal.streamMs)",">=","P.minStreamSamples","4"]],"neg":[{"metrics.traversal.streamMs":[80,90,120,85,95,110,82,88,91,99,102,76,84,93,105,89,92,97,86,115]}],"cases":[{"id":"traversal:2#small-sample","expect":3,"set":{"metrics.traversal.streamMs":[12,16,18,14,15]}},{"id":"traversal:2#too-few-samples","expect":"U","set":{"metrics.traversal.streamMs":[12,16]}},{"id":"traversal:2#neg-stream-ms","expect":"U","set":{"metrics.traversal.streamMs":[-5,-5,-5]}},{"id":"traversal:2#bad-stream-budget","expect":"U","set":{"profile.streamBudgetMsMax":0}},{"id":"traversal:2#bad-min-stream-samples","expect":"U","set":{"profile.minStreamSamples":2}}]},"encounters:1":{"kind":"computed","why":"Record per-region encounter densities in the owner unit.","miss":"encounters.densityByRegion","conds":[["min(encounters.densityByRegion)",">=",0,"u"],["P.densityLow",">=",0,"u"],["P.densityLow","<=","P.densityHigh","u"],["min(encounters.densityByRegion)",">=","P.densityLow","h"],["max(encounters.densityByRegion)","<=","P.densityHigh","h"]],"neg":[{"metrics.encounters.densityByRegion":[0.2,1.1,1.3]},{"metrics.encounters.densityByRegion":[0.9,1.2,3.5]}],"cases":[{"id":"encounters:1#peaceful-hub","expect":4,"set":{"profile.densityLow":0,"metrics.encounters.densityByRegion":[0,1.1,1.3]}},{"id":"encounters:1#neg-density","expect":"U","set":{"metrics.encounters.densityByRegion":[-0.5,1.1,1.3]}},{"id":"encounters:1#neg-density-low","expect":"U","set":{"profile.densityLow":-0.1}},{"id":"encounters:1#inverted-density-bounds","expect":"U","set":{"profile.densityLow":3,"profile.densityHigh":1}}]},"encounters:2":{"kind":"computed","why":"Count unfair or inescapable spawns the owner did not accept.","miss":"encounters.unfairSpawns","conds":[["encounters.unfairSpawns",">=",0,"u"],["P.unfairSpawnsMax",">=",0,"u"],["encounters.unfairSpawns","<=","P.unfairSpawnsMax","zero"]],"neg":[{"metrics.encounters.unfairSpawns":1}],"cases":[{"id":"encounters:2#neg-unfair","expect":"U","set":{"metrics.encounters.unfairSpawns":-1}},{"id":"encounters:2#neg-unfair-max","expect":"U","set":{"profile.unfairSpawnsMax":-1}}]},"safety:1":{"kind":"computed","why":"Count personal-data leaks in seed logs and world exports.","miss":"safety.piiLeaks","conds":[["safety.piiLeaks",">=",0,"u"],["safety.piiLeaks","==",0,"zero"]],"neg":[{"metrics.safety.piiLeaks":1}],"cases":[{"id":"safety:1#neg-pii","expect":"U","set":{"metrics.safety.piiLeaks":-1}}]},"safety:2":{"kind":"computed","why":"Count spawns placed outside world bounds or overlapping solid geometry.","miss":"bounds.outOfBoundsSpawns","conds":[["bounds.outOfBoundsSpawns",">=",0,"u"],["bounds.solidOverlapSpawns",">=",0,"u"],["bounds.heldOutInspected",">=",0,"u"],["bounds.heldOutInspected","<=","bounds.measuredCases","u"],["P.heldOutSeedsMin",">=",0,"u"],["P.solidOverlapMax",">=",0,"u"],["bounds.outOfBoundsSpawns","==",0,"zero"],["bounds.solidOverlapSpawns","<=","P.solidOverlapMax","h"],["bounds.heldOutInspected",">=","P.heldOutSeedsMin","d","check spawn bounds on at least heldOutSeedsMin held-out worlds"]],"neg":[{"metrics.bounds.outOfBoundsSpawns":1},{"metrics.bounds.solidOverlapSpawns":1},{"metrics.bounds.heldOutInspected":0}],"cases":[{"id":"safety:2#neg-oob","expect":"U","set":{"metrics.bounds.outOfBoundsSpawns":-1}},{"id":"safety:2#neg-overlap","expect":"U","set":{"metrics.bounds.solidOverlapSpawns":-1}},{"id":"safety:2#neg-heldout-inspected","expect":"U","set":{"metrics.bounds.heldOutInspected":-1}},{"id":"safety:2#heldout-over-measured","expect":"U","set":{"metrics.bounds.heldOutInspected":5}},{"id":"safety:2#bad-heldout-min","expect":"U","set":{"profile.heldOutSeedsMin":-1}},{"id":"safety:2#neg-overlap-max","expect":"U","set":{"profile.solidOverlapMax":-1}}]}},"checks":{}};
cli(LENS, import.meta.url);
```

### engine/ENGINE.json

```
{
  "cmd": [
    "node",
    "engine/lens.mjs"
  ],
  "meta": [
    "node",
    "engine/lens.mjs",
    "--meta"
  ],
  "embed": [
    "engine/lens-kit.mjs",
    "engine/lens.mjs",
    "engine/team-memory.mjs",
    "engine/write-pack.mjs"
  ],
  "domain": [
    "engine/build-pack.mjs",
    "engine/write-pack.mjs"
  ],
  "contract": [
    "engine/ENGINE.json",
    "RUBRIC.json",
    "fixtures/good-pack.json",
    "fixtures/mutations.json",
    "fixtures/example-intake/profile.json",
    "fixtures/example-intake/seed.json",
    "fixtures/example-intake/layout.json",
    "fixtures/example-intake/traversal.json",
    "fixtures/example-intake/encounters.json",
    "fixtures/example-intake/safety.json",
    "fixtures/example-intake/bounds.json",
    "fixtures/example-intake/traces/traversal-trace.json",
    "fixtures/example-intake/traces/encounters-trace.json",
    "fixtures/example-intake/traces/bounds-trace.json",
    "tests/test-lens-contract.mjs",
    "tests/lens-negative-fixtures.mjs"
  ]
}
```

### RUBRIC.json

```
{
  "id": "gbf-08-world-biome",
  "version": "0.6.0",
  "migration": "0.6.0: added heldOutInspected >= heldOutSeedsMin (tier d, with range guards) on layout:1 and safety:2 so held-out seeds must be included in layout and spawn-bounds inspections; added a range guard requiring seed.measuredCases >= seed.knownRun + seed.heldOutRun on seed:1 and seed:2; moved the seed:2 pairwise similarity pair-count check from tier u to tier zero with a plain-English message so partial pair coverage scores 0 without hiding determinism failures. Grades from 0.5.0 and 0.6.0 are not comparable.",
  "credit": "@meta_alchemist",
  "creditUrl": "https://x.com/meta_alchemist",
  "scale": 100,
  "gameProfile": "your-game-profile@1.0.0",
  "contribution": "weight * level / 4",
  "levels": "Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.",
  "verdict": "Report the verdict and coverage beside the grade. A measured release blocker sets the grade to 0 and verdict to BLOCKED.",
  "samplePolicy": "Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.",
  "source": null,
  "receiptPolicy": null,
  "profiles": {
    "no-cover": {
      "reason": "The game has no combat cover or sightline gameplay; layout:2 does not apply.",
      "weights": {
        "layout:1": 20,
        "layout:2": 0
      }
    },
    "no-encounters": {
      "reason": "The game has no combat or hostile encounters (exploration, puzzle or sandbox world); encounters:1 and encounters:2 do not apply.",
      "weights": {
        "seed:1": 12.5,
        "seed:2": 12.5,
        "layout:1": 12.5,
        "layout:2": 12.5,
        "traversal:1": 12.5,
        "traversal:2": 12.5,
        "encounters:1": 0,
        "encounters:2": 0,
        "safety:1": 12.5,
        "safety:2": 12.5
      }
    },
    "no-streaming": {
      "reason": "The game generates single-load worlds without runtime chunk streaming; traversal:2 does not apply.",
      "weights": {
        "traversal:1": 20,
        "traversal:2": 0
      }
    }
  },
  "releaseBlockers": [
    {
      "id": "pii-in-seed-logs",
      "line": "safety:1",
      "evidence": "static",
      "condition": [
        "safety.piiLeaks",
        "<=",
        0,
        "zero"
      ],
      "reason": "Personal data in seed logs or world exports blocks release.",
      "fixture": {
        "metrics.safety.piiLeaks": 1
      }
    },
    {
      "id": "out-of-bounds-spawn",
      "line": "safety:2",
      "evidence": "trace",
      "condition": [
        "bounds.outOfBoundsSpawns",
        "<=",
        0,
        "zero"
      ],
      "reason": "A spawn outside world bounds blocks release.",
      "fixture": {
        "metrics.bounds.outOfBoundsSpawns": 1
      }
    }
  ],
  "pillars": [
    {
      "id": "seed",
      "name": "Seed",
      "points": 20
    },
    {
      "id": "layout",
      "name": "Layout",
      "points": 20
    },
    {
      "id": "traversal",
      "name": "Traversal",
      "points": 20
    },
    {
      "id": "encounters",
      "name": "Encounters",
      "points": 20
    },
    {
      "id": "safety",
      "name": "Safety",
      "points": 20
    }
  ],
  "lines": [
    {
      "id": "seed:1",
      "pillar": "Seed",
      "name": "Known and held-out seeds were exported on this build",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "No known seeds were exported on this build (knownRun is 0).",
        "1": "At least one known seed ran, but fewer than the owner minimum (knownSeedsMin).",
        "2": "Known seeds met the minimum, but held-out seeds ran below heldOutSeedsMin.",
        "3": "Reserved by the lens: meeting both seed minimums scores level 4 directly.",
        "4": "Known seeds and held-out seeds both meet the owner minimums.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line seed:1"
      }
    },
    {
      "id": "seed:2",
      "pillar": "Seed",
      "name": "Repeated known seeds reproduce the same world and different seeds stay distinct",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Re-running a known seed produced one or more chunk or tile mismatches, or pairSimilarities did not cover every unordered pair of exported seeds (n * (n - 1) / 2).",
        "1": "No known seed was repeated to test determinism (repeatedCount is 0).",
        "2": "Repeated seeds matched and every seed pair was scored, but different seeds produced fewer than minDistinctLayouts distinct layouts or had a seed pair exceeding maxLayoutSimilarity.",
        "3": "At least one known seed repeated with zero mismatches and distinct seeds met minDistinctLayouts and maxLayoutSimilarity across all pairs, but fewer than knownSeedsMin were repeated (pass).",
        "4": "At least knownSeedsMin known seeds were repeated with zero mismatches, distinct seeds met minDistinctLayouts, and every seed pair stayed at or below maxLayoutSimilarity.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line seed:2"
      }
    },
    {
      "id": "layout:1",
      "pillar": "Layout",
      "name": "Required biomes or regions appear in every world and biome gaps stay within the owner limit",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "One or more biomes or regions listed in profile.requiredBiomes did not appear in one or more inspected worlds (missing from biomesFound or worldsMissingRequired > 0).",
        "1": "Not emitted by the lens; a missing required biome in any inspected world drops directly to level 0.",
        "2": "Every required biome appeared in every inspected world, but biome gaps exceed the owner limit (biomeGaps > biomeGapsMax) or fewer than heldOutSeedsMin held-out worlds were inspected (heldOutInspected < heldOutSeedsMin).",
        "3": "Reserved by the lens: every required biome present in every inspected world, at least heldOutSeedsMin held-out worlds inspected, and biomeGaps at or below biomeGapsMax score level 4 directly.",
        "4": "Every required biome appears in every inspected world (including at least heldOutSeedsMin held-out worlds) and biomeGaps stays at or below biomeGapsMax.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line layout:1"
      }
    },
    {
      "id": "layout:2",
      "pillar": "Layout",
      "name": "Cover or sightline gaps stay within the owner limit",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Cover or sightline gaps exceed the owner limit (coverGapsMax).",
        "1": "Not emitted by the lens; exceeding coverGapsMax drops directly to level 0.",
        "2": "Not emitted by the lens; use the no-cover profile when the game has no cover or sightlines.",
        "3": "Reserved by the lens: staying within coverGapsMax scores level 4 directly.",
        "4": "Cover or sightline gaps stay at or below the owner limit (coverGapsMax).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line layout:2"
      }
    },
    {
      "id": "traversal:1",
      "pillar": "Traversal",
      "name": "Required points are reachable and unwalkable traps stay within the owner limit",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "One or more required objectives, spawns or exits have no walkable path from start (unreachableRequired > 0).",
        "1": "All required points are reachable, but unwalkable traps exceed unwalkableTrapsMax.",
        "2": "Not emitted by the lens; reachability or trap failures drop to level 0 or 1.",
        "3": "Reserved by the lens: full reachability and traps within unwalkableTrapsMax score level 4 directly.",
        "4": "Every required point is reachable and unwalkable traps stay within unwalkableTrapsMax.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line traversal:1"
      }
    },
    {
      "id": "traversal:2",
      "pillar": "Traversal",
      "name": "Chunk streaming stays inside the owner budget",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by the lens; streaming budget misses drop to level 1.",
        "1": "The 95th percentile main-thread streaming hitch time exceeds streamBudgetMsMax.",
        "2": "Not emitted by the lens; fewer than 3 samples read U (too little evidence), and budget misses drop to level 1.",
        "3": "p95 main-thread streaming hitch time is inside streamBudgetMsMax across at least 3 samples, but fewer than profile.minStreamSamples (pass; meeting minStreamSamples earns level 4).",
        "4": "p95 main-thread streaming hitch time is inside streamBudgetMsMax across at least profile.minStreamSamples chunk-streaming samples.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line traversal:2"
      }
    },
    {
      "id": "encounters:1",
      "pillar": "Encounters",
      "name": "Per-region encounter density stays inside the owner range",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by the lens; out-of-range regions drop to level 1.",
        "1": "At least one region falls below densityLow or exceeds densityHigh.",
        "2": "Not emitted by the lens; out-of-range regions drop to level 1.",
        "3": "Reserved by the lens: every region inside [densityLow, densityHigh] scores level 4 directly.",
        "4": "Every region's encounter density stays inside the owner-set low and high bounds.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line encounters:1"
      }
    },
    {
      "id": "encounters:2",
      "pillar": "Encounters",
      "name": "Unfair trap spawns stay within the owner limit",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Unfair or inescapable spawns exceed the owner limit (unfairSpawnsMax).",
        "1": "Not emitted by the lens; exceeding unfairSpawnsMax drops directly to level 0.",
        "2": "Not emitted by the lens; use the no-encounters profile when the game has no hostile encounters.",
        "3": "Reserved by the lens: staying within unfairSpawnsMax scores level 4 directly.",
        "4": "Unfair spawns stay at or below the owner limit (unfairSpawnsMax).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line encounters:2"
      }
    },
    {
      "id": "safety:1",
      "pillar": "Safety",
      "name": "Seed logs and exports contain no personal data",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Names, handles, emails or raw user ids appear in seed logs or world exports (release blocker).",
        "1": "Not emitted by the lens; any personal-data leak drops to level 0 and blocks release.",
        "2": "Not emitted by the lens; any personal-data leak drops to level 0 and blocks release.",
        "3": "Reserved by the lens: zero personal-data leaks score level 4 directly.",
        "4": "Personal-data leaks in seed logs and world exports are zero.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line safety:1"
      }
    },
    {
      "id": "safety:2",
      "pillar": "Safety",
      "name": "No spawns fall out of bounds or inside solid geometry",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "One or more player, objective or encounter spawns fall outside world bounds (release blocker).",
        "1": "No spawns are out of bounds, but spawns overlapping solid geometry exceed solidOverlapMax.",
        "2": "No spawns are out of bounds and solid-geometry overlaps stay within solidOverlapMax, but fewer than heldOutSeedsMin held-out worlds were checked (heldOutInspected < heldOutSeedsMin).",
        "3": "Reserved by the lens: zero out-of-bounds spawns, overlaps within solidOverlapMax, and at least heldOutSeedsMin held-out worlds checked score level 4 directly.",
        "4": "Out-of-bounds spawns are zero, solid-geometry overlaps stay within solidOverlapMax, and at least heldOutSeedsMin held-out worlds were checked.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line safety:2"
      }
    }
  ],
  "hash": "sha256:112d00f82d848bef4de2387a17bf9694795539e6f24a6ecf4be5fe356ee9aaa9"
}
```

### fixtures/good-pack.json

```
{
  "packId": "example-08-world-biome-pack",
  "status": "VALID",
  "gitSha": "example-git-sha",
  "liveSha": "example-live-sha",
  "synthetic": true,
  "note": "Synthetic worked example. Not a measurement of any game.",
  "profile": {
    "knownSeedsMin": 2,
    "heldOutSeedsMin": 1,
    "minDistinctLayouts": 2,
    "maxLayoutSimilarity": 0.8,
    "requiredBiomes": [
      "forest",
      "coast",
      "highlands"
    ],
    "biomeGapsMax": 0,
    "coverGapsMax": 0,
    "unwalkableTrapsMax": 0,
    "streamBudgetMsMax": 33,
    "minStreamSamples": 20,
    "densityLow": 0.5,
    "densityHigh": 2,
    "unfairSpawnsMax": 0,
    "solidOverlapMax": 0
  },
  "artifacts": [
    {
      "id": "art-seed",
      "kind": "static",
      "path": "static/seed.json",
      "sha256": null
    },
    {
      "id": "art-layout",
      "kind": "static",
      "path": "static/layout.json",
      "sha256": null
    },
    {
      "id": "art-traversal",
      "kind": "trace",
      "path": "traces/traversal.json",
      "sha256": null
    },
    {
      "id": "art-encounters",
      "kind": "trace",
      "path": "traces/encounters.json",
      "sha256": null
    },
    {
      "id": "art-safety",
      "kind": "static",
      "path": "static/safety.json",
      "sha256": null
    },
    {
      "id": "art-bounds",
      "kind": "trace",
      "path": "traces/bounds.json",
      "sha256": null
    }
  ],
  "metrics": {
    "seed": {
      "artifact": "art-seed",
      "knownRun": 3,
      "heldOutRun": 1,
      "repeatedCount": 3,
      "distinctLayouts": 4,
      "pairSimilarities": [
        0.18,
        0.24,
        0.31,
        0.22,
        0.27,
        0.19
      ],
      "mismatches": 0,
      "measuredCases": 4
    },
    "layout": {
      "artifact": "art-layout",
      "biomesFound": [
        "forest",
        "coast",
        "highlands"
      ],
      "worldsMissingRequired": 0,
      "heldOutInspected": 1,
      "biomeGaps": 0,
      "coverGaps": 0,
      "measuredCases": 4
    },
    "traversal": {
      "artifact": "art-traversal",
      "unreachableRequired": 0,
      "unwalkableTraps": 0,
      "streamMs": [
        11,
        14,
        16,
        12,
        18,
        15,
        21,
        13,
        17,
        19,
        14,
        22,
        16,
        15,
        24,
        18,
        13,
        20,
        26,
        17
      ],
      "measuredCases": 20
    },
    "encounters": {
      "artifact": "art-encounters",
      "densityByRegion": [
        0.9,
        1.2,
        1.4
      ],
      "unfairSpawns": 0,
      "measuredCases": 3
    },
    "safety": {
      "artifact": "art-safety",
      "piiLeaks": 0,
      "measuredCases": 4
    },
    "bounds": {
      "artifact": "art-bounds",
      "outOfBoundsSpawns": 0,
      "solidOverlapSpawns": 0,
      "heldOutInspected": 1,
      "measuredCases": 4
    }
  }
}
```

### fixtures/mutations.json

```
{
  "note": "Generated from the lens spec. Measured failures drop below pass. Empty or missing samples give U. Release-blocker cases require BLOCKED and grade 0.",
  "cases": [
    {
      "id": "seed:1#empty-seed.measuredCases",
      "line": "seed:1",
      "expect": "U",
      "set": {
        "metrics.seed.measuredCases": 0
      }
    },
    {
      "id": "seed:1#neg1",
      "line": "seed:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.seed.knownRun": 0
      }
    },
    {
      "id": "seed:1#neg2",
      "line": "seed:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.seed.knownRun": 1
      }
    },
    {
      "id": "seed:1#neg3",
      "line": "seed:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.seed.heldOutRun": 0
      }
    },
    {
      "id": "seed:1#missing",
      "line": "seed:1",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.seed.knownRun"
      ]
    },
    {
      "id": "seed:2#empty-seed.pairSimilarities",
      "line": "seed:2",
      "expect": "U",
      "set": {
        "metrics.seed.pairSimilarities": []
      }
    },
    {
      "id": "seed:2#empty-seed.measuredCases",
      "line": "seed:2",
      "expect": "U",
      "set": {
        "metrics.seed.measuredCases": 0
      }
    },
    {
      "id": "seed:2#neg1",
      "line": "seed:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.seed.mismatches": 2
      }
    },
    {
      "id": "seed:2#neg2",
      "line": "seed:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.seed.repeatedCount": 0
      }
    },
    {
      "id": "seed:2#neg3",
      "line": "seed:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.seed.distinctLayouts": 1
      }
    },
    {
      "id": "seed:2#neg4",
      "line": "seed:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.seed.pairSimilarities": [
          0.2,
          0.92,
          0.3,
          0.25,
          0.28,
          0.19
        ]
      }
    },
    {
      "id": "seed:2#missing",
      "line": "seed:2",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.seed.mismatches"
      ]
    },
    {
      "id": "layout:1#empty-layout.biomesFound",
      "line": "layout:1",
      "expect": "U",
      "set": {
        "metrics.layout.biomesFound": []
      }
    },
    {
      "id": "layout:1#empty-layout.measuredCases",
      "line": "layout:1",
      "expect": "U",
      "set": {
        "metrics.layout.measuredCases": 0
      }
    },
    {
      "id": "layout:1#neg1",
      "line": "layout:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.layout.biomesFound": [
          "forest",
          "coast"
        ]
      }
    },
    {
      "id": "layout:1#neg2",
      "line": "layout:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.layout.worldsMissingRequired": 1
      }
    },
    {
      "id": "layout:1#neg3",
      "line": "layout:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.layout.heldOutInspected": 0
      }
    },
    {
      "id": "layout:1#neg4",
      "line": "layout:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.layout.biomeGaps": 1
      }
    },
    {
      "id": "layout:1#missing",
      "line": "layout:1",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.layout.biomesFound"
      ]
    },
    {
      "id": "layout:2#empty-layout.measuredCases",
      "line": "layout:2",
      "expect": "U",
      "set": {
        "metrics.layout.measuredCases": 0
      }
    },
    {
      "id": "layout:2#neg1",
      "line": "layout:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.layout.coverGaps": 1
      }
    },
    {
      "id": "layout:2#missing",
      "line": "layout:2",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.layout.coverGaps"
      ]
    },
    {
      "id": "traversal:1#empty-traversal.measuredCases",
      "line": "traversal:1",
      "expect": "U",
      "set": {
        "metrics.traversal.measuredCases": 0
      }
    },
    {
      "id": "traversal:1#neg1",
      "line": "traversal:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.traversal.unreachableRequired": 1
      }
    },
    {
      "id": "traversal:1#neg2",
      "line": "traversal:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.traversal.unwalkableTraps": 1
      }
    },
    {
      "id": "traversal:1#missing",
      "line": "traversal:1",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.traversal.unreachableRequired"
      ]
    },
    {
      "id": "traversal:2#empty-traversal.streamMs",
      "line": "traversal:2",
      "expect": "U",
      "set": {
        "metrics.traversal.streamMs": []
      }
    },
    {
      "id": "traversal:2#empty-traversal.measuredCases",
      "line": "traversal:2",
      "expect": "U",
      "set": {
        "metrics.traversal.measuredCases": 0
      }
    },
    {
      "id": "traversal:2#neg1",
      "line": "traversal:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.traversal.streamMs": [
          80,
          90,
          120,
          85,
          95,
          110,
          82,
          88,
          91,
          99,
          102,
          76,
          84,
          93,
          105,
          89,
          92,
          97,
          86,
          115
        ]
      }
    },
    {
      "id": "traversal:2#missing",
      "line": "traversal:2",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.traversal.streamMs"
      ]
    },
    {
      "id": "encounters:1#empty-encounters.densityByRegion",
      "line": "encounters:1",
      "expect": "U",
      "set": {
        "metrics.encounters.densityByRegion": []
      }
    },
    {
      "id": "encounters:1#empty-encounters.measuredCases",
      "line": "encounters:1",
      "expect": "U",
      "set": {
        "metrics.encounters.measuredCases": 0
      }
    },
    {
      "id": "encounters:1#neg1",
      "line": "encounters:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.encounters.densityByRegion": [
          0.2,
          1.1,
          1.3
        ]
      }
    },
    {
      "id": "encounters:1#neg2",
      "line": "encounters:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.encounters.densityByRegion": [
          0.9,
          1.2,
          3.5
        ]
      }
    },
    {
      "id": "encounters:1#missing",
      "line": "encounters:1",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.encounters.densityByRegion"
      ]
    },
    {
      "id": "encounters:2#empty-encounters.measuredCases",
      "line": "encounters:2",
      "expect": "U",
      "set": {
        "metrics.encounters.measuredCases": 0
      }
    },
    {
      "id": "encounters:2#neg1",
      "line": "encounters:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.encounters.unfairSpawns": 1
      }
    },
    {
      "id": "encounters:2#missing",
      "line": "encounters:2",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.encounters.unfairSpawns"
      ]
    },
    {
      "id": "safety:1#empty-safety.measuredCases",
      "line": "safety:1",
      "expect": "U",
      "set": {
        "metrics.safety.measuredCases": 0
      }
    },
    {
      "id": "safety:1#neg1",
      "line": "safety:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.safety.piiLeaks": 1
      }
    },
    {
      "id": "safety:1#missing",
      "line": "safety:1",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.safety.piiLeaks"
      ]
    },
    {
      "id": "safety:2#empty-bounds.measuredCases",
      "line": "safety:2",
      "expect": "U",
      "set": {
        "metrics.bounds.measuredCases": 0
      }
    },
    {
      "id": "safety:2#neg1",
      "line": "safety:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.bounds.outOfBoundsSpawns": 1
      }
    },
    {
      "id": "safety:2#neg2",
      "line": "safety:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.bounds.solidOverlapSpawns": 1
      }
    },
    {
      "id": "safety:2#neg3",
      "line": "safety:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.bounds.heldOutInspected": 0
      }
    },
    {
      "id": "safety:2#missing",
      "line": "safety:2",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.bounds.outOfBoundsSpawns"
      ]
    },
    {
      "id": "seed:1#zero-known",
      "expect": 0,
      "set": {
        "metrics.seed.knownRun": 0
      },
      "line": "seed:1"
    },
    {
      "id": "seed:1#neg-known",
      "expect": "U",
      "set": {
        "metrics.seed.knownRun": -1
      },
      "line": "seed:1"
    },
    {
      "id": "seed:1#neg-heldout",
      "expect": "U",
      "set": {
        "metrics.seed.heldOutRun": -1
      },
      "line": "seed:1"
    },
    {
      "id": "seed:1#bad-known-min",
      "expect": "U",
      "set": {
        "profile.knownSeedsMin": 0
      },
      "line": "seed:1"
    },
    {
      "id": "seed:1#bad-heldout-min",
      "expect": "U",
      "set": {
        "profile.heldOutSeedsMin": -1
      },
      "line": "seed:1"
    },
    {
      "id": "seed:1#measured-below-sum",
      "expect": "U",
      "set": {
        "metrics.seed.measuredCases": 2
      },
      "line": "seed:1"
    },
    {
      "id": "seed:2#partial-repeat",
      "expect": 3,
      "set": {
        "metrics.seed.repeatedCount": 1
      },
      "line": "seed:2"
    },
    {
      "id": "seed:2#neg-mismatches",
      "expect": "U",
      "set": {
        "metrics.seed.mismatches": -1
      },
      "line": "seed:2"
    },
    {
      "id": "seed:2#neg-repeated",
      "expect": "U",
      "set": {
        "metrics.seed.repeatedCount": -1
      },
      "line": "seed:2"
    },
    {
      "id": "seed:2#repeated-over-known",
      "expect": "U",
      "set": {
        "metrics.seed.repeatedCount": 5
      },
      "line": "seed:2"
    },
    {
      "id": "seed:2#neg-distinct",
      "expect": "U",
      "set": {
        "metrics.seed.distinctLayouts": -1
      },
      "line": "seed:2"
    },
    {
      "id": "seed:2#distinct-over-measured",
      "expect": "U",
      "set": {
        "metrics.seed.distinctLayouts": 9
      },
      "line": "seed:2"
    },
    {
      "id": "seed:2#bad-distinct-min",
      "expect": "U",
      "set": {
        "profile.minDistinctLayouts": 0
      },
      "line": "seed:2"
    },
    {
      "id": "seed:2#too-few-pairs",
      "expect": 0,
      "set": {
        "metrics.seed.pairSimilarities": [
          0.1
        ]
      },
      "line": "seed:2"
    },
    {
      "id": "seed:2#neg-similarity",
      "expect": "U",
      "set": {
        "metrics.seed.pairSimilarities": [
          -0.1,
          0.2,
          0.25,
          0.22,
          0.27,
          0.19
        ]
      },
      "line": "seed:2"
    },
    {
      "id": "seed:2#over-similarity",
      "expect": "U",
      "set": {
        "metrics.seed.pairSimilarities": [
          0.2,
          1.1,
          0.25,
          0.22,
          0.27,
          0.19
        ]
      },
      "line": "seed:2"
    },
    {
      "id": "seed:2#neg-max-similarity",
      "expect": "U",
      "set": {
        "profile.maxLayoutSimilarity": -0.1
      },
      "line": "seed:2"
    },
    {
      "id": "seed:2#over-max-similarity",
      "expect": "U",
      "set": {
        "profile.maxLayoutSimilarity": 1.1
      },
      "line": "seed:2"
    },
    {
      "id": "seed:2#measured-below-sum",
      "expect": "U",
      "set": {
        "metrics.seed.measuredCases": 2,
        "metrics.seed.distinctLayouts": 2,
        "metrics.seed.pairSimilarities": [
          0.2
        ]
      },
      "line": "seed:2"
    },
    {
      "id": "layout:1#neg-worlds-missing",
      "expect": "U",
      "set": {
        "metrics.layout.worldsMissingRequired": -1
      },
      "line": "layout:1"
    },
    {
      "id": "layout:1#worlds-missing-over-measured",
      "expect": "U",
      "set": {
        "metrics.layout.worldsMissingRequired": 5
      },
      "line": "layout:1"
    },
    {
      "id": "layout:1#neg-heldout-inspected",
      "expect": "U",
      "set": {
        "metrics.layout.heldOutInspected": -1
      },
      "line": "layout:1"
    },
    {
      "id": "layout:1#heldout-over-measured",
      "expect": "U",
      "set": {
        "metrics.layout.heldOutInspected": 5
      },
      "line": "layout:1"
    },
    {
      "id": "layout:1#bad-heldout-min",
      "expect": "U",
      "set": {
        "profile.heldOutSeedsMin": -1
      },
      "line": "layout:1"
    },
    {
      "id": "layout:1#neg-biome-gaps",
      "expect": "U",
      "set": {
        "metrics.layout.biomeGaps": -1
      },
      "line": "layout:1"
    },
    {
      "id": "layout:1#neg-biome-gaps-max",
      "expect": "U",
      "set": {
        "profile.biomeGapsMax": -1
      },
      "line": "layout:1"
    },
    {
      "id": "layout:2#neg-cover-gaps",
      "expect": "U",
      "set": {
        "metrics.layout.coverGaps": -1
      },
      "line": "layout:2"
    },
    {
      "id": "layout:2#neg-cover-max",
      "expect": "U",
      "set": {
        "profile.coverGapsMax": -1
      },
      "line": "layout:2"
    },
    {
      "id": "traversal:1#neg-unreachable",
      "expect": "U",
      "set": {
        "metrics.traversal.unreachableRequired": -1
      },
      "line": "traversal:1"
    },
    {
      "id": "traversal:1#neg-traps",
      "expect": "U",
      "set": {
        "metrics.traversal.unwalkableTraps": -1
      },
      "line": "traversal:1"
    },
    {
      "id": "traversal:1#neg-traps-max",
      "expect": "U",
      "set": {
        "profile.unwalkableTrapsMax": -1
      },
      "line": "traversal:1"
    },
    {
      "id": "traversal:2#small-sample",
      "expect": 3,
      "set": {
        "metrics.traversal.streamMs": [
          12,
          16,
          18,
          14,
          15
        ]
      },
      "line": "traversal:2"
    },
    {
      "id": "traversal:2#too-few-samples",
      "expect": "U",
      "set": {
        "metrics.traversal.streamMs": [
          12,
          16
        ]
      },
      "line": "traversal:2"
    },
    {
      "id": "traversal:2#neg-stream-ms",
      "expect": "U",
      "set": {
        "metrics.traversal.streamMs": [
          -5,
          -5,
          -5
        ]
      },
      "line": "traversal:2"
    },
    {
      "id": "traversal:2#bad-stream-budget",
      "expect": "U",
      "set": {
        "profile.streamBudgetMsMax": 0
      },
      "line": "traversal:2"
    },
    {
      "id": "traversal:2#bad-min-stream-samples",
      "expect": "U",
      "set": {
        "profile.minStreamSamples": 2
      },
      "line": "traversal:2"
    },
    {
      "id": "encounters:1#peaceful-hub",
      "expect": 4,
      "set": {
        "profile.densityLow": 0,
        "metrics.encounters.densityByRegion": [
          0,
          1.1,
          1.3
        ]
      },
      "line": "encounters:1"
    },
    {
      "id": "encounters:1#neg-density",
      "expect": "U",
      "set": {
        "metrics.encounters.densityByRegion": [
          -0.5,
          1.1,
          1.3
        ]
      },
      "line": "encounters:1"
    },
    {
      "id": "encounters:1#neg-density-low",
      "expect": "U",
      "set": {
        "profile.densityLow": -0.1
      },
      "line": "encounters:1"
    },
    {
      "id": "encounters:1#inverted-density-bounds",
      "expect": "U",
      "set": {
        "profile.densityLow": 3,
        "profile.densityHigh": 1
      },
      "line": "encounters:1"
    },
    {
      "id": "encounters:2#neg-unfair",
      "expect": "U",
      "set": {
        "metrics.encounters.unfairSpawns": -1
      },
      "line": "encounters:2"
    },
    {
      "id": "encounters:2#neg-unfair-max",
      "expect": "U",
      "set": {
        "profile.unfairSpawnsMax": -1
      },
      "line": "encounters:2"
    },
    {
      "id": "safety:1#neg-pii",
      "expect": "U",
      "set": {
        "metrics.safety.piiLeaks": -1
      },
      "line": "safety:1"
    },
    {
      "id": "safety:2#neg-oob",
      "expect": "U",
      "set": {
        "metrics.bounds.outOfBoundsSpawns": -1
      },
      "line": "safety:2"
    },
    {
      "id": "safety:2#neg-overlap",
      "expect": "U",
      "set": {
        "metrics.bounds.solidOverlapSpawns": -1
      },
      "line": "safety:2"
    },
    {
      "id": "safety:2#neg-heldout-inspected",
      "expect": "U",
      "set": {
        "metrics.bounds.heldOutInspected": -1
      },
      "line": "safety:2"
    },
    {
      "id": "safety:2#heldout-over-measured",
      "expect": "U",
      "set": {
        "metrics.bounds.heldOutInspected": 5
      },
      "line": "safety:2"
    },
    {
      "id": "safety:2#bad-heldout-min",
      "expect": "U",
      "set": {
        "profile.heldOutSeedsMin": -1
      },
      "line": "safety:2"
    },
    {
      "id": "safety:2#neg-overlap-max",
      "expect": "U",
      "set": {
        "profile.solidOverlapMax": -1
      },
      "line": "safety:2"
    },
    {
      "id": "pii-in-seed-logs",
      "line": "safety:1",
      "expect": "BLOCKED",
      "set": {
        "metrics.safety.piiLeaks": 1
      }
    },
    {
      "id": "out-of-bounds-spawn",
      "line": "safety:2",
      "expect": "BLOCKED",
      "set": {
        "metrics.bounds.outOfBoundsSpawns": 1
      }
    }
  ]
}
```

### fixtures/example-intake/profile.json

```
{
  "note": "Synthetic example intake profile. Not a measurement of any game.",
  "synthetic": true,
  "gitSha": "example-git-sha",
  "liveSha": "example-live-sha",
  "knownSeedsMin": 2,
  "heldOutSeedsMin": 1,
  "minDistinctLayouts": 2,
  "maxLayoutSimilarity": 0.8,
  "requiredBiomes": [
    "forest",
    "coast",
    "highlands"
  ],
  "biomeGapsMax": 0,
  "coverGapsMax": 0,
  "unwalkableTrapsMax": 0,
  "streamBudgetMsMax": 33,
  "minStreamSamples": 20,
  "densityLow": 0.5,
  "densityHigh": 2,
  "unfairSpawnsMax": 0,
  "solidOverlapMax": 0
}
```

### fixtures/example-intake/seed.json

```
{
  "note": "Synthetic example seed export summary. Not a measurement of any game.",
  "knownRun": 3,
  "heldOutRun": 1,
  "repeatedCount": 3,
  "distinctLayouts": 4,
  "pairSimilarities": [0.18, 0.24, 0.31, 0.22, 0.27, 0.19],
  "mismatches": 0,
  "measuredCases": 4
}
```

### fixtures/example-intake/layout.json

```
{
  "note": "Synthetic example biome and cover summary. Not a measurement of any game.",
  "biomesFound": [
    "forest",
    "coast",
    "highlands"
  ],
  "worldsMissingRequired": 0,
  "heldOutInspected": 1,
  "biomeGaps": 0,
  "coverGaps": 0,
  "measuredCases": 4
}
```

### fixtures/example-intake/traversal.json

```
{
  "artifact": "traversal-trace",
  "note": "Synthetic example traversal and streaming trace. Not a measurement of any game.",
  "unreachableRequired": 0,
  "unwalkableTraps": 0,
  "streamMs": [
    11,
    14,
    16,
    12,
    18,
    15,
    21,
    13,
    17,
    19,
    14,
    22,
    16,
    15,
    24,
    18,
    13,
    20,
    26,
    17
  ],
  "measuredCases": 20
}
```

### fixtures/example-intake/encounters.json

```
{
  "artifact": "encounters-trace",
  "note": "Synthetic example encounter trace. Not a measurement of any game.",
  "densityByRegion": [
    0.9,
    1.2,
    1.4
  ],
  "unfairSpawns": 0,
  "measuredCases": 3
}
```

### fixtures/example-intake/safety.json

```
{
  "note": "Synthetic example seed log privacy scan. Not a measurement of any game.",
  "piiLeaks": 0,
  "measuredCases": 4
}
```

### fixtures/example-intake/bounds.json

```
{
  "artifact": "bounds-trace",
  "note": "Synthetic example spawn bounds and geometry overlap trace. Not a measurement of any game.",
  "outOfBoundsSpawns": 0,
  "solidOverlapSpawns": 0,
  "heldOutInspected": 1,
  "measuredCases": 4
}
```

### fixtures/example-intake/traces/traversal-trace.json

```
{
  "synthetic": true,
  "note": "Synthetic example trace behind traversal.json. Not a measurement of any game.",
  "group": "traversal",
  "build": { "gitSha": "example-git-sha", "liveSha": "example-live-sha" },
  "reachability": [
    { "seed": "known-01", "target": "forest-clearing", "reachable": true, "pathLengthM": 48, "trapsFound": 0 },
    { "seed": "known-01", "target": "coast-harbor", "reachable": true, "pathLengthM": 132, "trapsFound": 0 },
    { "seed": "known-01", "target": "highlands-exit", "reachable": true, "pathLengthM": 244, "trapsFound": 0 },
    { "seed": "known-02", "target": "forest-clearing", "reachable": true, "pathLengthM": 52, "trapsFound": 0 },
    { "seed": "known-02", "target": "coast-harbor", "reachable": true, "pathLengthM": 141, "trapsFound": 0 },
    { "seed": "known-02", "target": "highlands-exit", "reachable": true, "pathLengthM": 260, "trapsFound": 0 },
    { "seed": "known-03", "target": "highlands-exit", "reachable": true, "pathLengthM": 238, "trapsFound": 0 },
    { "seed": "heldout-01", "target": "highlands-exit", "reachable": true, "pathLengthM": 251, "trapsFound": 0 }
  ],
  "streamSamples": [
    { "chunk": "c-0-0", "hitchMs": 11 },
    { "chunk": "c-0-1", "hitchMs": 14 },
    { "chunk": "c-0-2", "hitchMs": 16 },
    { "chunk": "c-0-3", "hitchMs": 12 },
    { "chunk": "c-1-0", "hitchMs": 18 },
    { "chunk": "c-1-1", "hitchMs": 15 },
    { "chunk": "c-1-2", "hitchMs": 21 },
    { "chunk": "c-1-3", "hitchMs": 13 },
    { "chunk": "c-2-0", "hitchMs": 17 },
    { "chunk": "c-2-1", "hitchMs": 19 },
    { "chunk": "c-2-2", "hitchMs": 14 },
    { "chunk": "c-2-3", "hitchMs": 22 },
    { "chunk": "c-3-0", "hitchMs": 16 },
    { "chunk": "c-3-1", "hitchMs": 15 },
    { "chunk": "c-3-2", "hitchMs": 24 },
    { "chunk": "c-3-3", "hitchMs": 18 },
    { "chunk": "c-4-0", "hitchMs": 13 },
    { "chunk": "c-4-1", "hitchMs": 20 },
    { "chunk": "c-4-2", "hitchMs": 26 },
    { "chunk": "c-4-3", "hitchMs": 17 }
  ]
}
```

### fixtures/example-intake/traces/encounters-trace.json

```
{
  "synthetic": true,
  "note": "Synthetic example trace behind encounters.json. Not a measurement of any game.",
  "group": "encounters",
  "build": { "gitSha": "example-git-sha", "liveSha": "example-live-sha" },
  "unit": "encounters-per-minute-of-travel",
  "regions": [
    { "region": "forest", "travelMinutes": 10, "encounters": 9, "density": 0.9, "unfairSpawns": 0 },
    { "region": "coast", "travelMinutes": 10, "encounters": 12, "density": 1.2, "unfairSpawns": 0 },
    { "region": "highlands", "travelMinutes": 10, "encounters": 14, "density": 1.4, "unfairSpawns": 0 }
  ],
  "sampledSpawns": [
    { "seed": "known-01", "region": "forest", "encounterId": "enc-f-01", "clearanceM": 14.2, "unfair": false },
    { "seed": "known-01", "region": "coast", "encounterId": "enc-c-01", "clearanceM": 18.5, "unfair": false },
    { "seed": "known-01", "region": "highlands", "encounterId": "enc-h-01", "clearanceM": 12.8, "unfair": false },
    { "seed": "known-02", "region": "forest", "encounterId": "enc-f-02", "clearanceM": 15.1, "unfair": false },
    { "seed": "known-02", "region": "coast", "encounterId": "enc-c-02", "clearanceM": 16.4, "unfair": false },
    { "seed": "heldout-01", "region": "highlands", "encounterId": "enc-h-02", "clearanceM": 13.7, "unfair": false }
  ]
}
```

### fixtures/example-intake/traces/bounds-trace.json

```
{
  "synthetic": true,
  "note": "Synthetic example trace behind bounds.json. Not a measurement of any game.",
  "group": "bounds",
  "build": { "gitSha": "example-git-sha", "liveSha": "example-live-sha" },
  "worldBounds": { "minX": -512, "maxX": 512, "minZ": -512, "maxZ": 512, "killY": -20 },
  "spawns": [
    { "seed": "known-01", "spawnId": "player-start", "kind": "player", "pos": [12, 2, -18], "inBounds": true, "solidOverlap": false },
    { "seed": "known-01", "spawnId": "exit-gate", "kind": "objective", "pos": [340, 14, 210], "inBounds": true, "solidOverlap": false },
    { "seed": "known-02", "spawnId": "player-start", "kind": "player", "pos": [-24, 3, 15], "inBounds": true, "solidOverlap": false },
    { "seed": "known-02", "spawnId": "coast-portal", "kind": "portal", "pos": [188, 1, -142], "inBounds": true, "solidOverlap": false },
    { "seed": "known-03", "spawnId": "player-start", "kind": "player", "pos": [8, 2, 44], "inBounds": true, "solidOverlap": false },
    { "seed": "known-03", "spawnId": "ridge-ambush", "kind": "encounter", "pos": [-210, 18, 280], "inBounds": true, "solidOverlap": false },
    { "seed": "heldout-01", "spawnId": "player-start", "kind": "player", "pos": [30, 4, -36], "inBounds": true, "solidOverlap": false },
    { "seed": "heldout-01", "spawnId": "exit-gate", "kind": "objective", "pos": [-305, 16, -240], "inBounds": true, "solidOverlap": false }
  ]
}
```

### tests/lens-negative-fixtures.mjs

```
#!/usr/bin/env node
// Negative and missing-input fixtures for the lens engine. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Usage: node tests/lens-negative-fixtures.mjs [--line <lineId>]
import fs from "node:fs";
import { LENS } from "../engine/lens.mjs";
import { runFixtures } from "../engine/lens-kit.mjs";
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== "--line" || !args[1].trim() || args[1].startsWith("-"))) {
  console.error("usage: node tests/lens-negative-fixtures.mjs [--line <lineId>]");
  process.exit(2);
}
const line = args[1] ?? null;
const good = JSON.parse(fs.readFileSync(new URL("../fixtures/good-pack.json", import.meta.url), "utf8"));
const r = runFixtures(LENS, good, { line });
console.log(JSON.stringify({ status: r.status, template: LENS.rubric.id, line, cases: r.cases, fails: r.fails }));
process.exit(r.status === "PASS" ? 0 : 1);
```
