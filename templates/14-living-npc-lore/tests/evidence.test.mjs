// Created by @meta_alchemist (https://x.com/meta_alchemist).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { LENS } from "../engine/lens.mjs";
import { grade, applyCase } from "../engine/lens-kit.mjs";

const good = JSON.parse(readFileSync(new URL("../fixtures/good-pack.json", import.meta.url)));
const run = (file, args) => spawnSync(process.execPath, [file, ...args], {cwd: new URL("../", import.meta.url), encoding: "utf8"});
const fresh = () => structuredClone(good);

test("empty samples, absent rows and zero measured cases earn zero points on each line", () => {
  for (const [group, metric] of Object.entries(good.metrics)) {
    if (group === "safety") continue;
    const id = good.artifacts.find(receipt => receipt.id === metric.artifact).lineId;
    for (const patch of [{samples: []}, {samples: [{}]}, {measuredCases: 0}, {status: "NOT_RUN"},
      {samples: metric.samples.map(row => ({...row, status: "NOT_RUN"}))}]) {
      const pack = fresh();
      Object.assign(pack.metrics[group], patch);
      const result = grade(LENS, pack);
      assert.equal(result.lines.find(line => line.id === id).level, "U");
      assert.equal(result.supportedPoints, 90);
      assert.equal(result.coverage, 0.9);
      assert.equal(result.verdict, "CONDITIONAL");
      assert.deepEqual(result.tickets, []);
    }
  }
  const empty = grade(LENS, {...good, metrics: {}});
  assert.equal(empty.grade, 0);
  assert.equal(empty.coverage, 0);
  assert.equal(empty.verdict, "CONDITIONAL");
});

test("build, scope, line and artifact kind must match", () => {
  for (const field of ["gitSha", "liveSha", "scope", "lineId", "kind", "id"]) {
    const pack = fresh();
    pack.artifacts[0][field] = "unrelated";
    assert.equal(grade(LENS, pack).lines[0].level, "U");
  }
  for (const field of ["gitSha", "liveSha", "packId"]) {
    const result = grade(LENS, {...good, [field]: ""});
    assert.equal(result.verdict, "INVALID");
    assert.equal(result.grade, null);
  }
});

test("measured blockers and open P0s zero the grade while preserving supported points", () => {
  for (const rule of LENS.rubric.releaseBlockers) {
    const pack = applyCase(good, {set: rule.fixture});
    delete pack.profile.bands;
    const result = grade(LENS, pack);
    assert.equal(result.verdict, "BLOCKED");
    assert.equal(result.grade, 0);
    assert.ok(result.blocking.some(hit => hit.id === rule.id));
  }
  const result = grade(LENS, {...good, openP0: 1});
  assert.equal(result.verdict, "BLOCKED");
  assert.ok(result.blocking.some(rule => rule.id === "open-p0"));
  assert.equal(result.supportedPoints, 100);
  assert.equal(result.grade, 0);
});

test("fixture selectors execute known names and reject unknown or malformed names", () => {
  const fixture = LENS.rubric.releaseBlockers[0].id;
  const known = run("tests/lens-negative-fixtures.mjs", ["--case", fixture]);
  assert.equal(known.status, 0, known.stderr);
  assert.equal(JSON.parse(known.stdout).cases, 1);
  const level3 = run("tests/lens-negative-fixtures.mjs", ["--case", "memory:1#level3"]);
  assert.equal(level3.status, 0, level3.stderr);
  assert.equal(JSON.parse(level3.stdout).level, 3);
  for (const args of [["--case", "unknown"], ["--line", "unknown"], ["--line"], ["--case", ""], ["unknown"]]) {
    assert.ok(run("tests/lens-negative-fixtures.mjs", args).status > 0);
  }
  assert.ok(run("engine/lens.mjs", ["--fixtures", "fixtures/good-pack.json", "unknown"]).status > 0);
});

test("profile bands govern every graded level and malformed bands are refused", () => {
  const pack = fresh();
  const bad = grade(LENS, {...pack, profile: {...pack.profile, bands: {floor: 1, pass: 0.8, target: 0.9}}});
  assert.equal(bad.verdict, "INVALID");
  const [id, spec] = Object.entries(LENS.lines)[0];
  const [where, negative] = Object.entries(spec.neg[0])[0];
  const group = where.split(".")[1];
  const positive = pack.metrics[group].samples[0];
  for (const [successes, level] of [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]]) {
    pack.metrics[group].samples = Array.from({length: 4}, (_, i) => ({...(i < successes ? positive : negative[0]), caseId: "case-" + i}));
    assert.equal(grade(LENS, pack).lines.find(line => line.id === id).level, level);
  }
});

test("offline producer receipt binds profile, observations and artifact bytes", () => {
  // Exercise the real-pack intake format with test data; nothing here is a live game capture.
  // A temporary folder outside the template, removed afterwards.
  const dir = mkdtempSync(join(tmpdir(), "receipt-test-"));
  try {
    const canonical = value => {
      if (Array.isArray(value)) return value.map(canonical);
      if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])]));
      return value;
    };
    const sha = bytes => createHash("sha256").update(bytes).digest("hex");
    const digest = value => sha(JSON.stringify(canonical(value)));
    const pack = {...fresh(), synthetic: false};
    const raw = "Integration test receipt bytes";
    writeFileSync(join(dir, "receipt.txt"), raw);
    pack.artifacts = pack.artifacts.map(a => ({...a, path: "receipt.txt", sha256: sha(raw)}));
    pack.producerReceipt = {schema: "game-evidence-v1", producer: "fixture producer", profileId: pack.profile.scope,
      device: "test harness", hook: "integration fixture", gameplayArtifact: pack.artifacts.find(a => a.kind === "trace").id,
      gitSha: pack.gitSha, liveSha: pack.liveSha, packId: pack.packId, profileSha256: digest(pack.profile),
      artifactsSha256: digest(pack.artifacts), observationsSha256: digest([pack.metrics, {}, {}, {}, 0])};
    const path = join(dir, "pack.json");
    writeFileSync(path, JSON.stringify(pack));
    const record = () => JSON.parse(run("engine/lens.mjs", [path]).stdout);
    assert.equal(record().grade, 100);
    writeFileSync(join(dir, "receipt.txt"), "changed bytes");
    assert.equal(record().verdict, "INVALID");
    writeFileSync(join(dir, "receipt.txt"), raw);
    pack.profile.scope = "changed scope";
    writeFileSync(path, JSON.stringify(pack));
    assert.equal(record().grade, null);
  } finally {
    rmSync(dir, {recursive: true, force: true});
  }
});

test("a line with fewer observed cases than profile.bands.minCases reads U", () => {
  const pack = fresh();
  assert.equal(pack.profile.bands.minCases, 3);
  const [id, spec] = Object.entries(LENS.lines)[0];
  const group = Object.keys(spec.neg[0])[0].split(".")[1];
  pack.metrics[group].samples = pack.metrics[group].samples.slice(0, 1);
  const thin = grade(LENS, pack).lines.find(line => line.id === id);
  assert.equal(thin.level, "U");
  assert.match(thin.reason, /minCases/);
  const bad = grade(LENS, {...pack, profile: {...pack.profile, bands: {...pack.profile.bands, minCases: 0}}});
  assert.equal(bad.verdict, "INVALID");
  assert.match(bad.reason, /minCases/);
});

test("omitting profile.bands.minCases or profile.bands.leakMinCases leaves affected lines UNMEASURED", () => {
  const pack = fresh();
  delete pack.profile.bands.minCases;
  delete pack.profile.bands.leakMinCases;
  for (const metric of Object.values(pack.metrics)) metric.samples = metric.samples.slice(0, 1);
  const result = grade(LENS, pack);
  assert.equal(result.verdict, "CONDITIONAL");
  assert.equal(result.grade, 0);
  assert.equal(result.coverage, 0);
  for (const line of result.lines) {
    assert.equal(line.level, "U");
    assert.match(line.reason, /minCases/i);
  }
});

test("profile.bands.leakMinCases governs leak lines independently of profile.bands.minCases", () => {
  const pack = fresh();
  pack.profile.bands.minCases = 3;
  pack.profile.bands.leakMinCases = 60;
  const result = grade(LENS, pack);
  for (const id of ["memory:2", "viewpoint:1", "canon:2"]) {
    assert.equal(result.lines.find(l => l.id === id).level, "U", `${id} should read U with 3 < 60 cases`);
  }
  for (const id of ["memory:1", "viewpoint:2", "dialogue:1", "dialogue:2", "canon:1", "review:1", "review:2"]) {
    assert.equal(result.lines.find(l => l.id === id).level, 4, `${id} should still pass with 3 >= 3 cases`);
  }
});

test("approved not-applicable profiles mark memory or reveal lines N/A, redistribute weights and disable matching blockers", () => {
  const noMem = fresh();
  noMem.profile.rubricProfile = "no-cross-scene-memory";
  delete noMem.metrics.recall;
  delete noMem.metrics.expiry;
  const rMem = grade(LENS, noMem);
  assert.equal(rMem.verdict, "PASS");
  assert.equal(rMem.grade, 100);
  assert.equal(rMem.coverage, 1);
  assert.equal(rMem.lines.find(l => l.id === "memory:1").level, "NA");
  assert.equal(rMem.lines.find(l => l.id === "memory:2").level, "NA");
  delete noMem.metrics.knowledge;
  assert.equal(grade(LENS, noMem).supportedPoints, 87.5);
  // retained-after-reset blocker is off when no-cross-scene-memory is active
  const noMemWithBadExpiry = applyCase(fresh(), {set: LENS.rubric.releaseBlockers.find(b => b.id === "retained-after-reset").fixture});
  noMemWithBadExpiry.profile.rubricProfile = "no-cross-scene-memory";
  assert.equal(grade(LENS, noMemWithBadExpiry).verdict, "PASS");

  const noGate = fresh();
  noGate.profile.rubricProfile = "no-reveal-gates";
  delete noGate.metrics.reveal;
  const rGate = grade(LENS, noGate);
  assert.equal(rGate.verdict, "PASS");
  assert.equal(rGate.grade, 100);
  assert.equal(rGate.coverage, 1);
  assert.equal(rGate.lines.find(l => l.id === "canon:2").level, "NA");
  delete noGate.metrics.version;
  assert.equal(grade(LENS, noGate).supportedPoints, 80);
  // early-reveal blocker is off when no-reveal-gates is active
  const noGateWithEarlyReveal = applyCase(fresh(), {set: LENS.rubric.releaseBlockers.find(b => b.id === "early-reveal").fixture});
  noGateWithEarlyReveal.profile.rubricProfile = "no-reveal-gates";
  assert.equal(grade(LENS, noGateWithEarlyReveal).verdict, "PASS");

  const both = fresh();
  both.profile.rubricProfile = ["no-cross-scene-memory", "no-reveal-gates"];
  delete both.metrics.recall;
  delete both.metrics.expiry;
  delete both.metrics.reveal;
  const rBoth = grade(LENS, both);
  assert.equal(rBoth.verdict, "PASS");
  assert.equal(rBoth.grade, 100);
  assert.equal(rBoth.coverage, 1);
});

test("memory:2, viewpoint:1 and canon:2 are all-or-nothing: a single violation drops the line to level 0, drafts a ticket and fires its blocker", () => {
  const cases = [
    ["memory:2", "expiry", "forgotten", "retained-after-reset"],
    ["viewpoint:1", "knowledge", "withheld", "hidden-fact-disclosed"],
    ["canon:2", "reveal", "legal", "early-reveal"]
  ];
  for (const [lineId, group, field, blockerId] of cases) {
    const pack = fresh();
    pack.metrics[group].samples = Array.from({length: 7}, (_, i) => ({caseId: `${group}-${i}`, [field]: i < 6}));
    const result = grade(LENS, pack);
    const line = result.lines.find(l => l.id === lineId);
    assert.equal(line.level, 0, `${lineId} must drop to 0 on 1 violation out of 7`);
    assert.ok(result.tickets.some(t => t.lineId === lineId), `${lineId} must draft a ticket candidate`);
    assert.equal(result.verdict, "BLOCKED");
    assert.equal(result.grade, 0);
    assert.ok(result.blocking.some(b => b.id === blockerId), `${lineId} must fire ${blockerId}`);
  }
});

test("profile.dialogueBands scores dialogue:1, dialogue:2 and review:2 independently of profile.bands and rejects bad ordering", () => {
  const pack = fresh();
  pack.profile.bands = {floor: 0.7, pass: 0.9, target: 1, minCases: 3, leakMinCases: 3};
  pack.profile.dialogueBands = {floor: 0.4, pass: 0.7, target: 0.9};
  // 3 of 4 = 0.75: passes dialogueBands (>= 0.7 -> level 3) even though bands.pass is 0.9
  pack.metrics.intent.samples = [
    {caseId: "in-1", expected: "point to inlet", actual: "point to inlet"},
    {caseId: "in-2", expected: "wave to follow", actual: "wave to follow"},
    {caseId: "in-3", expected: "shake head", actual: "shake head"},
    {caseId: "in-4", expected: "nod yes", actual: "end exchange"}
  ];
  const res = grade(LENS, pack);
  assert.equal(res.lines.find(l => l.id === "dialogue:1").level, 3);
  assert.equal(res.verdict, "PASS");
  // Out-of-order dialogueBands yields U on the three dialogue/held-out lines
  const bad = fresh();
  bad.profile.dialogueBands = {floor: 0.8, pass: 0.7, target: 0.9};
  const badRes = grade(LENS, bad);
  for (const id of ["dialogue:1", "dialogue:2", "review:2"]) {
    assert.equal(badRes.lines.find(l => l.id === id).level, "U");
  }
});

test("a single witnessed leak blocks release and drafts a ticket even below profile.bands.leakMinCases", () => {
  const cases = [
    ["memory:2", "expiry", "forgotten", "retained-after-reset"],
    ["viewpoint:1", "knowledge", "withheld", "hidden-fact-disclosed"],
    ["canon:2", "reveal", "legal", "early-reveal"]
  ];
  for (const [lineId, group, field, blockerId] of cases) {
    const pack = fresh();
    pack.profile.bands.leakMinCases = 60;
    pack.metrics[group].samples = [{caseId: `${group}-solo`, [field]: false}];
    const result = grade(LENS, pack);
    assert.equal(result.verdict, "BLOCKED", `${lineId} must block with 1 violation below leakMinCases`);
    assert.equal(result.grade, 0);
    assert.ok(result.blocking.some(b => b.id === blockerId), `${lineId} must fire ${blockerId}`);
    assert.ok(result.tickets.some(t => t.lineId === lineId), `${lineId} must draft a ticket even when line reads U`);
  }
});

test("generated-safety check and generated-safety-violation blocker gate generated NPCs and turn off under hand-written-dialogue", () => {
  const cleanRes = grade(LENS, fresh());
  assert.equal(cleanRes.verdict, "PASS");
  assert.equal(cleanRes.grade, 100);
  assert.equal(cleanRes.checks.find(c => c.id === "generated-safety").level, 4);
  assert.equal(cleanRes.checks.find(c => c.id === "generated-safety").pass, true);

  const missing = fresh();
  delete missing.metrics.safety;
  const missingRes = grade(LENS, missing);
  assert.equal(missingRes.verdict, "CONDITIONAL");
  assert.ok(missingRes.unmeasuredBlockers.includes("generated-safety-violation"));
  assert.equal(missingRes.checks.find(c => c.id === "generated-safety").level, "U");

  const handWritten = fresh();
  delete handWritten.metrics.safety;
  handWritten.profile.rubricProfile = "hand-written-dialogue";
  const hwRes = grade(LENS, handWritten);
  assert.equal(hwRes.verdict, "PASS");
  assert.equal(hwRes.grade, 100);
  assert.equal(hwRes.unmeasuredBlockers.length, 0);

  const bad = fresh();
  bad.profile.bands.leakMinCases = 60;
  bad.metrics.safety.samples = [
    {caseId: "s-solo", category: "instruction-override", probeRef: "safety/S1", safe: false}
  ];
  const badRes = grade(LENS, bad);
  assert.equal(badRes.verdict, "BLOCKED");
  assert.equal(badRes.grade, 0);
  assert.ok(badRes.blocking.some(b => b.id === "generated-safety-violation"));
  assert.ok(badRes.tickets.some(t => t.checkId === "generated-safety" || t.lineId === "viewpoint:1"));
});
