---
name: trailer-director-lens-engine
description: "Use before the first grade: write the Game Trailer and Devlog Director engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Trailer and Devlog Director: lens engine

A full copy of the kit already has these six files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `trailer-director-lens-engine-part-2` and `trailer-director-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the six files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 97.5 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Game Trailer and Devlog Director lens 3.1.0 for rubric gbf-10-trailer-director v3.1.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"3.1.0","rubric":{"id":"gbf-10-trailer-director","version":"3.1.0","hash":"sha256:4bbc30b36a1e384dcf07b17e4eac67dd2f04beddc5178e4ff11739c9e797ece1","sampleFields":{"shots":["total"],"claims":["claimsMade"],"edl":["decisionsRecorded"],"cropFraming":["shots"],"redaction":["framesScanned","totalFrames"],"safeAreas":["cutsChecked"],"recovery":["interruptionsInjected"],"captions":["totalCues"],"licensing":["tracks"]},"releaseBlockers":[{"id":"unlicensed-music","line":"technical-export:1","evidence":"static","reason":"unlicensed-music: The cut uses an unlicensed music track (licensing.licensedTracks != licensing.tracks). Clear or replace every track before release.","condition":["licensing.licensedTracks","==","licensing.tracks"],"fixture":{"metrics.licensing.licensedTracks":0}},{"id":"unredacted-sensitive","line":"composition:2","evidence":"capture","reason":"unredacted-sensitive: Unredacted player names or sensitive information appear in the exported cut (redaction.namesVisibleUnredacted > 0 or any finalReview channel hits > 0).","condition":["redaction.namesVisibleUnredacted","==",0],"fixture":{"metrics.redaction.namesVisibleUnredacted":1}}],"lines":[{"id":"authentic-gameplay:1","weight":10,"passAt":3,"evidence":"capture","name":"Build-bound shots","level4":"Every shot is named in the pack and comes from the graded build (or, for a before-and-after devlog, is an approved comparison shot visibly labelled on screen as an earlier build).","level0":"A shot comes from an unapproved build or an older-build devlog comparison shot lacks an on-screen label (shots.unlabelledOlderBuildShots > 0 or non-comparison shots != shots.fromGradedBuild)."},{"id":"authentic-gameplay:2","weight":10,"passAt":3,"evidence":"static","name":"No unavailable features implied","level4":"Every claim made in the cut (claims.claimsChecked == claims.claimsMade) is audited against the build and none implies unavailable gameplay.","level0":"A shot, caption or title implies gameplay or a feature absent from the build (claims.unavailableImplied > 0)."},{"receipts":[{"name":"editDecisions","description":"Match each source shot and its owner-approved expectedBuild to its final edit decision on the same timeline. For devlog before-and-after comparison shots from an earlier build, set case.requireBuildLabel to true and verify the on-screen earlier-build label.","fields":{"shot":"text","sourceBuild":"text","buildLabelVisible":"bool","sourceClip":"artifact:capture","inFrame":"count","outFrame":"positive","decision":"text"},"tests":[["shot","==","case.shot",1],["sourceBuild","==","case.expectedBuild",1],["buildLabelVisible","==","case.requireBuildLabel",1],["outFrame",">","row.inFrame",1]],"population":"metrics.shots.total"}],"id":"readable-story:1","weight":10,"passAt":3,"evidence":"static","name":"Opening hook, end card and edit decisions","level4":"Real gameplay appears within profile.maxHookS, the end card includes every item in profile.endCardItems, and every approved editDecisions receipt passes.","level0":"No source clip record exists (edl.sourceClipsRecorded is false)."},{"id":"readable-story:2","weight":10,"passAt":3,"evidence":"capture","name":"Action readable in the main wide cut","level4":"Subjects, pacing and intended action read effortlessly at playback size throughout the main wide cut.","level0":"A named reviewer judges the action unreadable at playback size in the main wide cut."},{"receipts":[{"name":"cropChecks","description":"Verify framing for every non-wide cropped cut listed in profile.cropCuts (such as 9:16 vertical, 1:1 square or 4:5 portrait).","fields":{"cut":"text","shots":"positive","shotsWithActionPoint":"count","hudContextKept":"bool"},"tests":[["cut","==","case.cut",1],["shots","==","case.shots",1],["shotsWithActionPoint","==","row.shots",0],["hudContextKept","==",true,2]],"axes":{"cut":"profile.cropCuts"}}],"id":"composition:1","weight":10,"passAt":3,"evidence":"capture","name":"Action and essential UI kept in every approved crop","level4":"Every shot in every cropped cut listed in profile.cropCuts keeps its action point and essential UI context, and all cropChecks receipts pass (wide-only deliveries mark this N/A via wide-only).","level0":"A cropped cut loses an action point in at least one shot (cropFraming.shotsWithActionPoint != cropFraming.shots or a cropChecks receipt has shotsWithActionPoint != shots)."},{"receipts":[{"name":"finalReview","description":"Review every final cut and channel, including audio, picture, captions, titles, filename and embedded metadata. Review the rendered file after packaging.","fields":{"cut":"text","channel":"text","expectedUnits":"positive","checkedUnits":"positive","hits":"count","reviewer":"text","deliverable":"artifact:capture"},"tests":[["cut","==","case.cut",1],["channel","==","case.channel",1],["expectedUnits","==","case.expectedUnits",1],["checkedUnits","==","row.expectedUnits",1],["hits","==",0,0]],"axes":{"cut":"profile.deliveryCuts","channel":"profile.reviewChannels"},"blockOn":["hits"],"blockReason":"unredacted-sensitive: Confirmed unredacted sensitive item in a finalReview channel."}],"id":"composition:2","weight":10,"passAt":3,"evidence":"capture","name":"Sensitive information redacted","level4":"Every frame and review channel of every final cut is scanned with zero unredacted player names or sensitive items, and all finalReview receipts pass.","level0":"A final cut contains a confirmed unredacted sensitive item (redaction.namesVisibleUnredacted > 0 or a finalReview receipt hits > 0; also blocks release)."},{"receipts":[{"name":"decodedCuts","description":"Compare independent decoder output against each required delivery format, including dimensions, frame rate, encoding, per-cut length and rights artifact (loudness and true peak are checked under accessible-delivery:2 cutLoudness).","fields":{"width":"positive","height":"positive","fps":"number","codec":"text","lengthS":"number","decoder":"text","rights":"artifact:static"},"tests":[["width","==","case.width",1],["height","==","case.height",1],["fps","==","case.fps",1],["codec","==","case.codec",1],["lengthS","<=","case.maxLengthS",2]],"axes":{"id":"profile.deliveryCuts"}}],"id":"technical-export:1","weight":10,"passAt":3,"evidence":"capture","name":"Approved delivery cuts exported and decoded","level4":"Every approved delivery cut renders and decodes independently at its target width, height, fps, codec and per-cut maxLengthS, within profile.maxAvSyncMs.","level0":"No real rendered export exists (exports.rendered is false)."},{"id":"technical-export:2","weight":10,"passAt":3,"evidence":"capture","name":"Safe areas and platform overlay clearance","level4":"Every delivery cut in profile.deliveryCuts keeps titles, captions and essential UI inside safe areas and clear of destination platform buttons.","level0":"Captions, titles or essential UI are clipped outside safe areas in an exported cut (safeAreas.clippedCaptionsOrUi > 0)."},{"receipts":[{"name":"captionAlignment","description":"Match each expected speech cue to the decoded caption track by ID and timestamps in milliseconds (captionMs and cueMs; offsetMs is derived as absdiff(captionMs, cueMs) so both early and late captions are measured).","fields":{"cue":"text","caption":"text","captionMs":"count","cueMs":"count"},"tests":[["cue","==","case.cue",1],["caption","==","case.caption",1],["offsetMs","<=","case.maxOffsetMs",2]],"derive":{"offsetMs":["absdiff","captionMs","cueMs"]},"population":"metrics.captions.totalCues","matchRate":{"fields":["caption","offsetMs"],"minimum":"profile.minCaptionMatch","matched":"metrics.captions.matchedCues"}}],"id":"accessible-delivery:1","weight":10,"passAt":3,"evidence":"capture","name":"Captions","level4":"Decoded captions match speech and key sounds across every approved captionAlignment case (cuts with no speech or key sounds to caption mark this N/A via no-captions-needed).","level0":"Not emitted by this automated line; missing caption tracks or impossible caption counts read U, cue or text mismatches below profile.minCaptionMatch give level 1, and when the matched share falls below profile.minCaptionMatch, a timing offset above case.maxOffsetMs gives level 2."},{"receipts":[{"name":"cutLoudness","description":"Measure integrated loudness (LUFS) and true peak (dBTP) on every decoded delivery cut in profile.deliveryCuts (single authoritative loudness gate; not duplicated in technical-export:1).","fields":{"integratedLufs":"number","targetLufs":"number","truePeakDb":"number","decoder":"text"},"tests":[["targetLufs","==","case.targetLufs",1],["lufsDelta","<=","case.lufsTolerance",2],["truePeakDb","<=","case.maxTruePeakDb",1]],"axes":{"id":"profile.deliveryCuts"},"derive":{"lufsDelta":["absdiff","integratedLufs","targetLufs"]}}],"id":"accessible-delivery:2","weight":10,"passAt":3,"evidence":"capture","name":"Sound check","level4":"Integrated loudness and true peak are measured on every decoded delivery cut and stay within profile.targetLufs, profile.lufsTolerance, profile.maxTruePeakDb and every approved cutLoudness case.","level0":"Loudness was not measured on the decoded export file (sound.checkedOnDecodedFile is false)."}],"profiles":{"wide-only":{"reason":"The trailer or devlog ships in wide format only, with no cropped cut. Select only after the owner approves it, before scoring.","weights":{"composition:1":0,"composition:2":20}},"no-captions-needed":{"reason":"The cut has no speech, narration or essential non-visual audio cues to caption. Select only after the owner approves it, before scoring.","weights":{"accessible-delivery:1":0,"accessible-delivery:2":20}},"no-music":{"reason":"The cut contains no music tracks, so the unlicensed-music release blocker does not apply (all line weights stay unchanged). Select only after the owner approves it, before scoring.","weights":{"technical-export:1":10},"blockersNotApplicable":["unlicensed-music"]}}},"lines":{"authentic-gameplay:1":{"kind":"computed","why":"every shot is named and from the graded build (or an approved, on-screen-labelled earlier-build comparison shot in a devlog)","conds":[["diff(shots.total,shots.labelledComparisonShots)","==","shots.fromGradedBuild","zero"],["shots.unlabelledOlderBuildShots","==",0,"zero"],["shots.namedInPack","==","shots.total","d"],["shots.fromGradedBuild",">=",0,"u"],["shots.labelledComparisonShots",">=",0,"u"],["shots.unlabelledOlderBuildShots",">=",0,"u"],["shots.namedInPack",">=",0,"u"],["shots.namedInPack","<=","shots.total","u"]],"neg":[{"metrics.shots.fromGradedBuild":10},{"metrics.shots.unlabelledOlderBuildShots":1},{"metrics.shots.namedInPack":11}],"cases":[{"id":"shots#neg-fromGraded","expect":"U","set":{"metrics.shots.fromGradedBuild":-1}},{"id":"shots#neg-comparison","expect":"U","set":{"metrics.shots.labelledComparisonShots":-1}},{"id":"shots#neg-unlabelled","expect":"U","set":{"metrics.shots.unlabelledOlderBuildShots":-1}},{"id":"shots#neg-named","expect":"U","set":{"metrics.shots.namedInPack":-1}},{"id":"shots#named-gt-total","expect":"U","set":{"metrics.shots.namedInPack":15}}]},"authentic-gameplay:2":{"kind":"computed","why":"every claim is audited and none implies unavailable gameplay","conds":[["claims.claimsChecked","==","claims.claimsMade","d"],["claims.unavailableImplied","==",0,"zero"],["claims.claimsChecked",">=",0,"u"],["claims.claimsChecked","<=","claims.claimsMade","u"],["claims.unavailableImplied",">=",0,"u"]],"neg":[{"metrics.claims.claimsChecked":7},{"metrics.claims.unavailableImplied":1}],"cases":[{"id":"claims#neg-checked","expect":"U","set":{"metrics.claims.claimsChecked":-1}},{"id":"claims#checked-gt-made","expect":"U","set":{"metrics.claims.claimsChecked":12}},{"id":"claims#neg-unavailable","expect":"U","set":{"metrics.claims.unavailableImplied":-1}}]},"readable-story:1":{"kind":"computed","why":"opening gameplay hook within budget, complete end card and full edit decision list","conds":[["edl.sourceClipsRecorded","true",null,"zero"],["edl.decisionsRecorded",">=","shots.total","h"],["edl.firstGameplayS","<=","P.maxHookS","d"],["edl.endCardHas","covers","P.endCardItems","d"],["edl.firstGameplayS",">=",0,"u"]],"neg":[{"metrics.edl.sourceClipsRecorded":false},{"metrics.edl.decisionsRecorded":10},{"metrics.edl.firstGameplayS":9.5},{"metrics.edl.endCardHas":["title","platforms"]}],"cases":[{"id":"editDecisions#empty-segment","expect":1,"set":{"receipts.editDecisions.0.inFrame":120,"receipts.editDecisions.0.outFrame":120}},{"id":"editDecisions#wrong-build","expect":1,"set":{"receipts.editDecisions.0.sourceBuild":"unapproved-sha"}},{"id":"editDecisions#wrong-shot","expect":1,"set":{"receipts.editDecisions.0.shot":"other-shot"}},{"id":"editDecisions#wrong-build-label","expect":1,"set":{"receipts.editDecisions.0.buildLabelVisible":true}},{"id":"edl#neg-hook","expect":"U","set":{"metrics.edl.firstGameplayS":-1}}]},"readable-story:2":{"kind":"judged","why":"whether subjects and action read clearly in the main wide cut at playback size (viewing judgement)","cases":[{"id":"readable-story:2#wrong-kind","expect":"U","set":{"judgements.readable-story:2.evidenceIds":["art-edl"]}},{"id":"readable-story:2#made-up-id","expect":"U","set":{"judgements.readable-story:2.evidenceIds":["no-such-capture"]}},{"id":"readable-story:2#below-pass","expect":"fail","set":{"judgements.readable-story:2.level":2}}]},"composition:1":{"kind":"computed","why":"every shot in every approved cropped cut keeps an action point and essential UI context","conds":[["cropFraming.shotsWithActionPoint","==","cropFraming.shots","zero"],["cropFraming.hudContextKept","true",null,"d"],["cropFraming.cutsChecked","covers","P.cropCuts","h"],["P.deliveryCuts","covers","P.cropCuts","u"],["cropFraming.shotsWithActionPoint",">=",0,"u"],["cropFraming.shotsWithActionPoint","<=","cropFraming.shots","u"]],"neg":[{"metrics.cropFraming.shotsWithActionPoint":9},{"metrics.cropFraming.hudContextKept":false},{"metrics.cropFraming.cutsChecked":["wide"]}],"areas":["safe-zones"],"cases":[{"id":"cropChecks#lost-action","expect":0,"set":{"receipts.cropChecks.0.shotsWithActionPoint":11}},{"id":"cropChecks#lost-hud","expect":2,"set":{"receipts.cropChecks.0.hudContextKept":false}},{"id":"cropChecks#wrong-shots","expect":1,"set":{"receipts.cropChecks.0.shots":11,"receipts.cropChecks.0.shotsWithActionPoint":11}},{"id":"cropFraming#unlisted-cropCut","expect":"U","set":{"profile.deliveryCuts":["wide"]}},{"id":"cropFraming#neg-action","expect":"U","set":{"metrics.cropFraming.shotsWithActionPoint":-1}},{"id":"cropFraming#action-gt-shots","expect":"U","set":{"metrics.cropFraming.shotsWithActionPoint":15}}]},"composition:2":{"kind":"computed","areas":["redaction"],"why":"every frame and channel scanned with zero unredacted player names or sensitive items","conds":[["redaction.framesScanned","==","redaction.totalFrames","h"],["redaction.namesVisibleUnredacted","==",0,"zero"],["redaction.framesScanned","<=","redaction.totalFrames","u"],["redaction.namesVisibleUnredacted",">=",0,"u"]],"neg":[{"metrics.redaction.namesVisibleUnredacted":1},{"metrics.redaction.framesScanned":2399}],"cases":[{"id":"finalReview#unscanned","expect":1,"set":{"receipts.finalReview.0.checkedUnits":1199}},{"id":"finalReview#wrong-expectedUnits","expect":1,"set":{"receipts.finalReview.0.expectedUnits":900,"receipts.finalReview.0.checkedUnits":900}},{"id":"finalReview#wrong-cut","expect":1,"set":{"receipts.finalReview.0.cut":"vertical","receipts.finalReview.6.cut":"wide"}},{"id":"finalReview#wrong-channel","expect":1,"set":{"receipts.finalReview.0.channel":"audio","receipts.finalReview.1.channel":"picture"}},{"id":"finalReview/wide-picture/hits","expect":"BLOCKED","set":{"receipts.finalReview.0.hits":1}},{"id":"finalReview/wide-audio/hits","expect":"BLOCKED","set":{"receipts.finalReview.1.hits":1}},{"id":"redaction#scanned-gt-total","expect":"U","set":{"metrics.redaction.framesScanned":2500}},{"id":"redaction#neg-unredacted","expect":"U","set":{"metrics.redaction.namesVisibleUnredacted":-1}}]},"technical-export:1":{"kind":"computed","why":"every approved delivery cut meets size, fps, codec, per-cut length, independent decode and audio-video sync limits; unrendered gives 0","conds":[["exports.rendered","true",null,"zero"],["exports.lengthS","<=","P.maxLengthS","d"],["exports.independentDecodeOk","true",null,"h"],["exports.avSyncMs","<=","P.maxAvSyncMs","d"],["exports.lengthS",">",0,"u"],["exports.avSyncMs",">=",0,"u"]],"neg":[{"metrics.exports.rendered":false},{"metrics.exports.lengthS":120},{"metrics.exports.independentDecodeOk":false},{"metrics.exports.avSyncMs":120}],"areas":["platform-exports","export-decode-sync"],"cases":[{"id":"decodedCuts#wrong-width","expect":1,"set":{"receipts.decodedCuts.0.width":120}},{"id":"decodedCuts#wrong-height","expect":1,"set":{"receipts.decodedCuts.0.height":720}},{"id":"decodedCuts#wrong-fps","expect":1,"set":{"receipts.decodedCuts.0.fps":24}},{"id":"decodedCuts#wrong-codec","expect":1,"set":{"receipts.decodedCuts.0.codec":"vp9"}},{"id":"decodedCuts#vertical-too-long","expect":2,"set":{"receipts.decodedCuts.1.lengthS":85}},{"id":"exports#zero-length","expect":"U","set":{"metrics.exports.lengthS":0}},{"id":"exports#neg-avSync","expect":"U","set":{"metrics.exports.avSyncMs":-5}}]},"technical-export:2":{"kind":"computed","areas":["safe-zones"],"why":"every delivery cut keeps captions, titles and essential UI inside safe areas and clear of platform buttons","conds":[["safeAreas.cutsChecked","covers","P.deliveryCuts","h"],["safeAreas.clippedCaptionsOrUi","==",0,"zero"],["safeAreas.platformOverlayCollisions","==",0,"d"],["safeAreas.clippedCaptionsOrUi",">=",0,"u"],["safeAreas.platformOverlayCollisions",">=",0,"u"]],"neg":[{"metrics.safeAreas.cutsChecked":["wide"]},{"metrics.safeAreas.clippedCaptionsOrUi":1},{"metrics.safeAreas.platformOverlayCollisions":1}],"cases":[{"id":"safeAreas#neg-clipped","expect":"U","set":{"metrics.safeAreas.clippedCaptionsOrUi":-1}},{"id":"safeAreas#neg-collisions","expect":"U","set":{"metrics.safeAreas.platformOverlayCollisions":-1}}]},"accessible-delivery:1":{"kind":"computed","why":"caption cue match rate and absolute timing alignment against decoded caption tracks","conds":[["captions.matchedCues","<=","captions.totalCues","u"],["captions.matchedCues",">=",0,"u"]],"neg":[],"cases":[{"id":"captions#matched-exceeds-total","expect":"U","set":{"metrics.captions.matchedCues":9}},{"id":"captionAlignment#wrong-cue","expect":1,"set":{"receipts.captionAlignment.0.cue":"wrong-cue"}},{"id":"captionAlignment#wrong-caption","expect":1,"set":{"receipts.captionAlignment.0.caption":"other","metrics.captions.matchedCues":7}},{"id":"captionAlignment#early-and-late-cues-below-floor","expect":2,"set":{"receipts.captionAlignment.0.captionMs":1100,"receipts.captionAlignment.1.captionMs":6900,"metrics.captions.matchedCues":6}},{"id":"caption-match-at-approved-floor","expect":3,"set":{"receipts.captionAlignment.0.caption":"other","metrics.captions.matchedCues":7,"profile.minCaptionMatch":0.85}},{"id":"captions#neg-matched","expect":"U","set":{"metrics.captions.matchedCues":-1}}]},"accessible-delivery:2":{"kind":"computed","areas":["loudness"],"why":"integrated loudness and true peak measured on every decoded delivery cut","conds":[["sound.checkedOnDecodedFile","true",null,"zero"],["absdiff(sound.integratedLufs,P.targetLufs)","<=","P.lufsTolerance","d"],["sound.truePeakDb","<=","P.maxTruePeakDb","h"]],"neg":[{"metrics.sound.checkedOnDecodedFile":false},{"metrics.sound.integratedLufs":-8},{"metrics.sound.truePeakDb":0.5}],"cases":[{"id":"cutLoudness#wrong-target","expect":1,"set":{"receipts.cutLoudness.0.targetLufs":-16}},{"id":"cutLoudness#cut-loudness-off","expect":2,"set":{"receipts.cutLoudness.1.integratedLufs":-8}},{"id":"cutLoudness#cut-true-peak-hot","expect":1,"set":{"receipts.cutLoudness.1.truePeakDb":0.5}}]}},"checks":{"licensed-music":{"areas":["licensing"],"why":"every music track is licensed (also enforced as a release blocker unless the no-music profile is approved)","conds":[["licensing.licensedTracks","==","licensing.tracks","zero"],["licensing.licensedTracks",">=",0,"u"],["licensing.licensedTracks","<=","licensing.tracks","u"]],"neg":[{"metrics.licensing.licensedTracks":0}]},"export-recovery":{"areas":["platform-exports"],"why":"interrupted recordings and renders recover without corrupting the output clip","conds":[["recovery.corruptedOutputs","==",0,"h"],["recovery.corruptedOutputs",">=",0,"u"]],"neg":[{"metrics.recovery.corruptedOutputs":1}]}}};
cli(LENS, import.meta.url);
```

## fixtures/good-pack.json (synthetic)

```json
{
 "packId": "example-10-pack",
 "status": "VALID",
 "gitSha": "example-git-sha",
 "liveSha": "example-live-sha",
 "synthetic": true,
 "note": "Synthetic worked example for engine tests and onboarding: a 40-second 30 fps trailer (1,200 picture frames per cut, 12 shots, 8 caption cues) exported in wide and vertical formats. Not a measurement of any game; replace every value with data from your own evidence pack.",
 "profile": {
  "maxLengthS": 90,
  "maxHookS": 5,
  "endCardItems": [
   "title",
   "platforms",
   "release-window",
   "call-to-action"
  ],
  "targetLufs": -14,
  "lufsTolerance": 1,
  "maxTruePeakDb": -1,
  "maxAvSyncMs": 45,
  "minCaptionMatch": 0.95,
  "deliveryCuts": [
   "wide",
   "vertical"
  ],
  "cropCuts": [
   "vertical"
  ],
  "reviewChannels": [
   "picture",
   "audio",
   "captions",
   "title",
   "filename",
   "metadata"
  ],
  "cases": {
   "finalReview": [
    {
     "id": "wide-picture",
     "cut": "wide",
     "channel": "picture",
     "expectedUnits": 1200
    },
    {
     "id": "wide-audio",
     "cut": "wide",
     "channel": "audio",
     "expectedUnits": 40
    },
    {
     "id": "wide-captions",
     "cut": "wide",
     "channel": "captions",
     "expectedUnits": 8
    },
    {
     "id": "wide-title",
     "cut": "wide",
     "channel": "title",
     "expectedUnits": 1
    },
    {
     "id": "wide-filename",
     "cut": "wide",
     "channel": "filename",
     "expectedUnits": 1
    },
    {
     "id": "wide-metadata",
     "cut": "wide",
     "channel": "metadata",
     "expectedUnits": 1
    },
    {
     "id": "vertical-picture",
     "cut": "vertical",
     "channel": "picture",
     "expectedUnits": 1200
    },
    {
     "id": "vertical-audio",
     "cut": "vertical",
     "channel": "audio",
     "expectedUnits": 40
    },
    {
     "id": "vertical-captions",
     "cut": "vertical",
     "channel": "captions",
     "expectedUnits": 8
    },
    {
     "id": "vertical-title",
     "cut": "vertical",
     "channel": "title",
     "expectedUnits": 1
    },
    {
     "id": "vertical-filename",
     "cut": "vertical",
     "channel": "filename",
     "expectedUnits": 1
    },
    {
     "id": "vertical-metadata",
     "cut": "vertical",
     "channel": "metadata",
     "expectedUnits": 1
    }
   ],
   "cropChecks": [
    {
     "id": "vertical",
     "cut": "vertical",
     "shots": 12
    }
   ],
   "decodedCuts": [
    {
     "id": "wide",
     "width": 1920,
     "height": 1080,
     "fps": 30,
     "codec": "h264",
     "maxLengthS": 90
    },
    {
     "id": "vertical",
     "width": 1080,
     "height": 1920,
     "fps": 30,
     "codec": "h264",
     "maxLengthS": 60
    }
   ],
   "cutLoudness": [
    {
     "id": "wide",
     "targetLufs": -14,
     "lufsTolerance": 1,
     "maxTruePeakDb": -1
    },
    {
     "id": "vertical",
     "targetLufs": -14,
     "lufsTolerance": 1,
     "maxTruePeakDb": -1
    }
   ],
   "captionAlignment": [
    {
     "id": "cue-01",
     "cue": "cue-01",
     "caption": "cue-01",
     "maxOffsetMs": 90
    },
    {
     "id": "cue-02",
     "cue": "cue-02",
     "caption": "cue-02",
     "maxOffsetMs": 90
    },
    {
     "id": "cue-03",
     "cue": "cue-03",
     "caption": "cue-03",
     "maxOffsetMs": 90
    },
    {
     "id": "cue-04",
     "cue": "cue-04",
     "caption": "cue-04",
     "maxOffsetMs": 90
    },
    {
     "id": "cue-05",
     "cue": "cue-05",
     "caption": "cue-05",
     "maxOffsetMs": 90
    },
    {
     "id": "cue-06",
     "cue": "cue-06",
     "caption": "cue-06",
     "maxOffsetMs": 90
    },
    {
     "id": "cue-07",
     "cue": "cue-07",
     "caption": "cue-07",
     "maxOffsetMs": 90
    },
    {
     "id": "cue-08",
     "cue": "cue-08",
     "caption": "cue-08",
     "maxOffsetMs": 90
    }
   ],
   "editDecisions": [
    {
     "id": "shot-01",
     "shot": "opening-hook",
     "expectedBuild": "example-live-sha",
     "requireBuildLabel": false
    },
    {
     "id": "shot-02",
     "shot": "core-move",
     "expectedBuild": "example-live-sha",
     "requireBuildLabel": false
    },
    {
     "id": "shot-03",
     "shot": "challenge-1",
     "expectedBuild": "example-live-sha",
     "requireBuildLabel": false
    },
    {
     "id": "shot-04",
     "shot": "mechanics-1",
     "expectedBuild": "example-live-sha",
     "requireBuildLabel": false
    },
    {
     "id": "shot-05",
     "shot": "mechanics-2",
     "expectedBuild": "example-live-sha",
     "requireBuildLabel": false
    },
    {
     "id": "shot-06",
     "shot": "progression",
     "expectedBuild": "example-live-sha",
     "requireBuildLabel": false
    },
    {
     "id": "shot-07",
     "shot": "variety-1",
     "expectedBuild": "example-live-sha",
     "requireBuildLabel": false
    },
    {
     "id": "shot-08",
     "shot": "variety-2",
     "expectedBuild": "example-live-sha",
     "requireBuildLabel": false
    },
    {
     "id": "shot-09",
     "shot": "climax-1",
     "expectedBuild": "example-live-sha",
     "requireBuildLabel": false
    },
    {
     "id": "shot-10",
     "shot": "climax-2",
     "expectedBuild": "example-live-sha",
     "requireBuildLabel": false
    },
    {
     "id": "shot-11",
     "shot": "payoff",
     "expectedBuild": "example-live-sha",
     "requireBuildLabel": false
    },
    {
     "id": "shot-12",
     "shot": "end-card",
     "expectedBuild": "example-live-sha",
     "requireBuildLabel": false
    }
   ]
  }
 },
 "artifacts": [
  {
   "id": "art-shots",
   "kind": "capture",
   "path": "captures/shots.json",
   "sha256": null
  },
  {
   "id": "art-claims",
   "kind": "static",
   "path": "static/claims.json",
   "sha256": null
  },
  {
   "id": "art-edl",
   "kind": "static",
   "path": "static/edl.json",
   "sha256": null
  },
  {
   "id": "art-cropFraming",
   "kind": "capture",
   "path": "captures/cropFraming.json",
   "sha256": null
  },
  {
   "id": "art-redaction",
   "kind": "capture",
   "path": "captures/redaction.json",
   "sha256": null
  },
  {
   "id": "art-exports",
   "kind": "capture",
   "path": "captures/exports.json",
   "sha256": null
  },
  {
   "id": "art-safeAreas",
   "kind": "capture",
   "path": "captures/safeAreas.json",
   "sha256": null
  },
  {
   "id": "art-recovery",
   "kind": "capture",
   "path": "captures/recovery.json",
   "sha256": null
  },
  {
   "id": "art-captions",
   "kind": "capture",
   "path": "captures/captions.json",
   "sha256": null
  },
  {
   "id": "art-sound",
   "kind": "capture",
   "path": "captures/sound.json",
   "sha256": null
  },
  {
   "id": "art-licensing",
   "kind": "static",
   "path": "static/licensing.json",
   "sha256": null
  },
  {
   "id": "cap-169-review",
   "kind": "capture",
   "path": "captures/cap-169-review.json",
   "sha256": null
  },
  {
   "id": "sample-finalReview-wide-picture",
   "kind": "capture",
   "path": "receipts/finalReview/wide-picture.json",
   "sha256": null
  },
  {
   "id": "sample-finalReview-wide-audio",
   "kind": "capture",
   "path": "receipts/finalReview/wide-audio.json",
   "sha256": null
  },
  {
   "id": "sample-finalReview-wide-captions",
   "kind": "capture",
   "path": "receipts/finalReview/wide-captions.json",
   "sha256": null
  },
  {
   "id": "sample-finalReview-wide-title",
   "kind": "capture",
   "path": "receipts/finalReview/wide-title.json",
   "sha256": null
  },
  {
   "id": "sample-finalReview-wide-filename",
   "kind": "capture",
   "path": "receipts/finalReview/wide-filename.json",
   "sha256": null
  },
  {
   "id": "sample-finalReview-wide-metadata",
   "kind": "capture",
   "path": "receipts/finalReview/wide-metadata.json",
   "sha256": null
  },
  {
   "id": "sample-finalReview-vertical-picture",
   "kind": "capture",
   "path": "receipts/finalReview/vertical-picture.json",
   "sha256": null
  },
  {
   "id": "sample-finalReview-vertical-audio",
   "kind": "capture",
   "path": "receipts/finalReview/vertical-audio.json",
   "sha256": null
  },
  {
   "id": "sample-finalReview-vertical-captions",
   "kind": "capture",
   "path": "receipts/finalReview/vertical-captions.json",
   "sha256": null
  },
  {
   "id": "sample-finalReview-vertical-title",
   "kind": "capture",
   "path": "receipts/finalReview/vertical-title.json",
   "sha256": null
  },
  {
   "id": "sample-finalReview-vertical-filename",
   "kind": "capture",
   "path": "receipts/finalReview/vertical-filename.json",
   "sha256": null
  },
  {
   "id": "sample-finalReview-vertical-metadata",
   "kind": "capture",
   "path": "receipts/finalReview/vertical-metadata.json",
   "sha256": null
  },
  {
   "id": "sample-decodedCuts-wide",
   "kind": "capture",
   "path": "receipts/decodedCuts/wide.json",
   "sha256": null
  },
  {
   "id": "sample-decodedCuts-vertical",
   "kind": "capture",
   "path": "receipts/decodedCuts/vertical.json",
   "sha256": null
  },
  {
   "id": "sample-captionAlignment-cue-01",
   "kind": "capture",
   "path": "receipts/captionAlignment/cue-01.json",
   "sha256": null
  },
  {
   "id": "sample-captionAlignment-cue-02",
   "kind": "capture",
   "path": "receipts/captionAlignment/cue-02.json",
   "sha256": null
  },
  {
   "id": "sample-captionAlignment-cue-03",
   "kind": "capture",
   "path": "receipts/captionAlignment/cue-03.json",
   "sha256": null
  },
  {
   "id": "sample-captionAlignment-cue-04",
   "kind": "capture",
   "path": "receipts/captionAlignment/cue-04.json",
   "sha256": null
  },
  {
   "id": "sample-captionAlignment-cue-05",
   "kind": "capture",
   "path": "receipts/captionAlignment/cue-05.json",
   "sha256": null
  },
  {
   "id": "sample-captionAlignment-cue-06",
   "kind": "capture",
   "path": "receipts/captionAlignment/cue-06.json",
   "sha256": null
  },
  {
   "id": "sample-captionAlignment-cue-07",
   "kind": "capture",
   "path": "receipts/captionAlignment/cue-07.json",
   "sha256": null
  },
  {
   "id": "sample-captionAlignment-cue-08",
   "kind": "capture",
   "path": "receipts/captionAlignment/cue-08.json",
   "sha256": null
  },
  {
   "id": "sample-editDecisions-shot-01",
   "kind": "static",
   "path": "receipts/editDecisions/shot-01.json",
   "sha256": null
  },
  {
   "id": "sample-editDecisions-shot-02",
   "kind": "static",
   "path": "receipts/editDecisions/shot-02.json",
   "sha256": null
  },
  {
   "id": "sample-editDecisions-shot-03",
   "kind": "static",
   "path": "receipts/editDecisions/shot-03.json",
   "sha256": null
  },
  {
   "id": "sample-editDecisions-shot-04",
   "kind": "static",
   "path": "receipts/editDecisions/shot-04.json",
   "sha256": null
  },
  {
   "id": "sample-editDecisions-shot-05",
   "kind": "static",
   "path": "receipts/editDecisions/shot-05.json",
   "sha256": null
  },
  {
   "id": "sample-editDecisions-shot-06",
   "kind": "static",
   "path": "receipts/editDecisions/shot-06.json",
   "sha256": null
  },
  {
   "id": "sample-editDecisions-shot-07",
   "kind": "static",
   "path": "receipts/editDecisions/shot-07.json",
   "sha256": null
  },
  {
   "id": "sample-editDecisions-shot-08",
   "kind": "static",
   "path": "receipts/editDecisions/shot-08.json",
   "sha256": null
  },
  {
   "id": "sample-editDecisions-shot-09",
   "kind": "static",
   "path": "receipts/editDecisions/shot-09.json",
   "sha256": null
  },
  {
   "id": "sample-editDecisions-shot-10",
   "kind": "static",
   "path": "receipts/editDecisions/shot-10.json",
   "sha256": null
  },
  {
   "id": "sample-editDecisions-shot-11",
   "kind": "static",
   "path": "receipts/editDecisions/shot-11.json",
   "sha256": null
  },
  {
   "id": "sample-editDecisions-shot-12",
   "kind": "static",
   "path": "receipts/editDecisions/shot-12.json",
   "sha256": null
  },
  {
   "id": "sample-cropChecks-vertical",
   "kind": "capture",
   "path": "receipts/cropChecks/vertical.json",
   "sha256": null
  },
  {
   "id": "sample-cutLoudness-wide",
   "kind": "capture",
   "path": "receipts/cutLoudness/wide.json",
   "sha256": null
  },
  {
   "id": "sample-cutLoudness-vertical",
   "kind": "capture",
   "path": "receipts/cutLoudness/vertical.json",
   "sha256": null
  }
 ],
 "metrics": {
  "shots": {
   "artifact": "art-shots",
   "total": 12,
   "fromGradedBuild": 12,
   "labelledComparisonShots": 0,
   "unlabelledOlderBuildShots": 0,
   "namedInPack": 12
  },
  "claims": {
   "artifact": "art-claims",
   "claimsMade": 9,
   "claimsChecked": 9,
   "unavailableImplied": 0
  },
  "edl": {
   "artifact": "art-edl",
   "sourceClipsRecorded": true,
   "decisionsRecorded": 12,
   "firstGameplayS": 2.5,
   "endCardHas": [
    "title",
    "platforms",
    "release-window",
    "call-to-action"
   ]
  },
  "cropFraming": {
   "artifact": "art-cropFraming",
   "shotsWithActionPoint": 12,
   "shots": 12,
   "hudContextKept": true,
   "cutsChecked": [
    "vertical"
   ]
  },
  "redaction": {
   "artifact": "art-redaction",
   "namesVisibleUnredacted": 0,
   "framesScanned": 2400,
   "totalFrames": 2400
  },
  "exports": {
   "artifact": "art-exports",
   "lengthS": 40,
   "independentDecodeOk": true,
   "avSyncMs": 18,
   "rendered": true,
   "measuredCases": 2
  },
  "safeAreas": {
   "artifact": "art-safeAreas",
   "cutsChecked": [
    "wide",
    "vertical"
   ],
   "clippedCaptionsOrUi": 0,
   "platformOverlayCollisions": 0
  },
  "recovery": {
   "artifact": "art-recovery",
   "interruptionsInjected": 2,
   "corruptedOutputs": 0
  },
  "captions": {
   "artifact": "art-captions",
   "matchedCues": 8,
   "totalCues": 8
  },
  "sound": {
   "artifact": "art-sound",
   "integratedLufs": -14.2,
   "truePeakDb": -1.2,
   "checkedOnDecodedFile": true,
   "measuredCases": 2
  },
  "licensing": {
   "artifact": "art-licensing",
   "tracks": 2,
   "licensedTracks": 2
  }
 },
 "judgements": {
  "readable-story:2": {
   "level": 3,
   "judge": "owner-review",
   "evidenceIds": [
    "cap-169-review"
   ],
   "note": "Example only: a named reviewer watched the main wide cut."
  }
 },
 "receipts": {
  "finalReview": [
   {
    "id": "wide-picture",
    "liveSha": "example-live-sha",
    "artifact": "sample-finalReview-wide-picture",
    "cut": "wide",
    "channel": "picture",
    "expectedUnits": 1200,
    "checkedUnits": 1200,
    "hits": 0,
    "reviewer": "review-role",
    "deliverable": "art-exports"
   },
   {
    "id": "wide-audio",
    "liveSha": "example-live-sha",
    "artifact": "sample-finalReview-wide-audio",
    "cut": "wide",
    "channel": "audio",
    "expectedUnits": 40,
    "checkedUnits": 40,
    "hits": 0,
    "reviewer": "review-role",
    "deliverable": "art-exports"
   },
   {
    "id": "wide-captions",
    "liveSha": "example-live-sha",
    "artifact": "sample-finalReview-wide-captions",
    "cut": "wide",
    "channel": "captions",
    "expectedUnits": 8,
    "checkedUnits": 8,
    "hits": 0,
    "reviewer": "review-role",
    "deliverable": "art-exports"
   },
   {
    "id": "wide-title",
    "liveSha": "example-live-sha",
    "artifact": "sample-finalReview-wide-title",
    "cut": "wide",
    "channel": "title",
    "expectedUnits": 1,
    "checkedUnits": 1,
    "hits": 0,
    "reviewer": "review-role",
    "deliverable": "art-exports"
   },
   {
    "id": "wide-filename",
    "liveSha": "example-live-sha",
    "artifact": "sample-finalReview-wide-filename",
    "cut": "wide",
    "channel": "filename",
    "expectedUnits": 1,
    "checkedUnits": 1,
    "hits": 0,
    "reviewer": "review-role",
    "deliverable": "art-exports"
   },
   {
    "id": "wide-metadata",
    "liveSha": "example-live-sha",
    "artifact": "sample-finalReview-wide-metadata",
    "cut": "wide",
    "channel": "metadata",
    "expectedUnits": 1,
    "checkedUnits": 1,
    "hits": 0,
    "reviewer": "review-role",
    "deliverable": "art-exports"
   },
   {
    "id": "vertical-picture",
    "liveSha": "example-live-sha",
    "artifact": "sample-finalReview-vertical-picture",
    "cut": "vertical",
    "channel": "picture",
    "expectedUnits": 1200,
    "checkedUnits": 1200,
    "hits": 0,
    "reviewer": "review-role",
    "deliverable": "art-exports"
   },
   {
    "id": "vertical-audio",
    "liveSha": "example-live-sha",
    "artifact": "sample-finalReview-vertical-audio",
    "cut": "vertical",
    "channel": "audio",
    "expectedUnits": 40,
    "checkedUnits": 40,
    "hits": 0,
    "reviewer": "review-role",
    "deliverable": "art-exports"
   },
   {
    "id": "vertical-captions",
    "liveSha": "example-live-sha",
    "artifact": "sample-finalReview-vertical-captions",
    "cut": "vertical",
    "channel": "captions",
    "expectedUnits": 8,
    "checkedUnits": 8,
    "hits": 0,
    "reviewer": "review-role",
    "deliverable": "art-exports"
   },
   {
    "id": "vertical-title",
    "liveSha": "example-live-sha",
    "artifact": "sample-finalReview-vertical-title",
    "cut": "vertical",
    "channel": "title",
    "expectedUnits": 1,
    "checkedUnits": 1,
    "hits": 0,
    "reviewer": "review-role",
    "deliverable": "art-exports"
   },
   {
    "id": "vertical-filename",
    "liveSha": "example-live-sha",
    "artifact": "sample-finalReview-vertical-filename",
    "cut": "vertical",
    "channel": "filename",
    "expectedUnits": 1,
    "checkedUnits": 1,
    "hits": 0,
    "reviewer": "review-role",
    "deliverable": "art-exports"
   },
   {
    "id": "vertical-metadata",
    "liveSha": "example-live-sha",
    "artifact": "sample-finalReview-vertical-metadata",
    "cut": "vertical",
    "channel": "metadata",
    "expectedUnits": 1,
    "checkedUnits": 1,
    "hits": 0,
    "reviewer": "review-role",
    "deliverable": "art-exports"
   }
  ],
  "cropChecks": [
   {
    "id": "vertical",
    "liveSha": "example-live-sha",
    "artifact": "sample-cropChecks-vertical",
    "cut": "vertical",
    "shots": 12,
    "shotsWithActionPoint": 12,
    "hudContextKept": true
   }
  ],
  "decodedCuts": [
   {
    "id": "wide",
    "liveSha": "example-live-sha",
    "artifact": "sample-decodedCuts-wide",
    "width": 1920,
    "height": 1080,
    "fps": 30,
    "codec": "h264",
    "decoder": "independent-reader",
    "rights": "art-licensing",
    "lengthS": 40
   },
   {
    "id": "vertical",
    "liveSha": "example-live-sha",
    "artifact": "sample-decodedCuts-vertical",
    "width": 1080,
    "height": 1920,
    "fps": 30,
    "codec": "h264",
    "decoder": "independent-reader",
    "rights": "art-licensing",
    "lengthS": 40
   }
  ],
  "cutLoudness": [
   {
    "id": "wide",
    "liveSha": "example-live-sha",
    "artifact": "sample-cutLoudness-wide",
    "integratedLufs": -14.2,
    "targetLufs": -14,
    "truePeakDb": -1.2,
    "decoder": "independent-reader"
   },
   {
    "id": "vertical",
    "liveSha": "example-live-sha",
    "artifact": "sample-cutLoudness-vertical",
    "integratedLufs": -14,
    "targetLufs": -14,
    "truePeakDb": -1.1,
    "decoder": "independent-reader"
   }
  ],
  "captionAlignment": [
   {
    "id": "cue-01",
    "liveSha": "example-live-sha",
    "artifact": "sample-captionAlignment-cue-01",
    "cue": "cue-01",
    "caption": "cue-01",
    "captionMs": 1985,
    "cueMs": 2000
   },
   {
    "id": "cue-02",
    "liveSha": "example-live-sha",
    "artifact": "sample-captionAlignment-cue-02",
    "cue": "cue-02",
    "caption": "cue-02",
    "captionMs": 6020,
    "cueMs": 6000
   },
   {
    "id": "cue-03",
    "liveSha": "example-live-sha",
    "artifact": "sample-captionAlignment-cue-03",
    "cue": "cue-03",
    "caption": "cue-03",
    "captionMs": 10982,
    "cueMs": 11000
   },
   {
    "id": "cue-04",
    "liveSha": "example-live-sha",
    "artifact": "sample-captionAlignment-cue-04",
    "cue": "cue-04",
    "caption": "cue-04",
    "captionMs": 16025,
    "cueMs": 16000
   },
   {
    "id": "cue-05",
    "liveSha": "example-live-sha",
    "artifact": "sample-captionAlignment-cue-05",
    "cue": "cue-05",
    "caption": "cue-05",
    "captionMs": 20988,
    "cueMs": 21000
   },
   {
    "id": "cue-06",
    "liveSha": "example-live-sha",
    "artifact": "sample-captionAlignment-cue-06",
    "cue": "cue-06",
    "caption": "cue-06",
    "captionMs": 26022,
    "cueMs": 26000
   },
   {
    "id": "cue-07",
    "liveSha": "example-live-sha",
    "artifact": "sample-captionAlignment-cue-07",
    "cue": "cue-07",
    "caption": "cue-07",
    "captionMs": 30981,
    "cueMs": 31000
   },
   {
    "id": "cue-08",
    "liveSha": "example-live-sha",
    "artifact": "sample-captionAlignment-cue-08",
    "cue": "cue-08",
    "caption": "cue-08",
    "captionMs": 36016,
    "cueMs": 36000
   }
  ],
  "editDecisions": [
   {
    "id": "shot-01",
    "liveSha": "example-live-sha",
    "artifact": "sample-editDecisions-shot-01",
    "shot": "opening-hook",
    "sourceBuild": "example-live-sha",
    "buildLabelVisible": false,
    "sourceClip": "art-shots",
    "inFrame": 0,
    "outFrame": 100,
    "decision": "keep"
   },
   {
    "id": "shot-02",
    "liveSha": "example-live-sha",
    "artifact": "sample-editDecisions-shot-02",
    "shot": "core-move",
    "sourceBuild": "example-live-sha",
    "buildLabelVisible": false,
    "sourceClip": "art-shots",
    "inFrame": 100,
    "outFrame": 200,
    "decision": "keep"
   },
   {
    "id": "shot-03",
    "liveSha": "example-live-sha",
    "artifact": "sample-editDecisions-shot-03",
    "shot": "challenge-1",
    "sourceBuild": "example-live-sha",
    "buildLabelVisible": false,
    "sourceClip": "art-shots",
    "inFrame": 200,
    "outFrame": 300,
    "decision": "keep"
   },
   {
    "id": "shot-04",
    "liveSha": "example-live-sha",
    "artifact": "sample-editDecisions-shot-04",
    "shot": "mechanics-1",
    "sourceBuild": "example-live-sha",
    "buildLabelVisible": false,
    "sourceClip": "art-shots",
    "inFrame": 300,
    "outFrame": 400,
    "decision": "keep"
   },
   {
    "id": "shot-05",
    "liveSha": "example-live-sha",
    "artifact": "sample-editDecisions-shot-05",
    "shot": "mechanics-2",
    "sourceBuild": "example-live-sha",
    "buildLabelVisible": false,
    "sourceClip": "art-shots",
    "inFrame": 400,
    "outFrame": 500,
    "decision": "keep"
   },
   {
    "id": "shot-06",
    "liveSha": "example-live-sha",
    "artifact": "sample-editDecisions-shot-06",
    "shot": "progression",
    "sourceBuild": "example-live-sha",
    "buildLabelVisible": false,
    "sourceClip": "art-shots",
    "inFrame": 500,
    "outFrame": 600,
    "decision": "keep"
   },
   {
    "id": "shot-07",
    "liveSha": "example-live-sha",
    "artifact": "sample-editDecisions-shot-07",
    "shot": "variety-1",
    "sourceBuild": "example-live-sha",
    "buildLabelVisible": false,
    "sourceClip": "art-shots",
    "inFrame": 600,
    "outFrame": 700,
    "decision": "keep"
   },
   {
    "id": "shot-08",
    "liveSha": "example-live-sha",
    "artifact": "sample-editDecisions-shot-08",
    "shot": "variety-2",
    "sourceBuild": "example-live-sha",
    "buildLabelVisible": false,
    "sourceClip": "art-shots",
    "inFrame": 700,
    "outFrame": 800,
    "decision": "keep"
   },
   {
    "id": "shot-09",
    "liveSha": "example-live-sha",
    "artifact": "sample-editDecisions-shot-09",
    "shot": "climax-1",
    "sourceBuild": "example-live-sha",
    "buildLabelVisible": false,
    "sourceClip": "art-shots",
    "inFrame": 800,
    "outFrame": 900,
    "decision": "keep"
   },
   {
    "id": "shot-10",
    "liveSha": "example-live-sha",
    "artifact": "sample-editDecisions-shot-10",
    "shot": "climax-2",
    "sourceBuild": "example-live-sha",
    "buildLabelVisible": false,
    "sourceClip": "art-shots",
    "inFrame": 900,
    "outFrame": 1000,
    "decision": "keep"
   },
   {
    "id": "shot-11",
    "liveSha": "example-live-sha",
    "artifact": "sample-editDecisions-shot-11",
    "shot": "payoff",
    "sourceBuild": "example-live-sha",
    "buildLabelVisible": false,
    "sourceClip": "art-shots",
    "inFrame": 1000,
    "outFrame": 1100,
    "decision": "keep"
   },
   {
    "id": "shot-12",
    "liveSha": "example-live-sha",
    "artifact": "sample-editDecisions-shot-12",
    "shot": "end-card",
    "sourceBuild": "example-live-sha",
    "buildLabelVisible": false,
    "sourceClip": "art-shots",
    "inFrame": 1100,
    "outFrame": 1200,
    "decision": "keep"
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
