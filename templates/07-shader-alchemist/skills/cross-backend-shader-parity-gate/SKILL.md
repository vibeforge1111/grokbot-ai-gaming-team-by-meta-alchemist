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

- `backendsMin`, `parityMethod` and `parityToleranceMax` in `profile.json`, and the owner's list of required backends.
- The same scene, camera and frame rendered on each required backend from the build being graded.

## Parity (`parity.json`, static)

1. Confirm `parityMethod` (for example `max-channel-diff` or a perceptual difference score) and `parityToleranceMax` in `profile.json` before comparing.
2. Record `backendsCompared` as a number: how many of the required backends you actually compared. Do not write a list here. The lens compares it with `backendsMin`.
3. Record `maxDiff`: a list of the measured difference values (one per compared view) under `parityMethod`. The lens checks `max(maxDiff) <= parityToleranceMax`.
4. Record `mismatches`: how many compared views went over `parityToleranceMax` and were not already accepted by the owner. Must be 0.
5. Record `silentFallbacks`: how many times a backend dropped to a cheaper path without saying so in its log. Must be 0 (any silent fallback scores level 0).
6. Record `measuredCases`: how many views you compared.

```json
{ "backendsCompared": 2, "maxDiff": [0.005, 0.008], "mismatches": 0, "silentFallbacks": 0, "measuredCases": 2 }
```

The values above are a synthetic example.

## Output

`parity.json` for the intake folder, plus one local ticket draft per mismatch or silent fallback.

## Stop when

- Only one backend is in scope. Leave `parity.json` out and ask the owner to approve the `single-backend` rubric profile before scoring so `parity:1` and `parity:2` read N/A. Do not invent a match.
- `parityToleranceMax` or `parityMethod` is missing from `profile.json`. Ask the owner first.
