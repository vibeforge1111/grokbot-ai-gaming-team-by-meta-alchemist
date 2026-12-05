#!/usr/bin/env node
// Local intake pre-check for Multiplayer Netcode and Bot-Swarm Director. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Called automatically by engine/build-pack.mjs before building a pack: verifies that prediction.profileP95s
// and prediction.correctionDistance match the raw per-profile lists in prediction.correctionDistanceByProfile
// so per-condition p95s are computed from samples rather than hand-copied.
// Usage: node engine/check-intake.mjs <intake-dir> [--write]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pct } from "./lens-kit.mjs";

const EPS = 1e-9;

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
}

function isNonNegNumberList(value) {
  return Array.isArray(value) && value.length > 0 && value.every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0);
}

function sortedClose(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  const sa = a.slice().sort((x, y) => x - y);
  const sb = b.slice().sort((x, y) => x - y);
  return sa.every((v, i) => Math.abs(v - sb[i]) <= EPS);
}

export function checkIntake(intakeDir, { write = false } = {}) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (!fs.existsSync(profilePath)) throw new Error(`no profile.json in ${intakeDir}`);
  const profile = readJson(profilePath);
  const issues = [];
  const profilesActive = [].concat(profile.rubricProfile || []);
  const lockstep = profilesActive.includes("lockstep");

  const predPath = path.join(intakeDir, "prediction.json");
  let computedP95s = null;
  if (!lockstep && fs.existsSync(predPath)) {
    const pred = readJson(predPath);
    const tested = pred.profilesTested;
    const byProfile = pred.correctionDistanceByProfile;
    if (!Array.isArray(tested) || !tested.length || !tested.every((p) => typeof p === "string" && p.trim())) {
      issues.push("prediction.json must list non-empty network condition names in profilesTested.");
    } else if (!byProfile || typeof byProfile !== "object" || Array.isArray(byProfile)) {
      issues.push("prediction.json must include correctionDistanceByProfile (one non-empty list of correction distances per network condition in profilesTested) so per-condition p95 values are verified from samples.");
    } else {
      const keys = Object.keys(byProfile);
      const extra = keys.filter((k) => !tested.includes(k));
      if (extra.length) {
        issues.push(`prediction.json correctionDistanceByProfile has profile(s) not listed in profilesTested: ${extra.join(", ")}.`);
      }
      const p95s = [];
      const combined = [];
      let allListsValid = true;
      for (const name of tested) {
        const list = byProfile[name];
        if (!isNonNegNumberList(list)) {
          issues.push(`prediction.json correctionDistanceByProfile["${name}"] must be a non-empty list of non-negative numbers.`);
          allListsValid = false;
        } else {
          p95s.push(pct(list, 95));
          combined.push(...list);
        }
      }
      if (allListsValid) {
        computedP95s = p95s;
        if (write) {
          pred.profileP95s = p95s;
          pred.correctionDistance = combined;
          fs.writeFileSync(predPath, JSON.stringify(pred, null, 2) + "\n");
        } else {
          if (!Array.isArray(pred.profileP95s) || pred.profileP95s.length !== p95s.length) {
            issues.push(`prediction.json profileP95s must have ${p95s.length} entries matching profilesTested (expected ${JSON.stringify(p95s)}; run node engine/check-intake.mjs <intake-dir> --write to compute them).`);
          } else {
            for (let i = 0; i < p95s.length; i++) {
              const got = pred.profileP95s[i];
              if (typeof got !== "number" || !Number.isFinite(got) || Math.abs(got - p95s[i]) > EPS) {
                issues.push(`prediction.json profileP95s[${i}] (${tested[i]}) is ${JSON.stringify(got)}, but p95 of correctionDistanceByProfile["${tested[i]}"] is ${p95s[i]}.`);
              }
            }
          }
          if (!sortedClose(pred.correctionDistance, combined)) {
            issues.push(`prediction.json correctionDistance (${Array.isArray(pred.correctionDistance) ? pred.correctionDistance.length : "missing"} values) does not match the combined samples in correctionDistanceByProfile (${combined.length} values).`);
          }
        }
      }
    }
  }
  return { status: issues.length ? "FAIL" : "PASS", computedP95s, issues };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const dir = args.find((a) => !a.startsWith("-"));
  if (!dir) {
    console.error("usage: node engine/check-intake.mjs <intake-dir> [--write]");
    process.exit(2);
  }
  try {
    const res = checkIntake(dir, { write });
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-intake: ${err.message}`);
    process.exit(1);
  }
}
