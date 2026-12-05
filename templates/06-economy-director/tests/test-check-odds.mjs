#!/usr/bin/env node
// Tests for engine/check-odds.mjs and engine/check-intake.mjs. Created by @meta_alchemist (https://x.com/meta_alchemist).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { checkOddsTable, zForTwoSidedAlpha } from "../engine/check-odds.mjs";
import { checkIntake } from "../engine/check-intake.mjs";
import { LENS } from "../engine/lens.mjs";
import { grade } from "../engine/lens-kit.mjs";
import { buildPack } from "../engine/build-pack.mjs";

const root = path.resolve(new URL("..", import.meta.url).pathname);
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };

const good = checkOddsTable({
  tiers: [
    { tier: "common", configuredRate: 0.70, rare: 14012, drops: 20000 },
    { tier: "uncommon", configuredRate: 0.25, rare: 4990, drops: 20000 },
    { tier: "rare", configuredRate: 0.05, rare: 998, drops: 20000 },
  ],
}, 0.25);
ok(good.status === "PASS" && good.selectedForPack.tier === "rare" && good.multipleComparison === "bonferroni" && good.zScore > 2.3 && good.selectedForPack.tiersChecked === 3, "passing 3-tier table selects rarest tier with Bonferroni control and tiersChecked");

const badTier = checkOddsTable({
  tiers: [
    { tier: "common", configuredRate: 0.70, rare: 14000, drops: 20000 },
    { tier: "epic", configuredRate: 0.05, rare: 0, drops: 1000 },
  ],
}, 0.25);
ok(badTier.status === "FAIL" && badTier.failingTiers.includes("epic") && badTier.selectedForPack.rare === 0, "0%-drop broken tier is flagged and selected without divide-by-zero");

// Bonferroni control: in a 10-tier table, a 2.1-sigma noise fluctuation passes family-wise alpha 0.05 (z ~ 2.81) instead of false-failing at z = 1.96
const z10 = zForTwoSidedAlpha(0.05 / 10);
ok(Math.abs(z10 - 2.807) < 0.01, "zForTwoSidedAlpha(0.005) is ~2.807, got " + z10);
const tenTiers = Array.from({ length: 10 }, (_, i) => ({
  tier: `tier-${i + 1}`,
  configuredRate: 0.10,
  rare: i === 0 ? 1063 : 1000, // ~2.1 sigma from 1000 (sd = 30)
  drops: 10000,
}));
const tenRes = checkOddsTable({ tiers: tenTiers }, 0.25);
ok(tenRes.status === "PASS" && tenRes.zScore > 2.8, "10-tier table controls family-wise error rate with Bonferroni z");

// End-to-end alignment: a 3-tier Bonferroni PASS from check-odds.mjs (where unadjusted z=1.96 would false-fail) also grades level 4 in lens.mjs
const threeTierEdge = checkOddsTable({
  tiers: [
    { tier: "common", configuredRate: 0.70, rare: 1395, drops: 2000 },
    { tier: "uncommon", configuredRate: 0.25, rare: 483, drops: 2000 },
    { tier: "epic", configuredRate: 0.05, rare: 122, drops: 2000 },
  ],
}, 0.45);
ok(threeTierEdge.status === "PASS", "3-tier edge table passes check-odds with maxRewardRelativeWidth 0.45");
const goodPack = JSON.parse(fs.readFileSync(path.join(root, "fixtures", "good-pack.json"), "utf8"));
const bonfPack = JSON.parse(JSON.stringify(goodPack));
bonfPack.profile.maxRewardRelativeWidth = 0.45;
const { tier: _t, ...packRR } = threeTierEdge.selectedForPack;
bonfPack.metrics.randomRewards = { artifact: "art-randomRewards", ...packRR };
const bonfRec = grade(LENS, bonfPack);
const bonfLine = bonfRec.lines.find((l) => l.id === "loot-access:1");
ok(bonfLine?.level === 4 && bonfRec.verdict === "PASS", "3-tier Bonferroni PASS from check-odds grades level 4 in lens.mjs, got level " + bonfLine?.level);

// Negative paidPowerItems grades U on paid-advantage growth check
const negPaidPack = JSON.parse(JSON.stringify(goodPack));
negPaidPack.metrics.paidEdge.paidPowerItems = -1;
const negPaidRec = grade(LENS, negPaidPack);
ok(negPaidRec.checks.find((c) => c.id === "paid-advantage")?.level === "U", "negative paidEdge.paidPowerItems grades U");

// No silent default threshold: omitting maxRelWidth throws and CLI exits 1
let threwNoThresh = false;
try { checkOddsTable({ tiers: [{ tier: "rare", configuredRate: 0.05, rare: 1000, drops: 20000 }] }); } catch { threwNoThresh = true; }
ok(threwNoThresh, "checkOddsTable refuses omitted maxRelWidth (no silent default)");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "odds-test-"));
try {
  const dropFile = path.join(tmp, "drops.json");
  fs.writeFileSync(dropFile, JSON.stringify({ tiers: [{ tier: "rare", configuredRate: 0.05, rare: 1000, drops: 20000 }] }));
  const noFlag = spawnSync(process.execPath, [path.join(root, "engine", "check-odds.mjs"), dropFile], { encoding: "utf8" });
  ok(noFlag.status === 1 && /no silent default/.test(noFlag.stderr), "CLI refuses missing --max-rel-width and missing profile.json: " + noFlag.stderr);

  // Bare flags exit 2 cleanly
  for (const badArgs of [[dropFile, "--max-rel-width", "0.25", "--out"], [dropFile, "--profile"], [dropFile, "--max-rel-width", "--out", "x.json"]]) {
    const r = spawnSync(process.execPath, [path.join(root, "engine", "check-odds.mjs"), ...badArgs], { encoding: "utf8" });
    ok(r.status === 2, `CLI exits 2 on bare flag ${badArgs.join(" ")}, got ${r.status}`);
  }

  // Null JSON refused cleanly
  const nullFile = path.join(tmp, "null.json");
  fs.writeFileSync(nullFile, "null");
  const nullRes = spawnSync(process.execPath, [path.join(root, "engine", "check-odds.mjs"), nullFile, "--max-rel-width", "0.25"], { encoding: "utf8" });
  ok(nullRes.status === 1 && /object or array/.test(nullRes.stderr), "CLI refuses null JSON cleanly: " + nullRes.stderr);

  const profFile = path.join(tmp, "profile.json");
  fs.writeFileSync(profFile, JSON.stringify({ maxRewardRelativeWidth: 0.25 }));
  const withProf = spawnSync(process.execPath, [path.join(root, "engine", "check-odds.mjs"), dropFile, "--profile", profFile], { encoding: "utf8" });
  ok(withProf.status === 0, "CLI reads maxRewardRelativeWidth from --profile: " + withProf.stderr);

  // check-intake.mjs tests on copies of example-store-intake
  const storeSrc = path.join(root, "fixtures", "example-store-intake");
  ok(checkIntake(storeSrc).status === "PASS", "checkIntake passes example-store-intake");

  // Tampered entitlementDrills: observed: 2, expected: 0, discrepancy: 0 MUST be refused before packing
  const badDrillDir = path.join(tmp, "bad-drill");
  fs.cpSync(storeSrc, badDrillDir, { recursive: true });
  const recPath = path.join(badDrillDir, "case-receipts.json");
  const recObj = JSON.parse(fs.readFileSync(recPath, "utf8"));
  recObj.entitlementDrills[0].observed = 2;
  recObj.entitlementDrills[0].expected = 0;
  recObj.entitlementDrills[0].discrepancy = 0;
  fs.writeFileSync(recPath, JSON.stringify(recObj, null, 2));
  const drillRes = checkIntake(badDrillDir);
  ok(drillRes.status === "FAIL" && drillRes.issues.some((i) => /discrepancy/.test(i)), "checkIntake refuses zeroed discrepancy on entitlementDrills mismatch");

  // Tampered adjustedLow or inflated tiersChecked MUST be refused
  const badBonfDir = path.join(tmp, "bad-bonf");
  fs.cpSync(storeSrc, badBonfDir, { recursive: true });
  const rrPath = path.join(badBonfDir, "randomRewards.json");
  const rrObj = JSON.parse(fs.readFileSync(rrPath, "utf8"));
  rrObj.adjustedLow = 0.01;
  fs.writeFileSync(rrPath, JSON.stringify(rrObj, null, 2));
  const bonfBad = checkIntake(badBonfDir);
  ok(bonfBad.status === "FAIL" && bonfBad.issues.some((i) => /adjustedLow/.test(i)), "checkIntake refuses tampered adjustedLow");

  // Tampered measuredAssumptions MUST be refused
  const badProgDir = path.join(tmp, "bad-prog");
  fs.cpSync(storeSrc, badProgDir, { recursive: true });
  const progPath = path.join(badProgDir, "progression.json");
  const progObj = JSON.parse(fs.readFileSync(progPath, "utf8"));
  progObj.measuredAssumptions = 2;
  fs.writeFileSync(progPath, JSON.stringify(progObj, null, 2));
  const progBad = checkIntake(badProgDir);
  ok(progBad.status === "FAIL" && progBad.issues.some((i) => /measuredAssumptions/.test(i)), "checkIntake refuses wrong measuredAssumptions count");

  // Balance trace mismatch MUST be refused
  const badBalDir = path.join(tmp, "bad-bal");
  fs.cpSync(storeSrc, badBalDir, { recursive: true });
  const balPath = path.join(badBalDir, "balance.json");
  const balObj = JSON.parse(fs.readFileSync(balPath, "utf8"));
  balObj.operations = 99;
  fs.writeFileSync(balPath, JSON.stringify(balObj, null, 2));
  const balBad = checkIntake(badBalDir);
  ok(balBad.status === "FAIL" && balBad.issues.some((i) => /operations/.test(i)), "checkIntake refuses balance.json/trace mismatch");

  // Null profile.json refused cleanly (no TypeError)
  const nullIntakeDir = path.join(tmp, "null-intake");
  fs.mkdirSync(nullIntakeDir, { recursive: true });
  fs.writeFileSync(path.join(nullIntakeDir, "profile.json"), "null");
  const nullIntakeRes = checkIntake(nullIntakeDir);
  ok(nullIntakeRes.status === "FAIL" && nullIntakeRes.issues.some((i) => /JSON object/.test(i)), "checkIntake refuses null profile.json cleanly");

  // Full buildPack + grade on example-store-intake
  const storeBuilt = buildPack(storeSrc);
  const storeGrade = grade(LENS, storeBuilt);
  ok(storeGrade.verdict === "PASS" && storeGrade.grade === 100 && storeGrade.coverage === 1, "example-store-intake builds and grades PASS 100");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", fails }));
process.exit(fails.length ? 1 : 0);
