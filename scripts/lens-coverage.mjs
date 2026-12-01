#!/usr/bin/env node
// Two reports on a template's lens, for anyone tightening a rubric. Created by @meta_alchemist (https://x.com/meta_alchemist).
// 1. Untested conditions: a condition whose removal leaves every negative fixture still passing has no failing case.
// 2. Reachable levels: the levels each line can produce, from its condition tiers, next to the anchors RUBRIC.json writes.
// Usage: node scripts/lens-coverage.mjs <template-dir> [--json]      Exit 0 always: this is a report, not a gate.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { runFixtures } from "../shared/lens-kit/lens-kit.mjs";

const dir = path.resolve(process.argv[2] || "");
if (!process.argv[2] || !fs.existsSync(path.join(dir, "engine", "lens.mjs"))) { console.error("usage: node scripts/lens-coverage.mjs <template-dir> [--json]"); process.exit(2); }
const { LENS } = await import(pathToFileURL(path.join(dir, "engine", "lens.mjs")));
const good = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "good-pack.json"), "utf8"));
const rubric = JSON.parse(fs.readFileSync(path.join(dir, "RUBRIC.json"), "utf8"));
const CAP = { z: 0, zero: 0, h: 1, d: 2, "4": 3 };
const untested = [], levels = [];
for (const [id, spec] of Object.entries(LENS.lines)) {
  if (spec.kind === "judged" || !Array.isArray(spec.conds)) continue;
  spec.conds.forEach((cond, i) => {
    const copy = structuredClone(LENS);
    copy.lines[id].conds = spec.conds.filter((_, j) => j !== i);
    if (runFixtures(copy, good, { line: id }).status === "PASS") untested.push({ line: id, condition: cond.slice(0, 3).join(" "), tier: cond[3] ?? "d" });
  });
  const reach = [...new Set([4, ...spec.conds.filter((c) => c[3] !== "u").map((c) => CAP[c[3] ?? "d"] ?? 2)])].sort();
  const anchors = Object.keys(rubric.lines.find((l) => l.id === id)?.anchors || {}).filter((k) => /^[0-4]$/.test(k)).map(Number);
  levels.push({ line: id, reachable: reach, anchored: anchors, unreachableAnchors: anchors.filter((a) => !reach.includes(a)) });
}
const report = { template: LENS.rubric.id, untested, levels };
if (process.argv.includes("--json")) console.log(JSON.stringify(report, null, 1));
else {
  console.log(`${LENS.rubric.id}: ${untested.length} condition(s) with no failing case`);
  for (const u of untested) console.log(`  untested  ${u.line}  ${u.condition}  (tier ${u.tier})`);
  for (const l of levels) if (l.unreachableAnchors.length) console.log(`  anchor    ${l.line}  levels ${l.unreachableAnchors.join(", ")} are written but the engine can only give ${l.reachable.join(", ")}`);
}
