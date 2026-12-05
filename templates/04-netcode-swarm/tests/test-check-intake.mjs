#!/usr/bin/env node
// Intake pre-check tests for Multiplayer Netcode and Bot-Swarm Director. Created by @meta_alchemist (https://x.com/meta_alchemist).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkIntake } from "../engine/check-intake.mjs";

const root = new URL("..", import.meta.url).pathname;
const exampleDir = path.join(root, "fixtures", "example-intake");
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };

if (!fs.existsSync(exampleDir)) {
  console.log(JSON.stringify({ status: "PASS", note: "fixtures/example-intake not present (portable install): skipped" }));
  process.exit(0);
}

const pass = checkIntake(exampleDir);
ok(pass.status === "PASS", `example-intake should pass checkIntake: ${(pass.issues || []).join("; ")}`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gbf-04-intake-"));
try {
  fs.cpSync(exampleDir, tmp, { recursive: true });
  const predFile = path.join(tmp, "prediction.json");
  const orig = JSON.parse(fs.readFileSync(predFile, "utf8"));

  // 1. Mis-copied profileP95s must fail.
  const badP95 = { ...orig, profileP95s: [0.04, 0.08, 0.05] };
  fs.writeFileSync(predFile, JSON.stringify(badP95, null, 2));
  const r1 = checkIntake(tmp);
  ok(r1.status === "FAIL" && r1.issues.some((i) => i.includes("poor-150ms-3pct-loss")), "mis-copied profileP95s must fail");

  // 2. --write repairs profileP95s and correctionDistance from correctionDistanceByProfile.
  const r2 = checkIntake(tmp, { write: true });
  ok(r2.status === "PASS", "write mode computes profileP95s");
  const r3 = checkIntake(tmp);
  ok(r3.status === "PASS", "recomputed prediction.json passes checkIntake");

  // 3. Missing correctionDistanceByProfile must fail.
  const { correctionDistanceByProfile, ...missingByProfile } = orig;
  fs.writeFileSync(predFile, JSON.stringify(missingByProfile, null, 2));
  const r4 = checkIntake(tmp);
  ok(r4.status === "FAIL" && r4.issues.some((i) => i.includes("correctionDistanceByProfile")), "missing correctionDistanceByProfile must fail");

  // 4. Drifted correctionDistance vs correctionDistanceByProfile must fail.
  const drifted = { ...orig, correctionDistance: orig.correctionDistance.slice(0, 10) };
  fs.writeFileSync(predFile, JSON.stringify(drifted, null, 2));
  const r5 = checkIntake(tmp);
  ok(r5.status === "FAIL" && r5.issues.some((i) => i.includes("correctionDistance")), "drifted correctionDistance must fail");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", fails }));
process.exit(fails.length ? 1 : 0);
