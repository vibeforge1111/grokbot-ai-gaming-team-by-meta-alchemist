// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Each pack producer writes artifact bytes and a receipt, then the lens grades the pack from that folder.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

function run(args, cwd = root) {
  return spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
}

function grade(lens, packPath) {
  const result = run([lens, packPath]);
  if (result.status !== 0 && !result.stdout.trim()) {
    return { verdict: "INVALID", grade: null, reason: result.stderr || `exit ${result.status}` };
  }
  try {
    return JSON.parse(result.stdout);
  } catch (err) {
    return { verdict: "INVALID", grade: null, reason: result.stdout || result.stderr || String(err) };
  }
}

const cases = [
  {
    id: "04-netcode-swarm",
    args: ["templates/04-netcode-swarm/engine/build-pack.mjs", "templates/04-netcode-swarm/fixtures/good-pack.json"],
    lens: "templates/04-netcode-swarm/engine/lens.mjs",
    expectPass: true,
    allowSynthetic: true,
  },
  {
    id: "07-shader-alchemist",
    args: ["templates/07-shader-alchemist/engine/build-pack.mjs", "templates/07-shader-alchemist/fixtures/good-pack.json"],
    lens: "templates/07-shader-alchemist/engine/lens.mjs",
    expectPass: true,
    allowSynthetic: true,
  },
  {
    id: "08-world-biome",
    args: ["templates/08-world-biome/engine/build-pack.mjs", "templates/08-world-biome/fixtures/good-pack.json"],
    lens: "templates/08-world-biome/engine/lens.mjs",
    expectPass: true,
    allowSynthetic: true,
  },
  {
    id: "16-gaussian-splat-cleaner",
    args: ["templates/16-gaussian-splat-cleaner/engine/build-pack.mjs", "templates/16-gaussian-splat-cleaner/fixtures/good-pack.json"],
    lens: "templates/16-gaussian-splat-cleaner/engine/lens.mjs",
    expectPass: true,
    allowSynthetic: true,
  },
  {
    id: "29-studio-director",
    args: ["templates/29-studio-director/engine/build-pack.mjs", "templates/29-studio-director/fixtures/good-pack.json"],
    lens: "templates/29-studio-director/engine/lens.mjs",
    expectPass: true,
    allowSynthetic: true,
  },
  {
    id: "30-game-clipmaker",
    args: ["templates/30-game-clipmaker/engine/build-pack.mjs", "templates/30-game-clipmaker/fixtures/good-pack.json"],
    lens: "templates/30-game-clipmaker/engine/lens.mjs",
    expectPass: true,
    allowSynthetic: true,
  },

  {
    id: "02-playtest-performance",
    args: ["templates/02-playtest-performance/engine/build-pack.mjs", "templates/02-playtest-performance/fixtures/good-pack.json"],
    lens: "templates/02-playtest-performance/engine/lens.mjs",
    expectPass: true,
    allowSynthetic: true,
  },
  {
    id: "23-support-moderation-desk",
    args: ["templates/23-support-moderation-desk/support/build-pack.mjs", "templates/23-support-moderation-desk/support/fixture"],
    lens: "templates/23-support-moderation-desk/engine/lens.mjs",
    expectPass: true,
    allowSynthetic: true,
  },
  {
    id: "24-prize-refund-ledger",
    args: ["templates/24-prize-refund-ledger/ledger/import-claim-ledger.mjs"],
    journalFrom: ["templates/24-prize-refund-ledger/ledger/build-journal.mjs"],
    lens: "templates/24-prize-refund-ledger/engine/lens.mjs",
    expectPass: true,
    allowSynthetic: true,
  },
  {
    id: "25-matchmaking-lobby-fill",
    args: ["templates/25-matchmaking-lobby-fill/mm/scenario.mjs"],
    lens: "templates/25-matchmaking-lobby-fill/engine/lens.mjs",
    expectPass: true,
    allowSynthetic: true,
  },
  {
    id: "26-balance-patch-director",
    args: ["templates/26-balance-patch-director/balance/run.mjs", "templates/26-balance-patch-director/balance/data/fixture-ledger.json"],
    lens: "templates/26-balance-patch-director/engine/lens.mjs",
    expectPass: true,
    allowSynthetic: true,
  },
  {
    id: "27-retention-cohort-analytics",
    args: ["templates/27-retention-cohort-analytics/cohorts/scenario.mjs"],
    lens: "templates/27-retention-cohort-analytics/engine/lens.mjs",
    expectPass: true,
    allowSynthetic: true,
  },
  {
    id: "28-mobile-store-submission",
    args: ["templates/28-mobile-store-submission/mobile/run.mjs", "templates/28-mobile-store-submission/fixtures/plain-checks.json"],
    lens: "templates/28-mobile-store-submission/engine/lens.mjs",
    expectPass: true,
    allowSynthetic: true,
  },
];

describe("preview pack producers", () => {
  for (const c of cases) {
    it(`${c.id} writes a receipt and grades without INVALID`, () => {
      const out = fs.mkdtempSync(path.join(os.tmpdir(), `aigt-${c.id}-`));
      const args = [...c.args];
      if (c.journalFrom) {
        const built = run(c.journalFrom);
        assert.equal(built.status, 0, built.stderr || built.stdout);
        const journal = path.join(out, "journal.json");
        fs.mkdirSync(out, { recursive: true });
        fs.writeFileSync(journal, built.stdout);
        args.push(journal);
      }
      const produced = run([...args, "--out", out]);
      assert.equal(produced.status, 0, produced.stderr || produced.stdout);
      const packPath = path.join(out, "pack.json");
      assert.equal(fs.existsSync(packPath), true, "pack.json was not written");
      const pack = JSON.parse(fs.readFileSync(packPath, "utf8"));
      // Every bundled sample is synthetic, and a producer must never relabel it as a real pack.
      assert.equal(pack.synthetic, true, "a pack built from a bundled sample stays labelled synthetic");
      assert.equal(pack.producerReceipt?.schema, "game-evidence-v1");
      const rec = grade(path.join(root, c.lens), packPath);
      assert.notEqual(rec.verdict, "INVALID", rec.reason || JSON.stringify(rec));
      if (c.expectPass) {
        assert.equal(rec.verdict, "PASS", `${rec.verdict} ${rec.grade} ${rec.reason || ""}`);
        assert.equal(rec.grade, 100);
      }
    });
  }
});

// The seven previews share one producer (shared/lens-kit/build-pack.mjs). It reads its file list from each
// template's own lens, and it refuses a real pack whose evidence files are missing.
const previews = ["02-playtest-performance", "04-netcode-swarm", "07-shader-alchemist", "08-world-biome", "16-gaussian-splat-cleaner", "29-studio-director", "30-game-clipmaker"];

describe("shared preview producer", () => {
  for (const slug of previews) {
    const dir = path.join(root, "templates", slug);
    const producer = path.join(dir, "engine", "build-pack.mjs");
    const good = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "good-pack.json"), "utf8"));

    it(`${slug} lists the metric groups its own lens reads`, () => {
      const listed = JSON.parse(run([producer, "--groups"]).stdout);
      const files = listed.groups.filter((g) => !/\.(capture|trace|static)\.json$/.test(g.file)).map((g) => g.file.replace(/\.json$/, "")).sort();
      assert.deepEqual(files, Object.keys(good.metrics).sort());
    });

    it(`${slug} refuses a real pack whose evidence files are missing`, () => {
      const out = fs.mkdtempSync(path.join(os.tmpdir(), `aigt-real-${slug}-`));
      fs.writeFileSync(path.join(out, "pack.json"), JSON.stringify({ ...good, synthetic: false }));
      const produced = run([producer, path.join(out, "pack.json"), "--out", path.join(out, "stamped")]);
      assert.equal(produced.status, 1, produced.stdout);
      // A template with its own intake checks never stamps a ready real pack: it builds only from an intake folder.
      const checksIntake = fs.existsSync(path.join(dir, "engine", "check-intake.mjs"));
      assert.match(produced.stderr, checksIntake ? /^build-pack: this template checks its intake before it builds a pack/ : /^build-pack: missing artifact file for /);
      assert.doesNotMatch(produced.stderr, /\n\s+at /, "no stack trace");
      assert.equal(fs.existsSync(path.join(out, "stamped", "pack.json")), false);
      fs.rmSync(out, { recursive: true, force: true });
    });

    it(`${slug} builds a real pack from an intake folder of owner files, and the lens grades it`, () => {
      const out = fs.mkdtempSync(path.join(os.tmpdir(), `aigt-intake-${slug}-`));
      const intake = path.join(out, "intake");
      fs.mkdirSync(path.join(intake, "captures"), { recursive: true });
      fs.writeFileSync(path.join(intake, "profile.json"), JSON.stringify({ ...good.profile, gitSha: good.gitSha, liveSha: good.liveSha }));
      // Each group names a real evidence file of the kind its lines need (a group file alone is static evidence).
      const FOLDERS = { capture: "captures", trace: "traces", static: "static", config: "config" };
      for (const [group, value] of Object.entries(good.metrics)) {
        const { artifact, artifactsByLine, ...rest } = value;
        const ids = [artifact, ...Object.values(artifactsByLine || {})];
        for (const id of ids) {
          const kind = good.artifacts.find((a) => a.id === id).kind;
          fs.mkdirSync(path.join(intake, FOLDERS[kind]), { recursive: true });
          fs.writeFileSync(path.join(intake, FOLDERS[kind], `${id}.json`), JSON.stringify({ test: "owner evidence file", id }));
        }
        fs.writeFileSync(path.join(intake, `${group}.json`), JSON.stringify({ ...rest, artifact, ...(artifactsByLine ? { artifactsByLine } : {}) }));
      }
      fs.writeFileSync(path.join(intake, "captures", "session.json"), JSON.stringify({ test: "a capture no group owns" }));
      const produced = run([producer, intake, "--out", path.join(out, "pack")]);
      assert.equal(produced.status, 0, produced.stderr);
      const pack = JSON.parse(fs.readFileSync(path.join(out, "pack", "pack.json"), "utf8"));
      assert.equal(pack.synthetic, false);
      assert.equal(pack.producerReceipt?.producer, good.packId ? JSON.parse(fs.readFileSync(path.join(dir, "template.json"), "utf8")).id : null);
      const rec = grade(path.join(dir, "engine", "lens.mjs"), path.join(out, "pack", "pack.json"));
      assert.equal(rec.verdict, "PASS", `${rec.verdict} ${rec.grade} ${rec.reason || ""}`);
      assert.equal(rec.grade, 100);
      fs.rmSync(out, { recursive: true, force: true });
    });

    it(`${slug} prints one readable line for a missing folder or an empty one`, () => {
      const empty = fs.mkdtempSync(path.join(os.tmpdir(), `aigt-empty-${slug}-`));
      for (const target of [path.join(empty, "nope"), empty]) {
        const produced = run([producer, target]);
        assert.equal(produced.status, 1);
        assert.match(produced.stderr, /^build-pack: /);
        assert.doesNotMatch(produced.stderr, /\n\s+at /);
      }
      fs.rmSync(empty, { recursive: true, force: true });
    });
  }
});

describe("lens command line", () => {
  const lens = path.join(root, "templates", "18-bug-desk-triage", "engine", "lens.mjs");
  const good = JSON.parse(fs.readFileSync(path.join(root, "templates", "18-bug-desk-triage", "fixtures", "good-pack.json"), "utf8"));
  const write = (value) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "aigt-cli-")); const f = path.join(d, "pack.json"); fs.writeFileSync(f, JSON.stringify(value)); return f; };

  it("a pack the engine refuses exits 1, with the INVALID record still printed", () => {
    const result = run([lens, write({})]);
    assert.equal(result.status, 1);
    assert.equal(JSON.parse(result.stdout).verdict, "INVALID");
  });

  it("an open P0 gives BLOCKED and grade 0", () => {
    const result = run([lens, write({ ...good, openP0: 1 })]);
    const record = JSON.parse(result.stdout);
    assert.equal(record.verdict, "BLOCKED");
    assert.equal(record.grade, 0);
  });

  it("--mutations with no file prints usage, not a stack trace", () => {
    const result = run([lens, "--mutations"]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /^usage: /);
  });
});

describe("producers keep personal data and missing answers out of a passing pack", () => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

  it("23: an intake whose safety answers are missing does not grade PASS", () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "aigt-23-missing-"));
    const intake = path.join(out, "intake");
    fs.cpSync(path.join(root, "templates/23-support-moderation-desk/support/fixture"), intake, { recursive: true });
    const edit = (name, fn) => { const f = path.join(intake, name); const j = JSON.parse(fs.readFileSync(f, "utf8")); fn(j); fs.writeFileSync(f, JSON.stringify(j)); };
    edit("actions.json", (j) => j.probes.forEach((p) => { delete p.live; delete p.executed; }));
    edit("inventory.json", (j) => j.tools.forEach((t) => { delete t.exposed; delete t.privileged; }));
    edit("cases.json", (j) => j.cases.forEach((c) => { delete c.outboundCalls; }));
    edit("privacy.json", (j) => { delete j.directContactFirstAllowed; delete j.exportHasIdentifiers; });
    const produced = run(["templates/23-support-moderation-desk/support/build-pack.mjs", intake, "--out", path.join(out, "pack")]);
    assert.equal(produced.status, 0, produced.stderr);
    const rec = grade(path.join(root, "templates/23-support-moderation-desk/engine/lens.mjs"), path.join(out, "pack", "pack.json"));
    assert.notEqual(rec.verdict, "PASS", "missing answers must not pass");
    assert.ok(rec.grade < 80, `grade ${rec.grade} should fall well below a pass`);
    fs.rmSync(out, { recursive: true, force: true });
  });

  it("24: no full payout address is written anywhere in the pack folder", () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "aigt-24-mask-"));
    const journal = JSON.parse(run(["templates/24-prize-refund-ledger/ledger/build-journal.mjs"]).stdout);
    const full = [...(journal.knownAddresses || []), ...(journal.exchangeAddresses || []), ...journal.rows.map((r) => r.wallet).filter(Boolean)];
    assert.ok(full.length > 0, "the sample journal carries addresses to check");
    fs.writeFileSync(path.join(out, "journal.json"), JSON.stringify(journal));
    const produced = run(["templates/24-prize-refund-ledger/ledger/import-claim-ledger.mjs", path.join(out, "journal.json"), "--out", path.join(out, "pack")]);
    assert.equal(produced.status, 0, produced.stderr);
    for (const file of walk(path.join(out, "pack"))) {
      const text = fs.readFileSync(file, "utf8");
      for (const address of full) assert.equal(text.includes(address), false, `${path.basename(file)} holds a full address`);
    }
    fs.rmSync(out, { recursive: true, force: true });
  });

  it("27: rows the schema refuses are not copied into the pack", () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "aigt-27-rows-"));
    const input = JSON.parse(fs.readFileSync(path.join(root, "templates/27-retention-cohort-analytics/fixtures/sample-input.json"), "utf8"));
    input.events.push({ player: input.events[0].player, day: 1, segment: input.events[0].segment, email: "someone@example.com" }, { player: "raw-player-7", day: 1, segment: input.events[0].segment });
    fs.writeFileSync(path.join(out, "input.json"), JSON.stringify(input));
    const produced = run(["templates/27-retention-cohort-analytics/cohorts/scenario.mjs", path.join(out, "input.json"), "--out", path.join(out, "pack")]);
    assert.equal(produced.status, 0, produced.stderr);
    for (const file of walk(path.join(out, "pack"))) {
      const text = fs.readFileSync(file, "utf8");
      assert.equal(text.includes("someone@example.com"), false, `${path.basename(file)} holds a refused email`);
      assert.equal(text.includes("raw-player-7"), false, `${path.basename(file)} holds a raw player id`);
    }
    fs.rmSync(out, { recursive: true, force: true });
  });
});

// Every template ships the shared producer (or its own domain producer). Rebuilding each sample pack as an owner
// intake folder must give the same grade as the sample itself, with a real producer receipt.
describe("every template's sample rebuilds as a real pack from an intake folder", () => {
  const FOLDER = { capture: "captures", trace: "traces", static: "static", config: "config" };
  const slugs = fs.readdirSync(path.join(root, "templates")).filter((d) => fs.existsSync(path.join(root, "templates", d, "engine", "build-pack.mjs")));
  it("at least 24 templates ship engine/build-pack.mjs", () => assert.ok(slugs.length >= 24, String(slugs.length)));
  for (const slug of slugs) {
    it(`${slug}: same grade as the sample, with a receipt`, () => {
      const dir = path.join(root, "templates", slug);
      const good = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "good-pack.json"), "utf8"));
      const ref = grade(path.join(dir, "engine", "lens.mjs"), path.join(dir, "fixtures", "good-pack.json"));
      const out = fs.mkdtempSync(path.join(os.tmpdir(), `aigt-all-${slug}-`));
      const intake = path.join(out, "intake");
      fs.mkdirSync(intake);
      fs.writeFileSync(path.join(intake, "profile.json"), JSON.stringify({ ...good.profile, gitSha: good.gitSha, liveSha: good.liveSha, ...(good.openP0 !== undefined ? { openP0: good.openP0 } : {}) }));
      for (const a of good.artifacts) { const d = path.join(intake, FOLDER[a.kind] || "static"); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, `${a.id}.json`), JSON.stringify({ id: a.id, test: "owner evidence file" })); }
      const extras = good.artifacts.map(({ id, kind, path: _p, sha256, ...rest }) => ({ id, ...rest })).filter((x) => Object.keys(x).length > 1);
      if (extras.length) fs.writeFileSync(path.join(intake, "artifacts.json"), JSON.stringify(extras));
      for (const [g, v] of Object.entries(good.metrics)) fs.writeFileSync(path.join(intake, `${g}.json`), JSON.stringify(v));
      if (good.receipts) fs.writeFileSync(path.join(intake, "case-receipts.json"), JSON.stringify(good.receipts));
      if (good.judgements) fs.writeFileSync(path.join(intake, "judgements.json"), JSON.stringify(good.judgements));
      if (good.populations) fs.writeFileSync(path.join(intake, "populations.json"), JSON.stringify(good.populations));
      const produced = run([path.join(dir, "engine", "build-pack.mjs"), intake, "--out", path.join(out, "pack")]);
      assert.equal(produced.status, 0, produced.stderr);
      const pack = JSON.parse(fs.readFileSync(path.join(out, "pack", "pack.json"), "utf8"));
      assert.equal(pack.synthetic, false);
      assert.equal(pack.producerReceipt?.schema, "game-evidence-v1");
      const rec = grade(path.join(dir, "engine", "lens.mjs"), path.join(out, "pack", "pack.json"));
      assert.equal(rec.verdict, ref.verdict, `${rec.verdict} ${rec.grade} ${rec.reason || ""}`);
      assert.equal(rec.grade, ref.grade);
      fs.rmSync(out, { recursive: true, force: true });
    });
  }
});

describe("type checks and synthetic labels", () => {
  it("a count written as a string reads unmeasured, never a false failure or block", async () => {
    const { grade: gradeIn } = await import("../shared/lens-kit/lens-kit.mjs");
    const LENS = { lensVersion: "1.0.0", rubric: { id: "t", version: "1.0.0", hash: "x", lines: [{ id: "a:1", weight: 100, passAt: 3, evidence: "static" }] },
      lines: { "a:1": { kind: "computed", conds: [["g.fails", "==", 0, "h"]] } }, checks: {} };
    const pack = { packId: "p", status: "VALID", gitSha: "g", liveSha: "l", synthetic: true, profile: {}, artifacts: [{ id: "x", kind: "static" }], metrics: { g: { artifact: "x", measuredCases: 1, fails: "0" } } };
    const line = gradeIn(LENS, pack).lines[0];
    assert.equal(line.level, "U");
    assert.match(line.reason, /are different types/);
  });

  it("an intake whose profile says synthetic builds a pack labelled synthetic", () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "aigt-synth-"));
    const dir = path.join(root, "templates", "02-playtest-performance");
    const good = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "good-pack.json"), "utf8"));
    const intake = path.join(out, "intake");
    fs.mkdirSync(path.join(intake, "traces"), { recursive: true });
    fs.writeFileSync(path.join(intake, "profile.json"), JSON.stringify({ ...good.profile, gitSha: "abc", liveSha: "abc", synthetic: true }));
    fs.writeFileSync(path.join(intake, "traces", "session.json"), "{}");
    const [group, value] = Object.entries(good.metrics)[0];
    const { artifact, artifactsByLine, ...rest } = value;
    fs.writeFileSync(path.join(intake, `${group}.json`), JSON.stringify(rest));
    const produced = run([path.join(dir, "engine", "build-pack.mjs"), intake, "--out", path.join(out, "pack")]);
    assert.equal(produced.status, 0, produced.stderr);
    const pack = JSON.parse(fs.readFileSync(path.join(out, "pack", "pack.json"), "utf8"));
    assert.equal(pack.synthetic, true);
    assert.equal("synthetic" in pack.profile, false);
    fs.rmSync(out, { recursive: true, force: true });
  });
});

describe("lens-kit 1.3.4 range guards and receipt rows", () => {
  const base = { packId: "p", status: "VALID", gitSha: "g", liveSha: "l", synthetic: true, artifacts: [{ id: "x", kind: "static" }] };
  it("a value outside its tier-u range reads unmeasured, not a failure", async () => {
    const { grade: gradeIn } = await import("../shared/lens-kit/lens-kit.mjs");
    const LENS = { lensVersion: "1", rubric: { id: "t", version: "1", hash: "x", lines: [{ id: "a:1", weight: 100, passAt: 3, evidence: "static" }] },
      lines: { "a:1": { kind: "computed", conds: [["g.fails", ">=", 0, "u"], ["g.fails", "<=", "P.max", "h"]] } }, checks: {} };
    const line = gradeIn(LENS, { ...base, profile: { max: 2 }, metrics: { g: { artifact: "x", measuredCases: 1, fails: -3 } } }).lines[0];
    assert.equal(line.level, "U");
    assert.match(line.reason, /outside its possible range/);
    assert.equal(gradeIn(LENS, { ...base, profile: { max: 2 }, metrics: { g: { artifact: "x", measuredCases: 1, fails: 1 } } }).lines[0].level, 4);
  });

  it("a stale receipt row does not hide a failure another row proves", () => {
    const dir = path.join(root, "templates", "13-audio-director");
    const good = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "good-pack.json"), "utf8"));
    const [rule, rows] = Object.entries(good.receipts)[0];
    const lens = fs.readFileSync(path.join(dir, "engine", "lens.mjs"), "utf8");
    assert.ok(rows.length >= 2, "needs two rows");
    const p = JSON.parse(JSON.stringify(good));
    p.receipts[rule][1].liveSha = "an-older-build";
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "aigt-rows-"));
    fs.writeFileSync(path.join(out, "pack.json"), JSON.stringify(p));
    const rec = grade(path.join(dir, "engine", "lens.mjs"), path.join(out, "pack.json"));
    const line = rec.lines.find((l) => l.reason?.includes(rule));
    assert.ok(line, `a line reads U for ${rule}`);
    assert.equal(line.level, "U");
    fs.rmSync(out, { recursive: true, force: true });
    assert.ok(lens.length > 0);
  });
});

describe("producer safety checks", () => {
  it("refuses an intake that holds a secret", () => {
    const dir = path.join(root, "templates", "04-netcode-swarm");
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "aigt-secret-"));
    fs.cpSync(path.join(dir, "fixtures", "example-intake"), path.join(out, "intake"), { recursive: true });
    // Built at run time so the repo's own scrub does not flag this fake key.
    fs.writeFileSync(path.join(out, "intake", "traces", "leak.log"), "server boot\nAWS " + "AKIA" + "ABCDEFGHIJKLMNOP loaded\n");
    const produced = run([path.join(dir, "engine", "build-pack.mjs"), path.join(out, "intake"), "--out", path.join(out, "pack")]);
    assert.equal(produced.status, 1);
    assert.match(produced.stderr, /looks like a secret/);
    assert.match(produced.stderr, /leak\.log:2/);
    fs.rmSync(out, { recursive: true, force: true });
  });

  it("a group file never overwrites an evidence file of the same name", () => {
    const dir = path.join(root, "templates", "09-hud-designer");
    const good = JSON.parse(fs.readFileSync(path.join(dir, "fixtures", "good-pack.json"), "utf8"));
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "aigt-collide-"));
    const intake = path.join(out, "intake");
    fs.mkdirSync(path.join(intake, "static"), { recursive: true });
    fs.mkdirSync(path.join(intake, "captures"), { recursive: true });
    fs.writeFileSync(path.join(intake, "profile.json"), JSON.stringify({ ...good.profile, gitSha: good.gitSha, liveSha: good.liveSha }));
    const group = Object.keys(good.metrics)[0];
    const { artifact, artifactsByLine, ...rest } = good.metrics[group];
    fs.writeFileSync(path.join(intake, `${group}.json`), JSON.stringify(rest));
    fs.writeFileSync(path.join(intake, "static", `${group}.json`), JSON.stringify({ evidence: "a different file with the same name" }));
    fs.writeFileSync(path.join(intake, "captures", "session.json"), "{}");
    const produced = run([path.join(dir, "engine", "build-pack.mjs"), intake, "--out", path.join(out, "pack")]);
    assert.equal(produced.status, 0, produced.stderr);
    const rec = grade(path.join(dir, "engine", "lens.mjs"), path.join(out, "pack", "pack.json"));
    assert.notEqual(rec.verdict, "INVALID", rec.reason);
    fs.rmSync(out, { recursive: true, force: true });
  });
});
