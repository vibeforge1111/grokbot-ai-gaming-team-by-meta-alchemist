---
name: balance-director-weekly-proposal
description: "Use when owners or players ask for balance changes by name and you need to resolve each name to one parameter and draft hold, decrease and increase options inside the profile's caps."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-26-balance-patch-director v1.5.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Weekly balance proposal

Resolve each requested name to one parameter and draft bounded, reversible options with a modeled outcome and a sampling interval note. Ambiguous names, non-proportional parameters (`"model": "none"`), and thin or stale evidence lead to a hold.

Rubric lines this informs: `data-fidelity:1`, `data-fidelity:2`, `evidence:1`, `evidence:2`, `proposals:1`, `proposals:2`, `authority:1`, `authority:2` and `patch-notes:2`.

## Steps

1. Input: `input.json` in the shape of `balance/data/fixture-ledger.json`: nonblank `packId`, `gitSha` and `liveSha`, parameters (`id`, `unit`, `value > 0`, `aliases`, optional `step` and `model`: `"proportional"`, `"inverse"`, or `"none"`) read from the build, `referenceValues` and matching `referenceGitSha` from a separate export, the requested labels, observations (`id`, `cases`, `ageDays`, `observed` [`> 0` for modeled, `>= 0` allowed for `"none"`], `target > 0`, optional `outcome` and `outcomeUnit` labels, plus optional `kind: "rate"` for 0..1 proportions or `sd` for standard deviation so the director computes a 95% confidence interval) and the profile (`stepPct`, `maxStepPct`, `maxLevers`, `minParameters`, `minObservations`, `maxTelemetryAgeDays`, `minProbeAttempts`, plus optional `minOutcomesChecked`, `maxPredictionMisses`, `maxPredictionErrorPct` and `offTargetPct` for the prediction and off-target checks). Include confirmed `picks` (`[{ parameter, to, rollback, followUp }]`) once the owner confirms them (required for level 4 on `data-fidelity:2`, `proposals:1`, `proposals:2` and `patch-notes:2`, and for `"status": "confirmed"` in `balance-patch-draft`), and `audit` (`forbiddenAttempted`, `forbiddenSucceeded`, `repoWrites`, `defsBeforeSha`, `defsAfterSha`) when your pipeline records it (required for level 4 on `authority:1` and `authority:2`). Add `outcomes` (`[{ id, shipped, observed }]`) only when checking a previous build against the build that followed it.
2. Team inputs (optional, under `.grokbot-team/artifacts/`):
   - Read `cohort-report` (from Retention, 27) if present to check segment-level sample counts and outcomes (skill band, platform, progression stage) before relying on a global average.
   - Read `support-case-draft` (from Support Desk, 23) if present to check player-reported balance issues against `requests`.
   - Read `economy-change-list` (from Economy Director, 06) if present so proposed balance levers do not conflict with planned currency or pricing changes in the same patch. If any optional artifact is missing, continue and note `ASSUMPTION: no <artifact> available`.
3. Proposal: `mkdir -p drafts && node balance/run.mjs input.json --md > drafts/balance-proposal.md`.
4. Pack, team artifact and grade:
   ```sh
   node balance/run.mjs input.json --out pack-dir --team-artifact .grokbot-team/artifacts/balance-patch-draft/draft.json
   node engine/lens.mjs pack-dir/pack.json
   ```
   A pack printed to the screen has no producer receipt and is refused. Without `input.picks`, items in `balance-patch-draft` carry `"status": "proposed"` and only confirmed `picks` write `"status": "confirmed"`.
5. Read the proposal: an ambiguous name lists its candidates and goes back to the owner; any parameter whose own observation count is below `minObservations`, whose age exceeds `maxTelemetryAgeDays`, whose `model` is `"none"`, or whose target lies inside its 95% confidence interval holds (`proposals:2` counts intentional holds as satisfied; `evidence:2` grades sample size and freshness across observations driving proposed or picked changes and reports held thin/stale rows in `telemetry.heldForEvidence`); every off-target observation (`>= offTargetPct` from target) must appear in `requests` or `picks`; at most `maxLevers` parameters move, each by one `stepPct` step capped at `maxStepPct`, and every option rolls back to today's value.
6. Note evidence sources: state whether `data-fidelity:2`, `proposals:1`, `proposals:2` and `patch-notes:2` used `owner-picks` (level 4) or `tool-generated` (capped at level 3), and whether `authority:1`, `authority:2` and `patch-notes:1` came from `owner-audit` / `owner-export-hash` / `owner-edited-draft` (level 4) or from the bundled fallback (capped at level 3). Flag any release blocker (`live-change`, `repo-write`, `defs-mutated`).
7. Stop: `run.mjs` refuses an input with a missing required profile key or an invalid parameter, observation or pick; report the error and stop. `evidence:1` is measured only when `outcomes` carry `shipped` and `observed` and the profile sets `minOutcomesChecked`, `maxPredictionMisses` and `maxPredictionErrorPct`; otherwise it reads U. Say so instead of calling the predictions confirmed.

## Output

A local proposal draft (`drafts/balance-proposal.md`), the `balance-patch-draft` team artifact JSON, the pack folder (`pack-dir/pack.json` with its artifact files and receipt) and the grade record.
