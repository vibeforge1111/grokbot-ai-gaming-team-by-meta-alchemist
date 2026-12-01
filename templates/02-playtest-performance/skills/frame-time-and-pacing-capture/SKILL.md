---
name: frame-time-and-pacing-capture
description: "Use when collecting frame-time samples (p95, p99 and hitches) on the primary device and any extra device profile in scope, plus repeated-session heap trends. GPU counters are optional context."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Frame time and pacing capture

Use this skill to fill `performance.json` and the `heapPostCleanupMb` list in `stability.json`. Every budget comes from the owner's game profile. Never assume a target frame rate.

This skill does not ship a profiler or GPU sampler. Use a platform sampler, browser performance trace, or engine profiler the owner already has.

## You need

- `frameP95BudgetMs`, `frameP99BudgetMs`, `hitchThresholdMs`, `hitchesMax`, `minFrameSamples`, `requiredProfiles`, and `extraFrameBudgetsMs` (when extra devices are in scope) in `profile.json`, plus `heapSlopeMax` and `minHeapSessions` when memory is in scope. Stop and ask the owner if one is missing.
- Optional team inputs under `.grokbot-team/artifacts/`:
  - `feel-findings`: include the busiest combat, physics or input-heavy moments it flags inside the frame-time capture window.
  - `loop-report`: confirm that the capture covers one full core loop cycle, not an idle menu.
  - `hud-capture-set`: capture frame times while the full HUD is active on the listed viewports.

## Frame times and pacing (`performance.json`, a trace)

1. On the primary device, play the core journey, including the busiest moment the owner names. Start sampling after loading has finished, and record capture length, vertical sync state and power mode in your capture notes (checked by `identity.captureConditionsRecorded`).
2. Record `primaryFrameMs`: the raw list of per-frame times in milliseconds. Do not round them to pass or fail. The lens checks:
   - `p95(primaryFrameMs) <= frameP95BudgetMs`
   - `p99(primaryFrameMs) <= frameP99BudgetMs`
   - `countGt(primaryFrameMs, hitchThresholdMs) <= hitchesMax` (for example hitches longer than 2x the frame budget)
   - `len(primaryFrameMs) >= minFrameSamples` (a real capture should hold hundreds of frames)
3. Repeat the capture on every device profile listed in `requiredProfiles`. Record `profilesMeasured`: the list of profile names you measured, spelled as in `requiredProfiles`.
4. Record `deviceProfiles`: one entry per measured device profile with `caseId` (unique string), `device` (exact profile name from `requiredProfiles`, matching a key in `profile.extraFrameBudgetsMs`), and `p95Ms` (that device's measured 95th percentile frame time in milliseconds). The lens compares each row against `profile.extraFrameBudgetsMs[device]`.
5. Record `measuredCases`: how many capture sessions the numbers come from (for example 3 sessions). Keep this unit consistent with session counts in other groups so `profile.bands.minCases` applies evenly.

```json
{
  "primaryFrameMs": [12.0, 12.6, 13.1, 13.8, 14.2],
  "profilesMeasured": ["primary", "desktop"],
  "deviceProfiles": [
    { "caseId": "dev-primary", "device": "primary", "p95Ms": 14.2 },
    { "caseId": "dev-desktop", "device": "desktop", "p95Ms": 13.5 }
  ],
  "measuredCases": 3
}
```

The values above are a synthetic example. Also note the single longest frame in your plain-language report.

If only one device is in scope, stop after the primary capture and ask the owner to approve the `single-device` rubric profile before scoring (`performance:2` then reads N/A and `performance:1` takes 20 points).

## Repeated-session memory (`stability.json`)

Record heap size after cleanup at the end of at least `profile.minHeapSessions` repeated sessions, in megabytes, as `heapPostCleanupMb` in `stability.json`. The lens fits a linear slope and compares it with `heapSlopeMax`. If you cannot measure heap, leave the list out and `stability:2` reads U.

## Optional GPU context

GPU counters (utilization, memory bandwidth, stall reasons) are optional context for your written report. They award no points on this preview rubric.

## Output

`performance.json` and `stability.json`'s `heapPostCleanupMb` list for the intake folder, plus one local ticket draft per measured finding.

## Stop when

- There is no sampler and no frame-time log. Leave `performance.json` out so `performance:1` and `performance:2` read U.
- An extra device profile has no budget in `profile.extraFrameBudgetsMs`. Stop and ask the owner; never invent a device budget.
- A frame time would have to be guessed. Never invent one.

Do not file issues, open pull requests, or send a report. The human reviews the local drafts.
