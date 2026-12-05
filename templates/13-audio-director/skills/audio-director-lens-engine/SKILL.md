---
name: audio-director-lens-engine
description: "Use before the first grade: write the Sound Effects and Adaptive Music Director engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Sound Effects and Adaptive Music Director: lens engine

A full copy of the kit already has these seven files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `audio-director-lens-engine-part-2` and `audio-director-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the seven files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Sound Effects and Adaptive Music Director lens 1.4.0 for rubric gbf-13-audio-director v1.8.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.4.0","intakeCheck":"engine/check-intake.mjs","rubric":{"id":"gbf-13-audio-director","version":"1.8.0","hash":"sha256:075dc3a6ccfc04cfd53919662075caf7f72b15cd4efb2ecc78232329a658c4bf","sampleFields":{"load":["startLatencyMs"],"gesture":["firstInputHandlerMs"],"music":["statesObserved"],"mix":["worstCaseRecordings"],"voices":["peakVoices"],"spatial":["directionTrials"],"captions":["spokenLines"],"lifecycle":["sessionsTested"],"micFallback":["tested"],"ducking":["triggerCases"],"latency":["actionToSoundMs"]},"releaseBlockers":[],"lines":[{"id":"load-and-start:1","weight":10,"passAt":3,"evidence":"trace","name":"Load cost and asset streaming","level4":"Cold audio bytes stay within profile.maxColdAudioBytes and p95 start latency stays within profile.maxAudioStartMs.","level0":"Cold audio load bytes exceed profile.hardColdAudioBytes for the first playable session."},{"id":"load-and-start:2","weight":10,"passAt":3,"evidence":"trace","name":"Audio start on first input","level4":"First-input handler p95 stays within profile.maxFirstInputHandlerMs on profile.audioDevice.","level0":"First-input audio start p95 handler time exceeds profile.hardFirstInputHandlerMs on profile.audioDevice."},{"receipts":[{"name":"transitions","description":"Capture scheduledMs, actualStartMs, expectedGainChangeDb and RMS levels (gainBeforeDb, gainAfterDb) across each approved splice, including an interrupted fade. The engine derives scheduleErrorMs = absdiff(actualStartMs, scheduledMs), gainChangeDb = diff(gainAfterDb, gainBeforeDb) and gainJumpErrorDb = absdiff(gainChangeDb, expectedGainChangeDb).","fields":{"fromState":"text","toState":"text","interruption":"bool","scheduledMs":"number","actualStartMs":"number","expectedGainChangeDb":"number","gainBeforeDb":"number","gainAfterDb":"number"},"derive":{"scheduleErrorMs":["absdiff","actualStartMs","scheduledMs"],"gainChangeDb":["diff","gainAfterDb","gainBeforeDb"],"gainJumpErrorDb":["absdiff","gainChangeDb","expectedGainChangeDb"]},"tests":[["fromState","==","case.fromState",0],["toState","==","case.toState",0],["interruption","==","case.interruption",1],["expectedGainChangeDb","==","case.expectedGainChangeDb",1],["scheduleErrorMs","<=","profile.maxScheduleErrorMs",1],["gainJumpErrorDb","<=","profile.maxGainJumpDb",1]]}],"id":"music-and-mix:1","weight":10,"passAt":3,"evidence":"capture","name":"Music system","level4":"Every music state in profile.musicStates is observed and all approved transitions receipts pass timing and expected gain-change budgets; stem count is not mandated.","level0":"At least one approved transition receipt played the wrong fromState or toState."},{"id":"music-and-mix:2","weight":10,"passAt":3,"evidence":"capture","name":"Essential cues stand out in the busiest mix","level4":"Every essential cue stays at or above profile.minCueSeparationDb in the busiest representative recordings.","level0":"At least one essential cue margin falls below profile.hardCueSeparationDb in worst-case stem or bus-metered recordings, burying the cue in the mix."},{"receipts":[{"name":"mixedPeak","description":"Decode the recorded output from a worst-case overlapping cue burst. Measure true peak with the declared meter and keep the recording.","fields":{"meter":"text","simultaneous":"positive","truePeakDb":"number"},"tests":[["simultaneous",">",1,1],["truePeakDb","<=","profile.maxTruePeakDb",2],["truePeakDb","<=","profile.hardTruePeakDb",0]]}],"id":"loudness-and-voices:1","weight":10,"passAt":3,"evidence":"capture","name":"Loudness and true-peak limiting","level4":"Integrated loudness and true peak from a fresh recording meeting profile.minLoudnessWindowS and every approved mixedPeak case stay within profile.maxTruePeakDb and profile.lufsTolerance.","level0":"Measured true peak or a decoded mixedPeak burst exceeds profile.hardTruePeakDb."},{"receipts":[{"name":"voiceStress","description":"Trigger overlapping cues beyond the cap while playing essential gameplay cues. Record admitted, stolen, essential cues stolen and remaining voices from the mixer trace.","fields":{"attempted":"positive","cap":"positive","peak":"positive","stolen":"count","essentialStolen":"count","activeAfterStop":"count"},"tests":[["cap","==","profile.voiceCap",1],["attempted",">","row.cap",1],["peak","<=","row.cap",1],["stolen",">",0,1],["essentialStolen","==",0,0],["activeAfterStop","==",0,1]]}],"id":"loudness-and-voices:2","weight":10,"passAt":3,"evidence":"trace","name":"Active voice cap and stealing on the target device","level4":"Peak active voices stay within profile.voiceCap on profile.audioDevice and every approved voiceStress case steals non-essential voices cleanly with zero essential cues stolen and zero active voices after stop.","level0":"Peak active voices exceed profile.hardVoiceCap on the target device, or a voiceStress burst steals an essential gameplay cue."},{"id":"space-and-variety:1","weight":10,"passAt":3,"evidence":"capture","name":"Spatial direction identification","level4":"Direction identification Wilson lower bound meets or exceeds profile.minSpatialDirectionLow across profile.directionChoices response alternatives in listener trials.","level0":"Direction identification Wilson lower bound falls below profile.hardSpatialDirectionLow for profile.directionChoices response alternatives."},{"id":"space-and-variety:2","weight":10,"passAt":3,"evidence":"capture","name":"Same-cue repeat rate and sample variety","level4":"Maximum same-cue repeats per second stay within profile.maxSameCuePerSecond and consecutive identical sample runs stay within profile.maxIdenticalConsecutive.","level0":"A single cue repeats faster than profile.hardSameCuePerSecond, creating a cue storm in recordings."},{"receipts":[{"name":"captionEvents","description":"Match each scheduled utterance (utteranceMs) to its displayed caption (captionMs) and text. The engine derives offsetMs = absdiff(captionMs, utteranceMs) so early, late and fractional-millisecond offsets are measured accurately.","fields":{"cue":"text","caption":"text","utteranceMs":"number","captionMs":"number"},"derive":{"offsetMs":["absdiff","captionMs","utteranceMs"]},"tests":[["cue","==","case.cue",1],["caption","==","case.caption",0],["offsetMs","<=","profile.maxCaptionOffsetMs",1]],"population":"metrics.captions.spokenLines"}],"id":"voice-and-lifecycle:1","weight":10,"passAt":3,"evidence":"trace","name":"Spoken lines and captions","level4":"Captions match every spoken line event by event and all approved captionEvents cases pass within profile.maxCaptionOffsetMs.","level0":"One or more spoken lines lack matching captions (captions.captionedMatching differs from captions.spokenLines), or a traced utterance is paired with the wrong caption text."},{"id":"voice-and-lifecycle:2","weight":10,"passAt":3,"evidence":"capture","name":"Lifecycle (mute, backgrounding, start rules, memory)","level4":"Audio starts, mutes, handles blocked start, resumes cleanly after backgrounding and leaks zero nodes across at least profile.leakSessions sessions.","level0":"Audio does not recover after backgrounding or interruption."}],"profiles":{"no-input-unlock":{"reason":"Native or console build whose audio initializes before player input, so browser first-input unlock latency does not apply. Select only after the owner approves it, before scoring.","weights":{"load-and-start:1":20,"load-and-start:2":0}},"no-music":{"reason":"The game has no music system. Select only after the owner approves it, before scoring.","weights":{"music-and-mix:1":0,"music-and-mix:2":20}},"no-spoken-lines":{"reason":"The game has no spoken lines. Select only after the owner approves it, before scoring.","weights":{"voice-and-lifecycle:1":0,"voice-and-lifecycle:2":20}},"no-spatial-audio":{"reason":"The game has no positional or occluded sound. Select only after the owner approves it, before scoring.","weights":{"space-and-variety:1":0,"space-and-variety:2":20}}}},"lines":{"load-and-start:1":{"kind":"computed","areas":["load"],"why":"cold audio bytes (soft and hard budgets) and p95 start latency within profile budgets","conds":[["load.coldBytes",">=",0,"u"],["P.maxColdAudioBytes",">=",0,"u"],["P.hardColdAudioBytes",">=","P.maxColdAudioBytes","u"],["min(load.startLatencyMs)",">=",0,"u"],["P.maxAudioStartMs",">=",0,"u"],["load.coldBytes","<=","P.hardColdAudioBytes","zero"],["load.coldBytes","<=","P.maxColdAudioBytes","d"],["p95(load.startLatencyMs)","<=","P.maxAudioStartMs","d"]],"neg":[],"cases":[{"id":"load-and-start:1#neg-bytes","expect":"U","set":{"metrics.load.coldBytes":-1}},{"id":"load-and-start:1#neg-bytes-budget","expect":"U","set":{"profile.maxColdAudioBytes":-1}},{"id":"load-and-start:1#hard-bytes-below-max","expect":"U","set":{"profile.hardColdAudioBytes":4000000}},{"id":"load-and-start:1#neg-latency","expect":"U","set":{"metrics.load.startLatencyMs":[-5,60,80]}},{"id":"load-and-start:1#neg-latency-budget","expect":"U","set":{"profile.maxAudioStartMs":-1}},{"id":"load-and-start:1#cold-bytes-soft","expect":2,"set":{"metrics.load.coldBytes":8000000}},{"id":"load-and-start:1#cold-bytes-hard","expect":0,"set":{"metrics.load.coldBytes":14000000}},{"id":"load-and-start:1#latency","expect":2,"set":{"metrics.load.startLatencyMs":[120,180,210,240]}}]},"load-and-start:2":{"kind":"computed","why":"first-input handler time (soft and hard budgets) on the least capable supported device","conds":[["min(gesture.firstInputHandlerMs)",">=",0,"u"],["P.maxFirstInputHandlerMs",">=",0,"u"],["P.hardFirstInputHandlerMs",">=","P.maxFirstInputHandlerMs","u"],["gesture.device","==","P.audioDevice","u"],["p95(gesture.firstInputHandlerMs)","<=","P.hardFirstInputHandlerMs","zero"],["p95(gesture.firstInputHandlerMs)","<=","P.maxFirstInputHandlerMs","d"]],"neg":[],"cases":[{"id":"load-and-start:2#neg-handler","expect":"U","set":{"metrics.gesture.firstInputHandlerMs":[-1,12,18]}},{"id":"load-and-start:2#neg-budget","expect":"U","set":{"profile.maxFirstInputHandlerMs":-1}},{"id":"load-and-start:2#hard-below-max","expect":"U","set":{"profile.hardFirstInputHandlerMs":30}},{"id":"load-and-start:2#wrong-device","expect":"U","set":{"metrics.gesture.device":"desktop"}},{"id":"load-and-start:2#soft-handler","expect":2,"set":{"metrics.gesture.firstInputHandlerMs":[25,35,48,68,72]}},{"id":"load-and-start:2#slow-handler","expect":0,"set":{"metrics.gesture.firstInputHandlerMs":[40,70,90,120]}}]},"music-and-mix:1":{"kind":"computed","why":"every required music state from profile.musicStates is observed and transition receipts pass timing and expected gain-change limits","conds":[["P.maxGainJumpDb",">=",0,"u"],["P.maxScheduleErrorMs",">=",0,"u"],["missing(music.statesObserved,P.musicStates)","==",0,"d"]],"neg":[],"cases":[{"id":"music-and-mix:1#neg-jump-budget","expect":"U","set":{"profile.maxGainJumpDb":-1}},{"id":"music-and-mix:1#neg-sched-budget","expect":"U","set":{"profile.maxScheduleErrorMs":-1}},{"id":"music-and-mix:1#missing-state","expect":2,"set":{"metrics.music.statesObserved":["browse"]}},{"id":"transitions#wrong-from-state","expect":0,"set":{"receipts.transitions.0.fromState":"menu"}},{"id":"transitions#wrong-to-state","expect":0,"set":{"receipts.transitions.0.toState":"menu"}},{"id":"transitions#wrong-interruption","expect":1,"set":{"receipts.transitions.0.interruption":true}},{"id":"transitions#wrong-expected-gain","expect":1,"set":{"receipts.transitions.0.expectedGainChangeDb":0}},{"id":"transitions#late","expect":1,"set":{"receipts.transitions.0.actualStartMs":4100}},{"id":"transitions#early","expect":1,"set":{"receipts.transitions.0.actualStartMs":3900}},{"id":"transitions#gain-jump-up","expect":1,"set":{"receipts.transitions.1.gainAfterDb":-10}},{"id":"transitions#gain-drop","expect":1,"set":{"receipts.transitions.1.gainAfterDb":-40}}]},"music-and-mix:2":{"kind":"computed","why":"essential cue margin over the bed in worst-case recordings","conds":[["P.hardCueSeparationDb","<=","P.minCueSeparationDb","u"],["min(mix.essentialCueMarginDb)",">=","P.hardCueSeparationDb","zero"],["min(mix.essentialCueMarginDb)",">=","P.minCueSeparationDb","d"]],"neg":[],"cases":[{"id":"music-and-mix:2#hard-over-min","expect":"U","set":{"profile.hardCueSeparationDb":8}},{"id":"music-and-mix:2#soft-margin","expect":2,"set":{"metrics.mix.essentialCueMarginDb":[8,2.5,9]}},{"id":"music-and-mix:2#masked-cue","expect":0,"set":{"metrics.mix.essentialCueMarginDb":[8,-2.5,9]}}],"areas":["audio-mix"]},"loudness-and-voices:1":{"kind":"computed","areas":["loudness"],"why":"integrated loudness and true peak (soft and hard ceilings) from a fresh recording meeting profile.minLoudnessWindowS","conds":[["P.lufsTolerance",">=",0,"u"],["P.minLoudnessWindowS",">",0,"u"],["loudness.recordingDurationS",">",0,"u"],["P.hardTruePeakDb",">=","P.maxTruePeakDb","u"],["loudness.freshRecording","true",null,"u"],["loudness.recordingDurationS",">=","P.minLoudnessWindowS","h"],["loudness.truePeakDb","<=","P.hardTruePeakDb","zero"],["loudness.truePeakDb","<=","P.maxTruePeakDb","d"],["absdiff(loudness.integratedLufs,P.targetLufs)","<=","P.lufsTolerance","d"]],"neg":[],"cases":[{"id":"loudness-and-voices:1#neg-tolerance","expect":"U","set":{"profile.lufsTolerance":-1}},{"id":"loudness-and-voices:1#bad-window-profile","expect":"U","set":{"profile.minLoudnessWindowS":0}},{"id":"loudness-and-voices:1#nonpos-duration","expect":"U","set":{"metrics.loudness.recordingDurationS":0}},{"id":"loudness-and-voices:1#hard-peak-below-max","expect":"U","set":{"profile.hardTruePeakDb":-2}},{"id":"loudness-and-voices:1#stale-recording","expect":"U","set":{"metrics.loudness.freshRecording":false}},{"id":"loudness-and-voices:1#short-recording","expect":1,"set":{"metrics.loudness.recordingDurationS":60}},{"id":"loudness-and-voices:1#true-peak-soft","expect":2,"set":{"metrics.loudness.truePeakDb":-0.5}},{"id":"loudness-and-voices:1#true-peak-hard","expect":0,"set":{"metrics.loudness.truePeakDb":0.4}},{"id":"loudness-and-voices:1#lufs-drift","expect":2,"set":{"metrics.loudness.integratedLufs":-11}},{"id":"mixedPeak#not-simultaneous","expect":1,"set":{"receipts.mixedPeak.0.simultaneous":1}},{"id":"mixedPeak#soft-peak","expect":2,"set":{"receipts.mixedPeak.0.truePeakDb":-0.5}},{"id":"mixedPeak#clipped","expect":0,"set":{"receipts.mixedPeak.0.truePeakDb":1}}]},"loudness-and-voices:2":{"kind":"computed","why":"voice count on the least capable supported device stays within soft and hard caps and essential cues are never stolen","conds":[["min(voices.peakVoices)",">=",0,"u"],["P.voiceCap",">=",1,"u"],["P.hardVoiceCap",">=","P.voiceCap","u"],["voices.device","==","P.audioDevice","u"],["max(voices.peakVoices)","<=","P.hardVoiceCap","zero"],["max(voices.peakVoices)","<=","P.voiceCap","d"]],"neg":[],"cases":[{"id":"loudness-and-voices:2#neg-voices","expect":"U","set":{"metrics.voices.peakVoices":[-2,18,24]}},{"id":"loudness-and-voices:2#zero-cap","expect":"U","set":{"profile.voiceCap":0}},{"id":"loudness-and-voices:2#hard-cap-below-cap","expect":"U","set":{"profile.hardVoiceCap":28}},{"id":"loudness-and-voices:2#wrong-device","expect":"U","set":{"metrics.voices.device":"desktop"}},{"id":"loudness-and-voices:2#soft-over-cap","expect":2,"set":{"metrics.voices.peakVoices":[18,35,27]}},{"id":"loudness-and-voices:2#over-cap","expect":0,"set":{"metrics.voices.peakVoices":[18,44,27]}},{"id":"voiceStress#wrong-cap","expect":1,"set":{"receipts.voiceStress.0.cap":24}},{"id":"voiceStress#not-over-cap","expect":1,"set":{"receipts.voiceStress.0.attempted":32}},{"id":"voiceStress#peak-over-cap","expect":1,"set":{"receipts.voiceStress.0.peak":34}},{"id":"voiceStress#leak","expect":1,"set":{"receipts.voiceStress.0.activeAfterStop":1}},{"id":"voiceStress#no-steal","expect":1,"set":{"receipts.voiceStress.0.stolen":0}},{"id":"voiceStress#essential-stolen","expect":0,"set":{"receipts.voiceStress.0.essentialStolen":1}}]},"space-and-variety:1":{"kind":"computed","why":"direction identification Wilson lower bound against response alternatives (directionChoices)","conds":[["spatial.directionCorrect",">=",0,"u"],["spatial.directionCorrect","<=","spatial.directionTrials","u"],["P.directionChoices",">=",2,"u"],["spatial.directionChoices","==","P.directionChoices","u"],["P.hardSpatialDirectionLow",">","ratio(1, P.directionChoices)","u"],["P.hardSpatialDirectionLow","<=","P.minSpatialDirectionLow","u"],["P.minSpatialDirectionLow","<=",1,"u"],["wilsonLow(spatial.directionCorrect,spatial.directionTrials)",">=","P.hardSpatialDirectionLow","zero"],["wilsonLow(spatial.directionCorrect,spatial.directionTrials)",">=","P.minSpatialDirectionLow","d"]],"neg":[],"cases":[{"id":"space-and-variety:1#neg-correct","expect":"U","set":{"metrics.spatial.directionCorrect":-0.5}},{"id":"space-and-variety:1#correct-over-trials","expect":"U","set":{"metrics.spatial.directionCorrect":40.5}},{"id":"space-and-variety:1#too-few-choices","expect":"U","set":{"profile.directionChoices":1.5,"metrics.spatial.directionChoices":1.5,"profile.hardSpatialDirectionLow":0.7}},{"id":"space-and-variety:1#choices-mismatch","expect":"U","set":{"metrics.spatial.directionChoices":8}},{"id":"space-and-variety:1#hard-at-chance","expect":"U","set":{"profile.hardSpatialDirectionLow":0.25}},{"id":"space-and-variety:1#hard-over-min","expect":"U","set":{"profile.hardSpatialDirectionLow":0.85}},{"id":"space-and-variety:1#bound-over-one","expect":"U","set":{"profile.minSpatialDirectionLow":1.2}},{"id":"space-and-variety:1#below-target","expect":2,"set":{"metrics.spatial.directionCorrect":31}},{"id":"space-and-variety:1#low-direction","expect":0,"set":{"metrics.spatial.directionCorrect":25}}]},"space-and-variety:2":{"kind":"computed","why":"same-cue repeat rate (soft and hard caps) and consecutive identical sample runs stay within profile limits","conds":[["variety.sameCuePerSecondMax",">=",0,"u"],["P.maxSameCuePerSecond",">=",0,"u"],["P.hardSameCuePerSecond",">=","P.maxSameCuePerSecond","u"],["variety.maxIdenticalConsecutive",">=",1,"u"],["P.maxIdenticalConsecutive",">=",1,"u"],["variety.sameCuePerSecondMax","<=","P.hardSameCuePerSecond","zero"],["variety.sameCuePerSecondMax","<=","P.maxSameCuePerSecond","d"],["variety.maxIdenticalConsecutive","<=","P.maxIdenticalConsecutive","d"]],"neg":[],"cases":[{"id":"space-and-variety:2#neg-rate","expect":"U","set":{"metrics.variety.sameCuePerSecondMax":-1}},{"id":"space-and-variety:2#neg-rate-budget","expect":"U","set":{"profile.maxSameCuePerSecond":-1}},{"id":"space-and-variety:2#hard-rate-below-max","expect":"U","set":{"profile.hardSameCuePerSecond":4}},{"id":"space-and-variety:2#zero-consec","expect":"U","set":{"metrics.variety.maxIdenticalConsecutive":0}},{"id":"space-and-variety:2#zero-consec-budget","expect":"U","set":{"profile.maxIdenticalConsecutive":0}},{"id":"space-and-variety:2#soft-rate","expect":2,"set":{"metrics.variety.sameCuePerSecondMax":8}},{"id":"space-and-variety:2#cue-storm","expect":0,"set":{"metrics.variety.sameCuePerSecondMax":14}},{"id":"space-and-variety:2#identical-repeat","expect":2,"set":{"metrics.variety.maxIdenticalConsecutive":3}}]},"voice-and-lifecycle:1":{"kind":"computed","why":"captions checked event by event against spoken lines","conds":[["captions.captionedMatching",">=",0,"u"],["captions.captionedMatching","<=","captions.spokenLines","u"],["P.maxCaptionOffsetMs",">=",0,"u"],["captions.captionedMatching","==","captions.spokenLines","zero"]],"neg":[],"areas":["sound-alternatives"],"cases":[{"id":"voice-and-lifecycle:1#neg-matching","expect":"U","set":{"metrics.captions.captionedMatching":-1}},{"id":"voice-and-lifecycle:1#matching-over-spoken","expect":"U","set":{"metrics.captions.captionedMatching":5}},{"id":"voice-and-lifecycle:1#neg-offset-budget","expect":"U","set":{"profile.maxCaptionOffsetMs":-1}},{"id":"voice-and-lifecycle:1#missing-caption","expect":0,"set":{"metrics.captions.captionedMatching":1}},{"id":"captionEvents#wrong-cue","expect":1,"set":{"receipts.captionEvents.0.cue":"other-cue"}},{"id":"captionEvents#wrong-event","expect":0,"set":{"receipts.captionEvents.0.caption":"different"}},{"id":"captionEvents#late-caption","expect":1,"set":{"receipts.captionEvents.0.captionMs":1340}},{"id":"captionEvents#early-caption","expect":1,"set":{"receipts.captionEvents.0.captionMs":1060}}]},"voice-and-lifecycle:2":{"kind":"computed","why":"resume, mute, blocked start handling and audio node cleanup across at least profile.leakSessions sessions","conds":[["P.leakSessions",">=",1,"u"],["lifecycle.leakedNodesAfterRepeatedSessions",">=",0,"u"],["lifecycle.resumeAfterBackground","true",null,"zero"],["lifecycle.muteRespected","true",null,"h"],["lifecycle.sessionsTested",">=","P.leakSessions","h"],["lifecycle.startBlockedHandled","true",null,"d"],["lifecycle.leakedNodesAfterRepeatedSessions","==",0,"d"]],"neg":[],"cases":[{"id":"voice-and-lifecycle:2#bad-leak-sessions","expect":"U","set":{"profile.leakSessions":0}},{"id":"voice-and-lifecycle:2#neg-leaks","expect":"U","set":{"metrics.lifecycle.leakedNodesAfterRepeatedSessions":-1}},{"id":"voice-and-lifecycle:2#no-resume","expect":0,"set":{"metrics.lifecycle.resumeAfterBackground":false}},{"id":"voice-and-lifecycle:2#mute-ignored","expect":1,"set":{"metrics.lifecycle.muteRespected":false}},{"id":"voice-and-lifecycle:2#too-few-sessions","expect":1,"set":{"metrics.lifecycle.sessionsTested":3}},{"id":"voice-and-lifecycle:2#blocked-unhandled","expect":2,"set":{"metrics.lifecycle.startBlockedHandled":false}},{"id":"voice-and-lifecycle:2#node-leak","expect":2,"set":{"metrics.lifecycle.leakedNodesAfterRepeatedSessions":3}}]}},"checks":{"mic-fallback":{"kind":"computed","areas":["optional-input"],"why":"For opt-in voice controls, compare the alternative action after denied and revoked access and count tracks remaining.","conds":[["micFallback.openTracksAfterStop",">=",0,"u"],["micFallback.tested","covers","[\"denied\",\"revoked\"]","h"],["micFallback.openTracksAfterStop","==",0,"h"],["micFallback.deniedAction","==","micFallback.baselineAction","h"],["micFallback.revokedAction","==","micFallback.baselineAction","h"]],"neg":[{"metrics.micFallback.tested":["denied"]},{"metrics.micFallback.openTracksAfterStop":1},{"metrics.micFallback.deniedAction":"unavailable"},{"metrics.micFallback.revokedAction":"unavailable"}]},"music-ducking":{"kind":"computed","areas":["audio-mix"],"why":"When the design ducks music under dialogue or key SFX, observed ducking depth meets profile.minDuckDb.","conds":[["P.minDuckDb",">=",0,"u"],["ducking.minDuckDbObserved",">=","P.minDuckDb","h"]],"neg":[{"metrics.ducking.minDuckDbObserved":1}],"miss":"ducking.minDuckDbObserved"},"feedback-latency":{"kind":"computed","areas":["feedback-latency"],"why":"In-play action-to-audible output p95 latency stays within profile soft and hard budgets on profile.audioDevice with at least profile.minLatencySamples samples.","conds":[["min(latency.actionToSoundMs)",">=",0,"u"],["P.minLatencySamples",">=",20,"u"],["P.maxActionToSoundMs",">=",0,"u"],["P.hardActionToSoundMs",">=","P.maxActionToSoundMs","u"],["latency.device","==","P.audioDevice","u"],["len(latency.actionToSoundMs)",">=","P.minLatencySamples","h"],["p95(latency.actionToSoundMs)","<=","P.hardActionToSoundMs","zero"],["p95(latency.actionToSoundMs)","<=","P.maxActionToSoundMs","d"]],"neg":[],"cases":[{"id":"feedback-latency#neg-sample","expect":"U","set":{"metrics.latency.actionToSoundMs":[-1,18,22,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40]}},{"id":"feedback-latency#low-min-samples","expect":"U","set":{"profile.minLatencySamples":5}},{"id":"feedback-latency#neg-budget","expect":"U","set":{"profile.maxActionToSoundMs":-1}},{"id":"feedback-latency#hard-below-max","expect":"U","set":{"profile.hardActionToSoundMs":30}},{"id":"feedback-latency#wrong-device","expect":"U","set":{"metrics.latency.device":"desktop"}},{"id":"feedback-latency#too-few-samples","expect":1,"set":{"metrics.latency.actionToSoundMs":[18,22,24,28,30]}},{"id":"feedback-latency#soft-latency","expect":2,"set":{"metrics.latency.actionToSoundMs":[22,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,40,42,62,68]}},{"id":"feedback-latency#hard-latency","expect":0,"set":{"metrics.latency.actionToSoundMs":[22,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,40,42,110,125]}}],"miss":"latency.actionToSoundMs"}}};
cli(LENS, import.meta.url);
```

## engine/check-intake.mjs

This template's own intake checks. `engine/build-pack.mjs` runs them before it builds, and refuses to build without this file.

```js
// Intake checks for Sound Effects and Adaptive Music Director (gbf-13-audio-director). Created by @meta_alchemist (https://x.com/meta_alchemist).
// Runs automatically from engine/build-pack.mjs before sealing a pack. Refuses invalid test setups
// (non-stress voice runs, single-cue mixedPeak bursts, mismatched transition/caption metadata) so test errors never masquerade as audio defects.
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
  if (!profile || !receipts) return { status: "PASS", issues };

  if (Array.isArray(receipts.voiceStress)) {
    for (const row of receipts.voiceStress) {
      if (profile.voiceCap !== undefined && row?.cap !== undefined && row.cap !== profile.voiceCap) {
        issues.push(`voiceStress/${row.id}: cap (${row.cap}) does not match profile.voiceCap (${profile.voiceCap}).`);
      }
      if (Number.isFinite(row?.attempted) && Number.isFinite(row?.cap) && row.attempted <= row.cap) {
        issues.push(`voiceStress/${row.id}: attempted (${row.attempted}) did not exceed cap (${row.cap}), so the test did not exercise voice stealing.`);
      }
      if (Number.isFinite(row?.attempted) && Number.isFinite(row?.cap) && row.attempted > row.cap &&
          Number.isFinite(row?.peak) && row.peak <= row.cap && row.stolen === 0) {
        issues.push(`voiceStress/${row.id}: stolen is 0 despite attempted (${row.attempted}) > cap (${row.cap}); confirm overlapping cues actually triggered stealing.`);
      }
    }
  }

  if (Array.isArray(receipts.mixedPeak)) {
    for (const row of receipts.mixedPeak) {
      if (Number.isFinite(row?.simultaneous) && row.simultaneous <= 1) {
        issues.push(`mixedPeak/${row.id}: simultaneous (${row.simultaneous}) must be greater than 1 to test an overlapping burst.`);
      }
    }
  }

  if (Array.isArray(receipts.transitions) && Array.isArray(profile.cases?.transitions)) {
    const cases = new Map(profile.cases.transitions.map((c) => [c?.id, c]));
    for (const row of receipts.transitions) {
      const target = cases.get(row?.id);
      if (!target) continue;
      if (row.expectedGainChangeDb !== undefined && target.expectedGainChangeDb !== undefined && row.expectedGainChangeDb !== target.expectedGainChangeDb) {
        issues.push(`transitions/${row.id}: expectedGainChangeDb (${row.expectedGainChangeDb}) does not match profile.cases.transitions (${target.expectedGainChangeDb}).`);
      }
    }
  }

  if (Array.isArray(receipts.captionEvents) && Array.isArray(profile.cases?.captionEvents)) {
    const cases = new Map(profile.cases.captionEvents.map((c) => [c?.id, c]));
    for (const row of receipts.captionEvents) {
      const target = cases.get(row?.id);
      if (!target) continue;
      if (row.cue !== undefined && target.cue !== undefined && row.cue !== target.cue) {
        issues.push(`captionEvents/${row.id}: cue (${JSON.stringify(row.cue)}) does not match profile.cases.captionEvents (${JSON.stringify(target.cue)}).`);
      }
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}
```

## fixtures/good-pack.json (synthetic)

```json
{
 "packId": "example-13-pack",
 "status": "VALID",
 "gitSha": "example-git-sha",
 "liveSha": "example-live-sha",
 "synthetic": true,
 "note": "Synthetic worked example for engine tests and onboarding. Not a measurement of any game; replace every value with data from your own evidence pack.",
 "profile": {
  "maxColdAudioBytes": 6000000,
  "hardColdAudioBytes": 12000000,
  "maxAudioStartMs": 150,
  "maxFirstInputHandlerMs": 50,
  "hardFirstInputHandlerMs": 100,
  "minLatencySamples": 20,
  "maxActionToSoundMs": 50,
  "hardActionToSoundMs": 100,
  "musicStates": [
   "browse",
   "build"
  ],
  "targetLufs": -16,
  "lufsTolerance": 2,
  "minLoudnessWindowS": 1800,
  "maxTruePeakDb": -1,
  "hardTruePeakDb": 0,
  "maxSameCuePerSecond": 6,
  "hardSameCuePerSecond": 12,
  "maxIdenticalConsecutive": 1,
  "minCueSeparationDb": 6,
  "audioDevice": "handheld",
  "voiceCap": 32,
  "hardVoiceCap": 40,
  "maxScheduleErrorMs": 12,
  "maxGainJumpDb": 2,
  "minDuckDb": 5,
  "maxCaptionOffsetMs": 80,
  "leakSessions": 10,
  "cases": {
   "transitions": [
    {
     "id": "start",
     "fromState": "browse",
     "toState": "build",
     "interruption": false,
     "expectedGainChangeDb": 2.5
    },
    {
     "id": "interrupt",
     "fromState": "build",
     "toState": "browse",
     "interruption": true,
     "expectedGainChangeDb": -2.5
    }
   ],
   "voiceStress": [
    {
     "id": "overlap"
    }
   ],
   "captionEvents": [
    {
     "id": "arrival",
     "cue": "arrival",
     "caption": "[Guide] The gate is open."
    },
    {
     "id": "selection",
     "cue": "selection",
     "caption": "[Guide] Choose a path."
    }
   ],
   "mixedPeak": [
    {
     "id": "mixed"
    }
   ]
  },
  "minSpatialDirectionLow": 0.8,
  "hardCueSeparationDb": 0,
  "directionChoices": 4,
  "hardSpatialDirectionLow": 0.55
 },
 "artifacts": [
  {
   "id": "art-load",
   "kind": "trace",
   "path": "traces/load.json",
   "sha256": null
  },
  {
   "id": "art-gesture",
   "kind": "trace",
   "path": "traces/gesture.json",
   "sha256": null
  },
  {
   "id": "art-music",
   "kind": "capture",
   "path": "captures/music.json",
   "sha256": null
  },
  {
   "id": "art-mix",
   "kind": "capture",
   "path": "captures/mix.json",
   "sha256": null
  },
  {
   "id": "art-loudness",
   "kind": "capture",
   "path": "captures/loudness.json",
   "sha256": null
  },
  {
   "id": "art-voices",
   "kind": "trace",
   "path": "traces/voices.json",
   "sha256": null
  },
  {
   "id": "art-spatial",
   "kind": "capture",
   "path": "captures/spatial.json",
   "sha256": null
  },
  {
   "id": "art-variety",
   "kind": "capture",
   "path": "captures/variety.json",
   "sha256": null
  },
  {
   "id": "art-captions",
   "kind": "trace",
   "path": "traces/captions.json",
   "sha256": null
  },
  {
   "id": "art-lifecycle",
   "kind": "capture",
   "path": "captures/lifecycle.json",
   "sha256": null
  },
  {
   "id": "art-latency",
   "kind": "trace",
   "path": "traces/latency.json",
   "sha256": null
  },
  {
   "id": "sample-transitions-start",
   "kind": "capture",
   "path": "receipts/transitions/start.json",
   "sha256": null
  },
  {
   "id": "sample-transitions-interrupt",
   "kind": "capture",
   "path": "receipts/transitions/interrupt.json",
   "sha256": null
  },
  {
   "id": "sample-voiceStress-overlap",
   "kind": "trace",
   "path": "receipts/voiceStress/overlap.json",
   "sha256": null
  },
  {
   "id": "sample-captionEvents-arrival",
   "kind": "trace",
   "path": "receipts/captionEvents/arrival.json",
   "sha256": null
  },
  {
   "id": "sample-captionEvents-selection",
   "kind": "trace",
   "path": "receipts/captionEvents/selection.json",
   "sha256": null
  },
  {
   "id": "sample-mixedPeak-mixed",
   "kind": "capture",
   "path": "receipts/mixedPeak/mixed.json",
   "sha256": null
  }
 ],
 "metrics": {
  "load": {
   "artifact": "art-load",
   "coldBytes": 4200000,
   "startLatencyMs": [
    58, 62, 64, 67, 70, 73, 75, 78, 80, 82,
    84, 86, 89, 92, 95, 98, 102, 105, 109, 114
   ]
  },
  "gesture": {
   "artifact": "art-gesture",
   "device": "handheld",
   "firstInputHandlerMs": [
    11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    21, 22, 23, 24, 25, 26, 28, 30, 32, 35
   ]
  },
  "music": {
   "artifact": "art-music",
   "statesObserved": [
    "browse",
    "build"
   ]
  },
  "mix": {
   "artifact": "art-mix",
   "worstCaseRecordings": 3,
   "essentialCueMarginDb": [
    8.5,
    7.2,
    9.1
   ]
  },
  "loudness": {
   "artifact": "art-loudness",
   "freshRecording": true,
   "recordingDurationS": 1860,
   "integratedLufs": -15.4,
   "truePeakDb": -2.1,
   "measuredCases": 1
  },
  "voices": {
   "artifact": "art-voices",
   "device": "handheld",
   "peakVoices": [
    18,
    24,
    27,
    22
   ]
  },
  "spatial": {
   "artifact": "art-spatial",
   "directionCorrect": 38,
   "directionTrials": 40,
   "directionChoices": 4
  },
  "variety": {
   "artifact": "art-variety",
   "sameCuePerSecondMax": 3,
   "maxIdenticalConsecutive": 1,
   "measuredCases": 1
  },
  "captions": {
   "artifact": "art-captions",
   "spokenLines": 2,
   "captionedMatching": 2
  },
  "lifecycle": {
   "artifact": "art-lifecycle",
   "sessionsTested": 10,
   "resumeAfterBackground": true,
   "muteRespected": true,
   "startBlockedHandled": true,
   "leakedNodesAfterRepeatedSessions": 0,
   "measuredCases": 1
  },
  "micFallback": {
   "artifact": "art-lifecycle",
   "tested": [
    "denied",
    "revoked"
   ],
   "openTracksAfterStop": 0,
   "baselineAction": "open",
   "deniedAction": "open",
   "revokedAction": "open"
  },
  "ducking": {
   "artifact": "art-mix",
   "triggerCases": 2,
   "minDuckDbObserved": 6.5
  },
  "latency": {
   "artifact": "art-latency",
   "device": "handheld",
   "actionToSoundMs": [
    18, 20, 21, 22, 23, 24, 25, 26, 27, 28,
    29, 30, 31, 32, 33, 35, 37, 39, 41, 44
   ]
  }
 },
 "receipts": {
  "transitions": [
   {
    "id": "start",
    "liveSha": "example-live-sha",
    "artifact": "sample-transitions-start",
    "fromState": "browse",
    "toState": "build",
    "interruption": false,
    "scheduledMs": 4000,
    "actualStartMs": 4004.5,
    "expectedGainChangeDb": 2.5,
    "gainBeforeDb": -18,
    "gainAfterDb": -15.2
   },
   {
    "id": "interrupt",
    "liveSha": "example-live-sha",
    "artifact": "sample-transitions-interrupt",
    "fromState": "build",
    "toState": "browse",
    "interruption": true,
    "scheduledMs": 8500,
    "actualStartMs": 8493.5,
    "expectedGainChangeDb": -2.5,
    "gainBeforeDb": -15.2,
    "gainAfterDb": -18.1
   }
  ],
  "voiceStress": [
   {
    "id": "overlap",
    "liveSha": "example-live-sha",
    "artifact": "sample-voiceStress-overlap",
    "attempted": 36,
    "cap": 32,
    "peak": 32,
    "stolen": 4,
    "essentialStolen": 0,
    "activeAfterStop": 0
   }
  ],
  "captionEvents": [
   {
    "id": "arrival",
    "liveSha": "example-live-sha",
    "artifact": "sample-captionEvents-arrival",
    "cue": "arrival",
    "caption": "[Guide] The gate is open.",
    "utteranceMs": 1200,
    "captionMs": 1224.5
   },
   {
    "id": "selection",
    "liveSha": "example-live-sha",
    "artifact": "sample-captionEvents-selection",
    "cue": "selection",
    "caption": "[Guide] Choose a path.",
    "utteranceMs": 4500,
    "captionMs": 4468.2
   }
  ],
  "mixedPeak": [
   {
    "id": "mixed",
    "liveSha": "example-live-sha",
    "artifact": "sample-mixedPeak-mixed",
    "meter": "sample-true-peak-meter",
    "simultaneous": 4,
    "truePeakDb": -1.4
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
