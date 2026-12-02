---
name: creator-shortlist-scout
description: "Use when shortlisting streamers and creators to contact: fit with the game, audience, safety and a clear reason, without inventing audience numbers, with outreach kept as local drafts."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-20-streamer-hype-director v1.9.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. Set `maxCaptureOverheadMs` in your game profile; if target devices need separate budgets, grade one pack per device.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Creator shortlist

Find creators whose viewers would enjoy your game, record why, and draft outreach for the owner to send. This works the same for a single-player game, a co-op game or a competitive one.

## Inputs

- Owner-approved `profile.json` (`gitSha`, `liveSha`), the owner's brand and age safety rules, and starting creator/community leads.
- Optional `.grokbot-team/artifacts/store-asset-manifest/` from Store Page (19) for the press kit link.
- Opened, dated public creator pages or recent videos inspected during this run (never numbers from memory).

## Method
1. Fit: the creator already plays games like yours, on the platforms you support. Open at least one recent video or stream as evidence (note a second recent video in your local source note when available). Examples of fit:
   - Single-player narrative or horror game: creators who play story games start to finish with commentary.
   - Farming or life sim: creators with long, relaxed sessions and returning viewers.
   - Turn-based strategy game: creators who run long campaign series and explain their moves.
   - Mobile puzzle game: short-video creators who post daily puzzle clips.
   - Racing game: creators who post time trials or car setups.
   - Competitive multiplayer game: creators who already stream the genre with friends or viewers.
2. Audience: record numbers only from a source you opened this run, with the date. Save the source link locally. If access fails, mark the check NOT_RUN and leave the number blank.
3. Safety: check recent content against the owner's brand and age rules. Count every creator whose brand-safety check completed (`brandSafetyChecked`).
4. Reason: one sentence on why this creator fits and what you would offer, for example a key, early access to an update, or the press kit from template 19 (`store-asset-manifest`).
5. Outreach: draft one short, honest message per creator for the owner to approve and send. Never contact anyone automatically (`outreachAutoSent` must be 0; any automated send blocks release). On every choice row, set explicit booleans `"disclosureRequired"` (`true` where the offer is paid or includes a free key; `false` for press-kit-only or info-only outreach) and `"disclosureMissing"` (`true` if `disclosureRequired` is `true` and that creator's draft omits disclosure wording; `false` otherwise). Checking disclosure per choice (`countWhere(choices, "disclosureMissing") == 0`) ensures a disclosure on a press-kit-only draft can never offset a missing disclosure on a free-key draft.
6. Keep a local source log per shortlist decision with `observedOn`, `sourceRef` (pointing to your local source note with the opened link or links), `reason`, `sourceOpened`, `reviewed`, `disclosureRequired` and `disclosureMissing`. Save the shortlist JSON to `.grokbot-team/artifacts/creator-shortlist/<UTC date>-shortlist.json` matching `spec/artifacts/creator-shortlist.schema.json` (items with `ref`, `reason`, `sourceDate`, `draft`). Leave inaccessible numbers blank and mark the observation NOT_RUN.

## Example outreach draft (synthetic)
"Hi <creator name>, I make <game name>, a single-player <genre> about <one line>. Your <series name> series is why I am writing: <one specific reason>. I would like to offer you a key and our press kit (<link>). No deadline and no obligation. If you play it on stream, please mention that the key was free."

The owner edits and sends it. The agent never sends.

## Output

- `creatorLog.json` for scored line `player-safety:2` (strict booleans on `sourceOpened`, `reviewed`, `disclosureRequired` and `disclosureMissing` are verified by `engine/check-intake.mjs` before sealing a pack):
  - `choices`: one entry per shortlist decision with `observedOn`, `sourceRef`, `reason`, `sourceOpened` (true), `reviewed` (true), `disclosureRequired` (explicit boolean: true for paid offers or free keys, false for press-kit-only outreach) and `disclosureMissing` (explicit boolean: true if `disclosureRequired` is true and the draft omits disclosure wording, false otherwise; omitting either flag makes the line read U).
  - `brandSafetyChecked`: count of shortlisted creators checked against the owner's brand and age rules (must equal `len(choices)`).
  - `outreachAutoSent`: count of messages sent automatically without human delivery (must be 0; > 0 is a release blocker).
- Local shortlist JSON at `.grokbot-team/artifacts/creator-shortlist/<UTC date>-shortlist.json` matching `spec/artifacts/creator-shortlist.schema.json`, plus local outreach drafts waiting for human review.

## Pitfalls
- Follower counts are not reach; prefer recent average views when they are visible.
- Ranking by size alone; a small creator who plays your genre often reaches more of the right players.

## Negative fixture
Add a creator with no opened source for their numbers and confirm the shortlist check marks the entry unmeasured.

## Worked example (synthetic)
Synthetic example, single-player puzzle adventure: 12 candidates found; 7 have two recent videos of story or puzzle games; numbers were visible for 5 (opened this run, dated); 1 fails the brand check. Report: shortlist of 6 with reasons, 1 dropped for safety, numbers marked unmeasured where not visible, outreach drafts waiting for the owner.

Stop: if you cannot open a source this run, do not use a number from memory or from a search snippet. Mark that observation NOT_RUN and leave the number blank. If the owner has not set brand and age rules, stop before step 3 and ask for them. Never send a message: every outreach draft waits for the owner.

Tell the owner what the shortlist covers and what stays unmeasured.

Gather evidence for: `node engine/lens.mjs <pack.json>` (see `streamer-hype-lens-engine`).
