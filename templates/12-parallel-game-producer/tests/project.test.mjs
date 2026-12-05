// Created by @meta_alchemist (https://x.com/meta_alchemist).
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { prepare, deckMarkdown } from "../engine/plan.mjs";
import { LENS } from "../engine/lens.mjs";
import { grade } from "../engine/lens-kit.mjs";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const fresh = () => JSON.parse(read("fixtures/project.json"));
const level = (result, id) => grade(LENS, result.pack).lines.find(row => row.id === id).level;

test("rebuild the worked pack and reviewed local deck from the standalone export", () => {
  const result = prepare(fresh());
  assert.deepEqual(result.pack, JSON.parse(read("fixtures/good-pack.json")));
  assert.equal(deckMarkdown(result), read("fixtures/pitch-draft.md"));
  assert.equal(result.deck.length, 6);
  assert.deepEqual(result.waves, [["capture"], ["model", "cue"], ["decision"]]);
  assert.deepEqual(result.ledger.counts, {P0: 0, P1: 1, P2: 1});
  assert.deepEqual(result, prepare(fresh()));
  const skill = JSON.parse(read("recipe.json")).skills.find(s => s.name === "parallel-handoffs");
  for (const file of ["engine/plan.mjs", "fixtures/project.json"]) assert.ok(skill.content.includes(read(file)));
});

test("a failed gate or an open P0 blocks even with a reconciled ledger", () => {
  const project = fresh();
  project.snapshot.gates[0].passed = false;
  project.snapshot.gates.pop();
  let result = prepare(project);
  assert.equal(result.decision.grade, 0);
  assert.equal(result.decision.verdict, "BLOCKED");
  assert.equal(level(result, "ledger:1"), 4);
  assert.equal(level(result, "release-decision:1"), "U");
  project.snapshot.tickets[0].severity = "P0";
  project.snapshot.gates = fresh().snapshot.gates;
  result = prepare(project);
  assert.equal(result.decision.openP0, 1);
  assert.equal(result.decision.grade, 0);
});

test("lock conflicts and missing lock scope serialize the plan, score verified overlaps below pass, and block unverified clashes", () => {
  for (const locks of [["shift rules"], null]) {
    const project = fresh();
    project.snapshot.tasks.find(t => t.id === "cue").locks = locks;
    const result = prepare(project);
    assert.equal(result.waves.length, 4);
    assert.ok(level(result, "workstreams:2") < 3, "a lock overlap must drop workstreams:2 below pass");
    assert.equal(result.decision.verdict, "CONDITIONAL");
    assert.ok(!(result.decision.blockers || []).some(b => b.id === "overlapping-lock"));
    // When a clashing task failed or timed out, overlapping-lock blocks release with grade 0.
    project.snapshot.runs.find(r => r.id === "cue").passed = false;
    const blocked = prepare(project);
    assert.ok(blocked.decision.blockers.some(b => b.id === "overlapping-lock"));
    assert.equal(blocked.decision.verdict, "BLOCKED");
    assert.equal(blocked.decision.grade, 0);
  }
});

test("stale, missing and expired predecessor receipts require a fresh handoff", () => {
  for (const patch of [{liveSha: "old-build"}, {expiresAtTick: 8}, {source: ""}]) {
    const project = fresh();
    Object.assign(project.snapshot.runs[0], patch);
    assert.equal(level(prepare(project), "workstreams:1"), "U");
  }
  const project = fresh();
  project.snapshot.runs.shift();
  assert.equal(level(prepare(project), "workstreams:1"), "U");
  const timeout = fresh();
  timeout.snapshot.runs[0].timedOut = true;
  assert.equal(prepare(timeout).decision.grade, 0);
});

test("wrong order, duplicate tickets and infeasible dependency graphs are detected", () => {
  const project = fresh();
  project.snapshot.runs[0].wave = 4;
  assert.ok(level(prepare(project), "workstreams:1") < 3);
  project.snapshot.tickets.push(project.snapshot.tickets[0]);
  assert.throws(() => prepare(project), /duplicate ID/);
  const graph = fresh();
  graph.snapshot.tasks[0].needs = ["decision"];
  assert.throws(() => prepare(graph), /cycle/);
  graph.snapshot.tasks[0].needs = ["missing-task"];
  assert.throws(() => prepare(graph), /predecessor/);
});

test("empty ledger or absent live proof stays unmeasured, and review binds to slide content", () => {
  const project = fresh();
  project.snapshot.tickets = [];
  let result = prepare(project);
  assert.equal(level(result, "ledger:1"), "U");
  assert.equal(level(result, "ledger:2"), "U");
  project.snapshot.tickets = fresh().snapshot.tickets;
  delete project.snapshot.tickets[2].verification;
  assert.equal(level(prepare(project), "ledger:2"), "U");
  project.snapshot.slides[0].claim = "An unsupported result";
  result = prepare(project);
  assert.equal(result.deck[0].claim, "[Evidence gap]");
  assert.equal(level(result, "pitch:2"), "U");
  assert.equal(result.decision.verdict, "CONDITIONAL");
});

test("a task's proof must match its own current run receipt", () => {
  const changed = fresh();
  changed.snapshot.tasks[0].proof = "a different capture";
  const lvl = level(prepare(changed), "milestone:1");
  assert.ok(typeof lvl === "number" && lvl < 4, `a mismatched proof must lose level 4, got ${lvl}`);
  const missing = fresh();
  missing.snapshot.runs = missing.snapshot.runs.filter(run => run.id !== missing.snapshot.tasks[0].id);
  assert.equal(level(prepare(missing), "milestone:1"), "U");
});

test("two tasks for one role share a wave while their hours fit, and the planner splits them when they do not", () => {
  const withSecondDesignTask = hours => {
    const project = fresh();
    project.snapshot.tasks.splice(2, 0, {id: "tune", role: "design", needs: ["capture"], locks: ["tuning sheet"], hours,
      accept: "Record the tuned shift length.", proof: "tuning note"});
    const model = project.snapshot.runs.find(run => run.id === "model");
    project.snapshot.runs.push({...model, id: "tune", source: "tuning note"});
    return project;
  };
  // 5 h + 1 h for design fits the 6 h the profile gives that role per wave.
  let result = prepare(withSecondDesignTask(1));
  assert.deepEqual(result.waves, [["capture"], ["model", "tune", "cue"], ["decision"]]);
  assert.ok(!(result.decision.blockers || []).some(b => b.id === "overlapping-lock"), "a shared role is not a lock conflict");
  assert.equal(result.pack.metrics.capacity.samples.find(row => row.role === "design").hours, 6);
  assert.equal(level(result, "milestone:2"), 4);
  // 5 h + 2 h does not fit. The planner gives the second task its own wave.
  result = prepare(withSecondDesignTask(2));
  assert.deepEqual(result.waves, [["capture"], ["model", "cue"], ["tune"], ["decision"]]);
  // The observed runs still put both in wave 1, so the load is a measured miss on milestone:2, not a lock blocker.
  assert.equal(result.pack.metrics.capacity.samples.find(row => row.role === "design").hours, 7);
  assert.ok(level(result, "milestone:2") < 4);
  assert.ok(!(result.decision.blockers || []).some(b => b.id === "overlapping-lock"));
});

test("a role with no stated capacity is never stacked, and a missing field is named", () => {
  const project = fresh();
  project.snapshot.tasks.splice(2, 0, {id: "tune", role: "design", needs: ["capture"], locks: ["tuning sheet"], hours: 1,
    accept: "Record the tuned shift length.", proof: "tuning note"});
  delete project.profile.hoursByRole.design;
  assert.deepEqual(prepare(project).waves, [["capture"], ["model", "cue"], ["tune"], ["decision"]]);
  const broken = fresh();
  delete broken.packId;
  assert.throws(() => prepare(broken), /Missing: packId/);
});

test("actual run.hoursSpent overrides estimate on capacity, and bands.minCases holds thin evidence at U", () => {
  const overrun = fresh();
  overrun.snapshot.runs.find(r => r.id === "model").hoursSpent = 8;
  const overrunResult = prepare(overrun);
  assert.equal(overrunResult.pack.metrics.capacity.samples.find(row => row.role === "design").hours, 8);
  assert.ok(level(overrunResult, "milestone:2") < 4, "actual overrun must drop milestone:2 below 4");
  const thin = fresh();
  thin.snapshot.risks = thin.snapshot.risks.slice(0, 1);
  assert.equal(level(prepare(thin), "release-decision:2"), "U");
});

test("no-pitch profile builds without pitch topics, facts, slides or review and grades PASS 100", () => {
  const project = fresh();
  project.profile.rubricProfile = "no-pitch";
  delete project.profile.requiredTopics;
  delete project.snapshot.facts;
  delete project.snapshot.slides;
  delete project.snapshot.deckReview;
  const result = prepare(project);
  assert.equal(result.decision.verdict, "PASS");
  assert.equal(result.decision.grade, 100);
  assert.equal(result.decision.coverage, 1);
  assert.equal(level(result, "pitch:1"), "NA");
  assert.equal(level(result, "pitch:2"), "NA");
  assert.match(deckMarkdown(result), /no-pitch rubric profile/);
});

test("artifactFiles kind is respected by the lens and plan.mjs runs through a symlink", () => {
  const project = fresh();
  project.artifactFiles = { scope: { kind: "trace", path: "scope.txt", sha256: "a".repeat(64) } };
  const result = prepare(project);
  assert.equal(level(result, "milestone:1"), "U");
  const tmp = mkdtempSync(join(tmpdir(), "gbf12-link-"));
  try {
    const link = join(tmp, "plan-link.mjs");
    symlinkSync(fileURLToPath(new URL("../engine/plan.mjs", import.meta.url)), link);
    const out = spawnSync(process.execPath, [link, fileURLToPath(new URL("../fixtures/project.json", import.meta.url)), "--plan"], { cwd: tmp, encoding: "utf8" });
    assert.equal(out.status, 0, out.stderr);
    assert.equal(JSON.parse(out.stdout).decision.verdict, "PASS");
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("unstamped real projects emit UNSTAMPED decision status, weak risk rows fail, and bad JSON names the file", () => {
  const real = fresh();
  real.synthetic = false;
  const unstamped = prepare(real);
  assert.equal(unstamped.decision.status, "UNSTAMPED");
  assert.equal(unstamped.decision.verdict, undefined);
  assert.match(unstamped.decision.note, /build-pack\.mjs/);

  const weakDecision = fresh();
  weakDecision.snapshot.risks[0].decision = "someday";
  assert.ok(level(prepare(weakDecision), "release-decision:2") < 4, "decision must name a task id or milestone");

  const uncitedTrigger = fresh();
  delete uncitedTrigger.snapshot.risks[0].source;
  uncitedTrigger.snapshot.risks[0].trigger = "things might go wrong";
  assert.ok(level(prepare(uncitedTrigger), "release-decision:2") < 4, "trigger must cite a measurable source");

  const tmp = mkdtempSync(join(tmpdir(), "gbf12-bad-"));
  try {
    const badPath = join(tmp, "broken.json");
    const out = spawnSync(process.execPath, [fileURLToPath(new URL("../engine/plan.mjs", import.meta.url)), badPath], { encoding: "utf8" });
    assert.equal(out.status, 1);
    assert.ok(out.stderr.includes("broken.json"), out.stderr);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("real no-pitch and solo-team projects stamp cleanly with build-pack.mjs without omitted evidence files", () => {
  const tmp = mkdtempSync(join(tmpdir(), "gbf12-stamp-"));
  const here = fileURLToPath(new URL("..", import.meta.url));
  try {
    const project = fresh();
    project.synthetic = false;
    project.profile.rubricProfile = ["no-pitch", "solo-team"];
    project.profile.bands.minCases = 1;
    project.profile.hoursByRole = { dev: 16 };
    project.profile.requiredGates = ["playable"];
    delete project.profile.requiredTopics;
    delete project.snapshot.facts;
    delete project.snapshot.slides;
    delete project.snapshot.deckReview;
    for (const t of project.snapshot.tasks) t.role = "dev";
    project.snapshot.gates = [project.snapshot.gates[0]];
    for (const r of project.snapshot.risks) r.role = "dev";
    // Solo developer fixes and verifies their own closed tickets on this build.
    for (const tk of project.snapshot.tickets) {
      if (tk.state === "closed") { tk.fixRole = "dev"; tk.verification.role = "dev"; }
    }
    const neededGroups = [
      ["scope", "static"], ["capacity", "config"], ["dependency", "trace"], ["locks", "trace"],
      ["counts", "static"], ["gate", "trace"], ["risk", "static"],
    ];
    project.artifactFiles = {};
    for (const [g, kind] of neededGroups) {
      const name = `ev-${g}.json`;
      writeFileSync(join(tmp, name), JSON.stringify({ group: g, verified: true }) + "\n");
      project.artifactFiles[g] = { kind, path: name };
    }
    const projPath = join(tmp, "project.json");
    const packPath = join(tmp, "pack.json");
    const outDir = join(tmp, "out-pack");
    writeFileSync(projPath, JSON.stringify(project, null, 2));
    const planned = spawnSync(process.execPath, ["engine/plan.mjs", projPath, "--pack"], { cwd: here, encoding: "utf8" });
    assert.equal(planned.status, 0, planned.stderr);
    const plannedPack = JSON.parse(planned.stdout);
    assert.equal(plannedPack.artifacts.some(a => /receipt-(claims|review|closure)/.test(a.id)), false);
    writeFileSync(packPath, planned.stdout);
    const stamped = spawnSync(process.execPath, ["engine/build-pack.mjs", packPath, "--out", outDir], { cwd: here, encoding: "utf8" });
    assert.equal(stamped.status, 0, stamped.stderr);
    const graded = spawnSync(process.execPath, ["engine/lens.mjs", join(outDir, "pack.json")], { cwd: here, encoding: "utf8" });
    assert.equal(graded.status, 0, graded.stderr);
    const rec = JSON.parse(graded.stdout);
    assert.equal(rec.verdict, "PASS");
    assert.equal(rec.grade, 100);
    assert.equal(rec.coverage, 1);
    assert.equal(rec.lines.find(l => l.id === "pitch:1").level, "NA");
    assert.equal(rec.lines.find(l => l.id === "ledger:2").level, "NA");
    assert.equal(rec.lines.find(l => l.id === "release-decision:1").level, 4);
    // Even under solo-team, an unverified closed P0 still counts as openP0 and blocks.
    const unverifiedP0 = structuredClone(project);
    unverifiedP0.snapshot.tickets[2].severity = "P0";
    unverifiedP0.snapshot.tickets[2].verification.passed = false;
    assert.equal(prepare(unverifiedP0).pack.openP0, 1);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("deck rows carry distinct fact ids, risks rank by impact and likelihood, and minCases warns on small census lists", () => {
  const project = fresh();
  project.snapshot.facts[0].id = "fact-shift-tradeoffs";
  project.snapshot.slides[0].fact = "fact-shift-tradeoffs";
  project.snapshot.risks.reverse();
  project.profile.requiredGates = ["playable"];
  project.snapshot.gates = [project.snapshot.gates[0]];
  const result = prepare(project);
  assert.equal(result.deck[0].topic, "promise");
  assert.equal(result.deck[0].fact, "fact-shift-tradeoffs");
  assert.equal(result.risks[0].id, "density");
  assert.equal(result.risks[1].id, "design-load");
  assert.ok(result.decision.warnings?.some(w => /requiredGates/.test(w)), JSON.stringify(result.decision));
});

test("mixed failed and undecided closures stay visible in ledger.states and decision.warnings, and schedule checks milestone fit", () => {
  const mixed = fresh();
  // One closure verified by the same role as the fixer (false) plus one missing verification (undefined).
  mixed.snapshot.tickets[2].verification.role = mixed.snapshot.tickets[2].fixRole;
  delete mixed.snapshot.tickets[3].verification;
  const mixedRes = prepare(mixed);
  const s2 = mixedRes.ledger.states.find(s => s.id === "shift-total");
  const s3 = mixedRes.ledger.states.find(s => s.id === "queue-label-overlap");
  assert.equal(s2.independent, false);
  assert.equal(s2.verified, false);
  assert.equal(s3.verified, null);
  assert.equal(level(mixedRes, "ledger:2"), "U");
  assert.ok(
    mixedRes.decision.warnings?.some(w => /ledger:2/.test(w) && /shift-total/.test(w) && /queue-label-overlap/.test(w)),
    JSON.stringify(mixedRes.decision.warnings)
  );

  // Calendar schedule fits in the worked example (3 waves x 5 days = 15 <= 20 days), and warns when overrunning.
  const base = prepare(fresh());
  assert.equal(base.schedule.lastWaveEndDay, 15);
  assert.equal(base.schedule.fitsCalendar, true);

  const isoDay = day => new Date(Date.UTC(2000, 0, day)).toISOString().slice(0, 10);
  const tight = fresh();
  tight.profile.waveLengthDays = 7;
  tight.profile.startDate = isoDay(1);
  tight.profile.milestoneDate = isoDay(15);
  const tightRes = prepare(tight);
  assert.equal(tightRes.schedule.lastWaveEndDate, isoDay(22));
  assert.equal(tightRes.schedule.fitsCalendar, false);
  assert.ok(tightRes.decision.warnings?.some(w => w.includes(isoDay(22)) && /milestoneDate/.test(w)), JSON.stringify(tightRes.decision.warnings));

  // minCases warns on small risk lists too.
  const thinRisk = fresh();
  thinRisk.snapshot.risks = thinRisk.snapshot.risks.slice(0, 1);
  assert.ok(prepare(thinRisk).decision.warnings?.some(w => /exceeds risk/.test(w)));
});
