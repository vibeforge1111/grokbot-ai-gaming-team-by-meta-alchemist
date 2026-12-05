#!/usr/bin/env node
// Tests for engine/prepare-intake.mjs and example failing intake. Created by @meta_alchemist (https://x.com/meta_alchemist).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { prepareIntake, parsePresentCsv } from "../engine/prepare-intake.mjs";

const root = path.resolve(new URL("..", import.meta.url).pathname);
const example = path.join(root, "fixtures", "example-intake");
const failingExample = path.join(root, "fixtures", "example-failing-intake");
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };

const clean = prepareIntake(example);
ok(clean.status === "PASS" && clean.frames === 1800 && clean.shaCheck === "match", "example-intake passes prepare-intake: " + JSON.stringify(clean));

const fromTs = parsePresentCsv("frame,present_ms\n1,1000.0\n2,1016.5\n3,1033.2\n4,1050.0\n");
ok(fromTs.primaryFrameMs.length === 3 && fromTs.frameDeltaMs.length === 2, "parses timestamps into intervals and deltas");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "playtest-prep-"));
try {
  const work = path.join(tmp, "intake");
  fs.cpSync(example, work, { recursive: true });
  const idPath = path.join(work, "identity.json");
  const id = JSON.parse(fs.readFileSync(idPath, "utf8"));
  id.traceReportedSha = "zzz-wrong-sha";
  fs.writeFileSync(idPath, JSON.stringify(id, null, 2));
  const badSha = prepareIntake(work);
  ok(badSha.status === "FAIL" && badSha.shaCheck === "mismatch", "mismatched traceReportedSha with traceMatchesLiveSha true is caught");
  // build-pack.mjs must automatically refuse wrong-build claims via engine/check-intake.mjs
  const badShaPack = spawnSync(process.execPath, [path.join(root, "engine", "build-pack.mjs"), work, "--out", path.join(tmp, "bad-sha-pack")], { encoding: "utf8" });
  ok(badShaPack.status === 1 && /traceReportedSha/.test(badShaPack.stderr), "build-pack refuses wrong-build traceReportedSha automatically: " + badShaPack.stderr);

  // Tampered frameDeltaMs (alternating 12/16 ms with all-zero deltas) must be refused by build-pack.mjs
  const workDelta = path.join(tmp, "intake-delta");
  fs.cpSync(example, workDelta, { recursive: true });
  fs.rmSync(path.join(workDelta, "traces", "present-frames.csv"));
  const pDeltaPath = path.join(workDelta, "performance.json");
  const pDelta = JSON.parse(fs.readFileSync(pDeltaPath, "utf8"));
  pDelta.artifact = "core-journey";
  pDelta.primaryFrameMs = Array.from({ length: 20 }, (_, i) => (i % 2 === 0 ? 12 : 16));
  pDelta.frameDeltaMs = Array(19).fill(0);
  fs.writeFileSync(pDeltaPath, JSON.stringify(pDelta, null, 2));
  const badDeltaPack = spawnSync(process.execPath, [path.join(root, "engine", "build-pack.mjs"), workDelta, "--out", path.join(tmp, "bad-delta-pack")], { encoding: "utf8" });
  ok(badDeltaPack.status === 1 && /frameDeltaMs/.test(badDeltaPack.stderr), "build-pack refuses tampered frameDeltaMs: " + badDeltaPack.stderr);

  // Extra device row with only hand-typed p95Ms (no trace or frameMs) must be refused by build-pack.mjs
  const workDev = path.join(tmp, "intake-dev");
  fs.cpSync(example, workDev, { recursive: true });
  const pDevPath = path.join(workDev, "performance.json");
  const pDev = JSON.parse(fs.readFileSync(pDevPath, "utf8"));
  pDev.deviceProfiles = [{ caseId: "dev-desktop", device: "desktop", task: "frame-p95", p95Ms: 13.65, sampleCount: 300 }];
  fs.writeFileSync(pDevPath, JSON.stringify(pDev, null, 2));
  const badDevPack = spawnSync(process.execPath, [path.join(root, "engine", "build-pack.mjs"), workDev, "--out", path.join(tmp, "bad-dev-pack")], { encoding: "utf8" });
  ok(badDevPack.status === 1 && /must name a raw CSV trace/.test(badDevPack.stderr), "build-pack refuses extra device without raw trace or frameMs: " + badDevPack.stderr);

  // Extra device row with mismatched p95Ms vs raw trace CSV must be refused by build-pack.mjs
  const workDevMismatch = path.join(tmp, "intake-dev-mismatch");
  fs.cpSync(example, workDevMismatch, { recursive: true });
  const pDevMPath = path.join(workDevMismatch, "performance.json");
  const pDevM = JSON.parse(fs.readFileSync(pDevMPath, "utf8"));
  pDevM.deviceProfiles[0].p95Ms = 5.0;
  fs.writeFileSync(pDevMPath, JSON.stringify(pDevM, null, 2));
  const badDevMPack = spawnSync(process.execPath, [path.join(root, "engine", "build-pack.mjs"), workDevMismatch, "--out", path.join(tmp, "bad-dev-m-pack")], { encoding: "utf8" });
  ok(badDevMPack.status === 1 && /does not match p95 of raw frames/.test(badDevMPack.stderr), "build-pack refuses extra device whose p95Ms disagrees with raw trace: " + badDevMPack.stderr);

  // Extra device row with mismatched sampleCount vs raw trace CSV must be refused by build-pack.mjs
  const workDevCount = path.join(tmp, "intake-dev-count");
  fs.cpSync(example, workDevCount, { recursive: true });
  const pDevCPath = path.join(workDevCount, "performance.json");
  const pDevC = JSON.parse(fs.readFileSync(pDevCPath, "utf8"));
  pDevC.deviceProfiles[0].sampleCount = 999;
  fs.writeFileSync(pDevCPath, JSON.stringify(pDevC, null, 2));
  const badDevCPack = spawnSync(process.execPath, [path.join(root, "engine", "build-pack.mjs"), workDevCount, "--out", path.join(tmp, "bad-dev-c-pack")], { encoding: "utf8" });
  ok(badDevCPack.status === 1 && /sampleCount/.test(badDevCPack.stderr), "build-pack refuses extra device whose sampleCount disagrees with raw trace: " + badDevCPack.stderr);

  // null JSON in profile.json gives a clean one-line error, not a raw TypeError; bare --trace exits 2
  const workNull = path.join(tmp, "intake-null");
  fs.mkdirSync(workNull, { recursive: true });
  fs.writeFileSync(path.join(workNull, "profile.json"), "null\n");
  const nullRun = spawnSync(process.execPath, [path.join(root, "engine", "check-intake.mjs"), workNull], { encoding: "utf8" });
  ok(nullRun.status === 1 && /must contain a JSON object/.test(nullRun.stderr) && !/TypeError/.test(nullRun.stderr), "check-intake rejects null JSON cleanly: " + nullRun.stderr);
  const bareTrace = spawnSync(process.execPath, [path.join(root, "engine", "prepare-intake.mjs"), example, "--trace"], { encoding: "utf8" });
  ok(bareTrace.status === 2 && /--trace needs a CSV file path/.test(bareTrace.stderr), "prepare-intake rejects bare --trace with exit 2: " + bareTrace.stderr);

  // Real pack stamp mode is refused because intake checks are required
  const stampDir = path.join(tmp, "stamp-real");
  fs.mkdirSync(stampDir, { recursive: true });
  const goodCopy = JSON.parse(fs.readFileSync(path.join(root, "fixtures", "good-pack.json"), "utf8"));
  goodCopy.synthetic = false;
  fs.writeFileSync(path.join(stampDir, "pack.json"), JSON.stringify(goodCopy, null, 2));
  const stampRes = spawnSync(process.execPath, [path.join(root, "engine", "build-pack.mjs"), path.join(stampDir, "pack.json"), "--out", path.join(tmp, "stamped-out")], { encoding: "utf8" });
  ok(stampRes.status === 1 && /cannot be stamped/.test(stampRes.stderr), "build-pack refuses stamping a real pack: " + stampRes.stderr);

  const failPackDir = path.join(tmp, "fail-pack");
  const b = spawnSync(process.execPath, [path.join(root, "engine", "build-pack.mjs"), failingExample, "--out", failPackDir], { encoding: "utf8" });
  ok(b.status === 0, "example-failing-intake builds cleanly: " + b.stderr);
  const g = spawnSync(process.execPath, [path.join(root, "engine", "lens.mjs"), path.join(failPackDir, "pack.json")], { encoding: "utf8" });
  const rec = JSON.parse(g.stdout || "{}");
  const perf1 = rec.lines?.find((l) => l.id === "performance:1");
  ok(rec.verdict === "CONDITIONAL" && perf1?.level === 2 && rec.tickets?.some((t) => t.lineId === "performance:1"), "example-failing-intake fails performance:1 at level 2 and drafts a ticket");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", fails }));
process.exit(fails.length ? 1 : 0);
