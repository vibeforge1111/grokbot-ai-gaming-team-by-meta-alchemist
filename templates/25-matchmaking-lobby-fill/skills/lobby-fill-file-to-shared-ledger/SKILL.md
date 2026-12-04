---
name: lobby-fill-file-to-shared-ledger
description: "Use when an observed matchmaking defect needs a local ticket draft or a proposed amendment to a known issue."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-25-matchmaking-lobby-fill v1.7.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only drafts findings from it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Draft a tracker change

Turn measured findings from a Matchmaking grade record into local ticket drafts or proposed amendments to existing issues. Never file, post or modify a remote tracker.

## Inputs

- The grade record from `node engine/lens.mjs <pack-dir>/pack.json` (including `packId`, `gitSha`, `liveSha`, `rubricHash`, `blocking` and `tickets`).
- Optional: a human-supplied local tracker export to avoid duplicating already-open issues.

## Steps

1. Filter to measured failures (`level < 3`) and release blockers (`blocking`). Leave all `U` (unmeasured) lines out of ticket drafts; put them in the evidence request list instead.
2. Check the local tracker export (if supplied) for matching root causes and evidence references.
3. For each new finding, draft one local ticket item matching `spec/artifacts/ticket-draft.schema.json`: `title`, `severity` (from the owner's scale, for example P0 to P3), `confidence` (`confirmed`, `likely`, or `unconfirmed`), `sourceTemplate` (`gbf-25-matchmaking-lobby-fill`), `lineId`, `packId`, `evidenceIds`, `status` (`"draft"`), plus observed behavior, build (`gitSha`, `liveSha`), and a measurable acceptance test.
4. For an existing open issue with the same root cause, draft an amendment citing the existing issue id and the new build evidence instead of opening a duplicate.
5. Verify that zero raw seat ids (`sub_...`), player names, handles or personal fields appear anywhere in the drafts.
6. Save the drafts under `.grokbot-team/artifacts/ticket-draft/<UTC date>-<short label>.json` (and Markdown summary if requested) for human review.

## Output

Local ticket drafts or issue amendment drafts ready for human review, plus a separate evidence-request list for any `U` lines.

## Stop conditions

- No grade record exists yet or verdict is `INVALID`: stop and record `NOT_RUN`. Do not draft tickets from ungraded assumptions.
- A draft would contain personal data or a raw `sub_` seat id: strip it and re-verify before saving.
- The owner asks you to file or update the remote tracker directly: decline and hand over the local draft file.
