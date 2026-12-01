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
