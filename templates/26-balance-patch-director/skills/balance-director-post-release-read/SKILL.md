---
name: balance-director-post-release-read
description: "Use when a balance change has shipped and you need to compare like-for-like observations from the previous and current build against what the model predicted."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-26-balance-patch-director v1.1.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Post-release measurement

Compare the predicted outcome with what the new build measured, like for like. `balance/run.mjs` does the numeric check when the input carries `outcomes`. The like-for-like judgement (same unit, window and population) is yours.

Rubric lines this informs: `evidence:1` (predictions against measured outcomes) and `evidence:2` on the new build; the result feeds the next proposal.

## Steps

1. Input: the previous build's `input.json` with the proposal it produced, and the new build's measured value for each changed parameter, in the same unit and window.
2. Add those values to the previous input as `outcomes` (`[{ "id": "<parameter id>", "observed": <value> }]`) and make sure the profile has `maxPredictionErrorPct`.
3. Run `node balance/run.mjs previous.json --out pack-dir` and grade `pack-dir/pack.json`. The `model-check` artifact lists each prediction, the measured outcome and the error in percent. A miss is an error above the tolerance.
4. Add what the tool cannot see: case counts, windows and any change in population between the two builds.
5. Draft a follow-up naming where the model missed and a likely reason (another change, a different population, a response that is not proportional).
6. Stop: if units, windows or populations differ, say the comparison is not like for like and draw no conclusion. If the profile has no `maxPredictionErrorPct`, ask the owner for it; never pick a tolerance yourself.

## Output

The pack folder with the `model-check` artifact, a local comparison table and a follow-up draft for the owner.
