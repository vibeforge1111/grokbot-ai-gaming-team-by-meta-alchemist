---
name: runtime-and-rights-check
description: "Use when checking planned runtime against the owner's range, and whether rights or clearance notes are present."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Runtime and rights check

Use this skill to check the planned runtime, to find holes in the timeline, and to check rights and credits. It fills the pace and rights lines.

## What you need

- The board from `continuity-and-coverage-board`, with planned seconds per shot.
- `runtimeSMin`, `runtimeSMax` and `rightsMissingMax` from the profile.
- The owner's rights and clearance notes. This bot does not grant rights. It checks that a note exists for a person to review.
- Optional: an animatic or a reference reel the owner already made. This bot has no renderer and makes neither.

## Steps

1. Add up the planned seconds of every row on the board, including title and credit cards. That sum is the planned runtime.
2. Look for unplanned holds. Lay the rows end to end. A stretch with no shot, still or card assigned is a hold, unless the plan names it (a fade, a title card, a pause for a line). If the owner has an animatic or reel, also count any black or frozen picture longer than half a second that the plan does not call for. Say in the report whether the count came from the plan alone or from a reel.
3. List everything that needs clearance: music, voice performances, fonts, logos and marks, other people's footage or art, real people who can be recognised, and content made by players. For each, find the owner's note. A note names who holds the right and ends in one status: `owned`, `licensed`, `cleared` or `needs review`.
4. Check for a credits pass: a credits card or shot on the board, or a written decision from the owner that none is needed.
5. Write `pace.json` for the intake folder: `{ "runtimeS": <sum from step 1>, "blackFrames": <holds counted in step 2>, "measuredCases": <timelines you checked, normally 1> }`.
6. Write `rights.json`: `{ "missing": <items with no note, or with needs review>, "creditsPresent": <true or false from step 4>, "measuredCases": <items you checked> }`.
7. Write one local ticket draft per hold and per missing note.

## How the lens reads it

- `pace:1` passes when `runtimeS` is between `runtimeSMin` and `runtimeSMax`.
- `pace:2` passes only when `blackFrames` is 0. This limit is fixed in the lens.
- `rights:1` passes when `missing` is no more than `rightsMissingMax` (0 unless the owner chose otherwise).
- `rights:2` passes when `creditsPresent` is true.

## Stop conditions

- The board has no planned seconds: ask the owner for them. Do not guess a duration. Without them the pace lines read U.
- No rights notes exist: record every item as missing and say where a note would go. Do not write a note for the owner.
- A real person can be recognised and there is no consent note: mark it `needs review` and flag it in the report.
