---
name: resource-sources-and-sinks-model
description: "Start here for any game where players earn and spend something: list every source (where a resource comes from) and sink (where it goes), model balances over time, and find stuck players, unreachable goals and double-counted rewards."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-06-game-economy-director v1.8.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Model resource sources and sinks

Start here for any game that has something players earn and spend: coins, wood, energy, lives, cards, crafting materials, keys or experience. A source adds a resource (a harvest, a quest reward, a level clear, a daily gift). A sink removes it (a purchase from a shop in the game, an upgrade, upkeep, repair, decay, a crafting cost). A transfer moves it between players or between resources without creating or destroying any.

## Method

1. Pick the unit (coins, wood, lives), the time step (a turn, a day in the game, a play session) and what carries over between sessions.
2. List every source and sink with its trigger, amount and who can use it. List transfers (trading, gifting, converting duplicates into crafting dust) separately.
3. For each step, closing balance = opening balance + inflows - outflows. Run low, typical and heavy play. Use measured activity from session logs where you have it, and label anything assumed.
4. Compare time to each goal, the share of players who get stuck and the balance at a few percentiles (for example the 10th, 50th and 90th) with the ranges the owner picked. Look at the low end, not only the average: a healthy total can hide players who cannot afford the next required step.
5. For each group of players and period, divide permanent outflow by generated inflow to see how much of the resource leaves the game. If nothing came in, the ratio is undefined: say so, do not report zero. Record the per-cohort ratios in `flow.sinkToSourceRatio` (scored on `progression:1` against the profile's `sinkToSourceBand`).
6. Change one assumption at a time and rerun.
7. Add two negative fixtures and confirm the output catches them: a zero-income player (an unreachable goal must show up) and a reward granted twice for one claim (a duplicate grant must show up).
8. Optional team inputs under `.grokbot-team/artifacts/`:
   - `cohort-report`: use measured daily play minutes and retention curves for `progression.assumptionsStated` and cohort activity weights.
   - `loop-report`: check whether the core loop's session cadence matches the earn-and-spend schedule.
   - `entitlement-ledger`: cross-check refund and prize grant counts against `balance.mismatches` and `rewards.duplicateGrantsByPath`.
   - `tracker-export`: avoid duplicating already-filed economy tickets and flag regressions on closed ones.
   - `change-list`: tie source, sink or reachability shifts to the exact config changes in this build.

## Short examples (synthetic, for illustration only)

- Farming or life sim: crop sales and foraging are sources; seeds, tool upgrades and house expansions are sinks; energy refills each morning up to a cap.
- City builder: taxes per citizen are a source; building upkeep is a sink; a bridge needed to unlock the next district is a required goal.
- Card game: packs earned from wins are a source; duplicates convert into crafting dust (a transfer); crafting a chosen card is a sink.
- Mobile puzzle game with boosters: coins per cleared level are a source; boosters and extra moves bought with coins are sinks; lives refill over time.
- Free game with no store: every resource is earned, and the model still finds stuck players and runaway hoards.
- Narrative adventure: keys and quest items are resources; spending the only key on the wrong door would make the story impossible to finish.

## What to put in the pack

- `progression` and `flow`: `progression.assumptionsStated` (at least `profile.minAssumptions` objects, each with `name`, `value` and `source` set to `measured` or `assumed`, for example `{"name": "daily-minutes", "value": "25 min/day", "source": "measured"}`; bare label strings fail at level 0), `progression.measuredAssumptions` (exact count of entries whose `source` is `"measured"`; verified by `engine/check-intake.mjs`, and `>= 1` is required for level 4 so an all-assumed model caps at level 3), `progression.stepDaysEstimate` (median days to reach the next step of progression, within `profile.maxProgressStepDays`), and `flow.sinkToSourceRatio` (array of permanent outflow divided by generated inflow per cohort and period, inside `profile.sinkToSourceBand`). For each approved case in `profile.cases.simulationRun`, add a row to `receipts.simulationRun` with the player group, seed, horizon, repetitions (at least `profile.minSimulationRuns`), config and the 95 percent confidence interval of the median (`lowDays`, `estimateDays == progression.stepDaysEstimate`, `highDays <= horizon`). Keep the 10th to 90th percentile spread of individual player outcomes in the simulation log and narrative so stuck players remain visible. Feeds `progression:1`.
- `reachability` (evidence kind `trace`): save the reachability walkthrough or trace log under `traces/` (for example `traces/reachability.txt`) and set `"artifact": "reachability"` in `reachability.json` (without a cited file in `traces/`, `loot-access:2` reads U), plus `requiredPaths` (goals every player must be able to reach) and `unreachable` (how many cannot be reached). Feeds `loot-access:2`. Works with or without random rewards.
- `randomRewards` (only if your game has random rewards such as drops, card packs, chests or random crop yields; leave out under `no-random-rewards`):
  - A **Wilson interval** is the 95 percent range of true drop rates consistent with the observed hits and total rolls (accurate even for rare or zero drops). The **relative 95 percent Wilson width** (`wilsonWidth(rare, drops) / configuredRate`) measures whether enough rolls were observed to judge a rare tier. **Bonferroni correction** widens each tier's interval when testing several tiers at once (family-wise alpha 0.05 across `tiersChecked` tiers) so a correctly configured multi-tier table does not fail one tier purely by chance.
  - Save the full drop table under `static/` (for example `static/drop-table.json`) with the shape `{"tiers": [{"tier": "common", "configuredRate": 0.70, "rare": 13980, "drops": 20000}, {"tier": "rare", "configuredRate": 0.05, "rare": 1062, "drops": 20000}]}` (synthetic example values), then run `node engine/check-odds.mjs <intake>/static/drop-table.json --profile <intake>/profile.json --artifact drop-table --out <intake>/randomRewards.json` (or pass `--max-rel-width <maxRewardRelativeWidth>`; embedded below; never uses a silent default threshold).
  - `check-odds.mjs` checks every tier with Bonferroni control and writes the worst failing (or rarest) tier to `randomRewards.json` with `drops`, `rare`, `configuredRate`, `intervalsReported`, `tiersChecked`, `adjustedLow` and `adjustedHigh`. `engine/check-intake.mjs` verifies `adjustedLow`, `adjustedHigh` and `tiersChecked` against the drop table before packing, and `engine/lens.mjs` checks `configuredRate` inside `[adjustedLow, adjustedHigh]` and relative 95 percent Wilson width within `profile.maxRewardRelativeWidth` (so a broken 0-drop table fails cleanly at level 1 instead of dividing by zero). Feeds `loot-access:1`.
- `rewards` (evidence kind `trace`): save the retry trace log under `traces/` (for example `traces/rewards-trace.txt`) and set `"artifact": "rewards-trace"` in `rewards.json` (without a cited file in `traces/`, `reward-fairness:1` reads U), plus `retriesSimulated` (at least `profile.minRetries` repeated claims of the same reward) and `duplicateGrantsByPath` (an array of extra-grant counts with exact length `profile.savePaths`, one entry per supported save path: `[0]` for a single-save game with `savePaths: 1`, or `[0, 0]` when players sync across local and cloud saves with `savePaths: 2`). Feeds `reward-fairness:1`.
- `balance` (evidence kind `trace`): save the reconciliation trace log under `traces/` (for example `traces/balance-trace.txt`) and set `"artifact": "balance-trace"` in `balance.json` (without a cited file in `traces/`, `entitlement-consistency:2` reads U), plus `operations` (at least `profile.minBalanceOperations` earn or spend actions) and `mismatches` (times the number shown to the player differed from the saved or server value). Feeds `entitlement-consistency:2`.

Thresholds come from the game profile. A group you cannot measure stays out of the pack and its line grades U.

## When to stop

- No list of sources and sinks from the owner or the build's config: stop and ask. Do not guess amounts.
- No session logs or measured player behaviour: you may list assumed inputs in `progression.assumptionsStated` with `"source": "assumed"` (which caps `progression:1` at level 3 if `measuredAssumptions` is 0), and you may run exploratory what-if models labelled assumed, but do not write a `receipts.simulationRun` row until player behaviour is measured (so `progression:1` reads U until real behaviour backs the simulation).
- A negative fixture (the zero-income player, the reward granted twice) is not caught: stop and fix the model before you report anything from it.

## What you hand back

A local draft with the source and sink table, the low, typical and heavy runs, the pack groups named above and any stuck-player finding. The owner reviews it before anything changes.

Gather evidence for `node engine/lens.mjs <pack.json>`.

## Portable multi-tier odds checker (`engine/check-odds.mjs`)

If `engine/check-odds.mjs` is not on disk yet, write it byte for byte from the block below.

<!-- embed engine/check-odds.mjs -->
```js
#!/usr/bin/env node
// Multi-tier random-reward odds checker for Game Economy Director. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Verifies every tier in a drop/chest/pack table with Bonferroni multiple-comparison control
// (family-wise alpha 0.05 across all tiers) and relative 95% Wilson width against maxRewardRelativeWidth
// (supplied via --max-rel-width or --profile <profile.json>; never a silent default), and emits the
// worst failing tier (or rarest tier) with tiersChecked, adjustedLow and adjustedHigh for randomRewards.json.
// Usage: node engine/check-odds.mjs <drop-table.json> (--max-rel-width <n> | --profile <profile.json>) [--artifact <id>] [--out <randomRewards.json>]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { wilson } from "./lens-kit.mjs";

const floor6 = (x) => Math.max(0, Math.floor(x * 1e6) / 1e6);
const ceil6 = (x) => Math.min(1, Math.ceil(x * 1e6) / 1e6);
const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function readJson(file) {
  let parsed;
  try { parsed = JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
  if (parsed === null || typeof parsed !== "object") {
    throw new Error(`${file} must contain a JSON object or array`);
  }
  return parsed;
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
    if (!isPlainObject(row)) throw new Error("every tier row must be a JSON object");
    const name = String(row.tier || "").trim();
    if (!name) throw new Error("every tier row needs a non-empty tier name");
    const { configuredRate, rare, drops } = row;
    if (!Number.isFinite(configuredRate) || configuredRate <= 0 || configuredRate > 1) throw new Error(`${name}: configuredRate must be in (0, 1]`);
    if (!Number.isSafeInteger(drops) || drops <= 0) throw new Error(`${name}: drops must be a positive integer`);
    if (!Number.isSafeInteger(rare) || rare < 0 || rare > drops) throw new Error(`${name}: rare must be an integer in 0..drops`);
    const [low95, high95] = wilson(rare, drops, 1.96);
    const [lowAdj, highAdj] = wilson(rare, drops, z);
    const adjustedLow = floor6(lowAdj);
    const adjustedHigh = ceil6(highAdj);
    const width95 = high95 - low95;
    const relWidth = width95 / configuredRate;
    const containsConfigured = configuredRate >= adjustedLow && configuredRate <= adjustedHigh;
    const widthOk = relWidth <= maxRelWidth;
    const pass = containsConfigured && widthOk;
    results.push({
      tier: name,
      configuredRate,
      observedRate: Number((rare / drops).toFixed(6)),
      rare,
      drops,
      wilson95: [floor6(low95), ceil6(high95)],
      wilsonAdjusted: [adjustedLow, adjustedHigh],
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
      tiersChecked: results.length,
      adjustedLow: worst.wilsonAdjusted[0],
      adjustedHigh: worst.wilsonAdjusted[1],
    },
    results,
  };
}

function parseArgs(argv) {
  const opts = { file: null, maxRelWidth: null, profile: null, out: null, artifact: null };
  const valueFlags = new Set(["--max-rel-width", "--profile", "--out", "--artifact"]);
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (valueFlags.has(arg)) {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) throw new Error(`${arg} requires a value`);
      if (arg === "--max-rel-width") opts.maxRelWidth = next;
      else if (arg === "--profile") opts.profile = next;
      else if (arg === "--out") opts.out = next;
      else if (arg === "--artifact") opts.artifact = next;
      i += 1;
    } else if (arg.startsWith("-")) {
      throw new Error(`unknown option: ${arg}`);
    } else if (!opts.file) {
      opts.file = arg;
    } else {
      throw new Error(`unexpected argument: ${arg}`);
    }
  }
  return opts;
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`check-odds: ${err.message}`);
    console.error("usage: node engine/check-odds.mjs <drop-table.json> (--max-rel-width <n> | --profile <profile.json>) [--artifact <id>] [--out <randomRewards.json>]");
    process.exit(2);
  }
  if (!opts.file) {
    console.error("usage: node engine/check-odds.mjs <drop-table.json> (--max-rel-width <n> | --profile <profile.json>) [--artifact <id>] [--out <randomRewards.json>]");
    process.exit(2);
  }
  try {
    let maxRel = opts.maxRelWidth !== null ? Number(opts.maxRelWidth) : undefined;
    if (maxRel === undefined) {
      const siblingProfile = path.join(path.dirname(path.resolve(opts.file)), "profile.json");
      const profileFile = opts.profile || (fs.existsSync(siblingProfile) ? siblingProfile : null);
      if (profileFile) {
        const prof = readJson(profileFile);
        if (!isPlainObject(prof)) throw new Error(`${profileFile} must contain a JSON object`);
        maxRel = prof.maxRewardRelativeWidth;
      }
    }
    if (maxRel === undefined) {
      throw new Error("missing maxRewardRelativeWidth: pass --max-rel-width <n> or --profile <profile.json> (no silent default)");
    }
    const res = checkOddsTable(readJson(opts.file), maxRel);
    if (opts.out) {
      const { tier: _t, ...packFields } = res.selectedForPack;
      const outObj = opts.artifact ? { artifact: opts.artifact, ...packFields } : packFields;
      fs.writeFileSync(opts.out, JSON.stringify(outObj, null, 2) + "\n");
    }
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-odds: ${err.message}`);
    process.exit(1);
  }
}
```
<!-- end embed -->
