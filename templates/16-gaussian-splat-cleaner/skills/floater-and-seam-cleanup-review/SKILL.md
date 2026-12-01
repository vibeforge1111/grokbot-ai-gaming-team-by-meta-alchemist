---
name: floater-and-seam-cleanup-review
description: "Use when reviewing a before and after splat cleanup for remaining floaters, planted-floater recall, held-out ground-truth view fidelity, seam breaks and source capture lineage."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Floater and seam cleanup review

Use this skill to fill `cleanup.json` and `continuity.json` from a before and after pair the owner supplies, and to write the local change list. This skill does not edit the splat itself.

## You need

- From `profile.json`: `floatersLeftMax`, `floatersSevereMax`, `injectedRecallMin`, `fidelityMetric` (`"psnr"` or `"ssim"`), `fidelityMin`, `minSamples`, `seamBreaksMax`, `seamBreaksSevereMax`, and a 64-hex `sourceSha256`. Stop and ask the owner if any of these is missing.
- The untouched source capture (read only), the cleaned file, held-out ground-truth camera photos (test images withheld from training and cleanup tuning), and the cleaner's report (including a planted-floater test run on a copy of the capture).

## Cleanup (`cleanup.json`, static)

1. Record `floatersLeft`: how many floaters or outliers remain in the cleaned file under the owner's cleaner rule (0 or more). Name the tool and settings that produced the count in the report.
2. Test the owner's actual cleaner by planting known synthetic floaters into a working copy of the capture before cleanup, running the cleaner, and recording how many were planted (`injectedTotal`, 1 or more) and how many the cleaner removed (`injectedRemoved`, 0 to `injectedTotal`). The lens checks `injectedRemoved / injectedTotal >= injectedRecallMin`.
3. Render the cleaned splat from camera viewpoints matching held-out ground-truth photos (images withheld from training and cleanup tuning, never the noisy uncleaned splat itself) across at least `minSamples` views. Record the unit in `fidelityMetric` (`"psnr"` or `"ssim"`, matching `profile.fidelityMetric`) and the per-view scores in `heldOutFidelity` (list of non-negative numbers). This catches aggressive over-cleaning that removes real surface detail without penalizing legitimate floater removal.
4. Record `measuredCases`: how many held-out views or inspected regions stand behind these numbers (1 or more).

```json
{
  "floatersLeft": 0,
  "injectedTotal": 20,
  "injectedRemoved": 20,
  "fidelityMetric": "psnr",
  "heldOutFidelity": [28.4, 29.1, 27.8, 28.9],
  "measuredCases": 4
}
```

The values above are a synthetic example.

## Continuity (`continuity.json`, static)

1. Record `seamBreaks`: how many visible seams or surface breaks remain after cleanup (0 or more).
2. Record `sourceSha256`: the 64-character hexadecimal SHA-256 digest of the source capture recorded in the cleaned asset's lineage metadata. Reject any value that is not 64 hex characters. The lens compares it directly against `profile.sourceSha256`.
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
- Local `change-list` file (when integrated into a build) and one local ticket draft per measured finding (mapped to `spec/artifacts/ticket-draft.schema.json` as shown in `splat-cleaner-getting-started`).

## Stop when

- There is no cleaned file yet, no held-out ground-truth reference photos to measure fidelity against, or no planted-floater recall run. Leave the missing file out so its lines read U.
- `sourceSha256` is not a valid 64-hex SHA-256 digest or `fidelityMetric` disagrees with `profile.fidelityMetric`. Stop and ask the owner.
- A step would write to the original source capture. Never overwrite it.

There is no bundled cleaner here.
