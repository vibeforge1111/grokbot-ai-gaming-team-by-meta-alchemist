---
name: frame-pacing-and-gpu-profiler
description: "Use when collecting frame-time samples on the primary device, and on any extra device the owner put in scope. GPU counters are optional."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Frame pacing and optional GPU notes

Use this skill to fill `performance.json` and the memory list in `stability.json`. The frame-time budget is the owner's. Never assume a target frame rate.

## You need

- `frameP95BudgetMs` and `requiredProfiles` in the profile, and `heapSlopeMax` when memory is in scope. Stop and ask the owner if one is missing.
- A sampler the owner already uses: a platform sampler, a browser performance trace, or an engine profiler.

## Frame times (`performance.json`, a trace)

1. On the primary device, play the core journey, including the busiest moment the owner names. Start sampling after loading has finished, and note the capture length, whether vertical sync was on, and the power mode in your report.
2. Record `primaryFrameMs`: the list of frame times, in milliseconds. Keep the raw samples and do not round them to a pass or a fail. The lens compares the 95th percentile with `frameP95BudgetMs`. Three or more samples are needed for full marks, and a real capture should hold hundreds.
3. If more device profiles are in scope, repeat the capture on each one. Record `profilesMeasured`: the list of profile names you measured, spelled as in `requiredProfiles`.
4. Record `extraProfilesOverBudget`: how many of the extra profiles had a 95th percentile over the budget the owner set for that device. It must be 0.
5. Record `measuredCases`: how many frames or captures the numbers come from.

```json
{ "primaryFrameMs": [12.0, 13.1, 14.2, 15.4, 13.6], "profilesMeasured": ["primary", "desktop"], "extraProfilesOverBudget": 0, "measuredCases": 5 }
```

The values above are a synthetic example.

The 95th percentile hides rare long frames. In your report, also give the longest frame and how many frames took more than twice the budget. This preview's rubric does not score them.

If only one device is in scope, stop after the primary capture and ask the owner to approve the `single-device` rubric profile before scoring.

## Repeated-session memory (`stability.json`)

Record heap size after cleanup at the end of at least five repeated sessions, in megabytes, as the list `heapPostCleanupMb` in `stability.json`. The lens fits a slope and compares it with `heapSlopeMax`. If you cannot measure heap, leave the list out and the line reads U.

## Optional GPU notes

GPU counters (utilization, memory, stall reasons) are optional context. They award no points on this preview rubric. If you have them, mention them in the report. This skill does not ship a sampler.

## Output

`performance.json` and the memory list for the intake folder, plus one local ticket draft per measured finding.

## Stop when

- There is no sampler and no on-screen counter. Leave the file out so the lines read U.
- A frame time would have to be guessed. Never invent one.

This preview has no bundled profiler. Use the owner's tools.
