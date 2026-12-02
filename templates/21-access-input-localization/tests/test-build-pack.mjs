#!/usr/bin/env node
// Producer and rubric-behavior test for 21-access-input-localization. Created by @meta_alchemist (https://x.com/meta_alchemist).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { LENS } from "../engine/lens.mjs";
import { grade } from "../engine/lens-kit.mjs";

const dir = fileURLToPath(new URL("..", import.meta.url));
const buildPack = path.join(dir, "engine/build-pack.mjs");
const lensBin = path.join(dir, "engine/lens.mjs");
const intakeSrc = path.join(dir, "fixtures/example-intake");
const good = JSON.parse(fs.readFileSync(path.join(dir, "fixtures/good-pack.json"), "utf8"));

const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gbf-21-test-"));

try {
  // 1. Synthetic example-intake round-trip -> PASS 100
  const outDir = path.join(tmp, "pack-example");
  execFileSync(process.execPath, [buildPack, intakeSrc, "--out", outDir], { stdio: "pipe" });
  const raw = execFileSync(process.execPath, [lensBin, path.join(outDir, "pack.json")], { encoding: "utf8" });
  const rec = JSON.parse(raw);
  ok(rec.verdict === "PASS" && rec.grade === 100, `example-intake round-trip expected PASS 100, got ${rec.verdict} ${rec.grade}`);

  // 2. Real intake missing an evidence file -> build-pack refuses non-zero naming the artifact
  const realIntake = path.join(tmp, "real-intake");
  fs.cpSync(intakeSrc, realIntake, { recursive: true });
  const profPath = path.join(realIntake, "profile.json");
  const prof = JSON.parse(fs.readFileSync(profPath, "utf8"));
  prof.synthetic = false;
  fs.writeFileSync(profPath, JSON.stringify(prof, null, 2));
  fs.rmSync(path.join(realIntake, "captures/art-flash.json"));
  let refused = false;
  let errOut = "";
  try {
    execFileSync(process.execPath, [buildPack, realIntake, "--out", path.join(tmp, "real-out")], { stdio: "pipe", encoding: "utf8" });
  } catch (e) {
    refused = e.status !== 0;
    errOut = `${e.stdout || ""}\n${e.stderr || ""}`;
  }
  ok(refused && errOut.includes("art-flash"), `missing real evidence file must be refused naming art-flash; refused=${refused}, out=${errOut.trim()}`);

  // 3. Untested device on input:1 -> U with NO ticket; tested failure -> level 0 with ticket
  const untested = structuredClone(good);
  untested.metrics.journey.devicesTested = ["gamepad", "keyboard-mouse"];
  untested.metrics.journey.devicesPassed = ["gamepad", "keyboard-mouse"];
  const rUntested = grade(LENS, untested);
  const lUntested = rUntested.lines.find((l) => l.id === "input:1");
  const tUntested = (rUntested.tickets || []).filter((t) => t.lineId === "input:1");
  ok(lUntested?.level === "U" && tUntested.length === 0, `untested device must give input:1 U and 0 tickets, got level=${lUntested?.level} tickets=${tUntested.length}`);

  const testedFail = structuredClone(good);
  testedFail.metrics.journey.devicesPassed = ["gamepad", "keyboard-mouse"];
  const rFail = grade(LENS, testedFail);
  const lFail = rFail.lines.find((l) => l.id === "input:1");
  const tFail = (rFail.tickets || []).filter((t) => t.lineId === "input:1");
  ok(lFail?.level === 0 && tFail.length > 0, `tested failing device must give input:1 level 0 with ticket, got level=${lFail?.level} tickets=${tFail.length}`);

  // 4. Negative flash rate -> motion-and-flash-comfort:2 U, verdict CONDITIONAL, unmeasuredBlockers has flash-safety
  const negFlash = structuredClone(good);
  negFlash.metrics.flash.maxFlashesPerSecond = -1;
  const rNegFlash = grade(LENS, negFlash);
  const lNegFlash = rNegFlash.lines.find((l) => l.id === "motion-and-flash-comfort:2");
  const unmeasIds = rNegFlash.unmeasuredBlockers || [];
  ok(lNegFlash?.level === "U" && rNegFlash.verdict === "CONDITIONAL" && unmeasIds.includes("flash-safety"),
    `negative maxFlashesPerSecond must give U + CONDITIONAL + flash-safety in unmeasuredBlockers, got level=${lNegFlash?.level} verdict=${rNegFlash.verdict} unmeasuredBlockers=${JSON.stringify(unmeasIds)}`);

  // 5. Truncation in localeCaptures receipt -> level 0
  const trunc = structuredClone(good);
  trunc.receipts.localeCaptures[0].truncations = 1;
  const rTrunc = grade(LENS, trunc);
  const lTrunc = rTrunc.lines.find((l) => l.id === "localization-readiness:2");
  ok(lTrunc?.level === 0, `localeCaptures truncation must drop localization-readiness:2 to level 0, got ${lTrunc?.level}`);

  // 6. Ramped 60 fps luminance flashes (5 Hz, 6-frame smooth ramp, 0.08/frame step) -> BLOCKED grade 0
  const rampCycleHigh = [0.1, 0.18, 0.26, 0.34, 0.42, 0.5, 0.42, 0.34, 0.26, 0.18, 0.1, 0.1];
  const rampHigh = structuredClone(good);
  rampHigh.metrics.flash.fps = 60;
  rampHigh.metrics.flash.luminanceSeries = Array.from({ length: 5 }, () => rampCycleHigh).flat();
  const rRampHigh = grade(LENS, rampHigh);
  const lRampHigh = rRampHigh.lines.find((l) => l.id === "motion-and-flash-comfort:2");
  const blockedIds = (rRampHigh.blocking || []).map((b) => b.id);
  ok(
    lRampHigh?.level === 0 && rRampHigh.verdict === "BLOCKED" && rRampHigh.grade === 0 && blockedIds.includes("luminance-flash-safety"),
    `5 Hz 60 fps ramped flash must give level 0, BLOCKED, grade 0 and luminance-flash-safety; got level=${lRampHigh?.level} verdict=${rRampHigh.verdict} grade=${rRampHigh.grade} blocking=${JSON.stringify(blockedIds)}`
  );

  // 7. Ramped 60 fps luminance flashes within limit (2 Hz, 3-frame ramp, 0.06/frame step) -> PASS 100
  const rampCycleSafe = [0.1, 0.16, 0.22, 0.28, 0.22, 0.16, 0.1, ...Array(23).fill(0.1)];
  const rampSafe = structuredClone(good);
  rampSafe.metrics.flash.fps = 60;
  rampSafe.metrics.flash.luminanceSeries = Array.from({ length: 2 }, () => rampCycleSafe).flat();
  const rRampSafe = grade(LENS, rampSafe);
  const lRampSafe = rRampSafe.lines.find((l) => l.id === "motion-and-flash-comfort:2");
  ok(
    lRampSafe?.level === 4 && rRampSafe.verdict === "PASS" && rRampSafe.grade === 100 && (rRampSafe.blocking || []).length === 0,
    `2 Hz 60 fps ramped flash must pass at level 4 with PASS 100 and no blockers; got level=${lRampSafe?.level} verdict=${rRampSafe.verdict} grade=${rRampSafe.grade} blocking=${JSON.stringify(rRampSafe.blocking)}`
  );
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", checks: 8, fails }));
process.exit(fails.length ? 1 : 0);
