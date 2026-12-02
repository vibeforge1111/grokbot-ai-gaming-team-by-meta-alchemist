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
ok(clean.status === "PASS" && clean.secretHits.length === 0 && clean.shaCheck === "match" && clean.gpuCsvCheck === "match", "example-intake passes check-intake with CSV match: " + JSON.stringify(clean));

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
  const safetyOrig = fs.readFileSync(safetyPath, "utf8");
  const safety = JSON.parse(safetyOrig);
  safety.logReportedSha = "wrong-build-sha";
  fs.writeFileSync(safetyPath, JSON.stringify(safety, null, 2));
  const mismatch = checkIntake(tmp);
  ok(mismatch.status === "FAIL" && mismatch.shaCheck === "mismatch", "mismatched logReportedSha with logMatchesLiveSha true is caught");
  const shaOut = path.join(tmp, "out-sha");
  const shaBuild = spawnSync(process.execPath, [path.join(root, "engine", "build-pack.mjs"), tmp, "--out", shaOut], { encoding: "utf8" });
  ok(shaBuild.status === 1 && /logReportedSha/.test(shaBuild.stderr) && !fs.existsSync(shaOut), "build-pack refuses wrong-build logReportedSha automatically: " + shaBuild.stderr);
  fs.writeFileSync(safetyPath, safetyOrig);

  // Hand-edited budget.gpuMs diverging from traces/gpu-profile.csv is caught, and --write-budget re-derives it cleanly
  const budgetPath = path.join(tmp, "budget.json");
  const badBudget = JSON.parse(fs.readFileSync(budgetPath, "utf8"));
  badBudget.gpuMs[0] = 0.01;
  fs.writeFileSync(budgetPath, JSON.stringify(badBudget, null, 2));
  const driftRes = checkIntake(tmp);
  ok(driftRes.status === "FAIL" && driftRes.gpuCsvCheck === "mismatch", "drifted budget.gpuMs vs traces/gpu-profile.csv is caught");
  const deriveRun = spawnSync(process.execPath, [path.join(root, "engine", "check-intake.mjs"), "--write-budget", tmp], { encoding: "utf8" });
  ok(deriveRun.status === 0, "--write-budget re-derives budget.json from CSV: " + deriveRun.stderr);
  const fixedRes = checkIntake(tmp);
  ok(fixedRes.status === "PASS" && fixedRes.gpuCsvCheck === "match", "re-derived budget.json passes check-intake");

  // Null profile.json and null safety.json are refused cleanly (no silent PASS, no TypeError)
  const nullDir = path.join(tmp, "null-prof");
  fs.mkdirSync(nullDir, { recursive: true });
  fs.writeFileSync(path.join(nullDir, "profile.json"), "null");
  const nullProf = spawnSync(process.execPath, [path.join(root, "engine", "check-intake.mjs"), nullDir], { encoding: "utf8" });
  ok(nullProf.status === 1 && /JSON object/.test(nullProf.stderr), "null profile.json refused cleanly: " + nullProf.stderr);

  const nullSafetyDir = path.join(tmp, "null-safety");
  fs.mkdirSync(nullSafetyDir, { recursive: true });
  fs.writeFileSync(path.join(nullSafetyDir, "profile.json"), JSON.stringify({ liveSha: "abc" }));
  fs.writeFileSync(path.join(nullSafetyDir, "safety.json"), "null");
  const nullSafety = spawnSync(process.execPath, [path.join(root, "engine", "check-intake.mjs"), nullSafetyDir], { encoding: "utf8" });
  ok(nullSafety.status === 1 && /JSON object/.test(nullSafety.stderr), "null safety.json refused cleanly: " + nullSafety.stderr);

  // Stamping a real pack directly is refused so check-intake.mjs and scanSecrets cannot be bypassed
  const stampDir = path.join(tmp, "stamp-attempt");
  fs.mkdirSync(path.join(stampDir, "static"), { recursive: true });
  const realPack = JSON.parse(fs.readFileSync(path.join(root, "fixtures", "good-pack.json"), "utf8"));
  realPack.synthetic = false;
  fs.writeFileSync(path.join(stampDir, "pack.json"), JSON.stringify(realPack, null, 2));
  const stampRun = spawnSync(process.execPath, [path.join(root, "engine", "build-pack.mjs"), path.join(stampDir, "pack.json"), "--out", path.join(tmp, "stamp-out")], { encoding: "utf8" });
  ok(stampRun.status === 1 && /intake/.test(stampRun.stderr), "stamping a real pack is refused when intakeCheck exists: " + stampRun.stderr);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", fails }));
process.exit(fails.length ? 1 : 0);
