---
name: live-hud-updates-and-cost
description: "Keep HUD elements that change often (score, timer, health, resources, lap time) readable during the busiest moment, and measure what updating them costs on your weakest supported device, in any engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-09-hud-ui-designer v2.2.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. Set `uiBudgetMs` for your weakest supported device in your game profile (or grade one pack per device when budgets differ).
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Update a live HUD without wasted work

A live HUD element is one that changes while the player plays: a score, a timer, a health or energy bar, a resource count, a lap time, a combo counter, a quest tracker. This skill keeps those elements readable at the busiest moment and measures what updating them costs.

## 1. Find the busiest moment

List what the player must read during the most hectic part of play, and what can wait. Examples:

| Genre | Busiest moment | Must stay readable | Can wait or shrink |
|---|---|---|---|
| Mobile puzzle game | A long chain of matches | Score, moves left, goal | Combo pop-ups |
| Racing game | A pack of cars at a corner | Position, lap, speed | Split times |
| Farming or life sim | Harvest at the end of a day | Clock, energy, the full inventory slot | Quest log |
| Turn-based strategy | The enemy turn with many units moving | Whose turn it is, unit health | Turn log |
| Narrative adventure | A timed dialogue choice | The choices and the timer | Relationship meters |
| 3D arena game, if your game has combat | A crowded fight | Health, ammo or cooldowns, threats | Damage numbers, kill feed |

Reserve screen space for the must-read elements and defer or merge the rest.

## 2. Update only what changed

Pick the adapter for your UI stack:

- **Browser DOM UI:** batch layout reads before writes, update text and transforms instead of rebuilding nodes, and avoid layout work on every event.
- **Canvas or WebGL UI:** redraw only the changed region or layer, and cache text that does not change.
- **Engine UI (Unity, Unreal, Godot or a custom engine):** keep fast-changing elements apart from static ones so a change does not rebuild the whole screen, and check layout invalidation, draw calls and memory allocation in the engine profiler.

Reuse frequent pop-ups (score numbers, "+1" pickups, damage numbers) from a pool when profiling shows it helps. Set the pool size and how long each item lives from observed bursts. Decide which pop-ups merge or drop when the pool is full, and never drop a must-read element.

## 3. Measure it

- Record per-frame UI pass **frame production time** directly from engine profiler markers (UI layout, rebuild and draw CPU/GPU timers per frame, not the display interval capped at 60 fps) for at least `profile.minUiFrames` frames from one busy-moment trace on the **weakest supported device only**, and put those per-frame UI pass durations in `uiCost.uiMs`. Do not try to derive per-frame UI cost by subtracting two unaligned runs or differencing p95s; if you also run a capture with the HUD hidden, keep it as a sanity check only. Never pool fast-device and slow-device samples in the same `uiCost.uiMs` array (fast frames dilute the weakest device's p95, the 95th percentile frame time; build one pack per device when budgets differ), and note that fewer than `profile.minUiFrames` frames leave `measured-ui-cost:1` U. This feeds `measured-ui-cost:1`.
- Record how much of the screen the HUD covers at that moment in `hudChrome.screenCoverPctMaxDuringPlay`. The name comes from a combat game; use the busiest moment of your game. This feeds the `hud-chrome-coverage` growth check, which is reported beside the grade and not scored.
- Note the peak number of active elements and whether focus stayed in place while values changed.
- Prove the check can fail: in a test copy, fill the pop-up pool past its limit and confirm the must-read elements stay readable.

## 4. When to stop

- The busiest moment cannot be reproduced on the weakest supported device: record NOT_RUN and leave `measured-ui-cost:1` unmeasured.
- A change would move game state updates or input handling, not only how the HUD draws: stop and ask the owner. This skill changes presentation only.
- The profile has no UI budget (`uiBudgetMs`): ask the owner before measuring against one.

Hand back the trace ids, the UI cost samples, the peak number of active elements, the screen coverage at the busiest moment, and one local ticket draft per finding.

Gather evidence for `node engine/lens.mjs <pack.json>`.
