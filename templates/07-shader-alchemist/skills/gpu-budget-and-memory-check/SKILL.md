---
name: gpu-budget-and-memory-check
description: "Use when checking GPU frame-time samples and shader memory usage against the owner's budgets."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# GPU budget and memory check

Use this skill to fill `budget.json`.

## You need

- `gpuP95MsMax`, `gpuP95SevereMsMax`, `minGpuSamples`, `memoryMbMax` and `memoryMbSevereMax` in `profile.json`. Stop and ask the owner if one is missing.
- GPU timings and memory figures from the owner's profiler, on the device and scene they named.

## Budget (`budget.json`, a trace)

1. Record `gpuMs`: a list of raw positive per-frame GPU pass times in milliseconds for the shaders under review (aim for at least 100 frames, such as 120 frames, so p95 is meaningful). Keep the raw samples. The lens checks:
   - `p95(gpuMs) <= gpuP95SevereMsMax` (severe overrun gives level 0)
   - `p95(gpuMs) <= gpuP95MsMax` (budget overrun gives level 1)
   - `len(gpuMs) >= minGpuSamples` (fewer samples caps the line at level 2, below pass)
2. Record `memoryMb`: the non-negative memory held by the shaders and their textures and buffers, in megabytes, as the profiler reports it. Checked against `memoryMbMax` (level 1) and `memoryMbSevereMax` (level 0). Name the profiler tool in your report.
3. Record `measuredCases`: integer count of profiler capture sessions the numbers rest on (at least 1). Save the raw GPU timing trace under `traces/` (for example `traces/gpu-profile.csv`) and cite its id in `"artifact"`.

```json
{ "artifact": "gpu-profile", "gpuMs": [0.92, 0.98, 1.12, 1.54, 1.01], "memoryMb": 128, "measuredCases": 4 }
```

The values above are a synthetic example.

## Output

`budget.json` for the intake folder, plus one local ticket draft per measured overrun.

## Stop when

- There are no GPU samples from the build being graded. Leave `budget.json` out so `budget:1` and `budget:2` read U.
- A timing or memory figure would have to be guessed. Never invent one.

This preview has no bundled GPU sampler.
