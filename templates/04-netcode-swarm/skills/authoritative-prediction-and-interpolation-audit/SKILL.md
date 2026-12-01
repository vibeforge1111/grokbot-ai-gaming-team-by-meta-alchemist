---
name: authoritative-prediction-and-interpolation-audit
description: "Use when auditing client prediction, interpolation, and which events the server must own, from owner-supplied traces."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Prediction and authority audit

Use this skill to fill `prediction.json` and `authority.json` from owner-supplied traces. It works with any engine or netcode model. Do not assume a specific middleware.

## You need

- `predictionBudgetMs`, `interpolationOvershootMax` and `authorityOwnedMin` in the profile. Stop and ask the owner if one is missing.
- A trace from a real joined session on the build being graded, with predicted and confirmed state for the same ticks.
- The owner's list of event types the server must decide.

## Prediction (`prediction.json`, a trace)

1. For each sampled tick, record the gap between the predicted state and the confirmed state, in milliseconds, as one entry in `errorMs` (a list of numbers). Keep the raw samples. The lens computes the 95th percentile and compares it with `predictionBudgetMs`. Three or more samples are needed for full marks on `prediction:1`.
2. Record the largest interpolation overshoot past the confirmed pose as `maxOvershoot` (one number, in the same unit as `interpolationOvershootMax`; 0 means none).
3. Record `measuredCases`: how many sessions or connections the samples came from.

```json
{ "errorMs": [20, 24, 30, 28, 22], "maxOvershoot": 0, "measuredCases": 5 }
```

The values above are a synthetic example.

## Authority (`authority.json`, a trace)

1. For each event type on the owner's list, check in the trace who decided it.
2. Record `serverOwned`: how many of the listed event types the server decided.
3. Record `missingOwned`: how many listed event types were not decided by the server, or did not appear in the trace at all. It must be 0.
4. Record `clientTrustedValuables`: how many valuable events were accepted from a client claim with no server check. It must be 0.
5. Record `measuredCases`: how many event types you checked.

## Output

Two files for the intake folder, plus one local ticket draft per measured finding.

## Stop when

- There is no trace from the build being graded. Leave the file out so the lines read U, and tell the owner which capture would measure them.
- A value would have to be guessed. Never invent a timestamp or a count.

This preview has no bundled netcode sampler. Use the owner's tools or a log they already export.
