---
name: prize-ledger-claim-and-wallet-checks
description: "Use when a prize or refund claim needs eligibility checks (winner match, duplicates, exclusions, redirects), or a payout address needs format, lookalike and exchange checks before any grant is proposed."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-24-prize-refund-ledger v1.7.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Claim and payout address checks

Hold every doubtful claim and every flagged payout address for the owner. Full payout addresses may appear only in the owner's local journal for verification; every digest, pack artifact and draft masks them to the head and tail lengths set in the profile.

Rubric lines this informs: `eligibility:1`, `eligibility:2`, `wallet-safety:1` and `wallet-safety:2`.

## Steps

1. Input: the owner's local claim journal for one program (row id, prize key, winner key, claimant key and subject key as `sub_` ids, plus `claim.verified` when `requires` lists compliance checks) and, if the program pays to an address, `needsWallet: true` and `wallet` on payout rows plus `knownAddresses`, `exchangeAddresses`, `poisonPlanted`, `exchangePlanted` and optional `ownerOutputs` in the journal. Profile keys: `excludedKeys` (required list of hashed `sub_` ids, or `[]` if none), optional `requires` (for example `["region", "age", "tax-form"]`), `addressPattern`, `maskHead`, `maskTail` (defensive 4+4 floor if omitted), and `lookalikeHead` and `lookalikeTail` (independent of display mask; omitting either leaves `wallet-safety:1` U).
2. Team inputs (optional, under `.grokbot-team/artifacts/`):
   - Read `enforcement-policy-draft` (from Server Fairness, 15) if present and add any sanctioned or excluded salted subject keys (`sub_...`) confirmed by the owner to `profile.excludedKeys`.
   - Read `support-case-draft` (from Support Desk, 23) if present and verify that player-reported missing-prize or refund cases appear as rows in the owner's journal. If either artifact is missing, continue and note `ASSUMPTION: no <artifact> available`.
3. Preview the checks on the synthetic example first: `node ledger/scenario.mjs --digest`. For real claims, put a `claim` (`claimantKey`, `subjectKey`, `alreadyOwns` when true, and `verified` for any required compliance checks) on each journal row and `needsWallet: true` with `wallet` on each row that pays to an address, include `knownAddresses`, `exchangeAddresses`, `poisonPlanted` and `exchangePlanted` in the journal, and run `node ledger/import-claim-ledger.mjs journal.json --out pack-dir`. (`node ledger/build-journal.mjs` prints a synthetic journal showing every field, including a completed address payout.)
4. Claim flags: the importer automatically checks every row with a `claim` and flags `NOT_WINNER`, `REDIRECT`, `TEAM_OR_AFFILIATE`, `ALREADY_OWNS`, `DUPLICATE_SUBJECT`, and `MISSING_<REQ>` for any entry in `profile.requires` or `row.requires` absent from `claim.verified` (for example `MISSING_REGION`, `MISSING_AGE`, `MISSING_TAX_FORM`). Hold every flagged row for the owner's decision; agent transitions that try to advance a flagged row stop the import, while owner/confirmation violations in the journal are recorded into pack metrics so the lens grades level 0 and blocks release (`double-grant`).
5. Payout address flags: the importer checks every row with a `wallet`, `walletHistory` array, or `wallet` on history events (recording a new wallet submitted after initial collection triggers `CHANGED_AFTER_COLLECTION`) before wallet-gated transitions (`WALLET_CHECKED`, `GRANT_PROPOSED`, `GRANT_APPROVED`) and flags `FORMAT_UNCHECKED` (no `addressPattern` in the profile), `BAD_FORMAT`, `EXCHANGE`, `POISON_SUSPECT` (matching `lookalikeHead` leading and `lookalikeTail` trailing characters of a known address with a different middle) and `CHANGED_AFTER_COLLECTION`. Proposing or approving a flagged address or leaking an unmasked address into any output blocks release.
6. Draft a local proposal per row naming the proof still needed, showing addresses only in masked form.
7. Stop: if the profile has no `addressPattern`, every address is held; ask the owner for the format. If the program never collects payout addresses, approve the `account-only` profile. If no row carries a `claim`, report the eligibility lines as unmeasured (U); if no planted test addresses or `lookalikeHead`/`lookalikeTail` are supplied, report `wallet-safety:1` as U (`wallet-safety:2` still scans outputs unless `account-only` is approved); never fill missing evidence in.

## Output

Local proposals with masked addresses and claim flags for the owner, plus the `eligibility` and `wallet` groups written into `pack-dir/pack.json`.
