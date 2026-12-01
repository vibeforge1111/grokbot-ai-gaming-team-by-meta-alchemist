---
name: headless-bot-swarm-load-tester
description: "Use when planning or reading a bot-swarm or soak run. This skill does not ship a runner; it grades a report the owner already has."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Bot-swarm and soak report

Use this skill to fill `sync.json` and `swarm.json` from a soak or bot-swarm report the owner already has. This skill does not start a swarm and does not talk to a live server.

## You need

- `desyncRateMax`, `soakMinutesMin` and `botScenariosMin` in the profile. Stop and ask the owner if one is missing.
- A soak log or swarm report from the build being graded, run against a test server.

## Soak and desync (`sync.json`, a trace)

1. Record `desyncRate`: state checks that disagreed, divided by state checks run. A common check is to compare a checksum of the game state on the server and on each client every tick or every few ticks. Say in the report which check the log used.
2. Record `soakMinutes`: how long the soak ran, in minutes.
3. Record `measuredCases`: how many soak runs the numbers come from.

```json
{ "desyncRate": 0.002, "soakMinutes": 45, "measuredCases": 1 }
```

The values above are a synthetic example.

## Swarm (`swarm.json`, a trace)

1. Record `scenariosCompleted`: how many scripted bot scenarios ran to the end.
2. Record `botsFlagged`: true only when every bot in the run was marked as a bot in the session data.
3. Record `botsCountedAsPlayers`: how many bots showed up in any player count, report or leaderboard. It must be 0.
4. Record `measuredCases`: how many scenarios were attempted.

## Output

Two files for the intake folder, plus one local ticket draft per measured finding. This rubric does not score server load itself (tick time, memory, bandwidth). If the report has those numbers, quote them in your report as context.

## Stop when

- The owner has no report yet. Leave the files out so the lines read U.
- The only available target is a production server. Never connect to one and never write to a live match.
