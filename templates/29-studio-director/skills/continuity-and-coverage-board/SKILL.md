---
name: continuity-and-coverage-board
description: "Use when checking character and location continuity, camera staging (screen direction, eyelines, shot variety), and whether every required story beat has a sourced shot or still."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Continuity, coverage and staging board

Use this skill to write the shot board and to fill `continuity.json`, `coverage.json`, and `staging.json`. See `fixtures/board.example.md` for a complete synthetic board example. This bot plans the shoot or stills sequence. Game Trailer and Devlog Director (10) still covers trailer cuts.

## What you need

- The owner's shot or stills list, or `requiredBeats` from `profile.json` if no shot list exists yet.
- From `profile.json`: `requiredBeats`, `checklist`, `continuityBreaksMax`, `continuityBreaksSevereMax`, `missingBeatsMax`, `missingBeatsSevereMax`, `axisBreaksMax`, `axisBreaksSevereMax`, `singleSizeBeatsMax`, `singleSizeBeatsSevereMax`, `checklistSevereShare`, and `unsourcedSevereShare`.
- Optional: a `clip-list` from Trailer (10) or Clipmaker (30) whose clip ids can serve as shot sources, and a `pitch-draft` from Producer (12) whose promised beats belong on the required beat list. If absent, note `ASSUMPTION: no <artifact> available` and continue.

## Words used here

- **Beat:** one thing the viewer must see or learn, such as "the player lights the lantern" or "the gate unlocks".
- **Coverage:** every required beat has at least one planned shot or still, and every row names its capture source, clip id or still file.
- **Unmotivated continuity break:** between two neighbouring shots in the same scene, or across scene boundaries in story order, something that should stay consistent changes with no story reason. Check:
  1. Character: outfit, held item, damage or dirt, which hand is used (carrying forward across scenes unless a story beat changes them).
  2. Place and time: time of day, weather, lighting, or set dressing changes mid scene, or time-of-day progression reverses across scenes without a logged time-skip exception.
  3. Game state and persistent props on screen: health, score, inventory, HUD mode, or a prop state established in an earlier scene (for example a lit lantern staying lit in later scenes) resets without a story reason.
  4. Build: shots come from different builds and the art or UI visibly differs.
- **Screen-direction or eyeline break (`staging:1`):** a character who faced right suddenly faces left because the camera crossed the 180-degree axis without motivation, or two talking characters do not match eyelines.

## Steps

1. Write the board as a table with one row per planned shot or still: `Shot ID`, `Beat`, `Scene`, `Shot size` (wide, medium, close, insert or card), `Characters`, `Location`, `Time of day`, `Screen direction`, `Source` (capture id, clip id or still file) and `Seconds`. Use only shots the owner listed or agreed to. Never invent a beat or a source.
2. Check coverage:
   - List `beatsCovered`: every required story beat id from `profile.requiredBeats` that has at least one planned row on the board (unique names; duplicate entries make `coverage:1` read U, while extra bonus beat labels are ignored and never hide missing required beats).
   - Count `rows`: total planned rows on the board (must be 1 or more).
   - Count `rowsWithoutSource`: board rows that lack a named source or capture plan.
   - Count `beatsWithSingleShotSize`: required story beats that only have one shot size planned (0 to the length of `profile.requiredBeats`; for example only Wide with no Medium/Close/Insert cut-in).
3. Check continuity in two passes:
   - **Within-scene pass:** compare neighbouring shot pairs inside each scene for character, location, time of day, game state, build, and unmotivated 180-degree screen-direction flips or eyeline mismatches (`axisAndEyelineBreaks`).
   - **Scene-to-scene pass:** walk every item on `profile.checklist` in story order across scene boundaries (tracking persistent prop state such as a lit lantern, character wardrobe or damage, and time-of-day progression from one scene to the next). Add any unmotivated cross-scene state reset or contradiction to `breaks`, and log intentional time skips as `exception` items in the work plan.
   - List `compared`: every item from `profile.checklist` (characters, locations and props) that was actually verified across both passes (unique names; duplicate entries make `continuity:2` read U, while extra labels are ignored and never inflate coverage or hide skipped checklist items).
4. Write `continuity.json`: `{ "breaks": <count>, "compared": [<verified profile.checklist items>], "measuredCases": <shot pairs compared> }`.
5. Write `coverage.json`: `{ "beatsCovered": [<covered profile.requiredBeats ids>], "rows": <total board rows>, "rowsWithoutSource": <count>, "measuredCases": <required beats checked> }`.
6. Write `staging.json`: `{ "axisAndEyelineBreaks": <count>, "beatsWithSingleShotSize": <count>, "measuredCases": <shot pairs compared> }`.
7. Write one local ticket draft per unmotivated continuity break, axis/eyeline break, missing beat or unsourced row, naming the shot ids.

## How the lens reads it

- `continuity:1`: `continuity.breaks <= P.continuityBreaksMax` (exceeding `P.continuityBreaksSevereMax` drops to level 0).
- `continuity:2`: every item in `P.checklist` appears in `continuity.compared` (below `P.checklistSevereShare` drops to level 0).
- `coverage:1`: missing items from `P.requiredBeats` not in `coverage.beatsCovered` stay at or below `P.missingBeatsMax` (exceeding `P.missingBeatsSevereMax` drops to level 0).
- `coverage:2`: `coverage.rowsWithoutSource == 0` (up to `P.unsourcedSevereShare` of `coverage.rows` scores 2; above drops to level 0).
- `staging:1`: `staging.axisAndEyelineBreaks <= P.axisBreaksMax` (exceeding `P.axisBreaksSevereMax` drops to level 0).
- `staging:2`: `staging.beatsWithSingleShotSize <= P.singleSizeBeatsMax` (0 gives level 4; within limit gives level 3; up to `P.singleSizeBeatsSevereMax` gives level 2; beyond drops to level 0).

## What this hands on

The shot board, `continuity.json`, `coverage.json`, `staging.json`, and local ticket drafts. `studio-export-plan-and-safety` turns the board into the work plan.

## Stop conditions

- No shot list and no beat list: stop. The lines read U. Do not write a board from a description of the game.
- A scene has one shot only: there is no within-scene pair to count in `measuredCases`, though persistent checklist items are still checked in the scene-to-scene pass.
- The owner accepts a deliberate cut on purpose (a motivated jump cut or time skip): record it as an `exception` item in the work plan (with the reason in `summary`) and do NOT count it in `continuity.breaks` or `staging.axisAndEyelineBreaks`. Keep those counts strictly for unmotivated breaks.
