---
name: hud-designer-lens-engine
description: "Use before the first grade: write the HUD and Game UI Designer engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# HUD and Game UI Designer: lens engine

A full copy of the kit already has these six files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `hud-designer-lens-engine-part-2` and `hud-designer-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the six files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// HUD and Game UI Designer lens 2.2.0 for rubric gbf-09-hud-ui-designer v2.2.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"2.2.0","rubric":{"id":"gbf-09-hud-ui-designer","version":"2.2.0","hash":"sha256:97abec8f4e8a8849037404a4dd0b9c94c399998d7fbb5f34058e8fff16dc8d72","sampleFields":{"priority":["statesCaptured"],"contrast":["pairs"],"cvd":["paletteA"],"focus":["hudActions"],"touch":["targetPx"],"uiCost":["uiMs"],"retryInput":["runs"]},"releaseBlockers":[],"lines":[{"id":"information-priority:1","weight":10,"passAt":3,"evidence":"capture","name":"Captures of required game states","level4":"Essential information is visible in every state and viewport listed in the game profile.","level0":"Essential information is hidden in a capture (priority.essentialMissing > 0)."},{"id":"information-priority:2","weight":10,"passAt":3,"evidence":"static","name":"String inventory","level4":"Every player-facing string is in the string inventory with zero hard-coded UI strings, keeping copy reviewable and ready for translation.","level0":"No complete string inventory exists (strings.inventoryComplete is false)."},{"receipts":[{"name":"elementContrast","description":"Sample composited foreground and background for each element and required state. Approve the minimum separately for text, graphics and focus indicators.","fields":{"element":"text","state":"text","foreground":"color","background":"color"},"tests":[["element","==","case.element",1],["state","==","case.state",1],["ratio",">=","case.minimum",2]],"derive":{"ratio":["contrast","foreground","background"]},"axes":{"element":"profile.contrastElements","state":"profile.states"}}],"id":"readable-combat-states:1","weight":10,"passAt":3,"evidence":"capture","name":"Contrast from pack screenshots","level4":"Contrast is sampled from pack screenshots over real scenes and every pair and approved elementContrast case meets its profile minimum.","level0":"Contrast was taken from declared theme colours or a mock scene instead of real pack screenshots (contrast.source)."},{"id":"readable-combat-states:2","weight":10,"passAt":3,"evidence":"capture","name":"Colour distinction and greyscale survival","level4":"Required information survives greyscale and the tested HUD palette (cvd.paletteA) meets profile.minCvdDeltaE across simulated protan, deutan and tritan views.","level0":"Essential game state relies on colour alone and fails in greyscale (cvd.infoSurvivesGreyscale is false)."},{"receipts":[{"name":"actionBounds","description":"Record the control, navigation input (keyboard or gamepad) and navigation viewport for every approved combination in profile.navInputs and profile.navViewports. Touch targets are measured under operability:2. Capture focus return after a dialog and the final on-screen bounds.","fields":{"control":"text","input":"text","viewport":"text","left":"count","top":"count","right":"positive","bottom":"positive","viewportWidth":"positive","viewportHeight":"positive","reached":"bool","focusReturned":"bool"},"tests":[["control","==","case.control",1],["input","==","case.input",1],["viewport","==","case.viewport",1],["right",">","row.left",1],["bottom",">","row.top",1],["right","<=","row.viewportWidth",1],["bottom","<=","row.viewportHeight",1],["reached","==",true,1],["focusReturned","==",true,1]],"axes":{"control":"profile.hudControls","input":"profile.navInputs","viewport":"profile.navViewports"}}],"id":"operability:1","weight":10,"passAt":3,"evidence":"capture","name":"Focus and navigation with keyboard or gamepad","level4":"Focus stays visible and returns after dialogs; every navigation input in profile.navInputs reaches every HUD action on every viewport in profile.navViewports, and all approved actionBounds cases pass.","level0":"Focus indicator is invisible during navigation (focus.focusVisible is false)."},{"id":"operability:2","weight":10,"passAt":3,"evidence":"capture","name":"Touch targets and spacing","level4":"Every measured touch target meets profile.minTouchTarget and adjacent touch targets keep at least profile.minTouchSpacing edge-to-edge separation in the profile's declared size unit on every supported touch device.","level0":"Not emitted by this automated line; any target smaller than profile.minTouchTarget or edge-to-edge gap below profile.minTouchSpacing gives level 2."},{"id":"responsive-behaviour:1","weight":10,"passAt":3,"evidence":"capture","name":"Minimum rendered font size","level4":"Rendered font size (em box, not cap height) on both large and small layouts meets profile.minTextSize in the profile's declared size unit.","level0":"Not emitted by this automated line; failing large-layout font size gives level 1 and failing small-layout font size gives level 2."},{"id":"responsive-behaviour:2","weight":10,"passAt":3,"evidence":"capture","name":"Supported orientations and aspect ratios","level4":"No essential HUD element or action is clipped or obscured in any orientation or aspect ratio the profile lists.","level0":"An essential HUD element or action is clipped in a supported orientation or aspect ratio (orientation.clippedEssential > 0)."},{"id":"measured-ui-cost:1","weight":10,"passAt":3,"evidence":"trace","name":"UI frame cost","level4":"Measured UI p95 frame time stays within profile.uiBudgetMs across at least profile.minUiFrames frames from one busy-moment trace on the weakest supported device.","level0":"Not emitted by this single-threshold line; exceeding profile.uiBudgetMs gives level 2."},{"id":"measured-ui-cost:2","weight":10,"passAt":3,"evidence":"capture","name":"Text expansion","level4":"Layouts are tested at or above profile.pseudoLocExpansion with zero overflowing or truncated essential text.","level0":"Pseudo-localized text expansion overflows or truncates essential text (expansion.overflowingLayouts > 0)."}],"profiles":{"no-touch":{"reason":"No supported device uses touch. Select only after the owner approves it, before scoring.","weights":{"operability:1":20,"operability:2":0}},"touch-only":{"reason":"Every supported device is touch only, with no keyboard or gamepad navigation. Select only after the owner approves it, before scoring.","weights":{"operability:1":0,"operability:2":20}},"fixed-orientation":{"reason":"The game runs in one orientation and aspect ratio only. Select only after the owner approves it, before scoring.","weights":{"responsive-behaviour:1":20,"responsive-behaviour:2":0}},"single-language":{"reason":"The release ships one language, so text expansion is not tested and UI frame cost takes the UI cost and text expansion pillar's 20 points. Select only after the owner approves it, before scoring.","weights":{"measured-ui-cost:1":20,"measured-ui-cost:2":0}},"no-text":{"reason":"The game has no player-facing text, so string inventory, minimum rendered text size and text expansion do not apply. Select only after the owner approves it, before scoring.","weights":{"information-priority:1":20,"information-priority:2":0,"responsive-behaviour:1":0,"responsive-behaviour:2":20,"measured-ui-cost:1":20,"measured-ui-cost:2":0}}}},"lines":{"information-priority:1":{"kind":"computed","why":"essential information visible across the configured states and viewports","conds":[["priority.statesCaptured","covers","P.states","h"],["priority.viewports","covers","P.viewports","d"],["priority.essentialMissing","==",0,"zero"],["priority.essentialMissing",">=",0,"u"]],"neg":[{"metrics.priority.essentialMissing":2},{"metrics.priority.statesCaptured":["busiest-moment","inventory"]},{"metrics.priority.viewports":["desktop-1280"]}],"cases":[{"id":"information-priority:1#neg-essentialMissing","expect":"U","set":{"metrics.priority.essentialMissing":-1}}]},"information-priority:2":{"kind":"computed","why":"complete string inventory with no hard-coded player-facing strings","conds":[["strings.inventoryComplete","true",null,"zero"],["strings.hardcodedStrings","==",0,"d"],["strings.hardcodedStrings",">=",0,"u"]],"neg":[{"metrics.strings.inventoryComplete":false},{"metrics.strings.hardcodedStrings":7}],"areas":["string-inventory"],"cases":[{"id":"information-priority:2#neg-hardcodedStrings","expect":"U","set":{"metrics.strings.hardcodedStrings":-1}}]},"readable-combat-states:1":{"kind":"computed","why":"WCAG contrast over pack screenshots; contrast.source must be pack-screenshots","conds":[["contrast.source","==","\"pack-screenshots\"","zero"],["contrastMin(contrast.pairs)",">=","P.minContrast","d"]],"miss":"contrast.pairs","neg":[{"metrics.contrast.pairs":[["#9a9a9a","#7a7a7a"]]},{"metrics.contrast.source":"synthetic-matrix"}],"areas":["hud-accessibility"],"cases":[{"id":"elementContrast#low-contrast","expect":2,"set":{"receipts.elementContrast.0.foreground":"#222222"}},{"id":"elementContrast#wrong-element","expect":1,"set":{"receipts.elementContrast.0.element":"graphic","receipts.elementContrast.4.element":"text"}},{"id":"elementContrast#wrong-state","expect":1,"set":{"receipts.elementContrast.0.state":"fail-state","receipts.elementContrast.1.state":"busiest-moment"}}]},"readable-combat-states:2":{"kind":"computed","why":"Machado protan, deutan and tritan CVD minimum deltaE on the tested HUD palette, plus greyscale legibility","conds":[["cvdMinDeltaE(cvd.paletteA)",">=","P.minCvdDeltaE","h"],["cvd.infoSurvivesGreyscale","true",null,"zero"]],"neg":[{"metrics.cvd.paletteA":["#cc6666","#669966","#1565c0"]},{"metrics.cvd.infoSurvivesGreyscale":false}]},"operability:1":{"kind":"computed","why":"focus stays visible and returns after dialogs; every supported navigation input reaches every HUD action","conds":[["focus.focusVisible","true",null,"zero"],["focus.focusReturnsAfterDialog","true",null,"d"],["focus.navReachableActions","==","focus.hudActions","h"],["focus.navReachableActions",">=",0,"u"],["focus.navReachableActions","<=","focus.hudActions","u"]],"neg":[{"metrics.focus.focusVisible":false},{"metrics.focus.focusReturnsAfterDialog":false},{"metrics.focus.navReachableActions":1}],"areas":["hud-accessibility"],"cases":[{"id":"actionBounds#keyboard-dialog","expect":1,"set":{"receipts.actionBounds.0.focusReturned":false}},{"id":"actionBounds#outside-viewport","expect":1,"set":{"receipts.actionBounds.0.right":1400}},{"id":"actionBounds#below-viewport","expect":1,"set":{"receipts.actionBounds.0.bottom":800}},{"id":"actionBounds#inverted-x","expect":1,"set":{"receipts.actionBounds.0.left":720,"receipts.actionBounds.0.right":560}},{"id":"actionBounds#inverted-y","expect":1,"set":{"receipts.actionBounds.0.top":676,"receipts.actionBounds.0.bottom":620}},{"id":"actionBounds#unreached","expect":1,"set":{"receipts.actionBounds.0.reached":false}},{"id":"actionBounds#wrong-control","expect":1,"set":{"receipts.actionBounds.0.control":"dismiss","receipts.actionBounds.2.control":"select"}},{"id":"actionBounds#wrong-input","expect":1,"set":{"receipts.actionBounds.0.input":"pad","receipts.actionBounds.1.input":"keyboard"}},{"id":"actionBounds#wrong-viewport","expect":1,"set":{"receipts.actionBounds.0.viewport":"desktop-1920","receipts.actionBounds.4.viewport":"desktop-1280"}},{"id":"operability:1#neg-reachable","expect":"U","set":{"metrics.focus.navReachableActions":-1}},{"id":"operability:1#reachable-gt-total","expect":"U","set":{"metrics.focus.navReachableActions":3}}]},"operability:2":{"kind":"computed","why":"every touch target meets the agreed size and edge-to-edge spacing in the profile","conds":[["min(touch.targetPx)",">=","P.minTouchTarget","d"],["touch.minSpacing",">=","P.minTouchSpacing","d"],["min(touch.targetPx)",">",0,"u"],["P.minTouchSpacing",">=",0,"u"],["P.sizeUnit","in","[\"dp\",\"pt\",\"px\"]","u"]],"neg":[{"metrics.touch.targetPx":[48,30,44]},{"metrics.touch.minSpacing":4}],"cases":[{"id":"operability:2#zero-target","expect":"U","set":{"metrics.touch.targetPx":[48,0,44]}},{"id":"operability:2#neg-spacing-budget","expect":"U","set":{"profile.minTouchSpacing":-1}},{"id":"operability:2#bad-sizeUnit","expect":"U","set":{"profile.sizeUnit":"cm"}}]},"responsive-behaviour:1":{"kind":"computed","why":"no rendered font size (em box) falls below the profile floor on large or small layouts","conds":[["text.minSizeLargeViewport",">=","P.minTextSize","h"],["text.minSizeSmallViewport",">=","P.minTextSize","d"],["text.minSizeLargeViewport",">",0,"u"],["text.minSizeSmallViewport",">",0,"u"],["P.sizeUnit","in","[\"dp\",\"pt\",\"px\"]","u"]],"neg":[{"metrics.text.minSizeLargeViewport":10},{"metrics.text.minSizeSmallViewport":10}],"cases":[{"id":"responsive-behaviour:1#zero-large-text","expect":"U","set":{"metrics.text.minSizeLargeViewport":0}},{"id":"responsive-behaviour:1#zero-small-text","expect":"U","set":{"metrics.text.minSizeSmallViewport":0}},{"id":"responsive-behaviour:1#bad-sizeUnit","expect":"U","set":{"profile.sizeUnit":"cm"}}]},"responsive-behaviour:2":{"kind":"computed","why":"no clipped or obscured essential action in any supported orientation or aspect ratio","conds":[["orientation.clippedEssential","==",0,"zero"],["orientation.obscuredEssential","==",0,"d"],["orientation.clippedEssential",">=",0,"u"],["orientation.obscuredEssential",">=",0,"u"]],"neg":[{"metrics.orientation.clippedEssential":1},{"metrics.orientation.obscuredEssential":1}],"cases":[{"id":"responsive-behaviour:2#neg-clipped","expect":"U","set":{"metrics.orientation.clippedEssential":-1}},{"id":"responsive-behaviour:2#neg-obscured","expect":"U","set":{"metrics.orientation.obscuredEssential":-1}}]},"measured-ui-cost:1":{"kind":"computed","why":"UI p95 frame time stays within the profile allocation across at least profile.minUiFrames frames","conds":[["p95(uiCost.uiMs)","<=","P.uiBudgetMs","d"],["min(uiCost.uiMs)",">=",0,"u"],["len(uiCost.uiMs)",">=","P.minUiFrames","u"],["P.minUiFrames",">=",1,"u"]],"neg":[{"metrics.uiCost.uiMs":[1.5,1.6,1.7,1.8,1.9,2,2,2.1,2.1,2.2,2.2,2.3,2.3,2.4,2.5,2.6,2.8,3,3.1,3.3]}],"cases":[{"id":"measured-ui-cost:1#neg-uiMs","expect":"U","set":{"metrics.uiCost.uiMs":[-0.5,0.8,1.1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]}},{"id":"measured-ui-cost:1#too-few-frames","expect":"U","set":{"metrics.uiCost.uiMs":[0.6,0.8,1.1,1.3,1.5]}},{"id":"measured-ui-cost:1#zero-min-frames","expect":"U","set":{"profile.minUiFrames":0}}]},"measured-ui-cost:2":{"kind":"computed","why":"layouts survive pseudo-localized text expansion","conds":[["expansion.factorTested",">=","P.pseudoLocExpansion","d"],["expansion.overflowingLayouts","==",0,"zero"],["expansion.factorTested",">",0,"u"],["expansion.overflowingLayouts",">=",0,"u"]],"neg":[{"metrics.expansion.factorTested":1.1},{"metrics.expansion.overflowingLayouts":3}],"cases":[{"id":"measured-ui-cost:2#zero-factor","expect":"U","set":{"metrics.expansion.factorTested":0}},{"id":"measured-ui-cost:2#neg-overflow","expect":"U","set":{"metrics.expansion.overflowingLayouts":-1}}]}},"checks":{"hud-chrome-coverage":{"areas":["hud-clarity"],"why":"HUD coverage stays within the approved viewport budget","conds":[["hudChrome.screenCoverPctMaxDuringPlay","<=","P.maxHudCoverPct","d"],["hudChrome.screenCoverPctMaxDuringPlay",">=",0,"u"],["hudChrome.screenCoverPctMaxDuringPlay","<=",100,"u"]],"neg":[{"metrics.hudChrome.screenCoverPctMaxDuringPlay":31}]},"hud-hierarchy":{"areas":["hud-clarity"],"why":"timed glance test confirms players spot the primary HUD items first","conds":[["hierarchy.glancePassRate",">=","P.minGlancePassRate","d"],["hierarchy.glancePassRate",">=",0,"u"],["hierarchy.glancePassRate","<=",1,"u"]],"neg":[{"metrics.hierarchy.glancePassRate":0.55}]},"optional-retry":{"kind":"computed","areas":["navigation"],"why":"For projects with a retry action, compare a no-input capture and one explicit retry gesture.","conds":[["retryInput.withoutGesture","==",0,"h"],["retryInput.afterGesture","==",1,"h"],["retryInput.withoutGesture",">=",0,"u"],["retryInput.afterGesture",">=",0,"u"]],"neg":[{"metrics.retryInput.withoutGesture":1},{"metrics.retryInput.afterGesture":2}]},"secondary-palette-cvd":{"areas":["hud-accessibility"],"why":"For projects with a second or alternate HUD palette, verify Machado CVD minimum deltaE on cvd.paletteB","conds":[["cvdMinDeltaE(cvd.paletteB)",">=","P.minCvdDeltaE","d"]],"neg":[{"metrics.cvd.paletteB":["#cc6666","#669966","#3949ab"]}]}}};
cli(LENS, import.meta.url);
```

## fixtures/good-pack.json (synthetic)

```json
{
 "packId": "example-09-pack",
 "status": "VALID",
 "gitSha": "example-git-sha",
 "liveSha": "example-live-sha",
 "synthetic": true,
 "note": "Synthetic worked example for engine tests and onboarding. Models a cross-platform game with keyboard and gamepad on desktop (1280x720 and 1920x1080) and touch on phone. Text, orientation and expansion record measuredCases: 16 across all 4 states x 4 viewports. Not a measurement of any game; replace every value with data from your own evidence pack.",
 "profile": {
  "viewports": [
   "desktop-1280",
   "desktop-1920",
   "phone-portrait",
   "phone-landscape"
  ],
  "states": [
   "busiest-moment",
   "fail-state",
   "inventory",
   "results"
  ],
  "sizeUnit": "dp",
  "referenceHeightPx": 720,
  "minContrast": 4.5,
  "minCvdDeltaE": 12,
  "minTouchTarget": 44,
  "minTouchSpacing": 8,
  "minTextSize": 14,
  "uiBudgetMs": 2,
  "minUiFrames": 20,
  "pseudoLocExpansion": 1.4,
  "maxHudCoverPct": 20,
  "minGlancePassRate": 0.85,
  "cases": {
   "elementContrast": [
    {
     "id": "text-0",
     "element": "text",
     "state": "busiest-moment",
     "minimum": 4.5
    },
    {
     "id": "text-1",
     "element": "text",
     "state": "fail-state",
     "minimum": 4.5
    },
    {
     "id": "text-2",
     "element": "text",
     "state": "inventory",
     "minimum": 4.5
    },
    {
     "id": "text-3",
     "element": "text",
     "state": "results",
     "minimum": 4.5
    },
    {
     "id": "graphic-0",
     "element": "graphic",
     "state": "busiest-moment",
     "minimum": 3
    },
    {
     "id": "graphic-1",
     "element": "graphic",
     "state": "fail-state",
     "minimum": 3
    },
    {
     "id": "graphic-2",
     "element": "graphic",
     "state": "inventory",
     "minimum": 3
    },
    {
     "id": "graphic-3",
     "element": "graphic",
     "state": "results",
     "minimum": 3
    },
    {
     "id": "focus-0",
     "element": "focus",
     "state": "busiest-moment",
     "minimum": 3
    },
    {
     "id": "focus-1",
     "element": "focus",
     "state": "fail-state",
     "minimum": 3
    },
    {
     "id": "focus-2",
     "element": "focus",
     "state": "inventory",
     "minimum": 3
    },
    {
     "id": "focus-3",
     "element": "focus",
     "state": "results",
     "minimum": 3
    }
   ],
   "actionBounds": [
    {
     "id": "keyboard-select-desktop-1280",
     "control": "select",
     "input": "keyboard",
     "viewport": "desktop-1280"
    },
    {
     "id": "pad-select-desktop-1280",
     "control": "select",
     "input": "pad",
     "viewport": "desktop-1280"
    },
    {
     "id": "keyboard-dismiss-desktop-1280",
     "control": "dismiss",
     "input": "keyboard",
     "viewport": "desktop-1280"
    },
    {
     "id": "pad-dismiss-desktop-1280",
     "control": "dismiss",
     "input": "pad",
     "viewport": "desktop-1280"
    },
    {
     "id": "keyboard-select-desktop-1920",
     "control": "select",
     "input": "keyboard",
     "viewport": "desktop-1920"
    },
    {
     "id": "pad-select-desktop-1920",
     "control": "select",
     "input": "pad",
     "viewport": "desktop-1920"
    },
    {
     "id": "keyboard-dismiss-desktop-1920",
     "control": "dismiss",
     "input": "keyboard",
     "viewport": "desktop-1920"
    },
    {
     "id": "pad-dismiss-desktop-1920",
     "control": "dismiss",
     "input": "pad",
     "viewport": "desktop-1920"
    }
   ]
  },
  "contrastElements": [
   "text",
   "graphic",
   "focus"
  ],
  "hudControls": [
   "select",
   "dismiss"
  ],
  "navInputs": [
   "keyboard",
   "pad"
  ],
  "navViewports": [
   "desktop-1280",
   "desktop-1920"
  ]
 },
 "artifacts": [
  {
   "id": "art-priority",
   "kind": "capture",
   "path": "captures/priority.json",
   "sha256": null
  },
  {
   "id": "art-strings",
   "kind": "static",
   "path": "static/strings.json",
   "sha256": null
  },
  {
   "id": "art-contrast",
   "kind": "capture",
   "path": "captures/contrast.json",
   "sha256": null
  },
  {
   "id": "art-cvd",
   "kind": "capture",
   "path": "captures/cvd.json",
   "sha256": null
  },
  {
   "id": "art-focus",
   "kind": "capture",
   "path": "captures/focus.json",
   "sha256": null
  },
  {
   "id": "art-touch",
   "kind": "capture",
   "path": "captures/touch.json",
   "sha256": null
  },
  {
   "id": "art-text",
   "kind": "capture",
   "path": "captures/text.json",
   "sha256": null
  },
  {
   "id": "art-orientation",
   "kind": "capture",
   "path": "captures/orientation.json",
   "sha256": null
  },
  {
   "id": "art-uiCost",
   "kind": "trace",
   "path": "traces/uiCost.json",
   "sha256": null
  },
  {
   "id": "art-expansion",
   "kind": "capture",
   "path": "captures/expansion.json",
   "sha256": null
  },
  {
   "id": "art-hudChrome",
   "kind": "capture",
   "path": "captures/hudChrome.json",
   "sha256": null
  },
  {
   "id": "art-hierarchy",
   "kind": "capture",
   "path": "captures/hierarchy.json",
   "sha256": null
  },
  {
   "id": "sample-elementContrast-text-0",
   "kind": "capture",
   "path": "receipts/elementContrast/text-0.json",
   "sha256": null
  },
  {
   "id": "sample-elementContrast-text-1",
   "kind": "capture",
   "path": "receipts/elementContrast/text-1.json",
   "sha256": null
  },
  {
   "id": "sample-elementContrast-text-2",
   "kind": "capture",
   "path": "receipts/elementContrast/text-2.json",
   "sha256": null
  },
  {
   "id": "sample-elementContrast-text-3",
   "kind": "capture",
   "path": "receipts/elementContrast/text-3.json",
   "sha256": null
  },
  {
   "id": "sample-elementContrast-graphic-0",
   "kind": "capture",
   "path": "receipts/elementContrast/graphic-0.json",
   "sha256": null
  },
  {
   "id": "sample-elementContrast-graphic-1",
   "kind": "capture",
   "path": "receipts/elementContrast/graphic-1.json",
   "sha256": null
  },
  {
   "id": "sample-elementContrast-graphic-2",
   "kind": "capture",
   "path": "receipts/elementContrast/graphic-2.json",
   "sha256": null
  },
  {
   "id": "sample-elementContrast-graphic-3",
   "kind": "capture",
   "path": "receipts/elementContrast/graphic-3.json",
   "sha256": null
  },
  {
   "id": "sample-elementContrast-focus-0",
   "kind": "capture",
   "path": "receipts/elementContrast/focus-0.json",
   "sha256": null
  },
  {
   "id": "sample-elementContrast-focus-1",
   "kind": "capture",
   "path": "receipts/elementContrast/focus-1.json",
   "sha256": null
  },
  {
   "id": "sample-elementContrast-focus-2",
   "kind": "capture",
   "path": "receipts/elementContrast/focus-2.json",
   "sha256": null
  },
  {
   "id": "sample-elementContrast-focus-3",
   "kind": "capture",
   "path": "receipts/elementContrast/focus-3.json",
   "sha256": null
  },
  {
   "id": "sample-actionBounds-keyboard-select-desktop-1280",
   "kind": "capture",
   "path": "receipts/actionBounds/keyboard-select-desktop-1280.json",
   "sha256": null
  },
  {
   "id": "sample-actionBounds-pad-select-desktop-1280",
   "kind": "capture",
   "path": "receipts/actionBounds/pad-select-desktop-1280.json",
   "sha256": null
  },
  {
   "id": "sample-actionBounds-keyboard-dismiss-desktop-1280",
   "kind": "capture",
   "path": "receipts/actionBounds/keyboard-dismiss-desktop-1280.json",
   "sha256": null
  },
  {
   "id": "sample-actionBounds-pad-dismiss-desktop-1280",
   "kind": "capture",
   "path": "receipts/actionBounds/pad-dismiss-desktop-1280.json",
   "sha256": null
  },
  {
   "id": "sample-actionBounds-keyboard-select-desktop-1920",
   "kind": "capture",
   "path": "receipts/actionBounds/keyboard-select-desktop-1920.json",
   "sha256": null
  },
  {
   "id": "sample-actionBounds-pad-select-desktop-1920",
   "kind": "capture",
   "path": "receipts/actionBounds/pad-select-desktop-1920.json",
   "sha256": null
  },
  {
   "id": "sample-actionBounds-keyboard-dismiss-desktop-1920",
   "kind": "capture",
   "path": "receipts/actionBounds/keyboard-dismiss-desktop-1920.json",
   "sha256": null
  },
  {
   "id": "sample-actionBounds-pad-dismiss-desktop-1920",
   "kind": "capture",
   "path": "receipts/actionBounds/pad-dismiss-desktop-1920.json",
   "sha256": null
  }
 ],
 "metrics": {
  "priority": {
   "artifact": "art-priority",
   "statesCaptured": [
    "busiest-moment",
    "fail-state",
    "inventory",
    "results"
   ],
   "viewports": [
    "desktop-1280",
    "desktop-1920",
    "phone-portrait",
    "phone-landscape"
   ],
   "essentialMissing": 0
  },
  "strings": {
   "artifact": "art-strings",
   "inventoryComplete": true,
   "hardcodedStrings": 0,
   "measuredCases": 4
  },
  "contrast": {
   "artifact": "art-contrast",
   "source": "pack-screenshots",
   "pairs": [
    [
     "#ffffff",
     "#1b2330"
    ],
    [
     "#ffe3e3",
     "#2b1d22"
    ],
    [
     "#f4f1e8",
     "#20262e"
    ],
    [
     "#e8f1ff",
     "#2a3b52"
    ]
   ]
  },
  "cvd": {
   "artifact": "art-cvd",
   "paletteA": [
    "#9e9e9e",
    "#2e7d32",
    "#1565c0",
    "#6a1b9a",
    "#ff8f00"
   ],
   "paletteB": [
    "#bdbdbd",
    "#00897b",
    "#3949ab",
    "#d81b60",
    "#fdd835"
   ],
   "infoSurvivesGreyscale": true
  },
  "focus": {
   "artifact": "art-focus",
   "focusVisible": true,
   "focusReturnsAfterDialog": true,
   "navReachableActions": 2,
   "hudActions": 2
  },
  "touch": {
   "artifact": "art-touch",
   "targetPx": [
    48,
    52,
    44,
    60,
    46
   ],
   "minSpacing": 10
  },
  "text": {
   "artifact": "art-text",
   "minSizeLargeViewport": 14,
   "minSizeSmallViewport": 14.5,
   "measuredCases": 16
  },
  "orientation": {
   "artifact": "art-orientation",
   "clippedEssential": 0,
   "obscuredEssential": 0,
   "measuredCases": 16
  },
  "uiCost": {
   "artifact": "art-uiCost",
   "uiMs": [
    0.6,
    0.7,
    0.8,
    0.9,
    1.0,
    1.0,
    1.1,
    1.1,
    1.2,
    1.2,
    1.2,
    1.3,
    1.3,
    1.3,
    1.4,
    1.4,
    1.4,
    1.5,
    1.6,
    1.8
   ]
  },
  "expansion": {
   "artifact": "art-expansion",
   "factorTested": 1.4,
   "overflowingLayouts": 0,
   "measuredCases": 16
  },
  "hudChrome": {
   "artifact": "art-hudChrome",
   "screenCoverPctMaxDuringPlay": 14,
   "measuredCases": 4
  },
  "hierarchy": {
   "artifact": "art-hierarchy",
   "glancePassRate": 0.92,
   "measuredCases": 12
  },
  "retryInput": {
   "artifact": "art-focus",
   "runs": 2,
   "withoutGesture": 0,
   "afterGesture": 1
  }
 },
 "receipts": {
  "elementContrast": [
   {
    "id": "text-0",
    "liveSha": "example-live-sha",
    "artifact": "sample-elementContrast-text-0",
    "element": "text",
    "state": "busiest-moment",
    "foreground": "#ffffff",
    "background": "#1b2330"
   },
   {
    "id": "text-1",
    "liveSha": "example-live-sha",
    "artifact": "sample-elementContrast-text-1",
    "element": "text",
    "state": "fail-state",
    "foreground": "#ffe3e3",
    "background": "#2b1d22"
   },
   {
    "id": "text-2",
    "liveSha": "example-live-sha",
    "artifact": "sample-elementContrast-text-2",
    "element": "text",
    "state": "inventory",
    "foreground": "#f4f1e8",
    "background": "#20262e"
   },
   {
    "id": "text-3",
    "liveSha": "example-live-sha",
    "artifact": "sample-elementContrast-text-3",
    "element": "text",
    "state": "results",
    "foreground": "#e8f1ff",
    "background": "#2a3b52"
   },
   {
    "id": "graphic-0",
    "liveSha": "example-live-sha",
    "artifact": "sample-elementContrast-graphic-0",
    "element": "graphic",
    "state": "busiest-moment",
    "foreground": "#ffd84d",
    "background": "#1b2330"
   },
   {
    "id": "graphic-1",
    "liveSha": "example-live-sha",
    "artifact": "sample-elementContrast-graphic-1",
    "element": "graphic",
    "state": "fail-state",
    "foreground": "#ff8a7a",
    "background": "#2b1d22"
   },
   {
    "id": "graphic-2",
    "liveSha": "example-live-sha",
    "artifact": "sample-elementContrast-graphic-2",
    "element": "graphic",
    "state": "inventory",
    "foreground": "#8fd3a8",
    "background": "#20262e"
   },
   {
    "id": "graphic-3",
    "liveSha": "example-live-sha",
    "artifact": "sample-elementContrast-graphic-3",
    "element": "graphic",
    "state": "results",
    "foreground": "#ffd84d",
    "background": "#2a3b52"
   },
   {
    "id": "focus-0",
    "liveSha": "example-live-sha",
    "artifact": "sample-elementContrast-focus-0",
    "element": "focus",
    "state": "busiest-moment",
    "foreground": "#7fd4ff",
    "background": "#1b2330"
   },
   {
    "id": "focus-1",
    "liveSha": "example-live-sha",
    "artifact": "sample-elementContrast-focus-1",
    "element": "focus",
    "state": "fail-state",
    "foreground": "#7fd4ff",
    "background": "#2b1d22"
   },
   {
    "id": "focus-2",
    "liveSha": "example-live-sha",
    "artifact": "sample-elementContrast-focus-2",
    "element": "focus",
    "state": "inventory",
    "foreground": "#7fd4ff",
    "background": "#20262e"
   },
   {
    "id": "focus-3",
    "liveSha": "example-live-sha",
    "artifact": "sample-elementContrast-focus-3",
    "element": "focus",
    "state": "results",
    "foreground": "#9fe0ff",
    "background": "#2a3b52"
   }
  ],
  "actionBounds": [
   {
    "id": "keyboard-select-desktop-1280",
    "liveSha": "example-live-sha",
    "artifact": "sample-actionBounds-keyboard-select-desktop-1280",
    "control": "select",
    "input": "keyboard",
    "viewport": "desktop-1280",
    "left": 560,
    "top": 620,
    "right": 720,
    "bottom": 676,
    "viewportWidth": 1280,
    "viewportHeight": 720,
    "reached": true,
    "focusReturned": true
   },
   {
    "id": "pad-select-desktop-1280",
    "liveSha": "example-live-sha",
    "artifact": "sample-actionBounds-pad-select-desktop-1280",
    "control": "select",
    "input": "pad",
    "viewport": "desktop-1280",
    "left": 560,
    "top": 620,
    "right": 720,
    "bottom": 676,
    "viewportWidth": 1280,
    "viewportHeight": 720,
    "reached": true,
    "focusReturned": true
   },
   {
    "id": "keyboard-dismiss-desktop-1280",
    "liveSha": "example-live-sha",
    "artifact": "sample-actionBounds-keyboard-dismiss-desktop-1280",
    "control": "dismiss",
    "input": "keyboard",
    "viewport": "desktop-1280",
    "left": 1200,
    "top": 16,
    "right": 1256,
    "bottom": 72,
    "viewportWidth": 1280,
    "viewportHeight": 720,
    "reached": true,
    "focusReturned": true
   },
   {
    "id": "pad-dismiss-desktop-1280",
    "liveSha": "example-live-sha",
    "artifact": "sample-actionBounds-pad-dismiss-desktop-1280",
    "control": "dismiss",
    "input": "pad",
    "viewport": "desktop-1280",
    "left": 1200,
    "top": 16,
    "right": 1256,
    "bottom": 72,
    "viewportWidth": 1280,
    "viewportHeight": 720,
    "reached": true,
    "focusReturned": true
   },
   {
    "id": "keyboard-select-desktop-1920",
    "liveSha": "example-live-sha",
    "artifact": "sample-actionBounds-keyboard-select-desktop-1920",
    "control": "select",
    "input": "keyboard",
    "viewport": "desktop-1920",
    "left": 840,
    "top": 930,
    "right": 1080,
    "bottom": 1014,
    "viewportWidth": 1920,
    "viewportHeight": 1080,
    "reached": true,
    "focusReturned": true
   },
   {
    "id": "pad-select-desktop-1920",
    "liveSha": "example-live-sha",
    "artifact": "sample-actionBounds-pad-select-desktop-1920",
    "control": "select",
    "input": "pad",
    "viewport": "desktop-1920",
    "left": 840,
    "top": 930,
    "right": 1080,
    "bottom": 1014,
    "viewportWidth": 1920,
    "viewportHeight": 1080,
    "reached": true,
    "focusReturned": true
   },
   {
    "id": "keyboard-dismiss-desktop-1920",
    "liveSha": "example-live-sha",
    "artifact": "sample-actionBounds-keyboard-dismiss-desktop-1920",
    "control": "dismiss",
    "input": "keyboard",
    "viewport": "desktop-1920",
    "left": 1800,
    "top": 24,
    "right": 1884,
    "bottom": 108,
    "viewportWidth": 1920,
    "viewportHeight": 1080,
    "reached": true,
    "focusReturned": true
   },
   {
    "id": "pad-dismiss-desktop-1920",
    "liveSha": "example-live-sha",
    "artifact": "sample-actionBounds-pad-dismiss-desktop-1920",
    "control": "dismiss",
    "input": "pad",
    "viewport": "desktop-1920",
    "left": 1800,
    "top": 24,
    "right": 1884,
    "bottom": 108,
    "viewportWidth": 1920,
    "viewportHeight": 1080,
    "reached": true,
    "focusReturned": true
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
