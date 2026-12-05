// Intake checks for Game Level and Environment Design Director (gbf-11-environment-design). Created by @meta_alchemist (https://x.com/meta_alchemist).
// Runs automatically from engine/build-pack.mjs before sealing a pack. Refuses mismatched case metadata
// (wrong schema, seed, route, camera, captureFps or device/material pairing) so bad receipts never get misread as art defects.
import fs from "node:fs";
import path from "node:path";

function readOptionalJson(file) {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { return null; }
}

export function checkIntake(dir) {
  const issues = [];
  const profile = readOptionalJson(path.join(dir, "profile.json"));
  const receipts = readOptionalJson(path.join(dir, "case-receipts.json"));
  const consistency = readOptionalJson(path.join(dir, "consistency.json"));
  if (!profile) return { status: "PASS", issues };

  // Sightline receipt metadata checks: reject mismatched schema, seed, route, camera, captureFps or expectedVisible on intake.
  if (Array.isArray(receipts?.sightlines) && Array.isArray(profile.cases?.sightlines)) {
    const cases = new Map(profile.cases.sightlines.map((c) => [c?.id, c]));
    for (const row of receipts.sightlines) {
      const target = cases.get(row?.id);
      if (!target) continue;
      if (row.schema !== "sightline-v1") issues.push(`sightlines/${row.id}: schema "${row.schema}" does not match sightline-v1.`);
      for (const field of ["seed", "route", "camera", "expectedVisible"]) {
        if (row[field] !== undefined && target[field] !== undefined && row[field] !== target[field]) {
          issues.push(`sightlines/${row.id}: ${field} (${JSON.stringify(row[field])}) does not match profile.cases.sightlines (${JSON.stringify(target[field])}).`);
        }
      }
      if (profile.captureFps !== undefined && row.captureFps !== undefined && row.captureFps !== profile.captureFps) {
        issues.push(`sightlines/${row.id}: captureFps (${row.captureFps}) does not match profile.captureFps (${profile.captureFps}).`);
      }
    }
  }

  // Colour comparison device/material pairing checks.
  if (profile.baselineDevice && Array.isArray(profile.compareDevices) && profile.compareDevices.includes(profile.baselineDevice)) {
    issues.push(`profile.compareDevices must list only non-baseline devices; remove baselineDevice "${profile.baselineDevice}".`);
  }
  if (Array.isArray(receipts?.colourSamples) && Array.isArray(profile.cases?.colourSamples)) {
    const cases = new Map(profile.cases.colourSamples.map((c) => [c?.id, c]));
    for (const row of receipts.colourSamples) {
      const target = cases.get(row?.id);
      if (row?.device && row?.baseline && row.device === row.baseline) {
        issues.push(`colourSamples/${row.id}: device and baseline cannot both be "${row.device}".`);
      }
      if (!target) continue;
      for (const field of ["device", "baseline", "material"]) {
        if (row[field] !== undefined && target[field] !== undefined && row[field] !== target[field]) {
          issues.push(`colourSamples/${row.id}: ${field} (${JSON.stringify(row[field])}) does not match profile.cases.colourSamples (${JSON.stringify(target[field])}).`);
        }
      }
    }
    if (Array.isArray(consistency?.pairs)) {
      const pairSet = new Set(consistency.pairs.map((p) => Array.isArray(p) ? `${String(p[0]).toLowerCase()}|${String(p[1]).toLowerCase()}` : ""));
      for (const row of receipts.colourSamples) {
        if (typeof row?.hex !== "string" || typeof row?.baselineHex !== "string") continue;
        const fwd = `${row.hex.toLowerCase()}|${row.baselineHex.toLowerCase()}`;
        const rev = `${row.baselineHex.toLowerCase()}|${row.hex.toLowerCase()}`;
        if (!pairSet.has(fwd) && !pairSet.has(rev)) {
          issues.push(`consistency.pairs does not include the colourSamples/${row.id} hex pair [${row.hex}, ${row.baselineHex}].`);
        }
      }
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}
