---
name: floater-and-seam-cleanup-review
description: "Use when reviewing a before and after splat cleanup for remaining floaters, outliers, and seam breaks."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Floater and seam cleanup review

Use this skill to fill `cleanup.json` and `continuity.json` from a before and after pair the owner supplies, and to write the change list. This skill does not edit the splat itself.

## You need

- `floatersLeftMax` and `seamBreaksMax` in the profile, and the owner's floater rule in plain words. Stop and ask the owner if one is missing.
- The source capture (read only), the cleaned file, and the cleaner's report.

## Cleanup (`cleanup.json`, static)

1. Record `floatersLeft`: how many floaters or outliers remain in the cleaned file under the owner's rule. Use the cleaner's own count when it has one, and say which tool gave it.
2. Record `beforeAfterReviewed`: true only when a person looked at the before and after files side by side from at least two viewpoints.
3. Record `measuredCases`: how many viewpoints or regions were reviewed.

## Continuity (`continuity.json`, static)

1. Record `seamBreaks`: how many seams or surface breaks the cleanup left.
2. Record `sameCapture`: true only when the cleaned file comes from the same capture as the source. Check the capture id in both files, or the hash of the source file recorded before cleanup started.
3. Record `measuredCases`: how many seams or regions you checked.

```json
{ "seamBreaks": 0, "sameCapture": true, "measuredCases": 2 }
```

The values above are a synthetic example.

## Change list

Write a change list to `.grokbot-team/artifacts/change-list/` with one item per cleanup change: `change` (what was removed or repaired), `area` (the region), `buildFrom` (the source capture id), `buildTo` (the cleaned file id), and `verified` (true when the before and after review confirmed it).

## Output

Two files for the intake folder, the change list, and one local ticket draft per measured finding. This rubric does not score how much detail the cleanup removed from good surfaces. If the owner has a fidelity score for views kept back from the cleanup, quote it in the report.

## Stop when

- There is no cleaned file yet, or no source to compare it with. Leave the files out so the lines read U.
- A step would write to the source capture. Never overwrite it.

There is no bundled cleaner here.
