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

- `frameP95BudgetMs`, `frameP99BudgetMs`, `hitchThresholdMs`, `hitchesPerMinMax`, `pacingDeltaP95MaxMs`, `minFrameSamples`, `extraProfiles`, and `extraFrameBudgetsMs` (when extra devices are in scope) in the intake folder's `profile.json`, plus `heapSlopeMax` and `minHeapSessions` when memory is in scope. Stop and ask the owner if one is missing.
- Optional team inputs under `.grokbot-team/artifacts/`:
  - `feel-findings`: include the busiest combat, physics or input-heavy moments it flags inside the frame-time capture window.
  - `loop-report`: confirm that the capture covers one full core loop cycle, not an idle menu.
  - `hud-capture-set`: capture frame times while the full HUD is active on the listed viewports.

## Frame times and pacing (`performance.json`, a trace)

What frame time means here: **per-frame present intervals** (the time in milliseconds between consecutive presented frames on display, such as PresentMon `MsBetweenPresents` / `MsBetweenDisplayChange` or `requestAnimationFrame` callback intervals in a browser). Pacing and judder happen at presentation: steady CPU/GPU production times can still judder on screen when swapchain waits or compositor drops occur. Record vertical sync state, frame-rate cap and power mode in your capture notes (`identity.captureConditionsRecorded`).

1. On the primary device, play the core journey, including the busiest moment the owner names. Start sampling after loading has finished, and save the raw present-interval or timestamp CSV under `traces/` (for example `traces/present-frames.csv`).
2. Derive `primaryFrameMs` and `frameDeltaMs` from that raw trace using `node engine/prepare-intake.mjs <intake-folder> --write` (embedded below if not on disk). You do not need to compute consecutive deltas by hand. The lens derives capture length directly from `sum(primaryFrameMs) / 60000` (no self-reported capture minutes) and checks:
   - `len(frameDeltaMs) == len(primaryFrameMs) - 1` (tier-u guard: mismatched or truncated deltas read U)
   - `p99(primaryFrameMs) <= frameP99BudgetMs` (level 0 if exceeded)
   - `p95(primaryFrameMs) <= frameP95BudgetMs` (level 1 if exceeded)
   - `ratio(countGt(primaryFrameMs, hitchThresholdMs), ratio(sum(primaryFrameMs), 60000)) <= hitchesPerMinMax` (hitches per minute derived directly from present intervals; level 2 if exceeded)
   - `p95(frameDeltaMs) <= pacingDeltaP95MaxMs` (consecutive present-interval pacing delta; level 2 if exceeded)
   - `len(primaryFrameMs) >= minFrameSamples` (a p99 tail estimate needs well over 100 samples; aim for at least 1,800 frames, about 30 seconds at 60 Hz)
3. Repeat the capture on every additional device profile listed in `extraProfiles` (do not duplicate `primary` here; `performance:1` already grades the primary device from raw present intervals).
4. Record `deviceProfiles`: one row per additional device profile with `caseId` (unique string), `device` (exact profile name from `extraProfiles`, matching a key in `profile.extraFrameBudgetsMs`), `task: "frame-p95"`, and `p95Ms` (that device's measured 95th percentile present interval in milliseconds). The lens checks that every profile in `extraProfiles` has a `frame-p95` row in `deviceProfiles` (`coversTasks`) and compares each `p95Ms` against `profile.extraFrameBudgetsMs[device]`.
5. Record `measuredCases`: how many capture sessions the numbers come from (for example 3 sessions). Keep this unit consistent with session counts in other groups so `profile.bands.minCases` applies evenly. Cite the raw CSV artifact id in `"artifact"`.

```json
{
  "artifact": "present-frames",
  "primaryFrameMs": [15.1, 14.8, 15.6, 15.2, 16.0],
  "frameDeltaMs": [0.3, 0.8, 0.4, 0.8],
  "deviceProfiles": [
    { "caseId": "dev-desktop", "device": "desktop", "task": "frame-p95", "p95Ms": 13.5 },
    { "caseId": "dev-mid-phone", "device": "mid-phone", "task": "frame-p95", "p95Ms": 17.6 }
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

## Portable intake helper (`engine/prepare-intake.mjs`)

If `engine/prepare-intake.mjs` is not on disk yet, write it byte for byte from the block below.

<!-- embed engine/prepare-intake.mjs -->
```js
#!/usr/bin/env node
// Local intake helper for Playtest and Performance Director. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Derives primaryFrameMs and frameDeltaMs from a raw present-interval or timestamp CSV trace,
// and verifies identity.traceReportedSha against profile.liveSha before packing.
// Usage: node engine/prepare-intake.mjs <intake-dir> [--trace <csv-file>] [--write]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
}

export function parsePresentCsv(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  if (lines.length < 2) throw new Error("present trace CSV needs a header and at least one frame row");
  const cols = lines[0].split(",").map((c) => c.trim().toLowerCase());
  const intervalIdx = cols.findIndex((c) => ["ms_between_presents", "msbetweenpresents", "ms_between_display_change", "msbetweendisplaychange", "frame_ms", "present_interval_ms"].includes(c));
  const tsIdx = cols.findIndex((c) => ["present_ms", "timestamp_ms", "timeinseconds", "time_ms"].includes(c));
  if (intervalIdx < 0 && tsIdx < 0) {
    throw new Error("CSV header must include ms_between_presents (or MsBetweenPresents / frame_ms) or present_ms timestamps");
  }
  const primaryFrameMs = [];
  let prevTs = null;
  const isSec = tsIdx >= 0 && cols[tsIdx] === "timeinseconds";
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(",").map((s) => s.trim());
    if (intervalIdx >= 0) {
      const v = Number(parts[intervalIdx]);
      if (!Number.isFinite(v) || v <= 0) throw new Error(`row ${i + 1}: invalid positive present interval "${parts[intervalIdx]}"`);
      primaryFrameMs.push(Number(v.toFixed(3)));
    } else {
      const ts = Number(parts[tsIdx]) * (isSec ? 1000 : 1);
      if (!Number.isFinite(ts)) throw new Error(`row ${i + 1}: invalid timestamp "${parts[tsIdx]}"`);
      if (prevTs !== null) {
        const dt = ts - prevTs;
        if (!(dt > 0)) throw new Error(`row ${i + 1}: non-increasing timestamp (${ts} <= ${prevTs})`);
        primaryFrameMs.push(Number(dt.toFixed(3)));
      }
      prevTs = ts;
    }
  }
  if (primaryFrameMs.length < 2) throw new Error("present trace needs at least 2 frame intervals to compute frameDeltaMs");
  const frameDeltaMs = [];
  for (let i = 1; i < primaryFrameMs.length; i++) {
    frameDeltaMs.push(Number(Math.abs(primaryFrameMs[i] - primaryFrameMs[i - 1]).toFixed(3)));
  }
  const captureMinutes = Number((primaryFrameMs.reduce((s, v) => s + v, 0) / 60000).toFixed(4));
  return { primaryFrameMs, frameDeltaMs, captureMinutes };
}

export function prepareIntake(intakeDir, { traceFile = null, write = false } = {}) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (!fs.existsSync(profilePath)) throw new Error(`no profile.json in ${intakeDir}`);
  const profile = readJson(profilePath);
  const issues = [];

  const perfPath = path.join(intakeDir, "performance.json");
  const defaultTrace = path.join(intakeDir, "traces", "present-frames.csv");
  const chosenTrace = traceFile ? path.resolve(traceFile) : (fs.existsSync(defaultTrace) ? defaultTrace : null);
  let derived = null;
  if (chosenTrace) {
    if (!fs.existsSync(chosenTrace)) throw new Error(`trace file not found: ${chosenTrace}`);
    derived = parsePresentCsv(fs.readFileSync(chosenTrace, "utf8"));
    if (write) {
      const existing = fs.existsSync(perfPath) ? readJson(perfPath) : {};
      const next = {
        ...existing,
        artifact: existing.artifact || path.basename(chosenTrace).replace(/\.[^.]+$/, ""),
        primaryFrameMs: derived.primaryFrameMs,
        frameDeltaMs: derived.frameDeltaMs,
        measuredCases: existing.measuredCases || 1,
      };
      delete next.captureMinutes;
      fs.writeFileSync(perfPath, JSON.stringify(next, null, 2) + "\n");
    } else if (fs.existsSync(perfPath)) {
      const perf = readJson(perfPath);
      if (!Array.isArray(perf.primaryFrameMs) || perf.primaryFrameMs.length !== derived.primaryFrameMs.length) {
        issues.push(`performance.json primaryFrameMs length (${perf.primaryFrameMs?.length ?? 0}) differs from ${path.basename(chosenTrace)} (${derived.primaryFrameMs.length}); run with --write to derive it.`);
      }
      if (!Array.isArray(perf.frameDeltaMs) || perf.frameDeltaMs.length !== derived.frameDeltaMs.length) {
        issues.push(`performance.json frameDeltaMs length (${perf.frameDeltaMs?.length ?? 0}) must equal primaryFrameMs.length - 1 (${derived.frameDeltaMs.length}); run with --write to derive it.`);
      }
    }
  } else if (fs.existsSync(perfPath)) {
    const perf = readJson(perfPath);
    if (Array.isArray(perf.primaryFrameMs) && (!Array.isArray(perf.frameDeltaMs) || perf.frameDeltaMs.length !== perf.primaryFrameMs.length - 1)) {
      issues.push(`performance.json frameDeltaMs length (${perf.frameDeltaMs?.length ?? 0}) does not equal primaryFrameMs.length - 1 (${perf.primaryFrameMs.length - 1}).`);
    }
  }

  let shaCheck = "skipped";
  const idPath = path.join(intakeDir, "identity.json");
  if (fs.existsSync(idPath)) {
    const id = readJson(idPath);
    const reported = typeof id.traceReportedSha === "string" ? id.traceReportedSha.trim() : "";
    const live = typeof profile.liveSha === "string" ? profile.liveSha.trim() : "";
    if (!reported) {
      shaCheck = "missing-reported-sha";
      issues.push("identity.json needs a non-empty traceReportedSha.");
    } else {
      const matches = reported === live;
      shaCheck = matches ? "match" : "mismatch";
      if (write) {
        id.traceMatchesLiveSha = matches;
        fs.writeFileSync(idPath, JSON.stringify(id, null, 2) + "\n");
      } else if (id.traceMatchesLiveSha === true && !matches) {
        issues.push(`identity.json sets traceMatchesLiveSha true, but traceReportedSha (${reported}) differs from profile.liveSha (${live}).`);
      }
    }
  }

  return {
    status: issues.length ? "FAIL" : "PASS",
    traceParsed: chosenTrace ? path.basename(chosenTrace) : null,
    frames: derived ? derived.primaryFrameMs.length : null,
    captureMinutes: derived ? derived.captureMinutes : null,
    shaCheck,
    issues,
  };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const traceIdx = args.indexOf("--trace");
  const traceFile = traceIdx >= 0 ? args[traceIdx + 1] : null;
  const dir = args.find((a, i) => !a.startsWith("-") && args[i - 1] !== "--trace");
  if (!dir) {
    console.error("usage: node engine/prepare-intake.mjs <intake-dir> [--trace <csv-file>] [--write]");
    process.exit(2);
  }
  try {
    const res = prepareIntake(dir, { traceFile, write });
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`prepare-intake: ${err.message}`);
    process.exit(1);
  }
}
```
<!-- end embed -->
