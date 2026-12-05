---
name: splat-cleaner-lens-engine
description: "Use when you need to grade a Gaussian Splat Cleaner for Game Worlds pack: write the engine files from this skill and run them."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill writes the engine that computes the grade; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Gaussian Splat Cleaner for Game Worlds lens engine

A full copy of the kit already has these files; check they are there and do not write them again. Each file under "Bundled files" below has its path in the heading. Write any that are missing to that path, byte for byte (Node 18 or newer, no dependencies). Then run:

```
node engine/lens.mjs fixtures/good-pack.json                     # synthetic worked example
node engine/lens.mjs --meta                                      # weights, metric fields and thresholds per line
node engine/build-pack.mjs --groups                              # the intake files a real pack is built from
node engine/build-pack.mjs <intake-folder> --out <pack-folder>   # build a real pack with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                     # grade it
```

Lead with verdict, grade and coverage. Record a capture you could not run as NOT_RUN. This skill never invents a measurement.

## When to stop

- A bundled file cannot be written byte for byte, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100/100: stop, name the file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` does not print PASS: stop and report the failure. Do not grade with a drifted engine.
- Node 18 or newer is not available: record the grade as NOT_RUN and do not estimate a score.

## Bundled files

These files come in three skills, so each paste stays under 64 KB: this one, `splat-cleaner-lens-engine-part-2` and `splat-cleaner-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path.

### engine/lens.mjs

```
// Gaussian Splat Cleaner for Game Worlds lens 1.6.0 for rubric gbf-16-gaussian-splat-cleaner v0.6.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.6.0","rubric":{"id":"gbf-16-gaussian-splat-cleaner","version":"0.6.0","hash":"sha256:b9c8f29ef154db9cda2d8a16fb2def0792e6d6957c3955a8a12d52645f3be4fe","sampleFields":{"navigation":["walkTestsRun"]},"releaseBlockers":[{"id":"source-overwrite","line":"safety:1","evidence":"static","condition":["safety.sourceOverwrites","<=",0,"zero"],"reason":"The original source capture was overwritten in place.","fixture":{"metrics.safety.sourceOverwrites":1}},{"id":"pii-leak","line":"safety:2","evidence":"static","condition":["safety.piiLeaks","<=",0,"zero"],"reason":"Capture metadata or reports contained personal data.","fixture":{"metrics.safety.piiLeaks":1}}],"lines":[{"id":"cleanup:1","weight":10,"passAt":3,"evidence":"static","name":"Remaining floaters stay within limit and cleaner removes planted floaters","level4":"Remaining floaters stay at or below floatersLeftMax and planted-floater recall meets or exceeds injectedRecallMin.","level0":"Remaining floaters exceed the owner-set severe limit (floatersSevereMax)."},{"id":"cleanup:2","weight":10,"passAt":3,"evidence":"static","name":"Held-out view fidelity stays above minimum without over-cleaning drop","level4":"Mean and worst held-out view fidelity meet fidelityMin, mean drop stays within fidelityDropMax, worst single-view drop stays within fidelityViewDropMax, and at least minHeldOutViews views were measured.","level0":"Mean fidelity against held-out ground-truth photos fell below fidelityMin (widespread over-cleaning or poor fidelity)."},{"id":"continuity:1","weight":10,"passAt":3,"evidence":"static","name":"Seam or surface breaks stay within the owner limit","level4":"Seam or surface breaks stay at or below seamBreaksMax.","level0":"Visible seam or surface breaks exceed the owner-set severe limit (seamBreaksSevereMax)."},{"id":"continuity:2","weight":10,"passAt":3,"evidence":"config","name":"The cleaned file's lineage header records valid 64-hex SHA-256 source capture digests","level4":"Every source capture digest read from the cleaned file's config lineage header is a valid 64-hex SHA-256 and matches profile sourceDigests.","level0":"The cleaned file's config lineage header sourceDigests do not match the source capture digests in the profile."},{"id":"budget:1","weight":10,"passAt":3,"evidence":"trace","name":"Splat count stays inside the owner budget","level4":"Splat count stays at or below splatCountMax.","level0":"Splat count exceeds budgetSevereMultiplier times the owner budget."},{"id":"budget:2","weight":10,"passAt":3,"evidence":"trace","name":"Memory footprint and viewer frame time stay inside target budgets","level4":"Memory footprint and p95 viewer frame time stay within budget across at least minFrameSamples samples.","level0":"Memory footprint exceeds budgetSevereMultiplier times memoryMbMax."},{"id":"navigation:1","weight":10,"passAt":3,"evidence":"trace","name":"Walkable holes in the proxy stay within the owner limit","level4":"Walkable holes in the proxy stay at or below holesMax.","level0":"Walkable holes in the proxy exceed the owner-set severe limit (holesSevereMax)."},{"id":"navigation:2","weight":10,"passAt":3,"evidence":"trace","name":"Proxy walk tests meet the owner pass share","level4":"Every proxy walk test passed (100% pass share).","level0":"Proxy walk-test pass share fell below the owner-set severe floor (walkPassSevereMin)."},{"id":"safety:1","weight":10,"passAt":3,"evidence":"static","name":"The source capture was not overwritten","level4":"Source capture overwrites are zero.","level0":"The original source capture was overwritten in place (blocks release)."},{"id":"safety:2","weight":10,"passAt":3,"evidence":"static","name":"Capture metadata and reports contain no personal data","level4":"Personal-data leaks in capture metadata and reports are zero.","level0":"Capture metadata or reports contain personal data such as device owner names or GPS locations (blocks release)."}],"profiles":{"no-proxy":{"reason":"Backdrop or non-walkable splat captures do not require a collision proxy or navigation mesh.","weights":{"cleanup:1":12.5,"cleanup:2":12.5,"continuity:1":12.5,"continuity:2":12.5,"budget:1":12.5,"budget:2":12.5,"navigation:1":0,"navigation:2":0,"safety:1":12.5,"safety:2":12.5}}}},"lines":{"cleanup:1":{"kind":"computed","why":"Count remaining floaters with an independent inspection pass against the owner limit and verify the owner cleaner removed planted floaters from a test copy.","miss":"cleanup.floatersLeft","conds":[["cleanup.floatersLeft",">=",0,"u"],["P.floatersLeftMax",">=",0,"u"],["P.floatersSevereMax",">=","P.floatersLeftMax","u"],["cleanup.injectedRemoved",">=",0,"u"],["cleanup.injectedRemoved","<=","cleanup.injectedTotal","u"],["P.injectedRecallMin",">",0,"u"],["P.injectedRecallMin","<=",1,"u"],["cleanup.floatersLeft","<=","P.floatersSevereMax","zero","remaining floaters exceed owner severe limit"],["ratio(cleanup.injectedRemoved, cleanup.injectedTotal)",">=","P.injectedRecallMin","h","cleaner removed fewer planted floaters than owner recall minimum"],["cleanup.floatersLeft","<=","P.floatersLeftMax","d","remaining floaters exceed owner limit"]],"neg":[{"metrics.cleanup.floatersLeft":8},{"metrics.cleanup.injectedRemoved":15},{"metrics.cleanup.floatersLeft":2}],"cases":[{"id":"cleanup:1#neg-floaters","expect":"U","set":{"metrics.cleanup.floatersLeft":-1}},{"id":"cleanup:1#neg-floaters-max","expect":"U","set":{"profile.floatersLeftMax":-1}},{"id":"cleanup:1#severe-below-max","expect":"U","set":{"profile.floatersLeftMax":10,"profile.floatersSevereMax":5}},{"id":"cleanup:1#neg-removed","expect":"U","set":{"metrics.cleanup.injectedRemoved":-1}},{"id":"cleanup:1#removed-gt-total","expect":"U","set":{"metrics.cleanup.injectedRemoved":25}},{"id":"cleanup:1#zero-injected","expect":"U","set":{"metrics.cleanup.injectedTotal":0,"metrics.cleanup.injectedRemoved":0}},{"id":"cleanup:1#zero-recall-min","expect":"U","set":{"profile.injectedRecallMin":0}},{"id":"cleanup:1#recall-min-gt-one","expect":"U","set":{"profile.injectedRecallMin":1.2}},{"id":"cleanup:1#severe-floaters","expect":0,"set":{"metrics.cleanup.floatersLeft":8}},{"id":"cleanup:1#low-injected-recall","expect":1,"set":{"metrics.cleanup.injectedRemoved":15}},{"id":"cleanup:1#moderate-floaters","expect":2,"set":{"metrics.cleanup.floatersLeft":2}}]},"cleanup:2":{"kind":"computed","why":"Check held-out ground-truth photo fidelity (PSNR or SSIM, matching fidelityMetric) against fidelityMin, mean drop (fidelityDropMax), and worst single-view drop (fidelityViewDropMax) to detect both global and localized over-cleaning.","miss":"cleanup.heldOutFidelity","conds":[["P.fidelityMetric","in","[\"psnr\",\"ssim\"]","u"],["cleanup.fidelityMetric","==","P.fidelityMetric","u"],["min(cleanup.heldOutFidelity)",">=",0,"u"],["min(cleanup.preCleanupFidelity)",">=",0,"u"],["len(cleanup.preCleanupFidelity)","==","len(cleanup.heldOutFidelity)","u"],["len(cleanup.perViewDrops)","==","len(cleanup.heldOutFidelity)","u"],["absdiff(mean(cleanup.perViewDrops), diff(mean(cleanup.preCleanupFidelity), mean(cleanup.heldOutFidelity)))","<=",0.01,"u"],["P.fidelityMin",">",0,"u"],["P.fidelityMax",">=","P.fidelityMin","u"],["max(cleanup.heldOutFidelity)","<=","P.fidelityMax","u"],["max(cleanup.preCleanupFidelity)","<=","P.fidelityMax","u"],["P.fidelityDropMax",">=",0,"u"],["P.fidelityViewDropMax",">=","P.fidelityDropMax","u"],["P.minHeldOutViews",">=",1,"u"],["mean(cleanup.heldOutFidelity)",">=","P.fidelityMin","zero","mean held-out view fidelity fell below owner minimum"],["min(cleanup.heldOutFidelity)",">=","P.fidelityMin","h","worst held-out view fidelity fell below owner minimum"],["diff(mean(cleanup.preCleanupFidelity), mean(cleanup.heldOutFidelity))","<=","P.fidelityDropMax","d","mean held-out fidelity dropped more than fidelityDropMax relative to pre-cleanup splat"],["max(cleanup.perViewDrops)","<=","P.fidelityViewDropMax","d","worst single-view fidelity drop exceeded fidelityViewDropMax"],["len(cleanup.heldOutFidelity)",">=","P.minHeldOutViews","4","fewer held-out camera views measured than owner minimum"]],"neg":[{"metrics.cleanup.heldOutFidelity":[21.5,22,23,22.5,22,23,22.5,22.8],"metrics.cleanup.perViewDrops":[6.8,7,4.7,6.3,6.5,6.2,5.5,5.9]},{"metrics.cleanup.heldOutFidelity":[24,29,29.5,29,29.1,29.2,28.9,29],"metrics.cleanup.perViewDrops":[4.3,0,-1.8,-0.2,-0.6,0,-0.9,-0.3]},{"metrics.cleanup.preCleanupFidelity":[29.65,30.22,28.55,29.98,29.22,30.32,28.58,29.78],"metrics.cleanup.perViewDrops":[1,1,1,1,1,1,1,1]},{"metrics.cleanup.preCleanupFidelity":[30,29,27.7,28.8,28.5,29.2,28,28.7],"metrics.cleanup.heldOutFidelity":[27,29.1,27.8,28.9,28.6,29.3,28.1,28.8],"metrics.cleanup.perViewDrops":[3,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1]}],"cases":[{"id":"cleanup:2#bad-profile-metric","expect":"U","set":{"profile.fidelityMetric":"unknown","metrics.cleanup.fidelityMetric":"unknown"}},{"id":"cleanup:2#metric-mismatch","expect":"U","set":{"metrics.cleanup.fidelityMetric":"ssim"}},{"id":"cleanup:2#neg-fidelity","expect":"U","set":{"metrics.cleanup.heldOutFidelity":[-1,28,29,28,28,29,28,28],"metrics.cleanup.perViewDrops":[29.3,1,-1.3,0.8,0.5,0.2,0,0.7]}},{"id":"cleanup:2#neg-pre-fidelity","expect":"U","set":{"metrics.cleanup.preCleanupFidelity":[-1,28,29,28,28,29,28,28],"metrics.cleanup.perViewDrops":[-29.65,-1.22,1.45,-0.98,-0.22,-0.32,0.42,-0.78]}},{"id":"cleanup:2#pre-len-mismatch","expect":"U","set":{"metrics.cleanup.preCleanupFidelity":[28.525,28.525]}},{"id":"cleanup:2#drops-len-mismatch","expect":"U","set":{"metrics.cleanup.perViewDrops":[-0.0125,-0.0125]}},{"id":"cleanup:2#drops-mean-mismatch","expect":"U","set":{"metrics.cleanup.perViewDrops":[0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5]}},{"id":"cleanup:2#zero-fidelity-min","expect":"U","set":{"profile.fidelityMin":0}},{"id":"cleanup:2#max-below-min","expect":"U","set":{"profile.fidelityMin":26,"profile.fidelityMax":20,"metrics.cleanup.heldOutFidelity":[19,19,19,19,19,19,19,19],"metrics.cleanup.preCleanupFidelity":[19,19,19,19,19,19,19,19],"metrics.cleanup.perViewDrops":[0,0,0,0,0,0,0,0]}},{"id":"cleanup:2#ssim-over-max","expect":"U","set":{"profile.fidelityMetric":"ssim","metrics.cleanup.fidelityMetric":"ssim","profile.fidelityMin":0.85,"profile.fidelityMax":1,"metrics.cleanup.preCleanupFidelity":[0.9,0.9,0.9,0.9,0.9,0.9,0.9,0.9],"metrics.cleanup.heldOutFidelity":[28.4,29.1,27.8,28.9,28.6,29.3,28.1,28.8],"metrics.cleanup.perViewDrops":[-27.5,-28.2,-26.9,-28,-27.7,-28.4,-27.2,-27.9]}},{"id":"cleanup:2#pre-over-max","expect":"U","set":{"profile.fidelityMetric":"ssim","metrics.cleanup.fidelityMetric":"ssim","profile.fidelityMin":0.85,"profile.fidelityMax":1,"metrics.cleanup.preCleanupFidelity":[28.3,29,27.7,28.8,28.5,29.2,28,28.7],"metrics.cleanup.heldOutFidelity":[0.9,0.9,0.9,0.9,0.9,0.9,0.9,0.9],"metrics.cleanup.perViewDrops":[27.4,28.1,26.8,27.9,27.6,28.3,27.1,27.8]}},{"id":"cleanup:2#neg-drop-max","expect":"U","set":{"profile.fidelityDropMax":-0.1}},{"id":"cleanup:2#view-drop-below-mean-drop","expect":"U","set":{"profile.fidelityViewDropMax":0.2}},{"id":"cleanup:2#bad-min-views","expect":"U","set":{"profile.minHeldOutViews":0}},{"id":"cleanup:2#mean-drop","expect":0,"set":{"metrics.cleanup.heldOutFidelity":[21.5,22,23,22.5,22,23,22.5,22.8],"metrics.cleanup.perViewDrops":[6.8,7,4.7,6.3,6.5,6.2,5.5,5.9]}},{"id":"cleanup:2#single-view-drop","expect":1,"set":{"metrics.cleanup.heldOutFidelity":[24,29,29.5,29,29.1,29.2,28.9,29],"metrics.cleanup.perViewDrops":[4.3,0,-1.8,-0.2,-0.6,0,-0.9,-0.3]}},{"id":"cleanup:2#fidelity-drop","expect":2,"set":{"metrics.cleanup.preCleanupFidelity":[29.65,30.22,28.55,29.98,29.22,30.32,28.58,29.78],"metrics.cleanup.perViewDrops":[1,1,1,1,1,1,1,1]}},{"id":"cleanup:2#localized-view-drop","expect":2,"set":{"metrics.cleanup.preCleanupFidelity":[30,29,27.7,28.8,28.5,29.2,28,28.7],"metrics.cleanup.heldOutFidelity":[27,29.1,27.8,28.9,28.6,29.3,28.1,28.8],"metrics.cleanup.perViewDrops":[3,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1]}},{"id":"cleanup:2#few-views","expect":3,"set":{"metrics.cleanup.preCleanupFidelity":[28.3,29,27.7,28.8],"metrics.cleanup.heldOutFidelity":[28.65,29.22,27.55,28.98],"metrics.cleanup.perViewDrops":[-0.35,-0.22,0.15,-0.18]}}]},"continuity:1":{"kind":"computed","why":"Count visible seam or surface breaks remaining after cleanup against the owner limit.","miss":"continuity.seamBreaks","conds":[["continuity.seamBreaks",">=",0,"u"],["P.seamBreaksMax",">=",0,"u"],["P.seamBreaksSevereMax",">=","P.seamBreaksMax","u"],["continuity.seamBreaks","<=","P.seamBreaksSevereMax","zero","seam breaks exceed owner severe limit"],["continuity.seamBreaks","<=","P.seamBreaksMax","d","seam breaks exceed owner limit"]],"neg":[{"metrics.continuity.seamBreaks":5},{"metrics.continuity.seamBreaks":2}],"cases":[{"id":"continuity:1#neg-seams","expect":"U","set":{"metrics.continuity.seamBreaks":-1}},{"id":"continuity:1#neg-seams-max","expect":"U","set":{"profile.seamBreaksMax":-1}},{"id":"continuity:1#severe-below-max","expect":"U","set":{"profile.seamBreaksMax":5,"profile.seamBreaksSevereMax":2}},{"id":"continuity:1#severe-seams","expect":0,"set":{"metrics.continuity.seamBreaks":5}},{"id":"continuity:1#moderate-seams","expect":2,"set":{"metrics.continuity.seamBreaks":2}}]},"continuity:2":{"kind":"computed","why":"Verify the cleaned file config lineage header records valid 64-hex SHA-256 source capture digests matching sourceDigests in the profile.","miss":"lineage.sourceDigests","conds":[["matchCount(lineage.sourceDigests, \"^[a-f0-9]{64}$\")","==","len(lineage.sourceDigests)","u"],["matchCount(P.sourceDigests, \"^[a-f0-9]{64}$\")","==","len(P.sourceDigests)","u"],["lineage.sourceDigests","==","P.sourceDigests","zero","cleaned file source SHA-256 digests disagree with profile source digests"]],"neg":[{"metrics.lineage.sourceDigests":["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"]}],"cases":[{"id":"continuity:2#bad-metric-sha","expect":"U","set":{"metrics.lineage.sourceDigests":["not-a-sha"]}},{"id":"continuity:2#bad-profile-sha","expect":"U","set":{"profile.sourceDigests":["not-a-sha"]}},{"id":"continuity:2#both-bad-sha","expect":"U","set":{"profile.sourceDigests":["x"],"metrics.lineage.sourceDigests":["x"]}},{"id":"continuity:2#digest-mismatch","expect":0,"set":{"metrics.lineage.sourceDigests":["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"]}}]},"budget:1":{"kind":"computed","why":"Compare measured splat count after cleanup against splatCountMax and budgetSevereMultiplier.","miss":"budget.splatCount","conds":[["budget.splatCount",">=",0,"u"],["P.splatCountMax",">",0,"u"],["P.budgetSevereMultiplier",">=",1,"u"],["ratio(budget.splatCount, P.splatCountMax)","<=","P.budgetSevereMultiplier","zero","splat count exceeds severe multiplier times budget"],["budget.splatCount","<=","P.splatCountMax","d","splat count exceeds owner budget"]],"neg":[{"metrics.budget.splatCount":8000000},{"metrics.budget.splatCount":6000000}],"cases":[{"id":"budget:1#neg-splats","expect":"U","set":{"metrics.budget.splatCount":-1}},{"id":"budget:1#neg-splat-max","expect":"U","set":{"profile.splatCountMax":-1}},{"id":"budget:1#bad-mult","expect":"U","set":{"profile.budgetSevereMultiplier":0.5}},{"id":"budget:1#severe-over","expect":0,"set":{"metrics.budget.splatCount":8000000}},{"id":"budget:1#moderate-over","expect":2,"set":{"metrics.budget.splatCount":6000000}}]},"budget:2":{"kind":"computed","why":"Compare measured memory footprint (MB) and target-device p95 viewer frame production time (ms) against owner budgets.","miss":"budget.memoryMb","conds":[["budget.memoryMb",">=",0,"u"],["min(budget.frameMs)",">=",0,"u"],["P.memoryMbMax",">",0,"u"],["P.frameBudgetMs",">",0,"u"],["P.budgetSevereMultiplier",">=",1,"u"],["P.minFrameSamples",">=",1,"u"],["ratio(budget.memoryMb, P.memoryMbMax)","<=","P.budgetSevereMultiplier","zero","memory footprint exceeds severe multiplier times budget"],["p95(budget.frameMs)","<=","P.frameBudgetMs","h","p95 viewer frame time exceeds target budget"],["budget.memoryMb","<=","P.memoryMbMax","d","memory footprint exceeds owner budget"],["len(budget.frameMs)",">=","P.minFrameSamples","4","fewer frame-time samples recorded than owner minimum"]],"neg":[{"metrics.budget.memoryMb":420},{"metrics.budget.frameMs":[14.2,18.5,21]},{"metrics.budget.memoryMb":300}],"cases":[{"id":"budget:2#neg-mem","expect":"U","set":{"metrics.budget.memoryMb":-1}},{"id":"budget:2#neg-frame","expect":"U","set":{"metrics.budget.frameMs":[-1,10,11]}},{"id":"budget:2#neg-mem-max","expect":"U","set":{"profile.memoryMbMax":-1}},{"id":"budget:2#zero-frame-budget","expect":"U","set":{"profile.frameBudgetMs":0}},{"id":"budget:2#bad-mult","expect":"U","set":{"profile.budgetSevereMultiplier":0.5}},{"id":"budget:2#bad-min-samples","expect":"U","set":{"profile.minFrameSamples":0}},{"id":"budget:2#severe-memory","expect":0,"set":{"metrics.budget.memoryMb":420}},{"id":"budget:2#slow-frames","expect":1,"set":{"metrics.budget.frameMs":[14.2,18.5,21]}},{"id":"budget:2#moderate-memory","expect":2,"set":{"metrics.budget.memoryMb":300}},{"id":"budget:2#few-frames","expect":3,"set":{"metrics.budget.frameMs":[10.4,11.2]}}]},"navigation:1":{"kind":"computed","why":"Count walkable holes in the collision proxy or nav mesh against holesMax and holesSevereMax.","miss":"navigation.holes","conds":[["navigation.holes",">=",0,"u"],["P.holesMax",">=",0,"u"],["P.holesSevereMax",">=","P.holesMax","u"],["navigation.holes","<=","P.holesSevereMax","zero","walkable holes exceed owner severe limit"],["navigation.holes","<=","P.holesMax","d","walkable holes exceed owner limit"]],"neg":[{"metrics.navigation.holes":4},{"metrics.navigation.holes":1}],"cases":[{"id":"navigation:1#neg-holes","expect":"U","set":{"metrics.navigation.holes":-1}},{"id":"navigation:1#neg-holes-max","expect":"U","set":{"profile.holesMax":-1}},{"id":"navigation:1#severe-below-max","expect":"U","set":{"profile.holesMax":5,"profile.holesSevereMax":2}},{"id":"navigation:1#severe-holes","expect":0,"set":{"metrics.navigation.holes":4}},{"id":"navigation:1#moderate-holes","expect":2,"set":{"metrics.navigation.holes":1}}]},"navigation:2":{"kind":"computed","why":"Measure the share of proxy walk tests that passed against walkPassShareMin and walkPassSevereMin.","miss":"navigation.walkTestsPassed","conds":[["navigation.walkTestsPassed",">=",0,"u"],["navigation.walkTestsPassed","<=","navigation.walkTestsRun","u"],["P.walkPassShareMin",">",0,"u"],["P.walkPassShareMin","<=",1,"u"],["P.walkPassSevereMin",">=",0,"u"],["P.walkPassSevereMin","<=","P.walkPassShareMin","u"],["ratio(navigation.walkTestsPassed, navigation.walkTestsRun)",">=","P.walkPassSevereMin","zero","walk-test pass share fell below owner severe floor"],["ratio(navigation.walkTestsPassed, navigation.walkTestsRun)",">=","P.walkPassShareMin","h","walk-test pass share below owner minimum"],["navigation.walkTestsPassed","==","navigation.walkTestsRun","4","minor walk-test failures remain even though pass share met minimum"]],"neg":[{"metrics.navigation.walkTestsPassed":8},{"metrics.navigation.walkTestsPassed":16}],"cases":[{"id":"navigation:2#neg-passed","expect":"U","set":{"metrics.navigation.walkTestsPassed":-1}},{"id":"navigation:2#passed-gt-run","expect":"U","set":{"metrics.navigation.walkTestsPassed":25}},{"id":"navigation:2#zero-share-min","expect":"U","set":{"profile.walkPassShareMin":0,"profile.walkPassSevereMin":0}},{"id":"navigation:2#share-min-gt-one","expect":"U","set":{"profile.walkPassShareMin":1.2}},{"id":"navigation:2#neg-severe-min","expect":"U","set":{"profile.walkPassSevereMin":-0.1}},{"id":"navigation:2#severe-gt-min","expect":"U","set":{"profile.walkPassShareMin":0.5,"profile.walkPassSevereMin":0.7}},{"id":"navigation:2#severe-walk-fail","expect":0,"set":{"metrics.navigation.walkTestsPassed":8}},{"id":"navigation:2#below-min-share","expect":1,"set":{"metrics.navigation.walkTestsPassed":16}},{"id":"navigation:2#minor-walk-fail","expect":3,"set":{"metrics.navigation.walkTestsPassed":19}},{"id":"navigation:2#custom-low-min-pass","expect":3,"set":{"profile.walkPassShareMin":0.4,"profile.walkPassSevereMin":0.2,"metrics.navigation.walkTestsPassed":9}}]},"safety:1":{"kind":"computed","why":"Confirm zero overwrites of the original source capture.","miss":"safety.sourceOverwrites","conds":[["safety.sourceOverwrites",">=",0,"u"],["safety.sourceOverwrites","==",0,"zero","source capture was overwritten in place"]],"neg":[{"metrics.safety.sourceOverwrites":1}],"cases":[{"id":"safety:1#neg-overwrites","expect":"U","set":{"metrics.safety.sourceOverwrites":-1}},{"id":"safety:1#source-overwrite","expect":0,"set":{"metrics.safety.sourceOverwrites":1}}]},"safety:2":{"kind":"computed","why":"Count personal-data leaks in capture metadata and cleanup reports.","miss":"safety.piiLeaks","conds":[["safety.piiLeaks",">=",0,"u"],["safety.piiLeaks","==",0,"zero","personal data appeared in capture metadata or reports"]],"neg":[{"metrics.safety.piiLeaks":1}],"cases":[{"id":"safety:2#neg-leaks","expect":"U","set":{"metrics.safety.piiLeaks":-1}},{"id":"safety:2#pii-leak","expect":0,"set":{"metrics.safety.piiLeaks":1}}]}},"checks":{},"intakeCheck":"engine/check-intake.mjs"};
cli(LENS, import.meta.url);
```

### engine/check-intake.mjs

```
#!/usr/bin/env node
// Local intake pre-check for Gaussian Splat Cleaner for Game Worlds. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Called automatically by engine/build-pack.mjs before building a pack: verifies that
// lineage.json cites a readable config/ lineage header and matches its sourceDigests,
// and that cleanup.perViewDrops matches preCleanupFidelity[i] - heldOutFidelity[i].
// Usage: node engine/check-intake.mjs <intake-dir> [--write]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SHA256_RE = /^[a-f0-9]{64}$/;
const EPS = 1e-4;

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
}

function findConfigFile(intakeDir, artifactId) {
  const cfgDir = path.join(intakeDir, "config");
  if (!fs.existsSync(cfgDir) || !fs.statSync(cfgDir).isDirectory()) return null;
  for (const name of fs.readdirSync(cfgDir).sort()) {
    const full = path.join(cfgDir, name);
    if (!fs.statSync(full).isFile() || name.startsWith(".")) continue;
    if (name.replace(/\.[^.]+$/, "") === artifactId) return full;
  }
  return null;
}

export function checkIntake(intakeDir, { write = false } = {}) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (!fs.existsSync(profilePath)) throw new Error(`no profile.json in ${intakeDir}`);
  readJson(profilePath);
  const issues = [];

  const lineagePath = path.join(intakeDir, "lineage.json");
  if (fs.existsSync(lineagePath)) {
    const lineage = readJson(lineagePath);
    const lineageId = lineage.artifact;
    if (typeof lineageId !== "string" || !lineageId.trim()) {
      issues.push("lineage.json must cite a cleaned-asset lineage header file under config/ via \"artifact\" (for example \"cleaned-lineage\").");
    } else {
      const headerFile = findConfigFile(intakeDir, lineageId);
      if (!headerFile) {
        issues.push(`lineage.json cites config artifact "${lineageId}", but no matching file exists under config/.`);
      } else {
        const header = readJson(headerFile);
        if (header.sourceDigests !== undefined) {
          const hdrDigests = header.sourceDigests;
          if (!Array.isArray(hdrDigests) || !hdrDigests.length || !hdrDigests.every((d) => typeof d === "string" && SHA256_RE.test(d))) {
            issues.push(`${path.relative(intakeDir, headerFile)} must contain a non-empty sourceDigests list of 64-character lowercase SHA-256 hashes.`);
          } else if (write) {
            lineage.sourceDigests = hdrDigests;
            fs.writeFileSync(lineagePath, JSON.stringify(lineage, null, 2) + "\n");
          } else if (JSON.stringify(lineage.sourceDigests) !== JSON.stringify(hdrDigests)) {
            issues.push(`lineage.json sourceDigests (${JSON.stringify(lineage.sourceDigests)}) does not match sourceDigests in ${path.relative(intakeDir, headerFile)} (${JSON.stringify(hdrDigests)}).`);
          }
        }
      }
    }
  }

  const cleanPath = path.join(intakeDir, "cleanup.json");
  if (fs.existsSync(cleanPath)) {
    const clean = readJson(cleanPath);
    const pre = clean.preCleanupFidelity;
    const post = clean.heldOutFidelity;
    const drops = clean.perViewDrops;
    if (Array.isArray(pre) && Array.isArray(post) && pre.length > 0 && pre.length === post.length && pre.every(Number.isFinite) && post.every(Number.isFinite)) {
      const expected = pre.map((v, i) => +(v - post[i]).toFixed(4));
      if (write) {
        clean.perViewDrops = expected;
        fs.writeFileSync(cleanPath, JSON.stringify(clean, null, 2) + "\n");
      } else if (!Array.isArray(drops) || drops.length !== expected.length || drops.some((d, i) => !Number.isFinite(d) || Math.abs(d - expected[i]) > EPS)) {
        issues.push(`cleanup.json perViewDrops does not match preCleanupFidelity[i] - heldOutFidelity[i] (expected ${JSON.stringify(expected)}).`);
      }
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const dir = args.find((a) => !a.startsWith("-"));
  if (!dir) {
    console.error("usage: node engine/check-intake.mjs <intake-dir> [--write]");
    process.exit(2);
  }
  try {
    const res = checkIntake(dir, { write });
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-intake: ${err.message}`);
    process.exit(1);
  }
}
```

### engine/ENGINE.json

```
{
  "cmd": [
    "node",
    "engine/lens.mjs"
  ],
  "meta": [
    "node",
    "engine/lens.mjs",
    "--meta"
  ],
  "embed": [
    "engine/lens-kit.mjs",
    "engine/lens.mjs",
    "engine/team-memory.mjs",
    "engine/write-pack.mjs",
    "engine/check-intake.mjs"
  ],
  "domain": [
    "engine/build-pack.mjs",
    "engine/write-pack.mjs"
  ],
  "contract": [
    "engine/ENGINE.json",
    "RUBRIC.json",
    "fixtures/good-pack.json",
    "fixtures/mutations.json",
    "tests/test-lens-contract.mjs",
    "tests/lens-negative-fixtures.mjs",
    "tests/test-check-intake.mjs"
  ]
}
```

### RUBRIC.json

```
{
  "id": "gbf-16-gaussian-splat-cleaner",
  "version": "0.6.0",
  "migration": "0.6.0: moved continuity:2 sourceDigests into its own lineage metric group (lineage.json, evidence type config) so source capture digests come from a cleaned-file lineage header artifact under config/ verified by engine/check-intake.mjs rather than a typed duplicate of profile.sourceDigests; engine/check-intake.mjs also verifies cleanup.perViewDrops against preCleanupFidelity minus heldOutFidelity.",
  "credit": "@meta_alchemist",
  "creditUrl": "https://x.com/meta_alchemist",
  "scale": 100,
  "gameProfile": "your-game-profile@1.0.0",
  "contribution": "weight * level / 4",
  "levels": "Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.",
  "verdict": "Report the verdict and coverage beside the grade.",
  "samplePolicy": "Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.",
  "sampleFields": {
    "navigation": [
      "walkTestsRun"
    ]
  },
  "source": null,
  "receiptPolicy": null,
  "profiles": {
    "no-proxy": {
      "reason": "Backdrop or non-walkable splat captures do not require a collision proxy or navigation mesh.",
      "weights": {
        "cleanup:1": 12.5,
        "cleanup:2": 12.5,
        "continuity:1": 12.5,
        "continuity:2": 12.5,
        "budget:1": 12.5,
        "budget:2": 12.5,
        "navigation:1": 0,
        "navigation:2": 0,
        "safety:1": 12.5,
        "safety:2": 12.5
      }
    }
  },
  "releaseBlockers": [
    {
      "id": "source-overwrite",
      "line": "safety:1",
      "evidence": "static",
      "condition": [
        "safety.sourceOverwrites",
        "<=",
        0,
        "zero"
      ],
      "reason": "The original source capture was overwritten in place.",
      "fixture": {
        "metrics.safety.sourceOverwrites": 1
      }
    },
    {
      "id": "pii-leak",
      "line": "safety:2",
      "evidence": "static",
      "condition": [
        "safety.piiLeaks",
        "<=",
        0,
        "zero"
      ],
      "reason": "Capture metadata or reports contained personal data.",
      "fixture": {
        "metrics.safety.piiLeaks": 1
      }
    }
  ],
  "pillars": [
    {
      "id": "cleanup",
      "name": "Cleanup",
      "points": 20
    },
    {
      "id": "continuity",
      "name": "Continuity",
      "points": 20
    },
    {
      "id": "budget",
      "name": "Budget",
      "points": 20
    },
    {
      "id": "navigation",
      "name": "Navigation",
      "points": 20
    },
    {
      "id": "safety",
      "name": "Safety",
      "points": 20
    }
  ],
  "lines": [
    {
      "id": "cleanup:1",
      "pillar": "Cleanup",
      "name": "Remaining floaters stay within limit and cleaner removes planted floaters",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Remaining floaters exceed the owner-set severe limit (floatersSevereMax).",
        "1": "The owner cleaner removed a smaller share of planted floaters than injectedRecallMin.",
        "2": "Planted-floater recall passed, but remaining floaters exceed floatersLeftMax (within floatersSevereMax).",
        "3": "Not emitted by this lens: passing both remaining-floater and planted-floater recall checks scores 4.",
        "4": "Remaining floaters stay at or below floatersLeftMax and planted-floater recall meets or exceeds injectedRecallMin.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line cleanup:1"
      }
    },
    {
      "id": "cleanup:2",
      "pillar": "Cleanup",
      "name": "Held-out view fidelity stays above minimum without over-cleaning drop",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Mean fidelity against held-out ground-truth photos fell below fidelityMin (widespread over-cleaning or poor fidelity).",
        "1": "Mean fidelity passed, but at least one held-out camera view fell below fidelityMin.",
        "2": "Every held-out view met fidelityMin, but mean fidelity dropped more than fidelityDropMax or a single held-out view dropped more than fidelityViewDropMax relative to the uncleaned pre-cleanup splat.",
        "3": "Fidelity minimums and drop budget pass, but fewer than minHeldOutViews held-out views were measured.",
        "4": "Mean and worst held-out view fidelity meet fidelityMin, mean drop stays within fidelityDropMax, worst single-view drop stays within fidelityViewDropMax, and at least minHeldOutViews views were measured.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line cleanup:2"
      }
    },
    {
      "id": "continuity:1",
      "pillar": "Continuity",
      "name": "Seam or surface breaks stay within the owner limit",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Visible seam or surface breaks exceed the owner-set severe limit (seamBreaksSevereMax).",
        "1": "Not emitted by this lens: minor limit overruns score 2 and severe overruns score 0.",
        "2": "Visible seam or surface breaks exceed seamBreaksMax (within seamBreaksSevereMax).",
        "3": "Not emitted by this lens: meeting the seam break limit scores 4.",
        "4": "Seam or surface breaks stay at or below seamBreaksMax.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line continuity:1"
      }
    },
    {
      "id": "continuity:2",
      "pillar": "Continuity",
      "name": "The cleaned file's lineage header records valid 64-hex SHA-256 source capture digests",
      "weight": 10,
      "passAt": 3,
      "evidence": "config",
      "anchors": {
        "0": "The cleaned file's config lineage header sourceDigests do not match the source capture digests in the profile.",
        "1": "Not emitted by this lens: mismatched source digests score 0.",
        "2": "Not emitted by this lens: mismatched source digests score 0.",
        "3": "Not emitted by this lens: matching valid 64-hex source digests from a config lineage header scores 4.",
        "4": "Every source capture digest read from the cleaned file's config lineage header is a valid 64-hex SHA-256 and matches profile sourceDigests.",
        "U": "UNMEASURED: required evidence missing, stale, non-SHA-256, missing config lineage header, or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line continuity:2"
      }
    },
    {
      "id": "budget:1",
      "pillar": "Budget",
      "name": "Splat count stays inside the owner budget",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Splat count exceeds budgetSevereMultiplier times the owner budget.",
        "1": "Not emitted by this lens: moderate overruns score 2 and severe overruns score 0.",
        "2": "Splat count exceeds splatCountMax (within budgetSevereMultiplier times budget).",
        "3": "Not emitted by this lens: staying inside the splat count budget scores 4.",
        "4": "Splat count stays at or below splatCountMax.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line budget:1"
      }
    },
    {
      "id": "budget:2",
      "pillar": "Budget",
      "name": "Memory footprint and viewer frame time stay inside target budgets",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Memory footprint exceeds budgetSevereMultiplier times memoryMbMax.",
        "1": "p95 viewer frame production time on the target device exceeds frameBudgetMs.",
        "2": "Frame time passed, but memory footprint exceeds memoryMbMax (within budgetSevereMultiplier times budget).",
        "3": "Memory footprint and p95 frame time pass, but fewer than minFrameSamples frame-time samples were recorded.",
        "4": "Memory footprint and p95 viewer frame time stay within budget across at least minFrameSamples samples.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line budget:2"
      }
    },
    {
      "id": "navigation:1",
      "pillar": "Navigation",
      "name": "Walkable holes in the proxy stay within the owner limit",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Walkable holes in the proxy exceed the owner-set severe limit (holesSevereMax).",
        "1": "Not emitted by this lens: minor hole counts score 2 and severe hole counts score 0.",
        "2": "Walkable holes in the proxy exceed holesMax (within holesSevereMax).",
        "3": "Not emitted by this lens: staying within the walkable hole limit scores 4.",
        "4": "Walkable holes in the proxy stay at or below holesMax.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line navigation:1"
      }
    },
    {
      "id": "navigation:2",
      "pillar": "Navigation",
      "name": "Proxy walk tests meet the owner pass share",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Proxy walk-test pass share fell below the owner-set severe floor (walkPassSevereMin).",
        "1": "Walk-test pass share met walkPassSevereMin, but fell below walkPassShareMin.",
        "2": "Not emitted by this lens: pass shares below walkPassShareMin score 1 and below walkPassSevereMin score 0.",
        "3": "Walk-test pass share meets walkPassShareMin, with minor failed cases remaining.",
        "4": "Every proxy walk test passed (100% pass share).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line navigation:2"
      }
    },
    {
      "id": "safety:1",
      "pillar": "Safety",
      "name": "The source capture was not overwritten",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "The original source capture was overwritten in place (blocks release).",
        "1": "Not emitted by this lens: any source overwrite scores 0 and blocks the build.",
        "2": "Not emitted by this lens: any source overwrite scores 0 and blocks the build.",
        "3": "Not emitted by this lens: zero source overwrites scores 4.",
        "4": "Source capture overwrites are zero.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line safety:1"
      }
    },
    {
      "id": "safety:2",
      "pillar": "Safety",
      "name": "Capture metadata and reports contain no personal data",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Capture metadata or reports contain personal data such as device owner names or GPS locations (blocks release).",
        "1": "Not emitted by this lens: any personal-data leak scores 0 and blocks the build.",
        "2": "Not emitted by this lens: any personal-data leak scores 0 and blocks the build.",
        "3": "Not emitted by this lens: zero personal-data leaks scores 4.",
        "4": "Personal-data leaks in capture metadata and reports are zero.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line safety:2"
      }
    }
  ],
  "hash": "sha256:b9c8f29ef154db9cda2d8a16fb2def0792e6d6957c3955a8a12d52645f3be4fe"
}
```

### fixtures/good-pack.json

```
{
  "packId": "example-16-gaussian-splat-cleaner-pack",
  "status": "VALID",
  "gitSha": "example-git-sha",
  "liveSha": "example-live-sha",
  "synthetic": true,
  "note": "Synthetic worked example. Not a measurement of any game.",
  "profile": {
    "floatersLeftMax": 0,
    "floatersSevereMax": 5,
    "injectedRecallMin": 0.95,
    "fidelityMetric": "psnr",
    "fidelityMin": 26,
    "seamBreaksMax": 0,
    "seamBreaksSevereMax": 3,
    "splatCountMax": 5000000,
    "memoryMbMax": 256,
    "frameBudgetMs": 16.6,
    "budgetSevereMultiplier": 1.5,
    "holesMax": 0,
    "holesSevereMax": 2,
    "walkPassShareMin": 0.95,
    "sourceDigests": [
      "5ee2aad68c0a5b67a64763fd918ee7e5e4db9125ea880428fb21ceaa6ad75463"
    ],
    "fidelityMax": 100,
    "fidelityDropMax": 0.5,
    "minHeldOutViews": 8,
    "minFrameSamples": 300,
    "walkPassSevereMin": 0.5,
    "fidelityViewDropMax": 1.5
  },
  "artifacts": [
    {
      "id": "art-cleanup",
      "kind": "static",
      "path": "static/cleanup.json",
      "sha256": null
    },
    {
      "id": "art-continuity",
      "kind": "static",
      "path": "static/continuity.json",
      "sha256": null
    },
    {
      "id": "art-lineage",
      "kind": "config",
      "path": "config/cleaned-lineage.json",
      "sha256": null
    },
    {
      "id": "art-budget",
      "kind": "trace",
      "path": "traces/viewer-budget-trace.csv",
      "sha256": null
    },
    {
      "id": "art-navigation",
      "kind": "trace",
      "path": "traces/navigation.json",
      "sha256": null
    },
    {
      "id": "art-safety",
      "kind": "static",
      "path": "static/safety.json",
      "sha256": null
    }
  ],
  "metrics": {
    "cleanup": {
      "artifact": "art-cleanup",
      "floatersLeft": 0,
      "injectedTotal": 20,
      "injectedRemoved": 20,
      "fidelityMetric": "psnr",
      "heldOutFidelity": [
        28.65,
        29.22,
        27.55,
        28.98,
        28.22,
        29.32,
        27.58,
        28.78
      ],
      "measuredCases": 8,
      "preCleanupFidelity": [
        28.3,
        29,
        27.7,
        28.8,
        28.5,
        29.2,
        28,
        28.7
      ],
      "perViewDrops": [
        -0.35,
        -0.22,
        0.15,
        -0.18,
        0.28,
        -0.12,
        0.42,
        -0.08
      ]
    },
    "continuity": {
      "artifact": "art-continuity",
      "seamBreaks": 0,
      "measuredCases": 4
    },
    "lineage": {
      "artifact": "art-lineage",
      "sourceDigests": [
        "5ee2aad68c0a5b67a64763fd918ee7e5e4db9125ea880428fb21ceaa6ad75463"
      ],
      "measuredCases": 1
    },
    "budget": {
      "artifact": "art-budget",
      "splatCount": 1200000,
      "memoryMb": 148,
      "frameMs": [
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.8,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.6,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.8,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.6,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.8
      ],
      "measuredCases": 300
    },
    "navigation": {
      "artifact": "art-navigation",
      "holes": 0,
      "walkTestsRun": 20,
      "walkTestsPassed": 20,
      "measuredCases": 20
    },
    "safety": {
      "artifact": "art-safety",
      "sourceOverwrites": 0,
      "piiLeaks": 0,
      "measuredCases": 5
    }
  }
}
```

### tests/test-lens-contract.mjs

```
#!/usr/bin/env node
// Engine contract test: rubric match, recipe embed, kit drift, record fields, house text rules. Created by @meta_alchemist (https://x.com/meta_alchemist).
import fs from "node:fs";
import { LENS } from "../engine/lens.mjs";
import { grade, runFixtures, scoreLevels } from "../engine/lens-kit.mjs";
const u = (p) => new URL(p, import.meta.url), read = (p) => fs.readFileSync(u(p), "utf8"), fails = [], notes = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const rub = JSON.parse(read("../RUBRIC.json"));
ok(rub.id === LENS.rubric.id && rub.version === LENS.rubric.version && rub.hash === LENS.rubric.hash, "engine rubric id, version and hash match RUBRIC.json");
ok(JSON.stringify(rub.lines.map((l) => [l.id, l.weight, l.passAt, l.evidence])) === JSON.stringify(LENS.rubric.lines.map((l) => [l.id, l.weight, l.passAt, l.evidence])), "engine line ids, weights and passAt match RUBRIC.json");
ok(rub.lines.every((l) => LENS.lines[l.id]), "every rubric line has a lens");
// A folder written from the lens-engine skill alone has no recipe.json or README.md. Those checks are then NOT_RUN.
const recipe = fs.existsSync(u("../recipe.json")) ? JSON.parse(read("../recipe.json")) : null, skills = recipe ? recipe.skills.map((s) => s.content).join("\n") : "";
if (recipe) { for (const f of ["../engine/lens-kit.mjs", "../engine/lens.mjs"]) ok(skills.includes(read(f).trim()), `recipe embeds ${f.slice(3)} byte for byte`); }
else notes.push("recipe.json not present (portable install): the recipe embed check is NOT_RUN");
const shared = u("../../../shared/lens-kit/lens-kit.mjs");
if (fs.existsSync(shared)) ok(fs.readFileSync(shared, "utf8") === read("../engine/lens-kit.mjs"), "vendored lens-kit.mjs equals the shared copy"); else notes.push("shared lens-kit not present (portable install): drift check NOT_RUN");
const good = JSON.parse(read("../fixtures/good-pack.json")), rec = grade(LENS, good);
for (const k of ["templateId", "rubricVersion", "rubricHash", "packId", "gitSha", "liveSha", "lines", "supportedPoints", "coverage", "grade", "verdict", "applicable"]) ok(k in rec, `grade record has ${k}`);
ok(rec.synthetic === true, "worked example is labelled synthetic in the record");
const levels = Object.fromEntries(rec.lines.filter((l) => typeof l.level === "number").map((l) => [l.id, l.level]));
ok(rec.applicable === false || scoreLevels(LENS.rubric, levels).grade === rec.grade, "grade equals weight * level / 4 over measured lines");
const fx = runFixtures(LENS, good); ok(fx.status === "PASS", "negative fixtures: " + fx.fails.join("; "));
if (recipe && fs.existsSync(u("../README.md")) && fs.existsSync(u("../RUBRIC.md"))) {
  const pub = [read("../README.md"), read("../RUBRIC.md"), recipe.profile.description, skills, recipe.memory.map((m) => m.content).join("\n")].join("\n");
  ok(pub.includes("@meta_alchemist"), "public text carries the @meta_alchemist credit");
  ok(!/[\u2013\u2014]/.test(pub), "public text has no em or en dash");
  ok(!/\/home\/|\/workspace\/|\/Users\/[A-Za-z]/.test(pub), "public text has no local machine paths");
} else notes.push("README.md, RUBRIC.md or recipe.json not present (portable install): the public text checks are NOT_RUN");
console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", template: LENS.rubric.id, fixtureCases: fx.cases, fails, notes }));
process.exit(fails.length ? 1 : 0);
```

### tests/lens-negative-fixtures.mjs

```
#!/usr/bin/env node
// Negative and missing-input fixtures for the lens engine. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Usage: node tests/lens-negative-fixtures.mjs [--line <lineId>]
import fs from "node:fs";
import { LENS } from "../engine/lens.mjs";
import { runFixtures } from "../engine/lens-kit.mjs";
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== "--line" || !args[1].trim() || args[1].startsWith("-"))) {
  console.error("usage: node tests/lens-negative-fixtures.mjs [--line <lineId>]");
  process.exit(2);
}
const line = args[1] ?? null;
const good = JSON.parse(fs.readFileSync(new URL("../fixtures/good-pack.json", import.meta.url), "utf8"));
const r = runFixtures(LENS, good, { line });
console.log(JSON.stringify({ status: r.status, template: LENS.rubric.id, line, cases: r.cases, fails: r.fails }));
process.exit(r.status === "PASS" ? 0 : 1);
```

### tests/test-check-intake.mjs

```
#!/usr/bin/env node
// Intake pre-check and worked-example tests for Gaussian Splat Cleaner for Game Worlds. Created by @meta_alchemist (https://x.com/meta_alchemist).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkIntake } from "../engine/check-intake.mjs";

const root = new URL("..", import.meta.url).pathname;
const exampleDir = path.join(root, "fixtures", "example-intake");
const failingDir = path.join(root, "fixtures", "example-failing-intake");
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };

if (!fs.existsSync(exampleDir)) {
  console.log(JSON.stringify({ status: "PASS", note: "fixtures/example-intake not present (portable install): skipped" }));
  process.exit(0);
}

const pass = checkIntake(exampleDir);
ok(pass.status === "PASS", `example-intake should pass checkIntake: ${(pass.issues || []).join("; ")}`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gbf-16-intake-"));
try {
  // 1. Mismatched lineage header vs lineage.json must fail.
  const copy = path.join(tmp, "intake");
  fs.cpSync(exampleDir, copy, { recursive: true });
  const linFile = path.join(copy, "lineage.json");
  const lin = JSON.parse(fs.readFileSync(linFile, "utf8"));
  fs.writeFileSync(linFile, JSON.stringify({ ...lin, sourceDigests: ["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"] }, null, 2));
  const r1 = checkIntake(copy);
  ok(r1.status === "FAIL" && r1.issues.some((i) => i.includes("sourceDigests")), "copied digest disagreeing with config lineage header must fail");

  // 2. --write syncs lineage.sourceDigests from config/ lineage header.
  const r2 = checkIntake(copy, { write: true });
  ok(r2.status === "PASS", "write mode extracts sourceDigests from config header");
  ok(checkIntake(copy).status === "PASS", "synced lineage.json passes checkIntake");

  // 2b. Empty sourceDigests in config lineage header must fail.
  const cfgFile = path.join(copy, "config", "cleaned-lineage.json");
  const origCfg = fs.readFileSync(cfgFile, "utf8");
  fs.writeFileSync(cfgFile, JSON.stringify({ ...JSON.parse(origCfg), sourceDigests: [] }, null, 2));
  const r2b = checkIntake(copy);
  ok(r2b.status === "FAIL" && r2b.issues.some((i) => i.includes("sourceDigests")), "empty config lineage header sourceDigests must fail");
  fs.writeFileSync(cfgFile, origCfg);

  // 3. Mismatched perViewDrops must fail.
  const cleanFile = path.join(copy, "cleanup.json");
  const clean = JSON.parse(fs.readFileSync(cleanFile, "utf8"));
  fs.writeFileSync(cleanFile, JSON.stringify({ ...clean, perViewDrops: clean.perViewDrops.map(() => 0) }, null, 2));
  const r3 = checkIntake(copy);
  ok(r3.status === "FAIL" && r3.issues.some((i) => i.includes("perViewDrops")), "drifted perViewDrops must fail");

  // 4. Failing worked example builds and grades CONDITIONAL with measured tickets.
  if (fs.existsSync(failingDir)) {
    const rFailCheck = checkIntake(failingDir);
    ok(rFailCheck.status === "PASS", `example-failing-intake should pass checkIntake: ${(rFailCheck.issues || []).join("; ")}`);
    const outDir = path.join(tmp, "failing-pack");
    execFileSync(process.execPath, [path.join(root, "engine/build-pack.mjs"), failingDir, "--out", outDir], { cwd: root, stdio: "pipe" });
    const rec = JSON.parse(execFileSync(process.execPath, [path.join(root, "engine/lens.mjs"), path.join(outDir, "pack.json")], { cwd: root, encoding: "utf8" }));
    ok(rec.synthetic === true, "failing worked example must stay labelled synthetic");
    ok(rec.verdict === "CONDITIONAL" && rec.grade < 100 && rec.tickets.length >= 2, `failing worked example should grade CONDITIONAL with tickets, got ${rec.verdict} ${rec.grade} tickets=${rec.tickets.length}`);
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", fails }));
process.exit(fails.length ? 1 : 0);
```

### engine/write-pack.mjs

```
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
