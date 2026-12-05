#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Producer round-trip, missing-file refusal, and growth-check range guard tests.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { LENS } from "../engine/lens.mjs";
import { grade } from "../engine/lens-kit.mjs";

const here = fileURLToPath(new URL("..", import.meta.url));
const run = (args) => spawnSync(process.execPath, args, { cwd: here, encoding: "utf8" });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gbf17-build-"));

try {
  // 1. Round trip: fixtures/example-intake -> build-pack.mjs -> lens.mjs -> PASS 100.
  const outDir = path.join(tmp, "pack-ok");
  const built = run(["engine/build-pack.mjs", "fixtures/example-intake", "--out", outDir]);
  assert.equal(built.status, 0, built.stderr);
  const graded = run(["engine/lens.mjs", path.join(outDir, "pack.json")]);
  assert.equal(graded.status, 0, graded.stderr);
  const rec = JSON.parse(graded.stdout);
  assert.equal(rec.verdict, "PASS");
  assert.equal(rec.grade, 100);
  assert.equal(rec.coverage, 1);
  assert.equal(rec.synthetic, true);

  // 2. Refusal when an evidence file cited by a group is removed from a real intake.
  const brokenIntake = path.join(tmp, "intake-missing");
  fs.cpSync(path.join(here, "fixtures", "example-intake"), brokenIntake, { recursive: true });
  const profPath = path.join(brokenIntake, "profile.json");
  const prof = JSON.parse(fs.readFileSync(profPath, "utf8"));
  prof.synthetic = false;
  fs.writeFileSync(profPath, JSON.stringify(prof, null, 2));
  fs.rmSync(path.join(brokenIntake, "captures", "art-icons.json"));
  const refused = run(["engine/build-pack.mjs", brokenIntake, "--out", path.join(tmp, "pack-bad")]);
  assert.notEqual(refused.status, 0, "missing evidence file must be refused");
  assert.match(refused.stderr, /art-icons/, refused.stderr);

  // 3. Growth-check range guards turn impossible packing/atlasDims values into U (pass: null).
  const good = JSON.parse(fs.readFileSync(path.join(here, "fixtures", "good-pack.json"), "utf8"));
  for (const [checkId, mutate] of [
    ["atlas-packing", (p) => { p.metrics.packing.occupancy = 1.5; }],
    ["atlas-packing", (p) => { p.metrics.packing.occupancy = 0; }],
    ["atlas-packing", (p) => { p.metrics.packing.paddingPx = -1; }],
    ["atlas-limits", (p) => { p.metrics.atlasDims.maxSidePx = 0; }],
    ["atlas-limits", (p) => { p.metrics.atlasDims.decodedBytesPerScene = -10; }],
  ]) {
    const copy = structuredClone(good);
    mutate(copy);
    const res = grade(LENS, copy);
    const chk = res.checks.find((c) => c.id === checkId);
    assert.equal(chk?.level, "U", `${checkId} must read U on impossible value`);
    assert.equal(chk?.pass, null);
  }

  // 4. check-intake.mjs refuses out-of-axis or duplicate atlasMatrix cases, while accepting non-full-product shipped subsets.
  const badAxisIntake = path.join(tmp, "intake-bad-axis");
  fs.cpSync(path.join(here, "fixtures", "example-intake"), badAxisIntake, { recursive: true });
  const badAxisProf = JSON.parse(fs.readFileSync(path.join(badAxisIntake, "profile.json"), "utf8"));
  badAxisProf.cases.atlasMatrix[0].filter = "trilinear";
  fs.writeFileSync(path.join(badAxisIntake, "profile.json"), JSON.stringify(badAxisProf, null, 2));
  const badAxisRes = run(["engine/build-pack.mjs", badAxisIntake, "--out", path.join(tmp, "pack-bad-axis")]);
  assert.notEqual(badAxisRes.status, 0, "out-of-axis filter must be refused");
  assert.match(badAxisRes.stderr, /atlasFilters/, badAxisRes.stderr);

  const dupTupleIntake = path.join(tmp, "intake-dup-tuple");
  fs.cpSync(path.join(here, "fixtures", "example-intake"), dupTupleIntake, { recursive: true });
  const dupProf = JSON.parse(fs.readFileSync(path.join(dupTupleIntake, "profile.json"), "utf8"));
  dupProf.cases.atlasMatrix.push({ ...dupProf.cases.atlasMatrix[0], id: "duplicate-combo" });
  fs.writeFileSync(path.join(dupTupleIntake, "profile.json"), JSON.stringify(dupProf, null, 2));
  const dupRes = run(["engine/build-pack.mjs", dupTupleIntake, "--out", path.join(tmp, "pack-dup")]);
  assert.notEqual(dupRes.status, 0, "duplicate atlasMatrix tuple must be refused");
  assert.match(dupRes.stderr, /duplicate combination/, dupRes.stderr);

  // 5. tierSeparation checks drawnFirst/drawnSecond against reference drift and separation, and icons:1 bleed is never hidden by missing device.
  const drifted = structuredClone(good);
  drifted.receipts.tierSeparation[0].drawnFirst = "#000000";
  assert.equal(grade(LENS, drifted).lines.find((l) => l.id === "reward-art:2")?.level, 2);

  const collapsed = structuredClone(good);
  collapsed.receipts.tierSeparation[0].drawnSecond = collapsed.receipts.tierSeparation[0].drawnFirst;
  assert.equal(grade(LENS, collapsed).lines.find((l) => l.id === "reward-art:2")?.level, 0);

  const partialBleed = structuredClone(good);
  partialBleed.metrics.icons.devices = ["desktop"];
  partialBleed.metrics.icons.bleedPixels = 3;
  assert.equal(grade(LENS, partialBleed).lines.find((l) => l.id === "icons:1")?.level, 0);

  console.log(JSON.stringify({ status: "PASS", suite: "gbf-17 build-pack", checks: 12 }));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
