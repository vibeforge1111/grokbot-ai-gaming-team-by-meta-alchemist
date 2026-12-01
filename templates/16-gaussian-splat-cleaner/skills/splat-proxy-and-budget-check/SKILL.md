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

Use this skill to fill `budget.json` (citing a viewer trace under `traces/`) and `navigation.json` (or omit `navigation.json` under `no-proxy`).

## You need

- From `profile.json`: `splatCountMax`, `memoryMbMax`, `frameBudgetMs`, `budgetSevereMultiplier`, and `minFrameSamples`, plus `holesMax`, `holesSevereMax`, `walkPassShareMin`, and `walkPassSevereMin` unless `"rubricProfile": "no-proxy"` is set. Stop and ask the owner if a needed threshold is missing.
- The cleaned splat asset, a fixed-camera-path viewer trace saved under `traces/` (for example `traces/viewer-budget-trace.csv`) on the target device, and the collision proxy or nav mesh walk-test trace under `traces/` when a proxy is in scope.

## Budget (`budget.json`, a trace)

1. Save the target-device viewer trace under `traces/` (for example `traces/viewer-budget-trace.csv`) and cite its id (filename without extension) in `"artifact"`. Because `budget:1` and `budget:2` read trace evidence, this real viewer capture also satisfies the producer receipt under `no-proxy`.
2. Record `splatCount`: the exact non-negative count of splats read from the cleaned file by the viewer or asset tool (never estimated).
3. Record `memoryMb`: the loaded memory footprint of the cleaned splat asset in megabytes (0 or more, reflecting spherical-harmonic degree and precision).
4. Record `frameMs`: a list of non-negative viewer frame production times in milliseconds captured along a fixed camera path on the target device while rendering the cleaned splat. Measure actual frame production time (CPU/GPU work per frame), not the display refresh interval; a 60 fps vsync cap hides real frame cost. Record at least `minFrameSamples` frames (suggested: 300 frames) for full marks on `budget:2`.
5. Record `measuredCases`: how many frames or viewer passes stand behind the measurements (1 or more).

```json
{
  "artifact": "viewer-budget-trace",
  "splatCount": 1200000,
  "memoryMb": 148,
  "frameMs": [9.8, 10.4, 11.1, 10.6, 11.4],
  "measuredCases": 300
}
```

The values above are a synthetic example (a real capture holds at least `minFrameSamples` frame entries in `frameMs`, as shown in `fixtures/good-pack.json` and, in a repository checkout, `fixtures/example-intake/budget.json`).

## Navigation (`navigation.json`, a trace)

If the capture is a non-walkable backdrop and `"rubricProfile": "no-proxy"` is set in `profile.json`, leave `navigation.json` out of the intake folder (`navigation:1` and `navigation:2` read N/A cleanly, and the viewer trace cited by `budget.json` satisfies the producer receipt).

When a walkable proxy IS in scope:
1. Save the walk-test log under `traces/` (for example `traces/navigation-trace.json`) and cite its id in `"artifact"`.
2. Record `holes`: how many walkable holes a player can fall through or snag on in the collision proxy or nav mesh (0 or more).
3. Record `walkTestsRun`: total number of walk-test routes or collider checks executed on the proxy (must be 1 or more; 0 reads U).
4. Record `walkTestsPassed`: how many of those walk tests completed without falling through, snagging or blocking (0 to `walkTestsRun`; any value above `walkTestsRun` makes `navigation:2` read U).
5. Record `measuredCases`: match `walkTestsRun` (1 or more).

```json
{ "artifact": "navigation-trace", "holes": 0, "walkTestsRun": 20, "walkTestsPassed": 20, "measuredCases": 20 }
```

The values above are a synthetic example.

## Output

- Raw viewer trace under `traces/` plus `budget.json`, and when a proxy is in scope, raw walk-test trace under `traces/` plus `navigation.json`.
- One local ticket draft per measured finding (mapped to `spec/artifacts/ticket-draft.schema.json`).

## Stop when

- Splat count, memory or frame production time would have to be estimated instead of measured on the cleaned file and target device. Leave `budget.json` out so those lines read U.
- A proxy is in scope but no walk tests have run yet. Leave `navigation.json` out so `navigation:1` and `navigation:2` read U.
