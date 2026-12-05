---
name: retention-cohorts-file-to-shared-ledger
description: "Use when an observed defect needs a local ticket draft or a proposed amendment to a known issue."
---

# Draft a local ticket

The shared ledger is your team's issue tracker or local findings list; this skill writes local ticket drafts only. Use it for a measured failure in a grade record: a line below its pass level, with the artifact that shows it.

## Steps

1. Input: the grade record, the pack folder it came from, and a tracker export if the owner supplies one. Do not open a live tracker.
2. Take one failure at a time. Note the line id, the measured value, the profile threshold and the artifact id.
3. Look for an existing issue with the same root cause. If one exists, draft an amendment that adds the new evidence and names that issue.
4. Otherwise draft a new ticket: title, observed behaviour, build (`packId`, `gitSha`, `liveSha`), evidence (artifact ids, never rows about a player), and the acceptance test (the line id and the value it must reach).
5. Put U lines in a separate "evidence to gather" list. An unmeasured line is not a defect.
6. Stop: if the failure rests on a synthetic pack, or the pack is INVALID, write no ticket and say why.

## Output

One local draft file per ticket or amendment, saved where the owner asked. Nothing is filed.

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it.

Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

Created by @meta_alchemist (https://x.com/meta_alchemist).
