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
