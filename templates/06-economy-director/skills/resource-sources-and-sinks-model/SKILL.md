---
name: resource-sources-and-sinks-model
description: "Start here for any game where players earn and spend something: list every source (where a resource comes from) and sink (where it goes), model balances over time, and find stuck players, unreachable goals and double-counted rewards."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-06-game-economy-director v1.5.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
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

- `progression` and `flow`: `progression.assumptionsStated` (at least `profile.minAssumptions`, for example minutes played per day and success rate), `progression.stepDaysEstimate` (days to reach the next step of progression, within `profile.maxProgressStepDays`), and `flow.sinkToSourceRatio` (array of permanent outflow divided by generated inflow per cohort and period, inside `profile.sinkToSourceBand`). For each approved case in `profile.cases.simulationRun`, add a row to `receipts.simulationRun` with the player group, seed, horizon, repetitions (at least `profile.minSimulationRuns`), config and the low, estimate (`== progression.stepDaysEstimate`) and high (`<= horizon`) days. Feeds `progression:1`.
- `reachability`: `requiredPaths` (goals every player must be able to reach) and `unreachable` (how many cannot be reached). Feeds `loot-access:2`. Works with or without random rewards.
- `randomRewards` (only if your game has random rewards such as drops, card packs, chests or random crop yields; leave out under `no-random-rewards`): `drops` (total rolls observed), `rare` (how many gave the outcome you track), `configuredRate` (the configured or disclosed drop rate from the reward table, checked to lie inside the observed 95 percent Wilson interval) and `intervalsReported` (true when the report shows a 95 percent range around the rate, not only the rate). The relative 95 percent Wilson width (`wilsonWidth(rare, drops) / (rare / drops)`) must stay within `profile.maxRewardRelativeWidth`. Feeds `loot-access:1`.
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
