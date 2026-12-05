---
name: prop-rig-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first Game Prop and Rig Director grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-03-prop-rig v3.1.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. Set `frameP95BudgetMs` for your weakest target device in your game profile (or grade one pack per device when budgets differ).
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Prop and Rig Director: Getting Started

Build and optimize your game's props and character rigs for your engine. Compare how they look, animate and collide with your art and performance targets.

A prop is any modelled object in the game world: furniture, vehicles, plants, tools, creatures, buildings, doors, crates or held items. A rig is the set of joints that lets a prop or character animate. This template is for 3D assets (including 3D models in a 2D-looking game). For flat 2D sprites, use the 2D Game Sprite Atlas & Hitbox Packer template (17) instead.

If `engine/lens-kit.mjs`, `engine/lens.mjs`, `engine/team-memory.mjs`, `engine/write-pack.mjs`, `engine/build-pack.mjs` or `fixtures/good-pack.json` are not on disk yet, write all six files byte for byte from the `prop-rig-lens-engine` skill and its parts first (Node 18+, no dependencies).

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: one prop or rigged character (a glTF or FBX file, or screenshots with its triangle count), plus your engine and target device. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Give no setup steps until question 5 is answered. Each threshold question below includes a plain suggested starting value for you to confirm or replace; a suggested value is never a default, and any threshold left unset makes its line grade U until you set it.

1. Which game are we reviewing (name, genre and platforms)?
2. Which kinds of 3D props or rigs are in scope (for example furniture, vehicles, plants, tools, creatures, buildings or held items)?
3. Which build should I grade? Give a commit (`gitSha`) and a running build id (`liveSha`); if there is no live deployment yet, use the commit for both and add a note saying so (gameplay-camera captures and profiler traces still need a running local build).
4. Where will the evidence come from: a CI job, an editor script or manual captures?
5. Which engine and asset pipeline do you use today (for example Unity, Unreal, Godot, Blender exporting FBX or glTF, or Three.js with glTF)? Use only the matching pipeline from now on. If there is no pipeline yet, ask the owner to pick one; do not install tools or change project settings on your own.
6. Are the props static (never held, attached, animated through extreme poses or running a per-frame floor probe)? If yes, approve `static-props` so `silhouette:2`, `animation-and-weapon-clearance:1` and `collider-agreement:2` read N/A.
7. If `static-props` is not active, do the rigged assets have held or attached props to check at extreme poses? If not (for example rigged creatures with no held items), approve `no-attached-props` so `silhouette:2` reads N/A while rig integrity stays scored.
8. Are the props and rigs hand-authored without a procedural seed generator? If yes, approve `hand-authored` so `visual-consistency:2` reads N/A (can be combined with `static-props` or `no-attached-props`).
9. Which screens or viewports should gameplay-camera silhouettes cover, for example `desktop` and `phone`? (`viewports`)
10. What minimum WCAG relative-luminance contrast ratio (1:1 to 21:1) must a prop's silhouette keep against its adjacent background? Suggested starting value to confirm: `3.0`. (`minSilhouetteContrast`)
11. What is the smallest on-screen bounding-box height in rendered pixels at the gameplay camera at which a prop must still be recognisable? Suggested starting value to confirm: `24` px. (`minSilhouettePx`)
12. If `static-props` and `no-attached-props` are not active, which extreme poses must held or attached props remain readable through (for example `turn-left`, `turn-right`, `reach-up`, `reach-down`)? (`requiredExtremes`)
13. If `static-props` is not active, how deep (in centimetres) may an attached part pass into the body before failing? Suggested starting value to confirm: `0.5` cm. (`maxPenetrationCm`)
14. If `static-props` is not active, how many poses must `poseSweep` check at minimum? Suggested starting value to confirm: `12` poses. (`minimumPoses`)
15. Which slope angles in degrees must grounding test (use `[0]` if all walkable ground is flat)? Suggested starting value to confirm: `[0, 15, 30]`. (`requiredSlopesDeg`)
16. What is the largest allowed foot or base gap to the ground in centimetres? Suggested starting value to confirm: `1.5` cm. (`maxFootGapCm`)
17. Which collider proxy types do you use (`box`, `capsule`, `convex-hull`, `mesh`)?
18. What overlap target (IoU, 0 to 1) fits each proxy type you use, with the global floor `minColliderIoU` set at or below the lowest proxy target? Suggested starting values to confirm: `box: 0.72`, `capsule: 0.65`, `convex-hull: 0.85`, `mesh: 0.92`, and `minColliderIoU: 0.65`. (`minColliderIoUByType`, `minColliderIoU`)
19. Which weakest target device will the floor-probe and prop test-scene traces run on?
20. Which controlled prop test scene on that device will produce `scene.frameMs` and `scene.drawCalls`?
21. If `static-props` is not active, what p95 (95th percentile) per-frame budget in milliseconds may the floor probe use on that weakest device? Suggested starting value to confirm: `0.25` ms. (`floorProbeBudgetMs`)
22. What prop test-scene p95 frame production time budget (CPU/GPU work in that controlled prop test scene, not a 60 fps display interval) in milliseconds applies on the weakest target device? Suggested starting value to confirm: `11.1` ms for 60 fps headroom. (`frameP95BudgetMs`)
23. What is the minimum number of frames required in `probe.msPerFrame` and `scene.frameMs` before p95 counts as measured? Suggested starting value to confirm: `20` frames. (`minFrames`; fewer frames leave `collider-agreement:2` and `scene-budget:1` U)
24. What is the maximum scene draw-call budget? Suggested starting value to confirm: `250`. (`maxDrawCalls`)
25. How many LOD swaps per second at most are allowed along a gameplay camera route? Suggested starting value to confirm: `2`. (`maxLodSwapsPerSecond`)
26. Which art reference version is current (a file name or version tag)? (`currentArtRefVersion`)
27. What is the largest Lab colour distance (CIE76 deltaE) allowed against the art reference palette? Suggested starting value to confirm: `6`. (`maxPaletteDeltaE`)
28. If `static-props` is not active (assets are rigged), what is the maximum active joint count per rig? Suggested starting value to confirm: `64` joints. (`maxJoints`, scored on `animation-and-weapon-clearance:1`)
29. If `static-props` is not active (assets are rigged), what is the maximum skin influences per vertex? Suggested starting value to confirm: `4` influences. (`maxSkinInfluences`, scored on `animation-and-weapon-clearance:1`)
30. What are the maximum triangle counts per asset class (for example `"hero"` vs `"prop"`)? Suggested starting values to confirm: `{"hero": 25000, "prop": 5000}`. (`maxTrianglesByClass`, scored on `scene-budget:1` against each row's `assetClass` and recorded in `asset-budget-report`)
31. What are the maximum texture memory limits in bytes per asset class? Suggested starting values to confirm: `{"hero": 8388608, "prop": 2097152}` (8 MiB for hero, 2 MiB for prop). (`maxTextureBytesByClass`, scored on `scene-budget:1` and recorded in `asset-budget-report`)
32. Who reviews the local finding drafts?

| Profile key | What it means |
|---|---|
| `minSilhouetteContrast` | Lowest WCAG relative-luminance contrast ratio `(L_lighter + 0.05) / (L_darker + 0.05)` (1:1 to 21:1) allowed between a prop's silhouette pixels and immediately adjacent background pixels at the gameplay camera. |
| `minSilhouettePx` | Smallest on-screen bounding-box height, in rendered pixels at each viewport in `profile.viewports`, at which a prop must still be recognisable. |
| `viewports` | The screens you check, for example `desktop` and `phone`. |
| `requiredExtremes` | The extreme poses where a held prop must stay recognisable, for example reach up, crouch or turn. |
| `maxPenetrationCm`, `minimumPoses` | Deepest allowed overlap between an attached part and the body, and how many poses must be checked (falling below `minimumPoses` caps `animation-and-weapon-clearance:1` at level 1). |
| `maxFootGapCm`, `requiredSlopesDeg` | Largest allowed gap between a foot or base and the ground, and which slope angles to test. |
| `minColliderIoU`, `minColliderIoUByType` | Minimum overlap (intersection over union, 0 to 1) between the collision proxy and the visible shape, set per proxy type (lower for simple boxes or capsules, higher for convex hulls or meshes); set `minColliderIoU <= min(minColliderIoUByType)` so the global floor never overrides a passing proxy type. |
| `floorProbeBudgetMs` | Time allowed per frame for the ground check (the ray or shape cast that finds the floor under a moving character or rig). |
| `frameP95BudgetMs`, `minFrames`, `maxDrawCalls` | Frame production time (CPU/GPU work, not display interval) that 95 percent of frames must beat across at least `minFrames` frames (also applied to `probe.msPerFrame`), and the draw-call limit, on the weakest target device (grade one pack per device when budgets differ). |
| `maxLodSwapsPerSecond` | How often a model may switch between levels of detail (LOD, simpler versions shown far away). |
| `maxPaletteDeltaE` | Largest colour difference allowed against the art reference. DeltaE is a standard colour distance; about 2 is barely visible. |
| `maxJoints`, `maxSkinInfluences` | Rig limits scored on `animation-and-weapon-clearance:1` (maximum joint count and max bone influences per vertex; exceeding `maxSkinInfluences` or having unmapped bones gives level 0). |
| `maxTrianglesByClass`, `maxTextureBytesByClass` | Per-class asset budgets (for example `hero` vs `prop`) scored on `scene-budget:1` against each row in `assetBudget.assets[]` and recorded in `asset-budget-report`. |

Read the profile picks back to the owner and, once they approve, set them before scoring: for example `"rubricProfile": ["static-props", "hand-authored"]` (or `["no-attached-props", "hand-authored"]` for rigged assets without held items) in `pack.profile` (written in the intake folder's `profile.json` file when building a real pack). With every other line at level 3 or more the verdict can then be PASS. Name the profiles next to the grade.

Distances are in centimetres of world space. Convert from your engine's units (by convention 1 Unity or Godot unit is 1 metre and 1 Unreal unit is 1 centimetre; glTF uses metres).

Before grading a real pack, check that its build and profile match what the owner chose. Record a capture or run that could not happen as NOT_RUN. Each line needs a sample population (the list of measured cases it reads); `node engine/lens.mjs --meta` lists them.

## 2. What you provide

- An intake folder built into an evidence pack with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>` (run `node engine/build-pack.mjs --groups` to list the intake files; in a full repository clone, `fixtures/example-intake/` shows a complete synthetic intake layout, though it is not embedded in a skills-only install). The resulting pack carries `status: "VALID"`, `liveSha`, `gitSha`, `packId`, `artifacts`, and the stamped `producerReceipt`. Every capture or trace metric group must name a real file from `captures/` or `traces/` in its `"artifact"` field.
- Metric groups this engine reads: `silhouette` (capture), `attachedPropSilhouette` (capture; any held or attached prop), `clearance` (capture), `rig` (static skeleton report; `--groups` lists `capture` because `rig` shares `animation-and-weapon-clearance:1` with `clearance`, which supplies the line's `capture` artifact), `grounding` (capture), `colliders` (capture), `probe` (trace), `scene` (trace), `assetBudget` (static per-class asset table; `--groups` lists `trace` because `assetBudget` shares `scene-budget:1` with `scene`, which supplies the line's `trace` artifact), `lod` (capture), `artRef` (capture), `variation` (static), plus growth-check group `animation` (accepts capture or static).
- Game profile thresholds in `pack.profile` (written in the intake folder's `profile.json`). A missing threshold makes its line U, never a default.
- Anything you cannot capture yet stays out of the pack. It grades U (UNMEASURED), which is honest and costs no false defect. With `static-props` approved, leave `attachedPropSilhouette`, `clearance`, `rig`, `probe` and `receipts.poseSweep` out; with `no-attached-props` approved, leave `attachedPropSilhouette` out while keeping `rig`, `clearance` and `probe`; with `hand-authored` approved, leave `variation` and `receipts.seedRuns` out. Those lines read N/A.

## 3. Run the first grade

```
node engine/lens.mjs fixtures/good-pack.json                 # worked example, synthetic, not a measurement
node engine/build-pack.mjs <intake-folder> --out <pack-dir>  # build and stamp a real pack (--groups lists files)
node engine/lens.mjs <pack-dir>/pack.json                    # grade your build from its pack folder
node engine/lens.mjs --meta                                  # rubric lines, weights and what each reads
node engine/lens.mjs --fixtures fixtures/good-pack.json      # negative and missing-input self-test
```

Read the record: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, then each line's `level` and `findings`, then `checks` (growth check `animation-foot-slide` reported beside the grade) and `tickets` (deduplicated candidates).

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence. Say how much of the rubric was measured and which rubric profiles were used.
- List U lines as "not measured yet" with the capture that would measure them. Never call them defects.
- One local ticket draft per measured finding, with the pack id and artifact ids. Label any synthetic pack as synthetic.
- Rubric lines: silhouette:1, silhouette:2, animation-and-weapon-clearance:1, animation-and-weapon-clearance:2, collider-agreement:1, collider-agreement:2, scene-budget:1, scene-budget:2, visual-consistency:1, visual-consistency:2. The line id `animation-and-weapon-clearance` says weapon, but it covers any held or attached prop.

## 5. Skills in this template

- `procedural-prop-builder`: Build a prop or rig from art references in your engine, check rig limits and art-reference alignment, and record reproducible variation.
- `asset-lod-and-compression-pipeline`: Make simpler and smaller versions of a 3D asset for your target devices, check triangle and texture budgets, and write the `asset-budget-report`.
- `turntable-collider-proof`: Prove collision proxies match the visible model from every angle, and measure extreme-pose silhouettes, clearance, slope grounding, foot slide and floor-probe cost.
- `prop-rig-entry-scene-optional-interactions` (optional): Only if your game has an interactive title, menu or showcase scene with decorative props (opt-in reactions respecting reduced motion; local review note only, does not change the grade).
- `prop-rig-lens-engine`: the engine source and how to run it.

## Blockers to tell the owner about

- Silhouette and palette numbers need captures from your gameplay camera; the worked example is synthetic.

With only a design reference and no build, draft the capture plan locally and mark the runtime checks NOT_RUN.

Before capture, agree on the test cases in `profile.cases`: each collider view (with its `colliderType` and `minIoU` from `minColliderIoUByType`), each clip and pose, each slope, and each repeat seed run. After capture, `case-receipts.json` (copied into `pack.receipts` by the producer, separate from the pack-level `producerReceipt`) holds one measured case-receipt row per case with the case id, the `liveSha` of the build that ran, the artifact id and the measured values; keep `colliders.iou`, `clearance.penetrationCm` and `grounding.footGapCm` equal to the matching case-receipt rows. Run `node engine/lens.mjs --meta` for the required row fields and comparisons. A skipped or stale case leaves its line U. The bundled rows and budgets are synthetic.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `layout-brief` (optional, ^1.0.0) | 08 World and Biome, 11 Environment | `.grokbot-team/artifacts/layout-brief/` | Continue: take the asset list from the owner and write "ASSUMPTION: no layout-brief available; asset list from the owner" in the report. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `asset-budget-report` 1.0.0 | JSON | `.grokbot-team/artifacts/asset-budget-report/` | 11 Environment |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-03-prop-rig` and `5.0.3`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
