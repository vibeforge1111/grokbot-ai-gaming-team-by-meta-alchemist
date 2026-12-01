---
name: resource-sources-and-sinks-model
description: "Start here for any game where players earn and spend something: list every source (where a resource comes from) and sink (where it goes), model balances over time, and find stuck players, unreachable goals and double-counted rewards."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-06-game-economy-director v1.6.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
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

- `progression` and `flow`: `progression.assumptionsStated` (at least `profile.minAssumptions` objects, each with `name`, `value` and `source` set to `measured` or `assumed`, for example `{"name": "daily-minutes", "value": "25 min/day", "source": "measured"}`; bare label strings fail at level 0), `progression.stepDaysEstimate` (median days to reach the next step of progression, within `profile.maxProgressStepDays`), and `flow.sinkToSourceRatio` (array of permanent outflow divided by generated inflow per cohort and period, inside `profile.sinkToSourceBand`). For each approved case in `profile.cases.simulationRun`, add a row to `receipts.simulationRun` with the player group, seed, horizon, repetitions (at least `profile.minSimulationRuns`), config and the 95 percent confidence interval of the median (`lowDays`, `estimateDays == progression.stepDaysEstimate`, `highDays <= horizon`). Keep the 10th to 90th percentile spread of individual player outcomes in the simulation log and narrative so stuck players remain visible. Feeds `progression:1`.
- `reachability`: `requiredPaths` (goals every player must be able to reach) and `unreachable` (how many cannot be reached). Feeds `loot-access:2`. Works with or without random rewards.
- `randomRewards` (only if your game has random rewards such as drops, card packs, chests or random crop yields; leave out under `no-random-rewards`): for a multi-tier drop or chest table, run `node engine/check-odds.mjs <drop-table.json> --max-rel-width <maxRewardRelativeWidth> --out <intake>/randomRewards.json` (embedded below) over every `{ tier, configuredRate, rare, drops }` tier so every tier is checked and the worst failing (or rarest) tier feeds the lens. Record `drops` (total rolls observed), `rare` (how many gave the tracked tier), `configuredRate` (the configured or disclosed drop rate, checked to lie inside the observed 95 percent Wilson interval) and `intervalsReported` (true when the report shows a 95 percent range around the rate). The relative 95 percent Wilson width (`wilsonWidth(rare, drops) / configuredRate`) must stay within `profile.maxRewardRelativeWidth`, so even a broken 0-drop table fails cleanly at level 1 instead of dividing by zero. Feeds `loot-access:1`.
- `rewards`: `retriesSimulated` (at least `profile.minRetries` repeated claims of the same reward) and `duplicateGrantsByPath` (an array of extra-grant counts, one entry per supported save path: one entry for a single-save game, two or more when players sync across local, cloud or server saves). Feeds `reward-fairness:1`.
- `balance`: `operations` (at least `profile.minBalanceOperations` earn or spend actions) and `mismatches` (times the number shown to the player differed from the saved or server value). Feeds `entitlement-consistency:2`.

Thresholds come from the game profile. A group you cannot measure stays out of the pack and its line grades U.

## When to stop

- No list of sources and sinks from the owner or the build's config: stop and ask. Do not guess amounts.
- No session logs: you may model on stated assumptions, but label every number as assumed and keep it out of the pack.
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
```
<!-- end embed -->
