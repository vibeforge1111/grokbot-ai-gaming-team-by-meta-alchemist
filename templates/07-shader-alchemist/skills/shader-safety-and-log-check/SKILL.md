---
name: shader-safety-and-log-check
description: "Use when scanning shader sources and logs for secrets, verifying that logs match the declared live build, and checking shaders for unbounded-loop GPU hang hazards."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Shader safety and log integrity check

Use this skill to fill `safety.json` (feeding `safety:1` and `safety:2`).

## You need

- The shader sources, compile logs and GPU traces that will go into the intake folder.
- The `liveSha` declared in `profile.json`.

## Safety (`safety.json`, static)

1. Scan shader sources and logs for API keys, tokens, credentials or private hostnames. Record the integer count as `secretLeaks`. Must be 0; any non-zero count is a release blocker (verdict BLOCKED, grade 0).
2. Verify that the compile logs and GPU traces report the same build commit as `profile.liveSha`. Record `logMatchesLiveSha` as `true` only after verifying; set `false` if a log came from another build or disagrees.
3. Run static shader lint or review loops in custom shader nodes for dynamic or unbounded iteration that could hang the GPU driver (Timeout Detection and Recovery, TDR reset). Record the integer count of unbounded-loop hazards as `unboundedLoops`. Must be 0 (level 1 on fail).
4. Inspect shader math and captured frames for `NaN`/`Inf` propagation hazards (unguarded division by zero, `sqrt` or `pow` on negative inputs, `normalize` of zero-length vectors, or black-box/bloom-explosion pixels in HDR passes). Record the integer count of frames or shaders showing NaN/Inf propagation as `nanInfFrames`. Must be 0 (level 1 on fail).
5. Check reduced-precision (`half` / `mediump`) targets (such as mobile GPUs) for banding, UV drift, specular overflow or precision collapse in shader math. Record the integer count of confirmed reduced-precision artifacts as `precisionArtifacts`. Must be 0 (level 2 on fail).
6. Record `measuredCases`: integer count of shader files or logs you checked (at least 1).

```json
{ "secretLeaks": 0, "logMatchesLiveSha": true, "unboundedLoops": 0, "nanInfFrames": 0, "precisionArtifacts": 0, "measuredCases": 4 }
```

The values above are a synthetic example.

## Output

`safety.json` for the intake folder, plus one local ticket draft per measured finding.

## Stop when

- A source or log holds a secret you cannot remove. Keep it out of the pack and tell the owner immediately.
- Logs do not carry a build identifier to compare against `liveSha`. Leave `logMatchesLiveSha` out so `safety:2` reads U rather than guessing `true`.

Do not file issues, open pull requests, or send a report. The human reviews the local drafts.
