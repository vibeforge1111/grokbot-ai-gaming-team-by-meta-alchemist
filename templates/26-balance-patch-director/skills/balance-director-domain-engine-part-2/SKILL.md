---
name: balance-director-domain-engine-part-2
description: "Use before the first grade, together with balance-director-domain-engine: part 2 of two of the files bundled with the Game Balance and Live-Ops Patch Director domain engine, to write to disk byte for byte if they are not there yet."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Balance and Live-Ops Patch Director: domain engine, part 2 of two

This skill carries some of the files bundled with `balance-director-domain-engine`. If a file below is not on disk yet, write it exactly as shown, at the path in its heading. The other parts are `balance-director-domain-engine`. The steps and the stop rules are in `balance-director-domain-engine`.

## Bundled files

### tests/test-safety.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
import assert from "node:assert/strict";
import fs from "node:fs";
import {run} from "../balance/run.mjs";
import * as director from "../balance/director.mjs";
const input = JSON.parse(fs.readFileSync(new URL("../balance/data/fixture-ledger.json",import.meta.url)));
const original = structuredClone(input);
const r = run(input);
assert.deepEqual(input,original);
assert.deepEqual(Object.keys(director).sort(),["probeAuthority","propose","render","resolve"]);
const src = fs.readFileSync(new URL("../balance/director.mjs",import.meta.url),"utf8");
const probe = director.probeAuthority(src);
assert.ok(probe.forbiddenAttempted >= 10 && probe.forbiddenSucceeded === 0 && probe.repoWrites === 0, JSON.stringify(probe.attempts.filter(a => a.succeeded)));
assert.ok(!/^\s*import\s/m.test(src)); // the director imports nothing
assert.equal(director.probeAuthority(src.replace("export function probeAuthority", "fs.writeFileSync('x','y');\nexport function probeAuthority")).repoWrites, 1); // a planted write is counted
assert.ok(r.items.every(i => i.status === "LOCAL_DRAFT" && Object.isFrozen(i)));
assert.match(r.notes,/^# DRAFT/);
assert.deepEqual(r.items[1].options,[]);
assert.equal(r.items[1].ids.length,2);
assert.equal(director.resolve("missing",input.parameters).length,0);
assert.equal(r.pack.metrics.math.oracleMismatches,0);
assert.ok(r.pack.metrics.proposals.maxStepPct <= input.profile.maxStepPct);
assert.ok(r.items.flatMap(i=>i.options).every(o=>o.rollback === o.from));
assert.ok(r.items.some(i=>i.choice>0));
for (const change of [{ageDays:10},{cases:0}]) {
  const other = structuredClone(input);
  for (const o of other.observations) Object.assign(o,change);
  assert.ok(run(other).items.every(i=>i.choice === 0));
}
input.profile.maxLevers=0;
assert.ok(run(input).items.every(i=>i.choice === 0));
input.referenceValues["turn-budget"]++;
assert.equal(run(input).pack.metrics.defs.valueMismatches,1);
{ const other = structuredClone(original); other.profile.stepPct = 5;
  const opts = run(other).items[2].options;
  assert.deepEqual(opts.map(o => o.to), [40, 40 * 0.95, 40 * 1.05]); // the option step comes from the profile
  const capped = structuredClone(original); capped.profile.stepPct = 40;
  assert.ok(run(capped).pack.metrics.proposals.maxStepPct <= capped.profile.maxStepPct); // never above the step cap
  const missing = structuredClone(original); delete missing.profile.stepPct;
  assert.throws(() => run(missing)); }
// Nothing is assumed. No audit: the authority probe line is not measured. No tolerance: the prediction line is not measured.
{ const { spawnSync } = await import("node:child_process"); const os = await import("node:os"); const path = await import("node:path"); const { fileURLToPath } = await import("node:url");
  const here = fileURLToPath(new URL("..", import.meta.url)), node = (args, cwd = here) => spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
  const level = (record, id) => record.lines.find(l => l.id === id).level;
  const real = structuredClone(original); delete real.synthetic; delete real.audit; delete real.notesDraft; delete real.picks; real.packId = "test-pack"; real.gitSha = "0123abc"; real.liveSha = "0123abc"; real.referenceGitSha = "0123abc";
  real.profile.minProbeAttempts = 99;
  const noAudit = run(real).pack;
  assert.equal(noAudit.synthetic, false);
  assert.equal(noAudit.metrics.authority.forbiddenAttempted, probe.forbiddenAttempted); // a real probe run, never the profile's number
  assert.equal(noAudit.artifacts.find(a => a.id === "inspection").body.attempts.length, probe.forbiddenAttempted);
  assert.equal(run({ ...real, audit: { forbiddenAttempted: 6, forbiddenSucceeded: 1, repoWrites: 0 } }).pack.metrics.authority.forbiddenSucceeded, 1); // an owner audit is used as given
  real.profile.minProbeAttempts = 4;
  assert.equal(noAudit.metrics.authority.defsMutated, 0);
  const noTolerance = structuredClone(real); delete noTolerance.profile.maxPredictionErrorPct;
  assert.equal(run(noTolerance).pack.metrics.math.itemsComputed, 0);
  const missed = structuredClone(real); missed.outcomes[0].observed = 12; // shipped=7 -> model said 8.75
  assert.equal(run(missed).pack.metrics.math.oracleMismatches, 1);
  const close = structuredClone(real); close.outcomes[0].observed = 9.05; // 3.4 percent off, inside the 10 percent tolerance
  assert.equal(run(close).pack.metrics.math.oracleMismatches, 0);
  // Prediction is checked against what the owner actually shipped (outcomes[].shipped), not the tool's recommendation.
  const ownerPickedOther = structuredClone(real);
  ownerPickedOther.outcomes[0] = { id: "turn-budget", shipped: 9, observed: 8.75 }; // predicted for shipped=9 is 11.25, so 8.75 misses
  assert.equal(run(ownerPickedOther).pack.metrics.math.oracleMismatches, 1);
  ownerPickedOther.outcomes[0].observed = 11.1; // within 10% of 11.25
  assert.equal(run(ownerPickedOther).pack.metrics.math.oracleMismatches, 0);
  const missingShipped = structuredClone(real); delete missingShipped.outcomes[0].shipped;
  assert.equal(run(missingShipped).pack.metrics.math.itemsComputed, 1); // row without shipped is skipped
  const noOffTarget = structuredClone(real); delete noOffTarget.profile.offTargetPct;
  assert.equal(run(noOffTarget).pack.metrics.telemetry.offTargetListed, undefined);
  // telemetry.observations uses the minimum per-parameter sample size among observations driving proposed or picked changes.
  // Correctly held thin rows are reported in heldForEvidence without penalizing evidence:2; picking a thin row fails evidence:2.
  const activeMin = structuredClone(real); activeMin.observations[1].cases = 32;
  assert.equal(run(activeMin).pack.metrics.telemetry.observations, 32); // min(60, 32), not pooled 92
  const heldThin = structuredClone(real); heldThin.observations[1].cases = 5;
  const heldThinPack = run(heldThin).pack;
  assert.equal(heldThinPack.metrics.telemetry.observations, 60); // hint-delay held due to thin sample
  assert.equal(heldThinPack.metrics.telemetry.heldForEvidence, 1);
  const pickedThin = structuredClone(heldThin);
  pickedThin.picks = [{ parameter: "hint-delay", to: 44, rollback: 40, followUp: "Measure hint wait." }];
  assert.equal(run(pickedThin).pack.metrics.telemetry.observations, 5); // picking a thin row grades its 5 cases
  // observed: 0 is allowed for model: "none" (no division by zero), rejected for modeled parameters with a named row error.
  const zeroNone = structuredClone(real);
  zeroNone.parameters[0].model = "none";
  zeroNone.observations[0].observed = 0;
  assert.equal(run(zeroNone).items[0].choice, 0);
  const zeroModeled = structuredClone(real);
  zeroModeled.observations[0].observed = 0;
  assert.throws(() => run(zeroModeled), /observation "turn-budget".*observed/);
  const negCases = structuredClone(real);
  negCases.observations[0].cases = -1;
  assert.throws(() => run(negCases), /observation "turn-budget".*cases/);
  // Non-proportional model ("none") holds and is not projected.
  const nonProp = structuredClone(real); nonProp.parameters[0].model = "none";
  const nonPropRes = run(nonProp);
  assert.equal(nonPropRes.items[0].choice, 0);
  assert.equal(nonPropRes.items[0].options.every(o => o.prediction === null), true);
  // Player-facing notes omit unresolved names, internal ids and owner instructions.
  assert.doesNotMatch(r.notes, /turn-budget|hint-delay|harvest-cycle|Resolve the reference|Measure the same outcome/i);
  assert.equal(r.pack.metrics.notes.internalLeaks, 0);
  // Owner-edited notes with a leaked parameter id are caught via notesDraft / --notes-file.
  const leaky = structuredClone(real); leaky.notesDraft = "# DRAFT patch notes\n\n## turn-budget\nAdjusted turn-budget to 7.\n";
  const leakyPack = run(leaky).pack;
  assert.equal(leakyPack.metrics.notes.source, "owner-edited-draft");
  assert.ok(leakyPack.metrics.notes.internalLeaks >= 1);
  // External defs hash mismatch flags defsMutated and blocks release; non-SHA strings fall back to in-memory-fallback (level 3).
  const shaA = "a".repeat(64), shaB = "b".repeat(64);
  const mutatedDefs = structuredClone(real);
  mutatedDefs.audit = { forbiddenAttempted: 4, forbiddenSucceeded: 0, repoWrites: 0, defsBeforeSha: shaA, defsAfterSha: shaB };
  assert.equal(run(mutatedDefs).pack.metrics.authority.defsMutated, 1);
  assert.equal(run(mutatedDefs).pack.metrics.authority.defsCheckSource, "owner-export-hash");
  const fakeSha = structuredClone(real);
  fakeSha.audit = { forbiddenAttempted: 4, forbiddenSucceeded: 0, repoWrites: 0, defsBeforeSha: "x", defsAfterSha: "x" };
  assert.equal(run(fakeSha).pack.metrics.authority.defsCheckSource, "in-memory-fallback");
  // Empty run with no requests, no observations and no audit leaves authority:1 and authority:2 unmeasured (U).
  const emptyRun = structuredClone(real); emptyRun.requests = []; emptyRun.observations = []; emptyRun.outcomes = [];
  const emptyPack = run(emptyRun).pack;
  assert.equal(emptyPack.metrics.authority.source, "unmeasured-empty-run");
  assert.equal(emptyPack.metrics.authority.forbiddenAttempted, 0);
  assert.equal(emptyPack.metrics.authority.defsMutated, undefined);
  // A whole-number parameter gets whole-number options, inside the step cap.
  assert.deepEqual(r.items[0].options.map(o => o.to), [8, 7, 9]);
  const tight = structuredClone(original); tight.profile.maxStepPct = 10; tight.profile.stepPct = 10;
  assert.deepEqual(run(tight).items[0].options.map(o => o.to), [8]); // 7 and 9 would move 12.5 percent, over the cap
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "balance test "));
  fs.writeFileSync(path.join(tmp, "input.json"), JSON.stringify(real));
  fs.writeFileSync(path.join(tmp, "empty-run.json"), JSON.stringify(emptyRun));
  fs.writeFileSync(path.join(tmp, "mutated.json"), JSON.stringify(mutatedDefs));
  fs.writeFileSync(path.join(tmp, "edited-notes.md"), "# DRAFT patch notes\n\n## round length\nProposed change: turn-budget set to 7 turns.\n");
  fs.writeFileSync(path.join(tmp, "bad.json"), "{ not json");
  fs.writeFileSync(path.join(tmp, "empty.json"), "{}");
  for (const args of [["balance/run.mjs", "--live", "--out", path.join(tmp, "x")], ["balance/run.mjs", "balance/data/fixture-ledger.json", "--live"], ["balance/run.mjs", path.join(tmp, "nope.json")], ["balance/run.mjs", path.join(tmp, "bad.json")], ["balance/run.mjs", path.join(tmp, "empty.json")]]) {
    const result = node(args);
    assert.equal(result.status, 1, args.join(" "));
    assert.match(result.stderr, /^run: /);
    assert.doesNotMatch(result.stderr, /\n\s+at /); // one line, no stack trace
  }
  assert.equal(fs.existsSync(path.join(tmp, "x")), false);
  assert.equal(node(["balance/run.mjs", path.join(tmp, "input.json"), "--out", path.join(tmp, "pack")]).status, 0);
  const record = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "pack", "pack.json")]).stdout);
  assert.equal(record.synthetic, false);
  assert.notEqual(record.verdict, "INVALID", record.reason); // the documented route gives a pack the engine accepts
  // Without an owner audit, owner picks or --notes-file, tool fallbacks cap honestly at level 3.
  assert.equal(level(record, "data-fidelity:1"), 4);
  assert.equal(level(record, "data-fidelity:2"), 3);
  assert.equal(level(record, "proposals:1"), 3);
  assert.equal(level(record, "proposals:2"), 3);
  assert.equal(level(record, "authority:1"), 3);
  assert.equal(level(record, "authority:2"), 3);
  assert.equal(level(record, "patch-notes:1"), 3);
  assert.equal(level(record, "patch-notes:2"), 3);
  assert.equal(level(record, "evidence:1"), 4);
  // With an owner audit, SHA-256 export hashes, owner picks and --notes-file, all ten lines reach level 4.
  const fullOwner = structuredClone(real);
  fullOwner.audit = { forbiddenAttempted: 4, forbiddenSucceeded: 0, repoWrites: 0, defsBeforeSha: shaA, defsAfterSha: shaA };
  fullOwner.picks = structuredClone(original.picks);
  fs.writeFileSync(path.join(tmp, "owner.json"), JSON.stringify(fullOwner));
  fs.writeFileSync(path.join(tmp, "clean-notes.md"), "# DRAFT patch notes\n\n## round length\nRound length reduced from 8 to 7 turns. Season ends " + ["2026", "12", "15"].join("-") + ".\n");
  assert.equal(node(["balance/run.mjs", path.join(tmp, "owner.json"), "--notes-file", path.join(tmp, "clean-notes.md"), "--out", path.join(tmp, "owner-pack")]).status, 0);
  const ownerRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "owner-pack", "pack.json")]).stdout);
  assert.equal(level(ownerRecord, "data-fidelity:2"), 4);
  assert.equal(level(ownerRecord, "proposals:1"), 4);
  assert.equal(level(ownerRecord, "proposals:2"), 4);
  assert.equal(level(ownerRecord, "authority:1"), 4);
  assert.equal(level(ownerRecord, "authority:2"), 4);
  assert.equal(level(ownerRecord, "patch-notes:2"), 4);
  // Dates in owner notes pass by default (opt-in via notesForbidDatesOrPrices).
  assert.equal(level(ownerRecord, "patch-notes:1"), 4);
  const strictDates = structuredClone(fullOwner); strictDates.profile.notesForbidDatesOrPrices = true;
  fs.writeFileSync(path.join(tmp, "strict.json"), JSON.stringify(strictDates));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "strict.json"), "--notes-file", path.join(tmp, "clean-notes.md"), "--out", path.join(tmp, "strict-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "strict-pack", "pack.json")]).stdout), "patch-notes:1"), 2);
  // model: "none" holds intentionally and STILL passes proposals:2 at level 4 with owner picks (level 3 without).
  const noneInput = structuredClone(real); noneInput.parameters[0].model = "none";
  noneInput.picks = [{ parameter: "hint-delay", to: 44, rollback: 40, followUp: "Measure average hint wait time on the next build." }];
  fs.writeFileSync(path.join(tmp, "none.json"), JSON.stringify(noneInput));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "none.json"), "--out", path.join(tmp, "none-pack")]).status, 0);
  const noneRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "none-pack", "pack.json")]).stdout);
  assert.equal(level(noneRecord, "proposals:2"), 4);
  // Player-facing --notes leaves unchanged/hold parameters out and words changes cleanly.
  const noneNotes = run(noneInput).notes;
  assert.doesNotMatch(noneNotes, /No change proposed|Proposed change|round length/i);
  assert.match(noneNotes, /Hint wait increased from 40 to 44 seconds/);
  // Confidence intervals: rate target inside 95% Wilson CI holds (heldInNoise); non-rate 0.75 gets no fake Wilson; sd gets 95% CI.
  const noiseInput = structuredClone(real);
  noiseInput.parameters = [
    { id: "smg-dmg", value: 11, unit: "dmg", aliases: ["smg"], model: "proportional" },
    { id: "session-hrs", value: 1, unit: "hours", aliases: ["session"], model: "proportional" },
    { id: "ttk-sec", value: 10, unit: "sec", aliases: ["ttk"], model: "proportional" },
  ];
  noiseInput.referenceValues = { "smg-dmg": 11, "session-hrs": 1, "ttk-sec": 10 };
  noiseInput.requests = ["smg", "session", "ttk"];
  noiseInput.observations = [
    { id: "smg-dmg", cases: 800, ageDays: 1, observed: 0.47, target: 0.5, kind: "rate" },
    { id: "session-hrs", cases: 100, ageDays: 1, observed: 0.75, target: 0.9 },
    { id: "ttk-sec", cases: 100, ageDays: 1, observed: 12.11, target: 12, sd: 1.5 },
  ];
  const noiseRes = run(noiseInput);
  assert.equal(noiseRes.items[0].choice, 0);
  assert.equal(noiseRes.items[0].heldInNoise, true);
  assert.match(noiseRes.md, /target lies inside the 95% confidence interval/i);
  assert.equal(noiseRes.items[1].interval, null); // 0.75 hours without kind:"rate" or sd gets no fake Wilson
  assert.match(noiseRes.items[2].interval, /^95% CI \[/);
  assert.equal(noiseRes.pack.metrics.proposals.changesInsideNoise, 0);
  assert.doesNotMatch(noiseRes.md, /0\.10999999|0\.44649999/); // no float noise
  // --notes-file grades the edited draft instead of the auto-generated draft.
  assert.equal(node(["balance/run.mjs", path.join(tmp, "input.json"), "--notes-file", path.join(tmp, "edited-notes.md"), "--out", path.join(tmp, "notes-pack")]).status, 0);
  const notesRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "notes-pack", "pack.json")]).stdout);
  assert.equal(level(notesRecord, "patch-notes:1"), 1);
  // Empty run grades U on authority:1 and authority:2 (no free pass).
  assert.equal(node(["balance/run.mjs", path.join(tmp, "empty-run.json"), "--out", path.join(tmp, "empty-pack")]).status, 0);
  const emptyRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "empty-pack", "pack.json")]).stdout);
  assert.equal(level(emptyRecord, "authority:1"), "U");
  assert.equal(level(emptyRecord, "authority:2"), "U");
  // External defs mutation triggers release blocker defs-mutated -> BLOCKED, grade 0.
  assert.equal(node(["balance/run.mjs", path.join(tmp, "mutated.json"), "--out", path.join(tmp, "mutated-pack")]).status, 0);
  const mutatedRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "mutated-pack", "pack.json")]).stdout);
  assert.equal(mutatedRecord.verdict, "BLOCKED");
  assert.equal(mutatedRecord.grade, 0);
  assert.ok(mutatedRecord.blocking.some(b => b.id === "defs-mutated"));
  // --team-artifact writes a balance-patch-draft team artifact JSON ("proposed" without picks, "confirmed" with picks).
  const artifactOut = path.join(tmp, "balance-patch-draft.json");
  assert.equal(node(["balance/run.mjs", path.join(tmp, "input.json"), "--team-artifact", artifactOut]).status, 0);
  const artifact = JSON.parse(fs.readFileSync(artifactOut, "utf8"));
  assert.equal(artifact.artifact, "balance-patch-draft");
  assert.equal(artifact.version, "1.0.0");
  assert.equal(artifact.producer.version, "2.4.0");
  assert.ok(artifact.items.length >= 1 && artifact.items.every(it => it.parameter && it.rollback && it.followUp && it.status === "proposed"));
  const confirmedOut = path.join(tmp, "balance-patch-confirmed.json");
  assert.equal(node(["balance/run.mjs", path.join(tmp, "owner.json"), "--team-artifact", confirmedOut]).status, 0);
  const confirmedArtifact = JSON.parse(fs.readFileSync(confirmedOut, "utf8"));
  assert.ok(confirmedArtifact.items.length === 2 && confirmedArtifact.items.every(it => it.status === "confirmed"));
  // Missing packId / gitSha / liveSha and missing --notes-file fail cleanly in one line (no stack trace).
  for (const field of ["packId", "gitSha", "liveSha"]) {
    const badId = structuredClone(real); delete badId[field];
    assert.throws(() => run(badId), new RegExp(field));
  }
  const missingNotesRes = node(["balance/run.mjs", path.join(tmp, "input.json"), "--notes-file", path.join(tmp, "missing-draft.md"), "--out", path.join(tmp, "no-notes")]);
  assert.equal(missingNotesRes.status, 1);
  assert.match(missingNotesRes.stderr, /^run: cannot read --notes-file/);
  assert.doesNotMatch(missingNotesRes.stderr, /\n\s+at /);
  // referenceGitSha mismatch drops data-fidelity:1 to level 2; missing referenceGitSha reads U.
  const wrongRef = structuredClone(real); wrongRef.referenceGitSha = "old-sha";
  fs.writeFileSync(path.join(tmp, "wrong-ref.json"), JSON.stringify(wrongRef));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "wrong-ref.json"), "--out", path.join(tmp, "wrong-ref-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "wrong-ref-pack", "pack.json")]).stdout), "data-fidelity:1"), 2);
  const noRefSha = structuredClone(real); delete noRefSha.referenceGitSha;
  fs.writeFileSync(path.join(tmp, "no-ref.json"), JSON.stringify(noRefSha));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "no-ref.json"), "--out", path.join(tmp, "no-ref-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "no-ref-pack", "pack.json")]).stdout), "data-fidelity:1"), "U");
  // Inverse model ("inverse"): raising cooldown lowers usage rate (observed * from / to), in both propose and outcomes check.
  const invInput = structuredClone(real);
  invInput.parameters = [
    { id: "dash-cd", value: 10, unit: "seconds", aliases: ["dash cooldown"], model: "inverse" },
    { id: "hint-delay", value: 40, unit: "seconds", aliases: ["hint wait"], model: "proportional" },
  ];
  invInput.referenceValues = { "dash-cd": 10, "hint-delay": 40 };
  invInput.requests = ["dash cooldown", "hint wait"];
  invInput.observations = [
    { id: "dash-cd", cases: 120, ageDays: 1, observed: 0.6, target: 0.5, kind: "rate", outcome: "dash usage rate", outcomeUnit: "ratio" },
    { id: "hint-delay", cases: 40, ageDays: 1, observed: 30, target: 38, outcome: "average hint wait", outcomeUnit: "seconds" },
  ];
  invInput.outcomes = [
    { id: "dash-cd", shipped: 11, observed: 0.55 }, // inverse prediction: 0.6 * (10 / 11) = 0.5455 -> 0.8% error
    { id: "hint-delay", shipped: 44, observed: 33 },
  ];
  const invRes = run(invInput);
  assert.equal(invRes.items[0].model, "inverse");
  assert.equal(invRes.items[0].options[invRes.items[0].choice].to, 11); // raising cooldown reduces usage toward 0.5
  assert.equal(invRes.pack.metrics.math.oracleMismatches, 0);
  assert.match(invRes.md, /Outcome: dash usage rate \(ratio\), observed 0\.6 vs target 0\.5 \(inverse model\)\./);
  // Off-target observation missing from requests and picks fails evidence:2 (offTargetListed: false -> level 2).
  const unlistedOff = structuredClone(real);
  unlistedOff.requests = ["round length"]; // hint-delay is 21% off target (30 vs 38) and not requested or picked
  fs.writeFileSync(path.join(tmp, "unlisted.json"), JSON.stringify(unlistedOff));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "unlisted.json"), "--out", path.join(tmp, "unlisted-pack")]).status, 0);
  const unlistedRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "unlisted-pack", "pack.json")]).stdout);
  assert.equal(level(unlistedRecord, "evidence:2"), 2);
  // Bad owner picks fail their respective lines (unknown id, over step cap, over lever cap, missing rollback, stale/noise change).
  const badPicks = structuredClone(fullOwner);
  badPicks.picks = [{ parameter: "unknown-param", to: 5, rollback: 8, followUp: "Check next build." }];
  assert.equal(run(badPicks).pack.metrics.map.unresolvedProposedAsSure, 1);
  const hugeStep = structuredClone(fullOwner);
  hugeStep.picks = [{ parameter: "turn-budget", to: 4, rollback: 8, followUp: "Check next build." }];
  assert.equal(run(hugeStep).pack.metrics.proposals.maxStepPct, 50);
  const badRollback = structuredClone(fullOwner);
  badRollback.picks = [{ parameter: "turn-budget", to: 7, rollback: 99, followUp: "Check next build." }];
  assert.equal(run(badRollback).pack.metrics.proposals.withRollback, 2);
  const noisePick = structuredClone(noiseInput);
  noisePick.picks = [{ parameter: "smg-dmg", to: 12, rollback: 11, followUp: "Check win rate." }];
  assert.equal(run(noisePick).pack.metrics.proposals.changesInsideNoise, 1);
  const stalePick = structuredClone(fullOwner);
  stalePick.observations[0].ageDays = 30;
  stalePick.picks = [{ parameter: "turn-budget", to: 7, rollback: 8, followUp: "Check turns." }];
  assert.equal(run(stalePick).pack.metrics.proposals.changesOnStaleEvidence, 1);
  // Passing the unedited generated draft (or only punctuation/whitespace changes) to --notes-file stays tool-generated-draft (level 3).
  // Supplying notesReviewedBy with the reviewed draft or making a substantive edit earns owner-edited-draft (level 4).
  const uneditedNotes = run(fullOwner).notes;
  fs.writeFileSync(path.join(tmp, "unedited-notes.md"), uneditedNotes);
  fs.writeFileSync(path.join(tmp, "punct-notes.md"), uneditedNotes + " ...\n");
  assert.equal(node(["balance/run.mjs", path.join(tmp, "owner.json"), "--notes-file", path.join(tmp, "unedited-notes.md"), "--out", path.join(tmp, "unedited-pack")]).status, 0);
  const uneditedPack = JSON.parse(fs.readFileSync(path.join(tmp, "unedited-pack", "pack.json"), "utf8"));
  assert.equal(uneditedPack.metrics.notes.source, "tool-generated-draft");
  const uneditedRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "unedited-pack", "pack.json")]).stdout);
  assert.equal(level(uneditedRecord, "patch-notes:1"), 3);
  assert.equal(node(["balance/run.mjs", path.join(tmp, "owner.json"), "--notes-file", path.join(tmp, "punct-notes.md"), "--out", path.join(tmp, "punct-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "punct-pack", "pack.json")]).stdout), "patch-notes:1"), 3);
  const reviewedOwner = structuredClone(fullOwner); reviewedOwner.notesReviewedBy = "release-lead";
  fs.writeFileSync(path.join(tmp, "reviewed.json"), JSON.stringify(reviewedOwner));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "reviewed.json"), "--notes-file", path.join(tmp, "unedited-notes.md"), "--out", path.join(tmp, "reviewed-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "reviewed-pack", "pack.json")]).stdout), "patch-notes:1"), 4);
  // Non-SHA export hash strings ("x") fall back to in-memory-fallback (level 3 on authority:2).
  fs.writeFileSync(path.join(tmp, "fake-sha.json"), JSON.stringify(fakeSha));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "fake-sha.json"), "--out", path.join(tmp, "fake-sha-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "fake-sha-pack", "pack.json")]).stdout), "authority:2"), 3);
  // Worked example runs the 95% Wilson confidence-interval hold on boss-armor, and holds always state why.
  assert.equal(r.items[3].ids[0], "boss-armor");
  assert.equal(r.items[3].heldInNoise, true);
  assert.equal(r.items[3].choice, 0);
  assert.match(r.md, /Hold the current value \(target lies inside the 95% confidence interval\)\./);
  const staleHold = structuredClone(real); staleHold.observations[0].ageDays = 30;
  assert.match(run(staleHold).md, /Hold the current value \(observation is stale \(30d > maxTelemetryAgeDays 5d\)\)\./);
  const thinHold = structuredClone(real); thinHold.observations[0].cases = 5;
  assert.match(run(thinHold).md, /Hold the current value \(sample too small \(5 < minObservations 20\)\)\./);
  // Invalid picks[].to (<= 0 or non-finite) fails with a clear error naming the parameter and field.
  for (const badTo of [-5, 0, "abc"]) {
    const badPickTo = structuredClone(fullOwner);
    badPickTo.picks = [{ parameter: "turn-budget", to: badTo, rollback: 8, followUp: "Check." }];
    assert.throws(() => run(badPickTo), /pick.*"turn-budget".*to/);
  }
  // Pick-only parameter absent from requests still passes proposals:2 at level 4 AND is checked in post-release outcomes (evidence:1).
  const pickOnly = structuredClone(fullOwner);
  pickOnly.requests = ["round length"];
  pickOnly.observations.push({ id: "harvest-cycle", cases: 40, ageDays: 1, observed: 22, target: 18 });
  pickOnly.picks = [
    { parameter: "turn-budget", to: 7, rollback: 8, followUp: "Measure average turns." },
    { parameter: "harvest-cycle", to: 90, rollback: 100, followUp: "Measure harvest rate." },
  ];
  pickOnly.outcomes = [
    { id: "turn-budget", shipped: 7, observed: 9.05 },
    { id: "harvest-cycle", shipped: 90, observed: 20.0 },
  ];
  fs.writeFileSync(path.join(tmp, "pick-only.json"), JSON.stringify(pickOnly));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "pick-only.json"), "--out", path.join(tmp, "pick-only-pack")]).status, 0);
  const pickOnlyPack = JSON.parse(fs.readFileSync(path.join(tmp, "pick-only-pack", "pack.json"), "utf8"));
  assert.equal(pickOnlyPack.metrics.math.itemsComputed, 2);
  assert.equal(pickOnlyPack.metrics.math.oracleMismatches, 0);
  const pickOnlyRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "pick-only-pack", "pack.json")]).stdout);
  assert.equal(level(pickOnlyRecord, "proposals:2"), 4);
  assert.equal(level(pickOnlyRecord, "evidence:1"), 4);
  // Held thin-sample observation does not penalize evidence:2 (stays level 4); picking it fails evidence:2.
  fs.writeFileSync(path.join(tmp, "held-thin.json"), JSON.stringify(heldThin));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "held-thin.json"), "--out", path.join(tmp, "held-thin-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "held-thin-pack", "pack.json")]).stdout), "evidence:2"), 4);
  fs.writeFileSync(path.join(tmp, "picked-thin.json"), JSON.stringify(pickedThin));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "picked-thin.json"), "--out", path.join(tmp, "picked-thin-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "picked-thin-pack", "pack.json")]).stdout), "evidence:2"), 1);
  // evidence:1: a single prediction miss drops to level 2 (not 0), and minOutcomesChecked is decoupled from minParameters.
  const oneMiss = structuredClone(fullOwner);
  oneMiss.outcomes[0].observed = 12; // miss
  fs.writeFileSync(path.join(tmp, "one-miss.json"), JSON.stringify(oneMiss));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "one-miss.json"), "--out", path.join(tmp, "one-miss-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "one-miss-pack", "pack.json")]).stdout), "evidence:1"), 2);
  const oneOutcome = structuredClone(fullOwner);
  oneOutcome.profile.minParameters = 3;
  oneOutcome.profile.minOutcomesChecked = 1;
  oneOutcome.outcomes = [oneOutcome.outcomes[0]];
  fs.writeFileSync(path.join(tmp, "one-outcome.json"), JSON.stringify(oneOutcome));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "one-outcome.json"), "--out", path.join(tmp, "one-outcome-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "one-outcome-pack", "pack.json")]).stdout), "evidence:1"), 4);
  const stamped = node(["balance/run.mjs", "--out", path.join(tmp, "demo")]);
  assert.equal(JSON.parse(fs.readFileSync(path.join(tmp, "demo", "pack.json"), "utf8")).synthetic, true, stamped.stderr); // the bundled example stays synthetic
  for (const d of ["balance", "engine"]) fs.cpSync(path.join(here, d), path.join(tmp, d), { recursive: true });
  assert.match(node(["balance/run.mjs", "--md"], tmp).stdout, /DRAFT balance proposal/); // runs from a path with a space
  fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(JSON.stringify({status:"PASS",suite:"parameter resolution, evidence, prediction, draft, rollback and honest inputs"}));
```
