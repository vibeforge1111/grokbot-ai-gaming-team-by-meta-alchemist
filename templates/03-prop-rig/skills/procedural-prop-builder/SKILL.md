---
name: procedural-prop-builder
description: "Build a prop or rig from art references in your engine (for example Unity, Unreal, Godot, Blender or Three.js), check rig limits and art-reference alignment, and record reproducible variation."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-03-prop-rig v3.1.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. Set `frameP95BudgetMs` for your weakest target device in your game profile (or grade one pack per device when budgets differ).
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Build a prop or rig and check art and rig rules

Use this when you assemble a prop or rig, by script or by hand, and want measurable silhouette, art-reference consistency, rig integrity and repeatable seeded variation. It feeds `silhouette:1`, `visual-consistency:1`, `visual-consistency:2`, and, for rigged or animated props, `animation-and-weapon-clearance:1`.

## 0. Ask first

Ask which engine and asset pipeline the project uses before giving any setup step, then use only that row. If the answer is "none yet", ask the owner to choose; do not install tools on your own.

| Pipeline | Parent node for the prop | Seeded variation lives in |
|---|---|---|
| Unity | a prefab with child GameObjects | an editor script or a component that reads a stored seed |
| Unreal | a Blueprint actor with mesh components, or a Static Mesh with sockets | a construction script with a stored seed |
| Godot | a scene with a Node3D root | an editor (tool mode) script or an import script with a stored seed |
| Blender export | an Empty parent with child objects, exported as FBX or glTF | a Python script or Geometry Nodes with a fixed seed |
| Three.js | a `THREE.Group` | the build function that creates the group |

## 1. Build

1. Break the art reference into the shapes the player sees from the gameplay camera. Model those first; small detail comes last.
2. Put all parts under one named parent node. Give every moving joint (a wheel, a lid, a door hinge, a creature's jaw) a stable local pivot.
3. Match the project's world units, up axis, pivot placement and material setup. Check them against one existing reference asset that already looks right in game.
4. Reuse shared meshes and materials for repeated parts, so ten chairs cost little more than one.
5. For procedural props, drive decorative variation (wear, colour shift, leaf count) from a seeded random stream kept separate from gameplay randomness, so the same seed always gives the same prop. For hand-authored props with no seed generator, ask the owner to approve the `hand-authored` rubric profile so `visual-consistency:2` reads N/A.
6. Build collision proxies (simple boxes, capsules or convex hulls) from the gameplay design, not from the fine visual mesh, and record each proxy's `colliderType` so `turntable-collider-proof` grades it against the matching target in `profile.minColliderIoUByType` rather than one rigid mesh threshold.

Short examples (synthetic, for illustration only):

- Farming sim: a fence segment with seeded plank wear. Collision is one thin box; grounding matters on hills.
- Racing game: a car with four wheel pivots and a seeded decal set. Clearance means the wheels never sink into the body when the suspension compresses.
- Narrative adventure: a hand-authored bookshelf. No animation and no seed; with owner approval use `["static-props", "hand-authored"]` so pose, probe and seed lines read N/A.
- 3D arena game: a held tool or shield on a character's hand socket. Check it at the extreme poses in the profile.
- Creature: a jaw and tail rig. Check joint limits, skin weights and that teeth stay clear of the head across the bite clip.

## 2. Measure against the art reference (`visual-consistency:1`)

1. Record the current art reference identifier in `artRef.referenceVersion`.
2. Render a contact sheet placing the new prop beside one approved reference asset under the game's reference lighting and camera.
3. Sample the dominant base-colour swatches from the rendered prop and compare them with the art reference palette in Lab colour space; store each asset group's deltaE in `artRef.paletteDeltaE`.
4. Compare the prop's bounding-box height and footprint against the reference asset (for example a character height block or tile unit); count any out-of-scale asset in `artRef.scaleRefMismatch`.
5. Cite the contact-sheet `capture` artifact.

## 3. Check rig integrity (scored on `animation-and-weapon-clearance:1`)

For any rigged character, creature, vehicle or articulated prop:

1. Export the skeleton stats from your engine or exporter: total active joints (`rig.jointCount` <= `profile.maxJoints`) and maximum bone influences per vertex (`rig.maxInfluences` <= `profile.maxSkinInfluences`, typically 4 on mobile and web).
2. Verify root bone orientation, forward/up axes and unit scale match the engine's convention (`rig.rootOrientationOk`).
3. Verify every bone name matches the project's rig naming map or retargeting template (`rig.unmappedBones == 0`).
4. Record `rig` with `measuredCases` and a `static` artifact pointing to the skeleton inspection report (note that `engine/build-pack.mjs --groups` displays `capture` for `rig` because it shares `animation-and-weapon-clearance:1` with `clearance`, which supplies the line's `capture` artifact).

## 4. Capture gameplay silhouette and seeded repeatability

- Capture lossless screenshots of the prop at gameplay camera distance across every viewport in `profile.viewports`. Compute `silhouette.minContrast` as the WCAG relative-luminance contrast ratio `(L_lighter + 0.05) / (L_darker + 0.05)` between the prop's silhouette pixels and immediately adjacent background pixels, measure `silhouette.minHeightPx` as the prop's vertical bounding-box height in rendered pixels at each viewport's output resolution, and count unreadable members in `silhouette.unreadableMembers` (`silhouette:1`).
- For procedural props (when `hand-authored` is not active), run two independent exports with the same seed and record both geometry digests in `variation.sameSeedHashes` and `receipts.seedRuns` (`visual-consistency:2`).

## 5. Negative fixture

Offset one collision proxy or shift one swatch well outside `profile.maxPaletteDeltaE` in a test copy and confirm the check catches it. A check that never fails proves nothing.

## 6. When to stop

- The owner has not named the current art reference or the rig/asset limits: stop and ask before grading.
- The asset or target engine is unavailable: record NOT_RUN and leave those metric groups out of the pack.

Hand back the contact sheet, skeleton report, populated `silhouette`, `artRef`, `rig` and (when procedural) `variation` metric files, and one local ticket draft per failed check.

Gather evidence for `node engine/lens.mjs <pack.json>` (see `prop-rig-lens-engine`).
