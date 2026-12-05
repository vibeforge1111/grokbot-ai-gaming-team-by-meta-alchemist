# Game Prop and Rig Director in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Build and optimize your game's props and character rigs for your engine. Compare how they look, animate and collide with your art and performance targets.

Template folder: [templates/03-prop-rig](../../templates/03-prop-rig/). Install and prompts: [HOW-TO-USE.md](../../templates/03-prop-rig/HOW-TO-USE.md), [PROMPTS.md](../../templates/03-prop-rig/PROMPTS.md).

## When to use it

- **Stage:** Production
- **Trigger:** When you add or replace 3D props, characters or vehicles: furniture, plants, tools, creatures, buildings, held items and similar.
- **Works with:** any 3D pipeline, for example Unity, Unreal, Godot, Blender export (FBX or glTF) or Three.js. The bot asks which one you use before giving setup steps. For flat 2D sprites, use template 17 instead.

## Inputs and outputs

- **Inputs:** Reference images or source assets, plus the frame-time, draw-call, LOD, rig (`maxJoints`, `maxSkinInfluences`), per-class asset (`maxTrianglesByClass`, `maxTextureBytesByClass`) and per-collider-type IoU budgets in your game profile; optionally `layout-brief` from World and Biome (08) or Environment (11).
- **Outputs:** Reusable prop setups (prefabs, scenes or groups, depending on your engine), optimized assets, turntable captures, collider overlays, `asset-budget-report`, `grade-record` and local ticket drafts (`ticket-draft`).

## Handoffs

- **Takes from:** Your game profile and evidence pack, art references, and optionally `layout-brief` from World and Biome (08) or Environment (11).
- **Hands to:** Environment (11) through `asset-budget-report`.
- **Findings:** one local ticket draft per finding for the human to review and file. Bug Desk (18) and Producer (12) read the drafts, and Producer (12) reads `grade-record`.
- **Exchange folder:** `.grokbot-team/artifacts/<artifact-id>/` in your game project. Nothing is sent anywhere.

## Recommended process

1. **Set up once:** run `prop-rig-getting-started`. It asks which engine and pipeline you use, which props are in scope, your collider-type IoU and rig/per-class asset limits, and whether `static-props`, `no-attached-props` and/or `hand-authored` rubric profiles apply. You approve any profiles before scoring; they go in `rubricProfile` so those lines read N/A and their partner lines take each pillar's 20 points.
2. **Get a pack:** Use your CI run or a manual capture for this build, and stamp a real pack with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`. Playtest and Performance (template 02) is a preview if you want a first pass on journeys and frame time. It is not required.
3. **procedural-prop-builder:** Build a prop or rig from art references in your engine, check rig limits and art-reference alignment, and record reproducible variation.
4. **asset-lod-and-compression-pipeline:** Make simpler and smaller versions of a 3D asset for your target devices, check per-class triangle and texture budgets (`scene-budget:1`), and write `asset-budget-report`.
5. **turntable-collider-proof:** Prove collision proxies match the visible model from every angle (against `minColliderIoUByType`), and measure extreme-pose silhouettes, clearance, slope grounding, foot slide and floor-probe cost.
6. **Grade:** `node engine/lens.mjs <pack.json>` from `templates/03-prop-rig`. Lead with verdict, grade and coverage, and name the rubric profiles used.
7. **Polish loop:** fix the two lowest measured lines with before and after proof, regrade, keep passing lines above level 3.

## Rubric pillars

- **Silhouette** (20): Readable silhouettes at the gameplay camera; Held or attached prop silhouette at extreme poses (any held prop, such as a tool or lantern)
- **Animation and attachment clearance** (20): Rig integrity and extreme-pose clearance; Grounding on slopes. "Weapon" here means any held or attached prop.
- **Collider agreement** (20): Visible shape vs collision shape overlay; Floor probe cost
- **Scene budget** (20): Prop test-scene and per-class asset budgets; LOD transitions
- **Visual consistency** (20): One current art reference; Reproducible variation

Growth check reported beside the grade: `animation-foot-slide`.

See [README.md](README.md) for end to end pipelines that combine templates.
