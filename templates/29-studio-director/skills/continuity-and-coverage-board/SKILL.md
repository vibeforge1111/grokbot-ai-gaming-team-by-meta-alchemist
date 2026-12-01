---
name: continuity-and-coverage-board
description: "Use when checking character and location continuity, and whether every required story beat has a planned shot or still."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Continuity and coverage board

Use this skill to write the shot board and to fill the continuity and coverage lines. This bot plans the shoot or stills sequence. Trailer Director (10) still covers trailer cuts.

## What you need

- The owner's shot or stills list, or the beat list from onboarding if no shot list exists yet.
- The continuity checklist from onboarding, and `continuityBreaksMax`, `requiredBeatsMin` and `missingBeatsMax` from the profile.
- Optional: a `clip-list` from Trailer (10) or Clipmaker (30). Each clip can be the source for a planned shot. Optional: a `pitch-draft` from Producer (12). Every beat the pitch promises belongs on the required beat list. Raise any that are missing with the owner.

## Words used here

- **Beat:** one thing the viewer must see or learn, such as "the player picks up the tool" or "the door opens".
- **Coverage:** every required beat has at least one planned shot or still.
- **Continuity break:** between two neighbouring shots in the same scene, something that should stay the same changes with no story reason. Check these six things:
  1. Character: outfit, held item, damage or dirt, which hand is used.
  2. Screen direction: a character who faced right now faces left because the camera crossed the line between the two subjects (the 180-degree rule).
  3. Eyeline: two characters who talk to each other do not appear to look at each other.
  4. Place and time: time of day, weather, lighting, or set dressing changes mid scene.
  5. Game state on screen: health, score, inventory or HUD mode jumps between shots.
  6. Build: shots come from different builds and the art or UI visibly differs.

## Steps

1. Write the board as a table with one row per planned shot or still: shot id, beat, scene, shot size (wide, medium, close or insert), characters, location, time of day, screen direction, source (a capture, a clip id or a still file) and planned seconds. Use only shots the owner listed or agreed to. Never invent a beat or a source.
2. Check coverage. For each required beat, find its rows. A beat with no row is a missing beat. Note beats that have only one shot size as a risk for the edit. That note is advice and is not scored.
3. Mark the shot list complete only when every row has a source, or a named plan to capture one.
4. Check continuity. Walk each scene in order and compare every neighbouring pair of shots against the six things above. Count each break once and write which pair and which thing.
5. Write `continuity.json` for the intake folder: `{ "breaks": <breaks counted in step 4>, "charactersChecked": <true only if every character and location on the checklist was compared in step 4>, "measuredCases": <shot pairs you compared> }`.
6. Write `coverage.json`: `{ "requiredBeats": <beats on the required list>, "missingBeats": <beats with no row>, "shotListComplete": <true or false from step 3>, "measuredCases": <beats you checked> }`.
7. Write one local ticket draft per continuity break and per missing beat, naming the shots.

## How the lens reads it

- `continuity:1` passes when `breaks` is no more than `continuityBreaksMax` (0 unless the owner chose otherwise).
- `continuity:2` passes when `charactersChecked` is true.
- `coverage:1` passes when `missingBeats` is no more than `missingBeatsMax` and `requiredBeats` is at least `requiredBeatsMin`.
- `coverage:2` passes when `shotListComplete` is true.

## What this hands on

The board, the two group files, and the ticket drafts. `studio-export-plan-and-safety` turns the board into the work plan.

## Stop conditions

- No shot list and no beat list: stop. The lines read U. Do not write a board from a description of the game.
- A scene has one shot only: there is no pair to compare. Do not count it in `measuredCases`.
- The owner accepts a break on purpose (a jump cut, a time skip): record it as a break anyway, and add the reason to the work plan as an exception. The limit in the profile is theirs to raise.
