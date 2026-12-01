---
name: bot-swarm-and-soak-report
description: "Use when grading a soak log or bot-swarm load report the owner already ran against a test server. Does not launch bots or touch live servers."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Bot-swarm and soak report

Use this skill to fill `sync.json` and `swarm.json` from a soak log or bot-swarm report the owner already captured against a test server. This skill does not start a bot swarm and never connects to a live server.

## You need

- From `profile.json`: `desyncRateMax`, `desyncSevereMax`, `minStateChecks`, `soakMinutesMin`, `soakSevereMultiplier`, plus `serverTickBudgetMs`, `serverTickP99MaxMs`, `tickSevereMultiplier`, `connectionsMin`, `botScenariosMin`, and `minTickSamples` (unless `no-bot-swarm` profile is active). Stop and ask the owner if a needed threshold is missing.
- A raw soak log or bot-swarm report placed under `traces/` in the intake folder (for example `traces/soak-01.log`) from the build being graded (`gitSha` and `liveSha`), run against a test or staging server.

## Soak and desync (`sync.json`, a trace)

1. Put the raw soak log under `traces/` (for example `traces/soak-01.log`) and set `"artifact": "soak-01"` in `sync.json`.
2. Record `stateChecks`: the positive integer total number of state comparisons run during the soak. This is the required population for `sync` (zero or missing leaves `sync:1` and `sync:2` U, and fewer than `minStateChecks` caps `sync:1` at level 3).
3. Record `stateDisagreements`: how many state checks disagreed between server and clients during the soak (0 to `stateChecks`; for example 2 disagreements in 1,000 periodic checksums gives a computed desync rate of `0.002`). The lens computes the desync rate as `stateDisagreements` divided by `stateChecks` and rejects impossible counts above `stateChecks`. State in your report how the game checked state parity and the sampling interval (for example a world hash every 180 ticks at 60 Hz across a 50-minute soak gives 1,000 checks; a true per-tick hash at 60 Hz over 45 minutes would be 162,000 checks).
4. Record `soakMinutes`: total soak duration on the intended build, in minutes (0 or more).

```json
{
  "artifact": "soak-01",
  "stateDisagreements": 2,
  "stateChecks": 1000,
  "soakMinutes": 50
}
```

The values above are a synthetic example.

## Swarm load and bot isolation (`swarm.json`, a trace)

Skip this section if `rubricProfile` includes `no-bot-swarm`. Under `peer-to-peer` (without `no-bot-swarm`), record the host or peer simulation tick times in `serverTickMs` so both `swarm:1` and `swarm:2` are measured.

1. Cite the raw soak or load report under `traces/` in `"artifact"` (for example `"soak-01"`).
2. Record `serverTickMs`: a list of non-negative server (or host simulation) tick durations in milliseconds sampled while the bot swarm was at peak load. Keep raw samples. Capture enough ticks for p99 to be meaningful (for example at least 1,000 ticks or every tick for 10 minutes). The lens checks p95 against `serverTickBudgetMs` (and `tickSevereMultiplier`), checks p99 against `serverTickP99MaxMs`, and requires at least `minTickSamples` samples for full marks.
3. Record `peakConnections`: the highest number of concurrent bot connections sustained during the load run (0 or more).
4. Record `scenariosCompleted`: how many distinct scripted bot scenarios ran to completion without crashing or hanging (0 or more).
5. Record `botsFlagged`: boolean `true` only when every bot in the run was explicitly tagged as a bot in session data and telemetry; otherwise boolean `false` (never a string).
6. Record `botsCountedAsPlayers`: how many bots showed up in any real-player count, retention metric or leaderboard (0 or more; must be 0).
7. Record `measuredCases`: how many tick intervals or swarm scenarios were observed (1 or more).

```json
{
  "artifact": "soak-01",
  "serverTickMs": [
    10.2, 11.0, 11.4, 11.8, 12.1, 12.3, 12.6, 11.9, 12.4, 12.8,
    13.1, 12.5, 13.4, 12.9, 13.6, 13.2, 13.8, 14.0, 14.2, 14.8
  ],
  "peakConnections": 40,
  "scenariosCompleted": 5,
  "botsCountedAsPlayers": 0,
  "botsFlagged": true,
  "measuredCases": 20
}
```

The values above are a synthetic example.

## Output

- Raw soak or swarm log under `traces/`, plus `sync.json` and `swarm.json` for the intake folder.
- One local ticket draft per measured finding, citing pack and artifact ids. If the owner's report also includes server memory or bandwidth per client, quote them in the report as context.

## Stop when

- The owner has no soak log or swarm report yet. Leave the missing file out so its lines read U.
- The only available target is a production server. Never connect bots to or write to a live match.
- Tick samples came from an idle server rather than peak bot load. Ask for a capture under load instead of guessing.
