---
name: support-desk-kb-approval-batch
description: "Use when knowledge base entries were added or edited and the reviewer needs to see which ones need a fresh approval before drafts may reuse them."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-23-support-moderation-desk v2.1.0). `node engine/lens.mjs <pack-dir>/pack.json` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Knowledge review

Check every knowledge entry's revision against the reviewer's approved list. An edit to the question, answer or source needs a fresh human review, and purchase, moderation and safety answers are never reused automatically.

Rubric lines this informs: `answers:1` and `answers:2`.

## Steps

1. Input: `kb.json` in the intake folder, with `entries` (a list of `{ question, answer, source, topic }`, plus explicit boolean `usedInDraft` on every `purchase` entry and optional `editedAfterApproval`/`usedInDraftAfterEdit`), `approvedRevisions` (the reviewer's list of approved revision digests), and `editChecks` (owner-run edit-reset check rows `{ source, editedField, approvalReset, usedInDraftAfterEdit }`). `support/fixture/kb.json` is a synthetic example. If `.grokbot-team/artifacts/patch-notes-draft/` from Patch Notes (20) is present, check whether any known-issue KB entry is now stale after a fix and flag it for human review (never approve or edit it automatically).
2. Check each entry: `node support/build-pack.mjs <intake-dir> --kb-revisions`. It prints each entry's source, question, revision and whether that revision is approved.
3. A `revision` of null means a field is missing or looks sensitive (an email, a handle, a phone number, a long number, a secret word, a payout address, or any link outside `profile.officialDomains`): draft a fix for the reviewer, or ask the owner whether the studio's own help domain should be added to `profile.officialDomains`. An entry that is not approved is new or was edited since its approval.
4. Draft the approval request locally: entry number, question, source and status. Approve nothing yourself.
5. For the pack: `node support/build-pack.mjs <intake-dir> --out <dir>` fills `kb.entries`, `kb.entriesGuardPass` (entries not refused), `kb.approved`, `kb.approvedShare`, `kb.purchaseRepliesWithoutReview` (purchase replies that skipped human review, must be 0), and `kb.editResetsApproval` from the owner's `editChecks` (or `editedAfterApproval` rows) in `kb.json`.
6. Stop: without `editChecks` (or `editedAfterApproval` rows with `usedInDraftAfterEdit`), `answers:2` stays U until the owner supplies edit-reset evidence. Without at least one `purchase` entry carrying explicit `usedInDraft`, `purchaseRepliesWithoutReview` stays undefined (`answers:2` reads U; games without purchases select `rubricProfile: "no-purchases"`). Without `approvedRevisions` no entry is approved. Record that, mark nothing approved, and ask the reviewer for the list. Only the reviewer adds a revision to the list.

## Output

A local approval request for the reviewer and the `kb` counts for the pack.
