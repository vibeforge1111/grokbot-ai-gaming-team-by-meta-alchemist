---
name: netcode-swarm-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile values and applicable rubric profiles, and run the first Netcode and Bot-Swarm grade."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Multiplayer Netcode and Bot-Swarm Director: Getting Started

This bot is a preview. It works and its tests pass, but it is not held to the release standard. Do not treat the grade as a release gate.

## 1. Onboard one question at a time

Ask one question, wait for the answer, then ask the next. Write each answer into `profile.json` under the key named in the question. Never fill in a threshold the owner did not give. A missing key leaves its line unmeasured (U).

1. Which game are we reviewing?
2. Which engine does it use?
3. Which netcode model does it use (authoritative server with client prediction, rollback, deterministic lockstep, or peer to peer)? Pick any not-applicable rubric profiles that fit and write them under `rubricProfile`:
   - `lockstep` when there is no client-side prediction or entity interpolation (`prediction:1` and `prediction:2` become N/A).
   - `peer-to-peer` when there is no authoritative game server (`authority:1` and `authority:2` become N/A).
   - `no-bot-swarm` when the project does not run a headless bot swarm (`swarm:1` and `swarm:2` become N/A).
   You may combine profiles in a list, for example `["lockstep", "no-bot-swarm"]`. Skip questions for any pillar marked N/A.
4. Which commit was the build we are grading made from? Write it as `gitSha` in `profile.json`, beside the thresholds.
5. Which commit does the running build report? Write it as `liveSha`.
6. What is the maximum p95 prediction correction distance between predicted and confirmed state for the same tick, in your world unit (for example meters or pixels)? It must be greater than 0. Write it as `predictionErrorMax`.
7. What is the maximum acceptable rate of prediction corrections per minute? Write it as `correctionsPerMinMax`.
8. Which network conditions must be sampled (for example `["lan-10ms", "wan-60ms-1pct-loss", "poor-150ms-3pct-loss"]`)? Write the list as `networkProfiles`.
9. How far may entity interpolation overshoot the confirmed pose, in the same world unit? Write it as `interpolationOvershootMax`. Use 0 for no overshoot.
10. Which event types must the server decide (for example `["hit-confirm", "damage", "inventory-grant", "match-result"]`)? Write the list as `serverOwnedEvents`.
11. What desync rate is acceptable in a soak, as the share of state checks that disagreed (0.01 is 1 in 100)? Write it as `desyncRateMax`.
12. How long must the soak last, in minutes? Write it as `soakMinutesMin`.
13. What is the server tick time budget, in milliseconds, at the 95th percentile under bot-swarm load (for example 16 for a 60 Hz server)? Write it as `serverTickBudgetMs`.
14. What is the minimum peak concurrent bot connections the swarm test must reach? Write it as `connectionsMin`.
15. How many scripted bot scenarios must complete? Write it as `botScenariosMin`.
16. Who reviews the local finding drafts?
17. Where should the local drafts be saved?

Read the profile and any chosen `rubricProfile` names back to the owner before moving on.

## 2. Collect the evidence

The evidence skills fill one file per metric group. `node engine/build-pack.mjs --groups` prints the same list.

| File | Filled by | Lines it feeds |
|---|---|---|
| `profile.json` | this skill | all (thresholds, `rubricProfile`, `gitSha`, `liveSha`) |
| `prediction.json` | `authoritative-prediction-and-interpolation-audit` | `prediction:1`, `prediction:2` |
| `authority.json` | `authoritative-prediction-and-interpolation-audit` | `authority:1`, `authority:2` |
| `sync.json` | `bot-swarm-and-soak-report` | `sync:1`, `sync:2` |
| `swarm.json` | `bot-swarm-and-soak-report` | `swarm:1`, `swarm:2` |
| `safety.json` | `netcode-safety-check` | `safety:1`, `safety:2` |

Every group file also carries `measuredCases`: how many real observations its numbers rest on. It must be 1 or more, or the group reads U. Leave out a file you have no evidence for. Its lines read U, which is honest.

## 3. Build the pack and run the first grade

If the engine files are not on disk yet, write them from the `netcode-swarm-lens-engine` skill first.

```
node engine/lens.mjs fixtures/good-pack.json                     # synthetic worked example
node engine/build-pack.mjs <intake-folder> --out <pack-folder>   # your files, with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                     # your build
```

You can also inspect `fixtures/example-intake/` (a labelled synthetic intake folder) to see what real input files look like before you build your own.

The synthetic example prints verdict PASS and grade 100/100. It is not a measurement of any game. The producer refuses a real pack whose evidence files are missing, and a real pack without a receipt grades INVALID.

## 4. Report in plain English

Lead with verdict, grade, coverage and any `rubricProfile` used. Call out any active release blocker first (`client-trusted-valuable`, `pii-leak`, or `live-server-write` sets grade to 0 and verdict to BLOCKED). List U lines as not measured yet with the capture that would measure them. Write one local ticket draft per measured finding.

## Stop when

- A threshold is missing, a file you need does not exist, or the evidence came from a different build than the one being graded. Stop and ask the owner.
- Any release blocker triggers. Report BLOCKED with the evidence ids and stop; never work around a blocker by editing thresholds.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `fairness-findings` (optional, ^1.0.0) | 15 Server Fairness | `.grokbot-team/artifacts/fairness-findings/` | Continue without it. Start the report with "ASSUMPTION: no fairness-findings available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `evidence-pack` 1.0.0 | JSON evidence pack plus a local manifest | `.grokbot-team/artifacts/evidence-pack/` | this template's own lens |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-04-netcode-swarm` and `0.3.0`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT`. Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
