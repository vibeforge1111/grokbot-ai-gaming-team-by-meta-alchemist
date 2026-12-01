---
name: gpu-budget-and-shader-safety
description: "Use when checking GPU time and memory budgets, pack identity, and whether shader sources or logs leak secrets."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# GPU budget and shader safety

Use this skill to fill `budget.json`, `safety.json` and `identity.json`.

## You need

- `gpuP95MsMax` and `memoryMbMax` in the profile. Stop and ask the owner if one is missing.
- GPU timings from the owner's profiler, on the device and scene they named.

## Budget (`budget.json`, a trace)

1. Record `gpuMs`: a list of GPU times, in milliseconds per frame, for the passes that use the shaders under review. Keep the raw samples. The lens compares the 95th percentile with `gpuP95MsMax`. Three or more samples are needed for full marks on `budget:1`.
2. Record `memoryMb`: the memory the shaders and the textures and buffers they allocate hold, in megabytes, as the profiler reports it. Say in the report which tool gave the figure.
3. Record `measuredCases`: how many frames or captures the numbers come from.

```json
{ "gpuMs": [0.8, 0.9, 1.1, 1.0], "memoryMb": 128, "measuredCases": 4 }
```

The values above are a synthetic example.

## Safety (`safety.json`, static)

1. Scan shader sources and logs that will go into the pack for secrets or keys. Record the count as `secretLeaks`. It must be 0.
2. Record `measuredCases`: how many files you scanned.

## Identity (`identity.json`, static)

Record `gitShaPresent` and `liveShaPresent` (true when the pack names the commit the build was made from and the commit the running build reported), and `measuredCases` as 1.

## Output

Three files for the intake folder, plus one local ticket draft per measured finding.

## Stop when

- There are no GPU samples from the build being graded. Leave `budget.json` out so the lines read U.
- A source or log holds a secret you cannot remove. Keep it out of the pack and tell the owner.

This preview has no bundled GPU sampler.
