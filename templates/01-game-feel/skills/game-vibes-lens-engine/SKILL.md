---
name: game-vibes-lens-engine
description: "Use before the first grade: write the Game Feel Director engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Feel Director: lens engine

A full copy of the kit already has these six files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `game-vibes-lens-engine-part-2` and `game-vibes-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the six files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Game Feel Director lens 3.0.0 for rubric gbf-01-game-feel v3.0.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"3.0.0","rubric":{"id":"gbf-01-game-feel","version":"3.0.0","hash":"sha256:1c3cce68a5e6aa851830f8f2a4b0283a51839cd2d63f89164675b54a688155cb","sampleFields":{"latency":["runs"],"heldInput":["bufferedPressHonored"],"hitFeedback":["visualByDevice"],"readyCue":["emitCounts"],"tasks":["devices"],"targeting":["errorP95","hitRates"],"camera":["viewports"],"reducedMotion":["promised"],"style":["contractEffects"]},"releaseBlockers":[],"lines":[{"receipts":[{"name":"deviceLatency","description":"Record independent runs for every input listed in profile.inputDevices (list only devices you can capture), each with at least profile.minLatencySamples observations. Compare each run p95 against that device budget (case.maxP95Ms).","fields":{"device":"text","run":"text","seed":"text","samples":"positive","latencyMs":"samples"},"tests":[["device","==","case.device",1],["run","==","case.run",1],["seed","==","case.seed",1],["p95Ms","<=","case.maxP95Ms",2],["samples","==","row.sampleCount",1],["sampleCount",">=","profile.minLatencySamples",1]],"axes":{"device":"profile.inputDevices","run":"profile.latencyRunIds"},"derive":{"p95Ms":["p95","latencyMs"],"sampleCount":["length","latencyMs"]}}],"id":"response:1","weight":10,"passAt":3,"evidence":"capture","name":"Input-to-action latency sample","level4":"Input response p95 meets each device budget (case.maxP95Ms) across every supported device and every run in profile.latencyRunIds, with at least profile.minLatencySamples per run.","level0":"Not emitted by this automated line; missing coverage scores U, missing devices or runs or too few samples give level 1, and exceeding a device budget gives level 2."},{"id":"response:2","weight":10,"passAt":3,"evidence":"capture","name":"Buffered and held input behaviour","level4":"Every buffered press is honoured and held input matches across modes within profile.heldInputMaxDeltaPct.","level0":"A buffered press is dropped (countFalse(heldInput.bufferedPressHonored) > 0)."},{"id":"readable-feedback:1","weight":10,"passAt":3,"evidence":"capture","name":"Action feedback capture","level4":"Visual confirmation cues appear on every supported device, at least profile.secondCueMinDevices devices deliver an audio or haptic second cue, and the first cue arrives within profile.feedbackCueMaxMs after the action takes effect.","level0":"The visual action confirmation cue is missing on a supported device (countFalse(hitFeedback.visualByDevice) > 0)."},{"receipts":[{"name":"readyEmissions","description":"Identify the emitting caller and count once per traced ready event.","fields":{"caller":"text","sourceLine":"positive","emits":"count"},"tests":[["emits",">=",1,0],["emits","<=",1,2]],"population":"metrics.readyCue.emitCounts"}],"id":"readable-feedback:2","weight":10,"passAt":3,"evidence":"trace","name":"Ready-again cues","level4":"Every ready-again event (cooldown done, turn start, crop ready) emits its configured cue exactly once, traced to file and line in readyEmissions.","level0":"A ready-again event emits zero cues (countLt(readyCue.emitCounts, 1) > 0 or a readyEmissions receipt records emits == 0)."},{"receipts":[{"name":"inputTasks","description":"Capture the same profile task on each supported input.","fields":{"device":"text","task":"text","completed":"bool"},"tests":[["device","==","case.device",1],["task","==","case.task",1],["completed","==",true,1]],"axes":{"device":"profile.inputDevices","task":"profile.journeyTasks"}}],"id":"control-intent:1","weight":10,"passAt":3,"evidence":"capture","name":"Input task completion","level4":"The full profile task matrix completes across every supported input device and all inputTasks cases pass.","level0":"Not emitted by this automated line; missing devices or failed inputTasks receipts give level 1."},{"id":"control-intent:2","weight":10,"passAt":3,"evidence":"capture","name":"Input intent and targeting parity","level4":"Aimed, selected or steered input stays within profile.targetingErrorP95Max (in profile.targetingErrorUnit: deg, px, dp, pt, tiles or pct) on every device, assist or no-assist rules are documented, and measured target-acquisition rates in targeting.hitRates stay within profile.assistParityTolerance across all profile.targetingDevices.","level0":"Aimed, selected or steered input misses its target beyond profile.targetingErrorP95Max in profile.targetingErrorUnit (max(targeting.errorP95))."},{"id":"camera-comfort:1","weight":10,"passAt":3,"evidence":"capture","name":"Camera framing and hazard warnings","level4":"Zero off-screen hazards hurt or fail the player without a prior on-screen or audio warning cue, and edge hazards stay visible at or above profile.edgeHazardVisibleMin across every viewport in the game profile.","level0":"An off-screen hazard hurts or fails the player without a prior on-screen indicator or audio warning cue (camera.unwarnedOffscreenHazards > 0)."},{"id":"camera-comfort:2","weight":10,"passAt":3,"evidence":"capture","name":"Reduced motion respected","level4":"Every promised reduced-motion reduction (shake, flash, zoom) is applied in a paired capture and camera shake stays within profile.reducedMotionShakeMaxPx.","level0":"One or more promised reduced-motion effects in reducedMotion.promised were not applied (missing(reducedMotion.applied, reducedMotion.promised) > 0)."},{"receipts":[{"name":"pairedTiming","description":"Compare equal-length traces from the same build, seed, device, predicted simulation path and input replay with presentation feedback effects on and off. Effects on the design contract that intentionally alter simulation time (such as gameplay hitstop) stay on in both traces of a pair.","fields":{"device":"text","onSeed":"text","offSeed":"text","onRun":"text","offRun":"text","onTicks":"positive","offTicks":"positive","offArtifact":"artifact:trace","onHash":"sha256","offHash":"sha256"},"tests":[["device","==","case.device",1],["onSeed","==","case.seed",1],["offSeed","==","row.onSeed",1],["onRun","==","row.offRun",1],["onTicks","==","row.offTicks",1],["onHash","==","row.offHash",0]]}],"id":"parity:1","weight":10,"passAt":3,"evidence":"trace","name":"Predicted and online simulation timing parity","level4":"Presentation feedback effects never change simulation timing in predicted or online paths on comparable same-seed traces (contracted simulation-time effects such as gameplay hitstop stay on in both traces of a pair).","level0":"Presentation-only feedback effects alter the predicted simulation digest (simTiming.predictedWithFx != simTiming.predictedNoFx), or a pairedTiming receipt shows onHash != offHash."},{"id":"parity:2","weight":10,"passAt":3,"evidence":"capture","name":"Offline simulation parity and contracted style effects","level4":"Offline same-seed simulation hashes stay identical with presentation-only effects on and off (keeping contracted simulation-time effects such as gameplay hitstop on in both runs), the owner's written design contract is present, every contracted style effect (or [\"none\"] when zero style effects are contracted) is observed in captures, and zero out-of-contract effects appear.","level0":"No written owner design contract exists (style.designContractPresent is false), or presentation-only feedback effects alter the offline simulation digest (style.offlineWithFx != style.offlineNoFx)."}],"profiles":{"no-aiming":{"reason":"The game has no aimed, selected or steered input to compare with intent. Select only after the owner approves it, before scoring.","weights":{"control-intent:1":20,"control-intent:2":0}},"no-hazards":{"reason":"Nothing in the game can hurt the player or make them fail from off screen. Select only after the owner approves it, before scoring.","weights":{"camera-comfort:1":0,"camera-comfort:2":20}},"offline-only":{"reason":"The game has no online or predicted simulation path to compare, so parity:1 reads N/A while parity:2 takes 20 points and still scores offline FX-to-simulation timing parity. Select only after the owner approves it, before scoring.","weights":{"parity:1":0,"parity:2":20}},"no-held-input":{"reason":"The game has no buffered or held input actions. Select only after the owner approves it, before scoring.","weights":{"response:1":20,"response:2":0}},"no-ready-cue":{"reason":"Nothing in the game enters a cooldown or becomes ready again. Select only after the owner approves it, before scoring.","weights":{"readable-feedback:1":20,"readable-feedback:2":0}},"no-motion-fx":{"reason":"The game has no screen shake, flash or camera zoom motion effects to reduce. Select only after the owner approves it, before scoring.","weights":{"camera-comfort:1":20,"camera-comfort:2":0}}}},"lines":{"response:1":{"kind":"computed","areas":["input-devices"],"why":"p95 input-to-response latency per supported device across profile.latencyRunIds against each device budget","conds":[["latency.devices","covers","P.inputDevices","h"],["latency.runs",">=","len(P.latencyRunIds)","h"]],"neg":[{"metrics.latency.devices":["mouse"]},{"metrics.latency.runs":2}],"cases":[{"id":"deviceLatency#slow","expect":2,"set":{"receipts.deviceLatency.0.latencyMs":[120,125,130,132,135,138,140,142,145,148,150,152,155,158,160,165,170,175,180,200]}},{"id":"deviceLatency#too-few-samples","expect":1,"set":{"receipts.deviceLatency.0.samples":5,"receipts.deviceLatency.0.latencyMs":[60,65,70,72,75]}},{"id":"deviceLatency#sample-count-mismatch","expect":1,"set":{"receipts.deviceLatency.0.samples":19}},{"id":"deviceLatency#wrong-seed","expect":1,"set":{"receipts.deviceLatency.0.seed":"wrong-seed"}},{"id":"deviceLatency#wrong-run","expect":1,"set":{"receipts.deviceLatency.0.run":"run-1","receipts.deviceLatency.1.run":"run-0"}},{"id":"deviceLatency#wrong-device","expect":1,"set":{"receipts.deviceLatency.0.device":"touch","receipts.deviceLatency.3.device":"mouse"}}]},"response:2":{"kind":"computed","areas":["input-devices"],"why":"buffered presses honoured and held-input cadence consistent across devices and game modes","conds":[["countFalse(heldInput.bufferedPressHonored)","==",0,"zero"],["max(heldInput.heldRateDeltaPct)","<=","P.heldInputMaxDeltaPct","d"],["heldInput.onlineMatchesOffline","true",null,"h"],["min(heldInput.heldRateDeltaPct)",">=",0,"u"]],"neg":[{"metrics.heldInput.bufferedPressHonored":[true,false,true,true]},{"metrics.heldInput.heldRateDeltaPct":[0.8,6.5,2.1]},{"metrics.heldInput.onlineMatchesOffline":false}],"cases":[{"id":"response:2#neg-drift","expect":"U","set":{"metrics.heldInput.heldRateDeltaPct":[-1,1.4,2.1]}}]},"readable-feedback:1":{"kind":"computed","why":"visual confirmation cues on every supported device, audio or haptic second cues on at least profile.secondCueMinDevices devices, and first cue within profile.feedbackCueMaxMs after action takes effect","conds":[["countFalse(hitFeedback.visualByDevice)","==",0,"zero"],["countTrue(hitFeedback.secondCueByDevice)",">=","P.secondCueMinDevices","h"],["len(hitFeedback.visualByDevice)","==","len(P.inputDevices)","u"],["len(hitFeedback.secondCueByDevice)","==","len(P.inputDevices)","u"],["P.secondCueMinDevices",">=",0,"u"],["P.secondCueMinDevices","<=","len(P.inputDevices)","u"],["max(hitFeedback.cueLatencyMs)","<=","P.feedbackCueMaxMs","d"],["min(hitFeedback.cueLatencyMs)",">=",0,"u"]],"neg":[{"metrics.hitFeedback.visualByDevice":[true,false,true]},{"metrics.hitFeedback.secondCueByDevice":[true,false,true]},{"metrics.hitFeedback.cueLatencyMs":[16,18,75]}],"cases":[{"id":"readable-feedback:1#short-visual","expect":"U","set":{"metrics.hitFeedback.visualByDevice":[true,true]}},{"id":"readable-feedback:1#short-secondCue","expect":"U","set":{"metrics.hitFeedback.secondCueByDevice":[true,true]}},{"id":"readable-feedback:1#neg-secondCueMin","expect":"U","set":{"profile.secondCueMinDevices":-1}},{"id":"readable-feedback:1#gt-secondCueMin","expect":"U","set":{"profile.secondCueMinDevices":4}},{"id":"readable-feedback:1#neg-cueLatency","expect":"U","set":{"metrics.hitFeedback.cueLatencyMs":[-5,18,33]}}]},"readable-feedback:2":{"kind":"computed","why":"ready-again cue fires exactly once per traced ready event","conds":[["countLt(readyCue.emitCounts,1)","==",0,"zero","cue never fired"],["countGt(readyCue.emitCounts,1)","==",0,"d","cue fired more than once"],["min(readyCue.emitCounts)",">=",0,"u"]],"neg":[{"metrics.readyCue.emitCounts":[1,2,1,1,1,1]},{"metrics.readyCue.emitCounts":[1,0,1,1,1,1]}],"cases":[{"id":"readyEmissions#double","expect":2,"set":{"receipts.readyEmissions.0.emits":2}},{"id":"readyEmissions#missed","expect":0,"set":{"receipts.readyEmissions.0.emits":0}},{"id":"readable-feedback:2#neg-emitCount","expect":"U","set":{"metrics.readyCue.emitCounts":[-1,1,1,1,1,1]}}]},"control-intent:1":{"kind":"computed","areas":["input-devices"],"why":"every supported input device completes the profile task matrix","conds":[["tasks.devices","covers","P.inputDevices","h"]],"neg":[{"metrics.tasks.devices":["mouse"]}],"cases":[{"id":"inputTasks#missed-task","expect":1,"set":{"receipts.inputTasks.0.completed":false}},{"id":"inputTasks#wrong-device","expect":1,"set":{"receipts.inputTasks.0.device":"touch","receipts.inputTasks.1.device":"mouse"}}]},"control-intent:2":{"kind":"computed","areas":["input-devices"],"why":"targeting p95 error within budget in declared unit and documented assist or no-assist policy with target-acquisition parity across targetingDevices","conds":[["max(targeting.errorP95)","<=","P.targetingErrorP95Max","zero"],["targeting.assistDocumented","true",null,"d"],["targeting.devices","covers","P.targetingDevices","h"],["len(targeting.hitRates)","==","len(P.targetingDevices)","u"],["diff(max(targeting.hitRates),min(targeting.hitRates))","<=","P.assistParityTolerance","d"],["P.targetingErrorUnit","in","[\"deg\",\"px\",\"dp\",\"pt\",\"tiles\",\"pct\"]","u"],["min(targeting.errorP95)",">=",0,"u"],["min(targeting.hitRates)",">=",0,"u"],["max(targeting.hitRates)","<=",1,"u"]],"neg":[{"metrics.targeting.errorP95":[0.9,2.8,1.6]},{"metrics.targeting.assistDocumented":false},{"metrics.targeting.devices":["touch"]},{"metrics.targeting.hitRates":[0.92,0.72]}],"cases":[{"id":"control-intent:2#short-hitRates","expect":"U","set":{"metrics.targeting.hitRates":[0.84]}},{"id":"control-intent:2#bad-unit","expect":"U","set":{"profile.targetingErrorUnit":"bogus"}},{"id":"control-intent:2#neg-error","expect":"U","set":{"metrics.targeting.errorP95":[-0.5,1.4,1.6]}},{"id":"control-intent:2#neg-hitRate","expect":"U","set":{"metrics.targeting.hitRates":[-0.1,0.81]}},{"id":"control-intent:2#gt1-hitRate","expect":"U","set":{"metrics.targeting.hitRates":[1.2,0.81]}}]},"camera-comfort:1":{"kind":"computed","areas":["camera"],"why":"zero off-screen hazards hurt or fail the player without a prior warning cue; edge hazards stay visible across all profile viewports","conds":[["camera.viewports","covers","P.viewports","h"],["camera.unwarnedOffscreenHazards","==",0,"zero"],["camera.edgeHazardVisibleRatio",">=","P.edgeHazardVisibleMin","d"],["camera.unwarnedOffscreenHazards",">=",0,"u"],["camera.edgeHazardVisibleRatio",">=",0,"u"],["camera.edgeHazardVisibleRatio","<=",1,"u"]],"neg":[{"metrics.camera.viewports":["desktop"]},{"metrics.camera.unwarnedOffscreenHazards":2},{"metrics.camera.edgeHazardVisibleRatio":0.8}],"cases":[{"id":"camera-comfort:1#neg-offscreen","expect":"U","set":{"metrics.camera.unwarnedOffscreenHazards":-1}},{"id":"camera-comfort:1#neg-ratio","expect":"U","set":{"metrics.camera.edgeHazardVisibleRatio":-0.1}},{"id":"camera-comfort:1#gt1-ratio","expect":"U","set":{"metrics.camera.edgeHazardVisibleRatio":1.1}}]},"camera-comfort:2":{"kind":"computed","areas":["camera"],"why":"every promised reduced-motion reduction applied, with camera shake within the reduced-motion cap","conds":[["missing(reducedMotion.applied,reducedMotion.promised)","==",0,"zero"],["reducedMotion.shakePxWhenReduced","<=","P.reducedMotionShakeMaxPx","d"],["reducedMotion.shakePxWhenReduced",">=",0,"u"]],"neg":[{"metrics.reducedMotion.applied":["flash","zoom"]},{"metrics.reducedMotion.shakePxWhenReduced":4}],"cases":[{"id":"camera-comfort:2#neg-shake","expect":"U","set":{"metrics.reducedMotion.shakePxWhenReduced":-1}}]},"parity:1":{"kind":"computed","why":"same-seed predicted and online simulation hashes stay identical with presentation feedback effects on and off","conds":[["simTiming.predictedWithFx","==","simTiming.predictedNoFx","zero"]],"neg":[{"metrics.simTiming.predictedWithFx":"sha:ff"}],"cases":[{"id":"pairedTiming#unequal-run","expect":1,"set":{"receipts.pairedTiming.0.offTicks":59}},{"id":"pairedTiming#other-seed","expect":1,"set":{"receipts.pairedTiming.0.offSeed":"another"}},{"id":"pairedTiming#wrong-device","expect":1,"set":{"receipts.pairedTiming.0.device":"pad"}},{"id":"pairedTiming#wrong-onSeed","expect":1,"set":{"receipts.pairedTiming.0.onSeed":"wrong-seed"}},{"id":"pairedTiming#wrong-run","expect":1,"set":{"receipts.pairedTiming.0.offRun":"other-run"}},{"id":"pairedTiming#hash-mismatch","expect":0,"set":{"receipts.pairedTiming.0.offHash":"ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"}}]},"parity:2":{"kind":"computed","why":"offline same-seed simulation hashes match with presentation effects on and off, and every contracted style effect appears in build captures with zero out-of-contract effects","conds":[["style.offlineWithFx","==","style.offlineNoFx","zero"],["style.designContractPresent","true",null,"zero"],["style.observedEffects","covers","style.contractEffects","h"],["style.outOfContractEffects","==",0,"d"],["style.outOfContractEffects",">=",0,"u"]],"neg":[{"metrics.style.offlineWithFx":"sha:ff"},{"metrics.style.designContractPresent":false},{"metrics.style.observedEffects":["hitstop-3f","impact-flash"]},{"metrics.style.outOfContractEffects":1}],"cases":[{"id":"parity:2#neg-outOfContract","expect":"U","set":{"metrics.style.outOfContractEffects":-1}}]}},"checks":{"mid-task-device-switch":{"areas":["input-devices"],"why":"For multi-device games (two or more controls in profile.inputDevices), verify that switching input mid-task keeps control responsive without dropping input","conds":[["tasks.deviceSwitchOk","true",null,"h"]],"neg":[{"metrics.tasks.deviceSwitchOk":false}]}}};
cli(LENS, import.meta.url);
```

## fixtures/good-pack.json (synthetic)

```json
{
 "packId": "example-01-pack",
 "status": "VALID",
 "gitSha": "example-git-sha",
 "liveSha": "example-live-sha",
 "synthetic": true,
 "note": "Synthetic worked example for engine tests and onboarding. Not a measurement of any game; replace every value with data from your own evidence pack.",
 "profile": {
  "inputDevices": [
   "mouse",
   "touch",
   "pad"
  ],
  "targetingDevices": [
   "touch",
   "pad"
  ],
  "viewports": [
   "desktop",
   "phone"
  ],
  "minLatencySamples": 20,
  "heldInputMaxDeltaPct": 5,
  "feedbackCueMaxMs": 50,
  "secondCueMinDevices": 3,
  "targetingErrorUnit": "deg",
  "targetingErrorP95Max": 2,
  "assistParityTolerance": 0.05,
  "edgeHazardVisibleMin": 0.95,
  "reducedMotionShakeMaxPx": 0,
  "cases": {
   "deviceLatency": [
    {
     "id": "mouse-0",
     "device": "mouse",
     "run": "run-0",
     "seed": "sample",
     "maxP95Ms": 85
    },
    {
     "id": "mouse-1",
     "device": "mouse",
     "run": "run-1",
     "seed": "sample",
     "maxP95Ms": 85
    },
    {
     "id": "mouse-2",
     "device": "mouse",
     "run": "run-2",
     "seed": "sample",
     "maxP95Ms": 85
    },
    {
     "id": "touch-0",
     "device": "touch",
     "run": "run-0",
     "seed": "sample",
     "maxP95Ms": 115
    },
    {
     "id": "touch-1",
     "device": "touch",
     "run": "run-1",
     "seed": "sample",
     "maxP95Ms": 115
    },
    {
     "id": "touch-2",
     "device": "touch",
     "run": "run-2",
     "seed": "sample",
     "maxP95Ms": 115
    },
    {
     "id": "pad-0",
     "device": "pad",
     "run": "run-0",
     "seed": "sample",
     "maxP95Ms": 100
    },
    {
     "id": "pad-1",
     "device": "pad",
     "run": "run-1",
     "seed": "sample",
     "maxP95Ms": 100
    },
    {
     "id": "pad-2",
     "device": "pad",
     "run": "run-2",
     "seed": "sample",
     "maxP95Ms": 100
    }
   ],
   "inputTasks": [
    {
     "id": "mouse",
     "device": "mouse",
     "task": "place"
    },
    {
     "id": "touch",
     "device": "touch",
     "task": "place"
    },
    {
     "id": "pad",
     "device": "pad",
     "task": "place"
    }
   ],
   "readyEmissions": [
    {
     "id": "0"
    },
    {
     "id": "1"
    },
    {
     "id": "2"
    },
    {
     "id": "3"
    },
    {
     "id": "4"
    },
    {
     "id": "5"
    }
   ],
   "pairedTiming": [
    {
     "id": "online",
     "device": "mouse",
     "seed": "sample-seed"
    },
    {
     "id": "predicted",
     "device": "mouse",
     "seed": "sample-seed"
    }
   ]
  },
  "latencyRunIds": [
   "run-0",
   "run-1",
   "run-2"
  ],
  "journeyTasks": [
   "place"
  ]
 },
 "artifacts": [
  {
   "id": "art-latency",
   "kind": "capture",
   "path": "captures/latency.json",
   "sha256": null
  },
  {
   "id": "art-heldInput",
   "kind": "capture",
   "path": "captures/heldInput.json",
   "sha256": null
  },
  {
   "id": "art-hitFeedback",
   "kind": "capture",
   "path": "captures/hitFeedback.json",
   "sha256": null
  },
  {
   "id": "art-readyCue",
   "kind": "trace",
   "path": "traces/readyCue.json",
   "sha256": null
  },
  {
   "id": "art-tasks",
   "kind": "capture",
   "path": "captures/tasks.json",
   "sha256": null
  },
  {
   "id": "art-aim",
   "kind": "capture",
   "path": "captures/targeting.json",
   "sha256": null
  },
  {
   "id": "art-camera",
   "kind": "capture",
   "path": "captures/camera.json",
   "sha256": null
  },
  {
   "id": "art-reducedMotion",
   "kind": "capture",
   "path": "captures/reducedMotion.json",
   "sha256": null
  },
  {
   "id": "art-simTiming",
   "kind": "trace",
   "path": "traces/simTiming.json",
   "sha256": null
  },
  {
   "id": "art-style",
   "kind": "capture",
   "path": "captures/style.json",
   "sha256": null
  },
  {
   "id": "sample-deviceLatency-mouse-0",
   "kind": "capture",
   "path": "receipts/deviceLatency/mouse-0.json",
   "sha256": null
  },
  {
   "id": "sample-deviceLatency-mouse-1",
   "kind": "capture",
   "path": "receipts/deviceLatency/mouse-1.json",
   "sha256": null
  },
  {
   "id": "sample-deviceLatency-mouse-2",
   "kind": "capture",
   "path": "receipts/deviceLatency/mouse-2.json",
   "sha256": null
  },
  {
   "id": "sample-deviceLatency-touch-0",
   "kind": "capture",
   "path": "receipts/deviceLatency/touch-0.json",
   "sha256": null
  },
  {
   "id": "sample-deviceLatency-touch-1",
   "kind": "capture",
   "path": "receipts/deviceLatency/touch-1.json",
   "sha256": null
  },
  {
   "id": "sample-deviceLatency-touch-2",
   "kind": "capture",
   "path": "receipts/deviceLatency/touch-2.json",
   "sha256": null
  },
  {
   "id": "sample-deviceLatency-pad-0",
   "kind": "capture",
   "path": "receipts/deviceLatency/pad-0.json",
   "sha256": null
  },
  {
   "id": "sample-deviceLatency-pad-1",
   "kind": "capture",
   "path": "receipts/deviceLatency/pad-1.json",
   "sha256": null
  },
  {
   "id": "sample-deviceLatency-pad-2",
   "kind": "capture",
   "path": "receipts/deviceLatency/pad-2.json",
   "sha256": null
  },
  {
   "id": "sample-inputTasks-mouse",
   "kind": "capture",
   "path": "receipts/inputTasks/mouse.json",
   "sha256": null
  },
  {
   "id": "sample-inputTasks-touch",
   "kind": "capture",
   "path": "receipts/inputTasks/touch.json",
   "sha256": null
  },
  {
   "id": "sample-inputTasks-pad",
   "kind": "capture",
   "path": "receipts/inputTasks/pad.json",
   "sha256": null
  },
  {
   "id": "sample-readyEmissions-0",
   "kind": "trace",
   "path": "receipts/readyEmissions/0.json",
   "sha256": null
  },
  {
   "id": "sample-readyEmissions-1",
   "kind": "trace",
   "path": "receipts/readyEmissions/1.json",
   "sha256": null
  },
  {
   "id": "sample-readyEmissions-2",
   "kind": "trace",
   "path": "receipts/readyEmissions/2.json",
   "sha256": null
  },
  {
   "id": "sample-readyEmissions-3",
   "kind": "trace",
   "path": "receipts/readyEmissions/3.json",
   "sha256": null
  },
  {
   "id": "sample-readyEmissions-4",
   "kind": "trace",
   "path": "receipts/readyEmissions/4.json",
   "sha256": null
  },
  {
   "id": "sample-readyEmissions-5",
   "kind": "trace",
   "path": "receipts/readyEmissions/5.json",
   "sha256": null
  },
  {
   "id": "sample-pairedTiming-online",
   "kind": "trace",
   "path": "receipts/pairedTiming/online.json",
   "sha256": null
  },
  {
   "id": "sample-pairedTiming-predicted",
   "kind": "trace",
   "path": "receipts/pairedTiming/predicted.json",
   "sha256": null
  }
 ],
 "metrics": {
  "latency": {
   "artifact": "art-latency",
   "devices": [
    "mouse",
    "touch",
    "pad"
   ],
   "runs": 3
  },
  "heldInput": {
   "artifact": "art-heldInput",
   "bufferedPressHonored": [
    true,
    true,
    true,
    true
   ],
   "heldRateDeltaPct": [
    0.8,
    1.4,
    2.1
   ],
   "onlineMatchesOffline": true
  },
  "hitFeedback": {
   "artifact": "art-hitFeedback",
   "visualByDevice": [
    true,
    true,
    true
   ],
   "secondCueByDevice": [
    true,
    true,
    true
   ],
   "cueLatencyMs": [
    16,
    18,
    33
   ]
  },
  "readyCue": {
   "artifact": "art-readyCue",
   "emitCounts": [
    1,
    1,
    1,
    1,
    1,
    1
   ]
  },
  "tasks": {
   "artifact": "art-tasks",
   "devices": [
    "mouse",
    "touch",
    "pad"
   ],
   "deviceSwitchOk": true
  },
  "targeting": {
   "artifact": "art-aim",
   "errorP95": [
    0.9,
    1.4,
    1.6
   ],
   "assistDocumented": true,
   "devices": [
    "touch",
    "pad"
   ],
   "hitRates": [
    0.84,
    0.81
   ],
   "assistStrengthNotes": {
    "touch": 0.35,
    "pad": 0.2
   }
  },
  "camera": {
   "artifact": "art-camera",
   "viewports": [
    "desktop",
    "phone"
   ],
   "unwarnedOffscreenHazards": 0,
   "edgeHazardVisibleRatio": 0.98
  },
  "reducedMotion": {
   "artifact": "art-reducedMotion",
   "promised": [
    "shake",
    "flash",
    "zoom"
   ],
   "applied": [
    "shake",
    "flash",
    "zoom"
   ],
   "shakePxWhenReduced": 0
  },
  "simTiming": {
   "artifact": "art-simTiming",
   "predictedWithFx": "sha:b2",
   "predictedNoFx": "sha:b2",
   "measuredCases": 1
  },
  "style": {
   "artifact": "art-style",
   "offlineWithFx": "sha:a1",
   "offlineNoFx": "sha:a1",
   "designContractPresent": true,
   "contractEffects": [
    "hitstop-3f",
    "impact-flash",
    "coyote-time"
   ],
   "observedEffects": [
    "hitstop-3f",
    "impact-flash",
    "coyote-time"
   ],
   "outOfContractEffects": 0
  }
 },
 "receipts": {
  "deviceLatency": [
   {
    "id": "mouse-0",
    "liveSha": "example-live-sha",
    "artifact": "sample-deviceLatency-mouse-0",
    "device": "mouse",
    "run": "run-0",
    "seed": "sample",
    "samples": 20,
    "latencyMs": [
     62,
     64,
     65,
     66,
     66,
     67,
     68,
     68,
     69,
     70,
     70,
     71,
     71,
     72,
     72,
     73,
     74,
     75,
     76,
     78
    ]
   },
   {
    "id": "mouse-1",
    "liveSha": "example-live-sha",
    "artifact": "sample-deviceLatency-mouse-1",
    "device": "mouse",
    "run": "run-1",
    "seed": "sample",
    "samples": 20,
    "latencyMs": [
     60,
     61,
     63,
     64,
     65,
     66,
     67,
     68,
     69,
     70,
     70,
     71,
     72,
     73,
     73,
     74,
     75,
     76,
     77,
     79
    ]
   },
   {
    "id": "mouse-2",
    "liveSha": "example-live-sha",
    "artifact": "sample-deviceLatency-mouse-2",
    "device": "mouse",
    "run": "run-2",
    "seed": "sample",
    "samples": 20,
    "latencyMs": [
     61,
     63,
     64,
     65,
     66,
     66,
     67,
     68,
     68,
     69,
     69,
     70,
     71,
     72,
     72,
     73,
     74,
     75,
     76,
     77
    ]
   },
   {
    "id": "touch-0",
    "liveSha": "example-live-sha",
    "artifact": "sample-deviceLatency-touch-0",
    "device": "touch",
    "run": "run-0",
    "seed": "sample",
    "samples": 20,
    "latencyMs": [
     74,
     76,
     77,
     78,
     79,
     80,
     81,
     82,
     83,
     84,
     84,
     85,
     86,
     87,
     88,
     88,
     89,
     90,
     91,
     93
    ]
   },
   {
    "id": "touch-1",
    "liveSha": "example-live-sha",
    "artifact": "sample-deviceLatency-touch-1",
    "device": "touch",
    "run": "run-1",
    "seed": "sample",
    "samples": 20,
    "latencyMs": [
     73,
     75,
     77,
     78,
     79,
     80,
     80,
     81,
     82,
     82,
     83,
     84,
     85,
     85,
     86,
     87,
     88,
     89,
     90,
     92
    ]
   },
   {
    "id": "touch-2",
    "liveSha": "example-live-sha",
    "artifact": "sample-deviceLatency-touch-2",
    "device": "touch",
    "run": "run-2",
    "seed": "sample",
    "samples": 20,
    "latencyMs": [
     71,
     74,
     76,
     77,
     78,
     79,
     80,
     81,
     82,
     83,
     84,
     85,
     86,
     86,
     87,
     88,
     89,
     90,
     92,
     94
    ]
   },
   {
    "id": "pad-0",
    "liveSha": "example-live-sha",
    "artifact": "sample-deviceLatency-pad-0",
    "device": "pad",
    "run": "run-0",
    "seed": "sample",
    "samples": 20,
    "latencyMs": [
     64,
     66,
     68,
     69,
     70,
     70,
     71,
     72,
     73,
     73,
     74,
     75,
     76,
     76,
     77,
     78,
     79,
     80,
     81,
     83
    ]
   },
   {
    "id": "pad-1",
    "liveSha": "example-live-sha",
    "artifact": "sample-deviceLatency-pad-1",
    "device": "pad",
    "run": "run-1",
    "seed": "sample",
    "samples": 20,
    "latencyMs": [
     65,
     67,
     68,
     69,
     70,
     71,
     72,
     73,
     74,
     74,
     75,
     76,
     77,
     77,
     78,
     79,
     80,
     81,
     82,
     84
    ]
   },
   {
    "id": "pad-2",
    "liveSha": "example-live-sha",
    "artifact": "sample-deviceLatency-pad-2",
    "device": "pad",
    "run": "run-2",
    "seed": "sample",
    "samples": 20,
    "latencyMs": [
     62,
     64,
     66,
     68,
     69,
     70,
     71,
     72,
     73,
     74,
     74,
     75,
     76,
     77,
     78,
     78,
     79,
     80,
     81,
     82
    ]
   }
  ],
  "inputTasks": [
   {
    "id": "mouse",
    "liveSha": "example-live-sha",
    "artifact": "sample-inputTasks-mouse",
    "device": "mouse",
    "task": "place",
    "completed": true
   },
   {
    "id": "touch",
    "liveSha": "example-live-sha",
    "artifact": "sample-inputTasks-touch",
    "device": "touch",
    "task": "place",
    "completed": true
   },
   {
    "id": "pad",
    "liveSha": "example-live-sha",
    "artifact": "sample-inputTasks-pad",
    "device": "pad",
    "task": "place",
    "completed": true
   }
  ],
  "readyEmissions": [
   {
    "id": "0",
    "liveSha": "example-live-sha",
    "artifact": "sample-readyEmissions-0",
    "caller": "cooldown-completed",
    "sourceLine": 4,
    "emits": 1
   },
   {
    "id": "1",
    "liveSha": "example-live-sha",
    "artifact": "sample-readyEmissions-1",
    "caller": "cooldown-completed",
    "sourceLine": 4,
    "emits": 1
   },
   {
    "id": "2",
    "liveSha": "example-live-sha",
    "artifact": "sample-readyEmissions-2",
    "caller": "cooldown-completed",
    "sourceLine": 4,
    "emits": 1
   },
   {
    "id": "3",
    "liveSha": "example-live-sha",
    "artifact": "sample-readyEmissions-3",
    "caller": "cooldown-completed",
    "sourceLine": 4,
    "emits": 1
   },
   {
    "id": "4",
    "liveSha": "example-live-sha",
    "artifact": "sample-readyEmissions-4",
    "caller": "cooldown-completed",
    "sourceLine": 4,
    "emits": 1
   },
   {
    "id": "5",
    "liveSha": "example-live-sha",
    "artifact": "sample-readyEmissions-5",
    "caller": "cooldown-completed",
    "sourceLine": 4,
    "emits": 1
   }
  ],
  "pairedTiming": [
   {
    "id": "online",
    "liveSha": "example-live-sha",
    "artifact": "sample-pairedTiming-online",
    "device": "mouse",
    "onSeed": "sample-seed",
    "offSeed": "sample-seed",
    "onRun": "online",
    "offRun": "online",
    "onTicks": 60,
    "offTicks": 60,
    "offArtifact": "art-simTiming",
    "onHash": "8e2c7ac508139a02af859de64a4743c1f3946837279332c35ec8f5ddf20654ae",
    "offHash": "8e2c7ac508139a02af859de64a4743c1f3946837279332c35ec8f5ddf20654ae"
   },
   {
    "id": "predicted",
    "liveSha": "example-live-sha",
    "artifact": "sample-pairedTiming-predicted",
    "device": "mouse",
    "onSeed": "sample-seed",
    "offSeed": "sample-seed",
    "onRun": "predicted",
    "offRun": "predicted",
    "onTicks": 60,
    "offTicks": 60,
    "offArtifact": "art-simTiming",
    "onHash": "22e12554dd26b5bf8a0db41fdd8b0afb4dd299a56e058716db7a71b15bd34dd8",
    "offHash": "22e12554dd26b5bf8a0db41fdd8b0afb4dd299a56e058716db7a71b15bd34dd8"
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
