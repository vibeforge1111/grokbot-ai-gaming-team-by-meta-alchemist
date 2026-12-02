// Intake checks unit tests for Sound Effects and Adaptive Music Director (gbf-13-audio-director).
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
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "audio-intake-"));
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

// 2. voiceStress cap mismatch is refused.
{
  const res = withTempIntake((d) => editJson(d, "case-receipts.json", (r) => { r.voiceStress[0].cap = 24; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("profile.voiceCap")));
}

// 3. voiceStress attempted <= cap (non-stress) is refused.
{
  const res = withTempIntake((d) => editJson(d, "case-receipts.json", (r) => { r.voiceStress[0].attempted = 32; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("voice stealing")));
}

// 4. voiceStress stolen === 0 despite attempted > cap and peak <= cap is refused.
{
  const res = withTempIntake((d) => editJson(d, "case-receipts.json", (r) => { r.voiceStress[0].stolen = 0; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("stolen is 0")));
}

// 5. Single-cue mixedPeak burst (simultaneous <= 1) is refused.
{
  const res = withTempIntake((d) => editJson(d, "case-receipts.json", (r) => { r.mixedPeak[0].simultaneous = 1; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("simultaneous")));
}

// 6. Mismatched transition expectedGainChangeDb is refused.
{
  const res = withTempIntake((d) => editJson(d, "case-receipts.json", (r) => { r.transitions[0].expectedGainChangeDb = 0; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("expectedGainChangeDb")));
}

// 7. Mismatched captionEvents cue is refused.
{
  const res = withTempIntake((d) => editJson(d, "case-receipts.json", (r) => { r.captionEvents[0].cue = "other-cue"; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("captionEvents/arrival")));
}

console.log("check-intake.test.mjs: PASS (7 checks)");
