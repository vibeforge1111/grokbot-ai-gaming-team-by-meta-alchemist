// Intake checks for Playtest Bug Desk and Repro Triage Director (gbf-18-bug-desk-triage). Created by @meta_alchemist (https://x.com/meta_alchemist).
// Runs automatically from engine/build-pack.mjs before sealing a pack. Enforces:
// 1. severity.tickets carry valid S0 to S3 severities and severity.p0ScopesUsed matches the exact scopes of priority P0 tickets.
// 2. flaky.reports carry attempts and reproduced and satisfy the 95% rate-based criterion max(flakyRunsRequired, ceil(ln(0.05) / ln(1 - p))).
// 3. Receipt metadata (ticket, signature, source, live, fixedBuild) matches profile.cases and build SHAs on intake.
import fs from "node:fs";
import path from "node:path";

const VALID_SEVERITIES = new Set(["S0", "S1", "S2", "S3"]);
const VALID_PRIORITIES = new Set(["P0", "P1", "P2", "P3"]);

function readOptionalJson(file) {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { return null; }
}

export function requiredFlakyCleanRuns(flakyRunsRequired, attempts, reproduced) {
  const p = reproduced / attempts;
  if (p >= 1) return flakyRunsRequired;
  return Math.max(flakyRunsRequired, Math.ceil(Math.log(0.05) / Math.log(1 - p)));
}

export function checkIntake(dir) {
  const issues = [];
  const profile = readOptionalJson(path.join(dir, "profile.json"));
  const severity = readOptionalJson(path.join(dir, "severity.json"));
  const flaky = readOptionalJson(path.join(dir, "flaky.json"));
  const receipts = readOptionalJson(path.join(dir, "case-receipts.json"));
  if (!profile) return { status: "PASS", issues };

  // 1. Validate severity.tickets severities (S0..S3) and exact P0 scope list parity.
  if (Array.isArray(severity?.tickets)) {
    const derivedP0Scopes = [];
    for (const ticket of severity.tickets) {
      const label = ticket?.caseId || "(unnamed ticket)";
      if (!VALID_SEVERITIES.has(ticket?.severity)) {
        issues.push(`severity.tickets/${label}: severity ${JSON.stringify(ticket?.severity)} must be one of S0, S1, S2, S3.`);
      }
      if (ticket?.priority !== undefined && !VALID_PRIORITIES.has(ticket.priority)) {
        issues.push(`severity.tickets/${label}: priority ${JSON.stringify(ticket.priority)} must be one of P0, P1, P2, P3.`);
      }
      if (ticket?.priority === "P0") {
        if (typeof ticket.scope !== "string" || !ticket.scope.trim()) {
          issues.push(`severity.tickets/${label}: P0 ticket must declare a non-empty scope.`);
        } else {
          derivedP0Scopes.push(ticket.scope);
        }
      }
    }
    const declared = Array.isArray(severity.p0ScopesUsed) ? severity.p0ScopesUsed : [];
    const sortedDerived = [...derivedP0Scopes].sort();
    const sortedDeclared = [...declared].sort();
    if (JSON.stringify(sortedDerived) !== JSON.stringify(sortedDeclared)) {
      issues.push(`severity.p0ScopesUsed (${JSON.stringify(declared)}) disagrees with the scopes of priority P0 tickets in severity.tickets (${JSON.stringify(derivedP0Scopes)}).`);
    }
  }

  // 2. Enforce rate-based 95% confidence flaky exit criterion on flaky.reports.
  if (Array.isArray(flaky?.reports)) {
    const floor = Number.isSafeInteger(profile.flakyRunsRequired) && profile.flakyRunsRequired >= 1 ? profile.flakyRunsRequired : null;
    for (const row of flaky.reports) {
      const label = row?.id || "(unnamed flaky report)";
      if (!Number.isSafeInteger(row?.attempts) || row.attempts < 1) {
        issues.push(`flaky.reports/${label}: attempts must be a positive integer.`);
        continue;
      }
      if (!Number.isSafeInteger(row?.reproduced) || row.reproduced < 1 || row.reproduced > row.attempts) {
        issues.push(`flaky.reports/${label}: reproduced (${row?.reproduced}) must be between 1 and attempts (${row.attempts}).`);
        continue;
      }
      if (floor !== null && Number.isSafeInteger(row?.cleanRuns) && row.cleanRuns >= 0) {
        const needed = requiredFlakyCleanRuns(floor, row.attempts, row.reproduced);
        if (row.cleanRuns < needed && row.fixedBelowCriterion === false) {
          issues.push(`flaky.reports/${label}: reproduced ${row.reproduced}/${row.attempts} requires at least ${needed} clean runs for 95% confidence (got ${row.cleanRuns}), so fixedBelowCriterion cannot be false.`);
        }
      }
    }
  }

  // 3. Refuse mismatched receipt case/build metadata on intake so bad receipts do not become triage defects.
  if (Array.isArray(receipts?.intakeReplay) && Array.isArray(profile.cases?.intakeReplay)) {
    const cases = new Map(profile.cases.intakeReplay.map((c) => [c?.id, c]));
    for (const row of receipts.intakeReplay) {
      const target = cases.get(row?.id);
      if (!target) continue;
      for (const field of ["ticket", "signature"]) {
        if (row[field] !== undefined && target[field] !== undefined && row[field] !== target[field]) {
          issues.push(`intakeReplay/${row.id}: ${field} (${JSON.stringify(row[field])}) does not match profile.cases.intakeReplay (${JSON.stringify(target[field])}).`);
        }
      }
    }
  }
  if (Array.isArray(receipts?.buildLag)) {
    for (const row of receipts.buildLag) {
      if (profile.gitSha && row?.source !== undefined && row.source !== profile.gitSha) {
        issues.push(`buildLag/${row.id}: source (${JSON.stringify(row.source)}) does not match profile.gitSha (${JSON.stringify(profile.gitSha)}).`);
      }
      if (profile.liveSha && row?.live !== undefined && row.live !== profile.liveSha) {
        issues.push(`buildLag/${row.id}: live (${JSON.stringify(row.live)}) does not match profile.liveSha (${JSON.stringify(profile.liveSha)}).`);
      }
    }
  }
  if (Array.isArray(receipts?.closureReview) && Array.isArray(profile.cases?.closureReview)) {
    const cases = new Map(profile.cases.closureReview.map((c) => [c?.id, c]));
    for (const row of receipts.closureReview) {
      const target = cases.get(row?.id);
      if (target && row?.ticket !== undefined && target.ticket !== undefined && row.ticket !== target.ticket) {
        issues.push(`closureReview/${row.id}: ticket (${JSON.stringify(row.ticket)}) does not match profile.cases.closureReview (${JSON.stringify(target.ticket)}).`);
      }
      if (profile.liveSha && row?.fixedBuild !== undefined && row.fixedBuild !== profile.liveSha) {
        issues.push(`closureReview/${row.id}: fixedBuild (${JSON.stringify(row.fixedBuild)}) does not match profile.liveSha (${JSON.stringify(profile.liveSha)}).`);
      }
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}
