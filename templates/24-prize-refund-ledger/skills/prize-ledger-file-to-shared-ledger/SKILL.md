---
name: prize-ledger-file-to-shared-ledger
description: "Use when an observed defect needs a local ticket draft or a proposed amendment to a known issue."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-24-prize-refund-ledger v1.7.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Draft a tracker change

Prepare a local ticket draft or proposed amendment for the human to review and file. Never file, send or modify external trackers automatically.

## Inputs

- The latest grade record from `node engine/lens.mjs pack-dir/pack.json` (including `packId`, `gitSha`, `liveSha`, `blocking` and `tickets`).
- Optional human-supplied `tracker-export` under `.grokbot-team/artifacts/tracker-export/`.

## Steps

1. Read the newest `tracker-export` if present. Never invent ticket counts or ids from memory.
2. Match each measured finding or release blocker against existing tickets by root cause, row/check signature and build.
3. If an existing ticket matches, ask the owner to confirm and draft a local amendment citing `gbf-24-prize-refund-ledger`, `packId`, `gitSha`, `liveSha` and the relevant artifact ids.
4. Otherwise draft a new local ticket under `.grokbot-team/artifacts/ticket-draft/` containing proposed title, expected vs observed behavior, severity (P0 for release blockers), build ids, `packId`, artifact ids and an acceptance check. Never include full payout addresses, handles or raw account ids.
5. Leave unmeasured (`U`) lines in the report's evidence request list; never file a defect ticket for a `U` line.

## Output

Local ticket drafts or proposed amendments saved under `.grokbot-team/artifacts/ticket-draft/` for human review.

## Stop

- No `tracker-export` is available: write `ASSUMPTION: no tracker-export available`, draft new local tickets only, and note that duplicate matching did not run.
- Finding is `U` or `NOT_RUN`: do not draft a ticket; ask for the missing evidence instead.
- Any evidence snippet contains an unmasked payout address or personal data: stop and mask or redact before drafting.
