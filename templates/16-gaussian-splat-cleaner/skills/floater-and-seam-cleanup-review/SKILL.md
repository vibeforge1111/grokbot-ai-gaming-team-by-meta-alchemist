---
name: floater-and-seam-cleanup-review
description: "Use when reviewing a before and after splat cleanup for remaining floaters, injected-outlier detection, held-out view fidelity, seam breaks and source capture lineage."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Floater and seam cleanup review

Use this skill to fill `cleanup.json` and `continuity.json` from a before and after pair the owner supplies, and to write the local change list. This skill does not edit the splat itself.

## You need

- From `profile.json`: `floatersLeftMax`, `floaterK`, `floaterMult`, `fidelityMin`, `seamBreaksMax`, and `sourceSha256`. Stop and ask the owner if any of these is missing.
- The source capture (read only), the cleaned file, held-out camera view renders (camera views not used to tune cleanup), and the cleaner's report.

## Cleanup (`cleanup.json`, static)

1. Record `floatersLeft`: how many floaters or outliers remain in the cleaned file under the profile's `floaterK` and `floaterMult` outlier rule. Say which tool produced the count.
2. Run an injected-outlier probe check on a small representative surface patch from the cleaned splat with one or more planted distant outlier splats: record the 3D point array as `probePoints` (`[[x, y, z], ...]`) and the 0-based indices of the planted floaters as `injectedIndices`. The lens runs `injectedCaught(probePoints, injectedIndices)` using its kNN outlier detector to confirm the outlier check actually fires.
3. Measure held-out view fidelity (PSNR or SSIM against the untouched source capture on camera views held out from tuning) across at least three views and record the scores as `heldOutFidelity` (list of numbers). This catches aggressive over-cleaning that removes real surface detail.
4. Record `measuredCases`: how many held-out views or inspected regions stand behind these numbers (1 or more).

```json
{
  "floatersLeft": 0,
  "probePoints": [[0,0,0],[0.1,0,0],[0,0.1,0],[0,0,0.1],[0.1,0.1,0],[0.1,0,0.1],[0,0.1,0.1],[0.1,0.1,0.1],[50,50,50]],
  "injectedIndices": [8],
  "heldOutFidelity": [28.4, 29.1, 27.8, 28.9],
  "measuredCases": 4
}
```

The values above are a synthetic example.

## Continuity (`continuity.json`, static)

1. Record `seamBreaks`: how many visible seams or surface breaks remain after cleanup.
2. Record `sourceSha256`: the 64-character hex SHA-256 digest of the source capture recorded in the cleaned asset's lineage metadata. The lens compares it directly against `profile.sourceSha256`.
3. Record `measuredCases`: how many seams or regions were inspected (1 or more).

```json
{
  "seamBreaks": 0,
  "sourceSha256": "1111111111111111111111111111111111111111111111111111111111111111",
  "measuredCases": 4
}
```

The values above are a synthetic example.

## Change list

When the cleaned capture is integrated into a game build, write a local change list to `.grokbot-team/artifacts/change-list/<UTC date>-splat-cleanup.json` with one item per cleanup change: `change` (what was removed or repaired, citing the source and cleaned capture ids), `area` (the scene or region), `buildFrom` (the game build commit before the cleaned capture was swapped in), `buildTo` (the game build commit after the cleaned capture was swapped in), and `verified` (true when held-out fidelity and seam checks passed).

## Output

- `cleanup.json` and `continuity.json` for the intake folder.
- Local `change-list` file (when integrated into a build) and one local ticket draft per measured finding.

## Stop when

- There is no cleaned file yet, no untouched source capture to compare against, or no held-out view fidelity measurements. Leave the missing file out so its lines read U.
- A step would write to the original source capture. Never overwrite it.

There is no bundled cleaner here.
