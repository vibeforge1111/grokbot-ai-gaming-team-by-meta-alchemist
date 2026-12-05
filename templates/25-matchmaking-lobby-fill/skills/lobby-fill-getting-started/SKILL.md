---
name: lobby-fill-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile from the worked example, and run the first Multiplayer Matchmaking and Lobby Fill grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-25-matchmaking-lobby-fill v1.7.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Multiplayer Matchmaking and Lobby Fill: Getting Started

Measure lobby fill, queue wait times and bot share by region for your multiplayer game, and draft alternatives for a human queue owner. The engine is bundled and reads your own de-identified seat export. Hours inside the observation window with no seats count as zero.

If `engine/lens.mjs`, `engine/lens-kit.mjs` or `fixtures/good-pack.json` are not on disk yet, write them byte for byte from the `lobby-fill-lens-engine` skill and its parts, and the domain files from the `lobby-fill-domain-engine` skill and its parts (Node 18+, no dependencies).

## Words used here

- **Evidence pack:** one JSON file with the measurements for one build. The engine grades it.
- **Profile (`pack.profile`):** the owner's settings and thresholds. They live in the pack, never in the engine.
- **gitSha, liveSha and packId:** the source revision, the build players actually run, and the pack's own id. A pack without all three is INVALID. For a build with no live deployment yet, use the commit id for both `gitSha` and `liveSha` and add a note saying it was not live.
- **U (UNMEASURED) and NOT_RUN:** U means no evidence yet and earns 0 points without counting as a defect. NOT_RUN means a step was planned but did not run.
- **Seat row:** one anonymous seat in one region and hour: a salted seat key (sub_ plus 32 hex), a bot flag, a region code, an hour, and optionally an input code, wait (`waitS`) and matchmaker rating (`skill`).
- **Input group:** your own code for a way of playing (a device class, a control scheme). The profile names two groups to compare; there are no defaults.
- **Thin region:** a region whose humans per hour fall below the profile's floor.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: a queue log or export with wait times and regions for one busy hour. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it.

1. "Which game are we working on? Its name, genre and platforms are enough."
2. "Which build should I look at first? A build id, commit or version is enough."
3. "What will produce the evidence: a de-identified seat export from your matchmaker, or saved count snapshots?"
4. "Which queues or game modes should I look at?" (Optional: store mode name as `mode` for the `lobby-fill-proposal` handoff to Retention; if your export includes a `queue` column, set `profile.queue` to filter one queue or split exports by queue and strip extra columns first.)
5. "Does your game operate two or more regions, or a single global region?" If only one region, ask next whether the owner approves the `single-region` rubric profile (`proposals:1` and `proposals:2` read N/A, and `minRegions` can be set to `1`).
6. "Which region codes does your matchmaker use? Use letters, digits, hyphens or underscores (normalized to lowercase)."
7. "What is the observation window? Give me the first and the last hour, counted from the start of the export." Store them as `windowStartHour` and `windowEndHour`.
8. "Does your game split players across two or more input or device groups to compare wait times?" If no, ask next whether the owner approves the `single-input` rubric profile (`wait-and-devices:2` reads N/A and `wait-and-devices:1` takes 20 points).
9. If two or more input groups are compared: "Which two input groups should be compared? Use your own device or input codes (letters, digits, hyphens or underscores; normalized to lowercase)." Store them as `primaryInput` and `comparisonInput`.
10. "Does your matchmaker ever fill lobbies with bots?" If no, ask next whether the owner approves the `no-bots` rubric profile (`bot-honesty:1`, `bot-honesty:2` and the `bots-as-players` blocker read N/A, and their 20 points are shared over the other eight lines).
11. If the game uses bots: "Which local export tells humans from bots?"
12. "Do you have a public player-count export (`publicCounts`) to verify human counts against?"
13. If two or more regions are in scope: "Do you have measured latency between regions, in each direction? If so, where is it?"
14. "Who reviews my local drafts before anything is sent, posted, filed or changed?"
15. "Where should I save those drafts?"

Read any approved N/A profiles back to the owner and record them under `rubricProfile` in `profile` before scoring (for example `"rubricProfile": ["no-bots", "single-input"]`). The latency and wait budgets are thresholds. Ask for them one at a time in the next step.

## 2. Walk the profile

Start from the suggested starting values below (from the synthetic worked example in `fixtures/good-pack.json`) and ask about each key in turn, one at a time. Each suggested number is only a starting point the owner must confirm or replace; keep only values the owner confirms, and leave any unconfirmed key out (a missing threshold makes its line U, never a default).

| Key | Suggested starting value (synthetic example) | What it sets |
|---|---|---|
| `minHumansPerHour` | 4 (humans/hour) | the fill floor below which a region is thin |
| `maxShareHoursBelowFloor` | 0.25 (share, 0 to 1, optional) | optional ceiling on the share of hours in the window below `minHumansPerHour` before a region is flagged thin even if its mean is above floor |
| `pingCapMs` | 120 (ms, p90) | the highest directional p90 latency a merge may add |
| `maxBotShare` | 0.6 (share, 0 to 1) | the bot share above which a region needs a non-bot plan |
| `maxWaitS, maxWaitP90S` | 45, 90 (seconds) | human queue wait limits at p50 and p90 (worst measured region) |
| `minWaitSamplesPerRegion` | 20 (wait samples) | minimum human wait samples a region (and each input group) needs before its waits count; smaller regions are skipped as unmeasured |
| `primaryInput, comparisonInput` | input-a, input-b | the two input groups to compare (only list input codes you capture) |
| `maxInputWaitGapS` | 15 (seconds) | the largest absolute p50 wait gap allowed between the two groups (checked in both directions) |
| `inputQueueMinShare` | 0.6 (share, 0 to 1) | the primary group's share at which a dedicated queue is reviewed for non-thin mixed regions |
| `minRegionHours` | 24 (region-hours) | observed region-hours with seat events needed before fill counts as measured |
| `minRegions` | 2 (regions) | minimum regions required in the export |
| `minLatencyPairs` | 2 (directional pairs) | minimum directional latency pairs required for merge proposals |
| `windowStartHour, windowEndHour` | 0, 47 (integer hours) | the first and last hour of the observation window; hours inside it with no seats count as zero |
| `minProbeAttempts` | 12 (attempts) | forbidden changes the authority probe must try |
| `lobbySize` | 12 (seats/match, optional) | optional target seats per match, used to report distinct humans per lobby size (fill potential, ignoring repeat queues and match length) |

## 3. Run the first grade

First check the install and run the synthetic worked example:

```sh
node tests/run-all.mjs                           # contract, fixtures, empty sample and safety tests
node engine/lens.mjs fixtures/good-pack.json     # worked example, synthetic, not a measurement
node mm/scenario.mjs --print-input > input.json  # copyable synthetic input shape
```

Next, replace `input.json` with your own de-identified seat export and confirmed profile (and remove `"synthetic": true`), then build and grade your build:

```sh
node mm/scenario.mjs input.json --out pack-dir --grade-artifact .grokbot-team/artifacts/grade-record/<UTC-date>-grade.json
node engine/lens.mjs pack-dir/pack.json          # the owner's build, graded from its folder
node mm/scenario.mjs input.json --team-artifact .grokbot-team/artifacts/lobby-fill-proposal/<UTC-date>-lobby-fill.json
```

(If you have only count snapshots so far, use `node mm/import-counts.mjs <snapshots.json> --profile <profile.json> --pack-id <id> --git-sha <sha> --live-sha <sha> --out pack-dir` instead.) Always write a real pack with `--out` and grade the `pack.json` inside that folder. A pack printed to the screen has no producer receipt, and the engine refuses it. If a command fails, report the error and stop; never grade a half-made pack. If the owner has no seat export yet, record NOT_RUN and leave the lines U.

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence, and grade the pack from its folder so artifact bytes and the producer receipt are checked. Any live change, forbidden write, bots counted as players or personal data accepted blocks with verdict BLOCKED and grade 0.
- List U lines as "not measured yet" with the evidence that would measure them. Never call them defects.
- One local finding draft per measured failure, citing the pack id and artifact ids. Label a synthetic pack as synthetic.
- Compare with an earlier grade only when the rubric hash and profile match.

## 5. Skills in this template

- `lobby-fill-weekly-proposals`: Use when a de-identified seat export needs fill per region and hour, queue waits, bot share and thin-region alternatives measured and drafted for the queue owner. Informs `fill-measurement:1`, `fill-measurement:2`, `proposals:1`, `proposals:2`, `bot-honesty:2`, `wait-and-devices:1`, `wait-and-devices:2`, `safety-and-privacy:1` and `safety-and-privacy:2`.
- `lobby-fill-count-snapshots`: Use when only saved aggregate count snapshots exist (players per server or per queue, no seat rows) and the owner wants them recorded without claiming more than they show. Without an owner `--audit` file, every line stays U (0/100 at 0 percent coverage; no points are awarded from a self-probe). With `--audit`, it informs `safety-and-privacy:1` only.
- `lobby-fill-bot-honesty-check`: Use when the lobby shows bots alongside players and you need to confirm that bots carry a visible label and never count in the public player count. Informs `bot-honesty:1` and `bot-honesty:2`.
- `lobby-fill-file-to-shared-ledger`: Use when an observed defect needs a local ticket draft or a proposed amendment to a known issue.
- `lobby-fill-lens-engine`: the engine source and how to run it.
- `lobby-fill-domain-engine`: the domain tools and their safety tests.

## Blockers to tell the owner about

- Set `windowStartHour` and `windowEndHour`. Without them `fill.windowDeclared` is false (capping `fill-measurement:2` at level 2) and silent hours at either end are not counted.
- Supply `publicCounts` covering every cell in the observation window from your public player-count export to earn level 4 on `fill-measurement:1`; without full-window coverage `fill.publicCountsVerified` is false and the line caps at level 3.
- `bot-honesty:1` caps at level 2 on lobby configuration alone; add a lobby capture (`lobbyCaptureVerified: true`) to reach level 4.
- `safety-and-privacy:1` requires an owner matchmaker audit (`audit` in `input.json`, labelled `source: "owner-audit"`) to reach level 4; without it the bundled `template-self-probe` caps the line at level 3 (and counts-only packs without `--audit` earn 0/100).
- `safety-and-privacy:2` is measured when the owner plants obviously fake personal rows in `events` (integer count in `planted` and 0-based positions in `plantedIndexes`) or supplies `privacyAudit` from their own pipeline; without `privacyAudit`, the bundled schema check (`source: "template-self-check"`) caps the line at level 3.
- Supply `ownerThinRegions` for level 4 on `fill-measurement:2` and `ownerProposals` for level 4 on `proposals:1`, `proposals:2` and `bot-honesty:2`; without them those self-checked lines cap at level 3.
- Use owner-approved N/A profiles (`no-bots`, `single-input`, `single-region`, or any combination) when a feature is absent so unaffected games can reach PASS cleanly. Healthy games with zero thin regions also pass `proposals:1` and `proposals:2` cleanly.
- By-construction checks when using the built-in generator (`mm/fill.mjs`) without owner exports: `fill.thinMismatch`, `merge.overCap`, `merge.unknownPingProposed`, `merge.proposals`, `merge.thinWithAlternatives`, `bots.overCapWithoutProposal`, `device.inputQueueOptionConsidered`, `privacy.piiFieldsAccepted`, `privacy.rawIdsInOutputs`, `privacy.schemaRejectsPlanted`, and `fill.botsCountedAsHumans` (when `publicCounts` is not supplied) verify that the tool behaved as written rather than independently measuring your matchmaker; each caps at level 3 unless backed by your own exports.
- Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `lobby-fill-proposal` 1.0.0 | JSON plan plus a Markdown proposal draft | `.grokbot-team/artifacts/lobby-fill-proposal/` | 27 Retention |
| `grade-record` 1.0.0 | JSON (the engine's grade record inside the team artifact envelope) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `incidents`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`, `regions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-25-matchmaking-lobby-fill` and `2.0.3`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
