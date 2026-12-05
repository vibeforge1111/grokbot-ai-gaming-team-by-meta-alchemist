---
name: retention-cohorts-export-check
description: "Use when a new or changed session export arrives and you need to confirm it is anonymous and well formed before any retention analysis."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-27-retention-cohort-analytics v2.1.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Export review

Check an export against the engine's strict schema before analysis. Rejected rows are counted with their reasons; the original rows are never copied.

Rubric lines this informs: `privacy-in:1`.

## Steps

1. Input: the candidate `input.json`.
2. Run `node cohorts/scenario.mjs input.json --out pack-dir` and read `metrics.privacy` in `pack-dir/pack.json`: `piiAccepted`, `rawIdsAccepted` and `refusedPersonalOrRawId` must be 0, and `refusedShare` must stay at or below `profile.maxRefusedShare`. The engine refuses rows with personal fields, raw ids (anything other than `sub_` plus 32 hex), timestamps or unknown fields, without copying those row values into any pack file. If personal or raw-id rows were present in the supplied export, `privacy-in:1` fails at level 2; whenever `refusedShare > profile.maxRefusedShare`, `privacy-in:1` fails at level 2 and `retention:1` and `retention:2` read U so dropped rows never bias D1/D7/D30. The refused row positions and reasons are recorded in `pack-dir/artifacts/schema-check.json`.
3. Check window start: if the export begins after launch day 0, confirm each event carries `firstPlayDay` or `input.json` sets `exportStartDay` with `excludeEdgeCohort: true` so returning veterans are not misclassified into cohort 0 (`math.leftCensoredCohorts == 0`).
4. For a game with no export yet: `node cohorts/probe-only.mjs --profile profile.json --git-sha <sha> --live-sha <sha> --out pack-dir`. It records the pre-export schema and engine diagnostics and leaves all 10 scored rubric lines U (`0/100`, coverage `0`) until real export rows arrive.
5. Record the refused-row counts and reasons, never the rows themselves, and confirm that the build references and the reporting day boundary are known.
6. Stop: if the export holds names, emails, handles or raw ids, or drops more rows than `profile.maxRefusedShare`, stop and ask the owner to fix the exporter before running retention analysis; never clean raw personal rows yourself.

## Output

A local note of refused counts and reasons, and the `privacy` group in the pack.
