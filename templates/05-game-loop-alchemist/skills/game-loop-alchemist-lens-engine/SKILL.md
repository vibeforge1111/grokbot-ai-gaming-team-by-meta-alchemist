---
name: game-loop-alchemist-lens-engine
description: "Use before the first grade: write the Game Loop Alchemist engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Audit contract v1 (overrides everything below). Grade only with the installed lens. Use the owner's approved game profile for game facts, scope and budgets. Synthetic numbers illustrate one profile. Missing or stale evidence, an empty sample or list, and zero measured cases are UNMEASURED (U), earn 0 points and never pass. Record an unavailable run as NOT_RUN. A confirmed release blocker or unresolved P0 gives BLOCKED and grade 0. Keep each ticket as a local draft. Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Loop Alchemist: lens engine

A full copy of the kit already has these seven files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `game-loop-alchemist-lens-engine-part-2` and `game-loop-alchemist-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the seven files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Game Loop Alchemist lens 2.4.0 for rubric gbf-05-game-loop-alchemist v2.5.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"2.4.0","intakeCheck":"engine/check-intake.mjs","rubric":{"id":"gbf-05-game-loop-alchemist","version":"2.5.0","hash":"sha256:97fde1f47d6d36adc603115b36330bb5274ff9da44ecc3bceb4e5a1fdef9f433","sampleFields":{"goal":["samples"],"action":["samples"],"state":["samples"],"feedback":["samples"],"beat":["samples"],"recovery":["samples"],"choice":["samples"],"exit":["samples"],"reason":["samples"],"return":["samples"]},"releaseBlockers":[{"id":"forced-continuation","line":"agency:2","evidence":"capture","reason":"A witnessed stop request forced another cycle.","condition":["observedFailure(exit.samples,\"honored\",false)","false"],"fixture":{"metrics.exit.samples":[{"caseId":"exit-1","honored":false}]}}],"receiptPolicy":"build-scope-line-v1","receiptFields":["cohort","window","action","outcome"],"lines":[{"id":"opening:1","weight":10,"passAt":3,"evidence":"capture","name":"Opening goal understood","level4":"At least the target share of cases shows this outcome: the unaided readback identifies the intended goal.","level0":"No measured case meets this condition: the unaided readback identifies the intended goal."},{"id":"opening:2","weight":10,"passAt":3,"evidence":"trace","name":"Time to meaningful action","level4":"At least the target share of cases shows this outcome: the first meaningful action falls within the action budget.","level0":"No measured case meets this condition: the first meaningful action falls within the action budget."},{"id":"consequence:1","weight":10,"passAt":3,"evidence":"trace","name":"Action produces its intended state","level4":"Every measured scripted transition produces the profile's expected state across at least profile.bands.minCases cases.","level0":"One or more measured scripted transitions failed to produce the profile's expected state (actual differs from expected)."},{"id":"consequence:2","weight":10,"passAt":3,"evidence":"capture","name":"Feedback explains the consequence","level4":"At least the target share of cases shows this outcome: the participant can explain what changed from the feedback.","level0":"No measured case meets this condition: the participant can explain what changed from the feedback."},{"id":"pacing:1","weight":10,"passAt":3,"evidence":"trace","name":"Time between decisions","level4":"At least the target share of cases shows this outcome: the next decision becomes available within the beat budget.","level0":"No measured case meets this condition: the next decision becomes available within the beat budget."},{"id":"pacing:2","weight":10,"passAt":3,"evidence":"trace","name":"Time to regain agency","level4":"At least the target share of cases shows this outcome: control returns within the approved recovery budget.","level0":"No measured case meets this condition: control returns within the approved recovery budget."},{"id":"agency:1","weight":10,"passAt":3,"evidence":"trace","name":"A choice changes the next beat","level4":"At least the target share of cases shows this outcome: the alternative input leads to its intended distinct state.","level0":"No measured case meets this condition: the alternative input leads to its intended distinct state."},{"id":"agency:2","weight":10,"passAt":3,"evidence":"capture","name":"An explicit stop is honored","level4":"Every measured explicit stop request ends the loop at the promised boundary with zero forced continuations.","level0":"One or more measured stop requests forced another cycle (honored: false). Also fires the forced-continuation release blocker."},{"id":"replay:1","weight":10,"passAt":3,"evidence":"capture","name":"Reason to replay is intrinsic","level4":"At least profile.replayBands.target of cases shows this outcome: the participant identifies an enjoyable choice, challenge or discovery.","level0":"No measured case meets this condition: the participant identifies an enjoyable choice, challenge or discovery."},{"id":"replay:2","weight":10,"passAt":3,"evidence":"trace","name":"Voluntary replay after an opportunity","level4":"At least profile.replayBands.target of cases shows this outcome: the participant voluntarily takes another eligible turn within the window.","level0":"No measured case meets this condition: the participant voluntarily takes another eligible turn within the window."}],"profiles":{"no-setback":{"reason":"The game has no setback, failure state or retry loop to recover from. Select only after the owner approves it, before scoring.","weights":{"pacing:1":20,"pacing:2":0}},"chart-driven-pacing":{"reason":"The beat or chart fixes the time between player inputs so decision-beat wait time does not apply. Select only after the owner approves it, before scoring.","weights":{"pacing:1":0,"pacing:2":20}}}},"lines":{"opening:1":{"kind":"computed","why":"Code an unaided readback against the goal in the profile before giving a hint.","miss":"goal.samples","neg":[{"metrics.goal.samples":[{"caseId":"goal-1","expected":"connect exits","readback":"collect tiles"}]}],"cases":[{"id":"opening:1#level0","expect":0,"set":{"metrics.goal.samples":[{"caseId":"g-1","expected":"connect exits","readback":"collect tiles"},{"caseId":"g-2","expected":"connect exits","readback":"collect tiles"},{"caseId":"g-3","expected":"connect exits","readback":"collect tiles"},{"caseId":"g-4","expected":"connect exits","readback":"collect tiles"}]}},{"id":"opening:1#level1","expect":1,"set":{"metrics.goal.samples":[{"caseId":"g-1","expected":"connect exits","readback":"connect exits"},{"caseId":"g-2","expected":"connect exits","readback":"collect tiles"},{"caseId":"g-3","expected":"connect exits","readback":"collect tiles"},{"caseId":"g-4","expected":"connect exits","readback":"collect tiles"}]}},{"id":"opening:1#level2","expect":2,"set":{"metrics.goal.samples":[{"caseId":"g-1","expected":"connect exits","readback":"connect exits"},{"caseId":"g-2","expected":"connect exits","readback":"connect exits"},{"caseId":"g-3","expected":"connect exits","readback":"collect tiles"},{"caseId":"g-4","expected":"connect exits","readback":"collect tiles"}]}},{"id":"opening:1#level3","expect":3,"set":{"metrics.goal.samples":[{"caseId":"g-1","expected":"connect exits","readback":"connect exits"},{"caseId":"g-2","expected":"connect exits","readback":"connect exits"},{"caseId":"g-3","expected":"connect exits","readback":"connect exits"},{"caseId":"g-4","expected":"connect exits","readback":"collect tiles"}]}},{"id":"opening:1#expected-mismatch","expect":"U","set":{"metrics.goal.samples.0.expected":"collect tiles"}},{"id":"opening:1#no-mincases","expect":"U","del":["profile.bands.minCases"]}],"conds":[["equalShare(goal.samples,\"expected\",\"readback\")",">",0,"zero"],["equalShare(goal.samples,\"expected\",\"readback\")",">=","P.bands.floor","h"],["equalShare(goal.samples,\"expected\",\"readback\")",">=","P.bands.pass","d"],["equalShare(goal.samples,\"expected\",\"readback\")",">=","P.bands.target","4"],["len(goal.samples)",">=","P.bands.minCases","u"]],"rowBinding":{"group":"goal","fields":["expected","readback"],"profile":{"expected":"goalKey"}}},"opening:2":{"kind":"computed","why":"Record opening and first meaningful input timestamps in seconds for the same attempt.","miss":"action.samples","neg":[{"metrics.action.samples":[{"caseId":"action-1","startS":3,"actionS":39}]}],"cases":[{"id":"opening:2#level0","expect":0,"set":{"metrics.action.samples":[{"caseId":"a-1","startS":3,"actionS":39},{"caseId":"a-2","startS":4,"actionS":40},{"caseId":"a-3","startS":2,"actionS":38},{"caseId":"a-4","startS":5,"actionS":41}]}},{"id":"opening:2#level1","expect":1,"set":{"metrics.action.samples":[{"caseId":"a-1","startS":3,"actionS":15},{"caseId":"a-2","startS":4,"actionS":40},{"caseId":"a-3","startS":2,"actionS":38},{"caseId":"a-4","startS":5,"actionS":41}]}},{"id":"opening:2#level2","expect":2,"set":{"metrics.action.samples":[{"caseId":"a-1","startS":3,"actionS":15},{"caseId":"a-2","startS":4,"actionS":13},{"caseId":"a-3","startS":2,"actionS":38},{"caseId":"a-4","startS":5,"actionS":41}]}},{"id":"opening:2#level3","expect":3,"set":{"metrics.action.samples":[{"caseId":"a-1","startS":3,"actionS":15},{"caseId":"a-2","startS":4,"actionS":13},{"caseId":"a-3","startS":2,"actionS":18},{"caseId":"a-4","startS":5,"actionS":41}]}},{"id":"opening:2#no-mincases","expect":"U","del":["profile.bands.minCases"]}],"conds":[["elapsedShare(action.samples,\"startS\",\"actionS\",P.actionBudgetS)",">",0,"zero"],["elapsedShare(action.samples,\"startS\",\"actionS\",P.actionBudgetS)",">=","P.bands.floor","h"],["elapsedShare(action.samples,\"startS\",\"actionS\",P.actionBudgetS)",">=","P.bands.pass","d"],["elapsedShare(action.samples,\"startS\",\"actionS\",P.actionBudgetS)",">=","P.bands.target","4"],["len(action.samples)",">=","P.bands.minCases","u"]]},"consequence:1":{"kind":"computed","why":"Record the intended transition before input and read the resulting state from the same trace. Scripted state transitions are all or nothing.","miss":"state.samples","neg":[{"metrics.state.samples":[{"caseId":"state-1","expected":"connected","actual":"unchanged"}]}],"cases":[{"id":"consequence:1#one-failed-transition","expect":0,"set":{"metrics.state.samples":[{"caseId":"s-1","expected":"connected","actual":"connected"},{"caseId":"s-2","expected":"connected","actual":"connected"},{"caseId":"s-3","expected":"connected","actual":"connected"},{"caseId":"s-4","expected":"connected","actual":"unchanged"}]}},{"id":"consequence:1#expected-mismatch","expect":"U","set":{"metrics.state.samples.0.expected":"unchanged"}},{"id":"consequence:1#no-mincases","expect":"U","del":["profile.bands.minCases"]}],"conds":[["equalShare(state.samples,\"expected\",\"actual\")","==",1,"zero"],["len(state.samples)",">=","P.bands.minCases","u"]],"rowBinding":{"group":"state","fields":["expected","actual"],"profile":{"expected":"stateKey"}}},"consequence:2":{"kind":"computed","why":"Ask what changed immediately after the cue and code the answer using the agreed consequence key.","miss":"feedback.samples","neg":[{"metrics.feedback.samples":[{"caseId":"feedback-1","expected":"route opened","readback":"no change"}]}],"cases":[{"id":"consequence:2#level0","expect":0,"set":{"metrics.feedback.samples":[{"caseId":"f-1","expected":"route opened","readback":"no change"},{"caseId":"f-2","expected":"route opened","readback":"no change"},{"caseId":"f-3","expected":"route opened","readback":"no change"},{"caseId":"f-4","expected":"route opened","readback":"no change"}]}},{"id":"consequence:2#level1","expect":1,"set":{"metrics.feedback.samples":[{"caseId":"f-1","expected":"route opened","readback":"route opened"},{"caseId":"f-2","expected":"route opened","readback":"no change"},{"caseId":"f-3","expected":"route opened","readback":"no change"},{"caseId":"f-4","expected":"route opened","readback":"no change"}]}},{"id":"consequence:2#level2","expect":2,"set":{"metrics.feedback.samples":[{"caseId":"f-1","expected":"route opened","readback":"route opened"},{"caseId":"f-2","expected":"route opened","readback":"route opened"},{"caseId":"f-3","expected":"route opened","readback":"no change"},{"caseId":"f-4","expected":"route opened","readback":"no change"}]}},{"id":"consequence:2#level3","expect":3,"set":{"metrics.feedback.samples":[{"caseId":"f-1","expected":"route opened","readback":"route opened"},{"caseId":"f-2","expected":"route opened","readback":"route opened"},{"caseId":"f-3","expected":"route opened","readback":"route opened"},{"caseId":"f-4","expected":"route opened","readback":"no change"}]}},{"id":"consequence:2#expected-mismatch","expect":"U","set":{"metrics.feedback.samples.0.expected":"no change"}},{"id":"consequence:2#no-mincases","expect":"U","del":["profile.bands.minCases"]}],"conds":[["equalShare(feedback.samples,\"expected\",\"readback\")",">",0,"zero"],["equalShare(feedback.samples,\"expected\",\"readback\")",">=","P.bands.floor","h"],["equalShare(feedback.samples,\"expected\",\"readback\")",">=","P.bands.pass","d"],["equalShare(feedback.samples,\"expected\",\"readback\")",">=","P.bands.target","4"],["len(feedback.samples)",">=","P.bands.minCases","u"]],"rowBinding":{"group":"feedback","fields":["expected","readback"],"profile":{"expected":"consequenceKey"}}},"pacing:1":{"kind":"computed","why":"Mark the previous resolution and the first newly available choice in seconds, excluding owner-defined pauses.","miss":"beat.samples","neg":[{"metrics.beat.samples":[{"caseId":"beat-1","resolvedS":12,"choiceS":41}]}],"cases":[{"id":"pacing:1#level0","expect":0,"set":{"metrics.beat.samples":[{"caseId":"b-1","resolvedS":12,"choiceS":41},{"caseId":"b-2","resolvedS":10,"choiceS":39},{"caseId":"b-3","resolvedS":16,"choiceS":45},{"caseId":"b-4","resolvedS":20,"choiceS":49}]}},{"id":"pacing:1#level1","expect":1,"set":{"metrics.beat.samples":[{"caseId":"b-1","resolvedS":12,"choiceS":18},{"caseId":"b-2","resolvedS":10,"choiceS":39},{"caseId":"b-3","resolvedS":16,"choiceS":45},{"caseId":"b-4","resolvedS":20,"choiceS":49}]}},{"id":"pacing:1#level2","expect":2,"set":{"metrics.beat.samples":[{"caseId":"b-1","resolvedS":12,"choiceS":18},{"caseId":"b-2","resolvedS":10,"choiceS":17},{"caseId":"b-3","resolvedS":16,"choiceS":45},{"caseId":"b-4","resolvedS":20,"choiceS":49}]}},{"id":"pacing:1#level3","expect":3,"set":{"metrics.beat.samples":[{"caseId":"b-1","resolvedS":12,"choiceS":18},{"caseId":"b-2","resolvedS":10,"choiceS":17},{"caseId":"b-3","resolvedS":16,"choiceS":24},{"caseId":"b-4","resolvedS":20,"choiceS":49}]}},{"id":"pacing:1#no-mincases","expect":"U","del":["profile.bands.minCases"]}],"conds":[["elapsedShare(beat.samples,\"resolvedS\",\"choiceS\",P.beatBudgetS)",">",0,"zero"],["elapsedShare(beat.samples,\"resolvedS\",\"choiceS\",P.beatBudgetS)",">=","P.bands.floor","h"],["elapsedShare(beat.samples,\"resolvedS\",\"choiceS\",P.beatBudgetS)",">=","P.bands.pass","d"],["elapsedShare(beat.samples,\"resolvedS\",\"choiceS\",P.beatBudgetS)",">=","P.bands.target","4"],["len(beat.samples)",">=","P.bands.minCases","u"]]},"pacing:2":{"kind":"computed","why":"Exercise the approved setback, undo or retry point and timestamp the next useful input opportunity.","miss":"recovery.samples","neg":[{"metrics.recovery.samples":[{"caseId":"recovery-1","setbackS":14,"controlS":42}]}],"cases":[{"id":"pacing:2#level0","expect":0,"set":{"metrics.recovery.samples":[{"caseId":"r-1","setbackS":14,"controlS":42},{"caseId":"r-2","setbackS":21,"controlS":49},{"caseId":"r-3","setbackS":27,"controlS":55},{"caseId":"r-4","setbackS":30,"controlS":58}]}},{"id":"pacing:2#level1","expect":1,"set":{"metrics.recovery.samples":[{"caseId":"r-1","setbackS":14,"controlS":23},{"caseId":"r-2","setbackS":21,"controlS":49},{"caseId":"r-3","setbackS":27,"controlS":55},{"caseId":"r-4","setbackS":30,"controlS":58}]}},{"id":"pacing:2#level2","expect":2,"set":{"metrics.recovery.samples":[{"caseId":"r-1","setbackS":14,"controlS":23},{"caseId":"r-2","setbackS":21,"controlS":32},{"caseId":"r-3","setbackS":27,"controlS":55},{"caseId":"r-4","setbackS":30,"controlS":58}]}},{"id":"pacing:2#level3","expect":3,"set":{"metrics.recovery.samples":[{"caseId":"r-1","setbackS":14,"controlS":23},{"caseId":"r-2","setbackS":21,"controlS":32},{"caseId":"r-3","setbackS":27,"controlS":40},{"caseId":"r-4","setbackS":30,"controlS":58}]}},{"id":"pacing:2#no-mincases","expect":"U","del":["profile.bands.minCases"]}],"conds":[["elapsedShare(recovery.samples,\"setbackS\",\"controlS\",P.recoveryBudgetS)",">",0,"zero"],["elapsedShare(recovery.samples,\"setbackS\",\"controlS\",P.recoveryBudgetS)",">=","P.bands.floor","h"],["elapsedShare(recovery.samples,\"setbackS\",\"controlS\",P.recoveryBudgetS)",">=","P.bands.pass","d"],["elapsedShare(recovery.samples,\"setbackS\",\"controlS\",P.recoveryBudgetS)",">=","P.bands.target","4"],["len(recovery.samples)",">=","P.bands.minCases","u"]]},"agency:1":{"kind":"computed","why":"Replay the same starting state with the baseline and alternate choice. Record baseline, expected (matching profile.choiceKey, distinct from baseline) and actual.","miss":"choice.samples","neg":[{"metrics.choice.samples":[{"caseId":"choice-1","baseline":"same route","expected":"alternate route","actual":"same route"}]}],"cases":[{"id":"agency:1#level0","expect":0,"set":{"metrics.choice.samples":[{"caseId":"c-1","baseline":"same route","expected":"alternate route","actual":"same route"},{"caseId":"c-2","baseline":"same route","expected":"alternate route","actual":"same route"},{"caseId":"c-3","baseline":"same route","expected":"alternate route","actual":"same route"},{"caseId":"c-4","baseline":"same route","expected":"alternate route","actual":"same route"}]}},{"id":"agency:1#level1","expect":1,"set":{"metrics.choice.samples":[{"caseId":"c-1","baseline":"same route","expected":"alternate route","actual":"alternate route"},{"caseId":"c-2","baseline":"same route","expected":"alternate route","actual":"same route"},{"caseId":"c-3","baseline":"same route","expected":"alternate route","actual":"same route"},{"caseId":"c-4","baseline":"same route","expected":"alternate route","actual":"same route"}]}},{"id":"agency:1#level2","expect":2,"set":{"metrics.choice.samples":[{"caseId":"c-1","baseline":"same route","expected":"alternate route","actual":"alternate route"},{"caseId":"c-2","baseline":"same route","expected":"alternate route","actual":"alternate route"},{"caseId":"c-3","baseline":"same route","expected":"alternate route","actual":"same route"},{"caseId":"c-4","baseline":"same route","expected":"alternate route","actual":"same route"}]}},{"id":"agency:1#level3","expect":3,"set":{"metrics.choice.samples":[{"caseId":"c-1","baseline":"same route","expected":"alternate route","actual":"alternate route"},{"caseId":"c-2","baseline":"same route","expected":"alternate route","actual":"alternate route"},{"caseId":"c-3","baseline":"same route","expected":"alternate route","actual":"alternate route"},{"caseId":"c-4","baseline":"same route","expected":"alternate route","actual":"same route"}]}},{"id":"agency:1#expected-mismatch","expect":"U","set":{"metrics.choice.samples.0.expected":"same route"}},{"id":"agency:1#baseline-equals-expected","expect":"U","set":{"metrics.choice.samples.0.baseline":"alternate route"}},{"id":"agency:1#no-mincases","expect":"U","del":["profile.bands.minCases"]}],"conds":[["equalShare(choice.samples,\"expected\",\"actual\")",">",0,"zero"],["equalShare(choice.samples,\"expected\",\"actual\")",">=","P.bands.floor","h"],["equalShare(choice.samples,\"expected\",\"actual\")",">=","P.bands.pass","d"],["equalShare(choice.samples,\"expected\",\"actual\")",">=","P.bands.target","4"],["len(choice.samples)",">=","P.bands.minCases","u"]],"rowBinding":{"group":"choice","fields":["expected","actual","baseline"],"profile":{"expected":"choiceKey"},"distinct":[["expected","baseline"]]}},"agency:2":{"kind":"computed","why":"Observe a deliberate stop or decline at the agreed boundary and record whether another cycle was forced. Stopping freely is all or nothing.","miss":"exit.samples","neg":[{"metrics.exit.samples":[{"caseId":"exit-1","honored":false}]}],"cases":[{"id":"agency:2#one-forced-continuation","expect":0,"set":{"metrics.exit.samples":[{"caseId":"e-1","honored":true},{"caseId":"e-2","honored":true},{"caseId":"e-3","honored":true},{"caseId":"e-4","honored":true},{"caseId":"e-5","honored":false}]}},{"id":"agency:2#no-mincases","expect":"U","del":["profile.bands.minCases"]}],"conds":[["valueShare(exit.samples,\"honored\",true)","==",1,"zero"],["len(exit.samples)",">=","P.bands.minCases","u"]]},"replay:1":{"kind":"computed","why":"Code a neutral post-loop answer using the owner's reason key. Include indifference and obligation as measured alternatives.","miss":"reason.samples","neg":[{"metrics.reason.samples":[{"caseId":"reason-1","intrinsic":false}]}],"cases":[{"id":"replay:1#bad-floor","expect":"U","set":{"profile.replayBands.floor":0}},{"id":"replay:1#floor-over-pass","expect":"U","set":{"profile.replayBands.floor":0.6}},{"id":"replay:1#pass-over-target","expect":"U","set":{"profile.replayBands.pass":0.9}},{"id":"replay:1#target-over-one","expect":"U","set":{"profile.replayBands.target":1.1}},{"id":"replay:1#level0","expect":0,"set":{"metrics.reason.samples":[{"caseId":"rs-1","intrinsic":false},{"caseId":"rs-2","intrinsic":false},{"caseId":"rs-3","intrinsic":false},{"caseId":"rs-4","intrinsic":false}]}},{"id":"replay:1#level1","expect":1,"set":{"metrics.reason.samples":[{"caseId":"rs-1","intrinsic":true},{"caseId":"rs-2","intrinsic":false},{"caseId":"rs-3","intrinsic":false},{"caseId":"rs-4","intrinsic":false}]}},{"id":"replay:1#level2","expect":2,"set":{"metrics.reason.samples":[{"caseId":"rs-1","intrinsic":true},{"caseId":"rs-2","intrinsic":true},{"caseId":"rs-3","intrinsic":false},{"caseId":"rs-4","intrinsic":false},{"caseId":"rs-5","intrinsic":false}]}},{"id":"replay:1#level3","expect":3,"set":{"metrics.reason.samples":[{"caseId":"rs-1","intrinsic":true},{"caseId":"rs-2","intrinsic":true},{"caseId":"rs-3","intrinsic":true},{"caseId":"rs-4","intrinsic":false}]}},{"id":"replay:1#no-mincases","expect":"U","del":["profile.bands.minCases"]}],"conds":[["P.replayBands.floor",">",0,"u"],["P.replayBands.floor","<","P.replayBands.pass","u"],["P.replayBands.pass","<","P.replayBands.target","u"],["P.replayBands.target","<=",1,"u"],["valueShare(reason.samples,\"intrinsic\",true)",">",0,"zero"],["valueShare(reason.samples,\"intrinsic\",true)",">=","P.replayBands.floor","h"],["valueShare(reason.samples,\"intrinsic\",true)",">=","P.replayBands.pass","d"],["valueShare(reason.samples,\"intrinsic\",true)",">=","P.replayBands.target","4"],["len(reason.samples)",">=","P.bands.minCases","u"]]},"replay:2":{"kind":"computed","why":"Close the profile window and record an accepted or declined invitation once per eligible opportunity.","miss":"return.samples","neg":[{"metrics.return.samples":[{"caseId":"offer-board","offerRef":"offer-board","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":false}]}],"cases":[{"id":"replay:2#bad-floor","expect":"U","set":{"profile.replayBands.floor":0}},{"id":"replay:2#floor-over-pass","expect":"U","set":{"profile.replayBands.floor":0.6}},{"id":"replay:2#pass-over-target","expect":"U","set":{"profile.replayBands.pass":0.9}},{"id":"replay:2#target-over-one","expect":"U","set":{"profile.replayBands.target":1.1}},{"id":"replay:2#level0","expect":0,"set":{"metrics.return.samples":[{"caseId":"ob-1","offerRef":"ob-1","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":false},{"caseId":"ob-2","offerRef":"ob-2","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":false},{"caseId":"ob-3","offerRef":"ob-3","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":false},{"caseId":"ob-4","offerRef":"ob-4","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":false}]}},{"id":"replay:2#level1","expect":1,"set":{"metrics.return.samples":[{"caseId":"ob-1","offerRef":"ob-1","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":true},{"caseId":"ob-2","offerRef":"ob-2","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":false},{"caseId":"ob-3","offerRef":"ob-3","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":false},{"caseId":"ob-4","offerRef":"ob-4","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":false}]}},{"id":"replay:2#level2","expect":2,"set":{"metrics.return.samples":[{"caseId":"ob-1","offerRef":"ob-1","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":true},{"caseId":"ob-2","offerRef":"ob-2","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":true},{"caseId":"ob-3","offerRef":"ob-3","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":false},{"caseId":"ob-4","offerRef":"ob-4","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":false},{"caseId":"ob-5","offerRef":"ob-5","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":false}]}},{"id":"replay:2#level3","expect":3,"set":{"metrics.return.samples":[{"caseId":"ob-1","offerRef":"ob-1","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":true},{"caseId":"ob-2","offerRef":"ob-2","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":true},{"caseId":"ob-3","offerRef":"ob-3","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":true},{"caseId":"ob-4","offerRef":"ob-4","cohort":"first session","window":"next optional board offered before the session closes","windowClosed":true,"returned":false}]}},{"id":"replay:2#no-mincases","expect":"U","del":["profile.bands.minCases"]}],"conds":[["P.replayBands.floor",">",0,"u"],["P.replayBands.floor","<","P.replayBands.pass","u"],["P.replayBands.pass","<","P.replayBands.target","u"],["P.replayBands.target","<=",1,"u"],["valueShare(return.samples,\"returned\",true)",">",0,"zero"],["valueShare(return.samples,\"returned\",true)",">=","P.replayBands.floor","h"],["valueShare(return.samples,\"returned\",true)",">=","P.replayBands.pass","d"],["valueShare(return.samples,\"returned\",true)",">=","P.replayBands.target","4"],["len(return.samples)",">=","P.bands.minCases","u"]],"rowBinding":{"group":"return","fields":["offerRef"],"profile":{"cohort":"cohort","window":"window"},"values":{"windowClosed":true}}}},"checks":{}};
cli(LENS, import.meta.url);
```

## engine/check-intake.mjs

This template's own intake checks. `engine/build-pack.mjs` runs them before it builds, and refuses to build without this file.

```js
// Intake checks for Game Loop Alchemist (gbf-05-game-loop-alchemist). Created by @meta_alchemist (https://x.com/meta_alchemist).
// Runs automatically from engine/build-pack.mjs before sealing a pack. Refuses:
// 1. Stale gitSha, liveSha or scope in artifacts.json that disagrees with profile.json (which would otherwise leave every line U).
// 2. Missing row-binding profile keys (goalKey, stateKey, consequenceKey, choiceKey, cohort, window) when the matching group file is present.
import fs from "node:fs";
import path from "node:path";

const GROUP_PROFILE_KEYS = {
  goal: ["goalKey"],
  state: ["stateKey"],
  feedback: ["consequenceKey"],
  choice: ["choiceKey"],
  return: ["cohort", "window"],
};

function readOptionalJson(file) {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { return null; }
}

const nonblank = (v) => typeof v === "string" && v.trim().length > 0;

export function checkIntake(dir) {
  const issues = [];
  const profile = readOptionalJson(path.join(dir, "profile.json"));
  if (!profile) return { status: "PASS", issues };

  // 1. Verify artifacts.json entries match profile.json gitSha, liveSha and scope.
  const artifacts = readOptionalJson(path.join(dir, "artifacts.json"));
  if (Array.isArray(artifacts)) {
    for (const entry of artifacts) {
      const id = entry?.id || "(unnamed artifact)";
      for (const field of ["gitSha", "liveSha", "scope"]) {
        if (nonblank(profile[field]) && entry?.[field] !== undefined && entry[field] !== profile[field]) {
          issues.push(`artifacts.json/${id}: ${field} (${JSON.stringify(entry[field])}) does not match profile.json (${JSON.stringify(profile[field])}). Update artifacts.json before sealing.`);
        }
      }
    }
  }

  // 2. Verify required row-binding profile keys exist for every present group file.
  for (const [group, keys] of Object.entries(GROUP_PROFILE_KEYS)) {
    if (!fs.existsSync(path.join(dir, `${group}.json`))) continue;
    for (const key of keys) {
      if (!nonblank(profile[key])) {
        issues.push(`profile.json is missing required key "${key}" needed by ${group}.json.`);
      }
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}
```

## fixtures/good-pack.json (synthetic)

```json
{
  "packId": "synthetic-game-loop-alchemist",
  "status": "VALID",
  "gitSha": "synthetic-source-game-loop-alchemist",
  "liveSha": "synthetic-build-game-loop-alchemist",
  "synthetic": true,
  "openP0": 0,
  "note": "Synthetic worked example. Case IDs label three anonymous participants (p1, p2, p3) and their opportunities. All numbers are illustrative.",
  "profile": {
    "scope": "puzzle-opening-window-a",
    "genre": "spatial puzzle",
    "bands": {
      "floor": 0.5,
      "pass": 0.75,
      "target": 1,
      "minCases": 3
    },
    "replayBands": {
      "floor": 0.3,
      "pass": 0.5,
      "target": 0.8
    },
    "cohort": "first session",
    "window": "next optional board offered before the session closes",
    "action": "place a tile",
    "outcome": "path connected",
    "goalKey": "connect exits",
    "stateKey": "connected",
    "consequenceKey": "route opened",
    "choiceKey": "alternate route",
    "actionBudgetS": 18,
    "beatBudgetS": 9,
    "recoveryBudgetS": 14
  },
  "artifacts": [
    {
      "id": "receipt-goal",
      "kind": "capture",
      "lineId": "opening:1",
      "gitSha": "synthetic-source-game-loop-alchemist",
      "liveSha": "synthetic-build-game-loop-alchemist",
      "scope": "puzzle-opening-window-a",
      "context": {
        "cohort": "first session",
        "window": "next optional board offered before the session closes",
        "action": "place a tile",
        "outcome": "path connected"
      },
      "source": "fixtures/session-notes.md#goal"
    },
    {
      "id": "receipt-action",
      "kind": "trace",
      "lineId": "opening:2",
      "gitSha": "synthetic-source-game-loop-alchemist",
      "liveSha": "synthetic-build-game-loop-alchemist",
      "scope": "puzzle-opening-window-a",
      "context": {
        "cohort": "first session",
        "window": "next optional board offered before the session closes",
        "action": "place a tile",
        "outcome": "path connected"
      },
      "source": "fixtures/session-notes.md#action"
    },
    {
      "id": "receipt-state",
      "kind": "trace",
      "lineId": "consequence:1",
      "gitSha": "synthetic-source-game-loop-alchemist",
      "liveSha": "synthetic-build-game-loop-alchemist",
      "scope": "puzzle-opening-window-a",
      "context": {
        "cohort": "first session",
        "window": "next optional board offered before the session closes",
        "action": "place a tile",
        "outcome": "path connected"
      },
      "source": "fixtures/session-notes.md#state"
    },
    {
      "id": "receipt-feedback",
      "kind": "capture",
      "lineId": "consequence:2",
      "gitSha": "synthetic-source-game-loop-alchemist",
      "liveSha": "synthetic-build-game-loop-alchemist",
      "scope": "puzzle-opening-window-a",
      "context": {
        "cohort": "first session",
        "window": "next optional board offered before the session closes",
        "action": "place a tile",
        "outcome": "path connected"
      },
      "source": "fixtures/session-notes.md#feedback"
    },
    {
      "id": "receipt-beat",
      "kind": "trace",
      "lineId": "pacing:1",
      "gitSha": "synthetic-source-game-loop-alchemist",
      "liveSha": "synthetic-build-game-loop-alchemist",
      "scope": "puzzle-opening-window-a",
      "context": {
        "cohort": "first session",
        "window": "next optional board offered before the session closes",
        "action": "place a tile",
        "outcome": "path connected"
      },
      "source": "fixtures/session-notes.md#beat"
    },
    {
      "id": "receipt-recovery",
      "kind": "trace",
      "lineId": "pacing:2",
      "gitSha": "synthetic-source-game-loop-alchemist",
      "liveSha": "synthetic-build-game-loop-alchemist",
      "scope": "puzzle-opening-window-a",
      "context": {
        "cohort": "first session",
        "window": "next optional board offered before the session closes",
        "action": "place a tile",
        "outcome": "path connected"
      },
      "source": "fixtures/session-notes.md#recovery"
    },
    {
      "id": "receipt-choice",
      "kind": "trace",
      "lineId": "agency:1",
      "gitSha": "synthetic-source-game-loop-alchemist",
      "liveSha": "synthetic-build-game-loop-alchemist",
      "scope": "puzzle-opening-window-a",
      "context": {
        "cohort": "first session",
        "window": "next optional board offered before the session closes",
        "action": "place a tile",
        "outcome": "path connected"
      },
      "source": "fixtures/session-notes.md#choice"
    },
    {
      "id": "receipt-exit",
      "kind": "capture",
      "lineId": "agency:2",
      "gitSha": "synthetic-source-game-loop-alchemist",
      "liveSha": "synthetic-build-game-loop-alchemist",
      "scope": "puzzle-opening-window-a",
      "context": {
        "cohort": "first session",
        "window": "next optional board offered before the session closes",
        "action": "place a tile",
        "outcome": "path connected"
      },
      "source": "fixtures/session-notes.md#exit"
    },
    {
      "id": "receipt-reason",
      "kind": "capture",
      "lineId": "replay:1",
      "gitSha": "synthetic-source-game-loop-alchemist",
      "liveSha": "synthetic-build-game-loop-alchemist",
      "scope": "puzzle-opening-window-a",
      "context": {
        "cohort": "first session",
        "window": "next optional board offered before the session closes",
        "action": "place a tile",
        "outcome": "path connected"
      },
      "source": "fixtures/session-notes.md#reason"
    },
    {
      "id": "receipt-return",
      "kind": "trace",
      "lineId": "replay:2",
      "gitSha": "synthetic-source-game-loop-alchemist",
      "liveSha": "synthetic-build-game-loop-alchemist",
      "scope": "puzzle-opening-window-a",
      "context": {
        "cohort": "first session",
        "window": "next optional board offered before the session closes",
        "action": "place a tile",
        "outcome": "path connected"
      },
      "source": "fixtures/session-notes.md#return"
    }
  ],
  "metrics": {
    "goal": {
      "artifact": "receipt-goal",
      "samples": [
        {
          "caseId": "goal-p1",
          "expected": "connect exits",
          "readback": "connect exits"
        },
        {
          "caseId": "goal-p2",
          "expected": "connect exits",
          "readback": "connect exits"
        },
        {
          "caseId": "goal-p3",
          "expected": "connect exits",
          "readback": "connect exits"
        }
      ]
    },
    "action": {
      "artifact": "receipt-action",
      "samples": [
        {
          "caseId": "action-p1",
          "startS": 3,
          "actionS": 15
        },
        {
          "caseId": "action-p2",
          "startS": 4,
          "actionS": 13
        },
        {
          "caseId": "action-p3",
          "startS": 2,
          "actionS": 18
        }
      ]
    },
    "state": {
      "artifact": "receipt-state",
      "samples": [
        {
          "caseId": "state-p1",
          "expected": "connected",
          "actual": "connected"
        },
        {
          "caseId": "state-p2",
          "expected": "connected",
          "actual": "connected"
        },
        {
          "caseId": "state-p3",
          "expected": "connected",
          "actual": "connected"
        }
      ]
    },
    "feedback": {
      "artifact": "receipt-feedback",
      "samples": [
        {
          "caseId": "feedback-p1",
          "expected": "route opened",
          "readback": "route opened"
        },
        {
          "caseId": "feedback-p2",
          "expected": "route opened",
          "readback": "route opened"
        },
        {
          "caseId": "feedback-p3",
          "expected": "route opened",
          "readback": "route opened"
        }
      ]
    },
    "beat": {
      "artifact": "receipt-beat",
      "samples": [
        {
          "caseId": "beat-p1",
          "resolvedS": 12,
          "choiceS": 18
        },
        {
          "caseId": "beat-p2",
          "resolvedS": 10,
          "choiceS": 17
        },
        {
          "caseId": "beat-p3",
          "resolvedS": 16,
          "choiceS": 24
        }
      ]
    },
    "recovery": {
      "artifact": "receipt-recovery",
      "samples": [
        {
          "caseId": "recovery-p1",
          "setbackS": 14,
          "controlS": 23
        },
        {
          "caseId": "recovery-p2",
          "setbackS": 21,
          "controlS": 32
        },
        {
          "caseId": "recovery-p3",
          "setbackS": 27,
          "controlS": 40
        }
      ]
    },
    "choice": {
      "artifact": "receipt-choice",
      "samples": [
        {
          "caseId": "choice-p1",
          "baseline": "same route",
          "expected": "alternate route",
          "actual": "alternate route"
        },
        {
          "caseId": "choice-p2",
          "baseline": "same route",
          "expected": "alternate route",
          "actual": "alternate route"
        },
        {
          "caseId": "choice-p3",
          "baseline": "same route",
          "expected": "alternate route",
          "actual": "alternate route"
        }
      ]
    },
    "exit": {
      "artifact": "receipt-exit",
      "samples": [
        {
          "caseId": "exit-p1",
          "honored": true
        },
        {
          "caseId": "exit-p2",
          "honored": true
        },
        {
          "caseId": "exit-p3",
          "honored": true
        }
      ]
    },
    "reason": {
      "artifact": "receipt-reason",
      "samples": [
        {
          "caseId": "reason-p1",
          "intrinsic": true
        },
        {
          "caseId": "reason-p2",
          "intrinsic": true
        },
        {
          "caseId": "reason-p3",
          "intrinsic": true
        }
      ]
    },
    "return": {
      "artifact": "receipt-return",
      "samples": [
        {
          "caseId": "offer-board-p1",
          "offerRef": "offer-board-p1",
          "cohort": "first session",
          "window": "next optional board offered before the session closes",
          "windowClosed": true,
          "returned": true
        },
        {
          "caseId": "offer-board-p2",
          "offerRef": "offer-board-p2",
          "cohort": "first session",
          "window": "next optional board offered before the session closes",
          "windowClosed": true,
          "returned": true
        },
        {
          "caseId": "offer-board-p3",
          "offerRef": "offer-board-p3",
          "cohort": "first session",
          "window": "next optional board offered before the session closes",
          "windowClosed": true,
          "returned": true
        }
      ]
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
