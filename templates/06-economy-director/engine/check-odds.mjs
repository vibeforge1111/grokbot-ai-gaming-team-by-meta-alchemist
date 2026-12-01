#!/usr/bin/env node
// Multi-tier random-reward odds checker for Game Economy Director. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Verifies every tier in a drop/chest/pack table with Bonferroni multiple-comparison control
// (family-wise alpha 0.05 across all tiers) and relative 95% Wilson width against maxRewardRelativeWidth
// (supplied via --max-rel-width or --profile <profile.json>; never a silent default), and emits the
// worst failing tier (or rarest tier) in the shape randomRewards.json expects.
// Usage: node engine/check-odds.mjs <drop-table.json> (--max-rel-width <n> | --profile <profile.json>) [--out <randomRewards.json>]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { wilson } from "./lens-kit.mjs";

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
}

// Acklam's inverse standard normal CDF for upper-tail probability p in (0, 0.5).
export function zForTwoSidedAlpha(alpha) {
  const p = alpha / 2;
  if (!(p > 0 && p < 0.5)) throw new Error("alpha must be in (0, 1)");
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  const pLow = 0.02425;
  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  const q = p - 0.5;
  const r = q * q;
  return -(((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

export function checkOddsTable(table, maxRelWidth, { familyWiseAlpha = 0.05 } = {}) {
  const tiers = Array.isArray(table?.tiers) ? table.tiers : (Array.isArray(table) ? table : null);
  if (!tiers || !tiers.length) throw new Error("drop table needs a nonempty tiers array of { tier, configuredRate, rare, drops }");
  if (!Number.isFinite(maxRelWidth) || maxRelWidth <= 0) {
    throw new Error("maxRewardRelativeWidth is required and must be a positive number (pass --max-rel-width or --profile <profile.json>; never a silent default)");
  }
  const perTierAlpha = familyWiseAlpha / tiers.length;
  const z = tiers.length === 1 ? 1.96 : zForTwoSidedAlpha(perTierAlpha);
  const results = [];
  for (const row of tiers) {
    const name = String(row?.tier || "").trim();
    if (!name) throw new Error("every tier row needs a non-empty tier name");
    const { configuredRate, rare, drops } = row;
    if (!Number.isFinite(configuredRate) || configuredRate <= 0 || configuredRate > 1) throw new Error(`${name}: configuredRate must be in (0, 1]`);
    if (!Number.isSafeInteger(drops) || drops <= 0) throw new Error(`${name}: drops must be a positive integer`);
    if (!Number.isSafeInteger(rare) || rare < 0 || rare > drops) throw new Error(`${name}: rare must be an integer in 0..drops`);
    const [low95, high95] = wilson(rare, drops, 1.96);
    const [lowAdj, highAdj] = wilson(rare, drops, z);
    const width95 = high95 - low95;
    const relWidth = width95 / configuredRate;
    const containsConfigured = configuredRate >= lowAdj && configuredRate <= highAdj;
    const widthOk = relWidth <= maxRelWidth;
    const pass = containsConfigured && widthOk;
    results.push({
      tier: name,
      configuredRate,
      observedRate: Number((rare / drops).toFixed(6)),
      rare,
      drops,
      wilson95: [Number(low95.toFixed(6)), Number(high95.toFixed(6))],
      wilsonAdjusted: [Number(lowAdj.toFixed(6)), Number(highAdj.toFixed(6))],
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
    multipleComparison: tiers.length > 1 ? "bonferroni" : "none",
    familyWiseAlpha,
    perTierAlpha: Number(perTierAlpha.toFixed(6)),
    zScore: Number(z.toFixed(4)),
    maxRewardRelativeWidth: maxRelWidth,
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
  const file = args.find((a, i) => !a.startsWith("-") && !["--max-rel-width", "--profile", "--out"].includes(args[i - 1]));
  if (!file) {
    console.error("usage: node engine/check-odds.mjs <drop-table.json> (--max-rel-width <n> | --profile <profile.json>) [--out <randomRewards.json>]");
    process.exit(2);
  }
  try {
    let maxRel = val("--max-rel-width") !== null ? Number(val("--max-rel-width")) : undefined;
    if (maxRel === undefined) {
      const profileArg = val("--profile");
      const siblingProfile = path.join(path.dirname(path.resolve(file)), "profile.json");
      const profileFile = profileArg || (fs.existsSync(siblingProfile) ? siblingProfile : null);
      if (profileFile) {
        const prof = readJson(profileFile);
        maxRel = prof?.maxRewardRelativeWidth;
      }
    }
    if (maxRel === undefined) {
      throw new Error("missing maxRewardRelativeWidth: pass --max-rel-width <n> or --profile <profile.json> (no silent default)");
    }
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
