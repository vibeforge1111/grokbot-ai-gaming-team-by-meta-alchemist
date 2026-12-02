---
name: traversal-and-cover-audit
description: "Use when checking required biomes, cover or sightlines, reachability, unwalkable traps, and chunk streaming cost on a generated world."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Traversal and cover audit

Use this skill to fill `layout.json` and `traversal.json`, and to write the layout brief other templates read.

## You need

- `requiredBiomes`, `heldOutSeedsMin`, `biomeGapsMax`, `unwalkableTrapsMax`, and (unless `no-cover` is approved) `coverGapsMax` and (unless `no-streaming` is approved) `streamBudgetMsMax` and `minStreamSamples` in `profile.json`. Stop and ask the owner if a needed key is missing.
- The owner's definitions of a biome gap (adjacency, transition width or minimum area), a cover or sightline gap (unless `no-cover` is approved), and a walkable route (capsule size, climb/jump rules, or navmesh connectivity).
- A navmesh or flood-fill reachability report, a biome and cover report, and chunk streaming timings from generated worlds on the build being graded.

## Step 1. Check for an incoming layout brief

Look for the newest `layout-brief` file in `.grokbot-team/artifacts/layout-brief/` whose `producer.id` is `gbf-11-environment-design` (skip files whose `producer.id` is `gbf-08-world-biome` so you do not cross-check against your own previous output). If present, use its `items[].space` list to cross-check `profile.requiredBiomes` and verify every route in `items[].routes` on the generated worlds, counting any unreachable brief route into `unreachableRequired` in `traversal.json`. If absent, write `ASSUMPTION: no layout-brief available` in your report and use only the owner's `profile.json` list and notes.

## Step 2. Layout (`layout.json`, static)

1. Record `biomesFound`: the list of biome or region ids actually generated across the inspected worlds. The lens checks `missing(layout.biomesFound, P.requiredBiomes) == 0`.
2. Check each inspected world individually against `profile.requiredBiomes`, and record `worldsMissingRequired`: how many inspected worlds missed one or more required biomes (cannot exceed `measuredCases`; must be 0). This prevents a union across seeds from hiding a world that dropped a required biome.
3. Record `heldOutInspected`: how many held-out worlds were included among the inspected worlds (cannot exceed `measuredCases`; must be at least `profile.heldOutSeedsMin` so held-out seeds are actually checked, not only exported).
4. Record `biomeGaps`: how many biome coverage, adjacency or transition gaps matching the owner's biome-gap definition were found across the inspected worlds (checked against `biomeGapsMax`).
5. Unless the owner approved the `no-cover` profile, record `coverGaps`: how many cover or sightline gaps matching the owner's cover-gap definition were found (checked against `coverGapsMax`).
6. Record `measuredCases`: how many generated worlds you checked.

```json
{ "biomesFound": ["forest", "coast", "highlands"], "worldsMissingRequired": 0, "heldOutInspected": 1, "biomeGaps": 0, "coverGaps": 0, "measuredCases": 4 }
```

The values above are a synthetic example.

## Step 3. Traversal (`traversal.json`, trace)

1. Save the raw traversal and chunk-streaming trace export under `traces/` in the intake folder (for example `traces/traversal-trace.json`) and cite its id in `"artifact"` inside `traversal.json`, so `traversal:1` and `traversal:2` receive trace evidence instead of reading U.
2. Run the owner's navmesh path check or flood fill from the start/spawn point to every required objective, exit, spawn point and (when an incoming `layout-brief` was found) every required brief route across the inspected worlds. Record the count of unreachable required points or brief routes as `unreachableRequired` (it must be 0).
3. Record `unwalkableTraps`: how many places a player can enter and not leave (pits, one-way dead ends, broken nav links).
4. Unless the owner approved the `no-streaming` profile, record `streamMs`: a list of main-thread frame-time spikes in milliseconds while each chunk streams in (frame production time on the main thread during the chunk load, not background asynchronous load time and not display intervals hidden by a 60 fps cap). If the owner also tracks background async load time, keep it in a separate note field rather than `streamMs`. Keep the raw non-negative samples. The lens compares the 95th percentile with `streamBudgetMsMax`. Capture at least `profile.minStreamSamples` samples for level 4 (between 3 and `minStreamSamples - 1` samples within budget earn level 3; fewer than 3 samples read U as too little evidence).
5. Record `measuredCases`: how many traversal runs or chunk loads the numbers come from.

```json
{ "artifact": "traversal-trace", "unreachableRequired": 0, "unwalkableTraps": 0, "streamMs": [11, 14, 16, 12, 18, 15, 21, 13, 17, 19, 14, 22, 16, 15, 24, 18, 13, 20, 26, 17], "measuredCases": 20 }
```

The values above are a synthetic example.

## Step 4. Write the layout brief

Write a layout brief JSON to `.grokbot-team/artifacts/layout-brief/<UTC date>-world-layout.json` matching `spec/artifacts/layout-brief.schema.json` so Prop and Rig (03) and Server Fairness (15) can read it. See `fixtures/example-layout-brief.json` for a valid synthetic example. Each item has:

- `space`: the region or biome id.
- `purpose`: what the player does there.
- `routes`: the verified walkable routes through it.
- `landmarks`: what players use to find their way.
- `assetRequests`: props or tiles the region still needs.

Set `synthetic` to true for worked examples and false for real runs. Validate with `node ../../scripts/check-artifact.mjs <file>` from the template folder (or `node scripts/check-artifact.mjs <file>` from the repo root) when the kit repo is present.

## Output

`layout.json` and `traversal.json` for the intake folder, the `layout-brief` artifact, and one local ticket draft per measured finding.

## Stop when

- There is no report from the build being graded. Leave the missing file out so its lines read U.
- You cannot tell whether a route is walkable. Ask the owner what a walkable route means in this game.

There is no bundled navmesh tool here. Use the owner's exporter or flood fill.
