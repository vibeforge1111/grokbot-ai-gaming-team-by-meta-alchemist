#!/usr/bin/env node
// Tests for engine/check-clips.mjs. Created by @meta_alchemist (https://x.com/meta_alchemist).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { checkClipList } from "../engine/check-clips.mjs";
import { checkIntake } from "../engine/check-intake.mjs";

const root = path.resolve(new URL("..", import.meta.url).pathname);
const clipList = JSON.parse(fs.readFileSync(path.join(root, "fixtures", "clip-list.example.json"), "utf8"));
const intake = path.join(root, "fixtures", "example-intake");
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };

const clean = checkClipList(clipList, { intakeDir: intake });
ok(clean.status === "PASS" && clean.derived.overlaps === 0 && clean.derived.clipListValid === true, "example clip-list and example-intake pass: " + JSON.stringify(clean));

// Overlap contradiction test (c1 10-20s and c2 18-26s on same source while timing.overlaps is 0)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "clip-check-"));
try {
  fs.cpSync(intake, tmp, { recursive: true });
  const overlapList = JSON.parse(JSON.stringify(clipList));
  overlapList.items[0] = { ...overlapList.items[0], source: "recordings/match-a.mp4", start: 10, trigger: 13, end: 20 };
  overlapList.items[1] = { ...overlapList.items[1], source: "recordings/match-a.mp4", start: 18, trigger: 21, end: 26 };
  const caughtOverlap = checkClipList(overlapList, { intakeDir: tmp });
  ok(caughtOverlap.status === "FAIL" && caughtOverlap.derived.overlaps === 1 && caughtOverlap.mismatches.some((m) => m.includes("overlaps")), "overlapping clips caught against hand-typed timing.overlaps=0");

  // --write derives overlaps=1 directly
  const written = checkClipList(overlapList, { intakeDir: tmp, write: true });
  const timingAfter = JSON.parse(fs.readFileSync(path.join(tmp, "timing.json"), "utf8"));
  ok(written.status === "PASS" && timingAfter.overlaps === 1, "--write updates timing.json overlaps to 1");

  // Invalid timecode (start >= end)
  const badTime = JSON.parse(JSON.stringify(clipList));
  badTime.items[0].end = badTime.items[0].start;
  const caughtTime = checkClipList(badTime);
  ok(caughtTime.status === "FAIL" && caughtTime.derived.clipListValid === false, "start >= end marks clipListValid false");

  // PII handle in metadata
  const piiList = JSON.parse(JSON.stringify(clipList));
  piiList.items[0].reason = "Clutch play by " + ["@", "example_handle"].join("") + " in final round.";
  const caughtPii = checkClipList(piiList);
  ok(caughtPii.derived.playerNamesInMetadata === 1 && caughtPii.piiHits.length === 1, "handle in reason is flagged in playerNamesInMetadata");

  // --write preserves a higher by-eye playerNamesInMetadata count (never erases bare gamertag counts)
  const safetyPath = path.join(tmp, "safety.json");
  const safetyBefore = JSON.parse(fs.readFileSync(safetyPath, "utf8"));
  safetyBefore.playerNamesInMetadata = 2;
  fs.writeFileSync(safetyPath, JSON.stringify(safetyBefore, null, 2));
  const preserved = checkClipList(clipList, { intakeDir: tmp, write: true });
  const safetyAfter = JSON.parse(fs.readFileSync(safetyPath, "utf8"));
  ok(preserved.status === "PASS" && safetyAfter.playerNamesInMetadata === 2, "--write preserves higher by-eye playerNamesInMetadata count");

  // Verify mode catches detection.json moments and clipsWithReason mismatches
  const detPath = path.join(tmp, "detection.json");
  const detBefore = JSON.parse(fs.readFileSync(detPath, "utf8"));
  detBefore.moments = 999;
  detBefore.clipsWithReason = 999;
  fs.writeFileSync(detPath, JSON.stringify(detBefore, null, 2));
  const caughtDet = checkClipList(clipList, { intakeDir: tmp });
  ok(caughtDet.status === "FAIL" && caughtDet.mismatches.some((m) => m.includes("detection.json moments")) && caughtDet.mismatches.some((m) => m.includes("detection.json clipsWithReason")), "verify mode catches detection.json mismatches");

  // Omitted safety.playerNamesInMetadata must fail even when clip list has PII hit
  const piiSafetyDir = path.join(tmp, "pii-omitted");
  fs.cpSync(intake, piiSafetyDir, { recursive: true });
  const sOmit = JSON.parse(fs.readFileSync(path.join(piiSafetyDir, "safety.json"), "utf8"));
  delete sOmit.playerNamesInMetadata;
  fs.writeFileSync(path.join(piiSafetyDir, "safety.json"), JSON.stringify(sOmit, null, 2));
  const caughtOmit = checkClipList(piiList, { intakeDir: piiSafetyDir });
  ok(caughtOmit.status === "FAIL" && caughtOmit.mismatches.some((m) => m.includes("playerNamesInMetadata")), "omitted safety.playerNamesInMetadata fails verify mode");

  // build-pack.mjs automatically runs engine/check-intake.mjs and refuses timing.json mismatches
  const badBuildDir = path.join(tmp, "bad-build-intake");
  fs.cpSync(intake, badBuildDir, { recursive: true });
  const badTiming = JSON.parse(fs.readFileSync(path.join(badBuildDir, "timing.json"), "utf8"));
  badTiming.overlaps = 9;
  fs.writeFileSync(path.join(badBuildDir, "timing.json"), JSON.stringify(badTiming, null, 2));
  const badBuild = spawnSync(process.execPath, [path.join(root, "engine", "build-pack.mjs"), badBuildDir, "--out", path.join(tmp, "bad-pack-out")], { encoding: "utf8" });
  ok(badBuild.status === 1 && /overlaps/.test(badBuild.stderr), "build-pack refuses mismatched timing.json via check-intake.mjs: " + badBuild.stderr);

  // checkIntake passes cleanly on example-intake
  const intakeOk = checkIntake(intake);
  ok(intakeOk.status === "PASS", "checkIntake passes on example-intake: " + JSON.stringify(intakeOk));

  // Bare --intake exits 2; --write on empty dir fails
  const bareIntake = spawnSync(process.execPath, [path.join(root, "engine", "check-clips.mjs"), path.join(root, "fixtures", "clip-list.example.json"), "--intake"], { encoding: "utf8" });
  ok(bareIntake.status === 2 && /--intake needs/.test(bareIntake.stderr), "bare --intake exits 2: " + bareIntake.stderr);
  const emptyDir = path.join(tmp, "empty-intake");
  fs.mkdirSync(emptyDir, { recursive: true });
  const emptyWrite = checkClipList(clipList, { intakeDir: emptyDir, write: true });
  ok(emptyWrite.status === "FAIL" && emptyWrite.mismatches.some((m) => m.includes("updated 0 group files")), "--write fails when 0 group files exist");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", fails }));
process.exit(fails.length ? 1 : 0);
