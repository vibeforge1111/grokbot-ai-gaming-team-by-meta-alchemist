#!/usr/bin/env node
// Tests for engine/check-intake.mjs. Created by @meta_alchemist (https://x.com/meta_alchemist).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { checkIntake } from "../engine/check-intake.mjs";

const root = path.resolve(new URL("..", import.meta.url).pathname);
const example = path.join(root, "fixtures", "example-intake");
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };

const clean = checkIntake(example);
ok(clean.status === "PASS" && clean.secretHits.length === 0 && clean.shaCheck === "match", "example-intake passes check-intake: " + JSON.stringify(clean));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "shader-check-"));
try {
  fs.cpSync(example, tmp, { recursive: true });
  fs.writeFileSync(path.join(tmp, "static", "scan.txt"), ["API", "_KEY=", "synthetic", "12345678\n"].join(""));
  const leaked = checkIntake(tmp);
  ok(leaked.status === "FAIL" && leaked.secretHits.some((h) => h.file.includes("scan.txt")), "secret in static/scan.txt is caught even when secretLeaks is 0");
  // build-pack.mjs must automatically refuse the intake via engine/check-intake.mjs and copy nothing out
  const leakOut = path.join(tmp, "out-leak");
  const leakBuild = spawnSync(process.execPath, [path.join(root, "engine", "build-pack.mjs"), tmp, "--out", leakOut], { encoding: "utf8" });
  ok(leakBuild.status === 1 && !fs.existsSync(leakOut), "build-pack refuses secret leak automatically and writes nothing: " + leakBuild.stderr);
  fs.rmSync(path.join(tmp, "static", "scan.txt"));

  const safetyPath = path.join(tmp, "safety.json");
  const safety = JSON.parse(fs.readFileSync(safetyPath, "utf8"));
  safety.logReportedSha = "wrong-build-sha";
  fs.writeFileSync(safetyPath, JSON.stringify(safety, null, 2));
  const mismatch = checkIntake(tmp);
  ok(mismatch.status === "FAIL" && mismatch.shaCheck === "mismatch", "mismatched logReportedSha with logMatchesLiveSha true is caught");
  const shaOut = path.join(tmp, "out-sha");
  const shaBuild = spawnSync(process.execPath, [path.join(root, "engine", "build-pack.mjs"), tmp, "--out", shaOut], { encoding: "utf8" });
  ok(shaBuild.status === 1 && /logReportedSha/.test(shaBuild.stderr) && !fs.existsSync(shaOut), "build-pack refuses wrong-build logReportedSha automatically: " + shaBuild.stderr);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", fails }));
process.exit(fails.length ? 1 : 0);
