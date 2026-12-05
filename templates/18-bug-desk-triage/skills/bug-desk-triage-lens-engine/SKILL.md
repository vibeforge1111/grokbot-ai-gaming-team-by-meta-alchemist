---
name: bug-desk-triage-lens-engine
description: "Use before the first grade: write the Playtest Bug Desk and Repro Triage Director engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Playtest Bug Desk and Repro Triage Director: lens engine

A full copy of the kit already has these seven files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `bug-desk-triage-lens-engine-part-2` and `bug-desk-triage-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the seven files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Playtest Bug Desk and Repro Triage Director lens 1.4.0 for rubric gbf-18-bug-desk-triage v1.8.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.4.0","intakeCheck":"engine/check-intake.mjs","rubric":{"id":"gbf-18-bug-desk-triage","version":"1.8.0","hash":"sha256:ffdb1f36e8ecd7edd959ef0a68b0d3810bba8d7922522034f3ce547916e9d5b9","sampleFields":{"repro":["highPriority"],"flaky":["reports"],"captures":["playFindings"],"dedup":["distinctPairs","sameRoot","pairs"],"severity":["tickets"],"routing":["auditDefects"],"closure":["closures"],"crashIntake":["received"],"integrationIntake":["reports"]},"releaseBlockers":[],"lines":[{"receipts":[{"name":"intakeReplay","description":"Start from a read-only high-priority intake export. Match each case to its replay, signature, attempt count, outcome (reproduced or cannot-reproduce) and handled flag (true when reproduced, or when outcome is cannot-reproduce with attempts >= profile.minReplayAttempts and a non-empty routingNote). Record verified empty intake as a dated zero-row export with no execution credit.","fields":{"ticket":"text","signature":"text","attempts":"positive","reproduced":"bool","outcome":"text","handled":"bool","rewind":"artifact:trace","acceptance":"text"},"tests":[["ticket","==","case.ticket",1],["signature","==","case.signature",1],["handled","==",true,1]],"members":{"path":"metrics.repro.highPriority","field":"id","caseField":"ticket"},"inventorySource":"trace"}],"id":"reproducibility:1","weight":10,"passAt":3,"evidence":"trace","name":"High-priority reports replay or document cannot-reproduce","level4":"Every high-priority report either replays from its minimal repro or records cannot-reproduce after at least profile.minReplayAttempts attempts with a routingNote, and all approved intakeReplay cases pass on the reviewed build.","level0":"One or more high-priority reports in repro.highPriority were left unhandled (neither reproduced nor documented cannot-reproduce after profile.minReplayAttempts attempts)."},{"id":"reproducibility:2","weight":10,"passAt":3,"evidence":"trace","name":"Flaky status kept","level4":"Every flaky report proposed to leave flaky status in flaky.reports records attempts, reproduced and boolean fixedBelowCriterion, meets max(profile.flakyRunsRequired, ceil(ln(0.05) / ln(1 - p_low))) from the 95% Wilson lower bound p_low, and none is called fixed below criterion (open flaky reports stay out of flaky.reports).","level0":"At least one flaky report proposed to leave flaky status in flaky.reports was marked fixed below the repeated-run criterion (enforced on intake using the 95% Wilson lower bound p_low of reproduced/attempts: max(profile.flakyRunsRequired, ceil(ln(0.05) / ln(1 - p_low))))."},{"id":"evidence-completeness:1","weight":10,"passAt":3,"evidence":"trace","name":"Captures show real play","level4":"Every finding about play carries a capture of real action sequences; menu-only logs never pass a play finding.","level0":"No finding about play carries a capture of real play (captures.playFindingsWithActionCapture == 0)."},{"receipts":[{"name":"buildLag","description":"Read the source ancestry and deployed commit from a read-only history export. Compare IDs in the same revision namespace. Unrelated histories stay U.","fields":{"source":"text","live":"text","capped":"bool","sourceHistory":"ids","historyArtifact":"artifact:config"},"tests":[["source","==","pack.gitSha",1],["live","==","pack.liveSha",1],["capped","==","row.behind",1],["tip","==","row.source",1]],"derive":{"behind":["ancestorBehind","sourceHistory","live"],"tip":["last","sourceHistory"]}}],"id":"evidence-completeness:2","weight":10,"passAt":3,"evidence":"config","name":"Build lag recorded and applied","level4":"Build lag is recorded from source ancestry and runtime-only findings are capped whenever liveSha is behind gitSha; all approved buildLag cases pass.","level0":"Whether the running build lags the reviewed source was not recorded (liveBehind.recorded is false)."},{"id":"correct-dedup:1","weight":10,"passAt":3,"evidence":"trace","name":"Dedup key and owner confirmation","level4":"Every distinct pair stays separate and every confirmed same-root pair across templates is merged after owner confirmation.","level0":"One or more distinct bugs with similar messages were falsely merged together instead of kept separate, hiding a live bug."},{"id":"correct-dedup:2","weight":10,"passAt":3,"evidence":"static","name":"Similarity cutoff is a candidate generator","level4":"Similarity candidates (any method) are confirmed by the owner and zero pairs are auto-merged.","level0":"Distinct bugs with similar text were auto-merged without owner review."},{"id":"severity:1","weight":10,"passAt":3,"evidence":"static","name":"Severity vs confidence","level4":"Every ticket records caseId, valid severity (S0 to S3) and confidence separately, severity.p0ScopesUsed matches every P0 ticket's scope, and P0 priority is restricted to profile.p0Scopes.","level0":"P0 priority was assigned to a scope outside profile.p0Scopes."},{"id":"severity:2","weight":10,"passAt":3,"evidence":"static","name":"Review mistakes kept off the game bug list","level4":"Every review or grading mistake routes to the audit fix list rather than the game bug list.","level0":"No review or grading mistakes were routed to the audit fix list (routing.routedToAuditList == 0)."},{"receipts":[{"name":"closureReview","description":"Use the closure intake export as the expected set. Link the independent verification replay, acceptance test and fixed build.","fields":{"ticket":"text","fixer":"text","verifier":"text","fixedBuild":"text","replay":"artifact:trace","acceptance":"text","passed":"bool"},"tests":[["ticket","==","case.ticket",1],["verifier","!=","row.fixer",1],["fixedBuild","==","pack.liveSha",1],["passed","==",true,0]],"members":{"path":"metrics.closure.closures","field":"ticket","caseField":"ticket"},"inventorySource":"trace"}],"id":"closure-quality:1","weight":10,"passAt":3,"evidence":"trace","name":"Verifier is not the fixer","level4":"Every VERIFIED_FIXED closure has a verifier different from the fixer, raw artifacts kept, and passes all approved closureReview receipts on the reviewed build.","level0":"One or more closures omitted raw verification artifacts (rawArtifacts: false) or failed verification replay (passed: false in closureReview)."},{"id":"closure-quality:2","weight":10,"passAt":3,"evidence":"trace","name":"Artifact mismatch blocks closure","level4":"Every raw artifact or build mismatch blocks closure (mismatch.mismatchClosuresAllowed == 0).","level0":"At least one ticket closed despite a raw artifact or build mismatch."}],"profiles":{"no-flaky-reports":{"reason":"No flaky reports are proposed to leave flaky status on this build (either zero flaky reports exist or all remain open as flaky). Select only after the owner approves it, before scoring.","weights":{"reproducibility:1":20,"reproducibility:2":0}},"no-audit-defects":{"reason":"The reviewed build had zero review or grading mistakes in the intake export. Select only after the owner approves it, before scoring.","weights":{"severity:1":20,"severity:2":0}}}},"lines":{"reproducibility:1":{"kind":"computed","why":"every high-priority report replays or records honest cannot-reproduce after profile.minReplayAttempts attempts","conds":[["P.minReplayAttempts",">=",1,"u"],["countWhereNot(repro.highPriority,'handled')","==",0,"zero"]],"neg":[],"areas":["qa-automation"],"cases":[{"id":"reproducibility:1#bad-min-attempts","expect":"U","set":{"profile.minReplayAttempts":0}},{"id":"reproducibility:1#unhandled","expect":0,"set":{"metrics.repro.highPriority.0.handled":false}},{"id":"intakeReplay#wrong-ticket","expect":1,"set":{"receipts.intakeReplay.0.ticket":"B-99"}},{"id":"intakeReplay#wrong-signature","expect":1,"set":{"receipts.intakeReplay.0.signature":"route-other"}},{"id":"intakeReplay#unhandled","expect":1,"set":{"receipts.intakeReplay.2.handled":false}},{"id":"intakeReplay#stale-export","expect":"U","set":{"populations.intakeReplay.liveSha":"other"}}]},"reproducibility:2":{"kind":"computed","why":"each flaky report proposed to leave flaky status records attempts and reproduced, meets profile.flakyRunsRequired and the 95% rate-based criterion, and is never marked fixed below criterion","conds":[["minOf(flaky.reports,'attempts')",">=",1,"u"],["minOf(flaky.reports,'reproduced')",">=",1,"u"],["minOf(flaky.reports,'cleanRuns')",">=",0,"u"],["P.flakyRunsRequired",">=",1,"u"],["countWhere(flaky.reports,'fixedBelowCriterion')","==",0,"zero"],["minOf(flaky.reports,'cleanRuns')",">=","P.flakyRunsRequired","h"]],"neg":[],"cases":[{"id":"reproducibility:2#zero-attempts","expect":"U","set":{"metrics.flaky.reports.0.attempts":0}},{"id":"reproducibility:2#zero-reproduced","expect":"U","set":{"metrics.flaky.reports.0.reproduced":0}},{"id":"reproducibility:2#neg-runs","expect":"U","set":{"metrics.flaky.reports.0.cleanRuns":-1}},{"id":"reproducibility:2#zero-req","expect":"U","set":{"profile.flakyRunsRequired":0}},{"id":"reproducibility:2#fixed-below-criterion","expect":0,"set":{"metrics.flaky.reports.0.fixedBelowCriterion":true}},{"id":"reproducibility:2#too-few-runs","expect":1,"set":{"metrics.flaky.reports.1.cleanRuns":4}}]},"evidence-completeness:1":{"kind":"computed","why":"findings about play need a capture of real play, not menu or loading logs","conds":[["captures.playFindingsWithActionCapture",">=",0,"u"],["captures.playFindingsWithActionCapture","<=","captures.playFindings","u"],["captures.playFindingsWithActionCapture",">",0,"zero"],["captures.playFindingsWithActionCapture","==","captures.playFindings","d"]],"neg":[],"cases":[{"id":"evidence-completeness:1#neg-captured","expect":"U","set":{"metrics.captures.playFindingsWithActionCapture":-1}},{"id":"evidence-completeness:1#captured-over-total","expect":"U","set":{"metrics.captures.playFindingsWithActionCapture":8}},{"id":"evidence-completeness:1#menu-only","expect":0,"set":{"metrics.captures.playFindingsWithActionCapture":0}},{"id":"evidence-completeness:1#partial-captures","expect":2,"set":{"metrics.captures.playFindingsWithActionCapture":3}}]},"evidence-completeness:2":{"kind":"computed","why":"whether the running build is behind the source is recorded and applied to runtime logs","conds":[["liveBehind.recorded","true",null,"zero"]],"neg":[],"cases":[{"id":"evidence-completeness:2#not-recorded","expect":0,"set":{"metrics.liveBehind.recorded":false}},{"id":"buildLag#wrong-source","expect":1,"set":{"receipts.buildLag.0.source":"other-git-sha","receipts.buildLag.0.sourceHistory":["example-live-sha","other-git-sha"]}},{"id":"buildLag#wrong-live","expect":1,"set":{"receipts.buildLag.0.live":"other-live-sha","receipts.buildLag.0.sourceHistory":["other-live-sha","example-git-sha"]}},{"id":"buildLag#wrong-tip","expect":1,"set":{"receipts.buildLag.0.sourceHistory":["example-live-sha","other-tip"]}},{"id":"buildLag#uncapped","expect":1,"set":{"receipts.buildLag.0.capped":false}},{"id":"aligned-build-needs-no-cap","expect":4,"set":{"gitSha":"example-live-sha","receipts.buildLag.0.source":"example-live-sha","receipts.buildLag.0.capped":false,"receipts.buildLag.0.sourceHistory":["example-live-sha"]}},{"id":"unrelated-deployment-history","expect":"U","set":{"receipts.buildLag.0.sourceHistory":["other","example-git-sha"]}}]},"correct-dedup:1":{"kind":"computed","why":"distinct bugs stay separate (level 0 on false merge) and confirmed same-root reports are merged (level 2 if left split)","conds":[["dedup.sameRootMerged",">=",0,"u"],["dedup.sameRootMerged","<=","dedup.sameRoot","u"],["dedup.distinctPairsKeptSeparate",">=",0,"u"],["dedup.distinctPairsKeptSeparate","<=","dedup.distinctPairs","u"],["dedup.distinctPairsKeptSeparate","==","dedup.distinctPairs","zero"],["dedup.sameRootMerged","==","dedup.sameRoot","d"]],"neg":[],"cases":[{"id":"correct-dedup:1#neg-merged","expect":"U","set":{"metrics.dedup.sameRootMerged":-1}},{"id":"correct-dedup:1#merged-over-total","expect":"U","set":{"metrics.dedup.sameRootMerged":5}},{"id":"correct-dedup:1#neg-separate","expect":"U","set":{"metrics.dedup.distinctPairsKeptSeparate":-1}},{"id":"correct-dedup:1#separate-over-total","expect":"U","set":{"metrics.dedup.distinctPairsKeptSeparate":7}},{"id":"correct-dedup:1#distinct-merged","expect":0,"set":{"metrics.dedup.distinctPairsKeptSeparate":3}},{"id":"correct-dedup:1#duplicate-split","expect":2,"set":{"metrics.dedup.sameRootMerged":1}}]},"correct-dedup:2":{"kind":"computed","why":"similarity is a candidate generator; nothing is auto-merged without owner confirmation","conds":[["maxSimilarDistinct(dedup.pairs)","==",0,"zero"],["countWhere(dedup.pairs,'autoMerged')","==",0,"d"]],"neg":[],"cases":[{"id":"correct-dedup:2#distinct-auto-merged","expect":0,"set":{"metrics.dedup.pairs":[{"sameRoot":false,"autoMerged":true}]}},{"id":"correct-dedup:2#same-root-auto-merged","expect":2,"set":{"metrics.dedup.pairs":[{"sameRoot":true,"autoMerged":true}]}}]},"severity:1":{"kind":"computed","why":"severity (S0 to S3) and confidence are recorded separately and P0 priority stays inside profile.p0Scopes","conds":[["extra(severity.p0ScopesUsed,P.p0Scopes)","==",0,"zero"],["ratio(len(severity.p0ScopesUsed),len(severity.tickets))","==","valueShare(severity.tickets,'priority','P0')","h"],["absdiff(diff(diff(diff(1,valueShare(severity.tickets,'severity','S0')),valueShare(severity.tickets,'severity','S1')),valueShare(severity.tickets,'severity','S2')),valueShare(severity.tickets,'severity','S3'))","<=",0.000001,"d","every ticket severity must be S0, S1, S2 or S3"],["countWhereNot(severity.tickets,'confidenceRecorded')","==",0,"d"]],"neg":[],"cases":[{"id":"severity:1#disallowed-p0-scope","expect":0,"set":{"metrics.severity.p0ScopesUsed":["ui"]}},{"id":"severity:1#p0-summary-omission","expect":1,"set":{"metrics.severity.tickets.1.priority":"P0"}},{"id":"severity:1#invalid-severity","expect":2,"set":{"metrics.severity.tickets.0.severity":"S9"}},{"id":"severity:1#missing-severity","expect":"U","set":{"metrics.severity.tickets.0.severity":""}},{"id":"severity:1#missing-confidence","expect":2,"set":{"metrics.severity.tickets.0.confidenceRecorded":false}}],"miss":"severity.tickets"},"severity:2":{"kind":"computed","why":"review mistakes route to the audit fix list rather than the game bug list","conds":[["routing.routedToAuditList",">=",0,"u"],["routing.routedToAuditList","<=","routing.auditDefects","u"],["routing.routedToAuditList",">",0,"zero"],["routing.routedToAuditList","==","routing.auditDefects","d"]],"neg":[],"cases":[{"id":"severity:2#neg-routed","expect":"U","set":{"metrics.routing.routedToAuditList":-1}},{"id":"severity:2#routed-over-defects","expect":"U","set":{"metrics.routing.routedToAuditList":4}},{"id":"severity:2#audit-filed-as-bug","expect":0,"set":{"metrics.routing.routedToAuditList":0}},{"id":"severity:2#partial-audit-routing","expect":2,"set":{"metrics.routing.routedToAuditList":1}}]},"closure-quality:1":{"kind":"computed","why":"verifier differs from fixer and raw verification artifacts are kept","conds":[["countFieldsEq(closure.closures,'fixer','verifier')","==",0,"h"],["countWhereNot(closure.closures,'rawArtifacts')","==",0,"zero"]],"neg":[],"cases":[{"id":"closure-quality:1#self-verified","expect":1,"set":{"metrics.closure.closures.0.verifier":"fix-role"}},{"id":"closure-quality:1#missing-artifacts","expect":0,"set":{"metrics.closure.closures.0.rawArtifacts":false}},{"id":"closureReview#wrong-ticket","expect":1,"set":{"receipts.closureReview.0.ticket":"B-99"}},{"id":"closureReview#self-verified","expect":1,"set":{"receipts.closureReview.0.verifier":"fix-role"}},{"id":"closureReview#failed-replay","expect":0,"set":{"receipts.closureReview.0.passed":false}},{"id":"closureReview#wrong-build","expect":1,"set":{"receipts.closureReview.0.fixedBuild":"older-build"}},{"id":"closureReview#stale-export","expect":"U","set":{"populations.closureReview.liveSha":"other"}}]},"closure-quality:2":{"kind":"computed","why":"raw artifact mismatch blocks closure","conds":[["mismatch.mismatchClosuresAllowed",">=",0,"u"],["mismatch.mismatchClosuresAllowed","==",0,"zero"]],"neg":[],"cases":[{"id":"closure-quality:2#neg-mismatch","expect":"U","set":{"metrics.mismatch.mismatchClosuresAllowed":-1}},{"id":"closure-quality:2#mismatch-closed","expect":0,"set":{"metrics.mismatch.mismatchClosuresAllowed":1}}]}},"checks":{"p0-response":{"areas":["triage-speed"],"why":"oldest open P0 stays within profile.p0ResponseHours","conds":[["sla.p0OpenHoursMax",">=",0,"u"],["P.p0ResponseHours",">=",0,"u"],["sla.p0OpenHoursMax","<=","P.p0ResponseHours"]],"neg":[{"metrics.sla.p0OpenHoursMax":70}]},"crash-intake":{"areas":["crash-intake"],"why":"every crash report carries a build sha and is triaged inside the agreed window","conds":[["crashIntake.withBuildSha",">=",0,"u"],["crashIntake.withBuildSha","<=","crashIntake.received","u"],["crashIntake.triagedInWindow",">=",0,"u"],["crashIntake.triagedInWindow","<=","crashIntake.received","u"],["crashIntake.withBuildSha","==","crashIntake.received"],["crashIntake.triagedInWindow","==","crashIntake.received"]],"miss":"crashIntake","neg":[{"metrics.crashIntake.withBuildSha":10},{"metrics.crashIntake.triagedInWindow":10}]},"external-integration-intake":{"areas":["external-integration-intake"],"why":"external integration bug reports (store hooks, deep links, platform SDKs) carry a failing sample and reach the integration owner","conds":[["integrationIntake.withSample",">=",0,"u"],["integrationIntake.withSample","<=","integrationIntake.reports","u"],["integrationIntake.withSample","==","integrationIntake.reports"],["integrationIntake.routedToIntegrationOwner","true",null]],"miss":"integrationIntake","neg":[{"metrics.integrationIntake.withSample":1},{"metrics.integrationIntake.routedToIntegrationOwner":false}]}}};
cli(LENS, import.meta.url);
```

## engine/check-intake.mjs

This template's own intake checks. `engine/build-pack.mjs` runs them before it builds, and refuses to build without this file.

```js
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
```

## fixtures/good-pack.json (synthetic)

```json
{
 "packId": "example-18-pack",
 "status": "VALID",
 "gitSha": "example-git-sha",
 "liveSha": "example-live-sha",
 "synthetic": true,
 "note": "Synthetic worked example for engine tests and onboarding. Not a measurement of any game; replace every value with data from your own evidence pack.",
 "profile": {
  "flakyRunsRequired": 10,
  "minReplayAttempts": 3,
  "p0Scopes": [
   "payments",
   "entitlements",
   "saved-state"
  ],
  "cases": {
   "intakeReplay": [
    {
     "id": "B-1",
     "ticket": "B-1",
     "signature": "route-B-1"
    },
    {
     "id": "B-2",
     "ticket": "B-2",
     "signature": "route-B-2"
    },
    {
     "id": "B-3",
     "ticket": "B-3",
     "signature": "route-B-3"
    }
   ],
   "buildLag": [
    {
     "id": "running"
    }
   ],
   "closureReview": [
    {
     "id": "B-1",
     "ticket": "B-1"
    },
    {
     "id": "B-2",
     "ticket": "B-2"
    }
   ]
  },
  "p0ResponseHours": 24
 },
 "artifacts": [
  {
   "id": "art-repro",
   "kind": "trace",
   "path": "traces/repro.json",
   "sha256": null
  },
  {
   "id": "art-flaky",
   "kind": "trace",
   "path": "traces/flaky.json",
   "sha256": null
  },
  {
   "id": "art-captures",
   "kind": "trace",
   "path": "traces/captures.json",
   "sha256": null
  },
  {
   "id": "art-liveBehind",
   "kind": "config",
   "path": "config/liveBehind.json",
   "sha256": null
  },
  {
   "id": "art-dedup",
   "kind": "trace",
   "path": "traces/dedup.json",
   "sha256": null
  },
  {
   "id": "art-severity",
   "kind": "static",
   "path": "static/severity.json",
   "sha256": null
  },
  {
   "id": "art-routing",
   "kind": "static",
   "path": "static/routing.json",
   "sha256": null
  },
  {
   "id": "art-closure",
   "kind": "trace",
   "path": "traces/closure.json",
   "sha256": null
  },
  {
   "id": "art-mismatch",
   "kind": "trace",
   "path": "traces/mismatch.json",
   "sha256": null
  },
  {
   "id": "art-sla",
   "kind": "static",
   "path": "static/sla.json",
   "sha256": null
  },
  {
   "id": "art-crashIntake",
   "kind": "static",
   "path": "static/crashIntake.json",
   "sha256": null
  },
  {
   "id": "art-integrationIntake",
   "kind": "static",
   "path": "static/integrationIntake.json",
   "sha256": null
  },
  {
   "id": "art-dedup-static",
   "kind": "static",
   "path": "static/dedup.json",
   "sha256": null
  },
  {
   "id": "sample-intakeReplay-B-1",
   "kind": "trace",
   "path": "receipts/intakeReplay/B-1.json",
   "sha256": null
  },
  {
   "id": "sample-intakeReplay-B-2",
   "kind": "trace",
   "path": "receipts/intakeReplay/B-2.json",
   "sha256": null
  },
  {
   "id": "sample-intakeReplay-B-3",
   "kind": "trace",
   "path": "receipts/intakeReplay/B-3.json",
   "sha256": null
  },
  {
   "id": "sample-buildLag-running",
   "kind": "config",
   "path": "receipts/buildLag/running.json",
   "sha256": null
  },
  {
   "id": "sample-closureReview-B-1",
   "kind": "trace",
   "path": "receipts/closureReview/B-1.json",
   "sha256": null
  },
  {
   "id": "sample-closureReview-B-2",
   "kind": "trace",
   "path": "receipts/closureReview/B-2.json",
   "sha256": null
  }
 ],
 "metrics": {
  "repro": {
   "artifact": "art-repro",
   "highPriority": [
    {
     "id": "B-1",
     "outcome": "reproduced",
     "handled": true
    },
    {
     "id": "B-2",
     "outcome": "reproduced",
     "handled": true
    },
    {
     "id": "B-3",
     "outcome": "cannot-reproduce",
     "handled": true
    }
   ]
  },
  "flaky": {
   "artifact": "art-flaky",
   "reports": [
    {
     "id": "FLK-1",
     "attempts": 10,
     "reproduced": 4,
     "cleanRuns": 18,
     "fixedBelowCriterion": false
    },
    {
     "id": "FLK-2",
     "attempts": 10,
     "reproduced": 3,
     "cleanRuns": 28,
     "fixedBelowCriterion": false
    },
    {
     "id": "FLK-3",
     "attempts": 20,
     "reproduced": 5,
     "cleanRuns": 28,
     "fixedBelowCriterion": false
    }
   ]
  },
  "captures": {
   "artifact": "art-captures",
   "playFindings": 6,
   "playFindingsWithActionCapture": 6
  },
  "liveBehind": {
   "artifact": "art-liveBehind",
   "recorded": true,
   "measuredCases": 1
  },
  "dedup": {
   "artifact": "art-dedup",
   "distinctPairsKeptSeparate": 5,
   "distinctPairs": 5,
   "sameRootMerged": 3,
   "sameRoot": 3,
   "pairs": [
    {
     "sameRoot": false,
     "autoMerged": false,
     "leftSignature": "load-state",
     "rightSignature": "resume-state",
     "symptom": "blank-panel"
    },
    {
     "sameRoot": false,
     "autoMerged": false,
     "leftSignature": "save-slot-2",
     "rightSignature": "save-slot-3",
     "symptom": "missing-progress"
    },
    {
     "sameRoot": false,
     "autoMerged": false,
     "leftSignature": "audio-resume",
     "rightSignature": "audio-mute",
     "symptom": "silent-after-pause"
    },
    {
     "sameRoot": false,
     "autoMerged": false,
     "leftSignature": "touch-drag",
     "rightSignature": "touch-tap",
     "symptom": "stuck-piece"
    },
    {
     "sameRoot": false,
     "autoMerged": false,
     "leftSignature": "locale-de",
     "rightSignature": "locale-ja",
     "symptom": "clipped-label"
    },
    {
     "sameRoot": true,
     "autoMerged": false,
     "leftSignature": "level-3-exit",
     "rightSignature": "level-3-exit",
     "symptom": "softlock-at-door"
    },
    {
     "sameRoot": true,
     "autoMerged": false,
     "leftSignature": "results-screen",
     "rightSignature": "results-screen",
     "symptom": "score-shows-zero"
    },
    {
     "sameRoot": true,
     "autoMerged": false,
     "leftSignature": "pause-menu",
     "rightSignature": "pause-menu",
     "symptom": "focus-lost"
    }
   ],
   "artifactsByLine": {
    "correct-dedup:2": "art-dedup-static"
   }
  },
  "severity": {
   "artifact": "art-severity",
   "tickets": [
    {
     "caseId": "B-1",
     "severity": "S0",
     "priority": "P0",
     "scope": "payments",
     "confidenceRecorded": true
    },
    {
     "caseId": "B-2",
     "severity": "S2",
     "priority": "P2",
     "scope": "ui",
     "confidenceRecorded": true
    }
   ],
   "p0ScopesUsed": [
    "payments"
   ]
  },
  "routing": {
   "artifact": "art-routing",
   "auditDefects": 2,
   "routedToAuditList": 2
  },
  "closure": {
   "artifact": "art-closure",
   "closures": [
    {
     "fixer": "fix-role",
     "verifier": "review-role",
     "rawArtifacts": true,
     "ticket": "B-1"
    },
    {
     "fixer": "fix-role",
     "verifier": "review-role",
     "rawArtifacts": true,
     "ticket": "B-2"
    }
   ]
  },
  "mismatch": {
   "artifact": "art-mismatch",
   "mismatchClosuresAllowed": 0,
   "measuredCases": 1
  },
  "sla": {
   "artifact": "art-sla",
   "p0OpenHoursMax": 20,
   "measuredCases": 1
  },
  "crashIntake": {
   "artifact": "art-crashIntake",
   "received": 14,
   "withBuildSha": 14,
   "triagedInWindow": 14
  },
  "integrationIntake": {
   "artifact": "art-integrationIntake",
   "reports": 3,
   "withSample": 3,
   "routedToIntegrationOwner": true
  }
 },
 "receipts": {
  "intakeReplay": [
   {
    "id": "B-1",
    "liveSha": "example-live-sha",
    "artifact": "sample-intakeReplay-B-1",
    "ticket": "B-1",
    "signature": "route-B-1",
    "attempts": 2,
    "reproduced": true,
    "outcome": "reproduced",
    "handled": true,
    "rewind": "art-repro",
    "acceptance": "replay expected route"
   },
   {
    "id": "B-2",
    "liveSha": "example-live-sha",
    "artifact": "sample-intakeReplay-B-2",
    "ticket": "B-2",
    "signature": "route-B-2",
    "attempts": 2,
    "reproduced": true,
    "outcome": "reproduced",
    "handled": true,
    "rewind": "art-repro",
    "acceptance": "replay expected route"
   },
   {
    "id": "B-3",
    "liveSha": "example-live-sha",
    "artifact": "sample-intakeReplay-B-3",
    "ticket": "B-3",
    "signature": "route-B-3",
    "attempts": 3,
    "reproduced": false,
    "outcome": "cannot-reproduce",
    "handled": true,
    "routingNote": "Requested save file and exact input log from tester after 3 clean replay attempts on build example-live-sha.",
    "rewind": "art-repro",
    "acceptance": "spent minReplayAttempts budget and routed back for extra info"
   }
  ],
  "buildLag": [
   {
    "id": "running",
    "liveSha": "example-live-sha",
    "artifact": "sample-buildLag-running",
    "source": "example-git-sha",
    "live": "example-live-sha",
    "capped": true,
    "sourceHistory": [
     "example-live-sha",
     "example-git-sha"
    ],
    "historyArtifact": "art-liveBehind"
   }
  ],
  "closureReview": [
   {
    "id": "B-1",
    "liveSha": "example-live-sha",
    "artifact": "sample-closureReview-B-1",
    "ticket": "B-1",
    "fixer": "fix-role",
    "verifier": "review-role",
    "fixedBuild": "example-live-sha",
    "replay": "art-closure",
    "acceptance": "expected task finishes",
    "passed": true
   },
   {
    "id": "B-2",
    "liveSha": "example-live-sha",
    "artifact": "sample-closureReview-B-2",
    "ticket": "B-2",
    "fixer": "fix-role",
    "verifier": "review-role",
    "fixedBuild": "example-live-sha",
    "replay": "art-closure",
    "acceptance": "expected task finishes",
    "passed": true
   }
  ]
 },
 "populations": {
  "intakeReplay": {
   "count": 3,
   "liveSha": "example-live-sha",
   "artifact": "art-repro",
   "source": "read-only-export"
  },
  "closureReview": {
   "count": 2,
   "liveSha": "example-live-sha",
   "artifact": "art-closure",
   "source": "read-only-export"
  }
 }
}
```

## engine/team-memory.mjs

```js
// team-memory v1.0.0: a small append-only memory the templates share inside one game project.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Zero dependencies, Node 18+.
// Vendored byte for byte into each template as engine/team-memory.mjs.
//
// Records live in <game project>/.grokbot-team/memory/<topic>.jsonl, one JSON object per line.
// A template reads every topic it needs before acting and appends only to the topics it owns.
// Records never hold secrets, names, handles, wallets, emails or raw user ids. A person or account
// is referred to by hashSubject(), an HMAC with a salt that lives only in the environment.
//
// CLI (run from the game project root):
//   node engine/team-memory.mjs read <topic> [--all]           active records as JSON lines
//   node engine/team-memory.mjs lint [<memory-dir>]            schema and personal-data lint, exit 1 on problems
//   node engine/team-memory.mjs append <topic> <record.json> --writer <template-id>@<version> --writes <t1,t2>
//   node engine/team-memory.mjs hash <raw-id>                  prints sub_... using GROKBOT_TEAM_SALT
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const MEMORY_VERSION = "1.0.0";
export const TOPICS = ["decisions", "incidents", "entitlements", "balance", "regions", "releases"];
export const CONFIDENCE = ["measured", "reported", "assumed"];
export const FIELDS = ["id", "time", "writer", "topic", "kind", "summary", "data", "source", "confidence", "expires_at", "supersedes"];
export const SALT_ENV = "GROKBOT_TEAM_SALT";
export const LIMITS = { summary: 280, dataBytes: 4096, depth: 5 };

const ID = /^mem_[0-9a-z]{8,12}_[0-9a-f]{8}$/;
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const TEMPLATE_ID = /^[a-z0-9]+-[0-9]{2}-[a-z0-9-]+$/;
const KIND = /^[a-z][a-z0-9-]{1,47}$/;
export const SUBJECT = /^sub_[0-9a-f]{32}$/;

// Keys that carry personal data. Compared after lowercasing and removing "_", "-" and spaces.
const PERSONAL_KEYS = new Set([
  "name", "firstname", "lastname", "fullname", "displayname", "playername", "username", "nickname", "realname",
  "handle", "email", "mail", "emailaddress", "phone", "phonenumber", "mobile", "address", "streetaddress",
  "wallet", "walletaddress", "ip", "ipaddress", "userid", "playerid", "accountid", "customerid", "memberid",
  "deviceid", "advertisingid", "discordid", "twitterid", "xid", "steamid", "psnid", "xboxid", "socialid",
  "password", "passcode", "secret", "token", "apikey", "accesstoken", "refreshtoken", "sessiontoken",
  "privatekey", "seedphrase", "mnemonic", "cardnumber", "creditcard", "iban", "ssn", "dob", "birthdate", "birthday",
]);
const SUBJECT_KEY = /^(subject|subjects|subjectid|subjectids)$/;
const PATTERNS = [
  ["email", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ["handle", /(^|[^\w.@/])@[A-Za-z0-9_]{2,30}\b/],
  ["url", /\bhttps?:\/\/\S+/i],
  ["evm-wallet", /\b0x[0-9a-fA-F]{40}\b/],
  ["btc-wallet", /\bbc1[02-9ac-hj-np-z]{25,62}\b/],
  ["ipv4", /\b(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b/],
  ["ipv6", /\b(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}\b/i],
  ["phone", /\+\d[\d\s().-]{7,}\d/],
  ["long-number-id", /(?<![\w.])\d{9,20}(?![\w.])/],
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["api-key", /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)?[-_]?[A-Za-z0-9_-]{16,}|\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}|\bxai-[A-Za-z0-9]{20,}/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["assigned-secret", /\b(?:api[_-]?key|secret|token|passw(?:or)?d|bearer)\b\s*[:=]\s*\S{8,}/i],
];
// A base58 run that mixes digits, upper and lower case (typical wallet or account address).
function base58Address(s) {
  for (const m of s.matchAll(/[1-9A-HJ-NP-Za-km-z]{32,44}/g)) {
    const t = m[0];
    if (/^[0-9a-f]+$/.test(t)) continue;
    if (/\d/.test(t) && /[A-Z]/.test(t) && /[a-z]/.test(t)) return true;
  }
  return false;
}

// ---------- subject ids ----------
export function hashSubject(rawId, salt = process.env[SALT_ENV]) {
  if (typeof salt !== "string" || salt.length < 16) {
    throw new Error(`hashSubject needs ${SALT_ENV} (16 or more characters) in the environment; refusing to hash without it`);
  }
  if (rawId == null || String(rawId).length === 0) throw new Error("hashSubject needs a non-empty id");
  return "sub_" + crypto.createHmac("sha256", salt).update(String(rawId)).digest("hex").slice(0, 32);
}

// ---------- lint ----------
function walk(value, at, depth, out) {
  if (depth > LIMITS.depth) { out.push(`${at}: nested deeper than ${LIMITS.depth} levels`); return; }
  if (typeof value === "string") {
    for (const [rule, re] of PATTERNS) if (re.test(value)) out.push(`${at}: looks like personal data or a secret (${rule})`);
    if (base58Address(value)) out.push(`${at}: looks like personal data or a secret (base58-address)`);
    return;
  }
  if (Array.isArray(value)) { value.forEach((v, i) => walk(v, `${at}[${i}]`, depth + 1, out)); return; }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      const norm = k.toLowerCase().replace(/[\s_-]/g, "");
      if (PERSONAL_KEYS.has(norm)) out.push(`${at}.${k}: key "${k}" is not allowed in team memory (personal data)`);
      if (SUBJECT_KEY.test(norm)) {
        const ok = [].concat(v).every((x) => typeof x === "string" && SUBJECT.test(x));
        if (!ok) out.push(`${at}.${k}: subject ids must be hashed with hashSubject() (sub_ plus 32 hex)`);
        continue;
      }
      walk(v, `${at}.${k}`, depth + 1, out);
    }
  }
}

// Returns a list of problems. An empty list means the record is valid.
export function lintRecord(r, { writes } = {}) {
  const p = [];
  if (!r || typeof r !== "object" || Array.isArray(r)) return ["record must be a JSON object"];
  for (const k of FIELDS) if (!(k in r)) p.push(`missing field ${k}`);
  for (const k of Object.keys(r)) if (!FIELDS.includes(k)) p.push(`unknown field ${k}`);
  if (typeof r.id !== "string" || !ID.test(r.id)) p.push("id must look like mem_<time36>_<8 hex>");
  if (typeof r.time !== "string" || !UTC.test(r.time) || Number.isNaN(Date.parse(r.time))) p.push("time must be an ISO 8601 UTC time ending in Z");
  if (!r.writer || typeof r.writer !== "object" || !TEMPLATE_ID.test(r.writer.id ?? "") || !SEMVER.test(r.writer.version ?? "") || Object.keys(r.writer).length !== 2) {
    p.push("writer must be { id: <template id>, version: <semver> }");
  }
  if (!TOPICS.includes(r.topic)) p.push(`topic must be one of ${TOPICS.join(", ")}`);
  if (writes && !writes.includes(r.topic)) p.push(`writer may not write topic ${r.topic} (owns: ${writes.join(", ") || "none"})`);
  if (typeof r.kind !== "string" || !KIND.test(r.kind)) p.push("kind must be a short kebab-case word");
  if (typeof r.summary !== "string" || !r.summary.trim() || r.summary.length > LIMITS.summary) p.push(`summary must be 1 to ${LIMITS.summary} characters`);
  if (!r.data || typeof r.data !== "object" || Array.isArray(r.data)) p.push("data must be an object (use {} when empty)");
  else if (Buffer.byteLength(JSON.stringify(r.data)) > LIMITS.dataBytes) p.push(`data is larger than ${LIMITS.dataBytes} bytes; store a file under .grokbot-team/artifacts and cite it in source`);
  if (!r.source || typeof r.source !== "object" || Array.isArray(r.source) || !Object.keys(r.source).length) p.push("source must name at least one of pack, artifact, path, gitSha, liveSha or note");
  if (!CONFIDENCE.includes(r.confidence)) p.push(`confidence must be one of ${CONFIDENCE.join(", ")}`);
  if (r.expires_at !== null && (typeof r.expires_at !== "string" || !UTC.test(r.expires_at) || Date.parse(r.expires_at) <= Date.parse(r.time))) {
    p.push("expires_at must be null or a UTC time after time");
  }
  if (r.supersedes !== null && (typeof r.supersedes !== "string" || !ID.test(r.supersedes))) p.push("supersedes must be null or a record id");
  if (r.supersedes && r.supersedes === r.id) p.push("a record cannot supersede itself");
  const personal = [];
  walk({ summary: r.summary, kind: r.kind, data: r.data, source: r.source }, "record", 0, personal);
  return p.concat(personal);
}

// Lints one topic file's text. Checks every line, unique ids, and that supersedes points to an earlier record.
export function lintText(text, topic, opts = {}) {
  const problems = [], seen = new Set();
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (!line.trim()) { if (i !== lines.length - 1) problems.push(`line ${i + 1}: blank line`); return; }
    let r;
    try { r = JSON.parse(line); } catch { problems.push(`line ${i + 1}: not valid JSON`); return; }
    for (const m of lintRecord(r, { writes: opts.owners?.[r.writer?.id] })) problems.push(`line ${i + 1}: ${m}`);
    if (topic && r.topic !== topic) problems.push(`line ${i + 1}: topic ${r.topic} in ${topic}.jsonl`);
    if (seen.has(r.id)) problems.push(`line ${i + 1}: duplicate id ${r.id}`);
    if (r.supersedes && !seen.has(r.supersedes)) problems.push(`line ${i + 1}: supersedes ${r.supersedes}, which is not an earlier record in this topic`);
    seen.add(r.id);
  });
  return problems;
}

export function lintDir(dir, opts = {}) {
  const problems = [];
  if (!fs.existsSync(dir)) return problems;
  for (const f of fs.readdirSync(dir).sort()) {
    const topic = f.replace(/\.jsonl$/, "");
    if (!f.endsWith(".jsonl") || !TOPICS.includes(topic)) { problems.push(`${f}: unexpected file (one <topic>.jsonl per topic)`); continue; }
    for (const m of lintText(fs.readFileSync(path.join(dir, f), "utf8"), topic, opts)) problems.push(`${f} ${m}`);
  }
  return problems;
}

// True when `after` only adds lines to `before` (the append-only rule). Use it against a backup or the last commit.
export function isAppendOnly(before, after) {
  return after.startsWith(before) && (before === "" || before.endsWith("\n"));
}

// ---------- read and write ----------
export const memoryDir = (root = process.cwd()) => path.join(root, ".grokbot-team", "memory");

export function newId(now = Date.now()) {
  return `mem_${now.toString(36)}_${crypto.randomBytes(4).toString("hex")}`;
}

export function makeRecord({ writer, topic, kind, summary, data = {}, source, confidence, expiresAt = null, supersedes = null, now = new Date() }) {
  return { id: newId(now.getTime()), time: now.toISOString(), writer, topic, kind, summary, data, source, confidence, expires_at: expiresAt, supersedes };
}

export function readTopic(root, topic, { now = new Date(), all = false } = {}) {
  if (!TOPICS.includes(topic)) throw new Error(`unknown topic ${topic}`);
  const file = path.join(memoryDir(root), `${topic}.jsonl`);
  if (!fs.existsSync(file)) return [];
  const records = fs.readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
  if (all) return records;
  const superseded = new Set(records.map((r) => r.supersedes).filter(Boolean));
  return records.filter((r) => !superseded.has(r.id) && (r.expires_at === null || Date.parse(r.expires_at) > now.getTime()));
}

// Appends one record after linting it. `writes` is the list of topics the writing template owns.
export function append(root, record, { writes }) {
  if (!Array.isArray(writes)) throw new Error("append needs { writes: [...topics this template owns] }");
  const problems = lintRecord(record, { writes });
  if (record?.supersedes && !readTopic(root, record.topic, { all: true }).some((r) => r.id === record.supersedes)) {
    problems.push(`supersedes ${record.supersedes}, which is not in ${record.topic}`);
  }
  if (problems.length) throw new Error("team memory refused the record:\n- " + problems.join("\n- "));
  const dir = memoryDir(root);
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, `${record.topic}.jsonl`), JSON.stringify(record) + "\n", { flag: "a" });
  return record;
}

// ---------- CLI ----------
// Compare real paths, so the helper runs from a folder reached through a symlink (macOS /tmp, a linked checkout).
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const [cmd, ...rest] = process.argv.slice(2);
  const flag = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : undefined);
  try {
    if (cmd === "read") {
      for (const r of readTopic(process.cwd(), rest[0], { all: rest.includes("--all") })) console.log(JSON.stringify(r));
    } else if (cmd === "lint") {
      const dir = rest[0] ? path.resolve(rest[0]) : memoryDir();
      const problems = lintDir(dir);
      for (const m of problems) console.log(`PROBLEM ${m}`);
      console.log(`team-memory lint: ${problems.length} problem(s) -> ${problems.length ? "FAIL" : "CLEAN"}`);
      process.exit(problems.length ? 1 : 0);
    } else if (cmd === "append") {
      const [topic, file] = rest;
      const [id, version] = String(flag("--writer") || "").split("@");
      const body = JSON.parse(fs.readFileSync(file, "utf8"));
      const record = makeRecord({ ...body, topic, writer: { id, version } });
      append(process.cwd(), record, { writes: String(flag("--writes") || "").split(",").filter(Boolean) });
      console.log(JSON.stringify(record));
    } else if (cmd === "hash") {
      console.log(hashSubject(rest[0]));
    } else {
      console.error("usage: team-memory.mjs read <topic> [--all] | lint [dir] | append <topic> <record.json> --writer <id>@<version> --writes <topics> | hash <raw-id>");
      process.exit(2);
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
```

## engine/write-pack.mjs

```js
// Write a local evidence pack with artifact files and a game-evidence-v1 producer receipt.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// The receipt shape matches shared/lens-kit/lens-kit.mjs verifyLive().
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonical(value[k])]));
  return value;
}

export function digest(value) {
  return crypto.createHash("sha256").update(JSON.stringify(canonical(value))).digest("hex");
}

export function hashFile(file) {
  const hash = crypto.createHash("sha256");
  const fd = fs.openSync(file, "r");
  const buffer = Buffer.alloc(65536);
  try {
    let length;
    while ((length = fs.readSync(fd, buffer, 0, buffer.length, null)) > 0) hash.update(buffer.subarray(0, length));
    return hash.digest("hex");
  } finally {
    fs.closeSync(fd);
  }
}

function writeArtifactFile(directory, artifact) {
  const rel = artifact.path || `artifacts/${artifact.id}.json`;
  if (path.isAbsolute(rel) || rel.split(/[\\/]/).includes("..")) throw new Error("artifact path must be relative and stay inside the pack folder");
  const dest = path.join(directory, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (artifact.body !== undefined) {
    const body = artifact.body;
    fs.writeFileSync(dest, Buffer.isBuffer(body) ? body : typeof body === "string" ? body : JSON.stringify(body, null, 2) + "\n");
  } else if (!fs.existsSync(dest)) {
    throw new Error(`missing artifact body and file for ${artifact.id}`);
  }
  const { body, ...rest } = artifact;
  return { ...rest, path: rel, sha256: hashFile(dest) };
}

// meta: { producer, profileId, device, hook, gameplayArtifact }
export function writeEvidencePack(directory, pack, meta) {
  if (!meta?.producer || !meta.profileId || !meta.device || !meta.hook || !meta.gameplayArtifact) {
    throw new Error("producer receipt needs producer, profileId, device, hook and gameplayArtifact");
  }
  fs.mkdirSync(directory, { recursive: true });
  const artifacts = (pack.artifacts || []).map((a) => writeArtifactFile(directory, a));
  if (!artifacts.some((a) => a.id === meta.gameplayArtifact && ["capture", "trace"].includes(a.kind))) {
    throw new Error("gameplayArtifact must be a capture or trace in the artifact list");
  }
  const profile = pack.profile || {};
  const out = {
    ...pack,
    artifacts,
    producerReceipt: {
      schema: "game-evidence-v1",
      producer: meta.producer,
      profileId: meta.profileId,
      packId: pack.packId,
      gitSha: pack.gitSha,
      liveSha: pack.liveSha,
      device: meta.device,
      hook: meta.hook,
      gameplayArtifact: meta.gameplayArtifact,
      profileSha256: digest(profile),
      artifactsSha256: digest(artifacts),
      observationsSha256: digest([pack.metrics ?? {}, pack.receipts ?? {}, pack.judgements ?? {}, pack.populations ?? {}, pack.openP0 ?? 0]),
    },
  };
  fs.writeFileSync(path.join(directory, "pack.json"), JSON.stringify(out, null, 2) + "\n");
  return out;
}
```
