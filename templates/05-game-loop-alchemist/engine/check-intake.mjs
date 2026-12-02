// Intake checks for Game Loop Alchemist (gbf-05-game-loop-alchemist). Created by @meta_alchemist (https://x.com/meta_alchemist).
// Runs automatically from engine/build-pack.mjs before sealing a pack. Refuses:
// 1. Stale gitSha, liveSha or scope in artifacts.json that disagrees with profile.json (which would otherwise leave every line U).
// 2. Missing row-binding profile keys (goalKey, stateKey, consequenceKey, choiceKey, cohort, window) when the matching group file is present.
import fs from "node:fs";
import path from "node:path";

const GROUP_PROFILE_KEYS = {
  goal: ["goalKey"],
  state: ["stateKey"],
  feedback: ["consequenceKey"],
  choice: ["choiceKey"],
  return: ["cohort", "window"],
};

function readOptionalJson(file) {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { return null; }
}

const nonblank = (v) => typeof v === "string" && v.trim().length > 0;

export function checkIntake(dir) {
  const issues = [];
  const profile = readOptionalJson(path.join(dir, "profile.json"));
  if (!profile) return { status: "PASS", issues };

  // 1. Verify artifacts.json entries match profile.json gitSha, liveSha and scope.
  const artifacts = readOptionalJson(path.join(dir, "artifacts.json"));
  if (Array.isArray(artifacts)) {
    for (const entry of artifacts) {
      const id = entry?.id || "(unnamed artifact)";
      for (const field of ["gitSha", "liveSha", "scope"]) {
        if (nonblank(profile[field]) && entry?.[field] !== undefined && entry[field] !== profile[field]) {
          issues.push(`artifacts.json/${id}: ${field} (${JSON.stringify(entry[field])}) does not match profile.json (${JSON.stringify(profile[field])}). Update artifacts.json before sealing.`);
        }
      }
    }
  }

  // 2. Verify required row-binding profile keys exist for every present group file.
  for (const [group, keys] of Object.entries(GROUP_PROFILE_KEYS)) {
    if (!fs.existsSync(path.join(dir, `${group}.json`))) continue;
    for (const key of keys) {
      if (!nonblank(profile[key])) {
        issues.push(`profile.json is missing required key "${key}" needed by ${group}.json.`);
      }
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}
