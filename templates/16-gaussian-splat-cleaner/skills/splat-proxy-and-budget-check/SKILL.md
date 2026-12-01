---
name: splat-proxy-and-budget-check
description: "Use when checking splat count or memory against a budget, and whether a walkable proxy or nav mesh is usable."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Splat proxy and budget check

Use this skill to fill `budget.json` and `navigation.json`.

## You need

- `splatCountMax` in the profile, and `holesMax` when a proxy is in scope. Stop and ask the owner if one is missing.
- The cleaned file, and the proxy or nav mesh when one was made.

## Budget (`budget.json`, static)

1. Record `splatCount`: the number of splats in the cleaned file, read from the file by a tool. The lens compares it with `splatCountMax`.
2. Record `measured`: true only when the count was read from the cleaned file, not estimated.
3. Record `measuredCases` as 1 for each cleaned file you counted.

```json
{ "splatCount": 1200000, "measured": true, "measuredCases": 1 }
```

The values above are a synthetic example. This rubric does not grade memory. If you have a memory figure, quote it in the report.

## Navigation (`navigation.json`, a trace)

1. Record `proxyPresent`: true only when a proxy or nav mesh was produced from the cleaned file and a person reviewed it.
2. Record `holes`: how many walkable holes the proxy has.
3. Record `measuredCases`: how many walk tests or proxy checks the numbers come from.

## Output

Two files for the intake folder, plus one local ticket draft per measured finding.

## Stop when

- A proxy is not in scope. Leave `navigation.json` out so those lines read U.
- The splat count would have to be estimated. Leave `budget.json` out.
