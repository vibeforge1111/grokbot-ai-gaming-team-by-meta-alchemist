---
name: splat-proxy-and-budget-check
description: "Use when checking splat count, memory footprint and viewer frame production time against budgets, and verifying collision proxy holes and walk-test pass rates."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Splat proxy and budget check

Use this skill to fill `budget.json` and `navigation.json` (or configure the `no-proxy` path with a cleaner log under `traces/`).

## You need

- From `profile.json`: `splatCountMax`, `memoryMbMax`, `frameBudgetMs`, `budgetSevereMultiplier`, and `minSamples`, plus `holesMax`, `holesSevereMax`, and `walkPassShareMin` unless `"rubricProfile": "no-proxy"` is set. Stop and ask the owner if a needed threshold is missing.
- The cleaned splat asset, a memory and viewer frame-time capture on the target device, and the collision proxy or nav mesh walk-test log when a proxy is in scope.

## Budget (`budget.json`, static)

1. Record `splatCount`: the exact non-negative count of splats read from the cleaned file by a tool (never estimated).
2. Record `memoryMb`: the loaded memory footprint of the cleaned splat asset in megabytes (0 or more, reflecting spherical-harmonic degree and precision).
3. Record `frameMs`: a list of non-negative viewer frame production times in milliseconds captured on the target device while rendering the cleaned splat. Measure actual frame production time (CPU/GPU work per frame), not the display refresh interval; a 60 fps vsync cap hides real frame cost. At least `minSamples` samples are required for full marks on `budget:2`.
4. Record `measuredCases`: how many viewer runs or camera passes stand behind the measurements (1 or more).

```json
{
  "splatCount": 1200000,
  "memoryMb": 148,
  "frameMs": [9.8, 10.4, 11.1, 10.6, 11.4],
  "measuredCases": 5
}
```

The values above are a synthetic example.

## Navigation (`navigation.json`, a trace)

If the capture is a non-walkable backdrop and `"rubricProfile": "no-proxy"` is set in `profile.json`:
1. Leave `navigation.json` out of the intake folder (`navigation:1` and `navigation:2` will read N/A cleanly).
2. Put the cleaner's run log or a viewer capture log under `traces/` in the intake folder (for example `traces/cleaner-log.txt`), because `engine/build-pack.mjs` requires at least one capture or trace artifact to write a valid producer receipt.

When a walkable proxy IS in scope:
1. Record `holes`: how many walkable holes a player can fall through or snag on in the collision proxy or nav mesh (0 or more).
2. Record `walkTestsRun`: total number of walk-test routes or collider checks executed on the proxy (must be 1 or more; 0 reads U).
3. Record `walkTestsPassed`: how many of those walk tests completed without falling through, snagging or blocking (0 to `walkTestsRun`; any value above `walkTestsRun` makes `navigation:2` read U).
4. Record `measuredCases`: match `walkTestsRun` (1 or more).

```json
{ "holes": 0, "walkTestsRun": 20, "walkTestsPassed": 20, "measuredCases": 20 }
```

The values above are a synthetic example.

## Output

- `budget.json` and either `navigation.json` or a cleaner trace file under `traces/` for the intake folder.
- One local ticket draft per measured finding (mapped to `spec/artifacts/ticket-draft.schema.json`).

## Stop when

- Splat count, memory or frame production time would have to be estimated instead of measured on the cleaned file and target device. Leave `budget.json` out so those lines read U.
- A proxy is in scope but no walk tests have run yet. Leave `navigation.json` out so `navigation:1` and `navigation:2` read U.
