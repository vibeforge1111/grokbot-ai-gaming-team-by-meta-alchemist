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

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: a short recording of a match with your network stats on screen, or your server tick rate and the player count you are aiming for. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question, wait for the answer, then ask the next. Skip any question the first prompt already answered, and say which answers you took from it. Write each answer into `profile.json` under the key named in the question. Suggested starting values below are examples the owner must confirm or replace; never fill in a threshold the owner did not approve. A missing threshold leaves its line unmeasured (U).

1. Which game are we reviewing? Write it as `game`.
2. Which engine does it use? Write it as `engine`.
3. Which synchronization model does your game use: client-side state prediction with entity interpolation, rollback netcode (prediction and frame rollbacks without entity interpolation), or deterministic lockstep (neither prediction nor interpolation)? For rollback, ask the owner to approve adding `rollback` to `rubricProfile` (`prediction:2` becomes N/A; skip questions 11 and 12). For lockstep, ask the owner to approve adding `lockstep` to `rubricProfile` (`prediction:1` and `prediction:2` become N/A; skip questions 8 through 12, 22, and 25).
4. Does your game run an authoritative game server? If not (peer-to-peer with no authoritative server), ask the owner to approve adding `peer-to-peer` to `rubricProfile` (`authority:1` and `authority:2` become N/A and `client-trusted-valuable` is switched off; skip question 13).
5. Does your project run a headless bot swarm? If not, ask the owner to approve adding `no-bot-swarm` to `rubricProfile` (`swarm:1` and `swarm:2` become N/A; skip questions 18 through 21, 24, and 26). You may combine approved profiles in a list, for example `["rollback", "peer-to-peer", "no-bot-swarm"]`.
6. Which commit was the build we are grading made from? Write it as `gitSha` in `profile.json`.
7. Which commit does the running build report? Write it as `liveSha`. If the build has no live deployment yet, capture traces from a local or staging server, use the commit SHA for both `gitSha` and `liveSha`, and add a short `note` saying it was captured locally; the grade names the commit, not a deployment.
8. What is the maximum p95 prediction correction distance (or rollback depth, in frames for rollback netcode) between predicted and confirmed state for the same tick, in your chosen unit (meters, centimeters, pixels, or frames)? It must be greater than 0 (suggested starting point to confirm: `0.15` meters, or `4` frames for rollback). Write it as `predictionErrorMax`.
9. What is the maximum acceptable rate of prediction corrections or rollbacks per minute? It must be 0 or greater (suggested starting point to confirm: `6` corrections per minute for client-side prediction; for rollback netcode, remote input mispredictions trigger many rollbacks per second, so set a ceiling that fits your frame rate and input delay or track multi-frame rollbacks per minute, for example `30` to `120`). Write it as `correctionsPerMinMax`.
10. Which network conditions must be sampled (suggested starting point to confirm: `["lan-10ms", "wan-60ms-1pct-loss", "poor-150ms-3pct-loss"]`)? Write the list as `networkProfiles`.
11. How far may entity interpolation overshoot the confirmed pose, in the same world unit? It must be 0 or greater (suggested starting point to confirm: `0` for no overshoot). Write it as `interpolationOvershootMax`.
12. What is the maximum acceptable rate of interpolation buffer underruns per minute (including under the worst approved network condition)? It must be 0 or greater (suggested starting point to confirm: `0` for LAN or strict builds, or `0.2` when testing poor-network loss). Write it as `bufferUnderrunsPerMinMax`.
13. Which event types must the server decide (suggested starting point to confirm: `["hit-confirm", "damage", "inventory-grant", "match-result"]`)? Write the list as `serverOwnedEvents`.
14. What desync rate is acceptable in a soak, as the share of state checks that disagreed (0 to 1; suggested starting point to confirm: `0.01`, or `0` for zero-tolerance lockstep)? Write it as `desyncRateMax`.
15. What desync rate triggers a severe (level 0) failure (between `desyncRateMax` and 1; suggested starting point to confirm: `0.02`, or `0` for zero-tolerance lockstep)? Write it as `desyncSevereMax`.
16. How many state checks must a soak run for full marks on `sync:1` (1 or more; suggested starting point to confirm: `500` to `1000`, matching your checksum interval and soak length)? Write it as `minStateChecks`.
17. How long must the soak last, in minutes? It must be greater than 0 (suggested starting point to confirm: `30`). Write it as `soakMinutesMin`.
18. What is the server (or host simulation) tick time budget, in milliseconds, at the 95th percentile under bot-swarm load? It must be greater than 0 (suggested starting point to confirm: `16` for a 60 Hz simulation). Write it as `serverTickBudgetMs`.
19. What is the 99th-percentile server (or host simulation) tick time ceiling under bot-swarm load, in milliseconds (at least `serverTickBudgetMs`; suggested starting point to confirm: `20`)? Write it as `serverTickP99MaxMs`.
20. What is the minimum peak concurrent bot connections the swarm test must reach (0 or more; suggested starting point to confirm: `32`)? Write it as `connectionsMin`.
21. How many scripted bot scenarios must complete (0 or more; suggested starting point to confirm: `3`)? Write it as `botScenariosMin`.
22. What severe-overrun multiplier should drop `prediction:1` to level 0 when p95 correction distance exceeds it times `predictionErrorMax` (skip if `lockstep` is active; 1 or greater; suggested starting point to confirm: `2`)? Write it as `predictionSevereMultiplier`.
23. What severe-shortfall multiplier should drop `sync:2` to level 0 when soak duration falls below `soakMinutesMin` divided by it (1 or greater; suggested starting point to confirm: `2`, meaning under half the required duration)? Write it as `soakSevereMultiplier`.
24. What severe-overrun multiplier should drop `swarm:1` to level 0 when p95 tick time exceeds it times `serverTickBudgetMs` (skip if `no-bot-swarm` is active; 1 or greater; suggested starting point to confirm: `2`)? Write it as `tickSevereMultiplier`.
25. How many correction samples are required for full marks on `prediction:1` (skip if `lockstep` is active; 1 or more; suggested starting point to confirm: `100` across the tested network profiles so p95 is meaningful)? Write it as `minCorrectionSamples`.
26. How many server tick samples are required for full marks on `swarm:1` (skip if `no-bot-swarm` is active; 1 or more; suggested starting point to confirm: `1000` ticks, or every tick for 10 minutes, so p99 is not just the maximum)? Write it as `minTickSamples`.
27. Which role or team reviews the local finding drafts (use a role or team label, never a personal name)? Write it as `reviewer`.
28. Which repo-relative folder should hold the local drafts (never a local machine path; suggested starting point: `.grokbot-team/drafts/netcode`)? Write it as `draftsDir`.

Read the profile and any chosen `rubricProfile` names back to the owner before moving on.

## 2. Collect the evidence

The evidence skills fill one file per metric group and place raw trace or scan files under `traces/` or `static/` so the producer hashes real evidence, not only summaries. `node engine/build-pack.mjs --groups` prints the full schema list.

| File | Filled by | Lines it feeds |
|---|---|---|
| `profile.json` | this skill | all (thresholds, `rubricProfile`, `gitSha`, `liveSha`) |
| `prediction.json` | `authoritative-prediction-and-interpolation-audit` | `prediction:1`, `prediction:2` |
| `authority.json` | `authoritative-prediction-and-interpolation-audit` | `authority:1`, `authority:2` |
| `sync.json` | `bot-swarm-and-soak-report` | `sync:1`, `sync:2` |
| `swarm.json` | `bot-swarm-and-soak-report` | `swarm:1`, `swarm:2` |
| `safety.json` | `netcode-safety-check` | `safety:1`, `safety:2` |

Each group file cites its raw trace or scan file in `artifact` and carries its required population (`stateChecks` of 1 or more in `sync.json`; `measuredCases` of 1 or more in every other group). Leave out a file you have no evidence for. Its lines read U, which is honest.

## 3. Build the pack and run the first grade

If the engine files are not on disk yet, write them from the `netcode-swarm-lens-engine` skill and its parts first.

```
node engine/lens.mjs fixtures/good-pack.json                     # synthetic worked example
node engine/build-pack.mjs <intake-folder> --out <pack-folder>   # your files, with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                     # your build
```

If you are working from a repository checkout, you can also inspect `fixtures/example-intake/` (a labelled synthetic intake folder with raw trace files and `"synthetic": true`) to see what real input files look like before you build your own. For a chat-only install without the repository folder, run `node engine/build-pack.mjs --groups` and follow the JSON examples in the evidence skills.

The synthetic example prints verdict PASS and grade 100/100. It is not a measurement of any game. The producer refuses a real pack whose evidence files are missing, and a real pack without a receipt grades INVALID.

## 4. Report in plain English

Lead with verdict, grade, coverage, interval and any `rubricProfile` used. Call out any active release blocker first (`client-trusted-valuable`, `pii-leak`, or `live-server-write` sets grade to 0 and verdict to BLOCKED). List U lines as not measured yet with the capture that would measure them. Write one local ticket draft per measured finding.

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
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-04-netcode-swarm` and `0.8.4`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
