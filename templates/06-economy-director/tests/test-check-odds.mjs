#!/usr/bin/env node
// Tests for engine/check-odds.mjs. Created by @meta_alchemist (https://x.com/meta_alchemist).
import { checkOddsTable } from "../engine/check-odds.mjs";

const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };

const good = checkOddsTable({
  tiers: [
    { tier: "common", configuredRate: 0.70, rare: 14012, drops: 20000 },
    { tier: "uncommon", configuredRate: 0.25, rare: 4990, drops: 20000 },
    { tier: "rare", configuredRate: 0.05, rare: 998, drops: 20000 },
  ],
}, 0.25);
ok(good.status === "PASS" && good.selectedForPack.tier === "rare", "passing 3-tier table selects rarest tier");

const badTier = checkOddsTable({
  tiers: [
    { tier: "common", configuredRate: 0.70, rare: 14000, drops: 20000 },
    { tier: "epic", configuredRate: 0.05, rare: 0, drops: 1000 },
  ],
}, 0.25);
ok(badTier.status === "FAIL" && badTier.failingTiers.includes("epic") && badTier.selectedForPack.rare === 0, "0%-drop broken tier is flagged and selected without divide-by-zero");

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", fails }));
process.exit(fails.length ? 1 : 0);
