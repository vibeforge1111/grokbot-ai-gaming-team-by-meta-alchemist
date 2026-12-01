---
name: cross-backend-shader-parity-gate
description: "Use when comparing the same material or shader graph across two or more backends, such as WGSL and GLSL or WebGPU and a fallback."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Backend parity gate

Use this skill to fill `parity.json`.

## You need

- `requiredBackends` (list of backend names), `parityMethod` and `parityToleranceMax` in the intake folder's `profile.json`.
- The same scene, camera and frame rendered on each required backend from the build being graded.

## Parity (`parity.json`, static)

1. Confirm `parityMethod` (prefer a perceptual metric such as `flip-mean` or a share of pixels over a delta rather than single-pixel `max-channel-diff`, which is brittle across rasterization, derivative and sRGB differences) and `parityToleranceMax` in `profile.json` before comparing. If `parityMethod` is missing, `parity:2` reads U.
2. Record `backendsCompared` as a list of the exact backend names you compared (spelled as in `profile.requiredBackends`, for example `["webgpu", "webgl2"]`). The lens checks that every backend in `requiredBackends` appears in `backendsCompared`.
3. Record `maxDiff`: a list of the measured non-negative difference values under `parityMethod` for all **unaccepted** compared views. If the owner explicitly reviewed and accepted a known benign difference on a specific view (for example a minor silhouette rasterization edge), document that accepted view and rationale in your parity report and exclude it from `maxDiff` so it is not penalized. The lens checks `max(maxDiff) <= parityToleranceMax` (failing scores level 1).
4. Record `silentFallbacks`: integer count of times a backend dropped to a cheaper path without saying so in its log. Must be 0 (any silent fallback scores level 0).
5. Record `measuredCases`: integer count of views you compared (1 or more).

```json
{ "backendsCompared": ["webgpu", "webgl2"], "maxDiff": [0.012, 0.018], "silentFallbacks": 0, "measuredCases": 2 }
```

The values above are a synthetic example.

## Output

`parity.json` for the intake folder, plus one local ticket draft per mismatch or silent fallback.

## Stop when

- Only one backend is in scope. Leave `parity.json` out and ask the owner to approve the `single-backend` rubric profile before scoring so `parity:1` and `parity:2` read N/A. Do not invent a match.
- `parityToleranceMax` or `parityMethod` is missing from `profile.json`. Ask the owner first.
