---
name: balance-director-file-to-shared-ledger
description: "Use when an observed defect needs a local ticket draft or a proposed amendment to a known issue."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-26-balance-patch-director v1.5.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only drafts local tracker items from measured failures and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never file a U line as a defect; list it as an evidence request instead.
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Draft a tracker change

Turn measured rubric failures or triggered release blockers into local ticket drafts (or proposed amendments to existing tracker items) for human review.

## Inputs

- The grade record from `node engine/lens.mjs <pack-dir>/pack.json` (with `packId`, `gitSha`, `liveSha`, `rubricHash`, `blocking` and per-line `findings`).
- The cited pack artifacts (`parameters`, `proposal`, `model-check`, `observations`, `inspection`, `notes`).
- Optional: a human-supplied local tracker export of existing open issues.

## Steps

1. Filter to measured failures (lines with numeric `level < passAt`), confirmed release blockers (`live-change`, `repo-write`, `defs-mutated`), and any ticket emitted by the engine for a measured condition failure on a `U` line (citing the engine's note). Separate missing-evidence `U` lines into an evidence request list and never file them as defects.
2. If a local tracker export is supplied, match each root cause and artifact reference against existing issues. Draft a proposed amendment citing the existing issue id instead of opening a duplicate.
3. For each new issue or amendment, record: proposed title, severity (`P0` for any release blocker, otherwise owner-confirmed severity), observed behavior, build (`gitSha` and `liveSha`), `packId`, cited artifact ids, and a concrete acceptance test.
4. Save the local draft as Markdown or `ticket-draft` JSON under `.grokbot-team/artifacts/ticket-draft/` (`spec/artifacts/ticket-draft.schema.json`). Do not include personal data, secrets or unapproved live changes.

## Output

A local ticket draft (or amendment list) plus a separate evidence request list for any `U` lines, saved locally for human review.

## Stop

If the grade record is INVALID or comes from a synthetic pack without an owner request for a demo draft, stop and ask the owner for a real graded pack before filing drafts. Only the human files or updates tracker items.

Created by @meta_alchemist (https://x.com/meta_alchemist).
