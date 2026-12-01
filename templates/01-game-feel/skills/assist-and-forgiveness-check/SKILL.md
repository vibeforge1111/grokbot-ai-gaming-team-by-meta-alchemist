---
name: assist-and-forgiveness-check
description: "Check that aim assist, ledge grabs, snap-to-tile and other input help land where the player meant, the same way on every supported control. Use only when your game has such help."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-01-game-feel v2.1.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Check assists and input forgiveness

An *assist* is help the game adds to the player's input: aim assist, a ledge grab, a tap that snaps to the nearest tile, steering help. *Forgiveness* is a small allowance that lets a nearly correct input still count, such as a jump pressed a few frames after running off a ledge (often called coyote time) or a press stored just before landing (a jump buffer). Both should do what the player meant and behave the same on every supported control.

Skip this skill if your game has no assists and no forgiveness windows. Never add one just to fill a rubric line.

## 1. List what your game does

Write each assist or window into the game profile notes with its trigger, its limit (time, distance or angle) and the controls it applies to. Examples:

| Genre | Assist or forgiveness to check | "Landed as intended" means |
|---|---|---|
| 2D platformer | Coyote time, jump buffer, ledge grab | The jump or grab happens inside the window and never outside it |
| 3D arena game | Aim assist on pad and touch | The attack lands on the intended target, with comparable hit outcomes across controls even when raw assist strength differs per device |
| Mobile puzzle game | A drag that snaps to a tile | The piece lands on the tile the player touched, never a neighbour |
| Racing game | Steering or braking assist | The car follows the line the player steered, at the assist level the setting promises |
| Turn-based strategy | Cursor snapping to units or tiles | The selected unit or tile is the one under the cursor or finger |
| Narrative adventure | Auto-highlight of the nearest object | The highlighted object is the one the player faces or touches |

## 2. Replay cases at the edges

For each assist or window, replay inputs just inside and just outside its limit on each supported control. Add one case where the target is out of reach or hidden and record the expected refusal. Keep one capture at gameplay size for every case.

If your game has height differences, test targets above, below and next to an obstruction as seen by the gameplay camera. In a 2D game, compare the input point with the selected or landing point on the screen.

## 3. Record the evidence

- **Directional aiming, cursor or tap selection, or steering** (shooting, throwing, grid selection, tile snapping, golf or pool shots, racing lines): declare `profile.targetingErrorUnit` (`deg`, `px`, `dp`, `pt`, `tiles` or `pct`) and record one p95 targeting error per control in `targeting.errorP95` against `profile.targetingErrorP95Max` (p95 is the value 95 percent of samples stay under). Record whether the assist rules (or an explicit zero-assist policy) are written down for players in `targeting.assistDocumented`, the evaluated device names in `targeting.devices` (covering `profile.targetingDevices`), and the measured target-acquisition or hit rate (0 to 1) for each evaluated device in `targeting.hitRates` (one entry per device in `profile.targetingDevices`). For a single-device raw-aim game with zero aim assist (for example mouse-only PC), list `["mouse"]` in `profile.targetingDevices` and `targeting.devices`, record its measured hit rate in `targeting.hitRates`, and set `assistDocumented: true` documenting zero assist. Keep raw per-device assist strength values as documentation (for example in `targeting.assistStrengthNotes`), because touch and gamepad normally use different assist strengths to equalise real player outcomes. The engine checks that the outcome spread (`max - min`) across `targeting.hitRates` stays within `profile.assistParityTolerance`. These feed `control-intent:2`.
- **No aimed, selected or steered input:** the owner can approve the `no-aiming` profile before scoring (`"rubricProfile": ["no-aiming"]` in the game profile). `control-intent:2` then reads N/A, not U and not a defect, `control-intent:1` takes the pillar's 20 points, and the `targeting` group can be left out. Without that approval, leave `targeting` out and the line stays U. Never fill it with made-up values.
- **Jump buffers and held input** feed `response:2`; see `game-feel-audit`.
- Window and snapping results that have no metric field go in the report as notes and local ticket drafts, never as invented metric values.

## 4. When to stop

- The game has no assists, targeting or forgiveness windows: skip this skill and do not invent values.
- No playable build or capture exists for one of `profile.targetingDevices`: record NOT_RUN and leave `targeting` out so `control-intent:2` grades U.
- The owner has not set `targetingErrorUnit`, `targetingErrorP95Max` or `assistParityTolerance`: ask before grading.

Hand back the `targeting` metric group with raw capture ids, the edge-case notes for snapping or coyote-time windows, and one local ticket draft per failed device or undocumented assist.

Gather evidence for `node engine/lens.mjs <pack.json>`.
