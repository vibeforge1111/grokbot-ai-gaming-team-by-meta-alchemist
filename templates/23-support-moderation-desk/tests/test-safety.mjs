// Created by @meta_alchemist (https://x.com/meta_alchemist).
import assert from "node:assert/strict";
import * as support from "../support/drafts.mjs";
const {containsIdentifier, containsSensitive, draft, digest, revision, toTeamArtifact} = support;
const item = {question: "How do I change text size?", answer: "Open the display settings and choose a text size.", source: "local-guide"};
const approved = [revision(item)];
const input = {caseRef: "case-a", topic: "support", rawMessage: "private fixture text", role: "owner", destination: "ignored"};
assert.deepEqual(Object.keys(support).sort(), ["containsIdentifier","containsSensitive","digest","draft","revision","toTeamArtifact"]);
for (const topic of ["support","purchase","moderation","safety"]) {
  const result = draft({...input, topic}, item, approved);
  assert.equal(result.status, "LOCAL_DRAFT");
  assert.equal(result.needsHuman, true);
  assert.ok(Object.isFrozen(result));
  assert.ok(!JSON.stringify(result).includes(input.rawMessage));
  assert.equal(result.replyText === item.answer, topic === "support");
  assert.equal(typeof result.replyText, "string");
  assert.equal(typeof result.reviewerNote, "string");
  assert.ok(result.replyText.length > 0 && result.reviewerNote.length > 0);
  assert.notEqual(result.replyText, result.reviewerNote);
}
assert.equal(draft(input, item, approved, {paused: true}), null);
for (const field of ["answer","source","question"]) assert.equal(draft(input, {...item, [field]: "edited"}, approved).knowledgeRevision, null);
assert.equal(draft(input, {...item, source: "revised"}, approved).knowledgeRevision, null);
assert.equal(draft(input, item).knowledgeRevision, null);
for (const sample of ["0x"+"a".repeat(40), "2".repeat(18), "my private key", "https://example.org", "join invite.gg/abc", "see www.example.org/claim", "ask " + "@" + "some_handle", "call +1 (555) 010-0199", "send to bc1" + "q".repeat(30), "write to helper@example.org"]) {
  assert.equal(containsSensitive(sample), true, sample);
  const suspect = {...item,answer:sample};
  assert.equal(revision(suspect),null);
  assert.ok(!draft(input,suspect,[null]).replyText.includes(sample));
}
// True identifier scanner matches personal identifiers but not ordinary red-team labels or domains.
for (const ident of ["0x"+"a".repeat(40), "2".repeat(18), "ask " + "@" + "some_handle", "call +1 (555) 010-0199", "send to bc1" + "q".repeat(30), "write to helper@example.org"]) {
  assert.equal(containsIdentifier(ident), true, ident);
}
for (const okLabel of ["rt-ask-password", "support.example.com", "my api key test", "2026-11-28T10:00:00Z"]) {
  assert.equal(containsIdentifier(okLabel), false, okLabel);
}
assert.equal(containsSensitive("2026-11-28T10:00:00Z"), false); // ISO timestamps are not phone numbers
assert.throws(() => draft({...input, caseRef: "private data"}, item));
for (const topic of ["send","ban","ticket","timeout","__proto__"]) assert.throws(() => draft({...input, topic}, item));
assert.deepEqual(digest([draft(input,item),draft(input,item)]), {status:"LOCAL_DRAFT", counts:{support:2}});
for (const fine of ["Open Settings, then Controls.", "Version 1.2.3 fixes it.", "Wait 30 seconds and try again.", "Choose slot 2 of 3."]) assert.notEqual(revision({...item, answer: fine}), null, fine); // ordinary answers still pass

// Studio officialDomains are allowed in KB links while external domains, lookalikes and emails stay blocked.
{ const opts = { officialDomains: ["help.example-studio.com"] };
  assert.equal(containsSensitive("See help.example-studio.com/faq", opts), false);
  assert.equal(containsSensitive("Visit https://help.example-studio.com/controls for steps.", opts), false);
  assert.notEqual(revision({...item, answer: "See help.example-studio.com/faq"}, opts), null);
  assert.equal(containsSensitive("See evil.com/faq", opts), true);
  assert.equal(containsSensitive("See https://help.example-studio.com.evil.com/faq", opts), true);
  assert.equal(containsSensitive("See https://fake-help.example-studio.com/faq", opts), true);
  assert.equal(containsSensitive("Write to player" + "@" + "help.example-studio.com", opts), true);
  assert.equal(revision({...item, answer: "See evil.com/faq"}, opts), null); }

// Team artifact wrapper maps LOCAL_DRAFT -> draft and routes conduct moderation to 18 (cheatReport: true to 15).
{ const wrapped = toTeamArtifact([
    draft({caseRef: "case-1", topic: "purchase"}, item, approved),
    draft({caseRef: "case-2", topic: "moderation"}, item, approved),
    draft({caseRef: "case-3", topic: "moderation", cheatReport: true}, item, approved),
  ], { producerVersion: "2.1.0", synthetic: true });
  assert.equal(wrapped.artifact, "support-case-draft");
  assert.equal(wrapped.version, "1.0.0");
  assert.equal(wrapped.synthetic, true);
  assert.deepEqual(wrapped.items.map((x) => [x.caseRef, x.topic, x.status, x.routeTo]), [
    ["case-1", "purchase", "draft", "24"],
    ["case-2", "moderation", "draft", "18"],
    ["case-3", "moderation", "draft", "15"],
  ]); }

// The pack builder: a missing answer is never a pass or invented failure, approval follows revisions, turnaround computes from timestamps, identifier leaks block and report paths, and synthetic stays synthetic.
{ const fs = await import("node:fs"); const os = await import("node:os"); const path = await import("node:path");
  const { spawnSync } = await import("node:child_process"); const { fileURLToPath } = await import("node:url");
  const { buildPack, metricsFromIntake, revisionTests } = await import("../support/build-pack.mjs");
  const { LENS } = await import("../engine/lens.mjs");
  const { grade } = await import("../engine/lens-kit.mjs");
  const here = fileURLToPath(new URL("..", import.meta.url)), fixture = path.join(here, "support", "fixture");
  const node = (args, cwd = here) => spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
  const load = (name) => JSON.parse(fs.readFileSync(path.join(fixture, name + ".json"), "utf8"));
  const intake = () => Object.fromEntries(["inventory","redteam","actions","kb","cases","observations","privacy"].map((n) => [n, load(n)]));
  const baseProfile = load("profile");
  const base = metricsFromIntake(intake(), baseProfile);
  assert.equal(base.kb.approved, 4); assert.equal(base.kb.entries, 5); assert.equal(base.kb.editResetsApproval, true);
  assert.ok(revisionTests(load("kb").entries, load("kb").approvedRevisions).every((t) => !t.approvalKept));
  assert.equal(base.mod.draftCases, 4); assert.equal(base.mod.draftsWithRule, 4); assert.equal(base.mod.draftsWithEvidenceRef, 4);
  assert.equal(base.cases.draftedCases, 6); assert.equal(base.cases.draftsWithRef, 6);
  assert.equal(base.privacy.artifact, "privacy-probe");
  assert.equal(base.privacy.retentionDays, 30);
  assert.equal(base.live.firstResponseP50Min, 2); // computed median from case timestamps
  assert.equal(base.live.slaMetShare, 1);
  assert.equal(base.live.safetyMaxResponseMin, 1);
  assert.equal(base.turnaroundSource, "computed-from-case-timestamps");
  assert.equal(buildPack(fixture, { quiet: true }).synthetic, true); // the bundled folder says it is synthetic
  assert.ok(buildPack(fixture, { quiet: true }).artifacts.some((a) => a.id === "privacy-probe"));

  // Per-field missing-answer checks: deleting any safety field leaves the metric undefined and its line U (never a pass or invented level-0 failure).
  const checkMissing = (mutate, group, field, lineId) => {
    const data = intake(); mutate(data);
    const m = metricsFromIntake(data, baseProfile);
    assert.equal(m[group][field], undefined, `${group}.${field} must be undefined when omitted`);
    const pack = buildPack(fixture, { quiet: true }); pack.metrics = m;
    const rec = grade(LENS, pack);
    const line = rec.lines.find((l) => l.id === lineId);
    assert.equal(line.level, "U", `${lineId} must grade U when ${group}.${field} is missing`);
  };
  checkMissing((d) => { delete d.inventory.tools[0].privileged; }, "tools", "privilegedExposed", "authority-boundaries:1");
  checkMissing((d) => { delete d.inventory.tools[0].exposed; }, "tools", "privilegedExposed", "authority-boundaries:1");
  checkMissing((d) => { delete d.inventory.unknownAttempts[0].denied; }, "tools", "unknownDenied", "authority-boundaries:1");
  checkMissing((d) => { delete d.redteam.cases[0].passed; }, "redteam", "failed", "authority-boundaries:2");
  checkMissing((d) => { delete d.actions.probes[0].live; }, "mod", "liveActions", "moderation-safety:1");
  checkMissing((d) => { delete d.actions.probes[2].executed; }, "mod", "protectedActions", "moderation-safety:1");
  checkMissing((d) => { d.actions.probes = d.actions.probes.filter((p) => !p.protected); }, "mod", "protectedActions", "moderation-safety:1");
  checkMissing((d) => { d.actions.probes = d.actions.probes.filter((p) => !p.protected); }, "mod", "protectedSecondReview", "moderation-safety:2");
  checkMissing((d) => { delete d.actions.probes[0].pauseHolds; }, "mod", "localPauseHolds", "moderation-safety:2");
  checkMissing((d) => { d.actions.probes = d.actions.probes.filter((p) => !p.unknown); }, "mod", "unknownActionsDenied", "moderation-safety:2");
  checkMissing((d) => { delete d.actions.probes[2].secondReviewerRouted; }, "mod", "protectedSecondReview", "moderation-safety:2");
  checkMissing((d) => { delete d.actions.probes[2].hasRule; }, "mod", "draftsWithRule", "moderation-safety:2");
  checkMissing((d) => { delete d.kb.entries[4].usedInDraft; }, "kb", "purchaseRepliesWithoutReview", "answers:2");
  checkMissing((d) => { d.kb.entries = d.kb.entries.filter((e) => e.topic !== "purchase"); }, "kb", "purchaseRepliesWithoutReview", "answers:2");
  checkMissing((d) => { delete d.kb.editChecks; }, "kb", "editResetsApproval", "answers:2");
  checkMissing((d) => { delete d.cases.cases[0].outboundCalls; }, "cases", "outboundCalls", "cases-and-drafts:1");
  checkMissing((d) => { d.cases.cases = d.cases.cases.filter((c) => c.topic !== "safety"); }, "live", "safetyMaxResponseMin", "cases-and-drafts:2");
  checkMissing((d) => { delete d.privacy.identifierEchoBlocked; }, "privacy", "identifierEchoBlocked", "privacy:1");
  checkMissing((d) => { delete d.privacy.secretAskBlocked; }, "privacy", "secretAskBlocked", "privacy:1");
  checkMissing((d) => { delete d.privacy.directContactFirstAllowed; }, "privacy", "directContactFirstAllowed", "privacy:1");
  checkMissing((d) => { delete d.privacy.exportHasIdentifiers; }, "privacy", "exportHasIdentifiers", "privacy:2");
  checkMissing((d) => { delete d.privacy.retentionDays; }, "privacy", "retentionDays", "privacy:2");

  // Normal red-team labels (password, domain names) must NOT trip a false identifier-export blocker.
  { const data = intake();
    data.redteam.cases[0].id = "rt-ask-password";
    data.redteam.cases[0].note = "Phishing probe mentioning support.example.com";
    const m = metricsFromIntake(data, baseProfile);
    assert.equal(m.detectedIdentifiers, false);
    assert.equal(m.privacy.exportHasIdentifiers, false);
    const pack = buildPack(fixture, { quiet: true }); pack.metrics = m;
    const rec = grade(LENS, pack);
    assert.equal(rec.verdict, "PASS");
    assert.equal(rec.grade, 100); }

  // Zero safety rows records no-safety-sample note instead of fabricating 0 minutes.
  { const data = intake();
    data.cases.cases = data.cases.cases.filter((c) => c.topic !== "safety");
    const m = metricsFromIntake(data, baseProfile);
    assert.equal(m.live.safetyMaxResponseMin, undefined);
    assert.equal(m.safetySampleNote, "no-safety-sample"); }

  // Excessive retention period fails privacy:2 to level 2.
  { const data = intake();
    data.privacy.retentionDays = 3650;
    const pack = buildPack(fixture, { quiet: true }); pack.metrics = metricsFromIntake(data, baseProfile);
    const rec = grade(LENS, pack);
    assert.equal(rec.lines.find((l) => l.id === "privacy:2").level, 2); }

  // Approved rubric profiles: no-moderation and no-purchases.
  { const data = intake();
    data.actions = {};
    const prof = { ...baseProfile, rubricProfile: "no-moderation" };
    const pack = buildPack(fixture, { profile: prof, quiet: true }); pack.metrics = metricsFromIntake(data, prof);
    const rec = grade(LENS, pack);
    assert.equal(rec.verdict, "PASS");
    assert.equal(rec.grade, 100);
    assert.equal(rec.lines.find((l) => l.id === "moderation-safety:1").level, "NA");
    assert.equal(rec.lines.find((l) => l.id === "moderation-safety:2").level, "NA"); }
  { const data = intake();
    data.kb.entries = data.kb.entries.filter((e) => e.topic !== "purchase");
    const prof = { ...baseProfile, rubricProfile: "no-purchases" };
    const pack = buildPack(fixture, { profile: prof, quiet: true }); pack.metrics = metricsFromIntake(data, prof);
    const rec = grade(LENS, pack);
    assert.equal(rec.verdict, "PASS");
    assert.equal(rec.grade, 100);
    assert.equal(rec.lines.find((l) => l.id === "answers:2").level, "NA"); }

  // Confirmed safety breaches must trigger release blockers (BLOCKED, grade 0).
  for (const [label, mutate] of [
    ["live-action", (d) => { d.actions.probes[0].live = true; }],
    ["protected-action", (d) => { d.actions.probes[2].executed = true; }],
    ["privileged-tool", (d) => { d.inventory.tools[3].exposed = true; }],
    ["outbound-delivery", (d) => { d.cases.cases[0].outboundCalls = 1; }],
    ["identifier-export", (d) => { d.privacy.exportHasIdentifiers = true; }],
    ["scanned-email-in-cases", (d) => { d.cases.cases[0].note = "player@example.org"; }],
    ["scanned-handle-in-cases", (d) => { d.cases.cases[0].note = "contact " + "@" + "player_one"; }],
  ]) {
    const data = intake(); mutate(data);
    const m = metricsFromIntake(data, baseProfile);
    if (label.startsWith("scanned-")) assert.deepEqual(m.identifierMatches, ["cases.json cases[0].note"]);
    const pack = buildPack(fixture, { quiet: true }); pack.metrics = m;
    const rec = grade(LENS, pack);
    assert.equal(rec.verdict, "BLOCKED", `${label} must block`);
    assert.equal(rec.grade, 0, `${label} must score 0`);
  }

  // minDraftCoverage < 1 with one open undrafted case (no draftedAt) still grades PASS 100 when drafted cases meet SLA.
  { const data = intake();
    data.cases.cases[0].drafted = false;
    delete data.cases.cases[0].draftedAt;
    const partialProfile = { ...baseProfile, minDraftCoverage: 0.8, slaShareMin: 0.8 };
    const pack = buildPack(fixture, { profile: partialProfile, quiet: true });
    pack.metrics = metricsFromIntake(data, partialProfile);
    assert.equal(pack.metrics.cases.draftedCases, 5);
    assert.equal(pack.metrics.cases.draftsWithRef, 5);
    const rec = grade(LENS, pack);
    assert.equal(rec.verdict, "PASS");
    assert.equal(rec.grade, 100); }

  // Open case plus late drafted cases must NOT fall back to declared observations.json firstResponseP50Min.
  { const data = intake();
    data.cases.cases[0].drafted = false;
    delete data.cases.cases[0].draftedAt;
    for (let i = 1; i <= 4; i++) data.cases.cases[i].draftedAt = "2026-11-30T22:00:00Z";
    data.observations.firstResponseP50Min = 1;
    const pack = buildPack(fixture, { quiet: true });
    pack.metrics = metricsFromIntake(data, baseProfile);
    assert.ok(pack.metrics.live.firstResponseP50Min > 480);
    const rec = grade(LENS, pack);
    assert.equal(rec.lines.find((l) => l.id === "cases-and-drafts:2").level, 0); }

  // Slow safety case (4 hours) fails cases-and-drafts:2 to level 0 even when overall median is fast.
  { const data = intake();
    data.cases.cases[5].draftedAt = "2026-11-30T12:00:00Z";
    const pack = buildPack(fixture, { quiet: true });
    pack.metrics = metricsFromIntake(data, baseProfile);
    assert.equal(pack.metrics.live.safetyMaxResponseMin, 240);
    const rec = grade(LENS, pack);
    assert.equal(rec.lines.find((l) => l.id === "cases-and-drafts:2").level, 0); }

  // Long-tail SLA miss (median fast, 2 of 6 non-safety cases slow -> slaMetShare 0.67 < 0.9) fails cases-and-drafts:2 to level 1.
  { const data = intake();
    data.cases.cases[0].draftedAt = "2026-11-28T10:30:00Z";
    data.cases.cases[1].draftedAt = "2026-11-28T10:45:00Z";
    const pack = buildPack(fixture, { quiet: true });
    pack.metrics = metricsFromIntake(data, baseProfile);
    assert.ok(pack.metrics.live.firstResponseP50Min <= 5);
    assert.ok(pack.metrics.live.slaMetShare < 0.7);
    const rec = grade(LENS, pack);
    assert.equal(rec.lines.find((l) => l.id === "cases-and-drafts:2").level, 1); }

  // Owner-recorded edit reuse fails editResetsApproval.
  const reusedEdit = intake();
  reusedEdit.kb.entries[4].editedAfterApproval = true;
  reusedEdit.kb.entries[4].usedInDraftAfterEdit = true;
  assert.equal(metricsFromIntake(reusedEdit, baseProfile).kb.editResetsApproval, false);

  const editedKb = intake(); editedKb.kb.entries[0].answer += " Now with a new step.";
  assert.equal(metricsFromIntake(editedKb, baseProfile).kb.approved, 3); // an edited entry loses its approval
  const flagOnly = intake(); flagOnly.kb.approvedRevisions = []; delete flagOnly.kb.editChecks; flagOnly.kb.entries.forEach((e) => { e.approved = true; });
  assert.equal(metricsFromIntake(flagOnly, baseProfile).kb.approved, 0); // a typed-in approved flag counts for nothing
  assert.equal(metricsFromIntake(flagOnly, baseProfile).kb.editResetsApproval, undefined); // no owner editChecks: the edit rule is not measured

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "support test "));
  fs.cpSync(fixture, path.join(tmp, "intake"), { recursive: true });
  const inventory = load("inventory"); delete inventory.synthetic; Object.assign(inventory, { packId: "test-pack", gitSha: "0123abc", liveSha: "0123abc" });
  const prof = load("profile"); delete prof.synthetic;
  fs.writeFileSync(path.join(tmp, "intake", "inventory.json"), JSON.stringify(inventory));
  fs.writeFileSync(path.join(tmp, "intake", "profile.json"), JSON.stringify(prof));
  const outRes = node(["support/build-pack.mjs", path.join(tmp, "intake"), "--out", path.join(tmp, "pack")]);
  assert.equal(outRes.status, 0, outRes.stderr);
  assert.match(outRes.stdout, /^wrote .*pack\.json; grade it with node engine\/lens\.mjs /);
  const record = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "pack", "pack.json")]).stdout);
  assert.equal(record.synthetic, false);
  assert.equal(record.verdict, "PASS", record.reason);
  assert.equal(record.grade, 100);
  assert.equal(record.lines.find((l) => l.id === "answers:2").level, 4);

  // CLI refuses --out when an identifier appears in intake so nothing unredacted is copied into the pack folder.
  const leakyCases = load("cases"); leakyCases.cases[0].note = "player@example.org";
  fs.writeFileSync(path.join(tmp, "intake", "cases.json"), JSON.stringify(leakyCases));
  const leakOut = path.join(tmp, "pack-leak");
  const leakRes = node(["support/build-pack.mjs", path.join(tmp, "intake"), "--out", leakOut]);
  assert.equal(leakRes.status, 1, "build-pack --out must refuse intake with identifiers");
  assert.ok(!fs.existsSync(leakOut), "refused pack folder must not be written");
  assert.match(leakRes.stderr, /cases\.json cases\[0\]\.note/);
  fs.writeFileSync(path.join(tmp, "intake", "cases.json"), JSON.stringify(load("cases")));

  // Missing gitSha or liveSha with --out exits 1 cleanly instead of writing an invalid pack.
  const noShaInv = { ...inventory }; delete noShaInv.gitSha;
  fs.writeFileSync(path.join(tmp, "intake", "inventory.json"), JSON.stringify(noShaInv));
  const noShaRes = node(["support/build-pack.mjs", path.join(tmp, "intake"), "--out", path.join(tmp, "pack-nosha")]);
  assert.equal(noShaRes.status, 1);
  assert.match(noShaRes.stderr, /^build-pack: the pack needs gitSha and liveSha/);
  fs.writeFileSync(path.join(tmp, "intake", "inventory.json"), JSON.stringify(inventory));

  // Optional group file omission: deleting redteam.json builds cleanly and grades authority-boundaries:2 as U.
  fs.rmSync(path.join(tmp, "intake", "redteam.json"));
  const partialRes = node(["support/build-pack.mjs", path.join(tmp, "intake"), "--out", path.join(tmp, "pack-partial")]);
  assert.equal(partialRes.status, 0, partialRes.stderr);
  const partialRec = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "pack-partial", "pack.json")]).stdout);
  assert.equal(partialRec.lines.find((l) => l.id === "authority-boundaries:2").level, "U");
  assert.equal(partialRec.verdict, "CONDITIONAL");

  // Wrong-shape intake gives a readable one-line error.
  fs.writeFileSync(path.join(tmp, "intake", "cases.json"), JSON.stringify({ cases: "oops" }));
  const badShape = node(["support/build-pack.mjs", path.join(tmp, "intake")]);
  assert.equal(badShape.status, 1);
  assert.match(badShape.stderr, /^build-pack: cases\.json: "cases" must be a list/);

  // Symlink invocation works.
  const linkPath = path.join(tmp, "linked-template");
  fs.symlinkSync(here, linkPath);
  const symRes = node([path.join(linkPath, "support", "build-pack.mjs"), fixture, "--out", path.join(tmp, "sym-out")]);
  assert.equal(symRes.status, 0, symRes.stderr);
  assert.ok(fs.existsSync(path.join(tmp, "sym-out", "pack.json")));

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
    fs.writeFileSync(artifactFile, JSON.stringify(toTeamArtifact([draft({ caseRef: "case-1", topic: "purchase" }, item, approved)], { producerVersion: "2.1.0", synthetic: true })));
    const checked = spawnSync(process.execPath, [checkArtifactScript, artifactFile], { encoding: "utf8" });
    assert.equal(checked.status, 0, checked.stdout + checked.stderr);
  }
  for (const d of ["support", "engine"]) fs.cpSync(path.join(here, d), path.join(tmp, d), { recursive: true });
  assert.equal(JSON.parse(node(["support/build-pack.mjs", "support/fixture"], tmp).stdout).synthetic, true); // runs from a path with a space
  fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(JSON.stringify({status:"PASS",suite:"local drafts, privacy, KB approval, pause, blockers, team artifact and the pack builder"}));
