---
name: runtime-and-rights-check
description: "Use when checking planned runtime and unplanned holds against the owner's targets, and verifying every asset carries a rights or clearance note and a credits pass."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Runtime and rights check

Use this skill to check planned runtime, find unplanned holds in the timeline, and verify rights clearance and credits. It fills `pace.json` and `rights.json`.

## What you need

- The board from `continuity-and-coverage-board`, with planned seconds per shot (unless `"rubricProfile": "stills-only"` is active).
- From `profile.json`: `runtimeSMin`, `runtimeSMax`, and `unplannedHoldsMax` (unless `stills-only` is active).
- The owner's rights and clearance notes. This bot does not grant rights. It checks that a written note exists for a person to review.
- Optional: an animatic or a reference reel the owner already made. This bot has no renderer and makes neither.

## Steps

1. **Pace (`pace.json`, skip if `rubricProfile` includes `stills-only`):**
   - Add up the planned seconds of every row on the board, including title and credit cards, as `runtimeS`.
   - Count `unplannedHolds`: stretches of the timeline with no shot, still or card assigned (or black/frozen frames longer than half a second in an animatic or reel that the plan does not explicitly call for). Say in the report whether the count came from the plan alone or from a reel.
   - Write `pace.json`: `{ "runtimeS": <sum>, "unplannedHolds": <count>, "measuredCases": <timelines checked, normally 1> }`.
2. **Rights and credits (`rights.json`):**
   - List every item that needs clearance: music, voice performances, fonts, logos and marks, third-party footage or art, real people who can be recognised, and player-made content.
   - For each item, verify the owner's note names the rightsholder and has status `owned`, `licensed`, `cleared`, or `needs review`. Count items with no note or `needs review` as `missing`. Any count above 0 triggers the `missing-clearance` release blocker (verdict BLOCKED, grade 0).
   - Count `creditsRows`: how many credits cards or shots appear on the board (must be 1 or more unless `rubricProfile` includes `no-credits`).
   - Write `rights.json`: `{ "missing": <count>, "creditsRows": <count>, "measuredCases": <items checked> }`.
3. Write one local ticket draft per unplanned hold and per missing clearance note.

## How the lens reads it

- `pace:1` passes when `pace.runtimeS` is between `P.runtimeSMin` and `P.runtimeSMax` (out of range by up to 10 percent on either side scores 2; more than 10 percent short or long scores 0).
- `pace:2` passes when `pace.unplannedHolds <= P.unplannedHoldsMax` (exceeding by more than 2 drops to level 0).
- `rights:1` passes only when `rights.missing == 0`; any missing clearance note scores 0 and triggers the `missing-clearance` release blocker (BLOCKED, grade 0).
- `rights:2` passes when `rights.creditsRows >= 1` (or reads N/A under `no-credits`).

## Stop conditions

- The board has no planned seconds (and `stills-only` is not active): ask the owner for them. Do not guess a duration. Without them the pace lines read U.
- No rights notes exist: record every item as missing, report BLOCKED (`missing-clearance`), and say where notes belong. Never write a clearance note on the owner's behalf.
- A real person can be recognised and there is no consent note: mark it `needs review` (counts in `rights.missing`) and flag it in the report.
