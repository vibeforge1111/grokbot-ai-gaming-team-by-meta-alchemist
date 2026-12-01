---
name: authorization-and-abuse-boundary-audit
description: "When players sign in or use online endpoints: verify account isolation, forbidden state transitions, replay rejection and burst rate limiting from owner-run sandbox traces, plus store-policy and contest-rules checks when applicable."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-22-live-service-trust v1.5.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. A line that does not apply to your game is marked not applicable only through an approved rubric profile.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> - A measured release blocker sets the grade to 0 and the verdict to BLOCKED, whatever the other lines score.

Created by @meta_alchemist (https://x.com/meta_alchemist).

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Audit authorization, replay resistance and abuse boundaries

Use this skill whenever players sign in to accounts or call online endpoints, even in a free game with no store (`no-store`). If the game has no accounts and no online API endpoints, the owner approves `no-accounts` before scoring so both `authorization-and-abuse-boundaries` lines read N/A and the replay blocker does not apply.

Only the owner runs authorization, replay and burst probes in an isolated test deployment with synthetic test accounts. This skill reviews the traces and never sends live traffic or accesses real player accounts.

## Inputs

- Owner-approved `profile.json` (`gitSha`, `liveSha`, `minAuthzProbes`, `minCrossAccountProbes`, `minReplayProbes`, `maxRequestsPerMinute`, and approved `rubricProfile` if any).
- Owner-run isolated sandbox trace logs for forbidden state transitions, cross-account read probes, resent request replays, and burst rate-limit load tests.
- Optional `.grokbot-team/artifacts/fairness-findings/` and `.grokbot-team/artifacts/enforcement-policy-draft/` from Server Fairness (15) to choose high-risk endpoints and abuse paths to probe.
- When applicable: store compliance checklists per platform (`storePolicy`) and published contest rules with qualified reviewer records (`contestRules`).

## Method

1. Check `.grokbot-team/artifacts/fairness-findings/` and `.grokbot-team/artifacts/enforcement-policy-draft/` if present. Include any flagged server endpoints, reward claims or privileged state transitions in the probe list. If missing, note `ASSUMPTION: no fairness-findings available` (or `enforcement-policy-draft`) and probe the core account, inventory and progression endpoints directly.
2. Access isolation and forbidden transitions (`authz.json`, trace): review owner-run sandbox probes where a synthetic player account attempts forbidden state transitions (such as elevating its own role, claiming a locked reward or modifying another player's inventory) and cross-account reads of another synthetic account's data. Record `forbiddenTransitionsAttempted` (at least `profile.minAuthzProbes`), `forbiddenTransitionsSucceeded` (must be 0), `crossAccountReadsAttempted` (at least `profile.minCrossAccountProbes`) and `crossAccountReads` (must be 0), plus `"artifact"` naming the trace file under `traces/`.
3. Replay resistance (`replay.json`, trace): review owner-run sandbox probes where a previously processed request (a reward claim, save write, currency spend or purchase callback) is resent unchanged. Record `replaysAttempted` (at least `profile.minReplayProbes`) and `replaysAccepted` (must be 0; any `replaysAccepted > 0` is a release blocker that sets verdict BLOCKED and grade 0).
4. Burst rate limiting (`replay.json`, trace): review an owner-run sandbox load test that sends `burstSent` requests in one minute strictly above `profile.maxRequestsPerMinute` (so throttling is actually exercised, not just quiet traffic). Record `burstSent` (`> maxRequestsPerMinute`) and `burstAcceptedPerMinute` (must be `<= maxRequestsPerMinute` and `<= burstSent`), plus `"artifact"` naming the trace file under `traces/`.
5. Optional growth check `storePolicy.json` (static, only if the game sells something): list every storefront platform the game ships on (`platforms`), confirm which platforms were checked against current store policy (`checked`), and verify required disclosures (such as random-item odds or subscription terms) are present (`disclosuresPresent`).
6. Optional growth check `contestRules.json` (static, only if the game runs a contest or prize event): verify published rules (`rulesPublished`), stated eligibility (`eligibilityStated`), disclosed judging method (`judgingDisclosed`) and a recorded qualified human review (`qualifiedReviewRecorded`, plus `measuredCases`).

## Short examples (synthetic, for illustration only)

- Free web game with accounts (`no-store`): 10 forbidden transitions attempted (0 succeeded), 6 cross-account reads attempted (0 succeeded); 6 replayed reward claims rejected (0 accepted); 180 requests sent in one minute against a 120 rpm limit, with 120 accepted and 60 throttled. Both authorization lines score level 4.
- Online co-op game: load test only sent 90 requests against a 120 rpm limit. `burstSent > maxRequestsPerMinute` fails at level 2 because throttling was never proven under load.

## What it feeds in the pack

- `authz`: `forbiddenTransitionsAttempted` (>= `profile.minAuthzProbes`), `forbiddenTransitionsSucceeded` (== 0), `crossAccountReadsAttempted` (>= `profile.minCrossAccountProbes`), `crossAccountReads` (== 0). Feeds `authorization-and-abuse-boundaries:1`.
- `replay`: `replaysAttempted` (>= `profile.minReplayProbes`), `replaysAccepted` (== 0, release blocker), `burstSent` (`> maxRequestsPerMinute`), `burstAcceptedPerMinute` (`<= maxRequestsPerMinute`). Feeds `authorization-and-abuse-boundaries:2`.
- `storePolicy` (optional growth check): `platforms`, `checked`, `disclosuresPresent`.
- `contestRules` (optional growth check): `rulesPublished`, `eligibilityStated`, `judgingDisclosed`, `qualifiedReviewRecorded`, `measuredCases`.

## Output

- `authz.json` and `replay.json` (plus `storePolicy.json` and `contestRules.json` when applicable) for the intake folder, citing raw traces under `traces/` and `static/`.
- One local ticket draft per measured finding (P0 for an accepted replay), citing pack id and artifact ids. Grade with `node engine/lens.mjs <pack.json>`.

## Stop

- The game has no player accounts and no online API endpoints: stop and ask the owner to approve the `no-accounts` profile before scoring so both lines read N/A.
- `maxRequestsPerMinute` is missing from `profile.json`: stop and ask the owner for the per-player limit. Never invent a default.
- The owner has not run the probes in an isolated test deployment: record NOT_RUN and leave `authz.json` / `replay.json` out so the lines read U. Never probe production endpoints yourself.
- Traces contain unredacted player identifiers, session tokens or credentials: stop and ask for a redacted copy before reading further or placing them in the pack.

Record skipped capture or execution as NOT_RUN.
