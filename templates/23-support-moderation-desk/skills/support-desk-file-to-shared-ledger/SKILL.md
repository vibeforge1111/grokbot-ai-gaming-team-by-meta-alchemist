---
name: support-desk-file-to-shared-ledger
description: "Use when an observed defect needs a local ticket draft or a proposed amendment to a known issue."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-23-support-moderation-desk v2.1.0). `node engine/lens.mjs <pack-dir>/pack.json` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Draft a tracker change

Turn measured support or moderation findings into local ticket drafts or amendments to known issues without ever filing them automatically.

## Inputs

- The grade record (`packId`, `gitSha`, `liveSha`, measured findings, and artifact ids).
- Optional human-supplied local tracker export (`.grokbot-team/artifacts/tracker-export/` or owner path) listing open issues.

## Steps

1. Read the newest local tracker export if available. If none exists, note `ASSUMPTION: no tracker-export available` and proceed with new ticket drafts only.
2. For each measured finding (level below 3 or active release blocker), match the root cause and affected build against existing open issues.
3. For a new issue, draft a local ticket with: proposed title, observed behavior, build (`gitSha` and `liveSha`), `packId`, artifact ids, and a concrete acceptance check.
4. For an existing issue, draft a suggested amendment citing the existing issue key, the new `packId`, build ids, and artifact ids.
5. Keep all unmeasured (`U`) lines out of ticket drafts; list them separately as evidence requests.
6. Save the local drafts under `.grokbot-team/artifacts/ticket-draft/<UTC date>-support-findings.json` (and Markdown summary if requested) for human review.

## Output

Local ticket drafts or issue amendment drafts in `.grokbot-team/artifacts/ticket-draft/`, plus a separate list of unmeasured evidence requests.

## When to stop

- No measured findings exist: write no ticket drafts and report that all measured lines passed.
- A finding contains personal identifiers or raw player message text: stop and redact it before writing any draft.
- Never post, submit or sync drafts to an external tracker.
