---
name: store-submission-owner-answers
description: "Use when billing, privacy, login, account deletion, listing or signing questions that only the owner can answer are still open, and you need a questionnaire and the answers.json they fill in."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-28-mobile-store-submission v1.6.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Owner answers

Draft the owner's questionnaire and the `answers.json` the adapter reads. Keys and account credentials stay with the owner.

Rubric lines this informs: `privacy:2`, `store-policy:1`, `store-policy:2`, `signing:2` and `submission:2`, through the answers.

## Steps

1. Input: the latest checklist (its unknown and owner rows) and the target's current policy references from the owner. If team artifacts exist under `.grokbot-team/artifacts/`, read the newest files as references for the owner to confirm (never treat them as final without owner confirmation): `store-asset-manifest/` to prefill listing readiness (`screenshots`, `description`), `trust-records/` to prefill `privacyPolicyUrl` and data/account-deletion references, `access-report/` to note open accessibility disclosures, and `entitlement-ledger/` to flag open billing or refund gaps beside `S1`.
2. Draft a local questionnaire with one question per open item, and either an `answers.json` (for the Capacitor adapter) or `checks.json` rows (for any other engine). Fields the adapter reads: `collectsAccountData`, `sellsDigitalItemsOutsideStoreBilling`, `mobileBuildHidesOutsidePurchases`, `thirdPartyLoginOnly`, `offersAppleOrEquivalentLogin`, `accountDeletionInApp` and `ownerHoldsSigning` (booleans), `privacyPolicyUrl` (a string), `permissionReasons` (permission name to reason), `usageDescriptionReviewed` (iOS `NS*UsageDescription` key to boolean or review note, confirming specific player-facing wording for `P2`), `listing` (`screenshots`, `description`, `ageRating`, `dataSafetyForm`, `appPrivacyLabels`, booleans), and optional informational `guestPlayWithoutAccount` (note: guest play alone does not exempt a third-party sign-in from Sign in with Apple on iOS under guideline 4.8).
3. Ask for an attestation or a sanitized reference for each answer, never a key, password or account credential.
4. For `checks.json` users (non-Capacitor engines), turn each confirmed owner answer into one row in `checks` with `"build": "<liveSha>"`, `"source": "owner answer"`, `"passed": true|false`, and its severity: `perm`/`P2` (blocker), `privacy`/`P4` (high), `privacy`/`P6` (high), `billing`/`S1` (blocker), `accounts`/`S2` (high), `accounts`/`S3` (high), `signing`/`O1` (high), and `listing`/`L-screenshots`, `L-description`, `L-ageRating`, `L-dataSafetyForm`, `L-appPrivacyLabels` (medium). Leave any unanswered item out of `checks` so it stays UNMEASURED.
5. Rerun `node mobile/run.mjs <checks.json or folder> --report` after the owner answers (and `--out pack-dir`, adding `--pack-id <id> --git-sha <sha> --live-sha <sha>` for an adapter folder, when building a pack to grade). An unanswered question stays unknown or UNMEASURED, never pass.
6. Stop: if an answer would need the agent to hold signing material or an account, stop and leave it with the owner.

## Output

A local questionnaire plus either an `answers.json` template (Capacitor adapter) or updated `checks.json` owner-answer rows for the owner to review.
