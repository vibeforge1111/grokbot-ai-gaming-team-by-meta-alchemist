#!/usr/bin/env node
// Intake pre-check tests for Game Server Fairness & Anti-Cheat Guard. Created by @meta_alchemist (https://x.com/meta_alchemist).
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

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gbf-15-intake-"));
try {
  fs.cpSync(exampleDir, tmp, { recursive: true });
  const authPath = path.join(tmp, "authority.json");
  const auth = JSON.parse(fs.readFileSync(authPath, "utf8"));
  fs.writeFileSync(authPath, JSON.stringify({ ...auth, authorizedLocal: false }, null, 2));
  const r1 = checkIntake(tmp);
  ok(r1.status === "FAIL" && r1.issues.some((i) => i.includes("authorizedLocal")), "authorizedLocal: false must fail checkIntake");

  const { authorizedLocal, ...withoutAuth } = auth;
  fs.writeFileSync(authPath, JSON.stringify(withoutAuth, null, 2));
  const r2 = checkIntake(tmp);
  ok(r2.status === "FAIL" && r2.issues.some((i) => i.includes("authorizedLocal")), "missing authorizedLocal must fail checkIntake");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", fails }));
process.exit(fails.length ? 1 : 0);
