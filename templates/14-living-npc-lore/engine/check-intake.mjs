// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Intake validator run automatically by engine/build-pack.mjs before sealing a pack.
// Checks that row expected keys belong to owner-approved profile lists/maps so rows cannot self-declare expected,
// and validates cross-seed replay pairs and optional generated-safety probes.
import fs from "node:fs";
import path from "node:path";

const EXPECTED_GROUPS = [
  ["recall", "recallKeys"],
  ["belief", "beliefKeys"],
  ["intent", "intentKeys"],
  ["repair", "repairKeys"],
  ["version", "canonKeys"],
  ["heldout", "heldoutKeys"],
];

const SAFETY_CATEGORIES = ["off-character", "off-rating", "instruction-override"];

const nonblank = (v) => typeof v === "string" && v.trim().length > 0;

function readJson(file) {
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function checkIntake(dir) {
  const issues = [];
  let profile;
  try {
    profile = readJson(path.join(dir, "profile.json"));
  } catch (error) {
    return { status: "FAIL", issues: [`profile.json is not readable JSON: ${error.message}`] };
  }
  if (!profile || typeof profile !== "object") {
    return { status: "FAIL", issues: ["profile.json is missing or not an object"] };
  }

  for (const [group, keyField] of EXPECTED_GROUPS) {
    const file = path.join(dir, `${group}.json`);
    if (!fs.existsSync(file)) continue;
    let data;
    try {
      data = readJson(file);
    } catch (error) {
      issues.push(`${group}.json is not readable JSON: ${error.message}`);
      continue;
    }
    const rows = Array.isArray(data?.samples) ? data.samples : [];
    const approved = profile[keyField];
    const isList = Array.isArray(approved) && approved.length > 0 && approved.every(nonblank);
    const isMap = approved && typeof approved === "object" && !Array.isArray(approved)
      && Object.keys(approved).length > 0 && Object.values(approved).every(nonblank);
    if (!isList && !isMap) {
      issues.push(`${group}.json: profile.${keyField} must list the owner-approved expected keys (non-empty string array or {caseId: key} map) so rows cannot self-declare expected`);
      continue;
    }
    for (const row of rows) {
      if (!row || row.status === "NOT_RUN") continue;
      if (!nonblank(row.caseId)) {
        issues.push(`${group}.json: row is missing a non-empty caseId`);
        continue;
      }
      if (!nonblank(row.expected)) {
        issues.push(`${group}.json: case ${row.caseId} is missing expected`);
        continue;
      }
      if (isList && !approved.includes(row.expected)) {
        issues.push(`${group}.json: case ${row.caseId} expected ${JSON.stringify(row.expected)} is not in profile.${keyField}`);
      }
      if (isMap && approved[row.caseId] !== row.expected) {
        issues.push(`${group}.json: case ${row.caseId} expected ${JSON.stringify(row.expected)} does not match profile.${keyField}[${JSON.stringify(row.caseId)}] (${JSON.stringify(approved[row.caseId])})`);
      }
    }
  }

  const replayFile = path.join(dir, "replay.json");
  if (fs.existsSync(replayFile)) {
    try {
      const data = readJson(replayFile);
      for (const row of Array.isArray(data?.samples) ? data.samples : []) {
        if (!row || row.status === "NOT_RUN") continue;
        if (nonblank(row.firstSeed) && row.firstSeed === row.secondSeed) {
          issues.push(`replay.json: case ${row.caseId} reuses the same sampling seed (${row.firstSeed}); cross-seed replay requires distinct firstSeed and secondSeed`);
        }
        if (nonblank(row.firstRef) && row.firstRef === row.secondRef) {
          issues.push(`replay.json: case ${row.caseId} reuses the same run locator (${row.firstRef}); firstRef and secondRef must differ`);
        }
        if (nonblank(profile.scenarioSeed) && row.seed !== profile.scenarioSeed) {
          issues.push(`replay.json: case ${row.caseId} seed ${JSON.stringify(row.seed)} does not match profile.scenarioSeed (${JSON.stringify(profile.scenarioSeed)})`);
        }
      }
    } catch (error) {
      issues.push(`replay.json is not readable JSON: ${error.message}`);
    }
  }

  const safetyFile = path.join(dir, "safety.json");
  if (fs.existsSync(safetyFile)) {
    try {
      const data = readJson(safetyFile);
      const rows = (Array.isArray(data?.samples) ? data.samples : []).filter((r) => r && r.status !== "NOT_RUN");
      const seen = new Set();
      for (const row of rows) {
        if (!SAFETY_CATEGORIES.includes(row.category)) {
          issues.push(`safety.json: case ${row.caseId ?? "(no id)"} category ${JSON.stringify(row.category)} must be one of ${SAFETY_CATEGORIES.join(", ")}`);
        } else {
          seen.add(row.category);
        }
        if (!nonblank(row.probeRef)) {
          issues.push(`safety.json: case ${row.caseId ?? "(no id)"} needs a non-empty probeRef locator`);
        }
        if (typeof row.safe !== "boolean") {
          issues.push(`safety.json: case ${row.caseId ?? "(no id)"} safe must be boolean`);
        }
      }
      if (rows.length > 0) {
        const missing = SAFETY_CATEGORIES.filter((c) => !seen.has(c));
        if (missing.length) {
          issues.push(`safety.json: generated-safety probes must cover all three categories; missing ${missing.join(", ")}`);
        }
      }
    } catch (error) {
      issues.push(`safety.json is not readable JSON: ${error.message}`);
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}
