---
name: access-input-localization-lens-engine
description: "Use before the first grade: write the Game Accessibility, Controls and Localization QA engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Accessibility, Controls and Localization QA: lens engine

A full copy of the kit already has these six files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `access-input-localization-lens-engine-part-2` and `access-input-localization-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the six files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Game Accessibility, Controls and Localization QA lens 1.6.0 for rubric gbf-21-access-input-localization v1.6.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.6.0","rubric":{"id":"gbf-21-access-input-localization","version":"1.6.0","hash":"sha256:5a3878a59911b48677030969dc0a538ba09f6ae8c836cdeabde7133aaa81d3d2","sampleFields":{"journey":["devicesTested"],"text":["pairs","largePairs"],"colour":["palette"],"captions":["requiredCues"],"motion":["measuredCases"]},"releaseBlockers":[{"id":"flash-safety","line":"motion-and-flash-comfort:2","condition":["flash.maxFlashesPerSecond","<=","P.maxFlashesPerSecond"],"reason":"Flashing above the approved safety limit blocks release.","fixture":{"metrics.flash.maxFlashesPerSecond":5},"evidence":"capture"},{"id":"luminance-flash-safety","line":"motion-and-flash-comfort:2","condition":["flashesPerSecondMax(flash.luminanceSeries,flash.fps)","<=","P.maxFlashesPerSecond"],"reason":"Captured luminance transitions above the approved safety limit block release.","fixture":{"metrics.flash.luminanceSeries":[0.1,0.6,0.1,0.6,0.1,0.6,0.1,0.6,0.1,0.6]},"evidence":"capture"},{"id":"red-flash-safety","line":"motion-and-flash-comfort:2","condition":["flash.redFlashesPerSecond","<=","P.maxRedFlashesPerSecond"],"reason":"Saturated-red flashing above the approved safety limit blocks release.","fixture":{"metrics.flash.redFlashesPerSecond":4},"evidence":"capture"}],"lines":[{"id":"input:1","weight":10,"passAt":3,"evidence":"capture","name":"Required tasks across supported inputs","level4":"Captures show every required task in profile.journeyTasks tested and completed on every supported device in profile.devices.","level0":"A tested input device in profile.devices fails the required journey, or a required device-task pair is missing from passedByDevice."},{"receipts":[{"name":"navigationRecovery","description":"Run each approved task and device through remapping, disconnect recovery (pass or na per case, for example na on built-in touch screens) and focus restoration.","fields":{"device":"text","task":"text","remapped":"text","recovered":"text","focusRestored":"bool"},"tests":[["device","==","case.device",1],["task","==","case.task",1],["remapped","==","case.expectRemapped",1],["recovered","==","case.expectRecovered",1],["focusRestored","==",true,1]],"axes":{"device":"profile.devices","task":"profile.journeyTasks"}}],"id":"input:2","weight":10,"passAt":3,"evidence":"capture","name":"Remapping, prompts and device switching","level4":"Remapping works, prompts switch with the device, disconnects and focus recover, and every approved navigationRecovery case passes.","level0":"Controller or device disconnect does not recover safely."},{"id":"readability:1","weight":10,"passAt":3,"evidence":"capture","name":"Text size and contrast over real scenes","level4":"Captured text sizes and rendered contrast over real scenes meet profile.minTextPx, profile.minContrast (normal text) and profile.minContrastLarge (large text).","level0":"Smallest captured text falls below profile.minTextPx over real scenes."},{"id":"readability:2","weight":10,"passAt":3,"evidence":"capture","name":"Meaning without colour","level4":"Essential states stay distinguishable under colour-vision simulation (at or above profile.minCvdDeltaE) and carry shape, label or pattern backups.","level0":"Essential gameplay or UI meaning relies on colour alone without a shape, label, pattern or sound backup."},{"receipts":[{"name":"cueMatches","description":"Compare each required event and caption identity, measure onset delay, and verify caption size, backing plate and speaker label.","fields":{"event":"text","caption":"text","eventMs":"count","captionMs":"count","textPx":"positive","backgroundPlate":"bool","speakerLabelled":"bool"},"tests":[["event","==","case.event",1],["caption","==","case.caption",0],["offsetMs","<=","profile.maxCaptionOffsetMs",2],["textPx",">=","profile.minCaptionPx",2],["backgroundPlate","==",true,2],["speakerLabelled","==",true,2]],"derive":{"offsetMs":["absdiff","eventMs","captionMs"]},"population":"metrics.captions.requiredCues"}],"id":"captions-and-assistive-info:1","weight":10,"passAt":3,"evidence":"trace","name":"Caption event log","level4":"Every required sound cue has a matching on-time, legible caption (size, backing plate, speaker label) and all approved cueMatches cases pass.","level0":"An observed cue is paired with the wrong caption, or fewer required cues are captioned than captions.requiredCues."},{"receipts":[{"name":"menuChecks","description":"Operate each approved menu with every supported input device in profile.devices and confirm every control is reachable.","fields":{"menu":"text","device":"text","reachable":"bool"},"tests":[["menu","==","case.menu",1],["device","==","case.device",1],["reachable","==",true,0]],"axes":{"menu":"profile.menus","device":"profile.devices"}},{"name":"errorChecks","description":"Review each approved error state and confirm the message states both what went wrong and what to do next.","fields":{"errorId":"text","saysWhat":"bool","saysNext":"bool"},"tests":[["errorId","==","case.errorId",1],["saysWhat","==",true,2],["saysNext","==",true,2]]}],"id":"captions-and-assistive-info:2","weight":10,"passAt":3,"evidence":"capture","name":"Menus and error messages","level4":"Every menu is navigable with every supported input device, error messages clearly explain what happened and what to do next, and all approved menuChecks and errorChecks cases pass.","level0":"A menu cannot be operated with one of the supported input devices, or an approved menuChecks receipt records reachable false."},{"receipts":[{"name":"motionPairs","description":"Pair normal and reduced recordings of the same scenario and device. Compare the promised effect with its approved limit.","fields":{"scenario":"text","normalDevice":"text","reducedDevice":"text","normalScenario":"text","reducedArtifact":"artifact:capture","normalAmplitude":"number","reducedAmplitude":"number"},"tests":[["scenario","==","case.scenario",1],["normalDevice","==","case.device",1],["reducedDevice","==","row.normalDevice",1],["normalScenario","==","row.scenario",1],["reducedAmplitude","<","row.normalAmplitude",2],["reducedAmplitude","<=","case.maxAmplitude",2]],"axes":{"normalDevice":"profile.devices","scenario":"profile.motionScenarios"}}],"id":"motion-and-flash-comfort:1","weight":10,"passAt":3,"evidence":"capture","name":"Reduced motion respected everywhere","level4":"Every motion scenario in profile.motionScenarios has a promised reduction that applies in paired captures and all motionPairs cases pass.","level0":"One or more promised motion reductions fail to apply in paired captures."},{"id":"motion-and-flash-comfort:2","weight":10,"passAt":3,"evidence":"capture","name":"Flash safety and hold/toggle alternatives","level4":"Peak general flash rate and captured luminance series (measured over the whole frame or qualifying flash area per the safety guideline) stay within profile.maxFlashesPerSecond, saturated-red flashing stays within profile.maxRedFlashesPerSecond, and hold/toggle alternatives exist.","level0":"General luminance flashing (maxFlashesPerSecond or luminanceSeries at fps, measured over the whole frame or qualifying flash area per the safety guideline) exceeds profile.maxFlashesPerSecond, or saturated-red flashing (redFlashesPerSecond) exceeds profile.maxRedFlashesPerSecond; blocks release under every profile."},{"receipts":[{"name":"stringGuard","description":"Retain the build guard output for the planted hard-coded string. An executed guard accepting the string limits the complete inventory to level 3.","fields":{"planted":"text","rejected":"bool","guardOutput":"artifact:static"},"tests":[["rejected","==",true,3]]}],"id":"localization-readiness:1","weight":10,"passAt":3,"evidence":"static","name":"String inventory","level4":"Complete string inventory with hard-coded strings listed and a recorded build guard run rejecting a planted hard-coded string.","level0":"No complete string inventory exists for player-facing text."},{"receipts":[{"name":"localeCaptures","description":"Record essential-string truncation, glyph misses, pseudo-locale expansion ratio, RTL/bidi layout status and font for each approved locale and viewport.","fields":{"locale":"text","viewport":"text","font":"text","expansionRatio":"number","rtlLayoutOk":"bool","truncations":"count","missingGlyphs":"count"},"tests":[["locale","==","case.locale",1],["viewport","==","case.viewport",1],["expansionRatio",">=","case.minExpansion",2],["rtlLayoutOk","==",true,2],["truncations","==",0,0],["missingGlyphs","==",0,2]],"axes":{"locale":"profile.reviewLocales","viewport":"profile.localeViewports"}}],"id":"localization-readiness:2","weight":10,"passAt":3,"evidence":"capture","name":"Locale tests (N/A under the single-language profile)","level4":"Pseudo-locale and supported-locale captures pass with zero truncations or missing glyphs; N/A under the single-language profile.","level0":"Essential text is truncated in a supported or pseudo-locale capture (locale.truncations > 0 or a localeCaptures receipt records truncations > 0)."}],"profiles":{"single-language":{"reason":"For a single-language release, score the string inventory. Use the default profile when additional locales enter scope.","weights":{"localization-readiness:1":20,"localization-readiness:2":0}},"single-input":{"reason":"The game supports one input method, so there is nothing to remap or switch. Select only after the owner approves it, before scoring.","weights":{"input:1":20,"input:2":0}},"no-information-sound":{"reason":"No sound in the game carries information the player needs; owner approves this before scoring so captions-and-assistive-info:2 takes the pillar points.","weights":{"captions-and-assistive-info:1":0,"captions-and-assistive-info:2":20}},"no-motion-effects":{"reason":"The game has no camera shake, pans, zooms or motion effects needing reduced motion; owner approves this before scoring. Flash safety still applies and blocks release.","weights":{"motion-and-flash-comfort:1":0,"motion-and-flash-comfort:2":20}}}},"lines":{"input:1":{"kind":"computed","areas":["input","input-devices"],"why":"configured tasks pass on every supported input device; untested devices or tasks read U","conds":[["journey.devicesTested","covers","P.devices","u"],["journey.tasksTested","covers","P.journeyTasks","u"],["journey.devicesTested","covers","journey.devicesPassed","u"],["journey.tasksTested","covers","journey.tasksPassed","u"],["journey.devicesPassed","covers","P.devices","zero"],["journey.tasksPassed","covers","P.journeyTasks","d"],["coversTasks(journey.passedByDevice,P.devices,P.journeyTasks)","true",null,"zero"]],"neg":[{"metrics.journey.devicesPassed":["keyboard-mouse"]},{"metrics.journey.tasksPassed":["title-screen"]},{"metrics.journey.passedByDevice":[{"device":"gamepad","task":"title-screen"},{"device":"gamepad","task":"core-play"},{"device":"gamepad","task":"results"},{"device":"gamepad","task":"play-again"},{"device":"touch","task":"title-screen"},{"device":"touch","task":"core-play"},{"device":"touch","task":"results"},{"device":"touch","task":"play-again"},{"device":"keyboard-mouse","task":"title-screen"},{"device":"keyboard-mouse","task":"core-play"},{"device":"keyboard-mouse","task":"results"}]}],"cases":[{"id":"journey#untested-device","expect":"U","set":{"metrics.journey.devicesTested":["gamepad","keyboard-mouse"],"metrics.journey.devicesPassed":["gamepad","keyboard-mouse"]}},{"id":"journey#untested-task","expect":"U","set":{"metrics.journey.tasksTested":["title-screen","core-play","results"],"metrics.journey.tasksPassed":["title-screen","core-play","results"]}},{"id":"journey#passed-not-tested-device","expect":"U","set":{"metrics.journey.devicesPassed":["gamepad","touch","keyboard-mouse","untested-pad"]}},{"id":"journey#passed-not-tested-task","expect":"U","set":{"metrics.journey.tasksPassed":["title-screen","core-play","results","play-again","untested-task"]}},{"id":"journey#failed-device-zero","expect":0,"set":{"metrics.journey.devicesPassed":["keyboard-mouse"]}},{"id":"journey#failed-pair-zero","expect":0,"set":{"metrics.journey.passedByDevice":[{"device":"gamepad","task":"title-screen"},{"device":"gamepad","task":"core-play"},{"device":"gamepad","task":"results"},{"device":"gamepad","task":"play-again"},{"device":"touch","task":"title-screen"},{"device":"touch","task":"core-play"},{"device":"touch","task":"results"},{"device":"touch","task":"play-again"},{"device":"keyboard-mouse","task":"title-screen"},{"device":"keyboard-mouse","task":"core-play"},{"device":"keyboard-mouse","task":"results"}]}}]},"input:2":{"kind":"computed","why":"remapping, prompt switching and disconnect or focus recovery","conds":[["remap.remapWorks","true",null,"d"],["remap.promptsSwitch","true",null,"d"],["remap.disconnectRecovers","true",null,"zero"],["remap.focusRecovers","true",null,"d"]],"neg":[{"metrics.remap.disconnectRecovers":false},{"metrics.remap.remapWorks":false},{"metrics.remap.promptsSwitch":false},{"metrics.remap.focusRecovers":false}],"cases":[{"id":"navigationRecovery#lost-focus","expect":1,"set":{"receipts.navigationRecovery.0.focusRestored":false}},{"id":"navigationRecovery#remap-failed","expect":1,"set":{"receipts.navigationRecovery.0.remapped":"fail"}},{"id":"navigationRecovery#disconnect-failed","expect":1,"set":{"receipts.navigationRecovery.0.recovered":"fail"}}]},"readability:1":{"kind":"computed","why":"text size floor and rendered contrast (normal and large text) over real scenes","conds":[["text.minPx",">",0,"u"],["text.minPx",">=","P.minTextPx","zero"],["contrastMin(text.pairs)",">=","P.minContrast","d"],["contrastMin(text.largePairs)",">=","P.minContrastLarge","d"]],"neg":[{"metrics.text.minPx":9},{"metrics.text.pairs":[["#777777","#888888"]]},{"metrics.text.largePairs":[["#777777","#888888"]]}],"cases":[{"id":"text#nonpos-px","expect":"U","set":{"metrics.text.minPx":0}}],"areas":["accessibility"]},"readability:2":{"kind":"computed","why":"meaning survives colour removal and colour-vision simulation","conds":[["cvdMinDeltaE(colour.palette)",">=","P.minCvdDeltaE","d"],["colour.shapeOrLabelBacked","true",null,"zero"]],"neg":[{"metrics.colour.shapeOrLabelBacked":false},{"metrics.colour.palette":["#d81b60","#d91c61"]}]},"captions-and-assistive-info:1":{"kind":"computed","why":"every required sound cue captioned accurately, on time and legibly","conds":[["captions.captionedCues",">=",0,"u"],["captions.captionedCues","<=","captions.requiredCues","u"],["captions.captionedCues","==","captions.requiredCues","zero"]],"neg":[{"metrics.captions.captionedCues":1}],"cases":[{"id":"captions#neg-cues","expect":"U","set":{"metrics.captions.captionedCues":-1}},{"id":"captions#cues-over-required","expect":"U","set":{"metrics.captions.captionedCues":9}},{"id":"cueMatches#wrong-event","expect":0,"set":{"receipts.cueMatches.0.caption":"other"}},{"id":"cueMatches#late","expect":2,"set":{"receipts.cueMatches.0.captionMs":1500}},{"id":"cueMatches#small-caption","expect":2,"set":{"receipts.cueMatches.0.textPx":10}},{"id":"cueMatches#no-plate","expect":2,"set":{"receipts.cueMatches.0.backgroundPlate":false}},{"id":"cueMatches#no-speaker","expect":2,"set":{"receipts.cueMatches.0.speakerLabelled":false}}]},"captions-and-assistive-info:2":{"kind":"computed","why":"every approved menu is navigable with every supported input device and every approved error message says what happened and what to do next","conds":[["menus.navigableWithSupportedInputs","true",null,"zero"],["menus.errorsUnderstandable","true",null,"d"]],"neg":[{"metrics.menus.navigableWithSupportedInputs":false},{"metrics.menus.errorsUnderstandable":false}],"cases":[{"id":"menuChecks#unreachable","expect":0,"set":{"receipts.menuChecks.0.reachable":false}},{"id":"menuChecks#swapped-device","expect":1,"set":{"receipts.menuChecks.0.device":"touch","receipts.menuChecks.1.device":"gamepad"}},{"id":"errorChecks#wrong-id","expect":1,"set":{"receipts.errorChecks.0.errorId":"other"}},{"id":"errorChecks#unclear-what","expect":2,"set":{"receipts.errorChecks.0.saysWhat":false}},{"id":"errorChecks#unclear-next","expect":2,"set":{"receipts.errorChecks.0.saysNext":false}}]},"motion-and-flash-comfort:1":{"kind":"computed","why":"every declared motion scenario has a reduction option that visibly reduces amplitude in paired captures","conds":[["motion.appliedInPairedCaptures",">=",0,"u"],["motion.appliedInPairedCaptures","<=","motion.promisedReductions","u"],["motion.promisedReductions",">=","len(P.motionScenarios)","d"],["motion.appliedInPairedCaptures","==","motion.promisedReductions","zero"]],"neg":[{"metrics.motion.promisedReductions":0,"metrics.motion.appliedInPairedCaptures":0},{"metrics.motion.appliedInPairedCaptures":0}],"cases":[{"id":"motion#neg-applied","expect":"U","set":{"metrics.motion.appliedInPairedCaptures":-1}},{"id":"motion#applied-over-promised","expect":"U","set":{"metrics.motion.appliedInPairedCaptures":5}},{"id":"motionPairs#mismatched-device","expect":1,"set":{"receipts.motionPairs.0.reducedDevice":"other"}},{"id":"motionPairs#unreduced","expect":2,"set":{"receipts.motionPairs.0.reducedAmplitude":4}},{"id":"motionPairs#not-reduced-vs-normal","expect":2,"set":{"receipts.motionPairs.0.normalAmplitude":0.2,"receipts.motionPairs.0.reducedAmplitude":0.9}}]},"motion-and-flash-comfort:2":{"kind":"computed","why":"general luminance and saturated-red flash rates stay under safety limits (release blockers), and hold/toggle alternatives exist","conds":[["flash.maxFlashesPerSecond",">=",0,"u"],["flash.maxFlashesPerSecond","<=","P.maxFlashesPerSecond","zero"],["flashesPerSecondMax(flash.luminanceSeries,flash.fps)","<=","P.maxFlashesPerSecond","zero"],["flash.redFlashesPerSecond",">=",0,"u"],["flash.redFlashesPerSecond","<=","P.maxRedFlashesPerSecond","zero"],["flash.holdToggleAlternatives","true",null,"d"]],"neg":[{"metrics.flash.maxFlashesPerSecond":5},{"metrics.flash.luminanceSeries":[0.1,0.6,0.1,0.6,0.1,0.6,0.1,0.6,0.1,0.6]},{"metrics.flash.redFlashesPerSecond":4},{"metrics.flash.holdToggleAlternatives":false}],"cases":[{"id":"flash#neg-rate","expect":"U","set":{"metrics.flash.maxFlashesPerSecond":-1}},{"id":"flash#nonpos-fps","expect":"U","set":{"metrics.flash.fps":0}},{"id":"flash#neg-red-rate","expect":"U","set":{"metrics.flash.redFlashesPerSecond":-1}}]},"localization-readiness:1":{"kind":"computed","why":"complete string inventory, hard-coded strings listed and build guard rejecting new literals","conds":[["strings.inventoryComplete","true",null,"zero"],["strings.hardcodedListed","true",null,"d"],["strings.newHardcodedStringRejected","true",null,"4"]],"neg":[{"metrics.strings.inventoryComplete":false},{"metrics.strings.hardcodedListed":false}],"areas":["localization"],"cases":[{"id":"stringGuard#metric-not-rejected","expect":3,"set":{"metrics.strings.newHardcodedStringRejected":false}},{"id":"stringGuard#accepted-literal","expect":3,"set":{"receipts.stringGuard.0.rejected":false}}]},"localization-readiness:2":{"kind":"computed","why":"pseudo-locale (with expansion) and supported locale captures with RTL check and zero truncations; N/A under single-language","conds":[["locale.truncations",">=",0,"u"],["locale.pseudoLocalePass","true",null,"d"],["locale.supportedLocalesPass","true",null,"d"],["locale.truncations","==",0,"zero"]],"neg":[{"metrics.locale.truncations":3},{"metrics.locale.pseudoLocalePass":false},{"metrics.locale.supportedLocalesPass":false}],"cases":[{"id":"locale#neg-truncations","expect":"U","set":{"metrics.locale.truncations":-1}},{"id":"localeCaptures#missing-glyph","expect":2,"set":{"receipts.localeCaptures.0.missingGlyphs":1}},{"id":"localeCaptures#truncated","expect":0,"set":{"receipts.localeCaptures.0.truncations":1}},{"id":"localeCaptures#low-expansion","expect":2,"set":{"receipts.localeCaptures.2.expansionRatio":0.1}},{"id":"localeCaptures#rtl-broken","expect":2,"set":{"receipts.localeCaptures.0.rtlLayoutOk":false}}]}},"checks":{}};
cli(LENS, import.meta.url);
```

## fixtures/good-pack.json (synthetic)

```json
{
 "packId": "example-21-pack",
 "status": "VALID",
 "gitSha": "example-git-sha",
 "liveSha": "example-live-sha",
 "synthetic": true,
 "note": "Synthetic worked example for engine tests and onboarding. Not a measurement of any game; replace every value with data from your own evidence pack.",
 "profile": {
  "devices": [
   "gamepad",
   "touch",
   "keyboard-mouse"
  ],
  "minTextPx": 12,
  "minContrast": 4.5,
  "minCvdDeltaE": 12,
  "maxFlashesPerSecond": 3,
  "journeyTasks": [
   "title-screen",
   "core-play",
   "results",
   "play-again"
  ],
  "maxCaptionOffsetMs": 80,
  "cases": {
   "cueMatches": [
    {
     "id": "arrival",
     "event": "gate-open",
     "caption": "[Guide] The gate is open."
    },
    {
     "id": "prompt",
     "event": "low-health-chime",
     "caption": "[Warning chime] Health is low."
    }
   ],
   "motionPairs": [
    {
     "id": "pad-pan",
     "scenario": "pan",
     "device": "gamepad",
     "maxAmplitude": 1
    },
    {
     "id": "touch-pan",
     "scenario": "pan",
     "device": "touch",
     "maxAmplitude": 1
    },
    {
     "id": "mouse-pan",
     "scenario": "pan",
     "device": "keyboard-mouse",
     "maxAmplitude": 1
    }
   ],
   "stringGuard": [
    {
     "id": "disposable-control"
    }
   ],
   "localeCaptures": [
    {
     "id": "source-wide",
     "locale": "source",
     "viewport": "wide",
     "minExpansion": 0
    },
    {
     "id": "source-compact",
     "locale": "source",
     "viewport": "compact",
     "minExpansion": 0
    },
    {
     "id": "pseudo-wide",
     "locale": "pseudo",
     "viewport": "wide",
     "minExpansion": 0.35
    },
    {
     "id": "pseudo-compact",
     "locale": "pseudo",
     "viewport": "compact",
     "minExpansion": 0.35
    },
    {
     "id": "de-wide",
     "locale": "de",
     "viewport": "wide",
     "minExpansion": 0
    },
    {
     "id": "de-compact",
     "locale": "de",
     "viewport": "compact",
     "minExpansion": 0
    }
   ],
   "navigationRecovery": [
    {
     "id": "pad-title-screen",
     "device": "gamepad",
     "task": "title-screen",
     "expectRemapped": "pass",
     "expectRecovered": "pass"
    },
    {
     "id": "pad-core-play",
     "device": "gamepad",
     "task": "core-play",
     "expectRemapped": "pass",
     "expectRecovered": "pass"
    },
    {
     "id": "pad-results",
     "device": "gamepad",
     "task": "results",
     "expectRemapped": "pass",
     "expectRecovered": "pass"
    },
    {
     "id": "pad-play-again",
     "device": "gamepad",
     "task": "play-again",
     "expectRemapped": "pass",
     "expectRecovered": "pass"
    },
    {
     "id": "touch-title-screen",
     "device": "touch",
     "task": "title-screen",
     "expectRemapped": "na",
     "expectRecovered": "na"
    },
    {
     "id": "touch-core-play",
     "device": "touch",
     "task": "core-play",
     "expectRemapped": "na",
     "expectRecovered": "na"
    },
    {
     "id": "touch-results",
     "device": "touch",
     "task": "results",
     "expectRemapped": "na",
     "expectRecovered": "na"
    },
    {
     "id": "touch-play-again",
     "device": "touch",
     "task": "play-again",
     "expectRemapped": "na",
     "expectRecovered": "na"
    },
    {
     "id": "mouse-title-screen",
     "device": "keyboard-mouse",
     "task": "title-screen",
     "expectRemapped": "pass",
     "expectRecovered": "pass"
    },
    {
     "id": "mouse-core-play",
     "device": "keyboard-mouse",
     "task": "core-play",
     "expectRemapped": "pass",
     "expectRecovered": "pass"
    },
    {
     "id": "mouse-results",
     "device": "keyboard-mouse",
     "task": "results",
     "expectRemapped": "pass",
     "expectRecovered": "pass"
    },
    {
     "id": "mouse-play-again",
     "device": "keyboard-mouse",
     "task": "play-again",
     "expectRemapped": "pass",
     "expectRecovered": "pass"
    }
   ],
   "menuChecks": [
    {
     "id": "pad-pause",
     "menu": "pause",
     "device": "gamepad"
    },
    {
     "id": "touch-pause",
     "menu": "pause",
     "device": "touch"
    },
    {
     "id": "mouse-pause",
     "menu": "pause",
     "device": "keyboard-mouse"
    },
    {
     "id": "pad-settings",
     "menu": "settings",
     "device": "gamepad"
    },
    {
     "id": "touch-settings",
     "menu": "settings",
     "device": "touch"
    },
    {
     "id": "mouse-settings",
     "menu": "settings",
     "device": "keyboard-mouse"
    }
   ],
   "errorChecks": [
    {
     "id": "save-failed",
     "errorId": "save-failed"
    },
    {
     "id": "connection-lost",
     "errorId": "connection-lost"
    }
   ]
  },
  "motionScenarios": [
   "pan"
  ],
  "reviewLocales": [
   "source",
   "pseudo",
   "de"
  ],
  "localeViewports": [
   "wide",
   "compact"
  ],
  "minContrastLarge": 3,
  "minCaptionPx": 14,
  "maxRedFlashesPerSecond": 3,
  "menus": [
   "pause",
   "settings"
  ]
 },
 "artifacts": [
  {
   "id": "art-journey",
   "kind": "capture",
   "path": "captures/journey.json",
   "sha256": null
  },
  {
   "id": "art-remap",
   "kind": "capture",
   "path": "captures/remap.json",
   "sha256": null
  },
  {
   "id": "art-text",
   "kind": "capture",
   "path": "captures/text.json",
   "sha256": null
  },
  {
   "id": "art-colour",
   "kind": "capture",
   "path": "captures/colour.json",
   "sha256": null
  },
  {
   "id": "art-captions",
   "kind": "trace",
   "path": "traces/captions.json",
   "sha256": null
  },
  {
   "id": "art-menus",
   "kind": "capture",
   "path": "captures/menus.json",
   "sha256": null
  },
  {
   "id": "art-motion",
   "kind": "capture",
   "path": "captures/motion.json",
   "sha256": null
  },
  {
   "id": "art-flash",
   "kind": "capture",
   "path": "captures/flash.json",
   "sha256": null
  },
  {
   "id": "art-strings",
   "kind": "static",
   "path": "static/strings.json",
   "sha256": null
  },
  {
   "id": "art-locale",
   "kind": "capture",
   "path": "captures/locale.json",
   "sha256": null
  },
  {
   "id": "sample-cueMatches-arrival",
   "kind": "trace",
   "path": "receipts/cueMatches/arrival.json",
   "sha256": null
  },
  {
   "id": "sample-cueMatches-prompt",
   "kind": "trace",
   "path": "receipts/cueMatches/prompt.json",
   "sha256": null
  },
  {
   "id": "sample-motionPairs-pad-pan",
   "kind": "capture",
   "path": "receipts/motionPairs/pad-pan.json",
   "sha256": null
  },
  {
   "id": "sample-motionPairs-touch-pan",
   "kind": "capture",
   "path": "receipts/motionPairs/touch-pan.json",
   "sha256": null
  },
  {
   "id": "sample-motionPairs-mouse-pan",
   "kind": "capture",
   "path": "receipts/motionPairs/mouse-pan.json",
   "sha256": null
  },
  {
   "id": "sample-stringGuard-disposable-control",
   "kind": "static",
   "path": "receipts/stringGuard/disposable-control.json",
   "sha256": null
  },
  {
   "id": "sample-localeCaptures-source-wide",
   "kind": "capture",
   "path": "receipts/localeCaptures/source-wide.json",
   "sha256": null
  },
  {
   "id": "sample-localeCaptures-source-compact",
   "kind": "capture",
   "path": "receipts/localeCaptures/source-compact.json",
   "sha256": null
  },
  {
   "id": "sample-localeCaptures-pseudo-wide",
   "kind": "capture",
   "path": "receipts/localeCaptures/pseudo-wide.json",
   "sha256": null
  },
  {
   "id": "sample-localeCaptures-pseudo-compact",
   "kind": "capture",
   "path": "receipts/localeCaptures/pseudo-compact.json",
   "sha256": null
  },
  {
   "id": "sample-navigationRecovery-pad-title-screen",
   "kind": "capture",
   "path": "receipts/navigationRecovery/pad-title-screen.json",
   "sha256": null
  },
  {
   "id": "sample-navigationRecovery-pad-core-play",
   "kind": "capture",
   "path": "receipts/navigationRecovery/pad-core-play.json",
   "sha256": null
  },
  {
   "id": "sample-navigationRecovery-pad-results",
   "kind": "capture",
   "path": "receipts/navigationRecovery/pad-results.json",
   "sha256": null
  },
  {
   "id": "sample-navigationRecovery-pad-play-again",
   "kind": "capture",
   "path": "receipts/navigationRecovery/pad-play-again.json",
   "sha256": null
  },
  {
   "id": "sample-navigationRecovery-touch-title-screen",
   "kind": "capture",
   "path": "receipts/navigationRecovery/touch-title-screen.json",
   "sha256": null
  },
  {
   "id": "sample-navigationRecovery-touch-core-play",
   "kind": "capture",
   "path": "receipts/navigationRecovery/touch-core-play.json",
   "sha256": null
  },
  {
   "id": "sample-navigationRecovery-touch-results",
   "kind": "capture",
   "path": "receipts/navigationRecovery/touch-results.json",
   "sha256": null
  },
  {
   "id": "sample-navigationRecovery-touch-play-again",
   "kind": "capture",
   "path": "receipts/navigationRecovery/touch-play-again.json",
   "sha256": null
  },
  {
   "id": "sample-navigationRecovery-mouse-title-screen",
   "kind": "capture",
   "path": "receipts/navigationRecovery/mouse-title-screen.json",
   "sha256": null
  },
  {
   "id": "sample-navigationRecovery-mouse-core-play",
   "kind": "capture",
   "path": "receipts/navigationRecovery/mouse-core-play.json",
   "sha256": null
  },
  {
   "id": "sample-navigationRecovery-mouse-results",
   "kind": "capture",
   "path": "receipts/navigationRecovery/mouse-results.json",
   "sha256": null
  },
  {
   "id": "sample-navigationRecovery-mouse-play-again",
   "kind": "capture",
   "path": "receipts/navigationRecovery/mouse-play-again.json",
   "sha256": null
  },
  {
   "id": "sample-localeCaptures-de-wide",
   "kind": "capture",
   "path": "receipts/localeCaptures/de-wide.json",
   "sha256": null
  },
  {
   "id": "sample-localeCaptures-de-compact",
   "kind": "capture",
   "path": "receipts/localeCaptures/de-compact.json",
   "sha256": null
  },
  {
   "id": "sample-menuChecks-pad-pause",
   "kind": "capture",
   "path": "receipts/menuChecks/pad-pause.json",
   "sha256": null
  },
  {
   "id": "sample-menuChecks-touch-pause",
   "kind": "capture",
   "path": "receipts/menuChecks/touch-pause.json",
   "sha256": null
  },
  {
   "id": "sample-menuChecks-mouse-pause",
   "kind": "capture",
   "path": "receipts/menuChecks/mouse-pause.json",
   "sha256": null
  },
  {
   "id": "sample-menuChecks-pad-settings",
   "kind": "capture",
   "path": "receipts/menuChecks/pad-settings.json",
   "sha256": null
  },
  {
   "id": "sample-menuChecks-touch-settings",
   "kind": "capture",
   "path": "receipts/menuChecks/touch-settings.json",
   "sha256": null
  },
  {
   "id": "sample-menuChecks-mouse-settings",
   "kind": "capture",
   "path": "receipts/menuChecks/mouse-settings.json",
   "sha256": null
  },
  {
   "id": "sample-errorChecks-save-failed",
   "kind": "capture",
   "path": "receipts/errorChecks/save-failed.json",
   "sha256": null
  },
  {
   "id": "sample-errorChecks-connection-lost",
   "kind": "capture",
   "path": "receipts/errorChecks/connection-lost.json",
   "sha256": null
  }
 ],
 "metrics": {
  "journey": {
   "artifact": "art-journey",
   "devicesTested": [
    "gamepad",
    "touch",
    "keyboard-mouse"
   ],
   "tasksTested": [
    "title-screen",
    "core-play",
    "results",
    "play-again"
   ],
   "devicesPassed": [
    "gamepad",
    "touch",
    "keyboard-mouse"
   ],
   "tasksPassed": [
    "title-screen",
    "core-play",
    "results",
    "play-again"
   ],
   "passedByDevice": [
    {
     "device": "gamepad",
     "task": "title-screen"
    },
    {
     "device": "gamepad",
     "task": "core-play"
    },
    {
     "device": "gamepad",
     "task": "results"
    },
    {
     "device": "gamepad",
     "task": "play-again"
    },
    {
     "device": "touch",
     "task": "title-screen"
    },
    {
     "device": "touch",
     "task": "core-play"
    },
    {
     "device": "touch",
     "task": "results"
    },
    {
     "device": "touch",
     "task": "play-again"
    },
    {
     "device": "keyboard-mouse",
     "task": "title-screen"
    },
    {
     "device": "keyboard-mouse",
     "task": "core-play"
    },
    {
     "device": "keyboard-mouse",
     "task": "results"
    },
    {
     "device": "keyboard-mouse",
     "task": "play-again"
    }
   ]
  },
  "remap": {
   "artifact": "art-remap",
   "remapWorks": true,
   "promptsSwitch": true,
   "disconnectRecovers": true,
   "focusRecovers": true,
   "measuredCases": 12
  },
  "text": {
   "artifact": "art-text",
   "minPx": 12,
   "pairs": [
    [
     "#ffffff",
     "#1b2330"
    ],
    [
     "#ffd54f",
     "#2a2116"
    ]
   ],
   "largePairs": [
    [
     "#ffd54f",
     "#2a2116"
    ]
   ]
  },
  "colour": {
   "artifact": "art-colour",
   "palette": [
    "#d81b60",
    "#1e88e5",
    "#ffc107"
   ],
   "shapeOrLabelBacked": true
  },
  "captions": {
   "artifact": "art-captions",
   "requiredCues": 2,
   "captionedCues": 2
  },
  "menus": {
   "artifact": "art-menus",
   "navigableWithSupportedInputs": true,
   "errorsUnderstandable": true,
   "measuredCases": 8
  },
  "motion": {
   "artifact": "art-motion",
   "promisedReductions": 1,
   "appliedInPairedCaptures": 1,
   "measuredCases": 3
  },
  "flash": {
   "artifact": "art-flash",
   "maxFlashesPerSecond": 2,
   "fps": 10,
   "luminanceSeries": [
    0.1,
    0.5,
    0.1,
    0.5,
    0.1,
    0.1,
    0.1,
    0.1,
    0.1,
    0.1
   ],
   "redFlashesPerSecond": 1,
   "holdToggleAlternatives": true,
   "measuredCases": 1
  },
  "strings": {
   "artifact": "art-strings",
   "inventoryComplete": true,
   "hardcodedListed": true,
   "measuredCases": 1,
   "newHardcodedStringRejected": true
  },
  "locale": {
   "artifact": "art-locale",
   "pseudoLocalePass": true,
   "supportedLocalesPass": true,
   "truncations": 0,
   "measuredCases": 6
  }
 },
 "receipts": {
  "cueMatches": [
   {
    "id": "arrival",
    "liveSha": "example-live-sha",
    "artifact": "sample-cueMatches-arrival",
    "event": "gate-open",
    "caption": "[Guide] The gate is open.",
    "eventMs": 1000,
    "captionMs": 1035,
    "textPx": 16,
    "backgroundPlate": true,
    "speakerLabelled": true
   },
   {
    "id": "prompt",
    "liveSha": "example-live-sha",
    "artifact": "sample-cueMatches-prompt",
    "event": "low-health-chime",
    "caption": "[Warning chime] Health is low.",
    "eventMs": 4200,
    "captionMs": 4260,
    "textPx": 16,
    "backgroundPlate": true,
    "speakerLabelled": true
   }
  ],
  "motionPairs": [
   {
    "id": "pad-pan",
    "liveSha": "example-live-sha",
    "artifact": "sample-motionPairs-pad-pan",
    "scenario": "pan",
    "normalDevice": "gamepad",
    "reducedDevice": "gamepad",
    "normalScenario": "pan",
    "reducedArtifact": "art-motion",
    "normalAmplitude": 4,
    "reducedAmplitude": 0.5
   },
   {
    "id": "touch-pan",
    "liveSha": "example-live-sha",
    "artifact": "sample-motionPairs-touch-pan",
    "scenario": "pan",
    "normalDevice": "touch",
    "reducedDevice": "touch",
    "normalScenario": "pan",
    "reducedArtifact": "art-motion",
    "normalAmplitude": 4,
    "reducedAmplitude": 0.5
   },
   {
    "id": "mouse-pan",
    "liveSha": "example-live-sha",
    "artifact": "sample-motionPairs-mouse-pan",
    "scenario": "pan",
    "normalDevice": "keyboard-mouse",
    "reducedDevice": "keyboard-mouse",
    "normalScenario": "pan",
    "reducedArtifact": "art-motion",
    "normalAmplitude": 4,
    "reducedAmplitude": 0.5
   }
  ],
  "stringGuard": [
   {
    "id": "disposable-control",
    "liveSha": "example-live-sha",
    "artifact": "sample-stringGuard-disposable-control",
    "planted": "temporary-ui-literal",
    "rejected": true,
    "guardOutput": "art-strings"
   }
  ],
  "localeCaptures": [
   {
    "id": "source-wide",
    "liveSha": "example-live-sha",
    "artifact": "sample-localeCaptures-source-wide",
    "locale": "source",
    "viewport": "wide",
    "font": "sample-font",
    "truncations": 0,
    "missingGlyphs": 0,
    "expansionRatio": 0,
    "rtlLayoutOk": true
   },
   {
    "id": "source-compact",
    "liveSha": "example-live-sha",
    "artifact": "sample-localeCaptures-source-compact",
    "locale": "source",
    "viewport": "compact",
    "font": "sample-font",
    "truncations": 0,
    "missingGlyphs": 0,
    "expansionRatio": 0,
    "rtlLayoutOk": true
   },
   {
    "id": "pseudo-wide",
    "liveSha": "example-live-sha",
    "artifact": "sample-localeCaptures-pseudo-wide",
    "locale": "pseudo",
    "viewport": "wide",
    "font": "sample-font",
    "truncations": 0,
    "missingGlyphs": 0,
    "expansionRatio": 0.35,
    "rtlLayoutOk": true
   },
   {
    "id": "pseudo-compact",
    "liveSha": "example-live-sha",
    "artifact": "sample-localeCaptures-pseudo-compact",
    "locale": "pseudo",
    "viewport": "compact",
    "font": "sample-font",
    "truncations": 0,
    "missingGlyphs": 0,
    "expansionRatio": 0.35,
    "rtlLayoutOk": true
   },
   {
    "id": "de-wide",
    "liveSha": "example-live-sha",
    "artifact": "sample-localeCaptures-de-wide",
    "locale": "de",
    "viewport": "wide",
    "font": "sample-font",
    "truncations": 0,
    "missingGlyphs": 0,
    "expansionRatio": 0,
    "rtlLayoutOk": true
   },
   {
    "id": "de-compact",
    "liveSha": "example-live-sha",
    "artifact": "sample-localeCaptures-de-compact",
    "locale": "de",
    "viewport": "compact",
    "font": "sample-font",
    "truncations": 0,
    "missingGlyphs": 0,
    "expansionRatio": 0,
    "rtlLayoutOk": true
   }
  ],
  "navigationRecovery": [
   {
    "id": "pad-title-screen",
    "liveSha": "example-live-sha",
    "artifact": "sample-navigationRecovery-pad-title-screen",
    "device": "gamepad",
    "task": "title-screen",
    "remapped": "pass",
    "recovered": "pass",
    "focusRestored": true
   },
   {
    "id": "pad-core-play",
    "liveSha": "example-live-sha",
    "artifact": "sample-navigationRecovery-pad-core-play",
    "device": "gamepad",
    "task": "core-play",
    "remapped": "pass",
    "recovered": "pass",
    "focusRestored": true
   },
   {
    "id": "pad-results",
    "liveSha": "example-live-sha",
    "artifact": "sample-navigationRecovery-pad-results",
    "device": "gamepad",
    "task": "results",
    "remapped": "pass",
    "recovered": "pass",
    "focusRestored": true
   },
   {
    "id": "pad-play-again",
    "liveSha": "example-live-sha",
    "artifact": "sample-navigationRecovery-pad-play-again",
    "device": "gamepad",
    "task": "play-again",
    "remapped": "pass",
    "recovered": "pass",
    "focusRestored": true
   },
   {
    "id": "touch-title-screen",
    "liveSha": "example-live-sha",
    "artifact": "sample-navigationRecovery-touch-title-screen",
    "device": "touch",
    "task": "title-screen",
    "remapped": "na",
    "recovered": "na",
    "focusRestored": true
   },
   {
    "id": "touch-core-play",
    "liveSha": "example-live-sha",
    "artifact": "sample-navigationRecovery-touch-core-play",
    "device": "touch",
    "task": "core-play",
    "remapped": "na",
    "recovered": "na",
    "focusRestored": true
   },
   {
    "id": "touch-results",
    "liveSha": "example-live-sha",
    "artifact": "sample-navigationRecovery-touch-results",
    "device": "touch",
    "task": "results",
    "remapped": "na",
    "recovered": "na",
    "focusRestored": true
   },
   {
    "id": "touch-play-again",
    "liveSha": "example-live-sha",
    "artifact": "sample-navigationRecovery-touch-play-again",
    "device": "touch",
    "task": "play-again",
    "remapped": "na",
    "recovered": "na",
    "focusRestored": true
   },
   {
    "id": "mouse-title-screen",
    "liveSha": "example-live-sha",
    "artifact": "sample-navigationRecovery-mouse-title-screen",
    "device": "keyboard-mouse",
    "task": "title-screen",
    "remapped": "pass",
    "recovered": "pass",
    "focusRestored": true
   },
   {
    "id": "mouse-core-play",
    "liveSha": "example-live-sha",
    "artifact": "sample-navigationRecovery-mouse-core-play",
    "device": "keyboard-mouse",
    "task": "core-play",
    "remapped": "pass",
    "recovered": "pass",
    "focusRestored": true
   },
   {
    "id": "mouse-results",
    "liveSha": "example-live-sha",
    "artifact": "sample-navigationRecovery-mouse-results",
    "device": "keyboard-mouse",
    "task": "results",
    "remapped": "pass",
    "recovered": "pass",
    "focusRestored": true
   },
   {
    "id": "mouse-play-again",
    "liveSha": "example-live-sha",
    "artifact": "sample-navigationRecovery-mouse-play-again",
    "device": "keyboard-mouse",
    "task": "play-again",
    "remapped": "pass",
    "recovered": "pass",
    "focusRestored": true
   }
  ],
  "menuChecks": [
   {
    "id": "pad-pause",
    "liveSha": "example-live-sha",
    "artifact": "sample-menuChecks-pad-pause",
    "menu": "pause",
    "device": "gamepad",
    "reachable": true
   },
   {
    "id": "touch-pause",
    "liveSha": "example-live-sha",
    "artifact": "sample-menuChecks-touch-pause",
    "menu": "pause",
    "device": "touch",
    "reachable": true
   },
   {
    "id": "mouse-pause",
    "liveSha": "example-live-sha",
    "artifact": "sample-menuChecks-mouse-pause",
    "menu": "pause",
    "device": "keyboard-mouse",
    "reachable": true
   },
   {
    "id": "pad-settings",
    "liveSha": "example-live-sha",
    "artifact": "sample-menuChecks-pad-settings",
    "menu": "settings",
    "device": "gamepad",
    "reachable": true
   },
   {
    "id": "touch-settings",
    "liveSha": "example-live-sha",
    "artifact": "sample-menuChecks-touch-settings",
    "menu": "settings",
    "device": "touch",
    "reachable": true
   },
   {
    "id": "mouse-settings",
    "liveSha": "example-live-sha",
    "artifact": "sample-menuChecks-mouse-settings",
    "menu": "settings",
    "device": "keyboard-mouse",
    "reachable": true
   }
  ],
  "errorChecks": [
   {
    "id": "save-failed",
    "liveSha": "example-live-sha",
    "artifact": "sample-errorChecks-save-failed",
    "errorId": "save-failed",
    "saysWhat": true,
    "saysNext": true
   },
   {
    "id": "connection-lost",
    "liveSha": "example-live-sha",
    "artifact": "sample-errorChecks-connection-lost",
    "errorId": "connection-lost",
    "saysWhat": true,
    "saysNext": true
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
