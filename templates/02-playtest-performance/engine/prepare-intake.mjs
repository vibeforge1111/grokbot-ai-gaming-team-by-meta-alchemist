#!/usr/bin/env node
// Local intake helper for Playtest and Performance Director. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Derives and verifies primaryFrameMs, frameDeltaMs, extra-device frameMs/p95Ms from raw present-interval
// or timestamp CSV traces, and verifies identity.traceReportedSha against profile.liveSha before packing.
// Usage: node engine/prepare-intake.mjs <intake-dir> [--trace <csv-file>] [--write]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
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

function tracePathFor(intakeDir, name) {
  const clean = name.endsWith(".csv") ? name : `${name}.csv`;
  return path.join(intakeDir, "traces", clean);
}

function firstArrayMismatch(actual, expected, tol = 0.002) {
  for (let i = 0; i < expected.length; i++) {
    if (!Number.isFinite(actual[i]) || Math.abs(actual[i] - expected[i]) > tol) {
      return { index: i, actual: actual[i], expected: expected[i] };
    }
  }
  return null;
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
  const existingPerf = fs.existsSync(perfPath) ? readJson(perfPath) : null;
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
        if (!row || typeof row !== "object") return row;
        const copy = { ...row };
        if (typeof copy.trace === "string" && copy.trace.trim()) {
          const p = tracePathFor(intakeDir, copy.trace.trim());
          if (!fs.existsSync(p)) throw new Error(`device profile trace not found: ${p}`);
          const d = parsePresentCsv(fs.readFileSync(p, "utf8"));
          copy.frameMs = d.primaryFrameMs;
        }
        if (Array.isArray(copy.frameMs) && copy.frameMs.length >= 2 && copy.frameMs.every((v) => Number.isFinite(v) && v > 0)) {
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
        issues.push(`performance.json primaryFrameMs length (${perf.primaryFrameMs?.length ?? 0}) differs from ${path.basename(chosenTrace)} (${derived.primaryFrameMs.length}); run with --write to derive it.`);
      } else {
        const mm = firstArrayMismatch(perf.primaryFrameMs, derived.primaryFrameMs);
        if (mm) {
          issues.push(`performance.json primaryFrameMs[${mm.index}] (${mm.actual}) differs from ${path.basename(chosenTrace)} (${mm.expected}); run with --write to derive it.`);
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
          issues.push(`performance.json frameDeltaMs length (${perf.frameDeltaMs?.length ?? 0}) must equal primaryFrameMs.length - 1 (${expectedDeltas.length}); run with --write to derive it.`);
        } else {
          const dm = firstArrayMismatch(perf.frameDeltaMs, expectedDeltas);
          if (dm) {
            issues.push(`performance.json frameDeltaMs[${dm.index}] (${dm.actual}) does not match |primaryFrameMs[${dm.index + 1}] - primaryFrameMs[${dm.index}]| (${dm.expected}); run with --write to recompute.`);
          }
        }
      }
    }
    if (Array.isArray(perf.deviceProfiles)) {
      for (const row of perf.deviceProfiles) {
        const label = row?.device || row?.caseId || "unknown";
        if (!Array.isArray(row?.frameMs) || row.frameMs.length < 2 || !row.frameMs.every((v) => Number.isFinite(v) && v > 0)) {
          issues.push(`performance.json deviceProfiles row "${label}" needs raw present intervals in frameMs (at least 2 positive numbers); do not rely on a hand-typed p95Ms alone.`);
          continue;
        }
        if (typeof row.trace === "string" && row.trace.trim()) {
          const p = tracePathFor(intakeDir, row.trace.trim());
          if (!fs.existsSync(p)) {
            issues.push(`performance.json deviceProfiles row "${label}" names trace "${row.trace}", but ${path.relative(intakeDir, p)} does not exist.`);
          } else {
            const d = parsePresentCsv(fs.readFileSync(p, "utf8"));
            if (row.frameMs.length !== d.primaryFrameMs.length || firstArrayMismatch(row.frameMs, d.primaryFrameMs)) {
              issues.push(`performance.json deviceProfiles row "${label}" frameMs does not match ${path.relative(intakeDir, p)}; run with --write to derive it.`);
            }
          }
        }
        const expectedP95 = Number(pct(row.frameMs, 95).toFixed(3));
        if (!Number.isFinite(row.p95Ms) || Math.abs(row.p95Ms - expectedP95) > 0.002) {
          issues.push(`performance.json deviceProfiles row "${label}" p95Ms (${row.p95Ms}) does not match p95(frameMs) (${expectedP95}); run with --write to compute it.`);
        }
      }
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
