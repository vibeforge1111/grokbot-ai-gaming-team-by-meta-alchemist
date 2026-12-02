// Intake checks for Playtest Bug Desk and Repro Triage Director (gbf-18-bug-desk-triage). Created by @meta_alchemist (https://x.com/meta_alchemist).
// Runs automatically from engine/build-pack.mjs before sealing a pack. Enforces:
// 1. severity.tickets carry valid S0 to S3 severities and severity.p0ScopesUsed matches the exact scopes of priority P0 tickets.
// 2. flaky.reports carry attempts, reproduced and boolean fixedBelowCriterion, and satisfy the 95% Wilson lower-bound criterion max(flakyRunsRequired, ceil(ln(0.05) / ln(1 - p_low))).
// 3. intakeReplay and repro.highPriority honour honest cannot-reproduce rules (attempts >= profile.minReplayAttempts and non-empty routingNote) and match ticket/signature/build metadata.
import fs from "node:fs";
import path from "node:path";
import { wilson } from "./lens-kit.mjs";

const VALID_SEVERITIES = new Set(["S0", "S1", "S2", "S3"]);
const VALID_PRIORITIES = new Set(["P0", "P1", "P2", "P3"]);
const VALID_OUTCOMES = new Set(["reproduced", "cannot-reproduce", "unhandled"]);

function readOptionalJson(file) {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { return null; }
}

// Conservative 95% confidence clean-run count using the 95% Wilson lower bound of the observed failure rate.
export function requiredFlakyCleanRuns(flakyRunsRequired, attempts, reproduced) {
  const bounds = wilson(reproduced, attempts);
  if (!bounds) return flakyRunsRequired;
  const low = bounds[0];
  if (!(low > 0) || low >= 1) return flakyRunsRequired;
  return Math.max(flakyRunsRequired, Math.ceil(Math.log(0.05) / Math.log(1 - low)));
}

export function checkIntake(dir) {
  const issues = [];
  const profile = readOptionalJson(path.join(dir, "profile.json"));
  const repro = readOptionalJson(path.join(dir, "repro.json"));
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

  // 2. Enforce 95% Wilson lower-bound flaky exit criterion and require boolean fixedBelowCriterion on every row.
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
      if (typeof row?.fixedBelowCriterion !== "boolean") {
        issues.push(`flaky.reports/${label}: fixedBelowCriterion must be true or false (cannot be omitted).`);
        continue;
      }
      if (floor !== null && Number.isSafeInteger(row?.cleanRuns) && row.cleanRuns >= 0) {
        const needed = requiredFlakyCleanRuns(floor, row.attempts, row.reproduced);
        if (row.cleanRuns < needed && row.fixedBelowCriterion !== true) {
          const [low] = wilson(row.reproduced, row.attempts);
          issues.push(`flaky.reports/${label}: reproduced ${row.reproduced}/${row.attempts} (95% Wilson lower bound ${low.toFixed(3)}) requires at least ${needed} clean runs for 95% confidence (got ${row.cleanRuns}), so fixedBelowCriterion must be true.`);
        }
      }
    }
  }

  // 3. Enforce honest cannot-reproduce rules and receipt metadata parity.
  const minAttempts = Number.isSafeInteger(profile.minReplayAttempts) && profile.minReplayAttempts >= 1 ? profile.minReplayAttempts : null;
  if (Array.isArray(receipts?.intakeReplay)) {
    const cases = Array.isArray(profile.cases?.intakeReplay) ? new Map(profile.cases.intakeReplay.map((c) => [c?.id, c])) : new Map();
    const reproById = Array.isArray(repro?.highPriority) ? new Map(repro.highPriority.map((r) => [r?.id, r])) : new Map();
    for (const row of receipts.intakeReplay) {
      const target = cases.get(row?.id);
      if (target) {
        for (const field of ["ticket", "signature"]) {
          if (row[field] !== undefined && target[field] !== undefined && row[field] !== target[field]) {
            issues.push(`intakeReplay/${row.id}: ${field} (${JSON.stringify(row[field])}) does not match profile.cases.intakeReplay (${JSON.stringify(target[field])}).`);
          }
        }
      }
      if (!VALID_OUTCOMES.has(row?.outcome)) {
        issues.push(`intakeReplay/${row?.id}: outcome (${JSON.stringify(row?.outcome)}) must be "reproduced", "cannot-reproduce" or "unhandled".`);
      } else if (row.outcome === "reproduced") {
        if (row.reproduced !== true) issues.push(`intakeReplay/${row.id}: outcome "reproduced" requires reproduced: true.`);
        if (row.handled !== true) issues.push(`intakeReplay/${row.id}: outcome "reproduced" requires handled: true.`);
      } else if (row.outcome === "cannot-reproduce") {
        if (row.reproduced !== false) issues.push(`intakeReplay/${row.id}: outcome "cannot-reproduce" requires reproduced: false.`);
        if (row.handled === true) {
          if (minAttempts !== null && (!Number.isSafeInteger(row.attempts) || row.attempts < minAttempts)) {
            issues.push(`intakeReplay/${row.id}: cannot-reproduce needs at least profile.minReplayAttempts (${minAttempts}) attempts to be handled (got ${row.attempts}).`);
          }
          if (typeof row.routingNote !== "string" || !row.routingNote.trim()) {
            issues.push(`intakeReplay/${row.id}: cannot-reproduce needs a non-empty routingNote explaining what extra info was requested.`);
          }
        }
      } else if (row.outcome === "unhandled" && row.handled === true) {
        issues.push(`intakeReplay/${row.id}: outcome "unhandled" cannot set handled: true.`);
      }
      const member = reproById.get(row?.ticket);
      if (member) {
        if (typeof member.handled === "boolean" && typeof row.handled === "boolean" && member.handled !== row.handled) {
          issues.push(`repro.highPriority/${member.id}: handled (${member.handled}) disagrees with intakeReplay/${row.id} (${row.handled}).`);
        }
        if (member.outcome !== undefined && row.outcome !== undefined && member.outcome !== row.outcome) {
          issues.push(`repro.highPriority/${member.id}: outcome (${JSON.stringify(member.outcome)}) disagrees with intakeReplay/${row.id} (${JSON.stringify(row.outcome)}).`);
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
