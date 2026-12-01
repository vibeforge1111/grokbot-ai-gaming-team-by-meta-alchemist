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

- From `profile.json`: `desyncRateMax` and `soakMinutesMin`, plus `serverTickBudgetMs`, `connectionsMin` and `botScenariosMin` (unless `no-bot-swarm` profile is active). Stop and ask the owner if a needed threshold is missing.
- A soak log or bot-swarm report from the build being graded (`gitSha` and `liveSha`), run against a test or staging server.

## Soak and desync (`sync.json`, a trace)

1. Record `desyncRate`: state checks that disagreed between server and clients, divided by total state checks run (for example 2 disagreements in 1,000 checksums is `0.002`). State in your report how the game checked state parity (for example tick checksum or full-state digest).
2. Record `soakMinutes`: total soak duration on the intended build, in minutes.
3. Record `measuredCases`: how many soak runs the numbers come from (1 or more).

```json
{ "desyncRate": 0.002, "soakMinutes": 45, "measuredCases": 1 }
```

The values above are a synthetic example.

## Swarm load and bot isolation (`swarm.json`, a trace)

Skip this section if `rubricProfile` includes `no-bot-swarm`.

1. Record `serverTickMs`: a list of server tick durations in milliseconds sampled while the bot swarm was at peak load. Keep raw samples. The lens compares p95 against `serverTickBudgetMs` (above 1.5x drops to level 0) and checks that at least three samples exist for full marks.
2. Record `peakConnections`: the highest number of concurrent bot connections sustained during the load run.
3. Record `scenariosCompleted`: how many distinct scripted bot scenarios ran to completion without crashing or hanging.
4. Record `botsFlagged`: `true` only when every bot in the run was explicitly tagged as a bot in session data and telemetry; otherwise `false`.
5. Record `botsCountedAsPlayers`: how many bots showed up in any real-player count, retention metric or leaderboard. It must be 0.
6. Record `measuredCases`: how many swarm scenarios or load intervals were observed (1 or more).

```json
{
  "serverTickMs": [10.2, 11.4, 12.1, 11.8, 12.6],
  "peakConnections": 40,
  "scenariosCompleted": 5,
  "botsCountedAsPlayers": 0,
  "botsFlagged": true,
  "measuredCases": 5
}
```

The values above are a synthetic example.

## Output

- `sync.json` and `swarm.json` for the intake folder.
- One local ticket draft per measured finding, citing pack and artifact ids. If the owner's report also includes server memory or bandwidth per client, quote them in the report as context.

## Stop when

- The owner has no soak log or swarm report yet. Leave the missing file out so its lines read U.
- The only available target is a production server. Never connect bots to or write to a live match.
- Tick samples came from an idle server rather than peak bot load. Ask for a capture under load instead of guessing.
