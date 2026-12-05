---
name: mcp-anticheat-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set approved rubric profiles, and run the first Game Server Fairness & Anti-Cheat Guard grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-15-mcp-anticheat-director v2.1.0). `node engine/lens.mjs <pack-folder>/pack.json` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Server Fairness & Anti-Cheat Guard: Getting Started

For online games, review whether your server enforces the game's rules fairly against cheats, and compare scene data across engines.

The template has two parts:

- Scene Parity (skill `cross-editor-scene-parity`): when levels move between editors such as Blender, Unity, Godot or Unreal, or an agent edits them over MCP (Model Context Protocol, a way to connect an AI agent to an editor), prove the server's collision geometry, rotation and spawn data match what players see. Reported via the `scene-parity` growth check (visibility filtering is checked separately on `exposure-and-abuse:1`).
- Anti-Cheat Guard (skill `server-authority-fairness-audit`): review that your own server rejects impossible actions, bounds inputs and timing, hides what players should not see and survives floods and duplicate joins.

It is defensive only. It reviews your own server on a local or staging copy with your written go-ahead. It never targets players, live servers or other games, never writes cheats, and never bans anyone. Suspected cheating and suspected multi-account groups become local drafts for a human reviewer.

If `engine/lens.mjs`, `engine/lens-kit.mjs`, `engine/build-pack.mjs`, `engine/write-pack.mjs`, `engine/team-memory.mjs` or `fixtures/good-pack.json` are not on disk yet, write them byte for byte from the `mcp-anticheat-lens-engine` skill and its parts first (Node 18+, no dependencies).

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: the one server rule you care about most (for example movement speed or damage) and a log or replay of one match. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Skip a question when an earlier answer already settled it.

1. Does your game have a server, or a host player, that decides outcomes such as moves, hits, scores or rewards? If not (a fully offline game), this template does not apply: say so and stop.
2. Which game are we reviewing? Write it as `game`.
3. Which source commit was the build made from? Write it as `gitSha`.
4. Which commit does the running test server report? Write it as `liveSha`. If there is no live deployment yet, capture traces from a local or staging test server, use the commit SHA for both `gitSha` and `liveSha`, and add a short `note` saying it was captured locally; the grade names the commit, not a deployment.
5. Which local or staging server may the tests run against? Write it as `testServer`.
6. Do I have your written go-ahead to review that server? I never test against live players or anyone else's server. Without authorization (`authority.authorizedLocal: true`), `engine/check-intake.mjs` refuses to build the pack before any line is graded (and the `unauthorized-test` safety backstop blocks any pre-built unauthorized pack at grade 0).
7. Who or what produces the evidence pack: a CI job or a manual capture from that test server? Write it as `evidenceSource`.
8. Are your levels built in one editor and loaded by another, or edited by an agent over MCP?
9. Only if so: which editors are involved? Write them as `editors`.
10. Only if so: which coordinate convention (up axis, handedness, unit) does the server use? Write it as `coordinates`.
11. Does your game have hidden information that a player must not see (for example behind cover, under fog of war, or an opponent's hand)? If all match state is public, ask the owner to approve the `no-hidden-info` profile. (A game with hidden information but no level geometry, such as an online card game, still grades `exposure-and-abuse:1` and skips the `scene-parity` growth check.)
12. Does the server judge hits in real time, rewinding time to compensate for lag? If not (for example it judges turns), ask the owner to approve the `turn-based` profile.
13. Does your game have any input assist, such as aim assist, steering assist or touch snap? If not, ask the owner to approve the `no-input-assist` profile.
14. Does your game have bots or scripted input paths to compare against human action rules? If not, ask the owner to approve the `no-bots` profile.
15. Does your game have live multiplayer sessions (as opposed to stateless score submissions)? If not, ask the owner to approve the `no-sessions` profile.
16. Does your game have an automatic cheat detector? If not, ask the owner to approve the `no-detector` profile.
17. How many messages per second should the server accept from one player (per connection, matching `flood.submittedPerSecond` and `flood.peakAcceptedPerSecond`) before it limits them (suggested starting point to confirm: `60`; never filled in if left blank)? Write it as `maxMsgsPerSecond`.
18. How many new connections per second should the server accept before rate-limiting connection abuse (suggested starting point to confirm: `10`)? Write it as `maxConnectionsPerSecond`.
19. List the impossible actions to test on the server, with the expected decision (`reject`) and expected reward state (`expectedReward`) for each (suggested starting point to confirm: `invalid-action` and `duplicate-reward`). Write them under `profile.cases.authorityCases`.
20. Which rate-limited actions should `cadenceCases` test (suggested starting point to confirm: `["primary-action"]`)? Write the list as `cadenceActions`, confirm `cadenceRateTypes: ["over-rate", "valid"]`, and list one `over-rate` case (`throttle`) and one `valid` case (`allow`) for each action under `profile.cases.cadenceCases`.
21. Only if your game has bots or scripted input (not `no-bots`): confirm `parityPaths: ["human", "bot", "script"]` and the three `profile.cases.parityCases` rows for running one shared action script through each input path.
22. Only if your game has real-time hit judging: how far back in time, in milliseconds, may the server rewind to judge a hit (suggested starting point to confirm: `200`)? Write it as `lagCompMaxMs`.
23. Only if your game has input assists: which devices will you actually capture in this run (one or more; list only devices you will capture so an uncaptured device does not make `parity:2` read U)? Write the list as `assistDevices`.
24. Only if your game has input assists: what is each listed device's declared target assist strength (`expectedPct` in `profile.cases.assistDevices`, for example pad `30`, mouse `0`)?
25. Only if your game has input assists: how much deviation from each device's target is acceptable in percentage points (suggested starting point to confirm: `5`)? Write it as `maxAssistDeltaPct`.
26. Only if your game has an automatic detector: what maximum false positive rate on honest sessions do you approve (suggested starting point to confirm: `0.001`)? Write it as `maxFalsePositiveRate`.
27. Only if your game has an automatic detector: what maximum false negative rate on known-cheat sessions do you approve (suggested starting point to confirm: `0.1`)? Write it as `maxFalseNegativeRate`. The lens checks both the point rate and the 95% Wilson upper bound against these budgets.
28. Which role or team reviews the local finding drafts, enforcement policy drafts and multi-account review queue (use a role label, never a personal name)? Write it as `reviewer`.

Read the chosen `rubricProfile` list back to the owner (for example `"rubricProfile": ["turn-based", "no-input-assist", "no-bots", "no-detector"]` for an online card game) and get their approval before scoring. Each selected line then reads N/A (not U, not a defect), its partner line takes the pillar's 20 points (or a whole N/A pillar's 20 points are shared over the remaining lines), and the verdict can reach PASS.

Before grading a real pack, check that its build and profile match the owner's answers. Record a capture or run that could not happen as NOT_RUN. Use the sample sizes listed by `node engine/lens.mjs --meta`.

## 2. What you provide

- An evidence pack (JSON) built with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>` (run `node engine/build-pack.mjs --groups` to list the intake files; in a repository checkout you can also inspect the labelled synthetic `fixtures/example-intake/` folder, while a chat-only install can follow `--groups` and `fixtures/good-pack.json`). A pack needs `status: "VALID"`, a `liveSha`, a `gitSha`, a `packId`, an `artifacts` list and a verified producer receipt.
- Metric groups this engine reads (all trace evidence): `authority`, `clamping`, `cadence`, `flood` (every server game); `hiddenInfo` (unless `no-hidden-info`); `lagComp` (unless `turn-based`); `actionParity` (unless `no-bots`); `assist` (unless `no-input-assist`); `joins` (unless `no-sessions`); `detection` (unless `no-detector`); growth checks `sceneClient` and `sceneServer` (games with level geometry) and `multiAccount` (multi-account review check).
- Profile thresholds and approved case lists (`authorityCases`, `cadenceCases`, plus `parityCases` and `assistDevices` when applicable) in `pack.profile`. A missing threshold makes its line U, never a default.

## 3. Run the first grade

```
node engine/lens.mjs fixtures/good-pack.json                     # worked example, synthetic, not a measurement
node engine/build-pack.mjs <intake-folder> --out <pack-folder>   # build a real pack with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                     # grade your build
node engine/lens.mjs --meta                                      # rubric lines, weights and what each reads
node engine/lens.mjs --fixtures fixtures/good-pack.json          # negative and missing-input self-test
```

Read the record: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, any `blocking` entries, then each line's `level` and `findings`, then `checks` (`scene-parity` and `multi-account`) and `tickets` (deduplicated candidates).

## 4. Report in plain English

- Lead with the verdict, grade, coverage and any `rubricProfile` names used. Call out any active release blocker first (`unauthorized-test` sets verdict to BLOCKED and grade to 0).
- List U lines as "not measured yet" with the capture that would measure them. Never call them defects.
- Save local team artifacts for human review: `fairness-findings`, `enforcement-policy-draft`, `grade-record`, and `ticket-draft` under `.grokbot-team/artifacts/`. Keep player identifiers out.
- Multi-account suspicion: one local review-queue draft per flagged group for the human reviewer. Never an automatic ban, mute or message.

## 5. Skills in this template

- `cross-editor-scene-parity`: the Scene Parity part. Prove the server's collision geometry, rotation and spawn data match the scene players see after an editor export or an MCP edit (`scene-parity` growth check).
- `server-authority-fairness-audit`: the Anti-Cheat Guard part. Review, defensively and on your own test server, that the server applies your game's rules the same way for every player and client.
- `mcp-anticheat-lens-engine`: the engine source and how to run it.

## When to stop

- The game is fully offline: say this template does not apply and stop.
- The owner has not given written authorization for a local or staging server: stop and ask before reviewing or testing anything.
- Required profile thresholds or case inventories are missing: ask the owner rather than inventing defaults.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `layout-brief` (optional, ^1.0.0) | 08 World and Biome, 11 Environment | `.grokbot-team/artifacts/layout-brief/` | Continue: the owner names the scene in sceneClient.json and sceneServer.json (or skips them for games without level geometry), and the report says "ASSUMPTION: no layout-brief available". |
| `tracker-export` (optional, ^1.0.0) | the owner | `.grokbot-team/artifacts/tracker-export/` | Continue without it. Start the report with "ASSUMPTION: no tracker-export available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `incident-report` (optional, ^1.0.0) | 22 Live Service | `.grokbot-team/artifacts/incident-report/` | Continue without it. Start the report with "ASSUMPTION: no incident-report available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `support-case-draft` (optional, ^1.0.0) | 23 Support Desk | `.grokbot-team/artifacts/support-case-draft/` | Continue without it. Start the report with "ASSUMPTION: no support-case-draft available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `fairness-findings` 1.0.0 | JSON plus a Markdown summary | `.grokbot-team/artifacts/fairness-findings/` | 04 Netcode, 17 Sprites, 20 Patch Notes, 22 Live Service |
| `enforcement-policy-draft` 1.0.0 | Markdown local draft plus a JSON rule list | `.grokbot-team/artifacts/enforcement-policy-draft/` | 22 Live Service, 24 Ledger |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `incidents`, `regions` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-15-mcp-anticheat-director` and `2.2.4`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
