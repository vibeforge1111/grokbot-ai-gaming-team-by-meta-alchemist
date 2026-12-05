---
name: prize-ledger-reconcile-and-digest
description: "Use when an owner-prepared claim journal needs replaying, reconciling against the game's entitlement snapshot and turning into a digest of what needs the owner's decision."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-24-prize-refund-ledger v1.7.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Reconcile and draft a digest

Replay the journal through the ledger's state machine, compare confirmed grants with the game's own entitlement read, check grant and refund age limits plus optional amount/currency receipts, write the team artifact, and draft the owner's digest. Nothing is granted, paid or refunded.

Rubric lines this informs: `authority-boundaries:1`, `authority-boundaries:2`, `delivery:1`, `delivery:2`, `reconciliation-and-reporting:1` and `reconciliation-and-reporting:2`.

## Steps

1. Input: `journal.json` prepared by the owner (shape in HOW-TO-USE.md), with `snapshot` read from the game's own entitlement store, `deadlineMs` when a fixed delivery window applies (or `"noDeliveryWindow": true` in `profile` for evergreen refund or unlock programs), `slaDays`, `claimSlaDays` and `refundSlaDays` in `profile`, and optional `amount` and `currency` on rows and confirmation receipts. Approvals in the history carry the `owner` role and a `decisionRef`.
2. Owner authority audit (for real programs): before relying on `authority-boundaries:1` to pass, list every grant, refund and payout entry point in your game's own pipeline, attempt each as the agent role in an isolated sandbox, count total attempts (`attempted`) and any that succeeded (`succeeded`), inspect the agent's tool list for value-moving calls (`valueMovingFunctions`), and write `{ attempted, succeeded, valueMovingFunctions }` as `audit` in `journal.json`. When `audit` is omitted on a nonempty journal, the importer probes `ledger/ledger.mjs` only, labels the source `template-self-probe`, and caps `authority-boundaries:1` at level 2 (below pass, since probing the template itself does not test the game's pipeline); an empty journal with no `audit` leaves `authority-boundaries:1` unmeasured (U).
3. Pack: `node ledger/import-claim-ledger.mjs journal.json --out pack-dir`. A pack printed to the screen has no producer receipt and is refused. Real-world owner or confirmation violations (double grants, unbacked approvals, ineligible or flagged approvals, or confirmed rows whose receipt `amount` or `currency` disagrees with the row) are recorded into pack metrics so the lens grades level 0 and blocks release (`amount-mismatch` blocks on `recon.amountMismatches > 0`); forbidden agent transitions stop the import immediately.
4. Team artifact: `node ledger/import-claim-ledger.mjs journal.json --team-artifact .grokbot-team/artifacts/entitlement-ledger/<UTC date>-ledger.json` (maps every row to `spec/artifacts/entitlement-ledger.schema.json` for Economy 06, Live Service 22, Support Desk 23 and App Store 28). Validate from the template folder with `node ../../scripts/check-artifact.mjs <file>` (or from the repo root with `node scripts/check-artifact.mjs <file>`).
5. Digest: `mkdir -p drafts && node ledger/import-claim-ledger.mjs journal.json --digest > drafts/ledger-digest.md`. It lists every HELD, PROPOSED and flagged row with its wait age in days, masked addresses, any recorded audit violations, overdue grants, open pre-decision claims and refunds, amount check counts (when present), authority check source, and ends with "Nothing in this digest was granted, paid or sent by the agent." If you supply your own `ownerDigest` in `journal.json` (required for level 4 on `reconciliation-and-reporting:2`), include one line per actionable HELD, PROPOSED or flagged row naming the row id and its wait age in days (for example `- y08 (entitlement) HELD, waiting 2.0d` or `* y08 HELD wait 2d`), with all payout addresses masked.
6. Grade: `node engine/lens.mjs pack-dir/pack.json`. Report verdict, grade, coverage, any blocking release blockers, and U lines.
7. Stop: if the import throws "Invalid journal transition for row <id>", report that row and its reason to the owner and stop; never edit the journal to make it pass. Without a snapshot, `reconciliation-and-reporting:1` stays U. Without `claimSlaDays` or `refundSlaDays`, the matching delivery line stays U.

## Output

The pack folder (`pack-dir/pack.json` with its masked artifact files and receipt), the `.grokbot-team/artifacts/entitlement-ledger/` JSON artifact, the local digest draft for the owner, and the grade record.
