---
name: balance-director-patch-notes-draft
description: "Use when the owner has picked which proposed balance options to ship and wants player-facing patch notes drafted, with holds and unresolved names kept honest."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-26-balance-patch-director v1.2.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Patch notes draft

Draft player-facing notes for the options the owner picked. Keep holds honest, omit internal parameter ids and owner instructions from player copy, and grade the edited draft with `--notes-file`.

Rubric lines this informs: `patch-notes:1`.

## Steps

1. Input: the same `input.json` and the owner's pick for each requested label (an option or a hold), confirmed in chat. The input file does not carry the picks, so confirm them before drafting.
2. Seed draft: `node balance/run.mjs input.json --notes > drafts/patch-notes.md`. The tool writes player-facing prose for its own recommendation and omits unresolved items and internal owner instructions. Edit `drafts/patch-notes.md` to match the owner's confirmed picks and note any holds in plain player language.
3. Keep the `# DRAFT` heading, describe changes as proposed, and add no internal parameter ids, internal owner instructions, dates, prices or long dashes (`notes.draftLabelled`, `notes.datesOrPrices`, `notes.internalLeaks`, `notes.dashes`).
4. Grade the edited draft:
   ```sh
   node balance/run.mjs input.json --notes-file drafts/patch-notes.md --out pack-dir
   node engine/lens.mjs pack-dir/pack.json
   ```
   Confirm `metrics.notes.source` is `"owner-edited-draft"` so `patch-notes:1` checks the file you edited rather than the unedited tool output.
5. Stop: if a pick names a parameter the tool could not resolve, ask the owner which id they mean before drafting. Keep the unresolved name in the internal proposal draft, never in player-facing notes. The release owner publishes the notes.

## Output

A local DRAFT of the player-facing patch notes (`drafts/patch-notes.md`), the updated pack folder with the edited notes artifact, and the grade record.
