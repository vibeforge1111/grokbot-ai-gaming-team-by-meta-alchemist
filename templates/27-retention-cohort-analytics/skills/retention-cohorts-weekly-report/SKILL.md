---
name: retention-cohorts-weekly-report
description: "Use when a de-identified session export needs D1, D7 and D30 retention by first-play week, with ranges, small cohorts hidden and a recount check."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-27-retention-cohort-analytics v2.0.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Weekly cohort report

Group players by first-play week and count a return only after its day has fully passed. Every rate carries a range, small cohorts stay hidden, and an independent recount checks the totals.

Rubric lines this informs: `correctness:1`, `correctness:2`, `confidence:1`, `confidence:2`, `retention:1`, `retention:2`, `privacy-in:2`, `reporting:1` and `reporting:2`.

## Steps

1. Input: `input.json` with `events` (`sub_` player key, whole day number, optional `segment` code, optional `firstPlayDay`), `today` (the first unfinished day), optional `exportStartDay` and `excludeEdgeCohort` (when the export begins after launch day 0), the build ids (`packId`, `gitSha`, `liveSha`) and the profile (`minCellSize`, `allowedSegments`, `minCohorts`, `minMatureD7Cohorts`, `maxMissingDayGaps`, `minRates`, `maxWilsonWidth`, `maxRefusedShare`, `minSegments`, `minPlayers`, `minDays`, `targetD1`, `targetD7`, `targetD30`, `minProbeAttempts`, plus `"rubricProfile": ["no-segments"]` inside `profile` when approved for a single-platform game). Add `audit` only from a real audit of the export pipeline. `fixtures/sample-input.json` shows the shape with synthetic rows.
2. Markdown report: `mkdir -p drafts && node cohorts/scenario.mjs input.json --report > drafts/retention-report.md`.
3. Team artifact (`cohort-report`): `node cohorts/scenario.mjs input.json --cohort-report .grokbot-team/artifacts/cohort-report/<UTC date>-weekly.json`. This writes the schema-compliant JSON (`cohort`, `segment`, `day`, `rate`, `interval`, `suppressed`) with zero player ids and small cohorts hidden (`suppressed: true`, `rate: 0`) for Game Loop (05), Economy (06), Producer (12) and Balance Patch (26).
4. Pack and grade: `node cohorts/scenario.mjs input.json --out pack-dir`, then `node engine/lens.mjs pack-dir/pack.json`. The `--out` folder holds the pack, its artifact files and the producer receipt. A real pack without that receipt is refused.
5. Check the report: every rate has a range, cohorts under `minCellSize` read hidden, a cell whose day has not passed reads "not yet mature", the pooled rates match the recount (`math.recountMismatches` is 0), logging has no unexpected empty-day gaps (`math.missingDayGaps <= maxMissingDayGaps`), and no left-censored first cohort mixes veterans with new players (`math.leftCensoredCohorts` is 0).
6. Stop or NOT_RUN: rows with personal fields, raw ids, timestamps or unknown fields are refused and warned in the report; any refused personal or raw-id row fails `privacy-in:1` at level 2, and whenever `refusedShare` exceeds `profile.maxRefusedShare`, `privacy-in:1` fails at level 2 and `retention:1` and `retention:2` read UNMEASURED so biased rates are never passed. Stop and run `retention-cohorts-export-check` to fix the export. A player's segment is the one on their first day of play. `segments.conflicts` counts players whose first day carries two codes: fix the export before you compare segments. With no `audit` in the input, `reporting:1` and `privacy-in:2` read U: say so, and do not fill them in. Any measured privacy release blocker (`pii-accepted`, `raw-ids-accepted`, `ids-in-outputs`, `individual-export`) blocks release with grade 0.

## Output

A local Markdown report draft (`drafts/retention-report.md`), the local `cohort-report` JSON artifact (`.grokbot-team/artifacts/cohort-report/`), the pack folder (`pack-dir/pack.json` with its artifact files) and the grade record.
