---
name: prop-rig-lens-engine
description: "Use before the first grade: write the Game Prop and Rig Director engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Prop and Rig Director: lens engine

A full copy of the kit already has these six files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `prop-rig-lens-engine-part-2` and `prop-rig-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the six files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Game Prop and Rig Director lens 3.1.0 for rubric gbf-03-prop-rig v3.1.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"3.1.0","rubric":{"id":"gbf-03-prop-rig","version":"3.1.0","hash":"sha256:ddba96b38549aa1e4b06d5f248fa66c8b77cef5fdb842ab79be61b232cd1591c","sampleFields":{"silhouette":["viewports"],"attachedPropSilhouette":["extremesChecked"],"clearance":["posesChecked"],"grounding":["footGapCm"],"colliders":["iou"],"probe":["msPerFrame"],"scene":["frameMs"],"artRef":["paletteDeltaE"],"variation":["sameSeedHashes"],"animation":["clipsChecked"],"assetBudget":["assets"]},"releaseBlockers":[],"lines":[{"id":"silhouette:1","weight":10,"passAt":3,"evidence":"capture","name":"Readable silhouettes at the gameplay camera","level4":"Players can distinguish every required asset across all profile viewports at or above profile.minSilhouetteContrast (WCAG luminance ratio) and profile.minSilhouettePx.","level0":"One or more required assets cannot be identified at the gameplay camera (silhouette.unreadableMembers > 0)."},{"id":"silhouette:2","weight":10,"passAt":3,"evidence":"capture","name":"Held or attached prop silhouette at extreme poses","level4":"Held or attached props remain identifiable across every extreme pose in profile.requiredExtremes in recorded clips.","level0":"A held or attached prop disappears or becomes unreadable at an extreme pose (attachedPropSilhouette.unreadableAtExtremes > 0)."},{"receipts":[{"name":"poseSweep","description":"Capture maximum penetration for every approved clip and pose.","fields":{"clip":"text","pose":"text","depthCm":"number"},"tests":[["clip","==","case.clip",1],["pose","==","case.pose",1],["depthCm","<=","profile.maxPenetrationCm",2]],"population":"metrics.clearance.posesChecked"}],"id":"animation-and-weapon-clearance:1","weight":10,"passAt":3,"evidence":"capture","name":"Rig integrity and extreme-pose clearance","level4":"Rig meets profile.maxSkinInfluences, zero unmapped bones, valid root orientation and profile.maxJoints; attached geometry stays within profile.maxPenetrationCm across at least profile.minimumPoses extreme poses, and every poseSweep receipt passes.","level0":"Rig exceeds the engine skin-weight limit (rig.maxInfluences > profile.maxSkinInfluences) or contains unmapped bones (rig.unmappedBones > 0)."},{"receipts":[{"name":"slopeContacts","description":"Measure the foot or base gap on every approved slope and cite the captured support surface.","fields":{"slopeDeg":"number","gapCm":"number","surface":"text"},"tests":[["slopeDeg","==","case.slopeDeg",1],["gapCm","<=","profile.maxFootGapCm",2]],"axes":{"slopeDeg":"profile.requiredSlopesDeg"}}],"id":"animation-and-weapon-clearance:2","weight":10,"passAt":3,"evidence":"capture","name":"Grounding on slopes","level4":"Grounding stays within profile.maxFootGapCm on every slope in profile.requiredSlopesDeg, and every slopeContacts receipt passes.","level0":"Not emitted by this automated line; a slope missing from receipts gives U, a metrics-vs-receipts or slopeContacts identity mismatch gives level 1, and a foot or base gap above profile.maxFootGapCm gives level 2."},{"receipts":[{"name":"colliderViews","description":"Identify the asset, view, collider proxy type (box, capsule, convex-hull or mesh) and toolchain version for each turntable sample. Set each case.minIoU from profile.minColliderIoUByType so simple gameplay proxies are judged against realistic overlap targets.","fields":{"asset":"text","view":"text","colliderType":"text","tool":"text","intersection":"count","union":"positive"},"tests":[["asset","==","case.asset",1],["view","==","case.view",1],["colliderType","==","case.colliderType",1],["tool","==","case.tool",1],["intersection","<=","row.union",1],["iou",">=","case.minIoU",2]],"derive":{"iou":["ratio","intersection","union"]},"population":"metrics.colliders.iou"}],"id":"collider-agreement:1","weight":10,"passAt":3,"evidence":"capture","name":"Visible shape vs collision shape overlay","level4":"Rendered and collision shapes meet their approved per-collider-type IoU tolerances across every turntable view in colliderViews.","level0":"Not emitted by this automated line; colliderViews identity or invalid area mismatches give level 1, and IoU below profile.minColliderIoU or case.minIoU gives level 2."},{"id":"collider-agreement:2","weight":10,"passAt":3,"evidence":"trace","name":"Floor probe cost","level4":"For rigged or moving assets that probe the ground each frame, p95 probe time stays within profile.floorProbeBudgetMs across at least profile.minFrames frames with zero per-frame allocations (static props mark this N/A via static-props).","level0":"Per-frame floor probe allocates heap memory every frame (probe.allocBytesPerFrame > 0)."},{"id":"scene-budget:1","weight":10,"passAt":3,"evidence":"trace","name":"Prop test-scene and per-class asset budgets","level4":"Every asset in assetBudget.assets meets its class limits in profile.maxTrianglesByClass and profile.maxTextureBytesByClass, and the prop test scene stays within profile.frameP95BudgetMs across at least profile.minFrames frames and within profile.maxDrawCalls on the weakest target device.","level0":"Not emitted by this automated line; exceeding per-class triangle budgets gives level 1, and exceeding texture-memory, draw-call or prop test-scene p95 frame-time budgets gives level 2."},{"id":"scene-budget:2","weight":10,"passAt":3,"evidence":"capture","name":"LOD transitions","level4":"LOD transitions show zero visible popping at gameplay distances and stay within profile.maxLodSwapsPerSecond.","level0":"Visible LOD popping occurs at gameplay distances (lod.popEventsAtGameplayDistance > 0)."},{"id":"visual-consistency:1","weight":10,"passAt":3,"evidence":"capture","name":"One current art reference","level4":"Characters, props and scenery match the current artRef.referenceVersion on scale and stay within profile.maxPaletteDeltaE on a contact sheet.","level0":"The art reference version does not match profile.currentArtRefVersion (artRef.referenceVersion) or assets fail scale reference matching (artRef.scaleRefMismatch > 0)."},{"receipts":[{"name":"seedRuns","description":"Repeat the same seed with a fresh exporter run and compare the output geometry digests.","fields":{"firstRun":"text","repeatRun":"text","seed":"text","repeatSeed":"text","mesh":"sha256","repeatMesh":"sha256"},"tests":[["firstRun","!=","row.repeatRun",1],["seed","==","row.repeatSeed",1],["mesh","==","row.repeatMesh",0]]}],"id":"visual-consistency:2","weight":10,"passAt":3,"evidence":"static","name":"Reproducible variation","level4":"Procedural variation is reproducible from a seed across independent export runs, and every approved seedRuns case passes (hand-authored assets mark this N/A via hand-authored).","level0":"The same seed produces different geometry digests in two independent export runs (seedRuns mesh != repeatMesh or variation.sameSeedHashes disagree)."}],"profiles":{"static-props":{"reason":"Props are static (never held, attached, animated through extreme poses or using a per-frame floor probe). Select only after the owner approves it, before scoring.","weights":{"silhouette:1":20,"silhouette:2":0,"animation-and-weapon-clearance:1":0,"animation-and-weapon-clearance:2":20,"collider-agreement:1":20,"collider-agreement:2":0}},"no-attached-props":{"reason":"Assets have rigs or locomotion but no held or attached props to check at extreme poses. Select only after the owner approves it, before scoring.","weights":{"silhouette:1":20,"silhouette:2":0}},"hand-authored":{"reason":"Props and rigs are hand-authored with no procedural seed generator. Select only after the owner approves it, before scoring.","weights":{"visual-consistency:1":20,"visual-consistency:2":0}}}},"lines":{"silhouette:1":{"kind":"computed","areas":["art-direction"],"why":"WCAG luminance contrast, readability and on-screen height at the gameplay camera","conds":[["silhouette.viewports","covers","P.viewports","h"],["silhouette.minContrast",">=","P.minSilhouetteContrast","d"],["silhouette.minHeightPx",">=","P.minSilhouettePx","d"],["silhouette.unreadableMembers","==",0,"zero"],["silhouette.minContrast",">=",1,"u"],["silhouette.minContrast","<=",21,"u"],["silhouette.minHeightPx",">",0,"u"],["silhouette.unreadableMembers",">=",0,"u"]],"neg":[{"metrics.silhouette.viewports":["desktop"]},{"metrics.silhouette.minContrast":1.6},{"metrics.silhouette.minHeightPx":14},{"metrics.silhouette.unreadableMembers":2}],"cases":[{"id":"silhouette:1#low-contrast-range","expect":"U","set":{"metrics.silhouette.minContrast":0.5}},{"id":"silhouette:1#high-contrast-range","expect":"U","set":{"metrics.silhouette.minContrast":25}},{"id":"silhouette:1#zero-height","expect":"U","set":{"metrics.silhouette.minHeightPx":0}},{"id":"silhouette:1#neg-unreadable","expect":"U","set":{"metrics.silhouette.unreadableMembers":-1}}]},"silhouette:2":{"kind":"computed","why":"held or attached props remain readable at extreme poses","conds":[["attachedPropSilhouette.extremesChecked","covers","P.requiredExtremes","d"],["attachedPropSilhouette.unreadableAtExtremes","==",0,"zero"],["attachedPropSilhouette.unreadableAtExtremes",">=",0,"u"]],"neg":[{"metrics.attachedPropSilhouette.extremesChecked":["turn-left","turn-right"]},{"metrics.attachedPropSilhouette.unreadableAtExtremes":2}],"cases":[{"id":"silhouette:2#neg-unreadable","expect":"U","set":{"metrics.attachedPropSilhouette.unreadableAtExtremes":-1}}]},"animation-and-weapon-clearance:1":{"kind":"computed","areas":["animation","rigging"],"why":"rig skin weights, bone mapping, root orientation, joint budget and extreme-pose clearance within limits","conds":[["rig.maxInfluences","<=","P.maxSkinInfluences","zero"],["rig.unmappedBones","==",0,"zero"],["rig.rootOrientationOk","true",null,"h"],["rig.jointCount","<=","P.maxJoints","d"],["max(clearance.penetrationCm)","<=","P.maxPenetrationCm","d"],["clearance.posesChecked",">=","P.minimumPoses","h"],["rig.jointCount",">=",0,"u"],["rig.maxInfluences",">=",0,"u"],["rig.unmappedBones",">=",0,"u"],["min(clearance.penetrationCm)",">=",0,"u"]],"neg":[{"metrics.rig.maxInfluences":8},{"metrics.rig.unmappedBones":2},{"metrics.rig.rootOrientationOk":false},{"metrics.rig.jointCount":96},{"metrics.clearance.penetrationCm":[0,2.5,0.1]}],"cases":[{"id":"poseSweep#bad-pose","expect":2,"set":{"receipts.poseSweep.0.depthCm":2}},{"id":"poseSweep#wrong-clip","expect":1,"set":{"receipts.poseSweep.0.clip":"wrong-clip"}},{"id":"poseSweep#wrong-pose","expect":1,"set":{"receipts.poseSweep.0.pose":"wrong-pose"}},{"id":"clearance#below-minimum-poses","expect":1,"set":{"profile.minimumPoses":16}},{"id":"clearance#neg-penetration","expect":"U","set":{"metrics.clearance.penetrationCm":[-0.5,0.1,0.2]}},{"id":"rig#neg-joints","expect":"U","set":{"metrics.rig.jointCount":-1}},{"id":"rig#neg-influences","expect":"U","set":{"metrics.rig.maxInfluences":-1}},{"id":"rig#neg-unmapped","expect":"U","set":{"metrics.rig.unmappedBones":-1}}]},"animation-and-weapon-clearance:2":{"kind":"computed","areas":["animation"],"why":"foot or base gap on slopes within tolerance","conds":[["max(grounding.footGapCm)","<=","P.maxFootGapCm","d"],["grounding.slopeDegTested","covers","P.requiredSlopesDeg","h"],["min(grounding.footGapCm)",">=",0,"u"]],"neg":[{"metrics.grounding.footGapCm":[0.2,4.1,0.3]}],"cases":[{"id":"slopeContacts#floating","expect":2,"set":{"receipts.slopeContacts.0.gapCm":4}},{"id":"slopeContacts#wrong-slope","expect":1,"set":{"receipts.slopeContacts.0.slopeDeg":15,"receipts.slopeContacts.1.slopeDeg":0}},{"id":"grounding#metric-receipt-mismatch","expect":1,"set":{"metrics.grounding.slopeDegTested":[0,15]}},{"id":"grounding#missing-slope-both","expect":"U","set":{"metrics.grounding.slopeDegTested":[0,15],"receipts.slopeContacts":[{"id":"slope-0","liveSha":"example-live-sha","artifact":"sample-slopeContacts-0","slopeDeg":0,"gapCm":0.2,"surface":"flat-ground"},{"id":"slope-15","liveSha":"example-live-sha","artifact":"sample-slopeContacts-15","slopeDeg":15,"gapCm":0.5,"surface":"ramp-15"}]}},{"id":"grounding#neg-gap","expect":"U","set":{"metrics.grounding.footGapCm":[-0.2,0.5,0.4]}}]},"collider-agreement:1":{"kind":"computed","why":"render vs collision proxy overlay IoU against per-collider-type tolerances","conds":[["min(colliders.iou)",">=","P.minColliderIoU","d"],["min(colliders.iou)",">=",0,"u"],["max(colliders.iou)","<=",1,"u"]],"neg":[{"metrics.colliders.iou.1":0.62}],"cases":[{"id":"colliderViews#bad-view","expect":2,"set":{"receipts.colliderViews.0.intersection":30}},{"id":"colliderViews#wrong-type","expect":1,"set":{"receipts.colliderViews.0.colliderType":"capsule"}},{"id":"colliderViews#wrong-asset","expect":1,"set":{"receipts.colliderViews.0.asset":"other-asset"}},{"id":"colliderViews#wrong-view","expect":1,"set":{"receipts.colliderViews.0.view":"bottom"}},{"id":"colliderViews#wrong-tool","expect":1,"set":{"receipts.colliderViews.0.tool":"other-tool"}},{"id":"colliderViews#intersection-gt-union","expect":1,"set":{"receipts.colliderViews.0.intersection":110}},{"id":"colliders#neg-iou","expect":"U","set":{"metrics.colliders.iou":[-0.1,0.88,0.93,0.9]}},{"id":"colliders#gt1-iou","expect":"U","set":{"metrics.colliders.iou":[1.1,0.88,0.93,0.9]}}]},"collider-agreement:2":{"kind":"computed","why":"per-frame floor probe time within allocation across at least profile.minFrames frames and zero per-frame allocations","conds":[["p95(probe.msPerFrame)","<=","P.floorProbeBudgetMs","d"],["probe.allocBytesPerFrame","==",0,"zero"],["min(probe.msPerFrame)",">=",0,"u"],["probe.allocBytesPerFrame",">=",0,"u"],["len(probe.msPerFrame)",">=","P.minFrames","u"],["P.minFrames",">=",1,"u"]],"neg":[{"metrics.probe.msPerFrame":[0.24,0.26,0.28,0.29,0.3,0.31,0.32,0.33,0.34,0.35,0.36,0.37,0.38,0.39,0.4,0.41,0.42,0.44,0.45,0.5]},{"metrics.probe.allocBytesPerFrame":128}],"cases":[{"id":"probe#neg-ms","expect":"U","set":{"metrics.probe.msPerFrame":[-0.05,0.08,0.09,0.1,0.1,0.11,0.11,0.12,0.12,0.13,0.13,0.14,0.14,0.15,0.15,0.16,0.16,0.17,0.18,0.19]}},{"id":"probe#neg-alloc","expect":"U","set":{"metrics.probe.allocBytesPerFrame":-8}},{"id":"probe#too-few-frames","expect":"U","set":{"metrics.probe.msPerFrame":[0.08,0.1,0.12,0.09,0.11]}},{"id":"probe#zero-min-frames","expect":"U","set":{"profile.minFrames":0}}]},"scene-budget:1":{"kind":"computed","areas":["scene-budget"],"why":"per-class asset triangle and texture budgets plus prop test-scene p95 frame time across at least profile.minFrames frames and draw calls","conds":[["withinShare(assetBudget.assets,\"triangles\",P.maxTrianglesByClass,\"assetClass\")","==",1,"h"],["withinShare(assetBudget.assets,\"textureBytes\",P.maxTextureBytesByClass,\"assetClass\")","==",1,"d"],["p95(scene.frameMs)","<=","P.frameP95BudgetMs","d"],["scene.drawCalls","<=","P.maxDrawCalls","d"],["min(scene.frameMs)",">=",0,"u"],["scene.drawCalls",">=",0,"u"],["len(scene.frameMs)",">=","P.minFrames","u"],["P.minFrames",">=",1,"u"]],"neg":[{"metrics.assetBudget.assets.0.triangles":30000},{"metrics.assetBudget.assets.1.textureBytes":4194304},{"metrics.scene.frameMs":[10.8,11.2,11.5,11.8,12.1,12.3,12.5,12.7,12.9,13.1,13.4,13.6,13.9,14.2,14.5,14.8,15,15.3,15.7,16.1]},{"metrics.scene.drawCalls":410}],"cases":[{"id":"scene#neg-frameMs","expect":"U","set":{"metrics.scene.frameMs":[-1,7.5,7.8,8.1,8.2,8.4,8.6,8.8,8.9,9.1,9.2,9.3,9.5,9.6,9.7,9.9,10,10.1,10.2,10.3]}},{"id":"scene#neg-drawCalls","expect":"U","set":{"metrics.scene.drawCalls":-10}},{"id":"scene#too-few-frames","expect":"U","set":{"metrics.scene.frameMs":[7.5,8.2,9.1,9.9,10.3]}},{"id":"scene#zero-min-frames","expect":"U","set":{"profile.minFrames":0}},{"id":"assetBudget#neg-triangles","expect":"U","set":{"metrics.assetBudget.assets.0.triangles":-10}},{"id":"assetBudget#neg-textureBytes","expect":"U","set":{"metrics.assetBudget.assets.0.textureBytes":-1}},{"id":"assetBudget#unknown-class","expect":"U","set":{"metrics.assetBudget.assets.0.assetClass":"unlisted"}}]},"scene-budget:2":{"kind":"computed","why":"LOD swap thrash rate and visible pops at gameplay distances","conds":[["lod.swapsPerSecondMax","<=","P.maxLodSwapsPerSecond","d"],["lod.popEventsAtGameplayDistance","==",0,"zero"],["lod.swapsPerSecondMax",">=",0,"u"],["lod.popEventsAtGameplayDistance",">=",0,"u"]],"neg":[{"metrics.lod.swapsPerSecondMax":7},{"metrics.lod.popEventsAtGameplayDistance":2}],"cases":[{"id":"lod#neg-swaps","expect":"U","set":{"metrics.lod.swapsPerSecondMax":-1}},{"id":"lod#neg-pops","expect":"U","set":{"metrics.lod.popEventsAtGameplayDistance":-1}}]},"visual-consistency:1":{"kind":"computed","areas":["art-direction"],"why":"palette deltaE, scale match and current version against profile.currentArtRefVersion","conds":[["max(artRef.paletteDeltaE)","<=","P.maxPaletteDeltaE","d"],["artRef.scaleRefMismatch","==",0,"zero"],["artRef.referenceVersion","==","P.currentArtRefVersion","zero"],["min(artRef.paletteDeltaE)",">=",0,"u"],["artRef.scaleRefMismatch",">=",0,"u"]],"neg":[{"metrics.artRef.paletteDeltaE":[2,11.5,3]},{"metrics.artRef.scaleRefMismatch":1},{"metrics.artRef.referenceVersion":"art-ref-v2"}],"cases":[{"id":"artRef#neg-deltaE","expect":"U","set":{"metrics.artRef.paletteDeltaE":[-1,3.4,1.8]}},{"id":"artRef#neg-scale","expect":"U","set":{"metrics.artRef.scaleRefMismatch":-1}}]},"visual-consistency:2":{"kind":"computed","why":"same seed gives identical geometry digests across independent export runs","conds":[["allEq(variation.sameSeedHashes)","true",null,"zero"]],"neg":[{"metrics.variation.sameSeedHashes":["sha:9c","sha:a0","sha:9c"]},{"metrics.variation.sameSeedHashes":["only-one-run"]}],"cases":[{"id":"seedRuns#same-run","expect":1,"set":{"receipts.seedRuns.0.repeatRun":"first"}},{"id":"seedRuns#wrong-seed","expect":1,"set":{"receipts.seedRuns.0.repeatSeed":"other-seed"}},{"id":"seedRuns#drift","expect":0,"set":{"receipts.seedRuns.0.repeatMesh":"6d749f6d23f2871fcb64b29c68833080ce6d824b9ad25de330d1b881fee49499"}}]}},"checks":{"animation-foot-slide":{"areas":["animation"],"why":"no foot slide in locomotion clips","conds":[["animation.clipsWithFootSlide","==",0,"d"],["animation.clipsWithFootSlide",">=",0,"u"],["animation.clipsWithFootSlide","<=","animation.clipsChecked","u"]],"neg":[{"metrics.animation.clipsWithFootSlide":3}]}}};
cli(LENS, import.meta.url);
```

## fixtures/good-pack.json (synthetic)

```json
{
 "packId": "example-03-pack",
 "status": "VALID",
 "gitSha": "example-git-sha",
 "liveSha": "example-live-sha",
 "synthetic": true,
 "note": "Synthetic worked example for engine tests and onboarding. Not a measurement of any game; replace every value with data from your own evidence pack.",
 "profile": {
  "minSilhouetteContrast": 3,
  "minSilhouettePx": 24,
  "maxPenetrationCm": 0.5,
  "maxFootGapCm": 1.5,
  "minColliderIoU": 0.65,
  "minColliderIoUByType": {
   "box": 0.72,
   "capsule": 0.65,
   "convex-hull": 0.85,
   "mesh": 0.92
  },
  "floorProbeBudgetMs": 0.25,
  "frameP95BudgetMs": 11.1,
  "minFrames": 20,
  "maxDrawCalls": 250,
  "maxLodSwapsPerSecond": 2,
  "maxPaletteDeltaE": 6,
  "currentArtRefVersion": "art-ref-v3",
  "maxJoints": 64,
  "maxSkinInfluences": 4,
  "maxTrianglesByClass": {
   "hero": 25000,
   "prop": 5000
  },
  "maxTextureBytesByClass": {
   "hero": 8388608,
   "prop": 2097152
  },
  "viewports": [
   "desktop",
   "phone"
  ],
  "requiredExtremes": [
   "turn-left",
   "turn-right",
   "reach-up",
   "reach-down"
  ],
  "minimumPoses": 12,
  "requiredSlopesDeg": [
   0,
   15,
   30
  ],
  "cases": {
   "colliderViews": [
    {
     "id": "front",
     "asset": "sample-lantern",
     "view": "front",
     "colliderType": "convex-hull",
     "minIoU": 0.85,
     "tool": "sample-export-v1"
    },
    {
     "id": "side",
     "asset": "sample-lantern",
     "view": "side",
     "colliderType": "convex-hull",
     "minIoU": 0.85,
     "tool": "sample-export-v1"
    },
    {
     "id": "rear",
     "asset": "sample-lantern",
     "view": "rear",
     "colliderType": "convex-hull",
     "minIoU": 0.85,
     "tool": "sample-export-v1"
    },
    {
     "id": "top",
     "asset": "sample-lantern",
     "view": "top",
     "colliderType": "convex-hull",
     "minIoU": 0.85,
     "tool": "sample-export-v1"
    }
   ],
   "poseSweep": [
    {
     "id": "0",
     "clip": "movement",
     "pose": "pose-0"
    },
    {
     "id": "1",
     "clip": "movement",
     "pose": "pose-1"
    },
    {
     "id": "2",
     "clip": "movement",
     "pose": "pose-2"
    },
    {
     "id": "3",
     "clip": "movement",
     "pose": "pose-3"
    },
    {
     "id": "4",
     "clip": "movement",
     "pose": "pose-4"
    },
    {
     "id": "5",
     "clip": "movement",
     "pose": "pose-5"
    },
    {
     "id": "6",
     "clip": "movement",
     "pose": "pose-6"
    },
    {
     "id": "7",
     "clip": "movement",
     "pose": "pose-7"
    },
    {
     "id": "8",
     "clip": "movement",
     "pose": "pose-8"
    },
    {
     "id": "9",
     "clip": "movement",
     "pose": "pose-9"
    },
    {
     "id": "10",
     "clip": "movement",
     "pose": "pose-10"
    },
    {
     "id": "11",
     "clip": "movement",
     "pose": "pose-11"
    }
   ],
   "seedRuns": [
    {
     "id": "repeat"
    }
   ],
   "slopeContacts": [
    {
     "id": "0",
     "slopeDeg": 0
    },
    {
     "id": "15",
     "slopeDeg": 15
    },
    {
     "id": "30",
     "slopeDeg": 30
    }
   ]
  }
 },
 "artifacts": [
  {
   "id": "art-silhouette",
   "kind": "capture",
   "path": "captures/silhouette.json",
   "sha256": null
  },
  {
   "id": "art-attachedPropSilhouette",
   "kind": "capture",
   "path": "captures/attachedPropSilhouette.json",
   "sha256": null
  },
  {
   "id": "art-clearance",
   "kind": "capture",
   "path": "captures/clearance.json",
   "sha256": null
  },
  {
   "id": "art-grounding",
   "kind": "capture",
   "path": "captures/grounding.json",
   "sha256": null
  },
  {
   "id": "art-colliders",
   "kind": "capture",
   "path": "captures/colliders.json",
   "sha256": null
  },
  {
   "id": "art-probe",
   "kind": "trace",
   "path": "traces/probe.json",
   "sha256": null
  },
  {
   "id": "art-scene",
   "kind": "trace",
   "path": "traces/scene.json",
   "sha256": null
  },
  {
   "id": "art-lod",
   "kind": "capture",
   "path": "captures/lod.json",
   "sha256": null
  },
  {
   "id": "art-artRef",
   "kind": "capture",
   "path": "captures/artRef.json",
   "sha256": null
  },
  {
   "id": "art-variation",
   "kind": "static",
   "path": "static/variation.json",
   "sha256": null
  },
  {
   "id": "art-animation",
   "kind": "capture",
   "path": "captures/animation.json",
   "sha256": null
  },
  {
   "id": "art-rig",
   "kind": "static",
   "path": "static/rig.json",
   "sha256": null
  },
  {
   "id": "art-assetBudget",
   "kind": "static",
   "path": "static/assetBudget.json",
   "sha256": null
  },
  {
   "id": "sample-colliderViews-front",
   "kind": "capture",
   "path": "receipts/colliderViews/front.json",
   "sha256": null
  },
  {
   "id": "sample-colliderViews-side",
   "kind": "capture",
   "path": "receipts/colliderViews/side.json",
   "sha256": null
  },
  {
   "id": "sample-colliderViews-rear",
   "kind": "capture",
   "path": "receipts/colliderViews/rear.json",
   "sha256": null
  },
  {
   "id": "sample-colliderViews-top",
   "kind": "capture",
   "path": "receipts/colliderViews/top.json",
   "sha256": null
  },
  {
   "id": "sample-poseSweep-0",
   "kind": "capture",
   "path": "receipts/poseSweep/0.json",
   "sha256": null
  },
  {
   "id": "sample-poseSweep-1",
   "kind": "capture",
   "path": "receipts/poseSweep/1.json",
   "sha256": null
  },
  {
   "id": "sample-poseSweep-2",
   "kind": "capture",
   "path": "receipts/poseSweep/2.json",
   "sha256": null
  },
  {
   "id": "sample-poseSweep-3",
   "kind": "capture",
   "path": "receipts/poseSweep/3.json",
   "sha256": null
  },
  {
   "id": "sample-poseSweep-4",
   "kind": "capture",
   "path": "receipts/poseSweep/4.json",
   "sha256": null
  },
  {
   "id": "sample-poseSweep-5",
   "kind": "capture",
   "path": "receipts/poseSweep/5.json",
   "sha256": null
  },
  {
   "id": "sample-poseSweep-6",
   "kind": "capture",
   "path": "receipts/poseSweep/6.json",
   "sha256": null
  },
  {
   "id": "sample-poseSweep-7",
   "kind": "capture",
   "path": "receipts/poseSweep/7.json",
   "sha256": null
  },
  {
   "id": "sample-poseSweep-8",
   "kind": "capture",
   "path": "receipts/poseSweep/8.json",
   "sha256": null
  },
  {
   "id": "sample-poseSweep-9",
   "kind": "capture",
   "path": "receipts/poseSweep/9.json",
   "sha256": null
  },
  {
   "id": "sample-poseSweep-10",
   "kind": "capture",
   "path": "receipts/poseSweep/10.json",
   "sha256": null
  },
  {
   "id": "sample-poseSweep-11",
   "kind": "capture",
   "path": "receipts/poseSweep/11.json",
   "sha256": null
  },
  {
   "id": "sample-seedRuns-repeat",
   "kind": "static",
   "path": "receipts/seedRuns/repeat.json",
   "sha256": null
  },
  {
   "id": "sample-slopeContacts-0",
   "kind": "capture",
   "path": "receipts/slopeContacts/0.json",
   "sha256": null
  },
  {
   "id": "sample-slopeContacts-15",
   "kind": "capture",
   "path": "receipts/slopeContacts/15.json",
   "sha256": null
  },
  {
   "id": "sample-slopeContacts-30",
   "kind": "capture",
   "path": "receipts/slopeContacts/30.json",
   "sha256": null
  }
 ],
 "metrics": {
  "silhouette": {
   "artifact": "art-silhouette",
   "viewports": [
    "desktop",
    "phone"
   ],
   "minContrast": 4.2,
   "minHeightPx": 31,
   "unreadableMembers": 0
  },
  "attachedPropSilhouette": {
   "artifact": "art-attachedPropSilhouette",
   "extremesChecked": [
    "turn-left",
    "turn-right",
    "reach-up",
    "reach-down"
   ],
   "unreadableAtExtremes": 0
  },
  "clearance": {
   "artifact": "art-clearance",
   "penetrationCm": [
    0,
    0.1,
    0.2,
    0,
    0.3,
    0.1,
    0,
    0.2,
    0.1,
    0,
    0.3,
    0.2
   ],
   "posesChecked": 12
  },
  "grounding": {
   "artifact": "art-grounding",
   "footGapCm": [
    0.2,
    0.5,
    0.4
   ],
   "slopeDegTested": [
    0,
    15,
    30
   ]
  },
  "colliders": {
   "artifact": "art-colliders",
   "iou": [
    0.91,
    0.88,
    0.93,
    0.9
   ]
  },
  "probe": {
   "artifact": "art-probe",
   "msPerFrame": [
    0.07,
    0.08,
    0.08,
    0.09,
    0.09,
    0.09,
    0.1,
    0.1,
    0.1,
    0.11,
    0.11,
    0.11,
    0.12,
    0.12,
    0.12,
    0.13,
    0.13,
    0.14,
    0.14,
    0.15,
    0.15,
    0.16,
    0.17,
    0.19
   ],
   "allocBytesPerFrame": 0
  },
  "scene": {
   "artifact": "art-scene",
   "frameMs": [
    7.2,
    7.5,
    7.7,
    7.9,
    8.0,
    8.2,
    8.3,
    8.5,
    8.6,
    8.8,
    8.9,
    9.0,
    9.1,
    9.2,
    9.4,
    9.5,
    9.6,
    9.8,
    9.9,
    10.0,
    10.1,
    10.3,
    10.5,
    10.8
   ],
   "drawCalls": 188
  },
  "lod": {
   "artifact": "art-lod",
   "swapsPerSecondMax": 0.6,
   "popEventsAtGameplayDistance": 0,
   "measuredCases": 1
  },
  "artRef": {
   "artifact": "art-artRef",
   "paletteDeltaE": [
    2.1,
    3.4,
    1.8,
    4
   ],
   "scaleRefMismatch": 0,
   "referenceVersion": "art-ref-v3"
  },
  "variation": {
   "artifact": "art-variation",
   "sameSeedHashes": [
    "sha:9c",
    "sha:9c",
    "sha:9c"
   ]
  },
  "animation": {
   "artifact": "art-animation",
   "clipsWithFootSlide": 0,
   "clipsChecked": 18
  },
  "rig": {
   "artifact": "art-rig",
   "jointCount": 42,
   "maxInfluences": 4,
   "rootOrientationOk": true,
   "unmappedBones": 0,
   "measuredCases": 4
  },
  "assetBudget": {
   "artifact": "art-assetBudget",
   "assets": [
    {
     "caseId": "hero-character",
     "assetClass": "hero",
     "triangles": 24000,
     "textureBytes": 4194304
    },
    {
     "caseId": "sample-lantern",
     "assetClass": "prop",
     "triangles": 3400,
     "textureBytes": 1048576
    },
    {
     "caseId": "wood-crate",
     "assetClass": "prop",
     "triangles": 1200,
     "textureBytes": 524288
    }
   ]
  }
 },
 "receipts": {
  "colliderViews": [
   {
    "id": "front",
    "liveSha": "example-live-sha",
    "artifact": "sample-colliderViews-front",
    "asset": "sample-lantern",
    "view": "front",
    "colliderType": "convex-hull",
    "tool": "sample-export-v1",
    "intersection": 91,
    "union": 100
   },
   {
    "id": "side",
    "liveSha": "example-live-sha",
    "artifact": "sample-colliderViews-side",
    "asset": "sample-lantern",
    "view": "side",
    "colliderType": "convex-hull",
    "tool": "sample-export-v1",
    "intersection": 88,
    "union": 100
   },
   {
    "id": "rear",
    "liveSha": "example-live-sha",
    "artifact": "sample-colliderViews-rear",
    "asset": "sample-lantern",
    "view": "rear",
    "colliderType": "convex-hull",
    "tool": "sample-export-v1",
    "intersection": 93,
    "union": 100
   },
   {
    "id": "top",
    "liveSha": "example-live-sha",
    "artifact": "sample-colliderViews-top",
    "asset": "sample-lantern",
    "view": "top",
    "colliderType": "convex-hull",
    "tool": "sample-export-v1",
    "intersection": 90,
    "union": 100
   }
  ],
  "poseSweep": [
   {
    "id": "0",
    "liveSha": "example-live-sha",
    "artifact": "sample-poseSweep-0",
    "clip": "movement",
    "pose": "pose-0",
    "depthCm": 0
   },
   {
    "id": "1",
    "liveSha": "example-live-sha",
    "artifact": "sample-poseSweep-1",
    "clip": "movement",
    "pose": "pose-1",
    "depthCm": 0.1
   },
   {
    "id": "2",
    "liveSha": "example-live-sha",
    "artifact": "sample-poseSweep-2",
    "clip": "movement",
    "pose": "pose-2",
    "depthCm": 0.2
   },
   {
    "id": "3",
    "liveSha": "example-live-sha",
    "artifact": "sample-poseSweep-3",
    "clip": "movement",
    "pose": "pose-3",
    "depthCm": 0
   },
   {
    "id": "4",
    "liveSha": "example-live-sha",
    "artifact": "sample-poseSweep-4",
    "clip": "movement",
    "pose": "pose-4",
    "depthCm": 0.3
   },
   {
    "id": "5",
    "liveSha": "example-live-sha",
    "artifact": "sample-poseSweep-5",
    "clip": "movement",
    "pose": "pose-5",
    "depthCm": 0.1
   },
   {
    "id": "6",
    "liveSha": "example-live-sha",
    "artifact": "sample-poseSweep-6",
    "clip": "movement",
    "pose": "pose-6",
    "depthCm": 0
   },
   {
    "id": "7",
    "liveSha": "example-live-sha",
    "artifact": "sample-poseSweep-7",
    "clip": "movement",
    "pose": "pose-7",
    "depthCm": 0.2
   },
   {
    "id": "8",
    "liveSha": "example-live-sha",
    "artifact": "sample-poseSweep-8",
    "clip": "movement",
    "pose": "pose-8",
    "depthCm": 0.1
   },
   {
    "id": "9",
    "liveSha": "example-live-sha",
    "artifact": "sample-poseSweep-9",
    "clip": "movement",
    "pose": "pose-9",
    "depthCm": 0
   },
   {
    "id": "10",
    "liveSha": "example-live-sha",
    "artifact": "sample-poseSweep-10",
    "clip": "movement",
    "pose": "pose-10",
    "depthCm": 0.3
   },
   {
    "id": "11",
    "liveSha": "example-live-sha",
    "artifact": "sample-poseSweep-11",
    "clip": "movement",
    "pose": "pose-11",
    "depthCm": 0.2
   }
  ],
  "seedRuns": [
   {
    "id": "repeat",
    "liveSha": "example-live-sha",
    "artifact": "sample-seedRuns-repeat",
    "firstRun": "first",
    "repeatRun": "second",
    "seed": "sample",
    "repeatSeed": "sample",
    "mesh": "96d87d78ace85b5e5c525c776749313d609b49d6e29b424d7fb291358ddd1483",
    "repeatMesh": "96d87d78ace85b5e5c525c776749313d609b49d6e29b424d7fb291358ddd1483"
   }
  ],
  "slopeContacts": [
   {
    "id": "0",
    "liveSha": "example-live-sha",
    "artifact": "sample-slopeContacts-0",
    "slopeDeg": 0,
    "gapCm": 0.2,
    "surface": "flat-ground"
   },
   {
    "id": "15",
    "liveSha": "example-live-sha",
    "artifact": "sample-slopeContacts-15",
    "slopeDeg": 15,
    "gapCm": 0.5,
    "surface": "ramp-15"
   },
   {
    "id": "30",
    "liveSha": "example-live-sha",
    "artifact": "sample-slopeContacts-30",
    "slopeDeg": 30,
    "gapCm": 0.4,
    "surface": "ramp-30"
   }
  ]
 }
}
```

## engine/team-memory.mjs

```js
// team-memory v1.0.0: a small append-only memory the templates share inside one game project.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Zero dependencies, Node 18+.
// Vendored byte for byte into each template as engine/team-memory.mjs.
//
// Records live in <game project>/.grokbot-team/memory/<topic>.jsonl, one JSON object per line.
// A template reads every topic it needs before acting and appends only to the topics it owns.
// Records never hold secrets, names, handles, wallets, emails or raw user ids. A person or account
// is referred to by hashSubject(), an HMAC with a salt that lives only in the environment.
//
// CLI (run from the game project root):
//   node engine/team-memory.mjs read <topic> [--all]           active records as JSON lines
//   node engine/team-memory.mjs lint [<memory-dir>]            schema and personal-data lint, exit 1 on problems
//   node engine/team-memory.mjs append <topic> <record.json> --writer <template-id>@<version> --writes <t1,t2>
//   node engine/team-memory.mjs hash <raw-id>                  prints sub_... using GROKBOT_TEAM_SALT
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const MEMORY_VERSION = "1.0.0";
export const TOPICS = ["decisions", "incidents", "entitlements", "balance", "regions", "releases"];
export const CONFIDENCE = ["measured", "reported", "assumed"];
export const FIELDS = ["id", "time", "writer", "topic", "kind", "summary", "data", "source", "confidence", "expires_at", "supersedes"];
export const SALT_ENV = "GROKBOT_TEAM_SALT";
export const LIMITS = { summary: 280, dataBytes: 4096, depth: 5 };

const ID = /^mem_[0-9a-z]{8,12}_[0-9a-f]{8}$/;
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const TEMPLATE_ID = /^[a-z0-9]+-[0-9]{2}-[a-z0-9-]+$/;
const KIND = /^[a-z][a-z0-9-]{1,47}$/;
export const SUBJECT = /^sub_[0-9a-f]{32}$/;

// Keys that carry personal data. Compared after lowercasing and removing "_", "-" and spaces.
const PERSONAL_KEYS = new Set([
  "name", "firstname", "lastname", "fullname", "displayname", "playername", "username", "nickname", "realname",
  "handle", "email", "mail", "emailaddress", "phone", "phonenumber", "mobile", "address", "streetaddress",
  "wallet", "walletaddress", "ip", "ipaddress", "userid", "playerid", "accountid", "customerid", "memberid",
  "deviceid", "advertisingid", "discordid", "twitterid", "xid", "steamid", "psnid", "xboxid", "socialid",
  "password", "passcode", "secret", "token", "apikey", "accesstoken", "refreshtoken", "sessiontoken",
  "privatekey", "seedphrase", "mnemonic", "cardnumber", "creditcard", "iban", "ssn", "dob", "birthdate", "birthday",
]);
const SUBJECT_KEY = /^(subject|subjects|subjectid|subjectids)$/;
const PATTERNS = [
  ["email", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ["handle", /(^|[^\w.@/])@[A-Za-z0-9_]{2,30}\b/],
  ["url", /\bhttps?:\/\/\S+/i],
  ["evm-wallet", /\b0x[0-9a-fA-F]{40}\b/],
  ["btc-wallet", /\bbc1[02-9ac-hj-np-z]{25,62}\b/],
  ["ipv4", /\b(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b/],
  ["ipv6", /\b(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}\b/i],
  ["phone", /\+\d[\d\s().-]{7,}\d/],
  ["long-number-id", /(?<![\w.])\d{9,20}(?![\w.])/],
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["api-key", /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)?[-_]?[A-Za-z0-9_-]{16,}|\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}|\bxai-[A-Za-z0-9]{20,}/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["assigned-secret", /\b(?:api[_-]?key|secret|token|passw(?:or)?d|bearer)\b\s*[:=]\s*\S{8,}/i],
];
// A base58 run that mixes digits, upper and lower case (typical wallet or account address).
function base58Address(s) {
  for (const m of s.matchAll(/[1-9A-HJ-NP-Za-km-z]{32,44}/g)) {
    const t = m[0];
    if (/^[0-9a-f]+$/.test(t)) continue;
    if (/\d/.test(t) && /[A-Z]/.test(t) && /[a-z]/.test(t)) return true;
  }
  return false;
}

// ---------- subject ids ----------
export function hashSubject(rawId, salt = process.env[SALT_ENV]) {
  if (typeof salt !== "string" || salt.length < 16) {
    throw new Error(`hashSubject needs ${SALT_ENV} (16 or more characters) in the environment; refusing to hash without it`);
  }
  if (rawId == null || String(rawId).length === 0) throw new Error("hashSubject needs a non-empty id");
  return "sub_" + crypto.createHmac("sha256", salt).update(String(rawId)).digest("hex").slice(0, 32);
}

// ---------- lint ----------
function walk(value, at, depth, out) {
  if (depth > LIMITS.depth) { out.push(`${at}: nested deeper than ${LIMITS.depth} levels`); return; }
  if (typeof value === "string") {
    for (const [rule, re] of PATTERNS) if (re.test(value)) out.push(`${at}: looks like personal data or a secret (${rule})`);
    if (base58Address(value)) out.push(`${at}: looks like personal data or a secret (base58-address)`);
    return;
  }
  if (Array.isArray(value)) { value.forEach((v, i) => walk(v, `${at}[${i}]`, depth + 1, out)); return; }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      const norm = k.toLowerCase().replace(/[\s_-]/g, "");
      if (PERSONAL_KEYS.has(norm)) out.push(`${at}.${k}: key "${k}" is not allowed in team memory (personal data)`);
      if (SUBJECT_KEY.test(norm)) {
        const ok = [].concat(v).every((x) => typeof x === "string" && SUBJECT.test(x));
        if (!ok) out.push(`${at}.${k}: subject ids must be hashed with hashSubject() (sub_ plus 32 hex)`);
        continue;
      }
      walk(v, `${at}.${k}`, depth + 1, out);
    }
  }
}

// Returns a list of problems. An empty list means the record is valid.
export function lintRecord(r, { writes } = {}) {
  const p = [];
  if (!r || typeof r !== "object" || Array.isArray(r)) return ["record must be a JSON object"];
  for (const k of FIELDS) if (!(k in r)) p.push(`missing field ${k}`);
  for (const k of Object.keys(r)) if (!FIELDS.includes(k)) p.push(`unknown field ${k}`);
  if (typeof r.id !== "string" || !ID.test(r.id)) p.push("id must look like mem_<time36>_<8 hex>");
  if (typeof r.time !== "string" || !UTC.test(r.time) || Number.isNaN(Date.parse(r.time))) p.push("time must be an ISO 8601 UTC time ending in Z");
  if (!r.writer || typeof r.writer !== "object" || !TEMPLATE_ID.test(r.writer.id ?? "") || !SEMVER.test(r.writer.version ?? "") || Object.keys(r.writer).length !== 2) {
    p.push("writer must be { id: <template id>, version: <semver> }");
  }
  if (!TOPICS.includes(r.topic)) p.push(`topic must be one of ${TOPICS.join(", ")}`);
  if (writes && !writes.includes(r.topic)) p.push(`writer may not write topic ${r.topic} (owns: ${writes.join(", ") || "none"})`);
  if (typeof r.kind !== "string" || !KIND.test(r.kind)) p.push("kind must be a short kebab-case word");
  if (typeof r.summary !== "string" || !r.summary.trim() || r.summary.length > LIMITS.summary) p.push(`summary must be 1 to ${LIMITS.summary} characters`);
  if (!r.data || typeof r.data !== "object" || Array.isArray(r.data)) p.push("data must be an object (use {} when empty)");
  else if (Buffer.byteLength(JSON.stringify(r.data)) > LIMITS.dataBytes) p.push(`data is larger than ${LIMITS.dataBytes} bytes; store a file under .grokbot-team/artifacts and cite it in source`);
  if (!r.source || typeof r.source !== "object" || Array.isArray(r.source) || !Object.keys(r.source).length) p.push("source must name at least one of pack, artifact, path, gitSha, liveSha or note");
  if (!CONFIDENCE.includes(r.confidence)) p.push(`confidence must be one of ${CONFIDENCE.join(", ")}`);
  if (r.expires_at !== null && (typeof r.expires_at !== "string" || !UTC.test(r.expires_at) || Date.parse(r.expires_at) <= Date.parse(r.time))) {
    p.push("expires_at must be null or a UTC time after time");
  }
  if (r.supersedes !== null && (typeof r.supersedes !== "string" || !ID.test(r.supersedes))) p.push("supersedes must be null or a record id");
  if (r.supersedes && r.supersedes === r.id) p.push("a record cannot supersede itself");
  const personal = [];
  walk({ summary: r.summary, kind: r.kind, data: r.data, source: r.source }, "record", 0, personal);
  return p.concat(personal);
}

// Lints one topic file's text. Checks every line, unique ids, and that supersedes points to an earlier record.
export function lintText(text, topic, opts = {}) {
  const problems = [], seen = new Set();
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (!line.trim()) { if (i !== lines.length - 1) problems.push(`line ${i + 1}: blank line`); return; }
    let r;
    try { r = JSON.parse(line); } catch { problems.push(`line ${i + 1}: not valid JSON`); return; }
    for (const m of lintRecord(r, { writes: opts.owners?.[r.writer?.id] })) problems.push(`line ${i + 1}: ${m}`);
    if (topic && r.topic !== topic) problems.push(`line ${i + 1}: topic ${r.topic} in ${topic}.jsonl`);
    if (seen.has(r.id)) problems.push(`line ${i + 1}: duplicate id ${r.id}`);
    if (r.supersedes && !seen.has(r.supersedes)) problems.push(`line ${i + 1}: supersedes ${r.supersedes}, which is not an earlier record in this topic`);
    seen.add(r.id);
  });
  return problems;
}

export function lintDir(dir, opts = {}) {
  const problems = [];
  if (!fs.existsSync(dir)) return problems;
  for (const f of fs.readdirSync(dir).sort()) {
    const topic = f.replace(/\.jsonl$/, "");
    if (!f.endsWith(".jsonl") || !TOPICS.includes(topic)) { problems.push(`${f}: unexpected file (one <topic>.jsonl per topic)`); continue; }
    for (const m of lintText(fs.readFileSync(path.join(dir, f), "utf8"), topic, opts)) problems.push(`${f} ${m}`);
  }
  return problems;
}

// True when `after` only adds lines to `before` (the append-only rule). Use it against a backup or the last commit.
export function isAppendOnly(before, after) {
  return after.startsWith(before) && (before === "" || before.endsWith("\n"));
}

// ---------- read and write ----------
export const memoryDir = (root = process.cwd()) => path.join(root, ".grokbot-team", "memory");

export function newId(now = Date.now()) {
  return `mem_${now.toString(36)}_${crypto.randomBytes(4).toString("hex")}`;
}

export function makeRecord({ writer, topic, kind, summary, data = {}, source, confidence, expiresAt = null, supersedes = null, now = new Date() }) {
  return { id: newId(now.getTime()), time: now.toISOString(), writer, topic, kind, summary, data, source, confidence, expires_at: expiresAt, supersedes };
}

export function readTopic(root, topic, { now = new Date(), all = false } = {}) {
  if (!TOPICS.includes(topic)) throw new Error(`unknown topic ${topic}`);
  const file = path.join(memoryDir(root), `${topic}.jsonl`);
  if (!fs.existsSync(file)) return [];
  const records = fs.readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
  if (all) return records;
  const superseded = new Set(records.map((r) => r.supersedes).filter(Boolean));
  return records.filter((r) => !superseded.has(r.id) && (r.expires_at === null || Date.parse(r.expires_at) > now.getTime()));
}

// Appends one record after linting it. `writes` is the list of topics the writing template owns.
export function append(root, record, { writes }) {
  if (!Array.isArray(writes)) throw new Error("append needs { writes: [...topics this template owns] }");
  const problems = lintRecord(record, { writes });
  if (record?.supersedes && !readTopic(root, record.topic, { all: true }).some((r) => r.id === record.supersedes)) {
    problems.push(`supersedes ${record.supersedes}, which is not in ${record.topic}`);
  }
  if (problems.length) throw new Error("team memory refused the record:\n- " + problems.join("\n- "));
  const dir = memoryDir(root);
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, `${record.topic}.jsonl`), JSON.stringify(record) + "\n", { flag: "a" });
  return record;
}

// ---------- CLI ----------
// Compare real paths, so the helper runs from a folder reached through a symlink (macOS /tmp, a linked checkout).
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const [cmd, ...rest] = process.argv.slice(2);
  const flag = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : undefined);
  try {
    if (cmd === "read") {
      for (const r of readTopic(process.cwd(), rest[0], { all: rest.includes("--all") })) console.log(JSON.stringify(r));
    } else if (cmd === "lint") {
      const dir = rest[0] ? path.resolve(rest[0]) : memoryDir();
      const problems = lintDir(dir);
      for (const m of problems) console.log(`PROBLEM ${m}`);
      console.log(`team-memory lint: ${problems.length} problem(s) -> ${problems.length ? "FAIL" : "CLEAN"}`);
      process.exit(problems.length ? 1 : 0);
    } else if (cmd === "append") {
      const [topic, file] = rest;
      const [id, version] = String(flag("--writer") || "").split("@");
      const body = JSON.parse(fs.readFileSync(file, "utf8"));
      const record = makeRecord({ ...body, topic, writer: { id, version } });
      append(process.cwd(), record, { writes: String(flag("--writes") || "").split(",").filter(Boolean) });
      console.log(JSON.stringify(record));
    } else if (cmd === "hash") {
      console.log(hashSubject(rest[0]));
    } else {
      console.error("usage: team-memory.mjs read <topic> [--all] | lint [dir] | append <topic> <record.json> --writer <id>@<version> --writes <topics> | hash <raw-id>");
      process.exit(2);
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
```

## engine/write-pack.mjs

```js
// Write a local evidence pack with artifact files and a game-evidence-v1 producer receipt.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// The receipt shape matches shared/lens-kit/lens-kit.mjs verifyLive().
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonical(value[k])]));
  return value;
}

export function digest(value) {
  return crypto.createHash("sha256").update(JSON.stringify(canonical(value))).digest("hex");
}

export function hashFile(file) {
  const hash = crypto.createHash("sha256");
  const fd = fs.openSync(file, "r");
  const buffer = Buffer.alloc(65536);
  try {
    let length;
    while ((length = fs.readSync(fd, buffer, 0, buffer.length, null)) > 0) hash.update(buffer.subarray(0, length));
    return hash.digest("hex");
  } finally {
    fs.closeSync(fd);
  }
}

function writeArtifactFile(directory, artifact) {
  const rel = artifact.path || `artifacts/${artifact.id}.json`;
  if (path.isAbsolute(rel) || rel.split(/[\\/]/).includes("..")) throw new Error("artifact path must be relative and stay inside the pack folder");
  const dest = path.join(directory, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (artifact.body !== undefined) {
    const body = artifact.body;
    fs.writeFileSync(dest, Buffer.isBuffer(body) ? body : typeof body === "string" ? body : JSON.stringify(body, null, 2) + "\n");
  } else if (!fs.existsSync(dest)) {
    throw new Error(`missing artifact body and file for ${artifact.id}`);
  }
  const { body, ...rest } = artifact;
  return { ...rest, path: rel, sha256: hashFile(dest) };
}

// meta: { producer, profileId, device, hook, gameplayArtifact }
export function writeEvidencePack(directory, pack, meta) {
  if (!meta?.producer || !meta.profileId || !meta.device || !meta.hook || !meta.gameplayArtifact) {
    throw new Error("producer receipt needs producer, profileId, device, hook and gameplayArtifact");
  }
  fs.mkdirSync(directory, { recursive: true });
  const artifacts = (pack.artifacts || []).map((a) => writeArtifactFile(directory, a));
  if (!artifacts.some((a) => a.id === meta.gameplayArtifact && ["capture", "trace"].includes(a.kind))) {
    throw new Error("gameplayArtifact must be a capture or trace in the artifact list");
  }
  const profile = pack.profile || {};
  const out = {
    ...pack,
    artifacts,
    producerReceipt: {
      schema: "game-evidence-v1",
      producer: meta.producer,
      profileId: meta.profileId,
      packId: pack.packId,
      gitSha: pack.gitSha,
      liveSha: pack.liveSha,
      device: meta.device,
      hook: meta.hook,
      gameplayArtifact: meta.gameplayArtifact,
      profileSha256: digest(profile),
      artifactsSha256: digest(artifacts),
      observationsSha256: digest([pack.metrics ?? {}, pack.receipts ?? {}, pack.judgements ?? {}, pack.populations ?? {}, pack.openP0 ?? 0]),
    },
  };
  fs.writeFileSync(path.join(directory, "pack.json"), JSON.stringify(out, null, 2) + "\n");
  return out;
}
```
