#!/usr/bin/env node
// Multi-tier random-reward odds checker for Game Economy Director. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Verifies every tier in a drop/chest/pack table against its 95% Wilson interval and relative width,
// and emits the worst failing tier (or rarest tier) in the shape randomRewards.json expects.
// Usage: node engine/check-odds.mjs <drop-table.json> [--max-rel-width <n>] [--out <randomRewards.json>]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { wilson } from "./lens-kit.mjs";

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
}

export function checkOddsTable(table, maxRelWidth = 0.25) {
  const tiers = Array.isArray(table?.tiers) ? table.tiers : (Array.isArray(table) ? table : null);
  if (!tiers || !tiers.length) throw new Error("drop table needs a nonempty tiers array of { tier, configuredRate, rare, drops }");
  if (!Number.isFinite(maxRelWidth) || maxRelWidth <= 0) throw new Error("maxRelWidth must be a positive number");
  const results = [];
  for (const row of tiers) {
    const name = String(row?.tier || "").trim();
    if (!name) throw new Error("every tier row needs a non-empty tier name");
    const { configuredRate, rare, drops } = row;
    if (!Number.isFinite(configuredRate) || configuredRate <= 0 || configuredRate > 1) throw new Error(`${name}: configuredRate must be in (0, 1]`);
    if (!Number.isSafeInteger(drops) || drops <= 0) throw new Error(`${name}: drops must be a positive integer`);
    if (!Number.isSafeInteger(rare) || rare < 0 || rare > drops) throw new Error(`${name}: rare must be an integer in 0..drops`);
    const [low, high] = wilson(rare, drops);
    const width = high - low;
    const relWidth = width / configuredRate;
    const containsConfigured = configuredRate >= low && configuredRate <= high;
    const widthOk = relWidth <= maxRelWidth;
    const pass = containsConfigured && widthOk;
    results.push({
      tier: name,
      configuredRate,
      observedRate: Number((rare / drops).toFixed(6)),
      rare,
      drops,
      wilson95: [Number(low.toFixed(6)), Number(high.toFixed(6))],
      relativeWidth: Number(relWidth.toFixed(4)),
      containsConfigured,
      widthOk,
      pass,
    });
  }
  // Pick the most severe failing tier (odds mismatch first, then widest relative width, else rarest tier)
  const sorted = results.slice().sort((a, b) => {
    if (a.containsConfigured !== b.containsConfigured) return a.containsConfigured ? 1 : -1;
    if (a.widthOk !== b.widthOk) return a.widthOk ? 1 : -1;
    if (!a.pass && !b.pass) return b.relativeWidth - a.relativeWidth;
    return a.configuredRate - b.configuredRate;
  });
  const worst = sorted[0];
  const failing = results.filter((r) => !r.pass);
  return {
    status: failing.length ? "FAIL" : "PASS",
    tiersChecked: results.length,
    failingTiers: failing.map((r) => r.tier),
    selectedForPack: {
      tier: worst.tier,
      drops: worst.drops,
      rare: worst.rare,
      configuredRate: worst.configuredRate,
      intervalsReported: true,
    },
    results,
  };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const val = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : null);
  const file = args.find((a, i) => !a.startsWith("-") && !["--max-rel-width", "--out"].includes(args[i - 1]));
  if (!file) {
    console.error("usage: node engine/check-odds.mjs <drop-table.json> [--max-rel-width <n>] [--out <randomRewards.json>]");
    process.exit(2);
  }
  try {
    const maxRel = val("--max-rel-width") ? Number(val("--max-rel-width")) : 0.25;
    const res = checkOddsTable(readJson(file), maxRel);
    const out = val("--out");
    if (out) {
      const { tier: _t, ...packFields } = res.selectedForPack;
      fs.writeFileSync(out, JSON.stringify(packFields, null, 2) + "\n");
    }
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-odds: ${err.message}`);
    process.exit(1);
  }
}
