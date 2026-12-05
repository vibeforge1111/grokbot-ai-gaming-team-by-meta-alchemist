---
name: environment-design-lens-engine
description: "Use before the first grade: write the Game Level and Environment Design Director engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Level and Environment Design Director: lens engine

A full copy of the kit already has these seven files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `environment-design-lens-engine-part-2` and `environment-design-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the seven files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 90 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Game Level and Environment Design Director lens 1.4.0 for rubric gbf-11-environment-design v1.7.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.4.0","intakeCheck":"engine/check-intake.mjs","rubric":{"id":"gbf-11-environment-design","version":"1.7.0","hash":"sha256:a3ae0a0f56da0346241d6a73cf99a8dca567c6adb2476676d79ed9f0ef88566c","sampleFields":{"landmarks":["landmarksChecked","decisionPointsChecked"],"locationOverlays":["statesObserved"],"occlusionProbe":["probesRun"],"occlusion":["routes"],"consistency":["devices"],"grounding":["objectsChecked"]},"releaseBlockers":[],"lines":[{"id":"visual-navigation:1","weight":10,"passAt":3,"evidence":"capture","name":"Landmarks readable along routes at the approved display size","level4":"Every checked landmark remains at or above profile.minLandmarkPx on profile.landmarkDevice and the share of decision points with a visible landmark meets profile.minLandmarkRouteVisibility.","level0":"A landmark disappears or collapses to 0 px on profile.landmarkDevice, or no checked decision point has a visible orienting landmark."},{"id":"visual-navigation:2","weight":10,"passAt":3,"evidence":"trace","name":"Location overlays respect critical gameplay","level4":"Every state in profile.overlayStates is observed with zero unexpected overlays.","level0":"One or more unexpected location overlays appear during an approved critical state."},{"id":"scene-composition:1","weight":10,"passAt":3,"evidence":"capture","name":"Bright, dark and crowded states","level4":"Composition, value contrast and silhouettes stay unmistakably readable across bright, dark and crowded captures.","level0":"A bright, dark or crowded scene state obscures the player, target or active gameplay cue."},{"id":"scene-composition:2","weight":10,"passAt":3,"evidence":"capture","name":"Prop hierarchy","level4":"Prop scale, framing and spacing cleanly guide the eye to the focal point in every route clip.","level0":"Decorative props obscure or overpower the intended focal point across route clips."},{"receipts":[{"name":"sightlines","description":"Use a sightline-v1 trace containing the world ray, capture frame rate (captureFps) and environment cue occlusion frames for the same seed, route, camera and build.","fields":{"schema":"text","seed":"text","route":"text","camera":"text","captureFps":"positive","rayVisible":"bool","expectedVisible":"bool","cueOccludedFrames":"count"},"tests":[["schema","==","sightline-v1",1],["seed","==","case.seed",1],["route","==","case.route",1],["camera","==","case.camera",1],["captureFps","==","profile.captureFps",1],["expectedVisible","==","case.expectedVisible",1],["rayVisible","==","row.expectedVisible",2],["cueOccludedFrames","<=","profile.maxOccludedCueFrames",2],["cueOccludedFrames","<=","profile.hardOccludedCueFrames",0]]}],"id":"camera-occlusion:1","weight":10,"passAt":3,"evidence":"trace","name":"Sightline probe along approved routes","level4":"Failed sightline probes stay within profile.maxFailedProbes and every approved sightline-v1 route receipt passes at profile.captureFps.","level0":"Failed sightline probes exceed profile.hardFailedProbes across the tested routes, or an approved sightlines receipt exceeds profile.hardOccludedCueFrames at profile.captureFps."},{"id":"camera-occlusion:2","weight":10,"passAt":3,"evidence":"capture","name":"Cues hidden by scenery","level4":"Worst single-route cue occlusion stays within profile.maxOccludedCueFrames across all measured test routes at profile.captureFps.","level0":"Worst single-route cue occlusion exceeds profile.hardOccludedCueFrames at profile.captureFps."},{"id":"traversal-affordance:1","weight":10,"passAt":3,"evidence":"capture","name":"Usable objects vs decoration readable","level4":"Usable, walkable and cover objects read immediately and consistently apart from decoration in every reviewed space.","level0":"Decorative props routinely look usable or walkable, or usable objects look like inert decoration."},{"id":"traversal-affordance:2","weight":10,"passAt":3,"evidence":"capture","name":"Route readability at player height","level4":"Entry, forks, exits and dead ends read immediately and unambiguously at player height from the gameplay camera on every approved route.","level0":"Entry, forks or exits cannot be read from player-height gameplay camera clips, so players routinely miss the route or mistake dead ends for valid paths."},{"id":"environment-consistency:1","weight":10,"passAt":3,"evidence":"capture","name":"Art reference match","level4":"Environment, props and materials match the project's current art reference consistently across all reviewed spaces.","level0":"Environment lighting, props or materials diverge sharply from the approved art reference."},{"receipts":[{"name":"colourSamples","description":"Record one colour comparison row per non-baseline device and approved material against profile.baselineDevice, with both sampled hex values from matching lighting and camera framing.","fields":{"device":"text","baseline":"text","material":"text","hex":"color","baselineHex":"color"},"axes":{"device":"profile.compareDevices","material":"profile.colourMaterials"},"derive":{"deltaE":["deltaE","hex","baselineHex"],"distinctDevices":["different","device","baseline"]},"tests":[["device","==","case.device",1],["baseline","==","case.baseline",1],["material","==","case.material",1],["distinctDevices","==",true,1],["deltaE","<=","profile.maxArtDeltaE",2],["deltaE","<=","profile.hardArtDeltaE",0]]}],"id":"environment-consistency:2","weight":10,"passAt":3,"evidence":"capture","name":"Colour consistency across supported devices","level4":"Every device in profile.compareDevices and material in profile.colourMaterials is sampled against profile.baselineDevice and every matched colour pair stays within profile.maxArtDeltaE.","level0":"At least one matched material colour sample across supported devices exceeds profile.hardArtDeltaE, breaking visual identity."}],"profiles":{"no-location-overlays":{"reason":"The game shows no location names or area cards over play. Select only after the owner approves it, before scoring.","weights":{"visual-navigation:1":20,"visual-navigation:2":0}},"fixed-board":{"reason":"The game uses a fixed screen or board with no free camera routes or player movement through spaces. Select only after the owner approves it, before scoring.","weights":{"camera-occlusion:1":0,"camera-occlusion:2":20,"traversal-affordance:1":20,"traversal-affordance:2":0}},"no-usable-objects":{"reason":"The game has no usable, interactive or walkable world objects to distinguish from decoration. Select only after the owner approves it, before scoring.","weights":{"traversal-affordance:1":0,"traversal-affordance:2":20}},"single-display":{"reason":"The game ships on a single target display class so cross-device colour comparison does not apply. Select only after the owner approves it, before scoring.","weights":{"environment-consistency:1":20,"environment-consistency:2":0}}}},"lines":{"visual-navigation:1":{"kind":"computed","why":"landmarks keep a minimum on-screen size on the smallest supported display and remain visible from route decision points","conds":[["P.minLandmarkPx",">",0,"u"],["landmarks.minOnScreenPx",">=",0,"u"],["landmarks.decisionPointsWithVisibleLandmark",">=",0,"u"],["landmarks.decisionPointsWithVisibleLandmark","<=","landmarks.decisionPointsChecked","u"],["P.minLandmarkRouteVisibility",">",0,"u"],["P.minLandmarkRouteVisibility","<=",1,"u"],["landmarks.device","==","P.landmarkDevice","u"],["landmarks.minOnScreenPx",">",0,"zero"],["landmarks.decisionPointsWithVisibleLandmark",">",0,"zero"],["landmarks.minOnScreenPx",">=","P.minLandmarkPx","d"],["ratio(landmarks.decisionPointsWithVisibleLandmark, landmarks.decisionPointsChecked)",">=","P.minLandmarkRouteVisibility","d"]],"miss":"landmarks.minOnScreenPx","neg":[],"cases":[{"id":"visual-navigation:1#bad-min-px","expect":"U","set":{"profile.minLandmarkPx":0}},{"id":"visual-navigation:1#neg-px","expect":"U","set":{"metrics.landmarks.minOnScreenPx":-2}},{"id":"visual-navigation:1#neg-visible","expect":"U","set":{"metrics.landmarks.decisionPointsWithVisibleLandmark":-1}},{"id":"visual-navigation:1#visible-over-checked","expect":"U","set":{"metrics.landmarks.decisionPointsWithVisibleLandmark":9}},{"id":"visual-navigation:1#vis-threshold-low","expect":"U","set":{"profile.minLandmarkRouteVisibility":0}},{"id":"visual-navigation:1#vis-threshold-high","expect":"U","set":{"profile.minLandmarkRouteVisibility":1.2}},{"id":"visual-navigation:1#wrong-device","expect":"U","set":{"metrics.landmarks.device":"desktop"}},{"id":"visual-navigation:1#zero-px","expect":0,"set":{"metrics.landmarks.minOnScreenPx":0}},{"id":"visual-navigation:1#zero-visible","expect":0,"set":{"metrics.landmarks.decisionPointsWithVisibleLandmark":0}},{"id":"visual-navigation:1#too-small","expect":2,"set":{"metrics.landmarks.minOnScreenPx":9}},{"id":"visual-navigation:1#low-route-visibility","expect":2,"set":{"metrics.landmarks.decisionPointsWithVisibleLandmark":3}}]},"visual-navigation:2":{"kind":"computed","why":"location overlays stay out of the way during the critical moments the profile lists","conds":[["locationOverlays.unexpectedOverlays",">=",0,"u"],["locationOverlays.statesObserved","covers","P.overlayStates","h"],["locationOverlays.unexpectedOverlays","==",0,"zero"]],"neg":[],"cases":[{"id":"visual-navigation:2#neg-overlays","expect":"U","set":{"metrics.locationOverlays.unexpectedOverlays":-1}},{"id":"visual-navigation:2#missing-state","expect":1,"set":{"metrics.locationOverlays.statesObserved":["boss-fight"]}},{"id":"visual-navigation:2#unexpected-overlay","expect":0,"set":{"metrics.locationOverlays.unexpectedOverlays":1}}],"miss":"locationOverlays.statesObserved"},"scene-composition:1":{"kind":"judged","why":"composition reading is a visual judgement over bright, dark and crowded captures"},"scene-composition:2":{"kind":"judged","why":"eye guidance in route clips is a visual judgement"},"camera-occlusion:1":{"kind":"computed","areas":["camera-occlusion"],"why":"sightline probes stay within the profile's failed-probe budget and every approved route receipt passes; missing probe is U","conds":[["P.maxFailedProbes",">=",0,"u"],["P.hardFailedProbes",">=","P.maxFailedProbes","u"],["occlusionProbe.failedProbes",">=",0,"u"],["occlusionProbe.failedProbes","<=","occlusionProbe.probesRun","u"],["occlusionProbe.failedProbes","<=","P.hardFailedProbes","zero"],["occlusionProbe.failedProbes","<=","P.maxFailedProbes","d"]],"neg":[],"miss":"occlusionProbe.failedProbes","cases":[{"id":"camera-occlusion:1#neg-max-failed","expect":"U","set":{"profile.maxFailedProbes":-1}},{"id":"camera-occlusion:1#hard-below-max","expect":"U","set":{"profile.maxFailedProbes":6}},{"id":"camera-occlusion:1#neg-failed","expect":"U","set":{"metrics.occlusionProbe.failedProbes":-1}},{"id":"camera-occlusion:1#failed-over-run","expect":"U","set":{"metrics.occlusionProbe.failedProbes":300}},{"id":"camera-occlusion:1#minor-failed-probes","expect":2,"set":{"metrics.occlusionProbe.failedProbes":2}},{"id":"camera-occlusion:1#severe-failed-probes","expect":0,"set":{"metrics.occlusionProbe.failedProbes":8}},{"id":"sightlines#incompatible","expect":1,"set":{"receipts.sightlines.0.schema":"sightline-v2"}},{"id":"sightlines#wrong-seed","expect":1,"set":{"receipts.sightlines.0.seed":"other-seed"}},{"id":"sightlines#wrong-route","expect":1,"set":{"receipts.sightlines.0.route":"other-route"}},{"id":"sightlines#wrong-camera","expect":1,"set":{"receipts.sightlines.0.camera":"free-cam"}},{"id":"sightlines#wrong-fps","expect":1,"set":{"receipts.sightlines.0.captureFps":30}},{"id":"sightlines#wrong-expected","expect":1,"set":{"receipts.sightlines.0.expectedVisible":false}},{"id":"sightlines#hidden-cue","expect":2,"set":{"receipts.sightlines.0.cueOccludedFrames":2}},{"id":"sightlines#hidden-cue-severe","expect":0,"set":{"receipts.sightlines.0.cueOccludedFrames":6}},{"id":"sightlines#ray-mismatch","expect":2,"set":{"receipts.sightlines.0.rayVisible":false}}]},"camera-occlusion:2":{"kind":"computed","areas":["camera-occlusion"],"why":"worst single-route cue occlusion stays within the profile budget at the approved capture frame rate","conds":[["occlusion.occludedCueFrames",">=",0,"u"],["P.maxOccludedCueFrames",">=",0,"u"],["P.hardOccludedCueFrames",">=","P.maxOccludedCueFrames","u"],["P.captureFps",">",0,"u"],["occlusion.captureFps","==","P.captureFps","u"],["occlusion.occludedCueFrames","<=","P.hardOccludedCueFrames","zero"],["occlusion.occludedCueFrames","<=","P.maxOccludedCueFrames","d"]],"neg":[],"cases":[{"id":"camera-occlusion:2#neg-frames","expect":"U","set":{"metrics.occlusion.occludedCueFrames":-1}},{"id":"camera-occlusion:2#neg-budget","expect":"U","set":{"profile.maxOccludedCueFrames":-1}},{"id":"camera-occlusion:2#hard-below-max","expect":"U","set":{"profile.maxOccludedCueFrames":6}},{"id":"camera-occlusion:2#bad-fps-profile","expect":"U","set":{"profile.captureFps":0,"metrics.occlusion.captureFps":0}},{"id":"camera-occlusion:2#wrong-fps","expect":"U","set":{"metrics.occlusion.captureFps":30}},{"id":"camera-occlusion:2#minor-occlusion","expect":2,"set":{"metrics.occlusion.occludedCueFrames":2}},{"id":"camera-occlusion:2#hidden-cue","expect":0,"set":{"metrics.occlusion.occludedCueFrames":14}}]},"traversal-affordance:1":{"kind":"judged","why":"telling usable objects from decoration needs player observation"},"traversal-affordance:2":{"kind":"judged","why":"route readability at player height is reviewed from gameplay camera clips"},"environment-consistency:1":{"kind":"judged","why":"a reviewer compares environment, prop and material captures with the current art reference"},"environment-consistency:2":{"kind":"computed","why":"colour difference between matched material samples across supported devices stays within tolerance, bound to non-baseline devices and approved materials","conds":[["P.maxArtDeltaE",">=",0,"u"],["P.hardArtDeltaE",">=","P.maxArtDeltaE","u"],["consistency.devices","covers","P.devices","h"],["P.devices","covers","P.compareDevices","u"],["P.baselineDevice","in","P.devices","u"],["deltaEMax(consistency.pairs)","<=","P.hardArtDeltaE","zero"],["deltaEMax(consistency.pairs)","<=","P.maxArtDeltaE","d"]],"neg":[],"cases":[{"id":"environment-consistency:2#neg-budget","expect":"U","set":{"profile.maxArtDeltaE":-1}},{"id":"environment-consistency:2#hard-below-max","expect":"U","set":{"profile.hardArtDeltaE":4}},{"id":"environment-consistency:2#missing-device","expect":1,"set":{"metrics.consistency.devices":["desktop"]}},{"id":"environment-consistency:2#compare-outside-devices","expect":"U","set":{"profile.devices":["desktop","phone"],"metrics.consistency.devices":["desktop","phone"]}},{"id":"environment-consistency:2#baseline-outside-devices","expect":"U","set":{"profile.baselineDevice":"console"}},{"id":"environment-consistency:2#deltae-exceeded","expect":2,"set":{"metrics.consistency.pairs":[["#5b7f4a","#749658"]]}},{"id":"environment-consistency:2#deltae-severe","expect":0,"set":{"metrics.consistency.pairs":[["#5b7f4a","#a04a4a"]]}},{"id":"colourSamples#wrong-device-axis","expect":"U","set":{"receipts.colourSamples.0.device":"console"}},{"id":"colourSamples#wrong-material-axis","expect":"U","set":{"receipts.colourSamples.0.material":"unknown-material"}},{"id":"colourSamples#swapped-device","expect":1,"set":{"receipts.colourSamples.0.device":"tablet","receipts.colourSamples.2.device":"phone"}},{"id":"colourSamples#wrong-baseline","expect":1,"set":{"receipts.colourSamples.0.baseline":"console"}},{"id":"colourSamples#same-device-baseline","expect":1,"set":{"receipts.colourSamples.0.baseline":"phone"}},{"id":"colourSamples#swapped-material","expect":1,"set":{"receipts.colourSamples.0.material":"sandstone-trim","receipts.colourSamples.1.material":"foliage-moss"}},{"id":"colourSamples#deltae-exceeded","expect":2,"set":{"receipts.colourSamples.0.hex":"#749658"}},{"id":"colourSamples#deltae-severe","expect":0,"set":{"receipts.colourSamples.0.hex":"#a04a4a"}}],"areas":["art-direction"]}},"checks":{"grounding":{"kind":"computed","areas":["placement-and-grounding"],"why":"placed objects pass the support-surface footprint check with rejected placements within the profile limit","conds":[["grounding.rejected",">=",0,"u"],["grounding.rejected","<=","grounding.objectsChecked","u"],["grounding.rejected","<=","P.maxRejectedPlacements","h"]],"neg":[{"metrics.grounding.rejected":2}],"miss":"grounding.rejected"}}};
cli(LENS, import.meta.url);
```

## engine/check-intake.mjs

This template's own intake checks. `engine/build-pack.mjs` runs them before it builds, and refuses to build without this file.

```js
// Intake checks for Game Level and Environment Design Director (gbf-11-environment-design). Created by @meta_alchemist (https://x.com/meta_alchemist).
// Runs automatically from engine/build-pack.mjs before sealing a pack. Refuses mismatched case metadata
// (wrong schema, seed, route, camera, captureFps or device/material pairing) so bad receipts never get misread as art defects.
import fs from "node:fs";
import path from "node:path";

function readOptionalJson(file) {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { return null; }
}

export function checkIntake(dir) {
  const issues = [];
  const profile = readOptionalJson(path.join(dir, "profile.json"));
  const receipts = readOptionalJson(path.join(dir, "case-receipts.json"));
  const consistency = readOptionalJson(path.join(dir, "consistency.json"));
  if (!profile) return { status: "PASS", issues };

  // Sightline receipt metadata checks: reject mismatched schema, seed, route, camera, captureFps or expectedVisible on intake.
  if (Array.isArray(receipts?.sightlines) && Array.isArray(profile.cases?.sightlines)) {
    const cases = new Map(profile.cases.sightlines.map((c) => [c?.id, c]));
    for (const row of receipts.sightlines) {
      const target = cases.get(row?.id);
      if (!target) continue;
      if (row.schema !== "sightline-v1") issues.push(`sightlines/${row.id}: schema "${row.schema}" does not match sightline-v1.`);
      for (const field of ["seed", "route", "camera", "expectedVisible"]) {
        if (row[field] !== undefined && target[field] !== undefined && row[field] !== target[field]) {
          issues.push(`sightlines/${row.id}: ${field} (${JSON.stringify(row[field])}) does not match profile.cases.sightlines (${JSON.stringify(target[field])}).`);
        }
      }
      if (profile.captureFps !== undefined && row.captureFps !== undefined && row.captureFps !== profile.captureFps) {
        issues.push(`sightlines/${row.id}: captureFps (${row.captureFps}) does not match profile.captureFps (${profile.captureFps}).`);
      }
    }
  }

  // Colour comparison device/material pairing checks.
  if (profile.baselineDevice && Array.isArray(profile.compareDevices) && profile.compareDevices.includes(profile.baselineDevice)) {
    issues.push(`profile.compareDevices must list only non-baseline devices; remove baselineDevice "${profile.baselineDevice}".`);
  }
  if (Array.isArray(receipts?.colourSamples) && Array.isArray(profile.cases?.colourSamples)) {
    const cases = new Map(profile.cases.colourSamples.map((c) => [c?.id, c]));
    for (const row of receipts.colourSamples) {
      const target = cases.get(row?.id);
      if (row?.device && row?.baseline && row.device === row.baseline) {
        issues.push(`colourSamples/${row.id}: device and baseline cannot both be "${row.device}".`);
      }
      if (!target) continue;
      for (const field of ["device", "baseline", "material"]) {
        if (row[field] !== undefined && target[field] !== undefined && row[field] !== target[field]) {
          issues.push(`colourSamples/${row.id}: ${field} (${JSON.stringify(row[field])}) does not match profile.cases.colourSamples (${JSON.stringify(target[field])}).`);
        }
      }
    }
    if (Array.isArray(consistency?.pairs)) {
      const pairSet = new Set(consistency.pairs.map((p) => Array.isArray(p) ? `${String(p[0]).toLowerCase()}|${String(p[1]).toLowerCase()}` : ""));
      for (const row of receipts.colourSamples) {
        if (typeof row?.hex !== "string" || typeof row?.baselineHex !== "string") continue;
        const fwd = `${row.hex.toLowerCase()}|${row.baselineHex.toLowerCase()}`;
        const rev = `${row.baselineHex.toLowerCase()}|${row.hex.toLowerCase()}`;
        if (!pairSet.has(fwd) && !pairSet.has(rev)) {
          issues.push(`consistency.pairs does not include the colourSamples/${row.id} hex pair [${row.hex}, ${row.baselineHex}].`);
        }
      }
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}
```

## fixtures/good-pack.json (synthetic)

```json
{
 "packId": "example-11-pack",
 "status": "VALID",
 "gitSha": "example-git-sha",
 "liveSha": "example-live-sha",
 "synthetic": true,
 "note": "Synthetic worked example for engine tests and onboarding. Not a measurement of any game; replace every value with data from your own evidence pack.",
 "profile": {
  "minLandmarkPx": 18,
  "minLandmarkRouteVisibility": 0.85,
  "maxArtDeltaE": 8,
  "hardArtDeltaE": 20,
  "captureFps": 60,
  "maxFailedProbes": 0,
  "hardFailedProbes": 5,
  "maxOccludedCueFrames": 1,
  "hardOccludedCueFrames": 4,
  "allowedMaterials": [
   "stone",
   "wood",
   "grass"
  ],
  "maxGap": 0.02,
  "maxRejectedPlacements": 0,
  "devices": [
   "desktop",
   "phone",
   "tablet"
  ],
  "baselineDevice": "desktop",
  "compareDevices": [
   "phone",
   "tablet"
  ],
  "colourMaterials": [
   "foliage-moss",
   "sandstone-trim"
  ],
  "overlayStates": [
   "boss-fight",
   "timed-jump"
  ],
  "landmarkDevice": "phone",
  "cases": {
   "sightlines": [
    {
     "id": "approach",
     "seed": "sample-seed",
     "route": "approach",
     "camera": "player-follow",
     "expectedVisible": true
    },
    {
     "id": "exit",
     "seed": "sample-seed",
     "route": "exit",
     "camera": "player-follow",
     "expectedVisible": true
    }
   ],
   "colourSamples": [
    {
     "id": "phone-moss",
     "device": "phone",
     "baseline": "desktop",
     "material": "foliage-moss"
    },
    {
     "id": "phone-stone",
     "device": "phone",
     "baseline": "desktop",
     "material": "sandstone-trim"
    },
    {
     "id": "tablet-moss",
     "device": "tablet",
     "baseline": "desktop",
     "material": "foliage-moss"
    },
    {
     "id": "tablet-stone",
     "device": "tablet",
     "baseline": "desktop",
     "material": "sandstone-trim"
    }
   ]
  }
 },
 "artifacts": [
  {
   "id": "art-landmarks",
   "kind": "capture",
   "path": "captures/landmarks.json",
   "sha256": null
  },
  {
   "id": "art-locationOverlays",
   "kind": "trace",
   "path": "traces/locationOverlays.json",
   "sha256": null
  },
  {
   "id": "art-occlusionProbe",
   "kind": "trace",
   "path": "traces/occlusionProbe.json",
   "sha256": null
  },
  {
   "id": "art-occlusion",
   "kind": "capture",
   "path": "captures/occlusion.json",
   "sha256": null
  },
  {
   "id": "art-consistency",
   "kind": "capture",
   "path": "captures/consistency.json",
   "sha256": null
  },
  {
   "id": "art-grounding",
   "kind": "static",
   "path": "static/grounding.json",
   "sha256": null
  },
  {
   "path": "captures/cap-states.json",
   "sha256": null,
   "id": "cap-states",
   "kind": "capture"
  },
  {
   "path": "captures/cap-routes.json",
   "sha256": null,
   "id": "cap-routes",
   "kind": "capture"
  },
  {
   "path": "captures/cap-art-ref.json",
   "sha256": null,
   "id": "cap-art-ref",
   "kind": "capture"
  },
  {
   "id": "sample-sightlines-approach",
   "kind": "trace",
   "path": "receipts/sightlines/approach.json",
   "sha256": null
  },
  {
   "id": "sample-sightlines-exit",
   "kind": "trace",
   "path": "receipts/sightlines/exit.json",
   "sha256": null
  }
 ],
 "metrics": {
  "landmarks": {
   "artifact": "art-landmarks",
   "landmarksChecked": 9,
   "decisionPointsChecked": 6,
   "decisionPointsWithVisibleLandmark": 6,
   "device": "phone",
   "minOnScreenPx": 22
  },
  "locationOverlays": {
   "artifact": "art-locationOverlays",
   "statesObserved": [
    "boss-fight",
    "timed-jump"
   ],
   "unexpectedOverlays": 0
  },
  "occlusionProbe": {
   "artifact": "art-occlusionProbe",
   "probesRun": 240,
   "failedProbes": 0
  },
  "occlusion": {
   "artifact": "art-occlusion",
   "routes": 6,
   "captureFps": 60,
   "occludedCueFrames": 1
  },
  "consistency": {
   "artifact": "art-consistency",
   "devices": [
    "desktop",
    "phone",
    "tablet"
   ],
   "pairs": [
    [
     "#5d824c",
     "#5b7f4a"
    ],
    [
     "#c0af7d",
     "#c2b280"
    ],
    [
     "#5c804b",
     "#5b7f4a"
    ],
    [
     "#c1b17f",
     "#c2b280"
    ]
   ]
  },
  "grounding": {
   "artifact": "art-grounding",
   "objectsChecked": 18,
   "rejected": 0
  }
 },
 "judgements": {
  "scene-composition:1": {
   "level": 3,
   "judge": "art-director",
   "evidenceIds": [
    "cap-states"
   ],
   "note": "Synthetic example: bright plaza, night alley and crowded market captures keep player and doorway silhouettes readable; market lanterns slightly soften local contrast near the east stall, so 3 not 4."
  },
  "scene-composition:2": {
   "level": 3,
   "judge": "art-director",
   "evidenceIds": [
    "cap-routes"
   ],
   "note": "Synthetic example: approach and courtyard route clips frame the exit arch cleanly; two decorative banners compete for attention at the fork, so 3 not 4."
  },
  "traversal-affordance:1": {
   "level": 3,
   "judge": "playtest-panel",
   "evidenceIds": [
    "cap-routes"
   ],
   "note": "Synthetic example: playtest panel separated climbable crates and doors from decorative rubble across 4 of 5 rooms; one low stone curb read as climbable, so 3 not 4."
  },
  "traversal-affordance:2": {
   "level": 4,
   "judge": "art-director",
   "evidenceIds": [
    "cap-routes"
   ],
   "note": "Synthetic example: entry arches, central fork, exit gate and blocked side alley read immediately at player height from the gameplay camera on every approved route."
  },
  "environment-consistency:1": {
   "level": 3,
   "judge": "art-director",
   "evidenceIds": [
    "cap-art-ref"
   ],
   "note": "Synthetic example: market and courtyard props match art reference v2 palette and scale; one stone trim material reads darker than the reference sheet, so 3 not 4."
  }
 },
 "receipts": {
  "sightlines": [
   {
    "id": "approach",
    "liveSha": "example-live-sha",
    "artifact": "sample-sightlines-approach",
    "schema": "sightline-v1",
    "seed": "sample-seed",
    "route": "approach",
    "camera": "player-follow",
    "captureFps": 60,
    "expectedVisible": true,
    "rayVisible": true,
    "cueOccludedFrames": 1
   },
   {
    "id": "exit",
    "liveSha": "example-live-sha",
    "artifact": "sample-sightlines-exit",
    "schema": "sightline-v1",
    "seed": "sample-seed",
    "route": "exit",
    "camera": "player-follow",
    "captureFps": 60,
    "expectedVisible": true,
    "rayVisible": true,
    "cueOccludedFrames": 0
   }
  ],
  "colourSamples": [
   {
    "id": "phone-moss",
    "liveSha": "example-live-sha",
    "artifact": "art-consistency",
    "device": "phone",
    "baseline": "desktop",
    "material": "foliage-moss",
    "hex": "#5d824c",
    "baselineHex": "#5b7f4a"
   },
   {
    "id": "phone-stone",
    "liveSha": "example-live-sha",
    "artifact": "art-consistency",
    "device": "phone",
    "baseline": "desktop",
    "material": "sandstone-trim",
    "hex": "#c0af7d",
    "baselineHex": "#c2b280"
   },
   {
    "id": "tablet-moss",
    "liveSha": "example-live-sha",
    "artifact": "art-consistency",
    "device": "tablet",
    "baseline": "desktop",
    "material": "foliage-moss",
    "hex": "#5c804b",
    "baselineHex": "#5b7f4a"
   },
   {
    "id": "tablet-stone",
    "liveSha": "example-live-sha",
    "artifact": "art-consistency",
    "device": "tablet",
    "baseline": "desktop",
    "material": "sandstone-trim",
    "hex": "#c1b17f",
    "baselineHex": "#c2b280"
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
