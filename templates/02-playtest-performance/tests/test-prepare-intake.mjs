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
