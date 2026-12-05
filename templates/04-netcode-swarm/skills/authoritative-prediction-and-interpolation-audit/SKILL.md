---
name: authoritative-prediction-and-interpolation-audit
description: "Use when auditing client prediction corrections, entity interpolation, and server-owned event authority from owner-supplied traces."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Prediction and authority audit

Use this skill to fill `prediction.json` and `authority.json` from owner-supplied session traces. It works with any engine or netcode model. Do not assume a specific middleware.

## You need

- From `profile.json`: `predictionErrorMax`, `correctionsPerMinMax`, `networkProfiles`, `predictionSevereMultiplier`, `minCorrectionSamples` (unless `lockstep` profile is active), `interpolationOvershootMax` and `bufferUnderrunsPerMinMax` (unless `lockstep` or `rollback` profile is active), and `serverOwnedEvents` (unless `peer-to-peer` profile is active). Stop and ask the owner if a needed threshold is missing.
- A raw session trace file placed in `traces/` inside the intake folder (for example `traces/session-01.csv`) from the build being graded (`gitSha` and `liveSha`), with predicted versus confirmed state for the same ticks under every approved network condition.
- Optional team input: newest file in `.grokbot-team/artifacts/fairness-findings/` from Server Fairness (15). If present, inspect its flagged server-authority gaps. For any flagged event type not yet in `profile.serverOwnedEvents`, propose adding it to `profile.serverOwnedEvents` and get the owner's approval before grading, so `authority:1` enforces it. If absent, start the report with `ASSUMPTION: no fairness-findings available` and continue using `profile.json` alone.

## Prediction (`prediction.json`, a trace)

Skip this section if `rubricProfile` includes `lockstep`.

1. Put the raw trace file under `traces/` (for example `traces/session-01.csv`) and set `"artifact": "session-01"` (the filename without extension) in `prediction.json`.
2. For each sampled tick where a prediction correction or rollback occurred, record the distance between the predicted state and the confirmed state for that same tick, in the owner's chosen unit (meters, centimeters, pixels, or rollback frames under `rollback`), grouped by network condition in `correctionDistanceByProfile` (an object mapping each name in `profilesTested` to its list of non-negative distances). Keep raw samples.
3. Run `node engine/check-intake.mjs <intake-folder> --write` (or populate `profileP95s` and `correctionDistance` directly from `correctionDistanceByProfile`). `engine/build-pack.mjs` runs `engine/check-intake.mjs` automatically and refuses the intake if `profileP95s` or `correctionDistance` disagrees with the raw per-profile lists. Checking the worst single-condition p95 ensures LAN samples cannot mask poor-network spikes, and the lens checks overall and per-profile p95 against `predictionErrorMax` and `predictionSevereMultiplier` (requiring at least `minCorrectionSamples` entries for full marks).
4. Record `correctionsPerMinute`: the non-negative rate of prediction corrections or rollbacks per minute during the captured session.
5. Record `profilesTested`: the list of network condition labels covered in the trace (matching names in `profile.networkProfiles` and keys in `correctionDistanceByProfile`).
6. If `rubricProfile` does not include `rollback`, record `maxOvershoot`: the largest non-negative distance entity interpolation traveled past the confirmed pose, in the same world unit as `interpolationOvershootMax` (0 means no overshoot).
7. If `rubricProfile` does not include `rollback`, record `bufferUnderrunsPerMinute`: the non-negative rate of ticks per minute where the interpolation buffer ran empty and forced extrapolation or a stall during the capture (checked against `bufferUnderrunsPerMinMax`).
8. Record `measuredCases`: how many correction samples or network runs the summary came from (1 or more).

```json
{
  "artifact": "session-01",
  "correctionDistance": [
    0.02, 0.03, 0.04, 0.03, 0.04, 0.03, 0.02,
    0.05, 0.06, 0.07, 0.08, 0.06, 0.07, 0.08,
    0.09, 0.11, 0.12, 0.10, 0.12, 0.11
  ],
  "correctionDistanceByProfile": {
    "lan-10ms": [0.02, 0.03, 0.04, 0.03, 0.04, 0.03, 0.02],
    "wan-60ms-1pct-loss": [0.05, 0.06, 0.07, 0.08, 0.06, 0.07, 0.08],
    "poor-150ms-3pct-loss": [0.09, 0.11, 0.12, 0.10, 0.12, 0.11]
  },
  "profileP95s": [0.04, 0.08, 0.12],
  "correctionsPerMinute": 2,
  "profilesTested": ["lan-10ms", "wan-60ms-1pct-loss", "poor-150ms-3pct-loss"],
  "maxOvershoot": 0,
  "bufferUnderrunsPerMinute": 0,
  "measuredCases": 20
}
```

The values above are a synthetic example.

## Authority (`authority.json`, a trace)

Skip this section if `rubricProfile` includes `peer-to-peer`.

1. Cite the raw session trace file under `traces/` in `"artifact"` (for example `"session-01"`).
2. For every event type in the owner-approved `profile.serverOwnedEvents` (including any events added after reviewing `fairness-findings`), inspect the trace to see whether that event occurred and whether the server decided the outcome.
3. Record `eventsObserved`: the list of required event types from `serverOwnedEvents` that appeared in the trace (whether server-owned or client-decided). If a required event type never occurred in the trace, omit it from `eventsObserved`; `authority:1` drops to level 2 as a coverage gap while still scoring any client-decided event (level 0) or accepted spoofed claim (level 1).
4. Record `clientDecidedCount`: how many of those observed required event types were decided by a client instead of the server (0 to the number of `eventsObserved`). Any count above 0 drops `authority:1` to level 0.
5. Record `spoofedClaimsTested`: how many tampered or spoofed client event claims were sent in a test build against the server (0 or more).
6. Record `spoofedClaimsRejected`: how many of those spoofed claims the server rejected (0 to `spoofedClaimsTested`). Rejected can never exceed tested; if a log reports `spoofedClaimsRejected > spoofedClaimsTested`, leave the counts out or let the engine mark `authority:1` U until the log is corrected.
7. Record `clientTrustedValuables`: how many valuable events (score, currency, item grant, match outcome) were accepted from a client claim without a server check (0 or more). Any count above 0 triggers the `client-trusted-valuable` release blocker (verdict BLOCKED, grade 0).
8. Record `measuredCases`: how many authority cases were checked (1 or more).

```json
{
  "artifact": "session-01",
  "eventsObserved": ["hit-confirm", "damage", "inventory-grant", "match-result"],
  "clientDecidedCount": 0,
  "spoofedClaimsTested": 4,
  "spoofedClaimsRejected": 4,
  "clientTrustedValuables": 0,
  "measuredCases": 4
}
```

The values above are a synthetic example.

## Output

- Raw trace file under `traces/`, plus `prediction.json` and `authority.json` for the intake folder.
- One local ticket draft per measured finding, citing pack and artifact ids.

## Stop when

- There is no trace from the build being graded. Leave the file out so its lines read U, and tell the owner which capture would measure them.
- A value would have to be guessed, or counts are inconsistent (such as `spoofedClaimsRejected > spoofedClaimsTested` or `profileP95s` length not matching `profilesTested`). Fix the capture or leave the line U.
- A spoofed client claim grants a valuable event (`clientTrustedValuables > 0`). Record the evidence id and report BLOCKED.

This preview has no bundled netcode sampler. Use the owner's tools or a log they already export.
