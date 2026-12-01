#!/usr/bin/env node
// Tests template-specific intake checks (severity S0..S3, P0 ticket scope parity, rate-based flaky criterion, receipt metadata).
// Created by @meta_alchemist (https://x.com/meta_alchemist).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkIntake, requiredFlakyCleanRuns } from "../engine/check-intake.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const example = path.join(dir, "..", "fixtures", "example-intake");
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };

function withCopy(mutate) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "t18-intake-"));
  try {
    fs.cpSync(example, tmp, { recursive: true });
    mutate(tmp);
    return checkIntake(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

ok(requiredFlakyCleanRuns(10, 20, 1) === 59, "p=0.05 requires 59 clean runs");
ok(requiredFlakyCleanRuns(10, 10, 1) === 29, "p=0.10 requires 29 clean runs");
ok(requiredFlakyCleanRuns(10, 20, 5) === 11, "p=0.25 requires 11 clean runs");
ok(requiredFlakyCleanRuns(10, 10, 4) === 10, "p=0.40 respects floor of 10");

ok(checkIntake(example).status === "PASS", "example-intake passes checkIntake");

// Out-of-scope P0 ticket hidden behind p0ScopesUsed summary must fail intake.
const badScope = withCopy((t) => {
  const f = path.join(t, "severity.json");
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  d.tickets = [
    { caseId: "B-1", severity: "S2", priority: "P2", scope: "payments", confidenceRecorded: true },
    { caseId: "B-2", severity: "S0", priority: "P0", scope: "ui", confidenceRecorded: true }
  ];
  d.p0ScopesUsed = ["payments"];
  fs.writeFileSync(f, JSON.stringify(d));
});
ok(badScope.status === "FAIL" && badScope.issues.some((i) => i.includes("p0ScopesUsed")), "inconsistent p0ScopesUsed rejected");

// Non-S0..S3 severity must fail intake.
const badSev = withCopy((t) => {
  const f = path.join(t, "severity.json");
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  d.tickets[0].severity = "banana";
  fs.writeFileSync(f, JSON.stringify(d));
});
ok(badSev.status === "FAIL" && badSev.issues.some((i) => i.includes("S0, S1, S2, S3")), "invalid severity label rejected");

// Rate-based flaky criterion: p = 0.05 with only 12 clean runs and fixedBelowCriterion: false must fail intake.
const badFlaky = withCopy((t) => {
  const f = path.join(t, "flaky.json");
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  d.reports[0] = { id: "FLK-1", attempts: 20, reproduced: 1, cleanRuns: 12, fixedBelowCriterion: false };
  fs.writeFileSync(f, JSON.stringify(d));
});
ok(badFlaky.status === "FAIL" && badFlaky.issues.some((i) => i.includes("59 clean runs")), "rate-based flaky violation rejected");

// Mismatched intakeReplay ticket must fail intake.
const badReceipt = withCopy((t) => {
  const f = path.join(t, "case-receipts.json");
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  d.intakeReplay[0].ticket = "B-99";
  fs.writeFileSync(f, JSON.stringify(d));
});
ok(badReceipt.status === "FAIL" && badReceipt.issues.some((i) => i.includes("intakeReplay/B-1")), "mismatched intakeReplay ticket rejected");

// Partial intake without optional files must still pass.
const partial = withCopy((t) => {
  fs.rmSync(path.join(t, "flaky.json"));
  fs.rmSync(path.join(t, "case-receipts.json"));
});
ok(partial.status === "PASS", "partial intake without optional files passes");

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", checks: 10, fails }));
process.exit(fails.length ? 1 : 0);
