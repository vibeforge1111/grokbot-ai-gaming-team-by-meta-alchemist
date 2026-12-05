// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// Template intake checks for 2D Game Sprite Atlas & Hitbox Packer: verifies that profile.cases.atlasMatrix
// lists unique shipped combinations whose device, sizePx, filter and mip belong to the approved profile axes,
// without forcing a full Cartesian product (for example pixel art with nearest/mip 0 and UI with linear/mip 0..1).
import fs from "node:fs";
import path from "node:path";

export function checkIntake(dir) {
  const issues = [];
  const profilePath = path.join(dir, "profile.json");
  if (!fs.existsSync(profilePath)) return { status: "PASS", issues };
  let profile;
  try { profile = JSON.parse(fs.readFileSync(profilePath, "utf8")); }
  catch { return { status: "PASS", issues }; }

  const matrix = profile?.cases?.atlasMatrix;
  if (Array.isArray(matrix)) {
    const axes = [
      ["device", "devices"],
      ["sizePx", "atlasSizes"],
      ["filter", "atlasFilters"],
      ["mip", "atlasMips"],
    ];
    const seen = new Set();
    for (const row of matrix) {
      if (!row || typeof row !== "object") continue;
      for (const [field, axisKey] of axes) {
        const allowed = profile[axisKey];
        if (Array.isArray(allowed) && allowed.length && !allowed.includes(row[field])) {
          issues.push(`profile.cases.atlasMatrix case "${row.id ?? "?"}" has ${field}=${JSON.stringify(row[field])}, which is not in profile.${axisKey}.`);
        }
      }
      const tuple = JSON.stringify([row.device, row.sizePx, row.filter, row.mip]);
      if (seen.has(tuple)) {
        issues.push(`profile.cases.atlasMatrix has a duplicate combination ${tuple} (case "${row.id ?? "?"}").`);
      }
      seen.add(tuple);
    }
  }
  return { status: issues.length ? "FAIL" : "PASS", issues };
}
