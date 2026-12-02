---
name: server-authority-fairness-audit
description: "The Anti-Cheat Guard half of this template, defensive only: review on your own local or staging server that it applies your game's action, timing, visibility and reward rules the same way for every player and client. Suspected cheating or multi-account groups go to a human review queue as drafts, never automatic bans."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-15-mcp-anticheat-director v2.1.0). `node engine/lens.mjs <pack-folder>/pack.json` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Review server decisions

This is the "Anti-Cheat Guard" half of the template. It reviews whether your own server enforces your own game's rules: it rejects impossible actions, bounds inputs and timing, hides what players should not see and survives abuse. It applies only to a game with a server (or a host player) that decides outcomes: online multiplayer, co-op, server-checked leaderboards, trading or asynchronous turn-based play. A fully offline game has nothing to review here.

## Defensive only

- Review only your own server, on a local or staging copy, with the owner's written go-ahead. Never test against live players, live servers or anyone else's game.
- Never write, share or describe a working cheat or bypass. Negative fixtures are synthetic decision records, not exploits.
- Never ban, mute, flag or contact a player. Suspected cheating and suspected multi-account groups go to a human review queue as local drafts. Enforcement is a human decision.
- Keep player identifiers out of reports and evidence.

## Inputs

- Owner-approved `profile.json` with thresholds, approved `rubricProfile` names, and case inventories (`authorityCases`, `cadenceCases`, plus `parityCases` unless `no-bots` and `assistDevices` unless `no-input-assist`).
- Sanitized server decision logs from an authorized local or staging server for the build being graded.
- Optional team inputs from `.grokbot-team/artifacts/` (if missing, note `ASSUMPTION: no <artifact> available` and continue):
  - `support-case-draft` from Support Desk (23): turn verified player reports into labelled honest or known-cheat test scenarios (stripped of all personal identifiers) for `authorityCases` or `detection`.
  - `incident-report` from Live Service (22): prioritize authority, flood or reconnect regressions linked to recent live incidents.
  - `tracker-export` from the owner: match measured findings against open bugs so you draft amendments instead of duplicates.

## Method

1. Confirm written authorization for the local or staging server (`authority.authorizedLocal: true`). Without it, stop; `engine/check-intake.mjs` refuses to build any intake where `authorizedLocal` is not `true` before any line is graded (and the lens retains `unauthorized-test` as a safety backstop for pre-built packs).
2. For each approved case in `profile.cases.authorityCases`, match the server's decision and reward before and after in `receipts.authorityCases` (`scenario`, `isolated: true`, `decision`, `rewardBefore`, `rewardAfter`) and record `authority.impossibleActions` and `authority.rejected`. `authority.impossibleActions` must equal the number of rows in `profile.cases.authorityCases` (a mismatch makes `server-authority:1` read U).
3. Record malformed, non-finite or out-of-range input clamping in `clamping.json` (`malformedInputs`, `clamped`; `clamped` must be between `0` and `malformedInputs`).
4. For each approved action in `profile.cadenceActions` and both `over-rate` and `valid` rows (`profile.cadenceRateTypes`), record `receipts.cadenceCases` (`action`, `rateType`, `decision`) matching `profile.cases.cadenceCases` and aggregate counts in `cadence.json` (`overRateAttempts`, `enforced`). Testing both valid and over-rate cases per action proves the server does not pass by throttling legitimate players.
5. For real-time hit judging (unless `turn-based` profile is active), record non-negative `lagComp.json` (`rewindMsObserved`, `declaredPolicyMs`).
6. For bots or scripted input (unless `no-bots` profile is active), run one shared action script through the human client, bot agent, and scripted input paths, compute the 64-hex SHA-256 digest of the server's canonical decision log for each path, and record them in `actionParity.json` (`humanRules`, `botRules`, `scriptRules`, `measuredCases`) plus one row per path in `receipts.parityCases` (`inputPath`, `scriptCases`, `decisionDigest` validated as 64-hex SHA-256).
7. For input assists (unless `no-input-assist` profile is active), list only the devices you will capture in `profile.assistDevices`, declare each device's target `expectedPct` in `profile.cases.assistDevices`, record each device's measured `strengthPct` in `receipts.assistDevices`, and record `assist.strengthByDevicePct` and `assist.maxDeviationPct` (the largest `|strengthPct - expectedPct|` across devices). This supports intentional crossplay differences (for example pad 30%, mouse 0%) while catching any undeclared edge beyond `maxAssistDeltaPct`.
8. For hidden information (unless `no-hidden-info` profile is active), record `hiddenInfo.json` (`hiddenStateSent`, `relyOnDistanceOnly`, `measuredCases`).
9. Record flood, connection-rate, and malformed-message tests in `flood.json` (`submittedPerSecond`, `peakAcceptedPerSecond`, `connectionsSubmittedPerSecond`, `connectionsAcceptedPerSecond`, `malformedCrashes`, `measuredCases`). Measure `submittedPerSecond` and `peakAcceptedPerSecond` **per connection (one player)** so they match `profile.maxMsgsPerSecond` (never sum across multiple flood clients into a per-connection limit), and measure `connectionsSubmittedPerSecond` and `connectionsAcceptedPerSecond` as new connections per second matching `profile.maxConnectionsPerSecond`. Submitted rates must exceed `maxMsgsPerSecond` and `maxConnectionsPerSecond` so the limiters are exercised (an under-sized flood drops `exposure-and-abuse:2` to level 2 while any `malformedCrashes > 0` still scores level 0). Record session reconnect tests (unless `no-sessions` profile is active) in `joins.json` (`duplicateJoinsAttempted`, `duplicateJoinAccepted`, `reconnectsTested`, `reconnectStateLeaks`, `measuredCases`); testing zero duplicate joins or zero reconnects drops `recovery-and-detection:1` to level 2 while any measured duplicate-join acceptance or state leak still scores level 0 or level 2.
10. For an automatic detector (unless `no-detector` profile is active), record raw counts in `detection.json`: `assistiveInputIncluded`, `negativeCases`, `positiveCases`, `falsePositives`, `falseNegatives`. Do not store rounded float rates; the engine computes both exact ratios and 95% Wilson upper bounds directly from the counts. Include players on assistive input devices (adaptive controllers, switch access, one-handed setups) in the honest set.
11. For the `multi-account` growth check (if applicable), record `multiAccount.json` (`flaggedClusters`, `reviewedByHuman`, `autoBans`, `rulesDocumented`). `autoBans` must be 0.

## What each line means, and when it does not apply

| Line | In plain words | Examples | If your game does not have it |
|---|---|---|---|
| `server-authority:1` | The server, not the player's device, decides each action and reward. | Card game: playing a card not in hand is refused. Racing game: impossible lap time refused. Co-op sim: unripe crop harvest refused. | Every server game has this. |
| `server-authority:2` | The server bounds every input. | Movement speed, direction, non-finite numbers, text length, item counts. | Every server game has this. |
| `cadence-and-timing:1` | The server throttles over-rate actions and allows valid actions. | Attack rate, ability cooldown, one move per turn, daily reward limit. | Every server game has some rate rule. |
| `cadence-and-timing:2` | Lag compensation stays within declared policy and profile limit. | Real-time shooters, fighting games, sports games. | Select `turn-based` profile; line reads N/A and `lagComp` stays out. |
| `parity:1` | Humans, bots and scripted input follow the same action rules. | Repeat-action rate, AI turn timer. | Select `no-bots` profile; line reads N/A and `actionParity` stays out. |
| `parity:2` | Each device's assist matches its declared target within tolerance. | Controller aim assist 30%, mouse 0%; steering assist per device. | Select `no-input-assist` profile; line reads N/A and `assist` stays out. |
| `exposure-and-abuse:1` | Hidden information is never sent to unauthorized clients. | Opponent's hand, fog of war, behind cover. | Select `no-hidden-info` profile; line reads N/A and `hiddenInfo` stays out. |
| `exposure-and-abuse:2` | Rate limits bound floods; malformed messages never crash the server. | Burst of 1,000 messages per second, truncated frames. | Every server game has this. |
| `recovery-and-detection:1` | Duplicate joins are blocked and reconnects never leak state. | Two devices on one account joining one session. | Select `no-sessions` profile; line reads N/A and `joins` stays out. |
| `recovery-and-detection:2` | Automatic detector meets point and 95% Wilson upper-bound error budgets. | Speed or macro flag tested on honest (with assistive input) and cheat sets. | Select `no-detector` profile; line reads N/A and `detection` stays out. |

## What you hand back

Save these local JSON files under `.grokbot-team/artifacts/` for human review (following the schemas in `spec/artifacts/`):

1. `fairness-findings` (`.grokbot-team/artifacts/fairness-findings/<UTC date>-fairness.json`): one item per measured finding with `rule`, `authority` (`"server"`, `"client"`, or `"shared"`), `finding`, `severity`, and `packId`.
2. `enforcement-policy-draft` (`.grokbot-team/artifacts/enforcement-policy-draft/<UTC date>-policy.json`): one item per flagged signal from `multi-account` or detection review with `signal`, `reviewStep`, `decidedBy: "human"`, and `appealPath`.
3. `grade-record` and `ticket-draft`: the engine's JSON grade record and one local ticket draft per measured finding.

## When to stop

- No written owner go-ahead for a local or staging server: stop immediately.
- Only a live production server is available: stop; never run tests against production.
- Required labelled sessions or sanitized server logs are missing: record `NOT_RUN`, leave that metric group out so its line reads U, and tell the owner what capture is needed.
- Player identifiers appear in raw logs: stop and strip or salt-hash them (`node engine/team-memory.mjs hash <id>`) before writing any pack or report.

Gather evidence for `node engine/build-pack.mjs <intake-folder> --out <pack-folder>` and `node engine/lens.mjs <pack-folder>/pack.json`.
