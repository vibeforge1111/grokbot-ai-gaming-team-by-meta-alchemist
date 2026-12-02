---
name: turntable-collider-proof
description: "Use after building a prop or rig: prove collision proxies match the visible model from every angle and measure extreme-pose silhouettes, clearance, slope grounding, foot slide and floor-probe cost."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-03-prop-rig v3.1.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. Set `frameP95BudgetMs` for your weakest target device in your game profile (or grade one pack per device when budgets differ).
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Turntable collider proof and motion checks

Prove that what the player sees is what the physics touches, and that rigged or attached assets stay readable, grounded and clean in motion before shipping. A turntable is a capture where the asset spins in front of a fixed camera so every side is recorded. It feeds `silhouette:2`, `animation-and-weapon-clearance:1`, `animation-and-weapon-clearance:2`, `collider-agreement:1`, `collider-agreement:2`, `visual-consistency:2` and the `animation-foot-slide` growth check.

## 0. Ask first

Ask which engine the project uses and how it can show collision shapes, then use only that route:

- Unity: the Physics Debugger window, or Gizmos drawn in the Scene view.
- Unreal: the `show collision` view option or console command.
- Godot: Debug, then Visible Collision Shapes.
- Three.js or another web engine: a wireframe helper drawn over the mesh.
- Blender only: render the collision meshes on their own layer; the in-game check stays NOT_RUN until the asset is in the engine.

## Method

1. **Turntable collider overlay (`collider-agreement:1`).** Render the asset on a turntable with enough yaw and pitch samples to cover its outline, at the gameplay camera distance, with the visible mesh and the collision proxy drawn as two aligned masks. Set each case's `colliderType` (`box`, `capsule`, `convex-hull` or `mesh`) and `minIoU` from `profile.minColliderIoUByType` so a simple gameplay box or capsule is judged against a realistic proxy target rather than a fine-mesh threshold, and keep `profile.minColliderIoU <= min(profile.minColliderIoUByType)` so the global floor never overrides a passing proxy type. Store one IoU per view in `colliders.iou` and one row per approved view in `receipts.colliderViews` (asset, view, `colliderType`, tool version, `intersection`, `union`).
2. **Attached-prop silhouettes at extreme poses (`silhouette:2`).** Skip when the owner approved `static-props` or `no-attached-props`. For any held or attached prop (a tool, lantern, backpack, saddle or weapon), capture the gameplay camera view at every extreme pose listed in `profile.requiredExtremes` (for example `turn-left`, `turn-right`, `reach-up`, `reach-down`). Check that the prop stays identifiable against the character and background, and record `attachedPropSilhouette.extremesChecked` and `attachedPropSilhouette.unreadableAtExtremes` with a `capture` artifact.
3. **Pose sweep clearance (`animation-and-weapon-clearance:1`).** Skip when `static-props` is approved. Play every approved clip to its extremes across at least `profile.minimumPoses` poses and measure the deepest overlap into the body, walls, floor or other actors (`clearance.penetrationCm`, `clearance.posesChecked`, `receipts.poseSweep`).
4. **Slope grounding (`animation-and-weapon-clearance:2`).** Place the asset on flat ground and on each slope in `profile.requiredSlopesDeg` (use `[0]` if the game only has flat ground) and record the largest foot or base gap (`grounding.footGapCm`, `grounding.slopeDegTested`, `receipts.slopeContacts`).
5. **Foot slide check (`animation-foot-slide` growth check).** Skip for non-walking static props. For each locomotion clip (walk, run, turn-in-place, slope climb), inspect planted stance feet in world space over contact frames. Count any clip with visible foot sliding in `animation.clipsWithFootSlide` and total reviewed clips in `animation.clipsChecked`, citing the `capture` artifact.
6. **Ground probe cost (`collider-agreement:2`).** Skip when `static-props` is approved. For moving rigs, characters or vehicles that cast a ray or shape probe to find the floor each frame, profile the probe function on the weakest target device over a representative scene for at least `profile.minFrames` frames and record per-frame durations in `probe.msPerFrame` and per-frame heap allocations in `probe.allocBytesPerFrame` (citing a `trace` artifact; fewer than `profile.minFrames` frames leave `collider-agreement:2` U). Static props have no per-frame floor probe and mark this N/A via `static-props`.
7. **Seeded variation (`visual-consistency:2`).** Skip when `hand-authored` is approved. Export the same seed in two independent runs and compare their mesh digests (`variation.sameSeedHashes`, `receipts.seedRuns`).

Short examples (synthetic, for illustration only):

- Platformer in 3D: a moving platform whose collision box is taller than its mesh makes players stand on air.
- Racing game: a barrier whose collider sticks out past its mesh stops cars before they touch it.
- Life sim: a sofa whose box collider has its own `box` threshold in `minColliderIoUByType` stays honest without forcing a high-poly mesh collider.
- Shooter or arena game: a crate whose collider is bigger than its mesh blocks shots that look clear.

## Negative fixture

In a test copy, inflate the collision shape by a clear margin (for example 30 percent) and confirm the IoU check fails. A gate that never fails proves nothing.

## When to stop

- The asset is missing, in an unsupported format, or cannot be loaded in the target engine: return NOT_RUN and name the conversion or export the owner needs to provide.
- The owner has not set `minColliderIoUByType`, `maxPenetrationCm`, `maxFootGapCm` or `floorProbeBudgetMs`: ask before grading.

Hand back the turntable overlays, extreme-pose captures, floor-probe trace, populated `colliders`, `attachedPropSilhouette`, `clearance`, `grounding`, `probe`, `animation` and `variation` metric files, receipt rows, and one local ticket draft per failed check.

Gather evidence for `node engine/lens.mjs <pack.json>` (see `prop-rig-lens-engine`).
