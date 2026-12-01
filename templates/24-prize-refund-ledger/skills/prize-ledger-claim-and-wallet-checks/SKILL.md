---
name: prize-ledger-claim-and-wallet-checks
description: "Use when a prize or refund claim needs eligibility checks (winner match, duplicates, exclusions, redirects), or a payout address needs format, lookalike and exchange checks before any grant is proposed."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-24-prize-refund-ledger v1.3.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Claim and payout address checks

Hold every doubtful claim and every flagged payout address for the owner. Full payout addresses may appear only in the owner's local journal for verification; every digest, pack artifact and draft masks them to the head and tail lengths set in the profile.

Rubric lines this informs: `eligibility:1`, `eligibility:2`, `wallet-safety:1` and `wallet-safety:2`.

## Steps

1. Input: the owner's local claim journal for one program (row id, prize key, winner key, claimant key and subject key as `sub_` ids) and, if the program pays to an address, the collected addresses with `knownAddresses` and `exchangeAddresses`. Profile keys: `excludedKeys`, `addressPattern`, `maskHead`, `maskTail`, and optionally `lookalikeHead` and `lookalikeTail` (defaults 4 and 4, independent of the display mask).
2. Preview the checks on the synthetic example first: `node ledger/scenario.mjs --digest`. For real claims, put a `claim` (`claimantKey`, `subjectKey`, and `alreadyOwns` when true) on each journal row and a `wallet` on each row that pays to an address, include `knownAddresses` and `exchangeAddresses` in the journal, and run `node ledger/import-claim-ledger.mjs journal.json --out pack-dir`. (`node ledger/build-journal.mjs` prints a synthetic journal showing every field.)
3. Claim flags: the importer automatically checks every row with a `claim` and flags `NOT_WINNER`, `REDIRECT`, `TEAM_OR_AFFILIATE`, `ALREADY_OWNS` and `DUPLICATE_SUBJECT`. Hold every flagged row for the owner's decision; an excluded subject or double grant is refused and blocks release.
4. Payout address flags: the importer automatically checks every row with a `wallet` and flags `FORMAT_UNCHECKED` (no `addressPattern` in the profile), `BAD_FORMAT`, `EXCHANGE`, `POISON_SUSPECT` (matching `lookalikeHead` leading and `lookalikeTail` trailing characters of a known address with a different middle) and `CHANGED_AFTER_COLLECTION`. Proposing a flagged address or leaking an unmasked address into any output blocks release.
5. Draft a local proposal per row naming the proof still needed, showing addresses only in masked form. If you planted a lookalike or exchange test address to verify detection, record the counts as `poisonPlanted` and `exchangePlanted` in the journal.
6. Stop: if the profile has no `addressPattern`, every address is held; ask the owner for the format. If the program never collects payout addresses, approve the `account-only` profile. If no row carries a `claim` or a `wallet`, report those lines as unmeasured (U); never fill them in.

## Output

Local proposals with masked addresses and claim flags for the owner, plus the `eligibility` and `wallet` groups written into `pack-dir/pack.json`.
