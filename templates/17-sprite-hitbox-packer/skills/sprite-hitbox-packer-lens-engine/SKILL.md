---
name: sprite-hitbox-packer-lens-engine
description: "Use before the first grade: write the 2D Game Sprite Atlas & Hitbox Packer engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# 2D Game Sprite Atlas & Hitbox Packer: lens engine

A full copy of the kit already has these seven files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `sprite-hitbox-packer-lens-engine-part-2` and `sprite-hitbox-packer-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the seven files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// 2D Game Sprite Atlas & Hitbox Packer lens 1.8.0 for rubric gbf-17-sprite-hitbox-packer v1.8.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.8.0","intakeCheck":"engine/check-intake.mjs","rubric":{"id":"gbf-17-sprite-hitbox-packer","version":"1.8.0","hash":"sha256:3cf84a48817a253c4455a1f99a632236a337f06d3ffd2dd7ffbdfa579b662731","sampleFields":{"icons":["devices"],"atlas":["combosRequired","combosChecked"],"install":["urls"],"iconSet":["sizesPresent"],"tierPalette":["pairs"],"weight":["bytesPerScene"],"decode":["referenced"],"heightLayer":["reproCases"],"atlasDims":["measuredCases"]},"releaseBlockers":[],"lines":[{"id":"icons:1","weight":10,"passAt":3,"evidence":"capture","name":"Small icons readable at real scale","level4":"Small icons are captured on every required device at or above profile.minIconPx and profile.minIconContrast with zero bleed pixels.","level0":"Captured small icons show texture bleed pixels at real display scale."},{"receipts":[{"name":"atlasMatrix","description":"Capture each shipped device, size, filter and mip combination approved in profile.cases.atlasMatrix, including the border pixels used to count bleed.","fields":{"device":"text","sizePx":"positive","filter":"text","mip":"count","bleedPixels":"count"},"tests":[["device","==","case.device",1],["sizePx","==","case.sizePx",1],["filter","==","case.filter",1],["mip","==","case.mip",1],["bleedPixels","==",0,0]],"population":"metrics.atlas.combosRequired"}],"id":"icons:2","weight":10,"passAt":3,"evidence":"capture","name":"Atlas integrity across mips and filters","level4":"Every mip, filter, size and device combination is checked and all approved atlasMatrix cases pass with zero bleed.","level0":"Any tested device, size, filter or mip combination exhibits visible texture bleed."},{"id":"install-icons:1","weight":10,"passAt":3,"evidence":"trace","name":"Manifest and install icons resolve","level4":"Every install icon URL resolves and decodes in the running build, with live-behind reported separately from source failures.","level0":"One or more install icon URLs fail to resolve or decode in the running build."},{"id":"install-icons:2","weight":10,"passAt":3,"evidence":"static","name":"Icon set completeness","level4":"Every required install icon size in profile.requiredIconSizes is present in the build.","level0":"None of the required icon sizes in profile.requiredIconSizes are present in the build."},{"id":"reward-art:1","weight":10,"passAt":3,"evidence":"capture","name":"Item art readable","level4":"Every item, collectible or medal reads sharply at its smallest displayed size across all supported devices.","level0":"Item or collectible art is unreadable or indistinguishable at real displayed size on target devices."},{"receipts":[{"name":"tierSeparation","description":"Sample the drawn hex colours (drawnFirst, drawnSecond) for each approved pair of distinct tiers from the build capture, verify each drawn colour stays within profile.maxTierPaletteDeltaE of its approved reference (first, second), and derive separation from the drawn colours.","fields":{"first":"color","second":"color","drawnFirst":"color","drawnSecond":"color"},"tests":[["first","==","case.first",1],["second","==","case.second",1],["driftFirst","<=","profile.maxTierPaletteDeltaE",2],["driftSecond","<=","profile.maxTierPaletteDeltaE",2],["distance",">",0,0],["distance",">=","profile.minTierDeltaE",2]],"derive":{"driftFirst":["deltaE","first","drawnFirst"],"driftSecond":["deltaE","second","drawnSecond"],"distance":["deltaE","drawnFirst","drawnSecond"]}}],"id":"reward-art:2","weight":10,"passAt":3,"evidence":"capture","name":"Tier colours consistent and distinct","level4":"Tier art stays within profile.maxTierPaletteDeltaE of reference rules, simulated colour-vision separation meets profile.minTierCvdDeltaE, and every approved tierSeparation capture meets profile.minTierDeltaE between its drawn colours.","level0":"Two distinct tiers collapse to identical colour (delta E 0) in captured output or in normal or simulated colour vision."},{"id":"texture-weight:1","weight":10,"passAt":3,"evidence":"trace","name":"Asset bytes per scene","level4":"Texture download bytes stay within profile.maxTextureBytesPerScene across every representative scene.","level0":"At least one representative scene exceeds profile.hardMaxTextureBytesPerScene."},{"id":"texture-weight:2","weight":10,"passAt":3,"evidence":"trace","name":"Every referenced asset decodes","level4":"Every referenced asset resolves and decodes in a complete build.","level0":"One or more referenced assets fail to resolve or decode."},{"receipts":[{"name":"frameColliders","description":"Match the frame, gameplay caller function, collider id and frame-local box geometry (boxX, boxY, boxW, boxH) consumed by gameplay interaction logic to the exported frame manifest. Frames may share pixels while retaining distinct pivots.","fields":{"sourceWidth":"positive","sourceHeight":"positive","trimX":"count","trimY":"count","rotated":"bool","frame":"text","caller":"text","collider":"text","boxX":"number","boxY":"number","boxW":"positive","boxH":"positive","pixels":"sha256","pivotX":"number","pivotY":"number"},"tests":[["frame","==","case.frame",1],["caller","==","case.caller",1],["collider","==","case.collider",1],["boxX","==","case.boxX",1],["boxY","==","case.boxY",1],["boxW","==","case.boxW",1],["boxH","==","case.boxH",1],["pixels","==","case.pixels",1],["pivotX","==","case.pivotX",1],["pivotY","==","case.pivotY",1],["sourceWidth","==","case.sourceWidth",1],["sourceHeight","==","case.sourceHeight",1],["trimX","==","case.trimX",1],["trimY","==","case.trimY",1],["rotated","==","case.rotated",1]]}],"id":"hit-shape:1","weight":10,"passAt":3,"evidence":"trace","name":"Hit shapes traced to the gameplay code that uses them","level4":"Hit shape claims trace the gameplay interaction logic (damage, collision, pickup or click), not diagnostics, and all approved frameColliders cases pass.","level0":"Hit shape claims come only from a debug or diagnostic overlay instead of real gameplay logic."},{"id":"hit-shape:2","weight":10,"passAt":3,"evidence":"capture","name":"Height or depth layer repro","level4":"At least profile.minHeightReproCases height or depth repro cases are captured and every case resolves by the declared model.","level0":"One or more height or depth layer repro cases fail to resolve by the declared model."}],"profiles":{"no-height-layer":{"reason":"The game has no height or depth layer for overlapping objects. Select only after the owner approves it, before scoring.","weights":{"hit-shape:1":20,"hit-shape:2":0}},"no-item-tiers":{"reason":"Items have no colour tiers or rarity levels. Select only after the owner approves it, before scoring.","weights":{"reward-art:1":20,"reward-art:2":0}},"no-install-icons":{"reason":"The game ships no installable web or app icons from this atlas; their 20 points are shared over the other lines. Select only after the owner approves it, before scoring.","weights":{"icons:1":12.5,"icons:2":12.5,"install-icons:1":0,"install-icons:2":0,"reward-art:1":12.5,"reward-art:2":12.5,"texture-weight:1":12.5,"texture-weight:2":12.5,"hit-shape:1":12.5,"hit-shape:2":12.5}},"no-hit-shapes":{"reason":"Sprites carry no gameplay hit, collision or click shapes; their 20 points are shared over the other lines. Select only after the owner approves it, before scoring.","weights":{"icons:1":12.5,"icons:2":12.5,"install-icons:1":12.5,"install-icons:2":12.5,"reward-art:1":12.5,"reward-art:2":12.5,"texture-weight:1":12.5,"texture-weight:2":12.5,"hit-shape:1":0,"hit-shape:2":0}},"no-item-art":{"reason":"The game has no item, collectible or reward art at all; their 20 points are shared over the other lines. Select only after the owner approves it, before scoring.","weights":{"icons:1":12.5,"icons:2":12.5,"install-icons:1":12.5,"install-icons:2":12.5,"reward-art:1":0,"reward-art:2":0,"texture-weight:1":12.5,"texture-weight:2":12.5,"hit-shape:1":12.5,"hit-shape:2":12.5}}}},"lines":{"icons:1":{"kind":"computed","why":"icons readable at real displayed size with background contrast and zero bleed on every device","conds":[["icons.devices","covers","P.devices","d"],["icons.bleedPixels",">=",0,"u"],["icons.minDisplayedPx",">",0,"u"],["icons.minDisplayedPx",">=","P.minIconPx","d"],["contrastMin(icons.contrastPairs)",">=","P.minIconContrast","d"],["icons.bleedPixels","==",0,"zero"]],"neg":[{"metrics.icons.bleedPixels":6},{"metrics.icons.minDisplayedPx":8},{"metrics.icons.contrastPairs":[["#777777","#666666"]]}],"cases":[{"id":"icons#missing-device","expect":2,"set":{"metrics.icons.devices":["desktop"]}},{"id":"icons#low-contrast","expect":2,"set":{"metrics.icons.contrastPairs":[["#777777","#666666"]]}},{"id":"icons#neg-bleed","expect":"U","set":{"metrics.icons.bleedPixels":-1}},{"id":"icons#nonpos-px","expect":"U","set":{"metrics.icons.minDisplayedPx":0}}]},"icons:2":{"kind":"computed","why":"every mip, filter and device combination checked without bleed","conds":[["atlas.bleedFailures",">=",0,"u"],["atlas.bleedFailures","<=","atlas.combosChecked","u"],["atlas.combosChecked",">=","atlas.combosRequired","d"],["atlas.bleedFailures","==",0,"zero"]],"neg":[{"metrics.atlas.combosChecked":4},{"metrics.atlas.bleedFailures":1}],"cases":[{"id":"atlasMatrix#bleed","expect":0,"set":{"receipts.atlasMatrix.0.bleedPixels":1}},{"id":"atlas#neg-bleed","expect":"U","set":{"metrics.atlas.bleedFailures":-1}},{"id":"atlas#bleed-over-checked","expect":"U","set":{"metrics.atlas.bleedFailures":99}}]},"install-icons:1":{"kind":"computed","why":"every install icon URL resolves and decodes; live-behind reported separately from source failure","conds":[["install.resolvedAndDecoded",">=",0,"u"],["install.resolvedAndDecoded","<=","install.urls","u"],["install.resolvedAndDecoded","==","install.urls","zero"],["install.liveBehindSeparated","true",null,"d"]],"neg":[{"metrics.install.resolvedAndDecoded":6},{"metrics.install.liveBehindSeparated":false}],"cases":[{"id":"install#neg-decoded","expect":"U","set":{"metrics.install.resolvedAndDecoded":-1}},{"id":"install#decoded-over-urls","expect":"U","set":{"metrics.install.resolvedAndDecoded":99}}]},"install-icons:2":{"kind":"computed","why":"all required install icon sizes present in the build","conds":[["missing(iconSet.sizesPresent,P.requiredIconSizes)","<","len(P.requiredIconSizes)","zero"],["missing(iconSet.sizesPresent,P.requiredIconSizes)","==",0,"d"]],"neg":[{"metrics.iconSet.sizesPresent":[192,512]}],"cases":[{"id":"iconSet#partial","expect":2,"set":{"metrics.iconSet.sizesPresent":[192,512]}},{"id":"iconSet#none-present","expect":0,"set":{"metrics.iconSet.sizesPresent":[16]}}]},"reward-art:1":{"kind":"judged","why":"human or reviewer judgement of item and collectible readability from real device captures"},"reward-art:2":{"kind":"computed","why":"item tier colours match approved palette rules and stay distinct across tiers","conds":[["deltaEMax(tierPalette.pairs)","<=","P.maxTierPaletteDeltaE","d"],["cvdMinDeltaE(tierPalette.references)",">",0,"zero"],["cvdMinDeltaE(tierPalette.references)",">=","P.minTierCvdDeltaE","d"]],"neg":[{"metrics.tierPalette.pairs":[["#9e9e9e","#111111"],["#2e5081","#305283"],["#f8d17e","#f9d280"]]},{"metrics.tierPalette.references":["#b5532c","#597d35","#9e9e9e"]}],"cases":[{"id":"tierPalette#cvd-collapse","expect":0,"set":{"metrics.tierPalette.references":["#9e9e9e","#9e9e9e","#f8d17e"]}},{"id":"tierSeparation#wrong-colour","expect":1,"set":{"receipts.tierSeparation.0.first":"#000000"}},{"id":"tierSeparation#drawn-drift","expect":2,"set":{"receipts.tierSeparation.0.drawnFirst":"#000000"}},{"id":"tierSeparation#indistinguishable","expect":2,"set":{"profile.cases.tierSeparation.0.second":"#a0a0a0","receipts.tierSeparation.0.second":"#a0a0a0","receipts.tierSeparation.0.drawnSecond":"#a1a1a1"}},{"id":"tierSeparation#drawn-collapse","expect":0,"set":{"receipts.tierSeparation.0.drawnSecond":"#a0a0a0"}}]},"texture-weight:1":{"kind":"computed","why":"texture download bytes per scene stay within delivery budget","conds":[["min(weight.bytesPerScene)",">",0,"u"],["max(weight.bytesPerScene)","<=","P.hardMaxTextureBytesPerScene","zero"],["max(weight.bytesPerScene)","<=","P.maxTextureBytesPerScene","d"]],"neg":[{"metrics.weight.bytesPerScene":[26000000]}],"areas":["asset-delivery"],"cases":[{"id":"weight#soft-overrun","expect":2,"set":{"metrics.weight.bytesPerScene":[26000000]}},{"id":"weight#hard-overrun","expect":0,"set":{"metrics.weight.bytesPerScene":[40000000]}},{"id":"weight#nonpos-bytes","expect":"U","set":{"metrics.weight.bytesPerScene":[0]}}]},"texture-weight:2":{"kind":"computed","why":"every referenced asset resolves and decodes in a complete build","conds":[["decode.decoded",">=",0,"u"],["decode.decoded","<=","decode.referenced","u"],["decode.completeBuild","true",null,"h"],["decode.decoded","==","decode.referenced","zero"]],"neg":[{"metrics.decode.decoded":310},{"metrics.decode.completeBuild":false}],"cases":[{"id":"decode#neg-decoded","expect":"U","set":{"metrics.decode.decoded":-1}},{"id":"decode#decoded-over-ref","expect":"U","set":{"metrics.decode.decoded":999}}]},"hit-shape:1":{"kind":"computed","why":"hit shapes traced to gameplay interaction logic (damage, collision, pickups or clicks), not diagnostics","conds":[["hitShape.diagnosticsOnly","false",null,"zero"]],"neg":[{"metrics.hitShape.diagnosticsOnly":true}],"cases":[{"id":"frameColliders#wrong-frame","expect":1,"set":{"receipts.frameColliders.0.frame":"settle"}},{"id":"frameColliders#wrong-caller","expect":1,"set":{"receipts.frameColliders.0.caller":"drawDebugOverlay"}},{"id":"frameColliders#shared-pixels-wrong-pivot","expect":1,"set":{"receipts.frameColliders.0.pivotX":10}},{"id":"frameColliders#wrong-hit-shape","expect":1,"set":{"receipts.frameColliders.0.collider":"shape-settle"}},{"id":"frameColliders#wrong-box","expect":1,"set":{"receipts.frameColliders.0.boxW":4}}]},"hit-shape:2":{"kind":"computed","why":"height or depth layer repro cases meet profile count and resolve by the declared model","conds":[["heightLayer.resolvedByDeclaredModel",">=",0,"u"],["heightLayer.resolvedByDeclaredModel","<=","heightLayer.reproCases","u"],["heightLayer.reproCases",">=","P.minHeightReproCases","d"],["heightLayer.resolvedByDeclaredModel","==","heightLayer.reproCases","zero"]],"neg":[{"metrics.heightLayer.resolvedByDeclaredModel":2}],"cases":[{"id":"heightLayer#too-few-cases","expect":2,"set":{"metrics.heightLayer.reproCases":1,"metrics.heightLayer.resolvedByDeclaredModel":1}},{"id":"heightLayer#neg-resolved","expect":"U","set":{"metrics.heightLayer.resolvedByDeclaredModel":-1}},{"id":"heightLayer#resolved-over-cases","expect":"U","set":{"metrics.heightLayer.resolvedByDeclaredModel":99}}]}},"checks":{"atlas-packing":{"areas":["atlas-packing"],"why":"atlas occupancy and padding against bleed","conds":[["packing.occupancy",">",0,"u"],["packing.occupancy","<=",1,"u"],["packing.paddingPx",">=",0,"u"],["packing.occupancy",">=","P.minPackingOccupancy","d"],["packing.paddingPx",">=","P.minPaddingPx","d"]],"neg":[{"metrics.packing.paddingPx":0},{"metrics.packing.occupancy":0.4}]},"atlas-limits":{"areas":["atlas-limits"],"why":"atlas side length fits device max texture size and decoded GPU memory per scene stays within budget","conds":[["atlasDims.maxSidePx",">",0,"u"],["atlasDims.decodedBytesPerScene",">",0,"u"],["atlasDims.maxSidePx","<=","P.maxAtlasSidePx","d"],["atlasDims.decodedBytesPerScene","<=","P.maxDecodedBytesPerScene","d"]],"neg":[{"metrics.atlasDims.maxSidePx":4096},{"metrics.atlasDims.decodedBytesPerScene":128000000}]}}};
cli(LENS, import.meta.url);
```

## engine/check-intake.mjs

This template's own intake checks. `engine/build-pack.mjs` runs them before it builds, and refuses to build without this file.

```js
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// Template intake checks for 2D Game Sprite Atlas & Hitbox Packer: verifies that profile.cases.atlasMatrix
// lists unique shipped combinations whose device, sizePx, filter and mip belong to the approved profile axes,
// without forcing a full Cartesian product (for example pixel art with nearest/mip 0 and UI with linear/mip 0..1).
import fs from "node:fs";
import path from "node:path";

export function checkIntake(dir) {
  const issues = [];
  const profilePath = path.join(dir, "profile.json");
  if (!fs.existsSync(profilePath)) return { status: "PASS", issues };
  let profile;
  try { profile = JSON.parse(fs.readFileSync(profilePath, "utf8")); }
  catch { return { status: "PASS", issues }; }

  const matrix = profile?.cases?.atlasMatrix;
  if (Array.isArray(matrix)) {
    const axes = [
      ["device", "devices"],
      ["sizePx", "atlasSizes"],
      ["filter", "atlasFilters"],
      ["mip", "atlasMips"],
    ];
    const seen = new Set();
    for (const row of matrix) {
      if (!row || typeof row !== "object") continue;
      for (const [field, axisKey] of axes) {
        const allowed = profile[axisKey];
        if (Array.isArray(allowed) && allowed.length && !allowed.includes(row[field])) {
          issues.push(`profile.cases.atlasMatrix case "${row.id ?? "?"}" has ${field}=${JSON.stringify(row[field])}, which is not in profile.${axisKey}.`);
        }
      }
      const tuple = JSON.stringify([row.device, row.sizePx, row.filter, row.mip]);
      if (seen.has(tuple)) {
        issues.push(`profile.cases.atlasMatrix has a duplicate combination ${tuple} (case "${row.id ?? "?"}").`);
      }
      seen.add(tuple);
    }
  }
  return { status: issues.length ? "FAIL" : "PASS", issues };
}
```

## fixtures/good-pack.json (synthetic)

```json
{
  "packId": "example-17-pack",
  "status": "VALID",
  "gitSha": "example-git-sha",
  "liveSha": "example-live-sha",
  "synthetic": true,
  "note": "Synthetic worked example for engine tests and onboarding. Not a measurement of any game; replace every value with data from your own evidence pack.",
  "profile": {
    "minIconPx": 16,
    "devices": [
      "desktop",
      "phone"
    ],
    "requiredIconSizes": [
      48,
      72,
      96,
      144,
      192,
      512
    ],
    "maxTextureBytesPerScene": 24000000,
    "maxTierPaletteDeltaE": 6,
    "minItemArtPx": 32,
    "minPackingOccupancy": 0.75,
    "minPaddingPx": 2,
    "cases": {
      "atlasMatrix": [
        {
          "id": "desktop-16-linear",
          "device": "desktop",
          "sizePx": 16,
          "filter": "linear",
          "mip": 0
        },
        {
          "id": "desktop-16-nearest",
          "device": "desktop",
          "sizePx": 16,
          "filter": "nearest",
          "mip": 0
        },
        {
          "id": "desktop-32-linear",
          "device": "desktop",
          "sizePx": 32,
          "filter": "linear",
          "mip": 0
        },
        {
          "id": "desktop-32-nearest",
          "device": "desktop",
          "sizePx": 32,
          "filter": "nearest",
          "mip": 0
        },
        {
          "id": "desktop-64-linear",
          "device": "desktop",
          "sizePx": 64,
          "filter": "linear",
          "mip": 0
        },
        {
          "id": "desktop-64-nearest",
          "device": "desktop",
          "sizePx": 64,
          "filter": "nearest",
          "mip": 0
        },
        {
          "id": "phone-16-linear",
          "device": "phone",
          "sizePx": 16,
          "filter": "linear",
          "mip": 0
        },
        {
          "id": "phone-16-nearest",
          "device": "phone",
          "sizePx": 16,
          "filter": "nearest",
          "mip": 0
        },
        {
          "id": "phone-32-linear",
          "device": "phone",
          "sizePx": 32,
          "filter": "linear",
          "mip": 0
        },
        {
          "id": "phone-32-nearest",
          "device": "phone",
          "sizePx": 32,
          "filter": "nearest",
          "mip": 0
        },
        {
          "id": "phone-64-linear",
          "device": "phone",
          "sizePx": 64,
          "filter": "linear",
          "mip": 0
        },
        {
          "id": "phone-64-nearest",
          "device": "phone",
          "sizePx": 64,
          "filter": "nearest",
          "mip": 0
        },
        {
          "id": "desktop-16-linear-mip1",
          "device": "desktop",
          "sizePx": 16,
          "filter": "linear",
          "mip": 1
        },
        {
          "id": "desktop-32-linear-mip1",
          "device": "desktop",
          "sizePx": 32,
          "filter": "linear",
          "mip": 1
        },
        {
          "id": "desktop-64-linear-mip1",
          "device": "desktop",
          "sizePx": 64,
          "filter": "linear",
          "mip": 1
        },
        {
          "id": "phone-16-linear-mip1",
          "device": "phone",
          "sizePx": 16,
          "filter": "linear",
          "mip": 1
        },
        {
          "id": "phone-32-linear-mip1",
          "device": "phone",
          "sizePx": 32,
          "filter": "linear",
          "mip": 1
        },
        {
          "id": "phone-64-linear-mip1",
          "device": "phone",
          "sizePx": 64,
          "filter": "linear",
          "mip": 1
        }
      ],
      "frameColliders": [
        {
          "id": "rise",
          "frame": "rise",
          "collider": "shape-rise",
          "pixels": "1784b410483d11db424f5ea04e2cfe73e1eb52c94f4ad12fdb5e8a23f296e720",
          "pivotX": 8,
          "pivotY": 8,
          "sourceWidth": 32,
          "sourceHeight": 32,
          "trimX": 2,
          "trimY": 1,
          "rotated": false,
          "caller": "resolveJumpLanding",
          "boxX": 6,
          "boxY": 4,
          "boxW": 20,
          "boxH": 26
        },
        {
          "id": "settle",
          "frame": "settle",
          "collider": "shape-settle",
          "pixels": "1784b410483d11db424f5ea04e2cfe73e1eb52c94f4ad12fdb5e8a23f296e720",
          "pivotX": 10,
          "pivotY": 8,
          "sourceWidth": 32,
          "sourceHeight": 32,
          "trimX": 2,
          "trimY": 1,
          "rotated": false,
          "caller": "resolveJumpLanding",
          "boxX": 6,
          "boxY": 6,
          "boxW": 20,
          "boxH": 24
        }
      ],
      "tierSeparation": [
        {
          "id": "common-rare",
          "first": "#9e9e9e",
          "second": "#2e5081"
        },
        {
          "id": "common-epic",
          "first": "#9e9e9e",
          "second": "#f8d17e"
        },
        {
          "id": "rare-epic",
          "first": "#2e5081",
          "second": "#f8d17e"
        }
      ]
    },
    "minTierDeltaE": 12,
    "atlasSizes": [
      16,
      32,
      64
    ],
    "atlasFilters": [
      "nearest",
      "linear"
    ],
    "atlasMips": [
      0,
      1
    ],
    "minHeightReproCases": 2,
    "maxAtlasSidePx": 2048,
    "maxDecodedBytesPerScene": 64000000,
    "hardMaxTextureBytesPerScene": 36000000,
    "minTierCvdDeltaE": 12,
    "minIconContrast": 3
  },
  "artifacts": [
    {
      "id": "art-icons",
      "kind": "capture",
      "path": "captures/icons.json",
      "sha256": null
    },
    {
      "id": "art-atlas",
      "kind": "capture",
      "path": "captures/atlas.json",
      "sha256": null
    },
    {
      "id": "art-install",
      "kind": "trace",
      "path": "traces/install.json",
      "sha256": null
    },
    {
      "id": "art-iconSet",
      "kind": "static",
      "path": "static/iconSet.json",
      "sha256": null
    },
    {
      "id": "art-itemArt",
      "kind": "capture",
      "path": "captures/itemArt.json",
      "sha256": null
    },
    {
      "id": "art-tierPalette",
      "kind": "capture",
      "path": "captures/tierPalette.json",
      "sha256": null
    },
    {
      "id": "art-weight",
      "kind": "trace",
      "path": "traces/weight.json",
      "sha256": null
    },
    {
      "id": "art-decode",
      "kind": "trace",
      "path": "traces/decode.json",
      "sha256": null
    },
    {
      "id": "art-hitShape",
      "kind": "trace",
      "path": "traces/hitShape.json",
      "sha256": null
    },
    {
      "id": "art-heightLayer",
      "kind": "capture",
      "path": "captures/heightLayer.json",
      "sha256": null
    },
    {
      "id": "art-packing",
      "kind": "trace",
      "path": "traces/packing.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-desktop-16-linear",
      "kind": "capture",
      "path": "receipts/atlasMatrix/desktop-16-linear.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-desktop-16-nearest",
      "kind": "capture",
      "path": "receipts/atlasMatrix/desktop-16-nearest.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-desktop-32-linear",
      "kind": "capture",
      "path": "receipts/atlasMatrix/desktop-32-linear.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-desktop-32-nearest",
      "kind": "capture",
      "path": "receipts/atlasMatrix/desktop-32-nearest.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-desktop-64-linear",
      "kind": "capture",
      "path": "receipts/atlasMatrix/desktop-64-linear.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-desktop-64-nearest",
      "kind": "capture",
      "path": "receipts/atlasMatrix/desktop-64-nearest.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-phone-16-linear",
      "kind": "capture",
      "path": "receipts/atlasMatrix/phone-16-linear.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-phone-16-nearest",
      "kind": "capture",
      "path": "receipts/atlasMatrix/phone-16-nearest.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-phone-32-linear",
      "kind": "capture",
      "path": "receipts/atlasMatrix/phone-32-linear.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-phone-32-nearest",
      "kind": "capture",
      "path": "receipts/atlasMatrix/phone-32-nearest.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-phone-64-linear",
      "kind": "capture",
      "path": "receipts/atlasMatrix/phone-64-linear.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-phone-64-nearest",
      "kind": "capture",
      "path": "receipts/atlasMatrix/phone-64-nearest.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-desktop-16-linear-mip1",
      "kind": "capture",
      "path": "receipts/atlasMatrix/desktop-16-linear-mip1.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-desktop-32-linear-mip1",
      "kind": "capture",
      "path": "receipts/atlasMatrix/desktop-32-linear-mip1.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-desktop-64-linear-mip1",
      "kind": "capture",
      "path": "receipts/atlasMatrix/desktop-64-linear-mip1.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-phone-16-linear-mip1",
      "kind": "capture",
      "path": "receipts/atlasMatrix/phone-16-linear-mip1.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-phone-32-linear-mip1",
      "kind": "capture",
      "path": "receipts/atlasMatrix/phone-32-linear-mip1.json",
      "sha256": null
    },
    {
      "id": "sample-atlasMatrix-phone-64-linear-mip1",
      "kind": "capture",
      "path": "receipts/atlasMatrix/phone-64-linear-mip1.json",
      "sha256": null
    },
    {
      "id": "sample-frameColliders-rise",
      "kind": "trace",
      "path": "receipts/frameColliders/rise.json",
      "sha256": null
    },
    {
      "id": "sample-frameColliders-settle",
      "kind": "trace",
      "path": "receipts/frameColliders/settle.json",
      "sha256": null
    },
    {
      "id": "art-atlasDims",
      "kind": "trace",
      "path": "traces/atlasDims.json",
      "sha256": null
    },
    {
      "id": "sample-tierSeparation-common-rare",
      "kind": "capture",
      "path": "receipts/tierSeparation/common-rare.json",
      "sha256": null
    },
    {
      "id": "sample-tierSeparation-common-epic",
      "kind": "capture",
      "path": "receipts/tierSeparation/common-epic.json",
      "sha256": null
    },
    {
      "id": "sample-tierSeparation-rare-epic",
      "kind": "capture",
      "path": "receipts/tierSeparation/rare-epic.json",
      "sha256": null
    }
  ],
  "metrics": {
    "icons": {
      "artifact": "art-icons",
      "devices": [
        "desktop",
        "phone"
      ],
      "minDisplayedPx": 20,
      "bleedPixels": 0,
      "contrastPairs": [
        [
          "#f8fafc",
          "#1e293b"
        ],
        [
          "#fde047",
          "#1e293b"
        ],
        [
          "#38bdf8",
          "#0f172a"
        ],
        [
          "#ffffff",
          "#334155"
        ],
        [
          "#fef08a",
          "#1f2937"
        ]
      ]
    },
    "atlas": {
      "artifact": "art-atlas",
      "combosRequired": 18,
      "combosChecked": 18,
      "bleedFailures": 0
    },
    "install": {
      "artifact": "art-install",
      "urls": 8,
      "resolvedAndDecoded": 8,
      "liveBehindSeparated": true
    },
    "iconSet": {
      "artifact": "art-iconSet",
      "sizesPresent": [
        48,
        72,
        96,
        144,
        192,
        512
      ]
    },
    "tierPalette": {
      "artifact": "art-tierPalette",
      "pairs": [
        [
          "#9e9e9e",
          "#a0a0a0"
        ],
        [
          "#2e5081",
          "#305283"
        ],
        [
          "#f8d17e",
          "#f9d280"
        ]
      ],
      "references": [
        "#9e9e9e",
        "#2e5081",
        "#f8d17e"
      ]
    },
    "weight": {
      "artifact": "art-weight",
      "bytesPerScene": [
        14000000,
        18500000,
        21000000
      ]
    },
    "decode": {
      "artifact": "art-decode",
      "referenced": 312,
      "decoded": 312,
      "completeBuild": true
    },
    "hitShape": {
      "artifact": "art-hitShape",
      "diagnosticsOnly": false,
      "measuredCases": 2
    },
    "heightLayer": {
      "artifact": "art-heightLayer",
      "reproCases": 4,
      "resolvedByDeclaredModel": 4
    },
    "packing": {
      "artifact": "art-packing",
      "occupancy": 0.86,
      "paddingPx": 2,
      "measuredCases": 1
    },
    "atlasDims": {
      "artifact": "art-atlasDims",
      "maxSidePx": 2048,
      "decodedBytesPerScene": 33554432,
      "measuredCases": 2
    }
  },
  "receipts": {
    "atlasMatrix": [
      {
        "id": "desktop-16-linear",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-desktop-16-linear",
        "device": "desktop",
        "sizePx": 16,
        "filter": "linear",
        "mip": 0,
        "bleedPixels": 0
      },
      {
        "id": "desktop-16-nearest",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-desktop-16-nearest",
        "device": "desktop",
        "sizePx": 16,
        "filter": "nearest",
        "mip": 0,
        "bleedPixels": 0
      },
      {
        "id": "desktop-32-linear",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-desktop-32-linear",
        "device": "desktop",
        "sizePx": 32,
        "filter": "linear",
        "mip": 0,
        "bleedPixels": 0
      },
      {
        "id": "desktop-32-nearest",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-desktop-32-nearest",
        "device": "desktop",
        "sizePx": 32,
        "filter": "nearest",
        "mip": 0,
        "bleedPixels": 0
      },
      {
        "id": "desktop-64-linear",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-desktop-64-linear",
        "device": "desktop",
        "sizePx": 64,
        "filter": "linear",
        "mip": 0,
        "bleedPixels": 0
      },
      {
        "id": "desktop-64-nearest",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-desktop-64-nearest",
        "device": "desktop",
        "sizePx": 64,
        "filter": "nearest",
        "mip": 0,
        "bleedPixels": 0
      },
      {
        "id": "phone-16-linear",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-phone-16-linear",
        "device": "phone",
        "sizePx": 16,
        "filter": "linear",
        "mip": 0,
        "bleedPixels": 0
      },
      {
        "id": "phone-16-nearest",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-phone-16-nearest",
        "device": "phone",
        "sizePx": 16,
        "filter": "nearest",
        "mip": 0,
        "bleedPixels": 0
      },
      {
        "id": "phone-32-linear",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-phone-32-linear",
        "device": "phone",
        "sizePx": 32,
        "filter": "linear",
        "mip": 0,
        "bleedPixels": 0
      },
      {
        "id": "phone-32-nearest",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-phone-32-nearest",
        "device": "phone",
        "sizePx": 32,
        "filter": "nearest",
        "mip": 0,
        "bleedPixels": 0
      },
      {
        "id": "phone-64-linear",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-phone-64-linear",
        "device": "phone",
        "sizePx": 64,
        "filter": "linear",
        "mip": 0,
        "bleedPixels": 0
      },
      {
        "id": "phone-64-nearest",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-phone-64-nearest",
        "device": "phone",
        "sizePx": 64,
        "filter": "nearest",
        "mip": 0,
        "bleedPixels": 0
      },
      {
        "id": "desktop-16-linear-mip1",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-desktop-16-linear-mip1",
        "device": "desktop",
        "sizePx": 16,
        "filter": "linear",
        "mip": 1,
        "bleedPixels": 0
      },
      {
        "id": "desktop-32-linear-mip1",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-desktop-32-linear-mip1",
        "device": "desktop",
        "sizePx": 32,
        "filter": "linear",
        "mip": 1,
        "bleedPixels": 0
      },
      {
        "id": "desktop-64-linear-mip1",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-desktop-64-linear-mip1",
        "device": "desktop",
        "sizePx": 64,
        "filter": "linear",
        "mip": 1,
        "bleedPixels": 0
      },
      {
        "id": "phone-16-linear-mip1",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-phone-16-linear-mip1",
        "device": "phone",
        "sizePx": 16,
        "filter": "linear",
        "mip": 1,
        "bleedPixels": 0
      },
      {
        "id": "phone-32-linear-mip1",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-phone-32-linear-mip1",
        "device": "phone",
        "sizePx": 32,
        "filter": "linear",
        "mip": 1,
        "bleedPixels": 0
      },
      {
        "id": "phone-64-linear-mip1",
        "liveSha": "example-live-sha",
        "artifact": "sample-atlasMatrix-phone-64-linear-mip1",
        "device": "phone",
        "sizePx": 64,
        "filter": "linear",
        "mip": 1,
        "bleedPixels": 0
      }
    ],
    "frameColliders": [
      {
        "id": "rise",
        "liveSha": "example-live-sha",
        "artifact": "sample-frameColliders-rise",
        "frame": "rise",
        "collider": "shape-rise",
        "pixels": "1784b410483d11db424f5ea04e2cfe73e1eb52c94f4ad12fdb5e8a23f296e720",
        "pivotX": 8,
        "pivotY": 8,
        "sourceWidth": 32,
        "sourceHeight": 32,
        "trimX": 2,
        "trimY": 1,
        "rotated": false,
        "caller": "resolveJumpLanding",
        "boxX": 6,
        "boxY": 4,
        "boxW": 20,
        "boxH": 26
      },
      {
        "id": "settle",
        "liveSha": "example-live-sha",
        "artifact": "sample-frameColliders-settle",
        "frame": "settle",
        "collider": "shape-settle",
        "pixels": "1784b410483d11db424f5ea04e2cfe73e1eb52c94f4ad12fdb5e8a23f296e720",
        "pivotX": 10,
        "pivotY": 8,
        "sourceWidth": 32,
        "sourceHeight": 32,
        "trimX": 2,
        "trimY": 1,
        "rotated": false,
        "caller": "resolveJumpLanding",
        "boxX": 6,
        "boxY": 6,
        "boxW": 20,
        "boxH": 24
      }
    ],
    "tierSeparation": [
      {
        "id": "common-rare",
        "liveSha": "example-live-sha",
        "artifact": "sample-tierSeparation-common-rare",
        "first": "#9e9e9e",
        "second": "#2e5081",
        "drawnFirst": "#a0a0a0",
        "drawnSecond": "#305283"
      },
      {
        "id": "common-epic",
        "liveSha": "example-live-sha",
        "artifact": "sample-tierSeparation-common-epic",
        "first": "#9e9e9e",
        "second": "#f8d17e",
        "drawnFirst": "#a0a0a0",
        "drawnSecond": "#f9d280"
      },
      {
        "id": "rare-epic",
        "liveSha": "example-live-sha",
        "artifact": "sample-tierSeparation-rare-epic",
        "first": "#2e5081",
        "second": "#f8d17e",
        "drawnFirst": "#305283",
        "drawnSecond": "#f9d280"
      }
    ]
  },
  "judgements": {
    "reward-art:1": {
      "level": 4,
      "judge": "synthetic-art-reviewer",
      "evidenceIds": [
        "art-itemArt"
      ],
      "note": "Synthetic judgement: every item silhouette reads cleanly at 40 px on desktop and phone captures."
    }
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
