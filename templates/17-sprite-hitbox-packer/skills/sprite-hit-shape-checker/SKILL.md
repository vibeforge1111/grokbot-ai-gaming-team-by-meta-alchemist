---
name: sprite-hit-shape-checker
description: "Check the shapes the game uses to decide what touches what (attack hitboxes, platform collision, pickups, click or tap areas) against the code that really uses them, frame by frame."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-17-sprite-hitbox-packer v1.5.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Hit shape verification

A hit shape is the invisible box, circle or polygon the game uses to decide what touches what. Use this skill only if sprites in your game take part in gameplay collision; otherwise the owner approves the `no-hit-shapes` profile and both lines read N/A, never a defect. It feeds `hit-shape:1` and `hit-shape:2`.

## 0. Ask first

Ask which kinds of shapes the game uses, then check only those. Examples (synthetic, for illustration only):

- Platformer: the body box that stands on the ground and one-way platforms. A crouch frame may shrink it; a jump frame must not snag on ledges.
- Point-and-click adventure: hotspots on scene objects. A hotspot can be larger than the drawn object on purpose; the expected shape comes from the design, not the pixels.
- Mobile puzzle game: tap areas on pieces, often padded to a minimum touch size.
- Top-down RPG or farming sim: pickup and interaction areas (harvest a crop, open a chest, talk to a villager).
- Shoot 'em up: a player hitbox much smaller than the ship sprite.
- Fighting or action game: per frame, three shapes kept apart: hurt (where the character can be hit), push (keeps bodies from overlapping) and hit (the attack). Mixing them causes ghost hits and stuck bodies.

## Method

1. Trace the real caller. For each shape, find the gameplay code that actually reads it: damage, collision resolution, a pickup trigger or a click or tap hit test. Shapes drawn only by a debug or diagnostics overlay do not count (`hitShape.diagnosticsOnly` must be false; record `hitShape.measuredCases` as the count of traced frame cases and record the consuming gameplay function name in `caller` on each `frameColliders` receipt row and in the trace artifact). If `.grokbot-team/artifacts/fairness-findings/` exists (from Server Fairness 15), cross-check any server-authoritative collision box mismatches against the client sprite frames.
2. Per animation frame, compare the frame, caller function and shape geometry the gameplay code consumed with the exported frame manifest: `frame`, `caller`, `collider`, frame-local box rectangle (`boxX`, `boxY`, `boxW`, `boxH` relative to source size, pivot and trim), `pixels` SHA-256 hash, `pivotX`/`pivotY`, `sourceWidth`/`sourceHeight`, `trimX`/`trimY` and `rotated`. Store one row per approved case in `receipts.frameColliders`. When frames share pixels after deduplication, they keep their own pivots. If `.grokbot-team/artifacts/feel-findings/` exists (from Game Feel 01), prioritize frames flagged for hit-stop or contact timing issues.
3. Height or depth: if the game has a height or depth layer, capture at least `profile.minHeightReproCases` repro cases where two things sit at different heights or depths. For example jumping over a hazard in a top-down game, walking under a bridge, standing on a different lane in a side-scrolling brawler, or two clickable objects stacked on screen. Each case must resolve by the model the design declares (`heightLayer.reproCases`, `heightLayer.resolvedByDeclaredModel`). Without such a layer, the owner approves the `no-height-layer` profile and `hit-shape:2` reads N/A.
4. Capture a short clip of each repro before and after a fix.

## Negative fixture

In a test copy, move a shape onto the wrong frame and confirm the check fails.

## Pitfalls

- Shapes taken from a debug overlay instead of the gameplay code.
- Frame indexes shifted by one after an animation is trimmed.
- A click or tap area tested at desktop size only; touch screens may need a larger area.

## When to stop

- Stop if the gameplay interaction code is unavailable to inspect or only a debug overlay exists: record `hitShape.diagnosticsOnly: true` only when a debug overlay was actually traced, or leave the line unmeasured (U) and ask the owner for source access.
- Stop if there is no exported frame manifest to match against `profile.cases.frameColliders`: record NOT_RUN and ask for the manifest export.
- Stop if a height or depth case is not approved in the profile yet: ask the owner to approve `minHeightReproCases` or the `no-height-layer` profile before scoring.

## What you hand back

- Pack groups `hitShape` and (when a height or depth layer applies) `heightLayer`, plus `receipts.frameColliders` and the trace and capture artifacts.
- Local finding drafts for any frame-to-shape or height-model mismatch, and box entries ready for the `atlas-manifest`.

Gather evidence for `node engine/lens.mjs <pack.json>` (see `sprite-hitbox-packer-lens-engine`). Features the game does not have (install icons, item art, colour tiers, a height layer) read N/A under their approved profile (`no-install-icons`, `no-item-art`, `no-item-tiers`, `no-height-layer`), never as failures.
