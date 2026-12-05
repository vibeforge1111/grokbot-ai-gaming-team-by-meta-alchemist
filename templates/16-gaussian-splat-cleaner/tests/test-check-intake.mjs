#!/usr/bin/env node
// Intake pre-check and worked-example tests for Gaussian Splat Cleaner for Game Worlds. Created by @meta_alchemist (https://x.com/meta_alchemist).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkIntake } from "../engine/check-intake.mjs";

const root = new URL("..", import.meta.url).pathname;
const exampleDir = path.join(root, "fixtures", "example-intake");
const failingDir = path.join(root, "fixtures", "example-failing-intake");
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };

if (!fs.existsSync(exampleDir)) {
  console.log(JSON.stringify({ status: "PASS", note: "fixtures/example-intake not present (portable install): skipped" }));
  process.exit(0);
}

const pass = checkIntake(exampleDir);
ok(pass.status === "PASS", `example-intake should pass checkIntake: ${(pass.issues || []).join("; ")}`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gbf-16-intake-"));
try {
  // 1. Mismatched lineage header vs lineage.json must fail.
  const copy = path.join(tmp, "intake");
  fs.cpSync(exampleDir, copy, { recursive: true });
  const linFile = path.join(copy, "lineage.json");
  const lin = JSON.parse(fs.readFileSync(linFile, "utf8"));
  fs.writeFileSync(linFile, JSON.stringify({ ...lin, sourceDigests: ["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"] }, null, 2));
  const r1 = checkIntake(copy);
  ok(r1.status === "FAIL" && r1.issues.some((i) => i.includes("sourceDigests")), "copied digest disagreeing with config lineage header must fail");

  // 2. --write syncs lineage.sourceDigests from config/ lineage header.
  const r2 = checkIntake(copy, { write: true });
  ok(r2.status === "PASS", "write mode extracts sourceDigests from config header");
  ok(checkIntake(copy).status === "PASS", "synced lineage.json passes checkIntake");

  // 2b. Empty sourceDigests in config lineage header must fail.
  const cfgFile = path.join(copy, "config", "cleaned-lineage.json");
  const origCfg = fs.readFileSync(cfgFile, "utf8");
  fs.writeFileSync(cfgFile, JSON.stringify({ ...JSON.parse(origCfg), sourceDigests: [] }, null, 2));
  const r2b = checkIntake(copy);
  ok(r2b.status === "FAIL" && r2b.issues.some((i) => i.includes("sourceDigests")), "empty config lineage header sourceDigests must fail");
  fs.writeFileSync(cfgFile, origCfg);

  // 3. Mismatched perViewDrops must fail.
  const cleanFile = path.join(copy, "cleanup.json");
  const clean = JSON.parse(fs.readFileSync(cleanFile, "utf8"));
  fs.writeFileSync(cleanFile, JSON.stringify({ ...clean, perViewDrops: clean.perViewDrops.map(() => 0) }, null, 2));
  const r3 = checkIntake(copy);
  ok(r3.status === "FAIL" && r3.issues.some((i) => i.includes("perViewDrops")), "drifted perViewDrops must fail");

  // 4. Failing worked example builds and grades CONDITIONAL with measured tickets.
  if (fs.existsSync(failingDir)) {
    const rFailCheck = checkIntake(failingDir);
    ok(rFailCheck.status === "PASS", `example-failing-intake should pass checkIntake: ${(rFailCheck.issues || []).join("; ")}`);
    const outDir = path.join(tmp, "failing-pack");
    execFileSync(process.execPath, [path.join(root, "engine/build-pack.mjs"), failingDir, "--out", outDir], { cwd: root, stdio: "pipe" });
    const rec = JSON.parse(execFileSync(process.execPath, [path.join(root, "engine/lens.mjs"), path.join(outDir, "pack.json")], { cwd: root, encoding: "utf8" }));
    ok(rec.synthetic === true, "failing worked example must stay labelled synthetic");
    ok(rec.verdict === "CONDITIONAL" && rec.grade < 100 && rec.tickets.length >= 2, `failing worked example should grade CONDITIONAL with tickets, got ${rec.verdict} ${rec.grade} tickets=${rec.tickets.length}`);
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", fails }));
process.exit(fails.length ? 1 : 0);
