#!/usr/bin/env node
// Tests for engine/check-odds.mjs. Created by @meta_alchemist (https://x.com/meta_alchemist).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { checkOddsTable, zForTwoSidedAlpha } from "../engine/check-odds.mjs";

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
ok(good.status === "PASS" && good.selectedForPack.tier === "rare" && good.multipleComparison === "bonferroni" && good.zScore > 2.3, "passing 3-tier table selects rarest tier with Bonferroni control");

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

  const profFile = path.join(tmp, "profile.json");
  fs.writeFileSync(profFile, JSON.stringify({ maxRewardRelativeWidth: 0.25 }));
  const withProf = spawnSync(process.execPath, [path.join(root, "engine", "check-odds.mjs"), dropFile, "--profile", profFile], { encoding: "utf8" });
  ok(withProf.status === 0, "CLI reads maxRewardRelativeWidth from --profile: " + withProf.stderr);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", fails }));
process.exit(fails.length ? 1 : 0);
