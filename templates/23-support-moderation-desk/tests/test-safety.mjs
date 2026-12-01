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
