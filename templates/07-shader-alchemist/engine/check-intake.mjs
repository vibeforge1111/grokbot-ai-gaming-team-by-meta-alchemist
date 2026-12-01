#!/usr/bin/env node
// Local intake pre-check for TSL and WebGPU Shader Alchemist. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Scans every evidence file in an intake folder for secret patterns and checks logReportedSha against liveSha.
// Usage: node engine/check-intake.mjs <intake-dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SECRET_PATTERNS = [
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["api-key", /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)?[-_]?[A-Za-z0-9_-]{16,}|\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}|\bxai-[A-Za-z0-9]{20,}/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["assigned-secret", /\b(?:api[_-]?key|secret|token|passw(?:or)?d|bearer)\b\s*[:=]\s*\S{8,}/i],
];

const EVIDENCE_DIRS = ["traces", "captures", "static", "config"];

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir).sort()) {
    if (name.startsWith(".")) continue;
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isFile()) out.push(full);
  }
  return out;
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
}

export function checkIntake(intakeDir) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (!fs.existsSync(profilePath)) throw new Error(`no profile.json in ${intakeDir}`);
  const profile = readJson(profilePath);
  const issues = [];
  const secretHits = [];
  const files = [
    ...walkFiles(intakeDir).filter((f) => f.endsWith(".json")),
    ...EVIDENCE_DIRS.flatMap((sub) => walkFiles(path.join(intakeDir, sub))),
  ];
  for (const file of files) {
    const rel = path.relative(intakeDir, file);
    const text = fs.readFileSync(file, "utf8");
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      for (const [kind, re] of SECRET_PATTERNS) {
        if (re.test(lines[i])) {
          secretHits.push({ file: rel, line: i + 1, kind });
        }
      }
    }
  }
  if (secretHits.length) {
    issues.push(`found ${secretHits.length} potential secret(s) in intake files: ${secretHits.map((h) => `${h.file}:${h.line} (${h.kind})`).join(", ")}. Remove secrets before building a pack.`);
  }
  let shaCheck = "skipped";
  const safetyPath = path.join(intakeDir, "safety.json");
  if (fs.existsSync(safetyPath)) {
    const safety = readJson(safetyPath);
    if (typeof safety.logReportedSha === "string" && safety.logReportedSha.trim()) {
      const matches = safety.logReportedSha.trim() === String(profile.liveSha || "").trim();
      shaCheck = matches ? "match" : "mismatch";
      if (safety.logMatchesLiveSha === true && !matches) {
        issues.push(`safety.json sets logMatchesLiveSha true, but logReportedSha (${safety.logReportedSha}) differs from profile.liveSha (${profile.liveSha}).`);
      }
    } else if (safety.logMatchesLiveSha === true) {
      shaCheck = "missing-reported-sha";
      issues.push("safety.json sets logMatchesLiveSha true without a non-empty logReportedSha.");
    }
  }
  const parityPath = path.join(intakeDir, "parity.json");
  if (fs.existsSync(parityPath)) {
    const parity = readJson(parityPath);
    if (Array.isArray(parity.maxDiff) && Number.isSafeInteger(parity.measuredCases) && parity.maxDiff.length !== parity.measuredCases) {
      issues.push(`parity.json maxDiff length (${parity.maxDiff.length}) must equal measuredCases (${parity.measuredCases}): record the real measured diff for every compared view.`);
    }
  }
  return { status: issues.length ? "FAIL" : "PASS", filesScanned: files.length, secretHits, shaCheck, issues };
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
