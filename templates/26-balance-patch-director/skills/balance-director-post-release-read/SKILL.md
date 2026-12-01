---
name: balance-director-post-release-read
description: "Use when a balance change has shipped and you need to compare like-for-like observations from the previous and current build against what the model predicted."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-26-balance-patch-director v1.5.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Post-release measurement

Compare the model's prediction for the value that actually shipped with what the new build measured, like for like. Keep build identities separate: never overwrite the previous build's `gitSha` or `liveSha` with the new build's ids, and never grade the new build's freshness (`evidence:2`) inside the old build's pack.

Rubric lines this informs: `evidence:1` (post-release prediction check against the previous build's baseline) and `evidence:2` (on a separate pack for the new build).

## Steps

1. Input:
   - The previous build's `previous.json` (keeping its original `packId`, `gitSha`, `liveSha`, `parameters` and `observations`).
   - The new build's `current.json` (with the new build's `packId`, `gitSha`, `liveSha`, updated `parameters`, `referenceValues` and fresh `observations` in the same unit and window).
   - For each changed parameter, the value that actually shipped (`shipped`) and the new build's measured outcome (`observed`).
2. Check predictions (`evidence:1`) on the previous baseline: add `outcomes` (`[{ "id": "<parameter id>", "shipped": <shipped value>, "observed": <new build value> }]`) to a copy of `previous.json` (`previous-followup.json`), and confirm `profile.minOutcomesChecked`, `profile.maxPredictionMisses` and `profile.maxPredictionErrorPct` are set. Record the new build's `liveSha` in your comparison note alongside each outcome row.
   ```sh
   node balance/run.mjs previous-followup.json --out pack-previous-followup
   node engine/lens.mjs pack-previous-followup/pack.json
   ```
   Read `pack-previous-followup/artifacts/model-check.json` for each parameter's `from`, `shipped`, `prediction`, `observed` and `errorPct`. A row without `shipped` is skipped so unshipped tool picks are never graded.
3. Grade the new build's observation freshness (`evidence:2`) separately:
   ```sh
   node balance/run.mjs current.json --out pack-current
   node engine/lens.mjs pack-current/pack.json
   ```
   Never mix the new build's `observations` into `previous-followup.json`.
4. Add what the tool cannot see: check optional `.grokbot-team/artifacts/cohort-report/` (from Retention, 27) if present alongside case counts, windows, sampling intervals, and any change in player segments or concurrent patches between the two builds. If `cohort-report` is missing, note `ASSUMPTION: no cohort-report available`.
5. Draft a follow-up naming where the model missed and a likely reason (another change, a different population, or a response that does not fit `"proportional"` or `"inverse"`, in which case switch the parameter's `model` to `"inverse"` or `"none"` for future runs).
6. Stop: if units, windows or populations differ, say the comparison is not like for like and draw no conclusion. If the profile has no `maxPredictionErrorPct`, ask the owner for it; never pick a tolerance yourself.

## Output

Two clean, build-separated pack folders (`pack-previous-followup/` with `model-check.json` for `evidence:1`, and `pack-current/` for `evidence:2` on the new build), a local comparison table citing both builds' `liveSha`, and a follow-up draft for the owner.
