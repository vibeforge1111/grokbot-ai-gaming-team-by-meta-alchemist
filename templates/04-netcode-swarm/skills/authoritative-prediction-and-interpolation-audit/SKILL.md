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

- From `profile.json`: `predictionErrorMax`, `correctionsPerMinMax`, `networkProfiles`, `interpolationOvershootMax` (unless `lockstep` profile is active) and `serverOwnedEvents` (unless `peer-to-peer` profile is active). Stop and ask the owner if a needed threshold is missing.
- A session trace from the build being graded (`gitSha` and `liveSha`), with predicted versus confirmed state for the same ticks under the approved network conditions.
- Optional team input: newest file in `.grokbot-team/artifacts/fairness-findings/` from Server Fairness (15). If present, check its listed server-authority rules and add any authority gaps it flags to the events you verify below. If absent, start the report with `ASSUMPTION: no fairness-findings available` and continue using `profile.json` alone.

## Prediction (`prediction.json`, a trace)

Skip this section if `rubricProfile` includes `lockstep`.

1. For each sampled tick where a prediction correction or rollback occurred, record the distance between the predicted state and the confirmed state for that same tick, in the owner's world unit (meters, centimeters or pixels), as one entry in `correctionDistance` (a list of numbers). Keep raw samples. The lens checks the 95th percentile against `predictionErrorMax` (and flags severe misses above 2x budget as level 0). Three or more samples are required for full marks on `prediction:1`.
2. Record `correctionsPerMinute`: the rate of prediction corrections or rollbacks per minute during the captured session.
3. Record `profilesTested`: the list of network condition labels covered in the trace (matching names in `profile.networkProfiles`, for example `["lan-10ms", "wan-60ms-1pct-loss", "poor-150ms-3pct-loss"]`).
4. Record `maxOvershoot`: the largest distance entity interpolation traveled past the confirmed pose, in the same world unit as `interpolationOvershootMax` (0 means no overshoot).
5. Record `bufferUnderruns`: how many times the interpolation buffer ran empty and forced extrapolation or a stall during the capture.
6. Record `measuredCases`: how many sessions or network runs the samples came from (1 or more).

```json
{
  "correctionDistance": [0.04, 0.06, 0.09, 0.05, 0.08],
  "correctionsPerMinute": 2,
  "profilesTested": ["lan-10ms", "wan-60ms-1pct-loss", "poor-150ms-3pct-loss"],
  "maxOvershoot": 0,
  "bufferUnderruns": 0,
  "measuredCases": 5
}
```

The values above are a synthetic example.

## Authority (`authority.json`, a trace)

Skip this section if `rubricProfile` includes `peer-to-peer`.

1. For every event type in `profile.serverOwnedEvents` (plus any authority events flagged in `fairness-findings`), inspect the trace to confirm whether the server decided the outcome.
2. Record `serverOwnedSeen`: the list of event types confirmed server-owned in the trace. Any required event from `serverOwnedEvents` missing from this list drops `authority:1` to level 0.
3. Record `spoofedClaimsTested`: how many tampered or spoofed client event claims were sent in a test build against the server.
4. Record `spoofedClaimsRejected`: how many of those spoofed claims the server rejected.
5. Record `clientTrustedValuables`: how many valuable events (score, currency, item grant, match outcome) were accepted from a client claim without a server check. Any count above 0 triggers the `client-trusted-valuable` release blocker (verdict BLOCKED, grade 0).
6. Record `measuredCases`: how many authority cases were checked (1 or more).

```json
{
  "serverOwnedSeen": ["hit-confirm", "damage", "inventory-grant", "match-result"],
  "spoofedClaimsTested": 4,
  "spoofedClaimsRejected": 4,
  "clientTrustedValuables": 0,
  "measuredCases": 4
}
```

The values above are a synthetic example.

## Output

- `prediction.json` and `authority.json` for the intake folder.
- One local ticket draft per measured finding, citing pack and artifact ids.

## Stop when

- There is no trace from the build being graded. Leave the file out so its lines read U, and tell the owner which capture would measure them.
- A value would have to be guessed. Never invent a sample, count or event result.
- A spoofed client claim grants a valuable event (`clientTrustedValuables > 0`). Record the evidence id and report BLOCKED.

This preview has no bundled netcode sampler. Use the owner's tools or a log they already export.
