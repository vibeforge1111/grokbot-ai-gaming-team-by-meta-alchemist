---
name: traversal-and-cover-audit
description: "Use when checking navmesh or walkable routes, cover or sightlines, and chunk streaming cost on a generated world."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Traversal and cover audit

Use this skill to fill `layout.json` and `traversal.json`, and to write the layout brief other templates read.

## You need

- `coverGapsMax`, `unwalkableTrapsMax` and `streamBudgetMsMax` in the profile, and the owner's list of required biomes or regions. Stop and ask the owner if one is missing.
- A nav or walkability report, a cover or sightline report, and chunk streaming timings from a generated world on the build being graded.

## Layout (`layout.json`, static)

1. Record `biomeGaps`: how many required biomes or regions are missing from the generated worlds you checked. It must be 0.
2. Record `coverGaps`: how many cover or sightline gaps the owner cares about were found.
3. Record `measuredCases`: how many generated worlds you checked.

## Traversal (`traversal.json`, a trace)

1. Record `unwalkableTraps`: how many places a player can enter and not leave.
2. Record `streamMs`: a list of chunk load times, in milliseconds, one entry per chunk load. Keep the raw samples. The lens compares the 95th percentile with `streamBudgetMsMax`. Three or more samples are needed for full marks on `traversal:2`.
3. Record `measuredCases`: how many traversal runs the numbers come from.

```json
{ "unwalkableTraps": 0, "streamMs": [12, 16, 18, 14], "measuredCases": 4 }
```

The values above are a synthetic example.

## Layout brief

Write a layout brief to `.grokbot-team/artifacts/layout-brief/` so Prop and Rig (03) and Server Fairness (15) can read it. It has one item per region or biome you checked:

- `space`: the region or biome id.
- `purpose`: what the player does there.
- `routes`: the walkable routes through it.
- `landmarks`: what players use to find their way.
- `assetRequests`: props or tiles the region still needs.

Mark it synthetic when it comes from a worked example.

## Output

Two files for the intake folder, the layout brief, and one local ticket draft per measured finding.

## Stop when

- There is no report from the build being graded. Leave the file out so the lines read U.
- You cannot tell whether a route is walkable. Ask the owner what a walkable route means in this game.

There is no bundled navmesh tool here. Use the owner's exporter.
