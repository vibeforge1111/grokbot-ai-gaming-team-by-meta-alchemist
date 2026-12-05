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

- `primaryDevice`, `refreshHz`, `frameP95BudgetMs`, `frameP99BudgetMs`, `hitchThresholdMs`, `hitchesPerMinMax`, `pacingDeltaP95MaxMs`, `minFrameSamples`, `extraProfiles`, `extraFrameBudgetsMs`, and `minExtraFrameSamples` (when extra devices are in scope) in the intake folder's `profile.json`, plus `heapSlopeMax` and `minHeapSessions` when memory is in scope. Stop and ask the owner if one is missing.
- Optional team inputs under `.grokbot-team/artifacts/`:
  - `feel-findings`: include the busiest combat, physics or input-heavy moments it flags inside the frame-time capture window.
  - `loop-report`: confirm that the capture covers one full core loop cycle, not an idle menu.
  - `hud-capture-set`: capture frame times while the full HUD is active on the listed viewports.

## Frame times and pacing (`performance.json`, a trace)

What frame time means here: **per-frame present intervals** (the time in milliseconds between consecutive presented frames on display, such as PresentMon `MsBetweenPresents` / `MsBetweenDisplayChange` or `requestAnimationFrame` callback intervals in a browser). Pacing and judder happen at presentation: steady CPU/GPU production times can still judder on screen when swapchain waits or compositor drops occur. Record vertical sync state, frame-rate cap and power mode in your capture notes (`identity.captureConditionsRecorded`).

1. On the primary device named in `profile.primaryDevice` (at `profile.refreshHz`), play the core journey, including the busiest moment the owner names. Start sampling after loading has finished, and save the raw present-interval or timestamp CSV under `traces/` (for example `traces/present-frames.csv`).
2. Derive `primaryFrameMs`, `frameDeltaMs`, and extra-device `sampleCount`/`p95Ms` from the raw traces using `node engine/prepare-intake.mjs <intake-folder> --write` (embedded below if not on disk). You do not need to compute consecutive deltas or percentiles by hand, and extra-device rows do not need huge inline frame arrays. When you run `engine/build-pack.mjs`, `engine/check-intake.mjs` runs automatically and refuses tampered deltas, trace mismatches, or extra-device rows whose `trace`, `sampleCount` or `p95Ms` disagrees with the raw CSV. The lens derives capture length directly from `sum(primaryFrameMs) / 60000` (no self-reported capture minutes) and checks:
   - `len(frameDeltaMs) == len(primaryFrameMs) - 1` (mismatched or truncated deltas leave the line unmeasured (U), and `check-intake.mjs` verifies every element against consecutive absolute differences of `primaryFrameMs`)
   - `p99(primaryFrameMs) <= frameP99BudgetMs` (level 0 if exceeded)
   - `p95(primaryFrameMs) <= frameP95BudgetMs` (level 1 if exceeded)
   - `ratio(countGt(primaryFrameMs, hitchThresholdMs), ratio(sum(primaryFrameMs), 60000)) <= hitchesPerMinMax` (hitches per minute derived directly from present intervals; level 2 if exceeded)
   - `p95(frameDeltaMs) <= pacingDeltaP95MaxMs` (consecutive present-interval pacing delta; level 2 if exceeded)
   - `len(primaryFrameMs) >= minFrameSamples` (a p99 tail estimate needs well over 100 samples; aim for at least 1,800 frames, about 30 seconds at 60 Hz)
3. Repeat the capture on every additional device profile listed in `extraProfiles` (do not duplicate `primary` here; `performance:1` already grades the primary device from raw present intervals), saving each device's CSV trace under `traces/` (for example `traces/desktop-frames.csv` and `traces/mid-phone-frames.csv`).
4. Record `deviceProfiles`: one row per additional device profile with `caseId` (unique string), `device` (exact profile name from `extraProfiles`, matching a key in `profile.extraFrameBudgetsMs`), `task: "frame-p95"`, `trace` (raw CSV file base name under `traces/`), `sampleCount` (number of valid frames derived from `trace`, checked against `minExtraFrameSamples`), and `p95Ms` (computed as `p95` of the trace). Rows without a valid `trace`, positive `sampleCount`, and positive `p95Ms` read U in the lens and are refused by `check-intake.mjs`.
5. Record `measuredCases`: how many capture sessions the numbers come from (for example 3 sessions). Keep this unit consistent with session counts in other groups so `profile.bands.minCases` applies evenly. Cite the raw CSV artifact id in `"artifact"`.

```json
{
  "artifact": "present-frames",
  "primaryFrameMs": [15.1, 14.8, 15.6, 15.2, 16.0],
  "frameDeltaMs": [0.3, 0.8, 0.4, 0.8],
  "deviceProfiles": [
    { "caseId": "dev-desktop", "device": "desktop", "task": "frame-p95", "trace": "desktop-frames", "sampleCount": 300, "p95Ms": 13.65 },
    { "caseId": "dev-mid-phone", "device": "mid-phone", "task": "frame-p95", "trace": "mid-phone-frames", "sampleCount": 300, "p95Ms": 17.55 }
  ],
  "measuredCases": 3
}
```

The values above are a synthetic example. Also note the single longest frame in your plain-language report.

If only one device is in scope, stop after the primary capture and ask the owner to approve the `single-device` rubric profile before scoring (`performance:2` then reads N/A and `performance:1` takes 20 points).

## Repeated-session memory (`stability.json`)

Record heap size after cleanup at the end of at least `profile.minHeapSessions` repeated sessions, in megabytes, as `heapPostCleanupMb` in `stability.json`. The lens fits a linear slope and compares it with `heapSlopeMax`. If you write `stability.json` standalone (without running `journey-and-scenario-capture`), it still needs `"artifact"` (the base name of a trace file saved under `traces/`) and `"measuredCases"` (the number of repeated sessions, 1 or more), or `stability:2` reads U. If you cannot measure heap, leave the list out and `stability:2` reads U.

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
// Local intake helper for Game Playtest and Performance Director. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Derives and verifies primaryFrameMs, frameDeltaMs, extra-device sampleCount/p95Ms from raw present-interval
// or timestamp CSV traces, and verifies identity.traceReportedSha against profile.liveSha before packing.
// Usage: node engine/prepare-intake.mjs <intake-dir> [--trace <csv-file>] [--write]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pct, parsePresentCsv, verifyIntake } from "./check-intake.mjs";

export { pct, parsePresentCsv };

export function prepareIntake(intakeDir, options = {}) {
  return verifyIntake(intakeDir, options);
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const traceIdx = args.indexOf("--trace");
  let traceFile = null;
  if (traceIdx >= 0) {
    traceFile = args[traceIdx + 1];
    if (!traceFile || traceFile.startsWith("-")) {
      console.error("prepare-intake: --trace needs a CSV file path");
      process.exit(2);
    }
  }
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

## Automatic intake check hook (`engine/check-intake.mjs`)

If `engine/check-intake.mjs` is not on disk yet, write it byte for byte from the block below so `engine/build-pack.mjs` runs it automatically before packing.

<!-- embed engine/check-intake.mjs -->
```js
#!/usr/bin/env node
// Automatic intake pre-check hook for Game Playtest and Performance Director. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Self-contained so a skills-only install with -lens-engine alone runs every intake check.
// Called automatically by engine/build-pack.mjs before building a pack: refuses wrong-build identity claims,
// mismatched pacing deltas, trace/array drift, and extra-device rows whose trace, sampleCount or p95Ms disagrees with raw CSV.
// Usage: node engine/check-intake.mjs <intake-dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function readJsonObject(file) {
  let parsed;
  try { parsed = JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`${file} must contain a JSON object`);
  }
  return parsed;
}

export function pct(a, p) {
  if (!Array.isArray(a) || !a.length || !a.every(Number.isFinite)) return undefined;
  const s = a.slice().sort((x, y) => x - y);
  const i = Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1));
  return s[i];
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

export function tracePathFor(intakeDir, name) {
  const clean = name.endsWith(".csv") ? name : `${name}.csv`;
  return path.join(intakeDir, "traces", clean);
}

export function firstArrayMismatch(actual, expected, tol = 0.002) {
  for (let i = 0; i < expected.length; i++) {
    if (!Number.isFinite(actual[i]) || Math.abs(actual[i] - expected[i]) > tol) {
      return { index: i, actual: actual[i], expected: expected[i] };
    }
  }
  return null;
}

export function verifyIntake(intakeDir, { traceFile = null, write = false } = {}) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (!fs.existsSync(profilePath)) throw new Error(`no profile.json in ${intakeDir}`);
  const profile = readJsonObject(profilePath);
  const issues = [];

  const perfPath = path.join(intakeDir, "performance.json");
  const existingPerf = fs.existsSync(perfPath) ? readJsonObject(perfPath) : null;
  const artifactCsv = typeof existingPerf?.artifact === "string" && existingPerf.artifact.trim()
    ? tracePathFor(intakeDir, existingPerf.artifact.trim())
    : null;
  const defaultTrace = path.join(intakeDir, "traces", "present-frames.csv");
  const chosenTrace = traceFile
    ? path.resolve(traceFile)
    : (artifactCsv && fs.existsSync(artifactCsv) ? artifactCsv : (fs.existsSync(defaultTrace) ? defaultTrace : null));
  let derived = null;
  if (chosenTrace) {
    if (!fs.existsSync(chosenTrace)) throw new Error(`trace file not found: ${chosenTrace}`);
    derived = parsePresentCsv(fs.readFileSync(chosenTrace, "utf8"));
  }

  if (write && (derived || existingPerf)) {
    const next = { ...(existingPerf || {}) };
    if (derived) {
      next.artifact = next.artifact || path.basename(chosenTrace).replace(/\.[^.]+$/, "");
      next.primaryFrameMs = derived.primaryFrameMs;
      next.frameDeltaMs = derived.frameDeltaMs;
      next.measuredCases = next.measuredCases || 1;
    } else if (Array.isArray(next.primaryFrameMs) && next.primaryFrameMs.length >= 2 && next.primaryFrameMs.every((v) => Number.isFinite(v) && v > 0)) {
      next.frameDeltaMs = [];
      for (let i = 1; i < next.primaryFrameMs.length; i++) {
        next.frameDeltaMs.push(Number(Math.abs(next.primaryFrameMs[i] - next.primaryFrameMs[i - 1]).toFixed(3)));
      }
    }
    if (Array.isArray(next.deviceProfiles)) {
      next.deviceProfiles = next.deviceProfiles.map((row) => {
        if (!row || typeof row !== "object" || Array.isArray(row)) return row;
        const copy = { ...row };
        if (typeof copy.trace === "string" && copy.trace.trim()) {
          const p = tracePathFor(intakeDir, copy.trace.trim());
          if (!fs.existsSync(p)) throw new Error(`device profile trace not found: ${p}`);
          const d = parsePresentCsv(fs.readFileSync(p, "utf8"));
          copy.sampleCount = d.primaryFrameMs.length;
          copy.p95Ms = Number(pct(d.primaryFrameMs, 95).toFixed(3));
          delete copy.frameMs;
        } else if (Array.isArray(copy.frameMs) && copy.frameMs.length >= 2 && copy.frameMs.every((v) => Number.isFinite(v) && v > 0)) {
          copy.sampleCount = copy.frameMs.length;
          copy.p95Ms = Number(pct(copy.frameMs, 95).toFixed(3));
        }
        return copy;
      });
    }
    delete next.captureMinutes;
    fs.writeFileSync(perfPath, JSON.stringify(next, null, 2) + "\n");
  } else if (existingPerf) {
    const perf = existingPerf;
    if (derived) {
      if (!Array.isArray(perf.primaryFrameMs) || perf.primaryFrameMs.length !== derived.primaryFrameMs.length) {
        issues.push(`performance.json primaryFrameMs length (${perf.primaryFrameMs?.length ?? 0}) differs from ${path.basename(chosenTrace)} (${derived.primaryFrameMs.length}); run prepare-intake.mjs with --write to derive it.`);
      } else {
        const mm = firstArrayMismatch(perf.primaryFrameMs, derived.primaryFrameMs);
        if (mm) {
          issues.push(`performance.json primaryFrameMs[${mm.index}] (${mm.actual}) differs from ${path.basename(chosenTrace)} (${mm.expected}); run prepare-intake.mjs with --write to derive it.`);
        }
      }
    }
    if (Array.isArray(perf.primaryFrameMs) && perf.primaryFrameMs.length >= 2) {
      const validFrames = perf.primaryFrameMs.every((v) => Number.isFinite(v) && v > 0);
      if (validFrames) {
        const expectedDeltas = [];
        for (let i = 1; i < perf.primaryFrameMs.length; i++) {
          expectedDeltas.push(Number(Math.abs(perf.primaryFrameMs[i] - perf.primaryFrameMs[i - 1]).toFixed(3)));
        }
        if (!Array.isArray(perf.frameDeltaMs) || perf.frameDeltaMs.length !== expectedDeltas.length) {
          issues.push(`performance.json frameDeltaMs length (${perf.frameDeltaMs?.length ?? 0}) must equal primaryFrameMs.length - 1 (${expectedDeltas.length}); run prepare-intake.mjs with --write to derive it.`);
        } else {
          const dm = firstArrayMismatch(perf.frameDeltaMs, expectedDeltas);
          if (dm) {
            issues.push(`performance.json frameDeltaMs[${dm.index}] (${dm.actual}) does not match |primaryFrameMs[${dm.index + 1}] - primaryFrameMs[${dm.index}]| (${dm.expected}); run prepare-intake.mjs with --write to recompute.`);
          }
        }
      }
    }
    if (Array.isArray(perf.deviceProfiles)) {
      for (const row of perf.deviceProfiles) {
        const label = row?.device || row?.caseId || "unknown";
        if (!row || typeof row !== "object" || Array.isArray(row)) {
          issues.push("performance.json deviceProfiles contains a non-object row.");
          continue;
        }
        let rawFrames = null;
        if (typeof row.trace === "string" && row.trace.trim()) {
          const p = tracePathFor(intakeDir, row.trace.trim());
          if (fs.existsSync(p)) {
            const d = parsePresentCsv(fs.readFileSync(p, "utf8"));
            rawFrames = d.primaryFrameMs;
            if (row.frameMs !== undefined) {
              if (!Array.isArray(row.frameMs) || row.frameMs.length !== rawFrames.length || firstArrayMismatch(row.frameMs, rawFrames)) {
                issues.push(`performance.json deviceProfiles row "${label}" frameMs does not match ${path.relative(intakeDir, p)}; run prepare-intake.mjs with --write.`);
              }
            }
          } else if (Array.isArray(row.frameMs) && row.frameMs.length >= 2 && row.frameMs.every((v) => Number.isFinite(v) && v > 0)) {
            rawFrames = row.frameMs;
          } else {
            const tracesDir = path.join(intakeDir, "traces");
            const hasAnyCsv = fs.existsSync(tracesDir) && fs.readdirSync(tracesDir).some((f) => f.endsWith(".csv"));
            if (hasAnyCsv || !Number.isSafeInteger(row.sampleCount) || row.sampleCount < 1 || !Number.isFinite(row.p95Ms) || row.p95Ms <= 0) {
              issues.push(`performance.json deviceProfiles row "${label}" names trace "${row.trace}", but ${path.relative(intakeDir, p)} does not exist.`);
            }
            continue;
          }
        } else if (Array.isArray(row.frameMs) && row.frameMs.length >= 2 && row.frameMs.every((v) => Number.isFinite(v) && v > 0)) {
          rawFrames = row.frameMs;
        } else {
          issues.push(`performance.json deviceProfiles row "${label}" must name a raw CSV trace in "trace" under traces/ (or supply raw positive present intervals in frameMs); do not rely on a hand-typed p95Ms alone.`);
          continue;
        }
        if (!Number.isSafeInteger(row.sampleCount) || row.sampleCount !== rawFrames.length) {
          issues.push(`performance.json deviceProfiles row "${label}" sampleCount (${row.sampleCount}) does not match raw frame count (${rawFrames.length}); run prepare-intake.mjs with --write to compute it.`);
        }
        const expectedP95 = Number(pct(rawFrames, 95).toFixed(3));
        if (!Number.isFinite(row.p95Ms) || Math.abs(row.p95Ms - expectedP95) > 0.002) {
          issues.push(`performance.json deviceProfiles row "${label}" p95Ms (${row.p95Ms}) does not match p95 of raw frames (${expectedP95}); run prepare-intake.mjs with --write to compute it.`);
        }
      }
    }
  }

  let shaCheck = "skipped";
  const idPath = path.join(intakeDir, "identity.json");
  if (fs.existsSync(idPath)) {
    const id = readJsonObject(idPath);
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

export function checkIntake(intakeDir) {
  return verifyIntake(intakeDir, { write: false });
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const dir = process.argv[2];
  if (!dir || dir.startsWith("-")) {
    console.error("usage: node engine/check-intake.mjs <intake-dir>");
    process.exit(2);
  }
  try {
    const res = checkIntake(dir);
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-intake: ${err.message}`);
    process.exit(1);
  }
}
```
<!-- end embed -->
