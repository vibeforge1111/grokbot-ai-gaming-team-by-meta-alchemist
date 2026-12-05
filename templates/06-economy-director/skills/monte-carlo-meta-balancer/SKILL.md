---
name: monte-carlo-meta-balancer
description: "Run many seeded simulations (Monte Carlo) of player choices to measure how long progress takes, whether one choice dominates the rest (the meta) and how a proposed balance change shifts outcomes, with the uncertainty stated."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-06-game-economy-director v1.8.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Simulate player choices and balance changes

Monte Carlo simulation means running the same scenario many times with different random seeds and looking at the spread of results, not one lucky or unlucky run. The "meta" is the set of choices players settle on as the strongest. This skill checks whether a balance change keeps several choices worth picking and how long progress really takes.

## Method

1. Define the choices, the outcome you measure and a realistic mix of player behaviour. Version the rules, seeds and behaviour weights with the experiment.
2. Run the current rules and the proposed rules on the same seeds, so each pair of runs differs only in the change. Run at least `profile.minSimulationRuns` seeded replicates (checked by `receipts.simulationRun`). Compute `estimateDays` as the median completion time across replicates, and `lowDays` to `highDays` as the **95 percent confidence interval of that median** (which narrows as you add replicates). Keep adding replicates until the 95 percent CI half-width `(highDays - lowDays) / 2` sits within the owner's precision tolerance (for example within 10 percent of `estimateDays`).
3. Separately from the CI of the median, report the spread of individual player outcomes (10th, 50th and 90th percentiles, which describe player variance and do not shrink with more runs) alongside completion rate (`completions / attempts`) for each choice. A choice nobody tried has no success rate; say so.
4. For choice diversity, compute normalized entropy (0 to 1) from the observed choice shares when at least two choices exist: 1 means players spread evenly, near 0 means one choice dominates. Record `meta.normalizedEntropy` and `meta.measuredCases` for the `meta-diversity` growth check against `profile.minChoiceEntropy`.
5. Check strong combinations on their own. If a choice is only dominant with a partner, rerun without the partner and report both results.
6. Change one parameter at a time, repeat the paired run and compare with the design target. Include a deliberately overpowered choice as a negative fixture to prove the comparison can detect it. If a `balance-patch-draft` exists under `.grokbot-team/artifacts/balance-patch-draft/`, simulate its proposed changes first; if a `cohort-report` exists, take player segment weights and daily play minutes from it; if a `change-list` exists, compare against the previous build's config.
7. Hand the proposal and its uncertainty to the owner as a local `economy-change-list` draft saved under `.grokbot-team/artifacts/economy-change-list/<UTC date>-<short label>.json` (plus a Markdown summary). Follow `spec/artifacts/economy-change-list.schema.json`: top-level `artifact` (`"economy-change-list"`), `version` (`"1.0.0"`), `producer` (`id` and `version`), `createdAt` (UTC), `synthetic` (`false` for real runs), optional `build` (`gitSha`, `liveSha`), and `items[]` where each item lists `parameter`, `from`, `to`, `reason` (citing evidence), `simulation` (an object `{ "seed": "...", "runs": <n>, "summary": "..." }`, or `{ "status": "NOT_RUN" }` when simulation did not run; always a JSON object, never a bare string), and `touchesPayments` (boolean; set `true` whenever a change affects paid items so Live-Service Game Saves, Payments and Trust reviews it). The owner decides.

## Short examples (synthetic, for illustration only)

- Farming or life sim: which crop to plant each in-game season, and how many days until the barn upgrade for a player who plays 20 minutes a day.
- Turn-based strategy game: opening build orders; one order winning most games against every mix of opponents is a dominance finding.
- Card game: deck archetypes; a buffed card that pushes one archetype from a third of games to most games.
- Racing game: car and tuning choices per track; median lap time per choice with its range.
- Mobile puzzle game with boosters: levels cleared per booster, and how many attempts a player who never buys anything needs on the hardest level.

## What it feeds in the pack

- `progression:1`: for each approved case in `profile.cases.simulationRun`, one row in `receipts.simulationRun` with the player group, seed, horizon, repetitions (at least `profile.minSimulationRuns`), config, and the 95 percent confidence interval of the median (`lowDays`, `estimateDays` and `highDays`). `estimateDays` must equal `progression.stepDaysEstimate`, sit between `lowDays` and `highDays`, stay within `profile.maxProgressStepDays`, and `highDays` must not exceed `horizon`. Report the individual-player 10th to 90th percentile spread separately in the simulation log and narrative.
- `reward-fairness:2` (only if your game sells something): simulate a player who never pays next to a paying player. Set `freeVsPaid.assumptionsWritten` to true once the play and period assumptions are written down, and record `freeVsPaid.freeItemsPerPeriod` and `freeVsPaid.paidItemsPerPeriod` (per fixed period your game uses, such as a week or an update). The free share must reach the profile's `minFreeShareOfPaid`. A game with no store leaves this group out; with the owner's approval it selects the `no-store` profile and the line reads N/A, not U.
- `meta-diversity` (growth check reported beside the grade): record `meta.normalizedEntropy` (0 to 1) and `meta.measuredCases`, checked against `profile.minChoiceEntropy`. Dominant strategies also belong in the proposed change list beside the grade.

## When to stop

- No versioned rules or config for the build: stop and ask the owner for them. Do not simulate from memory of the game.
- No measured player behaviour: you may run on stated assumptions, but label every result as assumed and leave `receipts.simulationRun` out, so `progression:1` reads U.
- The owner has not approved a case in `profile.cases.simulationRun`: record NOT_RUN for it. Do not invent a case id.
- Stop after the local draft change list. The owner decides what changes and when.

## What you hand back

A local draft: the runs per choice, the ranges, the pack rows named above and the proposed change list. Nothing is applied to the game.

Gather evidence for `node engine/lens.mjs <pack.json>`.
