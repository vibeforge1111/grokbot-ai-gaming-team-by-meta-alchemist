---
name: shader-graph-and-compile-check
description: "Use when reading compile logs and pre-warm times for a shader graph, node material, or equivalent, on any engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Compile and pre-warm check

Use this skill to fill `compile.json` and `variants.json` from owner-supplied compile logs. TSL and WebGPU are supported paths. Other graphs and shader languages are welcome.

## You need

- `requiredBackends`, `budgetDevice`, `prewarmMsMax`, `hitchMsThreshold`, `firstUseHitchesMax`, `requiredVariantsMin`, `variantsMax` and `variantBuildMinutesMax` in the intake folder's `profile.json`. Stop and ask the owner if one is missing.
- The compile log covering every required backend translation (for example both WGSL for `webgpu` and GLSL for `webgl2`), variant manifest, and pre-warm plus first-use hitch timings from the build being graded.

## Compile (`compile.json`, a trace)

1. Save the raw compile log under `traces/` (for example `traces/compile-log.txt`) and set `"artifact": "compile-log"` in `compile.json`. Without a cited file under `traces/`, `compile:1` and `compile:2` read U and the compile-failure blocker stays unmeasured.
2. Record `backendsCompiled`: list of backend names whose shader translations compiled in the log (spelled as in `profile.requiredBackends`, for example `["webgpu", "webgl2"]`). Missing any required backend drops `compile:1` to level 1.
3. Record `failures`: integer count of required shaders or materials that failed to compile on any required backend. Must be 0; any failure is a release blocker (verdict BLOCKED, grade 0).
4. Record `prewarmMs`: how long the pre-warm took, in milliseconds, on the device the owner named (checked against `prewarmMsMax`).
5. Record `firstUseHitches`: integer count of frames that exceeded `profile.hitchMsThreshold` (in milliseconds) on first use of each required shader during a scripted warm-up/gameplay pass (checked against `firstUseHitchesMax`; failing scores level 0).
6. Record `measuredCases`: integer count of shaders or materials the log covers (1 or more).

```json
{
  "artifact": "compile-log",
  "backendsCompiled": ["webgpu", "webgl2"],
  "failures": 0,
  "prewarmMs": 800,
  "firstUseHitches": 0,
  "measuredCases": 4
}
```

The values above are a synthetic example.

## Variants (`variants.json`, static)

1. Save the variant manifest under `static/` (for example `static/variants-manifest.txt`) and set `"artifact": "variants-manifest"` in `variants.json`.
2. Record `built`: how many required variants were actually built (checked against `requiredVariantsMin`).
3. Record `total`: total compiled shader variants across all permutations (checked against `variantsMax` to catch permutation explosion).
4. Record `buildMinutes`: shader compilation build time in minutes (checked against `variantBuildMinutesMax`).
5. Record `debugShipped`: how many debug variants are in the shipping bundle. Must be 0.
6. Record `measuredCases`: how many variants you checked.

```json
{
  "artifact": "variants-manifest",
  "built": 4,
  "total": 64,
  "buildMinutes": 1.5,
  "debugShipped": 0,
  "measuredCases": 4
}
```

The values above are a synthetic example.

## Output

`compile.json` and `variants.json` for the intake folder, plus one local ticket draft per measured finding.

## Stop when

- There is no compile log from the build being graded. Leave the file out so the lines read U.
- A log line would have to be guessed. Never invent one.

This preview has no bundled compiler.
