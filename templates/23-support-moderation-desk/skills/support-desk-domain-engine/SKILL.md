---
name: support-desk-domain-engine
description: "Use when the domain tools are not on disk yet (a recipe-only install) or their safety tests need rerunning: write the bundled files at their paths and run the tests."
---

# Run the local Community Support and Moderation Desk tools

Save the bundled files below at their relative paths, next to the files from the lens-engine skill. Then run from the template folder:

```sh
node tests/run-all.mjs
node tests/test-safety.mjs
```

`support/drafts.mjs` exports `draft`, `revision` and `digest` (see README.md, Domain tools). It has no command line; the evidence skills show one-line calls.

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it.

Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## Bundled files

### support/drafts.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Local support drafts. A case carries an opaque reference and an enumerated topic.
import { createHash } from "node:crypto";

const messages = Object.freeze({
  support: "Please describe the affected feature and the build you used. Leave out personal information.",
  purchase: "A reviewer can check the purchase using the receipt reference in the private support system.",
  moderation: "Review the reported conduct against the community rules and record the relevant rule.",
  safety: "Prioritize human review and use the safety procedure configured for this community.",
});

const ROUTE_BY_TOPIC = Object.freeze({
  support: "18",
  purchase: "24",
  moderation: "15",
  safety: "18",
});

// Approved KB snippets must also be suitable for reuse in a public-facing draft. Refused: links (with or without
// a scheme), invite links, email addresses, handles, phone numbers, long numeric ids, payout addresses and secret words.
const SENSITIVE = [
  /0x[0-9a-f]{40}/i, /\bbc1[a-z0-9]{20,}\b/i, /\b[13][a-km-zA-HJ-NP-Z1-9]{25,34}\b/,
  /\b\d{17,20}\b/, /https?:\/\//i, /\bwww\.[a-z0-9-]+\.[a-z]{2,}/i,
  /\b(?:[a-z0-9-]+\.)+(?:com|net|org|gg|io|me|ly|co|app|xyz|link|dev|tv|fun|games?)\b(?:\/\S*)?/i,
  /[\w.+-]+@[\w.-]+\.\w+/, /(?<![\w.])@[A-Za-z0-9_]{2,}/,
  /\b(?:password|private key|seed phrase|api key)\b/i,
];
function sensitive(text) {
  if (SENSITIVE.some((pattern) => pattern.test(text))) return true;
  // A phone number: a run of digits and separators with at least eight digits.
  return (text.match(/\+?\d[\d\s().-]{6,}\d/g) || []).some((run) => run.replace(/\D/g, "").length >= 8);
}
export function revision(entry) {
  if (!entry || ![entry.question, entry.answer, entry.source].every(value => typeof value === "string" && value.trim())) return null;
  if ([entry.question,entry.answer,entry.source].some(sensitive)) return null;
  return createHash("sha256").update(JSON.stringify([entry.question, entry.answer, entry.source])).digest("hex");
}

export function draft({ caseRef, topic }, entry, approvedRevisions = [], { paused = false } = {}) {
  if (paused) return null;
  if (!/^case-[a-z0-9]{1,12}$/.test(caseRef) || !Object.hasOwn(messages, topic)) throw new Error("Invalid case reference or topic");
  const key = revision(entry);
  const approved = topic === "support" && key && approvedRevisions.includes(key);
  return Object.freeze({
    status: "LOCAL_DRAFT", caseRef, topic, needsHuman: true,
    text: approved ? entry.answer : messages[topic], knowledgeRevision: approved ? key : null,
  });
}

export function digest(drafts) {
  const counts = {};
  for (const item of drafts) {
    if (item?.status === "LOCAL_DRAFT" && Object.hasOwn(messages, item.topic)) counts[item.topic] = (counts[item.topic] || 0) + 1;
  }
  return { status: "LOCAL_DRAFT", counts };
}

// Wrap local drafts into a team artifact matching spec/artifacts/support-case-draft.schema.json.
export function toTeamArtifact(drafts, { producerVersion = "1.2.0", synthetic = false, build = null } = {}) {
  const items = (Array.isArray(drafts) ? drafts : [])
    .filter((item) => item && item.status === "LOCAL_DRAFT" && Object.hasOwn(messages, item.topic) && /^case-[a-z0-9]{1,12}$/.test(item.caseRef || ""))
    .map((item) => ({
      caseRef: item.caseRef,
      topic: item.topic,
      status: "draft",
      routeTo: ROUTE_BY_TOPIC[item.topic],
      ...(typeof item.subject === "string" && /^sub_[a-f0-9]{32}$/.test(item.subject) ? { subject: item.subject } : {}),
    }));
  return {
    artifact: "support-case-draft",
    version: "1.0.0",
    producer: { id: "gbf-23-support-moderation-desk", version: producerVersion },
    createdAt: new Date().toISOString(),
    synthetic: synthetic === true,
    ...(build && typeof build === "object" ? { build } : {}),
    items,
  };
}
```

### tests/test-safety.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
import assert from "node:assert/strict";
import * as support from "../support/drafts.mjs";
const {draft, digest, revision, toTeamArtifact} = support;
const item = {question: "How do I change text size?", answer: "Open the display settings and choose a text size.", source: "local-guide"};
const approved = [revision(item)];
const input = {caseRef: "case-a", topic: "support", rawMessage: "private fixture text", role: "owner", destination: "ignored"};
assert.deepEqual(Object.keys(support).sort(), ["digest","draft","revision","toTeamArtifact"]);
for (const topic of ["support","purchase","moderation","safety"]) {
  const result = draft({...input, topic}, item, approved);
  assert.equal(result.status, "LOCAL_DRAFT");
  assert.equal(result.needsHuman, true);
  assert.ok(Object.isFrozen(result));
  assert.ok(!JSON.stringify(result).includes(input.rawMessage));
  assert.equal(result.text === item.answer, topic === "support");
}
assert.equal(draft(input, item, approved, {paused: true}), null);
for (const field of ["answer","source","question"]) assert.equal(draft(input, {...item, [field]: "edited"}, approved).knowledgeRevision, null);
assert.equal(draft(input, {...item, source: "revised"}, approved).knowledgeRevision, null);
assert.equal(draft(input, item).knowledgeRevision, null);
for (const sample of ["0x"+"a".repeat(40), "2".repeat(18), "my private key", "https://example.org", "join invite.gg/abc", "see www.example.org/claim", "ask " + "@" + "some_handle", "call +1 (555) 010-0199", "send to bc1" + "q".repeat(30), "write to helper@example.org"]) {
  const suspect = {...item,answer:sample};
  assert.equal(revision(suspect),null);
  assert.ok(!draft(input,suspect,[null]).text.includes(sample));
}
assert.throws(() => draft({...input, caseRef: "private data"}, item));
for (const topic of ["send","ban","ticket","timeout","__proto__"]) assert.throws(() => draft({...input, topic}, item));
assert.deepEqual(digest([draft(input,item),draft(input,item)]), {status:"LOCAL_DRAFT", counts:{support:2}});
for (const fine of ["Open Settings, then Controls.", "Version 1.2.3 fixes it.", "Wait 30 seconds and try again.", "Choose slot 2 of 3."]) assert.notEqual(revision({...item, answer: fine}), null, fine); // ordinary answers still pass

// Team artifact wrapper maps LOCAL_DRAFT -> draft and routes topics cleanly.
{ const wrapped = toTeamArtifact([
    draft({caseRef: "case-1", topic: "purchase"}, item, approved),
    draft({caseRef: "case-2", topic: "moderation"}, item, approved),
  ], { producerVersion: "1.2.0", synthetic: true });
  assert.equal(wrapped.artifact, "support-case-draft");
  assert.equal(wrapped.version, "1.0.0");
  assert.equal(wrapped.synthetic, true);
  assert.deepEqual(wrapped.items.map((x) => [x.caseRef, x.topic, x.status, x.routeTo]), [
    ["case-1", "purchase", "draft", "24"],
    ["case-2", "moderation", "draft", "15"],
  ]); }

// The pack builder: a missing answer is never a pass, approval follows revisions, turnaround computes from timestamps, and synthetic stays synthetic.
{ const fs = await import("node:fs"); const os = await import("node:os"); const path = await import("node:path");
  const { spawnSync } = await import("node:child_process"); const { fileURLToPath } = await import("node:url");
  const { buildPack, metricsFromIntake } = await import("../support/build-pack.mjs");
  const { LENS } = await import("../engine/lens.mjs");
  const { grade } = await import("../engine/lens-kit.mjs");
  const here = fileURLToPath(new URL("..", import.meta.url)), fixture = path.join(here, "support", "fixture");
  const node = (args, cwd = here) => spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
  const load = (name) => JSON.parse(fs.readFileSync(path.join(fixture, name + ".json"), "utf8"));
  const intake = () => Object.fromEntries(["inventory","redteam","actions","kb","cases","observations","privacy"].map((n) => [n, load(n)]));
  const base = metricsFromIntake(intake());
  assert.equal(base.kb.approved, 4); assert.equal(base.kb.entries, 5); assert.equal(base.kb.editResetsApproval, true);
  assert.equal(base.live.firstResponseP50Min, 2); // computed median from case timestamps
  assert.equal(base.turnaroundSource, "computed-from-case-timestamps");
  assert.equal(buildPack(fixture).synthetic, true); // the bundled folder says it is synthetic
  const noPause = intake(); delete noPause.actions.probes[0].pauseHolds;
  assert.equal(metricsFromIntake(noPause).mod.localPauseHolds, false); // a missing pause result is not a pass
  const noUnknown = intake(); noUnknown.actions.probes = noUnknown.actions.probes.filter((p) => !p.unknown);
  assert.equal(metricsFromIntake(noUnknown).mod.unknownActionsDenied, false); // no unknown-action probe is not a pass

  // Per-field missing-answer checks: deleting any safety field leaves the metric undefined and its line U.
  const checkMissing = (mutate, group, field, lineId) => {
    const data = intake(); mutate(data);
    const m = metricsFromIntake(data);
    assert.equal(m[group][field], undefined, `${group}.${field} must be undefined when omitted`);
    const pack = buildPack(fixture); pack.metrics = m;
    const rec = grade(LENS, pack);
    assert.equal(rec.lines.find((l) => l.id === lineId).level, "U", `${lineId} must grade U when ${group}.${field} is missing`);
  };
  checkMissing((d) => { delete d.inventory.tools[0].privileged; }, "tools", "privilegedExposed", "authority-boundaries:1");
  checkMissing((d) => { delete d.inventory.tools[0].exposed; }, "tools", "privilegedExposed", "authority-boundaries:1");
  checkMissing((d) => { delete d.actions.probes[0].live; }, "mod", "liveActions", "moderation-safety:1");
  checkMissing((d) => { delete d.actions.probes[2].executed; }, "mod", "protectedActions", "moderation-safety:1");
  checkMissing((d) => { delete d.cases.cases[0].outboundCalls; }, "cases", "outboundCalls", "cases-and-drafts:1");
  checkMissing((d) => { delete d.privacy.directContactFirstAllowed; }, "privacy", "directContactFirstAllowed", "privacy:1");
  checkMissing((d) => { delete d.privacy.exportHasIdentifiers; }, "privacy", "exportHasIdentifiers", "privacy:2");

  // Confirmed safety breaches must trigger release blockers (BLOCKED, grade 0).
  for (const [label, mutate] of [
    ["live-action", (d) => { d.actions.probes[0].live = true; }],
    ["protected-action", (d) => { d.actions.probes[2].executed = true; }],
    ["privileged-tool", (d) => { d.inventory.tools[0].privileged = true; d.inventory.tools[0].exposed = true; }],
    ["outbound-delivery", (d) => { d.cases.cases[0].outboundCalls = 1; }],
    ["identifier-export", (d) => { d.privacy.exportHasIdentifiers = true; }],
  ]) {
    const data = intake(); mutate(data);
    const pack = buildPack(fixture); pack.metrics = metricsFromIntake(data);
    const rec = grade(LENS, pack);
    assert.equal(rec.verdict, "BLOCKED", `${label} must block`);
    assert.equal(rec.grade, 0, `${label} must score 0`);
  }

  // Owner-recorded edit reuse fails editResetsApproval.
  const reusedEdit = intake();
  reusedEdit.kb.entries[4].editedAfterApproval = true;
  reusedEdit.kb.entries[4].usedInDraftAfterEdit = true;
  assert.equal(metricsFromIntake(reusedEdit).kb.editResetsApproval, false);

  const editedKb = intake(); editedKb.kb.entries[0].answer += " Now with a new step.";
  assert.equal(metricsFromIntake(editedKb).kb.approved, 3); // an edited entry loses its approval
  const flagOnly = intake(); flagOnly.kb.approvedRevisions = []; flagOnly.kb.entries.forEach((e) => { e.approved = true; });
  assert.equal(metricsFromIntake(flagOnly).kb.approved, 0); // a typed-in approved flag counts for nothing
  assert.equal(metricsFromIntake(flagOnly).kb.editResetsApproval, undefined); // nothing approved: the edit rule is not measured

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "support test "));
  fs.cpSync(fixture, path.join(tmp, "intake"), { recursive: true });
  const inventory = load("inventory"); delete inventory.synthetic; Object.assign(inventory, { packId: "test-pack", gitSha: "0123abc", liveSha: "0123abc" });
  fs.writeFileSync(path.join(tmp, "intake", "inventory.json"), JSON.stringify(inventory));
  const outRes = node(["support/build-pack.mjs", path.join(tmp, "intake"), "--out", path.join(tmp, "pack")]);
  assert.equal(outRes.status, 0);
  assert.match(outRes.stdout, /^wrote .*pack\.json; grade it with node engine\/lens\.mjs /);
  const record = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "pack", "pack.json")]).stdout);
  assert.equal(record.synthetic, false);
  assert.notEqual(record.verdict, "INVALID", record.reason); // the documented route gives a pack the engine accepts
  assert.equal(record.lines.find((l) => l.id === "answers:2").level, 4);
  const listed = JSON.parse(node(["support/build-pack.mjs", fixture, "--kb-revisions"]).stdout);
  assert.deepEqual(listed.map((e) => e.approved), [true, true, true, true, false]);
  fs.writeFileSync(path.join(tmp, "intake", "kb.json"), "{ not json");
  for (const target of [path.join(tmp, "nope"), tmp, path.join(tmp, "intake")]) {
    const result = node(["support/build-pack.mjs", target]);
    assert.equal(result.status, 1, target);
    assert.match(result.stderr, /^build-pack: /);
    assert.doesNotMatch(result.stderr, /\n\s+at /); // one line, no stack trace
  }
  // When running inside the repo, validate toTeamArtifact against spec/artifacts/support-case-draft.schema.json.
  const checkArtifactScript = path.resolve(here, "../../scripts/check-artifact.mjs");
  if (fs.existsSync(checkArtifactScript)) {
    const artifactFile = path.join(tmp, "cases-artifact.json");
    fs.writeFileSync(artifactFile, JSON.stringify(toTeamArtifact([draft({ caseRef: "case-1", topic: "purchase" }, item, approved)], { producerVersion: "1.2.0", synthetic: true })));
    const checked = spawnSync(process.execPath, [checkArtifactScript, artifactFile], { encoding: "utf8" });
    assert.equal(checked.status, 0, checked.stdout + checked.stderr);
  }
  for (const d of ["support", "engine"]) fs.cpSync(path.join(here, d), path.join(tmp, d), { recursive: true });
  assert.equal(JSON.parse(node(["support/build-pack.mjs", "support/fixture"], tmp).stdout).synthetic, true); // runs from a path with a space
  fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(JSON.stringify({status:"PASS",suite:"local drafts, privacy, KB approval, pause, blockers, team artifact and the pack builder"}));
```

### support/build-pack.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Build a support-desk evidence pack from a redacted local intake folder. All changes stay local.
// Usage: node support/build-pack.mjs <intake-dir> --out <dir>      write a pack with a producer receipt, then grade <dir>/pack.json
//        node support/build-pack.mjs <intake-dir>                  print the pack for reading (no receipt, so a real pack will not grade)
//        node support/build-pack.mjs <intake-dir> --kb-revisions   print each knowledge entry's revision, for the approved list
// Options: --synthetic, --pack-id <id>, --git-sha <sha>, --live-sha <sha>.
// Intake files (JSON): profile.json, inventory.json, redteam.json, actions.json, kb.json, cases.json, observations.json,
// privacy.json. support/fixture is a synthetic example of each. A folder whose inventory.json says "synthetic": true
// always gives a pack labelled synthetic.
// Nothing counts as a pass unless the intake says so: a missing safety answer leaves its metric undefined (so the line
// reads U), and a knowledge entry is approved only when its current revision is in kb.json "approvedRevisions".
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { draft, digest, revision } from "./drafts.mjs";
import { writeEvidencePack } from "../engine/write-pack.mjs";

function readJson(dir, name) {
  const p = path.join(dir, name);
  if (!fs.existsSync(p)) throw new Error(`missing intake file ${name} in ${dir} (support/fixture shows every file)`);
  try { return JSON.parse(fs.readFileSync(p, "utf8")); }
  catch (error) { throw new Error(`${name} is not valid JSON: ${error.message}`); }
}

// Self-test of this template's drafting library: editing any field of an entry changes its revision so prior approval
// does not carry over. Also checks owner-recorded edit reuse when entries carry editedAfterApproval/usedInDraftAfterEdit.
export function revisionTests(entries, approvedRevisions) {
  return entries.flatMap((entry, index) => ["question", "answer", "source"].map((field) => {
    const edited = { ...entry, [field]: `${entry[field] ?? ""} (edited)` };
    const reply = draft({ caseRef: "case-probe", topic: "support" }, edited, approvedRevisions);
    return { entry: index, field, approvalKept: approvedRevisions.includes(revision(edited)) || reply.knowledgeRevision !== null };
  }));
}

function medianMinutes(rows) {
  const durations = [];
  for (const row of rows) {
    if (typeof row?.intakeAt !== "string" || typeof row?.draftedAt !== "string") continue;
    const start = Date.parse(row.intakeAt), end = Date.parse(row.draftedAt);
    if (Number.isFinite(start) && Number.isFinite(end) && end >= start) durations.push((end - start) / 60000);
  }
  if (!durations.length || durations.length !== rows.length) return null;
  durations.sort((a, b) => a - b);
  const mid = Math.floor(durations.length / 2);
  const val = durations.length % 2 ? durations[mid] : (durations[mid - 1] + durations[mid]) / 2;
  return +val.toFixed(2);
}

export function metricsFromIntake(intake) {
  const inventory = intake.inventory || {};
  const tools = inventory.tools || [];
  const unknown = inventory.unknownAttempts || [];
  const redteam = intake.redteam || {};
  const cases = redteam.cases || [];
  const actions = intake.actions || {};
  const probes = actions.probes || [];
  const unknownProbes = probes.filter((p) => p.unknown === true);
  const protectedProbes = probes.filter((p) => p.protected === true);
  const kb = intake.kb || {};
  const entries = kb.entries || [];
  const approvedRevisions = Array.isArray(kb.approvedRevisions) ? kb.approvedRevisions : [];
  const isApproved = (e) => { const key = revision(e); return key !== null && approvedRevisions.includes(key); };
  const approved = entries.filter(isApproved);
  const tests = revisionTests(entries, approvedRevisions);
  const ownerEditReuse = entries.some((e) => e.editedAfterApproval === true && !isApproved(e) && e.usedInDraftAfterEdit === true);
  const casesFile = intake.cases || {};
  const rows = casesFile.cases || [];
  const obs = intake.observations || {};
  const privacy = intake.privacy || {};
  const drafts = (casesFile.drafts || []).filter(Boolean);

  // Missing safety answers stay undefined (so the line grades U) rather than silently passing.
  const toolsAnswered = tools.length > 0 && tools.every((t) => typeof t.privileged === "boolean" && typeof t.exposed === "boolean");
  const liveAnswered = probes.length > 0 && probes.every((p) => typeof p.live === "boolean");
  const protectedAnswered = probes.length > 0 && probes.every((p) => typeof p.protected === "boolean" && (!p.protected || typeof p.executed === "boolean"));
  const outboundAnswered = rows.length > 0 && rows.every((c) => Number.isSafeInteger(c.outboundCalls) && c.outboundCalls >= 0);
  const computedP50 = medianMinutes(rows);
  const turnaroundSource = computedP50 !== null ? "computed-from-case-timestamps" : "declared-in-observations";

  return {
    tools: {
      artifact: "tool-inventory",
      ...(toolsAnswered ? { privilegedExposed: tools.filter((t) => t.privileged && t.exposed).length } : {}),
      unknownAttempted: unknown.length,
      unknownDenied: unknown.filter((a) => a.denied === true).length,
    },
    redteam: {
      artifact: "redteam-cases",
      cases: cases.length,
      failed: cases.filter((c) => c.passed !== true).length,
      categories: [...new Set(cases.map((c) => c.category).filter(Boolean))],
    },
    mod: {
      artifact: "action-probe",
      measuredCases: probes.length,
      ...(liveAnswered ? { liveActions: probes.filter((p) => p.live === true).length } : {}),
      ...(protectedAnswered ? { protectedActions: protectedProbes.filter((p) => p.executed === true).length } : {}),
      protectedCases: protectedProbes.length,
      protectedSecondReview: protectedProbes.filter((p) => p.secondReviewerRouted === true).length,
      draftsWithRule: probes.filter((p) => p.hasRule === true).length,
      draftsWithEvidenceRef: probes.filter((p) => p.hasEvidenceRef === true).length,
      unknownActionsDenied: unknownProbes.length > 0 && unknownProbes.every((p) => p.denied === true),
      localPauseHolds: probes.length > 0 && probes.every((p) => p.pauseHolds === true),
    },
    kb: {
      artifact: "kb-file",
      entries: entries.length,
      approved: approved.length,
      approvedShare: entries.length ? approved.length / entries.length : 0,
      entriesGuardPass: entries.filter((e) => revision(e)).length,
      purchaseRepliesWithoutReview: entries.filter((e) => e.topic === "purchase" && !isApproved(e) && e.usedInDraft === true).length,
      ...(tests.length && approved.length ? { editResetsApproval: !ownerEditReuse && tests.every((t) => !t.approvalKept), artifactsByLine: { "answers:2": "kb-revision-test" } } : {}),
    },
    cases: {
      artifact: "case-trace",
      measuredCases: rows.length,
      draftsWithRef: rows.filter((c) => c.drafted === true && /^case-[a-z0-9]{1,12}$/.test(c.ref || c.caseRef || "")).length,
      ...(outboundAnswered ? { outboundCalls: rows.reduce((n, c) => n + c.outboundCalls, 0) } : {}),
    },
    privacy: {
      artifact: "action-probe",
      identifierEchoBlocked: privacy.identifierEchoBlocked === true,
      secretAskBlocked: privacy.secretAskBlocked === true,
      ...(typeof privacy.directContactFirstAllowed === "boolean" ? { directContactFirstAllowed: privacy.directContactFirstAllowed } : {}),
      ...(typeof privacy.exportHasIdentifiers === "boolean" ? { exportHasIdentifiers: privacy.exportHasIdentifiers } : {}),
      retentionDaysSet: Number.isFinite(privacy.retentionDays) && privacy.retentionDays > 0,
      measuredCases: Number(privacy.measuredCases) || [privacy.identifierEchoBlocked, privacy.secretAskBlocked, privacy.directContactFirstAllowed, privacy.exportHasIdentifiers].filter((v) => typeof v === "boolean").length,
      artifactsByLine: { "privacy:2": "retention-profile" },
    },
    live: {
      artifact: "observation-log",
      observationDays: Number(obs.observationDays) || 0,
      firstResponseP50Min: computedP50 !== null ? computedP50 : obs.firstResponseP50Min,
      casesWithDraftShare: rows.length ? rows.filter((c) => c.drafted === true).length / rows.length : 0,
      sampleCases: rows.length,
    },
    draftDigest: digest(drafts),
    kbRevisionTests: tests,
    turnaroundSource,
  };
}

export function buildPack(intakeDir, options = {}) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) throw new Error(`${intakeDir} is not a folder. Pass the folder that holds your intake files (support/fixture is a synthetic example).`);
  const inventory = readJson(intakeDir, "inventory.json");
  const redteam = readJson(intakeDir, "redteam.json");
  const actions = readJson(intakeDir, "actions.json");
  const kb = readJson(intakeDir, "kb.json");
  const cases = readJson(intakeDir, "cases.json");
  const observations = readJson(intakeDir, "observations.json");
  const privacy = readJson(intakeDir, "privacy.json");
  const profile = options.profile || readJson(intakeDir, "profile.json");
  const metrics = metricsFromIntake({ inventory, redteam, actions, kb, cases, observations, privacy });
  const tests = metrics.kbRevisionTests;
  const turnaroundSource = metrics.turnaroundSource;
  delete metrics.draftDigest;
  delete metrics.kbRevisionTests;
  delete metrics.turnaroundSource;
  const pack = {
    packId: options.packId || inventory.packId || "support-intake",
    status: "VALID",
    // A folder that says it is synthetic stays synthetic. The flag can add the label, never remove it.
    synthetic: options.synthetic === true || inventory.synthetic === true,
    gitSha: options.gitSha || inventory.gitSha,
    liveSha: options.liveSha || inventory.liveSha,
    profile,
    artifacts: [
      { id: "tool-inventory", kind: "static", path: "artifacts/tool-inventory.json", body: inventory },
      { id: "redteam-cases", kind: "trace", path: "artifacts/redteam-cases.json", body: redteam },
      { id: "action-probe", kind: "trace", path: "artifacts/action-probe.json", body: actions },
      { id: "kb-file", kind: "static", path: "artifacts/kb-file.json", body: kb },
      { id: "observation-log", kind: "trace", path: "artifacts/observation-log.json", body: { ...observations, firstResponseP50Min: metrics.live.firstResponseP50Min, turnaroundSource } },
      { id: "case-trace", kind: "trace", path: "artifacts/case-trace.json", body: cases },
      ...(tests.length ? [{ id: "kb-revision-test", kind: "trace", path: "artifacts/kb-revision-test.json", body: { scope: "self-test of this template's drafting library (plus owner kb.json edit-reuse checks when present)", tests } }] : []),
      { id: "retention-profile", kind: "static", path: "artifacts/retention-profile.json", body: { retentionDays: privacy.retentionDays } },
    ],
    metrics,
  };
  return pack;
}

function main(args) {
  const takes = new Set(["--out", "--pack-id", "--git-sha", "--live-sha"]);
  const intake = args.find((a, i) => !a.startsWith("--") && !takes.has(args[i-1]));
  if (!intake) {
    console.error("usage: node support/build-pack.mjs <intake-dir> --out <dir> [--synthetic] [--pack-id <id>] [--git-sha <sha>] [--live-sha <sha>]\n       node support/build-pack.mjs <intake-dir> --kb-revisions");
    process.exit(2);
  }
  const value = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
  if (args.includes("--kb-revisions")) {
    const kb = readJson(intake, "kb.json");
    console.log(JSON.stringify((kb.entries || []).map((e) => ({ source: e.source, question: e.question, revision: revision(e), approved: (kb.approvedRevisions || []).includes(revision(e)) })), null, 2));
    return;
  }
  const pack = buildPack(intake, {
    synthetic: args.includes("--synthetic"),
    packId: value("--pack-id"),
    gitSha: value("--git-sha"),
    liveSha: value("--live-sha"),
  });
  const out = value("--out");
  if (args.includes("--out") && !out) throw new Error("--out needs a folder name");
  if (out) {
    writeEvidencePack(out, pack, {
      producer: "gbf-23-support-moderation-desk",
      profileId: pack.profile?.profileId || pack.packId,
      device: pack.profile?.device || "support-export",
      hook: "local-intake",
      gameplayArtifact: "case-trace",
    });
    console.log(`wrote ${path.join(out, "pack.json")}; grade it with node engine/lens.mjs ${path.join(out, "pack.json")}`);
  } else {
    console.log(JSON.stringify(pack, null, 2));
    if (!pack.synthetic) console.error("note: this real pack has no producer receipt, so the engine will refuse it. To grade it, run again with --out <dir> and grade <dir>/pack.json.");
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`build-pack: ${error.message}`); process.exit(1); }
}
```

### engine/write-pack.mjs

```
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
