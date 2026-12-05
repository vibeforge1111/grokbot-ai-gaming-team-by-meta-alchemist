// Intake checks unit tests for Game Level and Environment Design Director (gbf-11-environment-design).
// Created by @meta_alchemist (https://x.com/meta_alchemist).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkIntake } from "../engine/check-intake.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXAMPLE = path.join(ROOT, "fixtures", "example-intake");

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else fs.copyFileSync(from, to);
  }
}

function withTempIntake(mutate) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "env-intake-"));
  try {
    copyDir(EXAMPLE, tmp);
    if (mutate) mutate(tmp);
    return checkIntake(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function editJson(dir, rel, fn) {
  const file = path.join(dir, rel);
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  fn(data);
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// 1. Valid synthetic example intake passes cleanly.
{
  const res = checkIntake(EXAMPLE);
  assert.equal(res.status, "PASS", `expected PASS, got ${JSON.stringify(res)}`);
  assert.equal(res.issues.length, 0);
}

// 2. Wrong sightlines schema is refused.
{
  const res = withTempIntake((d) => editJson(d, "case-receipts.json", (r) => { r.sightlines[0].schema = "sightline-v2"; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("sightline-v1")));
}

// 3. Mismatched sightline seed is refused.
{
  const res = withTempIntake((d) => editJson(d, "case-receipts.json", (r) => { r.sightlines[0].seed = "other-seed"; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("seed")));
}

// 4. Mismatched sightline captureFps is refused.
{
  const res = withTempIntake((d) => editJson(d, "case-receipts.json", (r) => { r.sightlines[0].captureFps = 30; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("captureFps")));
}

// 5. baselineDevice inside compareDevices is refused.
{
  const res = withTempIntake((d) => editJson(d, "profile.json", (p) => { p.compareDevices.push(p.baselineDevice); }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("compareDevices")));
}

// 6. Self-comparing colourSamples row is refused.
{
  const res = withTempIntake((d) => editJson(d, "case-receipts.json", (r) => { r.colourSamples[0].baseline = r.colourSamples[0].device; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("cannot both be")));
}

// 7. Mismatched colourSamples material is refused.
{
  const res = withTempIntake((d) => editJson(d, "case-receipts.json", (r) => { r.colourSamples[0].material = "sandstone-trim"; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("material")));
}

// 8. Missing receipt hex pair in consistency.pairs is refused.
{
  const res = withTempIntake((d) => editJson(d, "consistency.json", (c) => { c.pairs = c.pairs.slice(1); }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("consistency.pairs")));
}

console.log("check-intake.test.mjs: PASS (8 checks)");
