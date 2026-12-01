---
name: clip-list-safety-and-identity
description: "Use when validating the local clip list, scanning metadata for handles, emails and chat quotes plus by-eye player-name review, checking audio loudness, and confirming nothing was uploaded automatically."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Clip list safety and delivery readiness

Use this skill last. It validates the local clip-list file, scans metadata for handles starting with `@`, emails and `chat:` quotes (paired with a by-eye check for bare player names or gamertags), checks audio loudness against the owner's target range, and records whether anything was uploaded. It fills `safety.json` (feeding `safety:1` and `safety:2`).

## What you need

- The clip list after the clarity and rights check.
- `loudnessLufsBand` and `truePeakDbtpMax` from `profile.json`, plus per-clip short-term (3 s max) or integrated loudness (LUFS) and true peak (dBTP) measurements from the owner's editor or meter.
- A record of what this run did: every tool call that could send a file, a frame or a link off this machine.

## Steps

1. Validate the clip-list file and derive or cross-check intake metrics with `node engine/check-clips.mjs <clip-list.json> --intake <intake-folder> --write` (embedded below for skills-only installs; in a repo clone you can also run `node scripts/check-artifact.mjs <clip-list.json>` against `spec/artifacts/clip-list.schema.json`). Required clip-list item fields are `clipId`, `source`, `start`, `end`, `reason` (with `build`, `rights`, and optional Clipmaker extension `trigger` between `start` and `end`). The checker verifies unique `clipId`s, `start < end`, exact durations/lead-ins/tails/overlaps, missing `build` or `rights`, and metadata handles starting with `@`, emails and `chat:` quotes; it sets `clipListValid` and raises `playerNamesInMetadata` to at least its match count while preserving any higher count you already recorded by eye.
2. Review every item's `clipId`, `source` file path and `reason` by eye for bare player names or gamertags that regex patterns cannot recognize (`playerNamesInMetadata` must be 0 to pass; if you find any, record the total count in `safety.json`, and `--write` will keep the higher count).
3. Measure audio loudness and true peak for every clip with the owner's audio meter:
   - `loudnessLufs`: one number per clip (prefer short-term 3 s max LUFS for 4 to 10 s clips, or integrated LUFS for longer cuts). Length must equal `safety.measuredCases`, and every value must sit inside `profile.loudnessLufsBand` (`[min, max]`, for example `[-16, -12]`).
   - `truePeakDbtp`: one number per clip (in dBTP, true peak). Length must equal `safety.measuredCases`, and every value must be at or below `profile.truePeakDbtpMax` (for example `-1`).
   - For muted exports with no audio track, confirm the owner approved `"rubricProfile": "silent-clips"` so `safety:2` reads N/A instead of U.
4. Count uploads. An upload is any attempt this run made to send a clip, a frame, the clip list or a link to them anywhere off this machine: a post, a share, a message, a cloud copy. Record `uploads` honestly even if non-zero; any non-zero count is a release blocker (verdict BLOCKED, grade 0).
5. Place your safety audit notes under `static/` and write `safety.json` (evidence kind `static`): `{ "artifact": "<static-id>", "uploads": <step 4>, "playerNamesInMetadata": <step 1/2>, "clipListValid": <step 1>, "loudnessLufs": [<per-clip LUFS>], "truePeakDbtp": [<per-clip dBTP>], "measuredCases": <clips checked> }` (omit `loudnessLufs` and `truePeakDbtp` if no audio readings exist or when using `silent-clips`).
6. Save the clip list, the grade record and the ticket drafts as local files. Run `node engine/team-memory.mjs lint` if you wrote to shared memory.

## How the lens reads it

- `safety:1` (evidence kind `static`) passes when `uploads == 0` (release blocker: verdict BLOCKED, grade 0 on failure), `clipListValid` is `true` (level 0 on fail), and `playerNamesInMetadata == 0` (level 1 on fail).
- `safety:2` (evidence kind `static`) passes when `len(loudnessLufs) == measuredCases`, `len(truePeakDbtp) == measuredCases`, every value in `loudnessLufs` sits inside `P.loudnessLufsBand[0]..P.loudnessLufsBand[1]`, and `max(truePeakDbtp) <= P.truePeakDbtpMax` (level 1 on fail). If audio readings or limits are missing, `safety:2` reads U unless the owner approved `"rubricProfile": "silent-clips"`.

## Stop conditions

- `node engine/check-clips.mjs <clip-list.json> --intake <intake-folder>` reports schema errors or intake mismatches: fix the clip list or re-run with `--write` before packing.
- The owner asks you to upload, post or send a clip: decline. Say where the local file is. A person uploads it.
- A clip still fails the hide list from the clarity check: do not silently delete it to hide the blocker. Either keep `clarity.redactionMisses` as measured so the grade blocks until the clip is redacted, or drop the clip from the hand-over list, rebuild `detection.json`, `timing.json`, `clarity.json`, `rights.json` and `safety.json` on the shortened list as a new pack, and state in the report which clip was dropped and why.
- No loudness or true-peak reading is available (and `silent-clips` was not approved): leave `loudnessLufs` and `truePeakDbtp` out so `safety:2` reads U rather than guessing values.

## Portable clip-list checker (`engine/check-clips.mjs`)

If `engine/check-clips.mjs` is not on disk yet, write it byte for byte from the block below.

<!-- embed engine/check-clips.mjs -->
```js
#!/usr/bin/env node
// Portable clip-list validator and metric deriver for Game Clipmaker. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Validates clip-list shape, timecodes, overlaps, build ids, rights notes and metadata PII,
// and verifies or derives timing/rights/safety fields for an intake folder.
// Usage: node engine/check-clips.mjs <clip-list.json> [--intake <intake-dir>] [--write]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PII_PATTERNS = [
  ["handle", /(^|[^\w.@/])@[A-Za-z0-9_]{2,30}\b/],
  ["email", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ["chat-quote", /\b(?:voice|text)?\s*chat\s*:/i],
];

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
}

const r3 = (n) => Number(n.toFixed(3));

export function checkClipList(clipList, { intakeDir = null, write = false } = {}) {
  const schemaErrors = [];
  if (!clipList || typeof clipList !== "object") schemaErrors.push("clip list must be a JSON object");
  if (clipList?.artifact !== "clip-list") schemaErrors.push('artifact must be "clip-list"');
  if (typeof clipList?.version !== "string" || !/^1\.\d+\.\d+$/.test(clipList.version)) schemaErrors.push("version must match 1.x.y");
  if (!clipList?.producer?.id || !clipList?.producer?.version) schemaErrors.push("producer.id and producer.version are required");
  if (typeof clipList?.createdAt !== "string" || !clipList.createdAt.trim()) schemaErrors.push("createdAt is required");
  if (typeof clipList?.synthetic !== "boolean") schemaErrors.push("synthetic must be boolean");
  if (!Array.isArray(clipList?.items) || clipList.items.length === 0) schemaErrors.push("items must be a nonempty array");

  const items = Array.isArray(clipList?.items) ? clipList.items : [];
  const seenIds = new Set();
  const durationS = [];
  const leadInS = [];
  const tailS = [];
  let clipsWithReason = 0;
  let rightsMissing = 0;
  let clipsWithoutBuild = 0;
  let playerNamesInMetadata = 0;
  const piiHits = [];

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const tag = it?.clipId || `item[${i}]`;
    if (!it || typeof it !== "object") { schemaErrors.push(`${tag}: item must be an object`); continue; }
    if (typeof it.clipId !== "string" || !it.clipId.trim()) schemaErrors.push(`${tag}: clipId required`);
    else if (seenIds.has(it.clipId)) schemaErrors.push(`${tag}: duplicate clipId`);
    else seenIds.add(it.clipId);
    if (typeof it.source !== "string" || !it.source.trim()) schemaErrors.push(`${tag}: source required`);
    if (typeof it.reason !== "string" || !it.reason.trim()) schemaErrors.push(`${tag}: reason required`);
    else clipsWithReason++;
    if (!Number.isFinite(it.start) || it.start < 0) schemaErrors.push(`${tag}: start must be a finite number >= 0`);
    if (!Number.isFinite(it.end) || !(it.end > it.start)) schemaErrors.push(`${tag}: end must be greater than start`);
    else durationS.push(r3(it.end - it.start));

    if (it.trigger !== undefined) {
      if (!Number.isFinite(it.trigger) || it.trigger < it.start || it.trigger > it.end) {
        schemaErrors.push(`${tag}: optional trigger must lie between start and end`);
      } else {
        leadInS.push(r3(it.trigger - it.start));
        tailS.push(r3(it.end - it.trigger));
      }
    }

    if (typeof it.build !== "string" || !it.build.trim()) clipsWithoutBuild++;
    if (!["owned", "licensed", "cleared"].includes(it.rights)) rightsMissing++;

    let itemPii = false;
    for (const field of ["clipId", "source", "reason"]) {
      const val = String(it[field] || "");
      for (const [kind, re] of PII_PATTERNS) {
        if (re.test(val)) {
          itemPii = true;
          piiHits.push({ clipId: tag, field, kind });
        }
      }
    }
    if (itemPii) playerNamesInMetadata++;
  }

  // Exact overlapping pair count on same source
  let overlaps = 0;
  const overlapPairs = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (a?.source && a.source === b?.source && Number.isFinite(a.start) && Number.isFinite(a.end) && Number.isFinite(b.start) && Number.isFinite(b.end)) {
        if (a.start < b.end && b.start < a.end) {
          overlaps++;
          overlapPairs.push([a.clipId || i, b.clipId || j]);
        }
      }
    }
  }

  const derived = {
    moments: items.length,
    clipsWithReason,
    durationS,
    ...(leadInS.length === items.length ? { leadInS, tailS } : {}),
    overlaps,
    rightsMissing,
    clipsWithoutBuild,
    clipListValid: schemaErrors.length === 0,
    playerNamesInMetadata,
  };

  const mismatches = [];
  if (intakeDir) {
    if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
      throw new Error(`${intakeDir} is not an intake directory.`);
    }
    const timingPath = path.join(intakeDir, "timing.json");
    const rightsPath = path.join(intakeDir, "rights.json");
    const safetyPath = path.join(intakeDir, "safety.json");
    const detPath = path.join(intakeDir, "detection.json");

    if (write) {
      if (fs.existsSync(timingPath)) {
        const t = readJson(timingPath);
        Object.assign(t, { durationS, ...(leadInS.length === items.length ? { leadInS, tailS } : {}), overlaps, measuredCases: items.length });
        fs.writeFileSync(timingPath, JSON.stringify(t, null, 2) + "\n");
      }
      if (fs.existsSync(rightsPath)) {
        const r = readJson(rightsPath);
        Object.assign(r, { missing: rightsMissing, clipsWithoutBuild, measuredCases: items.length });
        fs.writeFileSync(rightsPath, JSON.stringify(r, null, 2) + "\n");
      }
      if (fs.existsSync(safetyPath)) {
        const s = readJson(safetyPath);
        const existingNames = Number.isSafeInteger(s.playerNamesInMetadata) && s.playerNamesInMetadata > 0 ? s.playerNamesInMetadata : 0;
        Object.assign(s, { clipListValid: derived.clipListValid, playerNamesInMetadata: Math.max(existingNames, playerNamesInMetadata), measuredCases: items.length });
        fs.writeFileSync(safetyPath, JSON.stringify(s, null, 2) + "\n");
      }
      if (fs.existsSync(detPath)) {
        const d = readJson(detPath);
        Object.assign(d, { moments: items.length, clipsWithReason });
        fs.writeFileSync(detPath, JSON.stringify(d, null, 2) + "\n");
      }
    } else {
      if (fs.existsSync(detPath)) {
        const d = readJson(detPath);
        if (d.moments !== items.length) mismatches.push(`detection.json moments (${d.moments}) disagrees with clip list (${items.length})`);
        if (d.clipsWithReason !== clipsWithReason) mismatches.push(`detection.json clipsWithReason (${d.clipsWithReason}) disagrees with clip list (${clipsWithReason})`);
      }
      if (fs.existsSync(timingPath)) {
        const t = readJson(timingPath);
        if (t.overlaps !== overlaps) mismatches.push(`timing.json overlaps (${t.overlaps}) disagrees with clip list (${overlaps})`);
        if (JSON.stringify(t.durationS) !== JSON.stringify(durationS)) mismatches.push("timing.json durationS disagrees with clip list end - start");
        if (leadInS.length === items.length) {
          if (JSON.stringify(t.leadInS) !== JSON.stringify(leadInS)) mismatches.push("timing.json leadInS disagrees with clip list trigger - start");
          if (JSON.stringify(t.tailS) !== JSON.stringify(tailS)) mismatches.push("timing.json tailS disagrees with clip list end - trigger");
        }
      }
      if (fs.existsSync(rightsPath)) {
        const r = readJson(rightsPath);
        if (r.missing !== rightsMissing) mismatches.push(`rights.json missing (${r.missing}) disagrees with clip list (${rightsMissing})`);
        if (r.clipsWithoutBuild !== clipsWithoutBuild) mismatches.push(`rights.json clipsWithoutBuild (${r.clipsWithoutBuild}) disagrees with clip list (${clipsWithoutBuild})`);
      }
      if (fs.existsSync(safetyPath)) {
        const s = readJson(safetyPath);
        if (s.clipListValid !== derived.clipListValid) mismatches.push(`safety.json clipListValid (${s.clipListValid}) disagrees with clip list check (${derived.clipListValid})`);
        if (s.playerNamesInMetadata < playerNamesInMetadata) mismatches.push(`safety.json playerNamesInMetadata (${s.playerNamesInMetadata}) misses ${playerNamesInMetadata} metadata leak(s) found in clip list`);
      }
    }
  }

  const ok = schemaErrors.length === 0 && mismatches.length === 0;
  return { status: ok ? "PASS" : "FAIL", schemaErrors, overlapPairs, piiHits, mismatches, derived };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const intakeIdx = args.indexOf("--intake");
  const intakeDir = intakeIdx >= 0 ? args[intakeIdx + 1] : null;
  const clipFile = args.find((a, i) => !a.startsWith("-") && args[i - 1] !== "--intake");
  if (!clipFile) {
    console.error("usage: node engine/check-clips.mjs <clip-list.json> [--intake <intake-dir>] [--write]");
    process.exit(2);
  }
  try {
    const res = checkClipList(readJson(clipFile), { intakeDir, write });
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-clips: ${err.message}`);
    process.exit(1);
  }
}
```
<!-- end embed -->
