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

- `requiredBackends` (list of two or more backend names), `parityMethod`, `parityToleranceMax` and `acceptedViewsMax` in the intake folder's `profile.json`.
- The same scene, camera and frame rendered on each required backend from the build being graded, plus the runtime adapter and feature-level info for each capture.

## Parity (`parity.json`, static)

1. Confirm `parityMethod` (prefer a perceptual metric such as `flip-mean` or `pct-pixels-over-delta` rather than single-pixel `max-channel-diff`, which is brittle across rasterization, derivative and sRGB differences), `parityToleranceMax` and `acceptedViewsMax` in `profile.json` before comparing. If any of these is missing, or if `requiredBackends` has fewer than two backends, the parity lines read U.
2. Record `backendsCompared` as a list of the exact backend names you compared (spelled as in `profile.requiredBackends`, for example `["webgpu", "webgl2"]`). The lens checks that every backend in `requiredBackends` appears in `backendsCompared`.
3. Record `acceptedViews` and `maxDiff`:
   - `maxDiff`: a list containing the real measured non-negative difference under `parityMethod` for **every** compared view (one entry per view, so `len(maxDiff) == measuredCases`). Never enter a synthetic `[0]` placeholder: even when every compared view is explicitly accepted by the owner, record each view's actual measured diff in `maxDiff`.
   - `acceptedViews`: integer count of compared views whose known benign difference (for example a minor silhouette rasterization edge) the owner explicitly reviewed and accepted in your parity report. The lens checks `countGt(maxDiff, parityToleranceMax) <= acceptedViews` (failing scores level 1 if any unaccepted view exceeds tolerance) and `acceptedViews <= profile.acceptedViewsMax` (exceeding it drops `parity:2` to level 2, below pass, so a pack cannot waive all failing views).
4. Detect silent fallbacks and record `silentFallbacks`: for every capture, compare the requested backend, adapter name and feature level (for example WebGPU `adapter.info` and `device.features`, WebGL2 renderer string, or DX12/Vulkan/Metal feature tier) against what the runtime actually granted. Count every downgrade to a cheaper backend or feature tier that was not explicitly logged as a fallback. Must be 0 (any silent fallback scores level 0).
5. Record `measuredCases`: integer count of views you compared (1 or more, and at least `acceptedViews`). Save the parity report under `static/` (for example `static/parity-report.md`) and cite its id in `"artifact"`.

```json
{ "artifact": "parity-report", "backendsCompared": ["webgpu", "webgl2"], "maxDiff": [0.012, 0.018], "acceptedViews": 0, "silentFallbacks": 0, "measuredCases": 2 }
```

The values above are a synthetic example.

## Output

`parity.json` for the intake folder, plus one local ticket draft per mismatch or silent fallback.

## Stop when

- Only one backend is in scope. Leave `parity.json` out and ask the owner to approve the `single-backend` rubric profile before scoring so `parity:1` and `parity:2` read N/A. Do not invent a match.
- `parityToleranceMax` or `parityMethod` is missing from `profile.json`. Ask the owner first.
