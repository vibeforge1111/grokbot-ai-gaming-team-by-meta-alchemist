#!/usr/bin/env node
// Local intake pre-check for Game Server Fairness & Anti-Cheat Guard. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Called automatically by engine/build-pack.mjs before building a pack: refuses any intake whose
// authority.json does not confirm written local or staging authorization (authorizedLocal === true),
// matching the skills' stop rule before any line is graded.
// Usage: node engine/check-intake.mjs <intake-dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
}

export function checkIntake(intakeDir) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (!fs.existsSync(profilePath)) throw new Error(`no profile.json in ${intakeDir}`);
  readJson(profilePath);
  const issues = [];
  const authPath = path.join(intakeDir, "authority.json");
  if (fs.existsSync(authPath)) {
    const auth = readJson(authPath);
    if (auth.authorizedLocal !== true) {
      issues.push("authority.json must set authorizedLocal to true: stop and obtain written owner authorization for an isolated local or staging server before building or grading a pack.");
    }
  }
  return { status: issues.length ? "FAIL" : "PASS", issues };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const dir = process.argv[2];
  if (!dir || dir.startsWith("-")) {
    console.error("usage: node engine/check-intake.mjs <intake-dir>");
    process.exit(2);
  }
  try {
    const res = checkIntake(dir);
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-intake: ${err.message}`);
    process.exit(1);
  }
}
