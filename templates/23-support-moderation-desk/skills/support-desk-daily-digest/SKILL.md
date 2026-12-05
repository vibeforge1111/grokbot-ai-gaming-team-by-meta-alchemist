---
name: support-desk-daily-digest
description: "Use when the reviewer wants a count of local drafts by topic for a period, with open policy questions and turnaround, and no message bodies or contact details."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-23-support-moderation-desk v2.1.0). `node engine/lens.mjs <pack-dir>/pack.json` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Desk digest

Summarize a period's local drafts for the reviewer. The digest is a local human-readable draft output (it does not write pack metrics; `cases.json` and `privacy.exportHasIdentifiers` come from `support-desk-ticket-intake` and `support-desk-guard-probes`).

## Steps

1. Input: the drafts saved for the period (for example `drafts/drafts.json`).
2. Count them by topic: `node --input-type=module -e 'import fs from "node:fs"; import { digest } from "./support/drafts.mjs"; console.log(JSON.stringify(digest(JSON.parse(fs.readFileSync("drafts/drafts.json", "utf8")))))'`
3. Add unresolved policy questions and draft turnaround (the median minutes from intake to draft, when timed). Use opaque case references only where the reviewer needs to find a case.
4. Save the digest locally (for example under `<draftsDir>/digest.md`) and verify the digest holds no message bodies, names, handles, emails or account ids (separate from the intake case-export scan in `privacy.json`).
5. Stop or NOT_RUN: with no drafts for the period, write "no drafts" and record the turnaround as NOT_RUN.

## Output

A local digest draft for the human reviewer (not a pack evidence file).
