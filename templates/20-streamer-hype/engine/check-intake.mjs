#!/usr/bin/env node
// Intake checks for Streamer Scout, Patch Notes & Update Hype Director (gbf-20-streamer-hype-director).
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// Runs automatically from engine/build-pack.mjs before sealing a pack. Enforces strict booleans on
// creatorLog.choices flags (disclosureRequired, disclosureMissing, sourceOpened, reviewed) and valid
// shippedClaims switchState ("enabled", "not-flagged", "disabled") and inRange boolean values.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const VALID_CASE_SWITCH_STATES = new Set(["enabled", "not-flagged"]);
const VALID_RECEIPT_SWITCH_STATES = new Set(["enabled", "not-flagged", "disabled"]);

function readOptionalJson(file) {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { return { __parseError: err.message }; }
}

export function checkIntake(dir) {
  const issues = [];
  const profile = readOptionalJson(path.join(dir, "profile.json"));
  if (profile?.__parseError) {
    return { status: "FAIL", issues: [`profile.json is not readable JSON: ${profile.__parseError}`] };
  }

  const creatorLog = readOptionalJson(path.join(dir, "creatorLog.json"));
  if (creatorLog?.__parseError) {
    issues.push(`creatorLog.json is not readable JSON: ${creatorLog.__parseError}`);
  } else if (Array.isArray(creatorLog?.choices)) {
    creatorLog.choices.forEach((choice, idx) => {
      const label = choice?.sourceRef || `choices[${idx}]`;
      for (const field of ["sourceOpened", "reviewed", "disclosureRequired", "disclosureMissing"]) {
        if (typeof choice?.[field] !== "boolean") {
          issues.push(`creatorLog.choices/${label}: ${field} must be true or false (got ${JSON.stringify(choice?.[field])}).`);
        }
      }
      if (choice?.disclosureRequired === false && choice?.disclosureMissing === true) {
        issues.push(`creatorLog.choices/${label}: disclosureMissing cannot be true when disclosureRequired is false.`);
      }
    });
  }

  if (Array.isArray(profile?.cases?.shippedClaims)) {
    for (const c of profile.cases.shippedClaims) {
      const label = c?.id || "(unnamed claim)";
      if (!VALID_CASE_SWITCH_STATES.has(c?.switchState)) {
        issues.push(`profile.cases.shippedClaims/${label}: switchState must be "enabled" or "not-flagged" (got ${JSON.stringify(c?.switchState)}).`);
      }
    }
  }

  const receipts = readOptionalJson(path.join(dir, "case-receipts.json"));
  if (receipts?.__parseError) {
    issues.push(`case-receipts.json is not readable JSON: ${receipts.__parseError}`);
  } else if (Array.isArray(receipts?.shippedClaims)) {
    for (const row of receipts.shippedClaims) {
      const label = row?.id || "(unnamed receipt)";
      if (typeof row?.inRange !== "boolean") {
        issues.push(`receipts.shippedClaims/${label}: inRange must be true or false (from git merge-base --is-ancestor <commit> <liveSha>).`);
      }
      if (!VALID_RECEIPT_SWITCH_STATES.has(row?.switchState)) {
        issues.push(`receipts.shippedClaims/${label}: switchState must be "enabled", "not-flagged", or "disabled" (got ${JSON.stringify(row?.switchState)}).`);
      }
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
  const res = checkIntake(dir);
  console.log(JSON.stringify(res, null, 2));
  if (res.status !== "PASS") process.exit(1);
}
