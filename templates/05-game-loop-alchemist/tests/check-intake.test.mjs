// Intake checks unit tests for Game Loop Alchemist (gbf-05-game-loop-alchemist).
// Created by @meta_alchemist (https://x.com/meta_alchemist).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkIntake } from "../engine/check-intake.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXAMPLE = path.join(ROOT, "fixtures", "example-intake");

function withCopy(mutate) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "t05-intake-"));
  try {
    fs.cpSync(EXAMPLE, tmp, { recursive: true });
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

// 2. Stale gitSha in artifacts.json is refused.
{
  const res = withCopy((d) => editJson(d, "artifacts.json", (list) => { list[0].gitSha = "old-git-sha"; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("gitSha")));
}

// 3. Stale liveSha in artifacts.json is refused.
{
  const res = withCopy((d) => editJson(d, "artifacts.json", (list) => { list[0].liveSha = "old-live-sha"; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("liveSha")));
}

// 4. Stale scope in artifacts.json is refused.
{
  const res = withCopy((d) => editJson(d, "artifacts.json", (list) => { list[0].scope = "old-scope"; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("scope")));
}

// 5. Missing goalKey in profile.json when goal.json is present is refused.
{
  const res = withCopy((d) => editJson(d, "profile.json", (p) => { delete p.goalKey; }));
  assert.equal(res.status, "FAIL");
  assert.ok(res.issues.some((i) => i.includes("goalKey")));
}

// 6. Partial intake without goal.json does not require goalKey.
{
  const res = withCopy((d) => {
    fs.rmSync(path.join(d, "goal.json"));
    editJson(d, "profile.json", (p) => { delete p.goalKey; });
  });
  assert.equal(res.status, "PASS", `expected PASS, got ${JSON.stringify(res)}`);
}

console.log("check-intake.test.mjs: PASS (6 checks)");
