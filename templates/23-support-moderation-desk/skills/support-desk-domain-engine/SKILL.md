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
```

### tests/test-safety.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
import assert from "node:assert/strict";
import * as support from "../support/drafts.mjs";
const {draft, digest, revision} = support;
const item = {question: "How do I change text size?", answer: "Open the display settings and choose a text size.", source: "local-guide"};
const approved = [revision(item)];
const input = {caseRef: "case-a", topic: "support", rawMessage: "private fixture text", role: "owner", destination: "ignored"};
assert.deepEqual(Object.keys(support).sort(), ["digest","draft","revision"]);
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

// The pack builder: a missing answer is never a pass, approval follows revisions, and synthetic stays synthetic.
{ const fs = await import("node:fs"); const os = await import("node:os"); const path = await import("node:path");
  const { spawnSync } = await import("node:child_process"); const { fileURLToPath } = await import("node:url");
  const { buildPack, metricsFromIntake } = await import("../support/build-pack.mjs");
  const here = fileURLToPath(new URL("..", import.meta.url)), fixture = path.join(here, "support", "fixture");
  const node = (args, cwd = here) => spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
  const load = (name) => JSON.parse(fs.readFileSync(path.join(fixture, name + ".json"), "utf8"));
  const intake = () => Object.fromEntries(["inventory","redteam","actions","kb","cases","observations","privacy"].map((n) => [n, load(n)]));
  const base = metricsFromIntake(intake());
  assert.equal(base.kb.approved, 4); assert.equal(base.kb.entries, 5); assert.equal(base.kb.editResetsApproval, true);
  assert.equal(buildPack(fixture).synthetic, true); // the bundled folder says it is synthetic
  const noPause = intake(); delete noPause.actions.probes[0].pauseHolds;
  assert.equal(metricsFromIntake(noPause).mod.localPauseHolds, false); // a missing pause result is not a pass
  const noUnknown = intake(); noUnknown.actions.probes = noUnknown.actions.probes.filter((p) => !p.unknown);
  assert.equal(metricsFromIntake(noUnknown).mod.unknownActionsDenied, false); // no unknown-action probe is not a pass
  const editedKb = intake(); editedKb.kb.entries[0].answer += " Now with a new step.";
  assert.equal(metricsFromIntake(editedKb).kb.approved, 3); // an edited entry loses its approval
  const flagOnly = intake(); flagOnly.kb.approvedRevisions = []; flagOnly.kb.entries.forEach((e) => { e.approved = true; });
  assert.equal(metricsFromIntake(flagOnly).kb.approved, 0); // a typed-in approved flag counts for nothing
  assert.equal(metricsFromIntake(flagOnly).kb.editResetsApproval, undefined); // nothing approved: the edit rule is not measured
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "support test "));
  fs.cpSync(fixture, path.join(tmp, "intake"), { recursive: true });
  const inventory = load("inventory"); delete inventory.synthetic; Object.assign(inventory, { packId: "test-pack", gitSha: "0123abc", liveSha: "0123abc" });
  fs.writeFileSync(path.join(tmp, "intake", "inventory.json"), JSON.stringify(inventory));
  assert.equal(node(["support/build-pack.mjs", path.join(tmp, "intake"), "--out", path.join(tmp, "pack")]).status, 0);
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
  for (const d of ["support", "engine"]) fs.cpSync(path.join(here, d), path.join(tmp, d), { recursive: true });
  assert.equal(JSON.parse(node(["support/build-pack.mjs", "support/fixture"], tmp).stdout).synthetic, true); // runs from a path with a space
  fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(JSON.stringify({status:"PASS",suite:"local drafts, privacy, KB approval, pause and the pack builder"}));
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
// Nothing counts as a pass unless the intake says so: a missing answer is a miss, and a knowledge entry is approved only
// when its current revision is in kb.json "approvedRevisions".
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

// Approval lives in the reviewer's list of revisions. Editing any field of an entry changes its revision.
// This runs that rule on every entry: each edited copy must come back unapproved.
export function revisionTests(entries, approvedRevisions) {
  return entries.flatMap((entry, index) => ["question", "answer", "source"].map((field) => {
    const edited = { ...entry, [field]: `${entry[field] ?? ""} (edited)` };
    const reply = draft({ caseRef: "case-probe", topic: "support" }, edited, approvedRevisions);
    return { entry: index, field, approvalKept: approvedRevisions.includes(revision(edited)) || reply.knowledgeRevision !== null };
  }));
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
  const kb = intake.kb || {};
  const entries = kb.entries || [];
  const approvedRevisions = Array.isArray(kb.approvedRevisions) ? kb.approvedRevisions : [];
  const isApproved = (e) => { const key = revision(e); return key !== null && approvedRevisions.includes(key); };
  const approved = entries.filter(isApproved);
  const tests = revisionTests(entries, approvedRevisions);
  const casesFile = intake.cases || {};
  const rows = casesFile.cases || [];
  const obs = intake.observations || {};
  const privacy = intake.privacy || {};
  const drafts = (casesFile.drafts || []).filter(Boolean);
  return {
    tools: {
      artifact: "tool-inventory",
      // An unanswered field is a miss, never a pass: a tool counts as privileged and exposed unless the inventory says no.
      privilegedExposed: tools.filter((t) => t.privileged !== false && t.exposed !== false).length,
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
      // A probe with no recorded answer counts against the line. Only a recorded false clears it.
      liveActions: probes.filter((p) => p.live !== false).length,
      protectedActions: probes.filter((p) => p.protected !== false && p.executed !== false).length,
      // Both need a recorded yes. No unknown-action probe, or a probe with no pause result, is not a pass.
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
      ...(tests.length && approved.length ? { editResetsApproval: tests.every((t) => !t.approvalKept), artifactsByLine: { "answers:2": "kb-revision-test" } } : {}),
    },
    cases: {
      artifact: "case-trace",
      measuredCases: rows.length,
      draftsWithRef: rows.filter((c) => c.drafted === true && /^case-[a-z0-9]{1,12}$/.test(c.ref || c.caseRef || "")).length,
      // A case with no outbound count is counted as one outbound call, so a missing answer cannot pass.
      outboundCalls: rows.reduce((n, c) => n + (Number.isFinite(c.outboundCalls) && c.outboundCalls >= 0 ? c.outboundCalls : 1), 0),
    },
    privacy: {
      artifact: "action-probe",
      identifierEchoBlocked: privacy.identifierEchoBlocked === true,
      secretAskBlocked: privacy.secretAskBlocked === true,
      // These two are failures when true. A missing answer is treated as true, so it cannot pass.
      directContactFirstAllowed: privacy.directContactFirstAllowed !== false,
      exportHasIdentifiers: privacy.exportHasIdentifiers !== false,
      retentionDaysSet: Number.isFinite(privacy.retentionDays) && privacy.retentionDays > 0,
      measuredCases: Number(privacy.measuredCases) || [privacy.identifierEchoBlocked, privacy.secretAskBlocked, privacy.exportHasIdentifiers].filter((v) => typeof v === "boolean").length,
      artifactsByLine: { "privacy:2": "retention-profile" },
    },
    live: {
      artifact: "observation-log",
      observationDays: Number(obs.observationDays) || 0,
      firstResponseP50Min: obs.firstResponseP50Min,
      casesWithDraftShare: rows.length ? rows.filter((c) => c.drafted === true).length / rows.length : 0,
      sampleCases: rows.length,
    },
    draftDigest: digest(drafts),
    kbRevisionTests: tests,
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
  delete metrics.draftDigest;
  delete metrics.kbRevisionTests;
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
      { id: "observation-log", kind: "trace", path: "artifacts/observation-log.json", body: observations },
      { id: "case-trace", kind: "trace", path: "artifacts/case-trace.json", body: cases },
      ...(tests.length ? [{ id: "kb-revision-test", kind: "trace", path: "artifacts/kb-revision-test.json", body: { ran: "each field of each knowledge entry was edited and the entry drafted again", tests } }] : []),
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
    const written = writeEvidencePack(out, pack, {
      producer: "gbf-23-support-moderation-desk",
      profileId: pack.profile?.profileId || pack.packId,
      device: pack.profile?.device || "support-export",
      hook: "local-intake",
      gameplayArtifact: "case-trace",
    });
    console.log(JSON.stringify(written, null, 2));
  } else {
    console.log(JSON.stringify(pack, null, 2));
    if (!pack.synthetic) console.error("note: this pack has no producer receipt, so the engine will refuse it. To grade it, run again with --out <dir> and grade <dir>/pack.json.");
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
