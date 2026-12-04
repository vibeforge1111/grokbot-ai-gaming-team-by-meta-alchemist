---
name: store-submission-file-to-shared-ledger
description: "Use when an observed defect needs a local ticket draft or a proposed amendment to a known issue."
---

# Draft a tracker change

Use this for a failed store check: a row that reads REVIEW in the checklist, with its evidence reference.

## Steps

1. Input: the checklist or `--findings` output, the pack folder it came from, and a tracker export if the owner supplies one. Do not open a live tracker.
2. Take one failed check at a time. Note its id, group, severity, evidence reference and suggested fix.
3. Look for an existing issue with the same root cause. If one exists, draft an amendment that adds the new evidence and names that issue.
4. Otherwise draft a new ticket: title, observed behaviour, build (`packId`, `gitSha`, `liveSha`), evidence (file and line only, never a key, password or keystore content), and the acceptance test (the check id reads PASS on the next build).
5. Put UNMEASURED checks in a separate "evidence to gather" list. A check with no observation is not a defect.
6. Stop: if the finding involves a signing key or password, write no ticket text that repeats it. Report the file only and ask the owner to remove and rotate it.

## Output

One local draft file per ticket or amendment, saved in the drafts folder the owner chose (and, when working with other templates, as JSON under `.grokbot-team/artifacts/ticket-draft/<UTC-date>-<short-label>.json` matching `spec/artifacts/ticket-draft.schema.json`). Nothing is filed.

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it.

Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

Created by @meta_alchemist (https://x.com/meta_alchemist).
