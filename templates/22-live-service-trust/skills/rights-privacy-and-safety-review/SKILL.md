---
name: rights-privacy-and-safety-review
description: "Use when checking that privacy, data retention, age gating, asset and music rights, player safety, moderation and support records exist and are complete. Never gives legal sign-off."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-22-live-service-trust v1.7.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. A line that does not apply to your game is marked not applicable only through an approved rubric profile.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> - A measured release blocker sets the grade to 0 and the verdict to BLOCKED, whatever the other lines score.

# Rights, privacy and safety review

Created by @meta_alchemist (https://x.com/meta_alchemist). Rubric pillar: Privacy, age, rights, safety and support.

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

Every game needs this, including a free offline game. Check records as files, never as opinions.

## Inputs

- The approved `profile.cases.privacyReview` topics (for example `deletion`, `retention`) and `profile.cases.rightsReview` topics (for example `rights`, `age`, `safety`, `support`).
- Project record files supplied by the owner: privacy policy and data map, retention policy with a dated execution sample, sanitized deletion completion record, age-rating record, third-party asset/font/sound/music rights inventory, chat or moderation safety records, and support/refund contact documentation.
- The named qualified reviewer role and dated disposition for each applicable topic.

## Method

1. Collect the owner's privacy, retention, deletion, age-rating, rights, safety and support files for the reviewed build.
2. In your local human checklist, mark each record `present`, `missing`, `needs-review` (incomplete), or `does-not-apply` with a short reason (for example no chat means no chat moderation; nothing for sale means no refund path; no data collected means a one-line privacy statement that says so).
3. Ensure every applicable topic (`rights`, `age`, `safety`, `support`) has an approved case in `profile.cases.rightsReview` (leaving out only topics that genuinely do not apply to the game, such as chat safety in an offline game with no chat). For each topic in `profile.cases.privacyReview` and `profile.cases.rightsReview`, verify that a qualified human reviewer role, date, reviewed static artifact id and `accepted` disposition are recorded. Never give legal sign-off yourself (`agentLegalSignoff` must remain `false`).
4. Populate the `privacy` and `rights` metric groups and the `receipts.privacyReview` and `receipts.rightsReview` rows for the pack. Leave any inaccessible or unreviewed record out so its line reads U.
5. Write the team artifact `.grokbot-team/artifacts/trust-records/<UTC date>-records.json` matching `spec/artifacts/trust-records.schema.json` (see `fixtures/example-trust-records.json`), with one item per applicable record (`kind`: `age-rating`, `privacy-policy`, `support-contact`, `account-deletion`, or `rights`; `location`: relative path or approved published page id; `status`: `present`, `missing`, or `needs-review`). Leave `does-not-apply` records out of `trust-records` JSON (keep them only in the local human checklist) because the schema allows only `present`, `missing`, or `needs-review`. Validate with `node ../../scripts/check-artifact.mjs <file>` from the template folder (or `node scripts/check-artifact.mjs <file>` from the repo root) when the kit repo is present.

## Short examples (synthetic, for illustration only)

- Narrative adventure with licensed music: each track's licence appears in the rights inventory and is reviewed by the qualified reviewer.
- Mobile puzzle game with ads: the ad partner appears in the data map and retention policy.
- Co-op farming sim with chat: report and block paths are documented alongside streamer mode redaction (template 20).
- Game for young players: age gate and parental notice records are present and reviewed.

## What it feeds in the pack

- `privacy`: `dataHandlingDoc` (true when data handling is documented as a file), `retentionDoc` (true when retention policy and a dated execution sample exist), and `measuredCases`. Feeds `privacy-age-rights-safety-and-support:1`.
- `receipts.privacyReview`: one row per case in `profile.cases.privacyReview` with `id`, `liveSha`, `artifact` (static), `topic`, `reviewer`, `reviewedRecord` (static artifact id) and `accepted`. Feeds `privacy-age-rights-safety-and-support:1`.
- `rights`: `rightsInventory` (true when third-party asset, font and music licences are inventoried), `qualifiedReviewRecorded` (true when a qualified human reviewer disposition is recorded), `agentLegalSignoff` (must be `false`), and `measuredCases`. Feeds `privacy-age-rights-safety-and-support:2`.
- `receipts.rightsReview`: one row per case in `profile.cases.rightsReview` with `id`, `liveSha`, `artifact` (static), `topic`, `reviewer`, `reviewedRecord` (static artifact id) and `accepted`. Feeds `privacy-age-rights-safety-and-support:2`.

## Output

- The `privacy` and `rights` groups and `receipts.privacyReview` / `receipts.rightsReview` rows for the pack.
- A local checklist of `present`, `missing`, `needs-review` or `does-not-apply` records with file paths and reviewer roles.
- The local `.grokbot-team/artifacts/trust-records/<UTC date>-records.json` artifact for Store Page (19) and App Store (28).
- One local ticket draft per missing or rejected obligation for human review.

## Stop

- No qualified reviewer is named or no human disposition exists for a topic: record NOT_RUN for the affected receipt rows and leave the line U. Never invent a reviewer or give legal sign-off.
- A supplied record contains unredacted player personal data (names, emails, raw account ids): stop and ask the owner for a redacted copy before reading further or placing it in the pack.
- A required record is inaccessible: leave it out so its line reads U rather than guessing its status.

Record skipped capture or execution as NOT_RUN.
