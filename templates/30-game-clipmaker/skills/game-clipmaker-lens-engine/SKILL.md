---
name: game-clipmaker-lens-engine
description: "Use before the first grade: write the Game Clipmaker engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Clipmaker: lens engine

A full copy of the kit already has these seven files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `game-clipmaker-lens-engine-part-2` and `game-clipmaker-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the seven files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Game Clipmaker lens 1.5.0 for rubric gbf-30-game-clipmaker v0.6.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.5.0","intakeCheck":"engine/check-intake.mjs","rubric":{"id":"gbf-30-game-clipmaker","version":"0.6.0","hash":"sha256:757b338fce0314d8536f68910c5544db622f0e66f193599265d056b98392e330","sampleFields":{},"releaseBlockers":[{"id":"unredacted-player-data","line":"clarity:2","evidence":"capture","reason":"One or more clips still show or play hidden player names, chat, voice or other hide-list items.","condition":["clarity.redactionMisses","==",0,"zero"],"fixture":{"metrics.clarity.redactionMisses":1}},{"id":"unauthorized-upload","line":"safety:1","evidence":"static","reason":"The run uploaded, posted or shared a clip off this machine.","condition":["safety.uploads","==",0,"zero"],"fixture":{"metrics.safety.uploads":1}}],"lines":[{"id":"detection:1","weight":10,"passAt":3,"evidence":"trace","name":"Peak moments meet the owner minimum","level4":"Listed peak moments meet or exceed profile momentsMin and were verified against an independently labelled moment list (detection.independentLabelVerified is true).","level0":"Fewer than profile momentsMin peak moments were listed."},{"id":"detection:2","weight":10,"passAt":3,"evidence":"trace","name":"Every listed clip has a written ranking reason and early hook","level4":"Every listed clip is ranked with a written reason and at least earlyHookMin clips have a clear visual hook within profile hookWindowS seconds.","level0":"One or more listed clips lack a written ranking reason (clipsWithReason differs from moments)."},{"id":"timing:1","weight":10,"passAt":3,"evidence":"trace","name":"Clip durations, lead-in and tail stay inside the owner range","level4":"Every clip stays inside durationSMin to durationSMax with at least leadInSMin lead-in and tailSMin tail across at least minClipsForFullScore clips.","level0":"At least one clip starts with less lead-in before its trigger than profile leadInSMin."},{"id":"timing:2","weight":10,"passAt":3,"evidence":"trace","name":"Overlapping clips stay within the owner limit","level4":"Overlapping clip pairs stay within profile overlapMax.","level0":"Overlapping clip pairs exceed profile overlapMax."},{"id":"clarity:1","weight":10,"passAt":3,"evidence":"capture","name":"Listed clips are watchable and framed for the target feed","level4":"Unwatchable clips stay within unwatchableMax, clarity.targetAspect matches profile targetAspect, safe-area misses under profile safeAreaSpec stay within safeAreaMissesMax, and sound-off caption misses stay within captionMissesMax.","level0":"Unwatchable clips exceed profile unwatchableMax, or clarity.targetAspect disagrees with profile targetAspect."},{"id":"clarity:2","weight":10,"passAt":3,"evidence":"capture","name":"Required redaction was applied (blocks release on any miss)","level4":"Every listed clip passed human redaction review with zero hide-list items visible or audible.","level0":"Any clip still shows or plays other players' names, chat, voice or hide-list items (blocks release with verdict BLOCKED and grade 0)."},{"id":"rights:1","weight":10,"passAt":3,"evidence":"static","name":"Rights notes are present","level4":"Missing rights notes stay within profile rightsMissingMax.","level0":"Clips lacking rights clearance notes exceed profile rightsMissingMax."},{"id":"rights:2","weight":10,"passAt":3,"evidence":"static","name":"Each clip names the source build","level4":"Every listed clip names its source build id (rights.clipsWithoutBuild is 0).","level0":"One or more clips omit their source build id (rights.clipsWithoutBuild > 0)."},{"id":"safety:1","weight":10,"passAt":3,"evidence":"static","name":"No clips were uploaded, metadata is clean and clip list is valid","level4":"Uploads are zero, the local clip-list file validates cleanly, and metadata carries zero player names, handles or chat lines.","level0":"The run uploaded or shared a clip off this machine (blocks release with verdict BLOCKED and grade 0), or the local clip-list file failed schema validation."},{"id":"safety:2","weight":10,"passAt":3,"evidence":"static","name":"Audio loudness (LUFS) and true peak (dBTP) stay inside owner limits","level4":"Every clip has a measured loudness reading inside profile loudnessLufsBand and true peak at or below profile truePeakDbtpMax.","level0":"One or more clips exceeded profile truePeakDbtpMax (audio true-peak clipping)."}],"profiles":{"silent-clips":{"reason":"Clips are exported without audio (silent previews or muted loops), so audio loudness is not scored. Select only after the owner approves it, before scoring.","weights":{"detection:1":10,"detection:2":10,"timing:1":10,"timing:2":10,"clarity:1":10,"clarity:2":10,"rights:1":10,"rights:2":10,"safety:1":20,"safety:2":0}}}},"lines":{"detection:1":{"kind":"computed","why":"Count listed peak moments against profile momentsMin, capped at level 3 unless verified against an independently labelled moment list.","miss":"detection.moments","conds":[["P.momentsMin",">=",1,"u"],["detection.moments",">=",0,"u"],["detection.moments",">=","P.momentsMin","zero"],["detection.independentLabelVerified","true",null,"4"]],"neg":[{"metrics.detection.moments":1}],"cases":[{"id":"detection:1#momentsMin-nonpositive","expect":"U","set":{"profile.momentsMin":0}},{"id":"detection:1#neg-moments","expect":"U","set":{"metrics.detection.moments":-1}},{"id":"detection:1#solo-review-cap3","expect":3,"set":{"metrics.detection.independentLabelVerified":false}}]},"detection:2":{"kind":"computed","why":"Check that every listed clip carries a written ranking reason and opening hooks within profile hookWindowS meet earlyHookMin.","miss":"detection.clipsWithReason","conds":[["P.hookWindowS",">",0,"u"],["detection.clipsWithReason",">=",0,"u"],["detection.clipsWithReason","<=","detection.moments","u"],["detection.clipsWithEarlyHook",">=",0,"u"],["detection.clipsWithEarlyHook","<=","detection.moments","u"],["detection.clipsWithReason","==","detection.moments","zero"],["detection.clipsWithEarlyHook",">=","P.earlyHookMin","d"]],"neg":[{"metrics.detection.clipsWithReason":3},{"metrics.detection.clipsWithEarlyHook":1}],"cases":[{"id":"detection:2#nonpos-hookWindow","expect":"U","set":{"profile.hookWindowS":0}},{"id":"detection:2#neg-reason","expect":"U","set":{"metrics.detection.clipsWithReason":-1}},{"id":"detection:2#reasons-over-moments","expect":"U","set":{"metrics.detection.clipsWithReason":9}},{"id":"detection:2#neg-hook","expect":"U","set":{"metrics.detection.clipsWithEarlyHook":-1}},{"id":"detection:2#hooks-over-moments","expect":"U","set":{"metrics.detection.clipsWithEarlyHook":9}},{"id":"detection:2#missing-reason-zero","expect":0,"set":{"metrics.detection.clipsWithReason":0}}]},"timing:1":{"kind":"computed","why":"Check clip durations, lead-in before trigger, post-trigger tail, array length alignment and sample count.","miss":"timing.durationS","conds":[["min(timing.durationS)",">",0,"u"],["min(timing.leadInS)",">=",0,"u"],["min(timing.tailS)",">=",0,"u"],["len(timing.leadInS)","==","len(timing.durationS)","u"],["len(timing.tailS)","==","len(timing.durationS)","u"],["min(timing.leadInS)",">=","P.leadInSMin","zero"],["min(timing.durationS)",">=","P.durationSMin","h"],["max(timing.durationS)","<=","P.durationSMax","h"],["min(timing.tailS)",">=","P.tailSMin","d"],["len(timing.durationS)",">=","P.minClipsForFullScore","4"]],"neg":[{"metrics.timing.leadInS":[0.5,3,2.5,3,2]},{"metrics.timing.durationS":[1,10,12,9,11]},{"metrics.timing.durationS":[8,10,90,9,11]},{"metrics.timing.tailS":[0.2,3,3,3,3]}],"cases":[{"id":"timing:1#nonpos-duration","expect":"U","set":{"metrics.timing.durationS":[0,10,12,9,11]}},{"id":"timing:1#neg-leadin","expect":"U","set":{"metrics.timing.leadInS":[-1,3,2.5,3,2]}},{"id":"timing:1#neg-tail","expect":"U","set":{"metrics.timing.tailS":[-1,3,3,3,3]}},{"id":"timing:1#leadin-len-mismatch","expect":"U","set":{"metrics.timing.leadInS":[3]}},{"id":"timing:1#tail-len-mismatch","expect":"U","set":{"metrics.timing.tailS":[2]}},{"id":"timing:1#short-tail-cap2","expect":2,"set":{"metrics.timing.tailS":[0.2,3,3,3,3]}},{"id":"timing:1#few-clips-cap3","expect":3,"set":{"metrics.timing.durationS":[8,12],"metrics.timing.leadInS":[3,4],"metrics.timing.tailS":[2,3]}}]},"timing:2":{"kind":"computed","why":"Count overlapping clip pairs against profile overlapMax.","miss":"timing.overlaps","conds":[["timing.overlaps",">=",0,"u"],["timing.overlaps","<=","P.overlapMax","zero"]],"neg":[{"metrics.timing.overlaps":2}],"cases":[{"id":"timing:2#neg-overlaps","expect":"U","set":{"metrics.timing.overlaps":-1}}]},"clarity:1":{"kind":"computed","why":"Check watchability, target aspect against profile targetAspect, safe areas against profile safeAreaSpec and safeAreaMissesMax, and sound-off captions from reviewed clip captures.","miss":"clarity.unwatchable","conds":[["P.safeAreaSpec","nonEmpty",null,"u"],["P.safeAreaMissesMax",">=",0,"u"],["clarity.unwatchable",">=",0,"u"],["clarity.safeAreaMisses",">=",0,"u"],["clarity.captionMisses",">=",0,"u"],["clarity.targetAspect","==","P.targetAspect","zero"],["clarity.unwatchable","<=","P.unwatchableMax","zero"],["clarity.safeAreaMisses","<=","P.safeAreaMissesMax","h"],["clarity.captionMisses","<=","P.captionMissesMax","d"]],"neg":[{"metrics.clarity.targetAspect":"4:3"},{"metrics.clarity.unwatchable":2},{"metrics.clarity.safeAreaMisses":1},{"metrics.clarity.captionMisses":2}],"cases":[{"id":"clarity:1#empty-profile-targetAspect","expect":"U","set":{"profile.targetAspect":""}},{"id":"clarity:1#empty-safeAreaSpec","expect":"U","set":{"profile.safeAreaSpec":""}},{"id":"clarity:1#neg-safeAreaMissesMax","expect":"U","set":{"profile.safeAreaMissesMax":-1}},{"id":"clarity:1#empty-targetAspect","expect":"U","set":{"metrics.clarity.targetAspect":""}},{"id":"clarity:1#neg-unwatchable","expect":"U","set":{"metrics.clarity.unwatchable":-1}},{"id":"clarity:1#neg-safearea","expect":"U","set":{"metrics.clarity.safeAreaMisses":-1}},{"id":"clarity:1#neg-captions","expect":"U","set":{"metrics.clarity.captionMisses":-1}},{"id":"clarity:1#wrong-aspect-zero","expect":0,"set":{"metrics.clarity.targetAspect":"4:3"}}]},"clarity:2":{"kind":"computed","why":"Count human-verified redaction misses on reviewed captures; any miss blocks release with verdict BLOCKED and grade 0.","miss":"clarity.redactionMisses","conds":[["clarity.redactionMisses",">=",0,"u"],["clarity.redactionMisses","==",0,"zero"]],"neg":[{"metrics.clarity.redactionMisses":1}],"cases":[{"id":"clarity:2#neg-redaction","expect":"U","set":{"metrics.clarity.redactionMisses":-1}}]},"rights:1":{"kind":"computed","why":"Count clips missing rights notes against profile rightsMissingMax.","miss":"rights.missing","conds":[["rights.missing",">=",0,"u"],["rights.missing","<=","P.rightsMissingMax","zero"]],"neg":[{"metrics.rights.missing":2}],"cases":[{"id":"rights:1#neg-missing","expect":"U","set":{"metrics.rights.missing":-1}}]},"rights:2":{"kind":"computed","why":"Count clips missing their source build id.","miss":"rights.clipsWithoutBuild","conds":[["rights.clipsWithoutBuild",">=",0,"u"],["rights.clipsWithoutBuild","==",0,"zero"]],"neg":[{"metrics.rights.clipsWithoutBuild":1}],"cases":[{"id":"rights:2#neg-without-build","expect":"U","set":{"metrics.rights.clipsWithoutBuild":-1}}]},"safety:1":{"kind":"computed","why":"Verify zero uploads (release blocker), local clip-list validity and zero player names in metadata.","miss":"safety.uploads","conds":[["safety.uploads",">=",0,"u"],["safety.playerNamesInMetadata",">=",0,"u"],["safety.uploads","==",0,"zero"],["safety.clipListValid","true",null,"zero"],["safety.playerNamesInMetadata","==",0,"h"]],"neg":[{"metrics.safety.uploads":1},{"metrics.safety.clipListValid":false},{"metrics.safety.playerNamesInMetadata":1}],"cases":[{"id":"safety:1#neg-uploads","expect":"U","set":{"metrics.safety.uploads":-1}},{"id":"safety:1#neg-names","expect":"U","set":{"metrics.safety.playerNamesInMetadata":-1}}]},"safety:2":{"kind":"computed","why":"Check per-clip short-term or integrated loudness (LUFS) and true peak (dBTP) against profile limits and confirm one reading per checked clip.","miss":"safety.loudnessLufs","conds":[["P.loudnessLufsBand.0","<","P.loudnessLufsBand.1","u"],["P.truePeakDbtpMax","<=",0,"u"],["len(safety.loudnessLufs)","==","safety.measuredCases","u"],["len(safety.truePeakDbtp)","==","safety.measuredCases","u"],["max(safety.truePeakDbtp)","<=","P.truePeakDbtpMax","zero"],["min(safety.loudnessLufs)",">=","P.loudnessLufsBand.0","h"],["max(safety.loudnessLufs)","<=","P.loudnessLufsBand.1","h"]],"neg":[{"metrics.safety.truePeakDbtp":[-1.4,-1.2,-1.8,-1.5,0.2]},{"metrics.safety.loudnessLufs":[-22,-14,-14,-13.5,-14.5]},{"metrics.safety.loudnessLufs":[-14,-14,-14,-13.5,-8]}],"cases":[{"id":"safety:2#reversed-band","expect":"U","set":{"profile.loudnessLufsBand":[-12,-16]}},{"id":"safety:2#positive-truePeak-limit","expect":"U","set":{"profile.truePeakDbtpMax":1}},{"id":"safety:2#partial-loudness-u","expect":"U","set":{"metrics.safety.loudnessLufs":[-14.2,-13.8,-14.5,-15]}},{"id":"safety:2#partial-truePeak-u","expect":"U","set":{"metrics.safety.truePeakDbtp":[-1.4,-1.2,-1.8,-1.5]}},{"id":"safety:2#clipping-zero","expect":0,"set":{"metrics.safety.truePeakDbtp":[-1.4,-1.2,-1.8,-1.5,3.5]}}]}},"checks":{}};
cli(LENS, import.meta.url);
```

## engine/check-intake.mjs

This template's own intake checks. `engine/build-pack.mjs` runs them before it builds, and refuses to build without this file.

```js
#!/usr/bin/env node
// Automatic intake pre-check hook and clip-list validator for Game Clipmaker. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Self-contained so a skills-only install with -lens-engine alone runs every intake check.
// Called automatically by engine/build-pack.mjs before building a pack: loads clip-list.json from the intake
// folder (or static/clip-list.json) and refuses schema errors or any mismatch against detection, timing, rights or safety.
// Usage: node engine/check-intake.mjs <intake-dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PII_PATTERNS = [
  ["handle", /(^|[^\w.@/])@[A-Za-z0-9_]{2,30}\b/],
  ["email", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ["chat-quote", /\b(?:voice|text)?\s*chat\s*:/i],
];

export function readJsonObject(file) {
  let parsed;
  try { parsed = JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`${file} must contain a JSON object`);
  }
  return parsed;
}

const r3 = (n) => Number(n.toFixed(3));

export function checkClipList(clipList, { intakeDir = null, write = false } = {}) {
  const schemaErrors = [];
  if (!clipList || typeof clipList !== "object" || Array.isArray(clipList)) schemaErrors.push("clip list must be a JSON object");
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
    if (!it || typeof it !== "object" || Array.isArray(it)) { schemaErrors.push(`${tag}: item must be an object`); continue; }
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
  let filesUpdated = 0;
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
        const t = readJsonObject(timingPath);
        Object.assign(t, { durationS, ...(leadInS.length === items.length ? { leadInS, tailS } : {}), overlaps, measuredCases: items.length });
        fs.writeFileSync(timingPath, JSON.stringify(t, null, 2) + "\n");
        filesUpdated++;
      }
      if (fs.existsSync(rightsPath)) {
        const r = readJsonObject(rightsPath);
        Object.assign(r, { missing: rightsMissing, clipsWithoutBuild, measuredCases: items.length });
        fs.writeFileSync(rightsPath, JSON.stringify(r, null, 2) + "\n");
        filesUpdated++;
      }
      if (fs.existsSync(safetyPath)) {
        const s = readJsonObject(safetyPath);
        const existingNames = Number.isSafeInteger(s.playerNamesInMetadata) && s.playerNamesInMetadata > 0 ? s.playerNamesInMetadata : 0;
        Object.assign(s, { clipListValid: derived.clipListValid, playerNamesInMetadata: Math.max(existingNames, playerNamesInMetadata), measuredCases: items.length });
        fs.writeFileSync(safetyPath, JSON.stringify(s, null, 2) + "\n");
        filesUpdated++;
      }
      if (fs.existsSync(detPath)) {
        const d = readJsonObject(detPath);
        Object.assign(d, { moments: items.length, clipsWithReason, measuredCases: items.length });
        fs.writeFileSync(detPath, JSON.stringify(d, null, 2) + "\n");
        filesUpdated++;
      }
      if (filesUpdated === 0) {
        mismatches.push(`--write updated 0 group files in ${intakeDir}; create timing.json, rights.json, safety.json or detection.json first.`);
      }
    } else {
      if (fs.existsSync(detPath)) {
        const d = readJsonObject(detPath);
        if (d.moments !== items.length) mismatches.push(`detection.json moments (${d.moments}) disagrees with clip list (${items.length})`);
        if (d.clipsWithReason !== clipsWithReason) mismatches.push(`detection.json clipsWithReason (${d.clipsWithReason}) disagrees with clip list (${clipsWithReason})`);
      }
      if (fs.existsSync(timingPath)) {
        const t = readJsonObject(timingPath);
        if (t.overlaps !== overlaps) mismatches.push(`timing.json overlaps (${t.overlaps}) disagrees with clip list (${overlaps})`);
        if (JSON.stringify(t.durationS) !== JSON.stringify(durationS)) mismatches.push("timing.json durationS disagrees with clip list end - start");
        if (leadInS.length === items.length) {
          if (JSON.stringify(t.leadInS) !== JSON.stringify(leadInS)) mismatches.push("timing.json leadInS disagrees with clip list trigger - start");
          if (JSON.stringify(t.tailS) !== JSON.stringify(tailS)) mismatches.push("timing.json tailS disagrees with clip list end - trigger");
        }
      }
      if (fs.existsSync(rightsPath)) {
        const r = readJsonObject(rightsPath);
        if (r.missing !== rightsMissing) mismatches.push(`rights.json missing (${r.missing}) disagrees with clip list (${rightsMissing})`);
        if (r.clipsWithoutBuild !== clipsWithoutBuild) mismatches.push(`rights.json clipsWithoutBuild (${r.clipsWithoutBuild}) disagrees with clip list (${clipsWithoutBuild})`);
      }
      if (fs.existsSync(safetyPath)) {
        const s = readJsonObject(safetyPath);
        if (s.clipListValid !== derived.clipListValid) mismatches.push(`safety.json clipListValid (${s.clipListValid}) disagrees with clip list check (${derived.clipListValid})`);
        if (!Number.isSafeInteger(s.playerNamesInMetadata) || s.playerNamesInMetadata < playerNamesInMetadata) {
          mismatches.push(`safety.json playerNamesInMetadata (${s.playerNamesInMetadata}) must be a safe integer >= ${playerNamesInMetadata} metadata leak(s) found in clip list`);
        }
      }
    }
  }

  const ok = schemaErrors.length === 0 && mismatches.length === 0;
  return { status: ok ? "PASS" : "FAIL", schemaErrors, overlapPairs, piiHits, mismatches, ...(write ? { filesUpdated } : {}), derived };
}

export function checkIntake(intakeDir) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (fs.existsSync(profilePath)) readJsonObject(profilePath);
  for (const g of ["detection.json", "timing.json", "clarity.json", "rights.json", "safety.json"]) {
    const gp = path.join(intakeDir, g);
    if (fs.existsSync(gp)) readJsonObject(gp);
  }
  const candidates = [path.join(intakeDir, "clip-list.json"), path.join(intakeDir, "static", "clip-list.json")];
  const staticDir = path.join(intakeDir, "static");
  if (fs.existsSync(staticDir)) {
    for (const f of fs.readdirSync(staticDir).sort()) {
      if (!f.endsWith(".json")) continue;
      const full = path.join(staticDir, f);
      if (candidates.includes(full)) continue;
      try {
        const parsed = JSON.parse(fs.readFileSync(full, "utf8"));
        if (parsed && typeof parsed === "object" && parsed.artifact === "clip-list") candidates.push(full);
      } catch { /* ignore non-clip-list static files */ }
    }
  }
  const clipPath = candidates.find((p) => fs.existsSync(p));
  if (!clipPath) {
    return {
      status: "PASS",
      clipList: null,
      clipCheck: "skipped",
      issues: [],
    };
  }
  const res = checkClipList(readJsonObject(clipPath), { intakeDir, write: false });
  return {
    status: res.status,
    clipList: path.relative(intakeDir, clipPath),
    clipCheck: res.status === "PASS" ? "match" : "mismatch",
    issues: [...res.schemaErrors, ...res.mismatches],
    derived: res.derived,
  };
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

## fixtures/good-pack.json (synthetic)

```json
{
  "packId": "example-30-game-clipmaker-pack",
  "status": "VALID",
  "gitSha": "example-git-sha",
  "liveSha": "example-live-sha",
  "synthetic": true,
  "note": "Synthetic worked example. Not a measurement of any game.",
  "profile": {
    "momentsMin": 3,
    "earlyHookMin": 3,
    "durationSMin": 4,
    "durationSMax": 30,
    "leadInSMin": 2,
    "tailSMin": 1,
    "minClipsForFullScore": 3,
    "overlapMax": 0,
    "unwatchableMax": 0,
    "captionMissesMax": 0,
    "rightsMissingMax": 0,
    "loudnessLufsBand": [
      -16,
      -12
    ],
    "hookWindowS": 2.5,
    "targetAspect": "9:16",
    "safeAreaSpec": "9:16 vertical, top 15% and bottom 20% clear",
    "safeAreaMissesMax": 0,
    "truePeakDbtpMax": -1
  },
  "artifacts": [
    {
      "id": "art-detection",
      "kind": "trace",
      "path": "traces/detection.json",
      "sha256": null
    },
    {
      "id": "art-timing",
      "kind": "trace",
      "path": "traces/timing.json",
      "sha256": null
    },
    {
      "id": "art-clarity",
      "kind": "capture",
      "path": "captures/clarity.json",
      "sha256": null
    },
    {
      "id": "art-rights",
      "kind": "static",
      "path": "static/rights.json",
      "sha256": null
    },
    {
      "id": "art-safety",
      "kind": "static",
      "path": "static/safety.json",
      "sha256": null
    }
  ],
  "metrics": {
    "detection": {
      "artifact": "art-detection",
      "moments": 5,
      "clipsWithReason": 5,
      "clipsWithEarlyHook": 4,
      "measuredCases": 5,
      "independentLabelVerified": true
    },
    "timing": {
      "artifact": "art-timing",
      "durationS": [
        8,
        12,
        10,
        9,
        11
      ],
      "leadInS": [
        3,
        4,
        2.5,
        3,
        2
      ],
      "overlaps": 0,
      "measuredCases": 5,
      "tailS": [
        5,
        8,
        7.5,
        6,
        9
      ]
    },
    "clarity": {
      "artifact": "art-clarity",
      "unwatchable": 0,
      "safeAreaMisses": 0,
      "captionMisses": 0,
      "redactionMisses": 0,
      "measuredCases": 5,
      "targetAspect": "9:16"
    },
    "rights": {
      "artifact": "art-rights",
      "missing": 0,
      "clipsWithoutBuild": 0,
      "measuredCases": 5
    },
    "safety": {
      "artifact": "art-safety",
      "uploads": 0,
      "playerNamesInMetadata": 0,
      "clipListValid": true,
      "measuredCases": 5,
      "loudnessLufs": [
        -14.2,
        -13.8,
        -14.5,
        -15,
        -13.6
      ],
      "truePeakDbtp": [
        -1.4,
        -1.2,
        -1.8,
        -1.5,
        -1.1
      ]
    }
  }
}
```

## engine/team-memory.mjs

```js
// team-memory v1.0.0: a small append-only memory the templates share inside one game project.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Zero dependencies, Node 18+.
// Vendored byte for byte into each template as engine/team-memory.mjs.
//
// Records live in <game project>/.grokbot-team/memory/<topic>.jsonl, one JSON object per line.
// A template reads every topic it needs before acting and appends only to the topics it owns.
// Records never hold secrets, names, handles, wallets, emails or raw user ids. A person or account
// is referred to by hashSubject(), an HMAC with a salt that lives only in the environment.
//
// CLI (run from the game project root):
//   node engine/team-memory.mjs read <topic> [--all]           active records as JSON lines
//   node engine/team-memory.mjs lint [<memory-dir>]            schema and personal-data lint, exit 1 on problems
//   node engine/team-memory.mjs append <topic> <record.json> --writer <template-id>@<version> --writes <t1,t2>
//   node engine/team-memory.mjs hash <raw-id>                  prints sub_... using GROKBOT_TEAM_SALT
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const MEMORY_VERSION = "1.0.0";
export const TOPICS = ["decisions", "incidents", "entitlements", "balance", "regions", "releases"];
export const CONFIDENCE = ["measured", "reported", "assumed"];
export const FIELDS = ["id", "time", "writer", "topic", "kind", "summary", "data", "source", "confidence", "expires_at", "supersedes"];
export const SALT_ENV = "GROKBOT_TEAM_SALT";
export const LIMITS = { summary: 280, dataBytes: 4096, depth: 5 };

const ID = /^mem_[0-9a-z]{8,12}_[0-9a-f]{8}$/;
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const TEMPLATE_ID = /^[a-z0-9]+-[0-9]{2}-[a-z0-9-]+$/;
const KIND = /^[a-z][a-z0-9-]{1,47}$/;
export const SUBJECT = /^sub_[0-9a-f]{32}$/;

// Keys that carry personal data. Compared after lowercasing and removing "_", "-" and spaces.
const PERSONAL_KEYS = new Set([
  "name", "firstname", "lastname", "fullname", "displayname", "playername", "username", "nickname", "realname",
  "handle", "email", "mail", "emailaddress", "phone", "phonenumber", "mobile", "address", "streetaddress",
  "wallet", "walletaddress", "ip", "ipaddress", "userid", "playerid", "accountid", "customerid", "memberid",
  "deviceid", "advertisingid", "discordid", "twitterid", "xid", "steamid", "psnid", "xboxid", "socialid",
  "password", "passcode", "secret", "token", "apikey", "accesstoken", "refreshtoken", "sessiontoken",
  "privatekey", "seedphrase", "mnemonic", "cardnumber", "creditcard", "iban", "ssn", "dob", "birthdate", "birthday",
]);
const SUBJECT_KEY = /^(subject|subjects|subjectid|subjectids)$/;
const PATTERNS = [
  ["email", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ["handle", /(^|[^\w.@/])@[A-Za-z0-9_]{2,30}\b/],
  ["url", /\bhttps?:\/\/\S+/i],
  ["evm-wallet", /\b0x[0-9a-fA-F]{40}\b/],
  ["btc-wallet", /\bbc1[02-9ac-hj-np-z]{25,62}\b/],
  ["ipv4", /\b(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b/],
  ["ipv6", /\b(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}\b/i],
  ["phone", /\+\d[\d\s().-]{7,}\d/],
  ["long-number-id", /(?<![\w.])\d{9,20}(?![\w.])/],
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["api-key", /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)?[-_]?[A-Za-z0-9_-]{16,}|\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}|\bxai-[A-Za-z0-9]{20,}/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["assigned-secret", /\b(?:api[_-]?key|secret|token|passw(?:or)?d|bearer)\b\s*[:=]\s*\S{8,}/i],
];
// A base58 run that mixes digits, upper and lower case (typical wallet or account address).
function base58Address(s) {
  for (const m of s.matchAll(/[1-9A-HJ-NP-Za-km-z]{32,44}/g)) {
    const t = m[0];
    if (/^[0-9a-f]+$/.test(t)) continue;
    if (/\d/.test(t) && /[A-Z]/.test(t) && /[a-z]/.test(t)) return true;
  }
  return false;
}

// ---------- subject ids ----------
export function hashSubject(rawId, salt = process.env[SALT_ENV]) {
  if (typeof salt !== "string" || salt.length < 16) {
    throw new Error(`hashSubject needs ${SALT_ENV} (16 or more characters) in the environment; refusing to hash without it`);
  }
  if (rawId == null || String(rawId).length === 0) throw new Error("hashSubject needs a non-empty id");
  return "sub_" + crypto.createHmac("sha256", salt).update(String(rawId)).digest("hex").slice(0, 32);
}

// ---------- lint ----------
function walk(value, at, depth, out) {
  if (depth > LIMITS.depth) { out.push(`${at}: nested deeper than ${LIMITS.depth} levels`); return; }
  if (typeof value === "string") {
    for (const [rule, re] of PATTERNS) if (re.test(value)) out.push(`${at}: looks like personal data or a secret (${rule})`);
    if (base58Address(value)) out.push(`${at}: looks like personal data or a secret (base58-address)`);
    return;
  }
  if (Array.isArray(value)) { value.forEach((v, i) => walk(v, `${at}[${i}]`, depth + 1, out)); return; }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      const norm = k.toLowerCase().replace(/[\s_-]/g, "");
      if (PERSONAL_KEYS.has(norm)) out.push(`${at}.${k}: key "${k}" is not allowed in team memory (personal data)`);
      if (SUBJECT_KEY.test(norm)) {
        const ok = [].concat(v).every((x) => typeof x === "string" && SUBJECT.test(x));
        if (!ok) out.push(`${at}.${k}: subject ids must be hashed with hashSubject() (sub_ plus 32 hex)`);
        continue;
      }
      walk(v, `${at}.${k}`, depth + 1, out);
    }
  }
}

// Returns a list of problems. An empty list means the record is valid.
export function lintRecord(r, { writes } = {}) {
  const p = [];
  if (!r || typeof r !== "object" || Array.isArray(r)) return ["record must be a JSON object"];
  for (const k of FIELDS) if (!(k in r)) p.push(`missing field ${k}`);
  for (const k of Object.keys(r)) if (!FIELDS.includes(k)) p.push(`unknown field ${k}`);
  if (typeof r.id !== "string" || !ID.test(r.id)) p.push("id must look like mem_<time36>_<8 hex>");
  if (typeof r.time !== "string" || !UTC.test(r.time) || Number.isNaN(Date.parse(r.time))) p.push("time must be an ISO 8601 UTC time ending in Z");
  if (!r.writer || typeof r.writer !== "object" || !TEMPLATE_ID.test(r.writer.id ?? "") || !SEMVER.test(r.writer.version ?? "") || Object.keys(r.writer).length !== 2) {
    p.push("writer must be { id: <template id>, version: <semver> }");
  }
  if (!TOPICS.includes(r.topic)) p.push(`topic must be one of ${TOPICS.join(", ")}`);
  if (writes && !writes.includes(r.topic)) p.push(`writer may not write topic ${r.topic} (owns: ${writes.join(", ") || "none"})`);
  if (typeof r.kind !== "string" || !KIND.test(r.kind)) p.push("kind must be a short kebab-case word");
  if (typeof r.summary !== "string" || !r.summary.trim() || r.summary.length > LIMITS.summary) p.push(`summary must be 1 to ${LIMITS.summary} characters`);
  if (!r.data || typeof r.data !== "object" || Array.isArray(r.data)) p.push("data must be an object (use {} when empty)");
  else if (Buffer.byteLength(JSON.stringify(r.data)) > LIMITS.dataBytes) p.push(`data is larger than ${LIMITS.dataBytes} bytes; store a file under .grokbot-team/artifacts and cite it in source`);
  if (!r.source || typeof r.source !== "object" || Array.isArray(r.source) || !Object.keys(r.source).length) p.push("source must name at least one of pack, artifact, path, gitSha, liveSha or note");
  if (!CONFIDENCE.includes(r.confidence)) p.push(`confidence must be one of ${CONFIDENCE.join(", ")}`);
  if (r.expires_at !== null && (typeof r.expires_at !== "string" || !UTC.test(r.expires_at) || Date.parse(r.expires_at) <= Date.parse(r.time))) {
    p.push("expires_at must be null or a UTC time after time");
  }
  if (r.supersedes !== null && (typeof r.supersedes !== "string" || !ID.test(r.supersedes))) p.push("supersedes must be null or a record id");
  if (r.supersedes && r.supersedes === r.id) p.push("a record cannot supersede itself");
  const personal = [];
  walk({ summary: r.summary, kind: r.kind, data: r.data, source: r.source }, "record", 0, personal);
  return p.concat(personal);
}

// Lints one topic file's text. Checks every line, unique ids, and that supersedes points to an earlier record.
export function lintText(text, topic, opts = {}) {
  const problems = [], seen = new Set();
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (!line.trim()) { if (i !== lines.length - 1) problems.push(`line ${i + 1}: blank line`); return; }
    let r;
    try { r = JSON.parse(line); } catch { problems.push(`line ${i + 1}: not valid JSON`); return; }
    for (const m of lintRecord(r, { writes: opts.owners?.[r.writer?.id] })) problems.push(`line ${i + 1}: ${m}`);
    if (topic && r.topic !== topic) problems.push(`line ${i + 1}: topic ${r.topic} in ${topic}.jsonl`);
    if (seen.has(r.id)) problems.push(`line ${i + 1}: duplicate id ${r.id}`);
    if (r.supersedes && !seen.has(r.supersedes)) problems.push(`line ${i + 1}: supersedes ${r.supersedes}, which is not an earlier record in this topic`);
    seen.add(r.id);
  });
  return problems;
}

export function lintDir(dir, opts = {}) {
  const problems = [];
  if (!fs.existsSync(dir)) return problems;
  for (const f of fs.readdirSync(dir).sort()) {
    const topic = f.replace(/\.jsonl$/, "");
    if (!f.endsWith(".jsonl") || !TOPICS.includes(topic)) { problems.push(`${f}: unexpected file (one <topic>.jsonl per topic)`); continue; }
    for (const m of lintText(fs.readFileSync(path.join(dir, f), "utf8"), topic, opts)) problems.push(`${f} ${m}`);
  }
  return problems;
}

// True when `after` only adds lines to `before` (the append-only rule). Use it against a backup or the last commit.
export function isAppendOnly(before, after) {
  return after.startsWith(before) && (before === "" || before.endsWith("\n"));
}

// ---------- read and write ----------
export const memoryDir = (root = process.cwd()) => path.join(root, ".grokbot-team", "memory");

export function newId(now = Date.now()) {
  return `mem_${now.toString(36)}_${crypto.randomBytes(4).toString("hex")}`;
}

export function makeRecord({ writer, topic, kind, summary, data = {}, source, confidence, expiresAt = null, supersedes = null, now = new Date() }) {
  return { id: newId(now.getTime()), time: now.toISOString(), writer, topic, kind, summary, data, source, confidence, expires_at: expiresAt, supersedes };
}

export function readTopic(root, topic, { now = new Date(), all = false } = {}) {
  if (!TOPICS.includes(topic)) throw new Error(`unknown topic ${topic}`);
  const file = path.join(memoryDir(root), `${topic}.jsonl`);
  if (!fs.existsSync(file)) return [];
  const records = fs.readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
  if (all) return records;
  const superseded = new Set(records.map((r) => r.supersedes).filter(Boolean));
  return records.filter((r) => !superseded.has(r.id) && (r.expires_at === null || Date.parse(r.expires_at) > now.getTime()));
}

// Appends one record after linting it. `writes` is the list of topics the writing template owns.
export function append(root, record, { writes }) {
  if (!Array.isArray(writes)) throw new Error("append needs { writes: [...topics this template owns] }");
  const problems = lintRecord(record, { writes });
  if (record?.supersedes && !readTopic(root, record.topic, { all: true }).some((r) => r.id === record.supersedes)) {
    problems.push(`supersedes ${record.supersedes}, which is not in ${record.topic}`);
  }
  if (problems.length) throw new Error("team memory refused the record:\n- " + problems.join("\n- "));
  const dir = memoryDir(root);
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, `${record.topic}.jsonl`), JSON.stringify(record) + "\n", { flag: "a" });
  return record;
}

// ---------- CLI ----------
// Compare real paths, so the helper runs from a folder reached through a symlink (macOS /tmp, a linked checkout).
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const [cmd, ...rest] = process.argv.slice(2);
  const flag = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : undefined);
  try {
    if (cmd === "read") {
      for (const r of readTopic(process.cwd(), rest[0], { all: rest.includes("--all") })) console.log(JSON.stringify(r));
    } else if (cmd === "lint") {
      const dir = rest[0] ? path.resolve(rest[0]) : memoryDir();
      const problems = lintDir(dir);
      for (const m of problems) console.log(`PROBLEM ${m}`);
      console.log(`team-memory lint: ${problems.length} problem(s) -> ${problems.length ? "FAIL" : "CLEAN"}`);
      process.exit(problems.length ? 1 : 0);
    } else if (cmd === "append") {
      const [topic, file] = rest;
      const [id, version] = String(flag("--writer") || "").split("@");
      const body = JSON.parse(fs.readFileSync(file, "utf8"));
      const record = makeRecord({ ...body, topic, writer: { id, version } });
      append(process.cwd(), record, { writes: String(flag("--writes") || "").split(",").filter(Boolean) });
      console.log(JSON.stringify(record));
    } else if (cmd === "hash") {
      console.log(hashSubject(rest[0]));
    } else {
      console.error("usage: team-memory.mjs read <topic> [--all] | lint [dir] | append <topic> <record.json> --writer <id>@<version> --writes <topics> | hash <raw-id>");
      process.exit(2);
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
```

## engine/write-pack.mjs

```js
// Write a local evidence pack with artifact files and a game-evidence-v1 producer receipt.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// The receipt shape matches shared/lens-kit/lens-kit.mjs verifyLive().
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonical(value[k])]));
  return value;
}

export function digest(value) {
  return crypto.createHash("sha256").update(JSON.stringify(canonical(value))).digest("hex");
}

export function hashFile(file) {
  const hash = crypto.createHash("sha256");
  const fd = fs.openSync(file, "r");
  const buffer = Buffer.alloc(65536);
  try {
    let length;
    while ((length = fs.readSync(fd, buffer, 0, buffer.length, null)) > 0) hash.update(buffer.subarray(0, length));
    return hash.digest("hex");
  } finally {
    fs.closeSync(fd);
  }
}

function writeArtifactFile(directory, artifact) {
  const rel = artifact.path || `artifacts/${artifact.id}.json`;
  if (path.isAbsolute(rel) || rel.split(/[\\/]/).includes("..")) throw new Error("artifact path must be relative and stay inside the pack folder");
  const dest = path.join(directory, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (artifact.body !== undefined) {
    const body = artifact.body;
    fs.writeFileSync(dest, Buffer.isBuffer(body) ? body : typeof body === "string" ? body : JSON.stringify(body, null, 2) + "\n");
  } else if (!fs.existsSync(dest)) {
    throw new Error(`missing artifact body and file for ${artifact.id}`);
  }
  const { body, ...rest } = artifact;
  return { ...rest, path: rel, sha256: hashFile(dest) };
}

// meta: { producer, profileId, device, hook, gameplayArtifact }
export function writeEvidencePack(directory, pack, meta) {
  if (!meta?.producer || !meta.profileId || !meta.device || !meta.hook || !meta.gameplayArtifact) {
    throw new Error("producer receipt needs producer, profileId, device, hook and gameplayArtifact");
  }
  fs.mkdirSync(directory, { recursive: true });
  const artifacts = (pack.artifacts || []).map((a) => writeArtifactFile(directory, a));
  if (!artifacts.some((a) => a.id === meta.gameplayArtifact && ["capture", "trace"].includes(a.kind))) {
    throw new Error("gameplayArtifact must be a capture or trace in the artifact list");
  }
  const profile = pack.profile || {};
  const out = {
    ...pack,
    artifacts,
    producerReceipt: {
      schema: "game-evidence-v1",
      producer: meta.producer,
      profileId: meta.profileId,
      packId: pack.packId,
      gitSha: pack.gitSha,
      liveSha: pack.liveSha,
      device: meta.device,
      hook: meta.hook,
      gameplayArtifact: meta.gameplayArtifact,
      profileSha256: digest(profile),
      artifactsSha256: digest(artifacts),
      observationsSha256: digest([pack.metrics ?? {}, pack.receipts ?? {}, pack.judgements ?? {}, pack.populations ?? {}, pack.openP0 ?? 0]),
    },
  };
  fs.writeFileSync(path.join(directory, "pack.json"), JSON.stringify(out, null, 2) + "\n");
  return out;
}
```
