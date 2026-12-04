---
name: live-service-trust-file-to-shared-ledger
description: "Use when turning a confirmed save, recovery, payment, privacy or service finding into a local ticket draft, or a proposed change to an existing ticket, for the human to review and file in their tracker."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-22-live-service-trust v1.7.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. A line that does not apply to your game is marked not applicable only through an approved rubric profile.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> - A measured release blocker sets the grade to 0 and the verdict to BLOCKED, whatever the other lines score.

Created by @meta_alchemist (https://x.com/meta_alchemist).

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Draft a finding

The shared ledger is your team's issue tracker or shared findings list. This skill only prepares a local draft for it; the human reviews and files.

## Inputs

- The latest grade record from `node engine/lens.mjs <pack.json>` (including `packId`, `gitSha`, `liveSha`, `blocking`, and `tickets`).
- Optional `tracker-export` from `.grokbot-team/artifacts/tracker-export/` (the owner's read-only issue list) and the project's severity policy.

## Method

1. Read the newest `tracker-export` if present. Derive existing counts only from that export, never from memory.
2. For each measured finding (or confirmed release blocker), match against existing tickets by root cause, reproduction signature and build.
3. If an existing ticket covers the same root cause, ask the owner to confirm the match and draft a local amendment citing `gbf-22-live-service-trust`, `packId`, `gitSha`, `liveSha` and the artifact ids.
4. Otherwise draft a new local ticket under `.grokbot-team/artifacts/ticket-draft/` with expected vs observed behavior, severity (P0 for release blockers), confidence, build ids, `packId` and artifact ids. Record independent fixer and verifier fields for closure checks.
5. If an error was in an earlier grade or capture rather than the game, place it in a separate local audit corrections list instead of filing a game bug.
6. If Bug Desk (template 18) is in use, leave the local drafts in `.grokbot-team/artifacts/ticket-draft/` so Bug Desk can group cross-template duplicates.

## Output

Local ticket drafts (or proposed updates to existing tickets) saved under `.grokbot-team/artifacts/ticket-draft/` for human review, plus any local audit corrections note. Nothing is posted or filed automatically.

## Stop

- No `tracker-export` is available: write `ASSUMPTION: no tracker-export available`, draft new local tickets only, and note that duplicate matching against existing tracker items did not run.
- A line is UNMEASURED (`U`) or NOT_RUN with no measured finding in `tickets`: do not file a ticket draft for it; list it as unmeasured in the report instead. When the engine emits a ticket candidate on a `U` line because a complete receipt row or measured condition failed (citing that the failure was measured on an incomplete line), draft that local ticket and include the engine's note.
- Evidence contains unredacted player or payment identifiers: stop and ask for a redacted copy before referencing it in a draft.

Record skipped capture or execution as NOT_RUN.
