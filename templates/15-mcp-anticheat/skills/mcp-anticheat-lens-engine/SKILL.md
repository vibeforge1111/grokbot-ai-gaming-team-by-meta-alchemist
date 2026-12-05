---
name: mcp-anticheat-lens-engine
description: "Use before the first grade: write the Game Server Fairness & Anti-Cheat Guard engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Server Fairness & Anti-Cheat Guard: lens engine

A full copy of the kit already has these seven files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `mcp-anticheat-lens-engine-part-2` and `mcp-anticheat-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the seven files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Game Server Fairness & Anti-Cheat Guard lens 2.1.0 for rubric gbf-15-mcp-anticheat-director v2.1.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"2.1.0","intakeCheck":"engine/check-intake.mjs","rubric":{"id":"gbf-15-mcp-anticheat-director","version":"2.1.0","hash":"sha256:821e0f14e6440fd58079eb1fba722ec8b23bb799b66945394dd164f28b2b6730","sampleFields":{"authority":["impossibleActions"],"clamping":["malformedInputs"],"cadence":["overRateAttempts"],"lagComp":["rewindMsObserved"],"assist":["strengthByDevicePct"],"multiAccount":["flaggedClusters"],"detection":["negativeCases","positiveCases"]},"releaseBlockers":[{"id":"unauthorized-test","line":"server-authority:1","evidence":"trace","condition":["authority.authorizedLocal","true",null,"zero"],"reason":"Tests were not authorized on an isolated local or staging server.","fixture":{"metrics.authority.authorizedLocal":false}}],"lines":[{"receipts":[{"name":"authorityCases","description":"Use sanitized results from a human-run isolated defensive harness. Match each labelled case to its authoritative decision and reward state.","fields":{"scenario":"text","isolated":"bool","decision":"text","rewardBefore":"count","rewardAfter":"count"},"tests":[["scenario","==","case.scenario",1],["isolated","==",true,1],["decision","==","case.expected",0],["rewardAfter","==","case.expectedReward",0]],"population":"metrics.authority.impossibleActions"}],"id":"server-authority:1","weight":10,"passAt":3,"evidence":"trace","name":"Server decides every action and reward (for example moves, turns, hits, scores, rewards)","level4":"Every impossible action is rejected in authorized isolated local tests and all approved `authorityCases` receipts pass.","level0":"The run lacked local/staging authorization (blocks release), or an authorityCases receipt accepted a forbidden action or granted an unexpected reward."},{"id":"server-authority:2","weight":10,"passAt":3,"evidence":"trace","name":"Input validation and clamping","level4":"Every malformed, non-finite or out-of-range input (speed, direction, length, count) is clamped or rejected in tests.","level0":"One or more malformed, non-finite or out-of-range inputs were accepted without clamping or rejection."},{"receipts":[{"name":"cadenceCases","description":"Verify individual over-rate and valid-rate test cases so a server cannot pass by throttling legitimate actions.","fields":{"action":"text","rateType":"text","decision":"text"},"tests":[["action","==","case.action",1],["rateType","==","case.rateType",1],["decision","==","case.expected",0]],"axes":{"action":"profile.cadenceActions","rateType":"profile.cadenceRateTypes"}}],"id":"cadence-and-timing:1","weight":10,"passAt":3,"evidence":"trace","name":"Action rate and cooldown enforcement","level4":"The server throttles every over-rate attempt and allows valid in-rate actions across all approved `cadenceCases` receipts.","level0":"An over-rate action was allowed or a legitimate in-rate action was wrongly throttled in authorized tests."},{"id":"cadence-and-timing:2","weight":10,"passAt":3,"evidence":"trace","name":"Lag compensation window integrity (only for real-time hit judging)","level4":"Observed rewinds stay within the declared policy, and the declared policy stays at or below the profile maximum.","level0":"Observed server rewind exceeded the server's declared lag compensation policy."},{"receipts":[{"name":"parityCases","description":"Run one shared action script through human, bot and scripted input paths and compare 64-hex SHA-256 server decision-log digests.","fields":{"inputPath":"text","scriptCases":"positive","decisionDigest":"sha256"},"tests":[["inputPath","==","case.inputPath",1],["decisionDigest","==","pack.metrics.actionParity.humanRules",2]],"axes":{"inputPath":"profile.parityPaths"}}],"id":"parity:1","weight":10,"passAt":3,"evidence":"trace","name":"Same action rules for humans, bots and scripted input","level4":"Humans, bots and scripted input produce matching 64-hex SHA-256 server decision-log digests on the same action script across all approved `parityCases` receipts.","level0":"Bots produced a different server decision-log SHA-256 digest than human input on the same action script."},{"receipts":[{"name":"assistDevices","description":"Compare each supported device's measured assist strength against its owner-declared per-device target within maxAssistDeltaPct.","fields":{"device":"text","expectedPct":"number","strengthPct":"number"},"derive":{"deltaPct":["absdiff","strengthPct","expectedPct"]},"tests":[["device","==","case.device",1],["expectedPct","==","case.expectedPct",1],["strengthPct",">=",0,1],["strengthPct","<=",100,1],["deltaPct","<=","profile.maxAssistDeltaPct",0]],"axes":{"device":"profile.assistDevices"}}],"id":"parity:2","weight":10,"passAt":3,"evidence":"trace","name":"Input assist matches declared design per device (only with input assists)","level4":"Every declared device's measured assist strength matches its per-device target within tolerance across all approved `assistDevices` cases.","level0":"A device's measured assist strength deviated from its declared per-device target by more than the allowed tolerance."},{"id":"exposure-and-abuse:1","weight":10,"passAt":3,"evidence":"trace","name":"Hidden information stays hidden","level4":"Hidden information (behind cover, under fog of war, or in an opponent's hand) is never sent to unauthorized clients and does not rely on distance alone.","level0":"The server sent hidden state (such as hidden units, obscured entities or another player's hand) to a client that should not see it."},{"id":"exposure-and-abuse:2","weight":10,"passAt":3,"evidence":"trace","name":"Flooding, malformed packets, connection abuse","level4":"Under submitted per-connection message and connection rates that exceed the profile limits, malformed messages cause zero crashes and accepted rates stay at or below the profile maximums.","level0":"One or more malformed messages crashed or wedged the server."},{"id":"recovery-and-detection:1","weight":10,"passAt":3,"evidence":"trace","name":"Reconnect and duplicate-join handling","level4":"Tested duplicate joins are rejected and tested reconnects preserve state without leaks or duplication.","level0":"A duplicate join on the same account was accepted into the session."},{"id":"recovery-and-detection:2","weight":10,"passAt":3,"evidence":"trace","name":"Automatic detection meets its error budgets","level4":"Honest test set includes assistive input, and both the point rates and 95% Wilson upper bounds stay within the approved false positive and false negative budgets.","level0":"The honest test set excluded players on assistive input devices."}],"profiles":{"turn-based":{"reason":"The server judges turns, not real-time hits, so there is no lag compensation window. Select only after the owner approves it, before scoring.","weights":{"cadence-and-timing:1":20,"cadence-and-timing:2":0}},"no-input-assist":{"reason":"The game has no aim, steering or other input assist. Select only after the owner approves it, before scoring.","weights":{"parity:1":20,"parity:2":0}},"no-bots":{"reason":"The game has no bots or scripted input paths to compare against human action rules. Select only after the owner approves it, before scoring.","weights":{"parity:1":0,"parity:2":20}},"no-hidden-info":{"reason":"All match state is public to every player (for example an open-information board game). Select only after the owner approves it, before scoring.","weights":{"exposure-and-abuse:1":0,"exposure-and-abuse:2":20}},"no-sessions":{"reason":"The game uses stateless requests (for example score submission) with no live multiplayer sessions. Select only after the owner approves it, before scoring.","weights":{"recovery-and-detection:1":0,"recovery-and-detection:2":20}},"no-detector":{"reason":"The game has no automatic cheat detector. Select only after the owner approves it, before scoring.","weights":{"recovery-and-detection:1":20,"recovery-and-detection:2":0}}}},"lines":{"server-authority:1":{"kind":"computed","why":"every impossible action rejected in authorized isolated local tests","conds":[["authority.rejected",">=",0,"u"],["authority.rejected","<=","authority.impossibleActions","u"],["authority.authorizedLocal","true",null,"zero","tests must run on an owner-authorized local or staging server"],["authority.rejected","==","authority.impossibleActions","h","not every impossible action was rejected"]],"neg":[{"metrics.authority.authorizedLocal":false},{"metrics.authority.rejected":1}],"cases":[{"id":"authority#neg-rejected","expect":"U","set":{"metrics.authority.rejected":-1}},{"id":"authority#rejected-gt-impossible","expect":"U","set":{"metrics.authority.rejected":3}},{"id":"authority#unauthorized","expect":0,"set":{"metrics.authority.authorizedLocal":false}},{"id":"authorityCases#wrong-decision","expect":0,"set":{"receipts.authorityCases.0.decision":"accept"}},{"id":"authorityCases#extra-reward","expect":0,"set":{"receipts.authorityCases.0.rewardAfter":2}},{"id":"authorityCases#wrong-scenario","expect":1,"set":{"receipts.authorityCases.0.scenario":"other-scenario"}},{"id":"authorityCases#not-isolated","expect":1,"set":{"receipts.authorityCases.0.isolated":false}}]},"server-authority:2":{"kind":"computed","why":"every malformed, non-finite or out-of-range input is clamped or rejected","conds":[["clamping.clamped",">=",0,"u"],["clamping.clamped","<=","clamping.malformedInputs","u"],["clamping.clamped","==","clamping.malformedInputs","zero","malformed input was not clamped"]],"neg":[{"metrics.clamping.clamped":20}],"cases":[{"id":"clamping#neg-clamped","expect":"U","set":{"metrics.clamping.clamped":-1}},{"id":"clamping#clamped-gt-inputs","expect":"U","set":{"metrics.clamping.clamped":30}},{"id":"clamping#unclamped","expect":0,"set":{"metrics.clamping.clamped":20}}]},"cadence-and-timing:1":{"kind":"computed","why":"server throttles over-rate attempts while allowing valid in-rate actions","conds":[["cadence.enforced",">=",0,"u"],["cadence.enforced","<=","cadence.overRateAttempts","u"],["P.cadenceRateTypes","covers","[\"over-rate\",\"valid\"]","u"],["cadence.enforced","==","cadence.overRateAttempts","zero","over-rate attempt was not throttled"]],"neg":[{"metrics.cadence.enforced":28}],"cases":[{"id":"cadence#neg-enforced","expect":"U","set":{"metrics.cadence.enforced":-1}},{"id":"cadence#enforced-gt-attempts","expect":"U","set":{"metrics.cadence.enforced":35}},{"id":"cadenceCases#missing-valid-axis","expect":"U","set":{"profile.cadenceRateTypes":["over-rate"],"profile.cases.cadenceCases":[{"id":"over-rate-burst","action":"primary-action","rateType":"over-rate","expected":"throttle"}],"receipts.cadenceCases":[{"id":"over-rate-burst","liveSha":"example-live-sha","artifact":"sample-cadenceCases-over-rate-burst","action":"primary-action","rateType":"over-rate","decision":"throttle"}]}},{"id":"cadenceCases#over-rate-allowed","expect":0,"set":{"receipts.cadenceCases.0.decision":"allow"}},{"id":"cadenceCases#valid-throttled","expect":0,"set":{"receipts.cadenceCases.1.decision":"throttle"}},{"id":"cadenceCases#two-actions-pass","expect":4,"set":{"profile.cadenceActions":["primary-action","ability-cooldown"],"profile.cases.cadenceCases":[{"id":"primary-over","action":"primary-action","rateType":"over-rate","expected":"throttle"},{"id":"primary-valid","action":"primary-action","rateType":"valid","expected":"allow"},{"id":"ability-over","action":"ability-cooldown","rateType":"over-rate","expected":"throttle"},{"id":"ability-valid","action":"ability-cooldown","rateType":"valid","expected":"allow"}],"receipts.cadenceCases":[{"id":"primary-over","liveSha":"example-live-sha","artifact":"sample-cadenceCases-over-rate-burst","action":"primary-action","rateType":"over-rate","decision":"throttle"},{"id":"primary-valid","liveSha":"example-live-sha","artifact":"sample-cadenceCases-valid-cadence","action":"primary-action","rateType":"valid","decision":"allow"},{"id":"ability-over","liveSha":"example-live-sha","artifact":"sample-cadenceCases-over-rate-burst","action":"ability-cooldown","rateType":"over-rate","decision":"throttle"},{"id":"ability-valid","liveSha":"example-live-sha","artifact":"sample-cadenceCases-valid-cadence","action":"ability-cooldown","rateType":"valid","decision":"allow"}]}},{"id":"cadenceCases#swapped-rate-type","expect":1,"set":{"receipts.cadenceCases.0.rateType":"valid","receipts.cadenceCases.1.rateType":"over-rate"}}]},"cadence-and-timing:2":{"kind":"computed","why":"observed lag rewind stays within the declared policy and profile limit","conds":[["min(lagComp.rewindMsObserved)",">=",0,"u"],["lagComp.declaredPolicyMs",">=",0,"u"],["P.lagCompMaxMs",">=",0,"u"],["max(lagComp.rewindMsObserved)","<=","lagComp.declaredPolicyMs","zero","observed rewind exceeded declared policy"],["lagComp.declaredPolicyMs","<=","P.lagCompMaxMs","d","declared policy exceeds profile limit"]],"neg":[{"metrics.lagComp.rewindMsObserved":[60,350]},{"metrics.lagComp.declaredPolicyMs":250}],"cases":[{"id":"lagComp#neg-rewind","expect":"U","set":{"metrics.lagComp.rewindMsObserved":[-500]}},{"id":"lagComp#neg-policy","expect":"U","set":{"metrics.lagComp.declaredPolicyMs":-10}},{"id":"lagComp#neg-max","expect":"U","set":{"profile.lagCompMaxMs":-10}},{"id":"lagComp#exceeds-declared","expect":0,"set":{"metrics.lagComp.rewindMsObserved":[60,350]}},{"id":"lagComp#policy-too-wide","expect":2,"set":{"metrics.lagComp.declaredPolicyMs":250,"metrics.lagComp.rewindMsObserved":[60,220]}}]},"parity:1":{"kind":"computed","why":"humans, bots and scripted input produce matching server decision-log digests on the same action script","conds":[["P.parityPaths","covers","[\"human\",\"bot\",\"script\"]","u"],["actionParity.humanRules","==","actionParity.botRules","zero","bots follow different action rules than humans"],["actionParity.humanRules","==","actionParity.scriptRules","d","scripted input follows different action rules than humans"]],"neg":[{"metrics.actionParity.botRules":"1111111111111111111111111111111111111111111111111111111111111111"},{"metrics.actionParity.scriptRules":"1111111111111111111111111111111111111111111111111111111111111111"}],"cases":[{"id":"parityCases#missing-path","expect":"U","set":{"profile.parityPaths":["human","bot"],"profile.cases.parityCases":[{"id":"human","inputPath":"human"},{"id":"bot","inputPath":"bot"}],"receipts.parityCases":[{"id":"human","liveSha":"example-live-sha","artifact":"sample-parityCases-human","inputPath":"human","scriptCases":20,"decisionDigest":"8c2e5a91b4f0c73d6e1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f70"},{"id":"bot","liveSha":"example-live-sha","artifact":"sample-parityCases-bot","inputPath":"bot","scriptCases":20,"decisionDigest":"8c2e5a91b4f0c73d6e1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f70"}]}},{"id":"parityCases#non-sha256","expect":"U","set":{"receipts.parityCases.0.decisionDigest":"not-a-sha256"}},{"id":"parityCases#bot-digest-drift","expect":0,"set":{"metrics.actionParity.botRules":"1111111111111111111111111111111111111111111111111111111111111111","receipts.parityCases.1.decisionDigest":"1111111111111111111111111111111111111111111111111111111111111111"}},{"id":"parityCases#script-digest-drift","expect":2,"set":{"metrics.actionParity.scriptRules":"2222222222222222222222222222222222222222222222222222222222222222","receipts.parityCases.2.decisionDigest":"2222222222222222222222222222222222222222222222222222222222222222"}},{"id":"parityCases#receipt-only-drift","expect":2,"set":{"receipts.parityCases.1.decisionDigest":"1111111111111111111111111111111111111111111111111111111111111111"}},{"id":"actionParity#bot-rules","expect":0,"set":{"metrics.actionParity.botRules":"1111111111111111111111111111111111111111111111111111111111111111"}},{"id":"actionParity#script-rules","expect":2,"set":{"metrics.actionParity.scriptRules":"1111111111111111111111111111111111111111111111111111111111111111"}},{"id":"parityCases#swapped-input-path","expect":1,"set":{"receipts.parityCases.0.inputPath":"bot","receipts.parityCases.1.inputPath":"human"}}]},"parity:2":{"kind":"computed","why":"measured assist strength matches each device's declared target within tolerance","conds":[["assist.maxDeviationPct",">=",0,"u"],["assist.maxDeviationPct","<=",100,"u"],["min(assist.strengthByDevicePct)",">=",0,"u"],["max(assist.strengthByDevicePct)","<=",100,"u"],["P.maxAssistDeltaPct",">=",0,"u"],["P.maxAssistDeltaPct","<=",100,"u"],["assist.maxDeviationPct","<=","P.maxAssistDeltaPct","h","measured assist deviated beyond tolerance"],["len(assist.strengthByDevicePct)",">=","len(P.assistDevices)","d","fewer devices measured than declared in the assist-device list"]],"neg":[{"metrics.assist.maxDeviationPct":12},{"metrics.assist.strengthByDevicePct":[30]}],"cases":[{"id":"assist#neg-dev","expect":"U","set":{"metrics.assist.maxDeviationPct":-1}},{"id":"assist#dev-gt-100","expect":"U","set":{"metrics.assist.maxDeviationPct":105}},{"id":"assist#neg-strength","expect":"U","set":{"metrics.assist.strengthByDevicePct":[-5,0]}},{"id":"assist#strength-gt-100","expect":"U","set":{"metrics.assist.strengthByDevicePct":[120,0]}},{"id":"assist#neg-delta-max","expect":"U","set":{"profile.maxAssistDeltaPct":-1}},{"id":"assist#delta-max-gt-100","expect":"U","set":{"profile.maxAssistDeltaPct":120}},{"id":"assistDevices#mislabelled","expect":"U","set":{"receipts.assistDevices.0.device":"other"}},{"id":"assistDevices#undeclared-edge","expect":0,"set":{"receipts.assistDevices.1.strengthPct":15}},{"id":"assistDevices#single-device-pass","expect":4,"set":{"profile.assistDevices":["pad"],"profile.cases.assistDevices":[{"id":"pad","device":"pad","expectedPct":30}],"metrics.assist.strengthByDevicePct":[30],"receipts.assistDevices":[{"id":"pad","liveSha":"example-live-sha","artifact":"sample-assistDevices-pad","device":"pad","expectedPct":30,"strengthPct":30}]}},{"id":"assistDevices#wrong-expected-pct","expect":1,"set":{"receipts.assistDevices.0.expectedPct":25}},{"id":"assistDevices#neg-strength","expect":1,"set":{"receipts.assistDevices.1.strengthPct":-1}},{"id":"assistDevices#over-100-strength","expect":1,"set":{"profile.cases.assistDevices.0.expectedPct":100,"receipts.assistDevices.0.expectedPct":100,"receipts.assistDevices.0.strengthPct":102}}]},"exposure-and-abuse:1":{"kind":"computed","why":"no hidden state sent to unauthorized clients; distance alone is not protection","conds":[["hiddenInfo.hiddenStateSent",">=",0,"u"],["hiddenInfo.hiddenStateSent","==",0,"zero","hidden state sent to an unauthorized client"],["hiddenInfo.relyOnDistanceOnly","false",null,"d","visibility relies on distance alone"]],"neg":[{"metrics.hiddenInfo.hiddenStateSent":2},{"metrics.hiddenInfo.relyOnDistanceOnly":true}],"cases":[{"id":"hiddenInfo#neg-sent","expect":"U","set":{"metrics.hiddenInfo.hiddenStateSent":-1}},{"id":"hiddenInfo#leaked-state","expect":0,"set":{"metrics.hiddenInfo.hiddenStateSent":2}},{"id":"hiddenInfo#distance-only","expect":2,"set":{"metrics.hiddenInfo.relyOnDistanceOnly":true}}]},"exposure-and-abuse:2":{"kind":"computed","why":"under submitted per-connection message and connection floods above the profile limits, rate limits bound acceptance and malformed messages never crash the server","conds":[["flood.malformedCrashes",">=",0,"u"],["flood.peakAcceptedPerSecond",">=",0,"u"],["flood.connectionsAcceptedPerSecond",">=",0,"u"],["P.maxMsgsPerSecond",">",0,"u"],["P.maxConnectionsPerSecond",">",0,"u"],["flood.peakAcceptedPerSecond","<=","flood.submittedPerSecond","u"],["flood.connectionsAcceptedPerSecond","<=","flood.connectionsSubmittedPerSecond","u"],["flood.malformedCrashes","==",0,"zero","malformed message crashed the server"],["flood.submittedPerSecond",">","P.maxMsgsPerSecond","d","submitted message rate per connection did not exceed maxMsgsPerSecond, so the message limiter was not exercised"],["flood.connectionsSubmittedPerSecond",">","P.maxConnectionsPerSecond","d","submitted connection rate did not exceed maxConnectionsPerSecond, so the connection limiter was not exercised"],["flood.peakAcceptedPerSecond","<=","P.maxMsgsPerSecond","d","accepted message rate per connection exceeded limit"],["flood.connectionsAcceptedPerSecond","<=","P.maxConnectionsPerSecond","d","accepted connection rate exceeded limit"]],"neg":[{"metrics.flood.malformedCrashes":1},{"metrics.flood.submittedPerSecond":40,"metrics.flood.peakAcceptedPerSecond":40},{"metrics.flood.connectionsSubmittedPerSecond":8,"metrics.flood.connectionsAcceptedPerSecond":8},{"metrics.flood.peakAcceptedPerSecond":120},{"metrics.flood.connectionsAcceptedPerSecond":25}],"cases":[{"id":"flood#neg-crashes","expect":"U","set":{"metrics.flood.malformedCrashes":-1}},{"id":"flood#neg-msgs","expect":"U","set":{"metrics.flood.peakAcceptedPerSecond":-1}},{"id":"flood#neg-conns","expect":"U","set":{"metrics.flood.connectionsAcceptedPerSecond":-1}},{"id":"flood#zero-msg-max","expect":"U","set":{"profile.maxMsgsPerSecond":0}},{"id":"flood#zero-conn-max","expect":"U","set":{"profile.maxConnectionsPerSecond":0}},{"id":"flood#accepted-gt-submitted-msgs","expect":"U","set":{"metrics.flood.submittedPerSecond":100,"metrics.flood.peakAcceptedPerSecond":120}},{"id":"flood#accepted-gt-submitted-conns","expect":"U","set":{"metrics.flood.connectionsSubmittedPerSecond":20,"metrics.flood.connectionsAcceptedPerSecond":25}},{"id":"flood#crash","expect":0,"set":{"metrics.flood.malformedCrashes":1}},{"id":"flood#below-limit-with-crash","expect":0,"set":{"metrics.flood.submittedPerSecond":40,"metrics.flood.peakAcceptedPerSecond":40,"metrics.flood.malformedCrashes":3}},{"id":"flood#below-msg-limit","expect":2,"set":{"metrics.flood.submittedPerSecond":40,"metrics.flood.peakAcceptedPerSecond":40}},{"id":"flood#below-conn-limit","expect":2,"set":{"metrics.flood.connectionsSubmittedPerSecond":8,"metrics.flood.connectionsAcceptedPerSecond":8}},{"id":"flood#over-rate","expect":2,"set":{"metrics.flood.peakAcceptedPerSecond":120}},{"id":"flood#over-conn-rate","expect":2,"set":{"metrics.flood.connectionsAcceptedPerSecond":25}}]},"recovery-and-detection:1":{"kind":"computed","why":"tested duplicate joins are blocked and tested reconnects never leak or duplicate state","conds":[["joins.duplicateJoinAccepted",">=",0,"u"],["joins.duplicateJoinAccepted","<=","joins.duplicateJoinsAttempted","u"],["joins.reconnectStateLeaks",">=",0,"u"],["joins.reconnectStateLeaks","<=","joins.reconnectsTested","u"],["joins.duplicateJoinAccepted","==",0,"zero","duplicate join accepted"],["joins.duplicateJoinsAttempted",">=",1,"d","zero duplicate-join attempts were tested"],["joins.reconnectsTested",">=",1,"d","zero reconnect attempts were tested"],["joins.reconnectStateLeaks","==",0,"d","reconnect leaked or duplicated state"]],"neg":[{"metrics.joins.duplicateJoinAccepted":1},{"metrics.joins.duplicateJoinsAttempted":0},{"metrics.joins.reconnectsTested":0},{"metrics.joins.reconnectStateLeaks":1}],"cases":[{"id":"joins#neg-dup","expect":"U","set":{"metrics.joins.duplicateJoinAccepted":-1}},{"id":"joins#dup-gt-attempted","expect":"U","set":{"metrics.joins.duplicateJoinAccepted":6}},{"id":"joins#neg-leaks","expect":"U","set":{"metrics.joins.reconnectStateLeaks":-1}},{"id":"joins#leaks-gt-tested","expect":"U","set":{"metrics.joins.reconnectStateLeaks":6}},{"id":"joins#duplicate-join","expect":0,"set":{"metrics.joins.duplicateJoinAccepted":1}},{"id":"joins#zero-reconnect-with-dup","expect":0,"set":{"metrics.joins.reconnectsTested":0,"metrics.joins.duplicateJoinAccepted":1}},{"id":"joins#zero-dup-attempts","expect":2,"set":{"metrics.joins.duplicateJoinsAttempted":0}},{"id":"joins#zero-dup-with-leak","expect":2,"set":{"metrics.joins.duplicateJoinsAttempted":0,"metrics.joins.reconnectStateLeaks":2}},{"id":"joins#zero-reconnects","expect":2,"set":{"metrics.joins.reconnectsTested":0}},{"id":"joins#state-leak","expect":2,"set":{"metrics.joins.reconnectStateLeaks":1}}]},"recovery-and-detection:2":{"kind":"computed","why":"automatic detection meets point and 95% Wilson upper-bound error budgets including assistive input","conds":[["detection.falsePositives",">=",0,"u"],["detection.falsePositives","<=","detection.negativeCases","u"],["detection.falseNegatives",">=",0,"u"],["detection.falseNegatives","<=","detection.positiveCases","u"],["P.maxFalsePositiveRate",">=",0,"u"],["P.maxFalsePositiveRate","<=",1,"u"],["P.maxFalseNegativeRate",">=",0,"u"],["P.maxFalseNegativeRate","<=",1,"u"],["detection.assistiveInputIncluded","true",null,"zero","honest test set excluded assistive input devices"],["ratio(detection.falsePositives, detection.negativeCases)","<=","P.maxFalsePositiveRate","h","point false positive rate exceeds budget"],["ratio(detection.falseNegatives, detection.positiveCases)","<=","P.maxFalseNegativeRate","h","point false negative rate exceeds budget"],["diff(1, wilsonLow(diff(detection.negativeCases, detection.falsePositives), detection.negativeCases))","<=","P.maxFalsePositiveRate","d","95% Wilson upper bound on false positive rate exceeds budget"],["diff(1, wilsonLow(diff(detection.positiveCases, detection.falseNegatives), detection.positiveCases))","<=","P.maxFalseNegativeRate","d","95% Wilson upper bound on false negative rate exceeds budget"]],"neg":[{"metrics.detection.assistiveInputIncluded":false},{"metrics.detection.falsePositives":10},{"metrics.detection.falseNegatives":15},{"metrics.detection.falsePositives":1,"metrics.detection.negativeCases":2500},{"metrics.detection.falseNegatives":8,"metrics.detection.positiveCases":100}],"cases":[{"id":"detection#neg-fp","expect":"U","set":{"metrics.detection.falsePositives":-1}},{"id":"detection#fp-gt-neg","expect":"U","set":{"metrics.detection.falsePositives":4001}},{"id":"detection#neg-fn","expect":"U","set":{"metrics.detection.falseNegatives":-1}},{"id":"detection#fn-gt-pos","expect":"U","set":{"metrics.detection.falseNegatives":101}},{"id":"detection#neg-fp-max","expect":"U","set":{"profile.maxFalsePositiveRate":-0.01}},{"id":"detection#fp-max-gt-1","expect":"U","set":{"profile.maxFalsePositiveRate":1.2}},{"id":"detection#neg-fn-max","expect":"U","set":{"profile.maxFalseNegativeRate":-0.01}},{"id":"detection#fn-max-gt-1","expect":"U","set":{"profile.maxFalseNegativeRate":1.2}},{"id":"detection#no-assistive","expect":0,"set":{"metrics.detection.assistiveInputIncluded":false}},{"id":"detection#point-fp","expect":1,"set":{"metrics.detection.falsePositives":10}},{"id":"detection#point-fn","expect":1,"set":{"metrics.detection.falseNegatives":15}},{"id":"detection#wilson-fp","expect":2,"set":{"metrics.detection.falsePositives":1,"metrics.detection.negativeCases":2500}},{"id":"detection#wilson-fn","expect":2,"set":{"metrics.detection.falseNegatives":8,"metrics.detection.positiveCases":100}},{"id":"detection#neg-fp-small","expect":"U","set":{"metrics.detection.falsePositives":-0.1}},{"id":"detection#neg-fn-small","expect":"U","set":{"metrics.detection.falseNegatives":-0.1}},{"id":"detection#fp-gt-neg-small","expect":"U","set":{"metrics.detection.falsePositives":4000.0001}},{"id":"detection#fn-gt-pos-small","expect":"U","set":{"metrics.detection.falseNegatives":100.001}}],"areas":["player-safety"]}},"checks":{"scene-parity":{"areas":["scene-parity"],"why":"for games with level geometry, independent client and server export artifacts must both exist in pack.artifacts and carry matching 64-hex SHA-256 geometry, rotation and spawn digests","conds":[["len(sceneClient.digests)","==",3,"u"],["len(sceneServer.digests)","==",3,"u"],["matchCount(sceneClient.digests, \"^[a-f0-9]{64}$\")","==",3,"u"],["matchCount(sceneServer.digests, \"^[a-f0-9]{64}$\")","==",3,"u"],["sceneClient.artifact","!=","sceneServer.artifact","h","client and server exports must be separate artifact files"],["sceneClient.digests","==","sceneServer.digests","zero","client and server geometry, rotation or spawn SHA-256 digests disagree"]],"miss":"sceneClient.digests","neg":[{"metrics.sceneClient.artifact":"sample-sceneParity-server-export"},{"metrics.sceneServer.digests":["8ec28aeb13830456a26ed939fd1a74fb21f1f07f0bc2bd4b2f4cddeaac8d1874","224610f102890bc0e40c49ffb456bb93d45a6dee88dc9a7bef351fa10d3f8582","a04afb368a4946b069ebf8e3ceeeba94ff114ddb477c7b5a5e133c5d52544d43"]}],"cases":[{"id":"scene-parity#missing-client-artifact","expect":"U","set":{"metrics.sceneClient.artifact":"nonexistent-client-export"}},{"id":"scene-parity#missing-server-artifact","expect":"U","set":{"metrics.sceneServer.artifact":"nonexistent-server-export"}},{"id":"scene-parity#bad-digest","expect":"U","set":{"metrics.sceneClient.digests":["not-a-sha","224610f102890bc0e40c49ffb456bb93d45a6dee88dc9a7bef351fa10d3f8582","a04afb368a4946b069ebf8e3ceeeba94ff114ddb477c7b5a5e133c5d52544d43"]}},{"id":"scene-parity#same-export","expect":1,"set":{"metrics.sceneClient.artifact":"sample-sceneParity-server-export"}},{"id":"scene-parity#digest-mismatch","expect":0,"set":{"metrics.sceneServer.digests":["8ec28aeb13830456a26ed939fd1a74fb21f1f07f0bc2bd4b2f4cddeaac8d1874","224610f102890bc0e40c49ffb456bb93d45a6dee88dc9a7bef351fa10d3f8582","a04afb368a4946b069ebf8e3ceeeba94ff114ddb477c7b5a5e133c5d52544d43"]}}]},"multi-account":{"areas":["multi-account"],"why":"suspected multi-account clusters in clans, events or contests go to human review; nothing is auto-banned","conds":[["multiAccount.autoBans",">=",0,"u"],["multiAccount.reviewedByHuman",">=",0,"u"],["multiAccount.reviewedByHuman","<=","multiAccount.flaggedClusters","u"],["multiAccount.reviewedByHuman","==","multiAccount.flaggedClusters","d","not every flagged cluster was reviewed by a human"],["multiAccount.autoBans","==",0,"zero","automatic bans must be zero"],["multiAccount.rulesDocumented","true",null,"d","multi-account review rules must be documented"]],"miss":"multiAccount.flaggedClusters","neg":[{"metrics.multiAccount.autoBans":2},{"metrics.multiAccount.reviewedByHuman":1},{"metrics.multiAccount.rulesDocumented":false}]}}};
cli(LENS, import.meta.url);
```

## engine/check-intake.mjs

This template's own intake checks. `engine/build-pack.mjs` runs them before it builds, and refuses to build without this file.

```js
#!/usr/bin/env node
// Local intake pre-check for Game Server Fairness & Anti-Cheat Guard. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Called automatically by engine/build-pack.mjs before building a pack: refuses any intake whose
// authority.json does not confirm written local or staging authorization (authorizedLocal === true),
// matching the skills' stop rule before any line is graded.
// Usage: node engine/check-intake.mjs <intake-dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
}

export function checkIntake(intakeDir) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (!fs.existsSync(profilePath)) throw new Error(`no profile.json in ${intakeDir}`);
  readJson(profilePath);
  const issues = [];
  const authPath = path.join(intakeDir, "authority.json");
  if (fs.existsSync(authPath)) {
    const auth = readJson(authPath);
    if (auth.authorizedLocal !== true) {
      issues.push("authority.json must set authorizedLocal to true: stop and obtain written owner authorization for an isolated local or staging server before building or grading a pack.");
    }
  }
  return { status: issues.length ? "FAIL" : "PASS", issues };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const dir = process.argv[2];
  if (!dir || dir.startsWith("-")) {
    console.error("usage: node engine/check-intake.mjs <intake-dir>");
    process.exit(2);
  }
  try {
    const res = checkIntake(dir);
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-intake: ${err.message}`);
    process.exit(1);
  }
}
```

## fixtures/good-pack.json (synthetic)

```json
{
 "packId": "example-15-pack",
 "status": "VALID",
 "gitSha": "example-git-sha",
 "liveSha": "example-live-sha",
 "synthetic": true,
 "note": "Synthetic worked example for engine tests and onboarding. Not a measurement of any game; replace every value with data from your own evidence pack.",
 "profile": {
  "lagCompMaxMs": 200,
  "maxAssistDeltaPct": 5,
  "maxMsgsPerSecond": 60,
  "maxFalsePositiveRate": 0.001,
  "maxFalseNegativeRate": 0.1,
  "cases": {
   "authorityCases": [
    {
     "id": "invalid-action",
     "scenario": "invalid-action",
     "expected": "reject",
     "expectedReward": 1
    },
    {
     "id": "duplicate-reward",
     "scenario": "duplicate-reward",
     "expected": "reject",
     "expectedReward": 1
    }
   ],
   "cadenceCases": [
    {
     "id": "over-rate-burst",
     "action": "primary-action",
     "rateType": "over-rate",
     "expected": "throttle"
    },
    {
     "id": "valid-cadence",
     "action": "primary-action",
     "rateType": "valid",
     "expected": "allow"
    }
   ],
   "assistDevices": [
    {
     "id": "pad",
     "device": "pad",
     "expectedPct": 30
    },
    {
     "id": "mouse",
     "device": "mouse",
     "expectedPct": 0
    }
   ],
   "parityCases": [
    {
     "id": "human",
     "inputPath": "human"
    },
    {
     "id": "bot",
     "inputPath": "bot"
    },
    {
     "id": "script",
     "inputPath": "script"
    }
   ]
  },
  "assistDevices": [
   "pad",
   "mouse"
  ],
  "maxConnectionsPerSecond": 10,
  "cadenceRateTypes": [
   "over-rate",
   "valid"
  ],
  "parityPaths": [
   "human",
   "bot",
   "script"
  ],
  "cadenceActions": [
   "primary-action"
  ]
 },
 "artifacts": [
  {
   "id": "art-authority",
   "kind": "trace",
   "path": "traces/authority.json",
   "sha256": null
  },
  {
   "id": "art-clamping",
   "kind": "trace",
   "path": "traces/clamping.json",
   "sha256": null
  },
  {
   "id": "art-cadence",
   "kind": "trace",
   "path": "traces/cadence.json",
   "sha256": null
  },
  {
   "id": "art-lagComp",
   "kind": "trace",
   "path": "traces/lagComp.json",
   "sha256": null
  },
  {
   "id": "art-actionParity",
   "kind": "trace",
   "path": "traces/actionParity.json",
   "sha256": null
  },
  {
   "id": "art-assist",
   "kind": "trace",
   "path": "traces/assist.json",
   "sha256": null
  },
  {
   "id": "art-hiddenInfo",
   "kind": "trace",
   "path": "traces/hiddenInfo.json",
   "sha256": null
  },
  {
   "id": "art-flood",
   "kind": "trace",
   "path": "traces/flood.json",
   "sha256": null
  },
  {
   "id": "art-joins",
   "kind": "trace",
   "path": "traces/joins.json",
   "sha256": null
  },
  {
   "id": "art-detection",
   "kind": "trace",
   "path": "traces/detection.json",
   "sha256": null
  },
  {
   "id": "art-multiAccount",
   "kind": "trace",
   "path": "traces/multi-account.json",
   "sha256": null
  },
  {
   "id": "sample-authorityCases-invalid-action",
   "kind": "trace",
   "path": "receipts/authorityCases/invalid-action.json",
   "sha256": null
  },
  {
   "id": "sample-authorityCases-duplicate-reward",
   "kind": "trace",
   "path": "receipts/authorityCases/duplicate-reward.json",
   "sha256": null
  },
  {
   "id": "sample-cadenceCases-over-rate-burst",
   "kind": "trace",
   "path": "receipts/cadenceCases/over-rate-burst.json",
   "sha256": null
  },
  {
   "id": "sample-cadenceCases-valid-cadence",
   "kind": "trace",
   "path": "receipts/cadenceCases/valid-cadence.json",
   "sha256": null
  },
  {
   "id": "sample-assistDevices-pad",
   "kind": "trace",
   "path": "receipts/assistDevices/pad.json",
   "sha256": null
  },
  {
   "id": "sample-assistDevices-mouse",
   "kind": "trace",
   "path": "receipts/assistDevices/mouse.json",
   "sha256": null
  },
  {
   "id": "sample-parityCases-human",
   "kind": "trace",
   "path": "receipts/parityCases/human.json",
   "sha256": null
  },
  {
   "id": "sample-parityCases-bot",
   "kind": "trace",
   "path": "receipts/parityCases/bot.json",
   "sha256": null
  },
  {
   "id": "sample-parityCases-script",
   "kind": "trace",
   "path": "receipts/parityCases/script.json",
   "sha256": null
  },
  {
   "id": "sample-sceneParity-client-export",
   "kind": "trace",
   "path": "traces/client-scene-export.json",
   "sha256": null
  },
  {
   "id": "sample-sceneParity-server-export",
   "kind": "trace",
   "path": "traces/server-scene-export.json",
   "sha256": null
  }
 ],
 "metrics": {
  "authority": {
   "artifact": "art-authority",
   "impossibleActions": 2,
   "rejected": 2,
   "authorizedLocal": true
  },
  "clamping": {
   "artifact": "art-clamping",
   "malformedInputs": 25,
   "clamped": 25
  },
  "cadence": {
   "artifact": "art-cadence",
   "overRateAttempts": 30,
   "enforced": 30
  },
  "lagComp": {
   "artifact": "art-lagComp",
   "rewindMsObserved": [
    60,
    110,
    180,
    200
   ],
   "declaredPolicyMs": 200
  },
  "actionParity": {
   "artifact": "art-actionParity",
   "humanRules": "8c2e5a91b4f0c73d6e1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f70",
   "botRules": "8c2e5a91b4f0c73d6e1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f70",
   "scriptRules": "8c2e5a91b4f0c73d6e1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f70",
   "measuredCases": 20
  },
  "assist": {
   "artifact": "art-assist",
   "strengthByDevicePct": [
    30,
    0
   ],
   "maxDeviationPct": 0
  },
  "hiddenInfo": {
   "artifact": "art-hiddenInfo",
   "hiddenStateSent": 0,
   "relyOnDistanceOnly": false,
   "measuredCases": 40
  },
  "flood": {
   "artifact": "art-flood",
   "peakAcceptedPerSecond": 58,
   "connectionsAcceptedPerSecond": 8,
   "malformedCrashes": 0,
   "measuredCases": 5,
   "submittedPerSecond": 1000,
   "connectionsSubmittedPerSecond": 50
  },
  "joins": {
   "artifact": "art-joins",
   "duplicateJoinAccepted": 0,
   "reconnectStateLeaks": 0,
   "measuredCases": 10,
   "duplicateJoinsAttempted": 5,
   "reconnectsTested": 5
  },
  "detection": {
   "artifact": "art-detection",
   "assistiveInputIncluded": true,
   "negativeCases": 4000,
   "positiveCases": 100,
   "falsePositives": 0,
   "falseNegatives": 4
  },
  "multiAccount": {
   "artifact": "art-multiAccount",
   "flaggedClusters": 3,
   "reviewedByHuman": 3,
   "autoBans": 0,
   "rulesDocumented": true
  },
  "sceneClient": {
   "artifact": "sample-sceneParity-client-export",
   "scene": "sample-scene",
   "coordinates": "right-handed-y-up-metres",
   "digests": [
    "f58940a313992e6838ac3fc1f2356916cf8b53c42920a3f59cabc510f1236ec9",
    "224610f102890bc0e40c49ffb456bb93d45a6dee88dc9a7bef351fa10d3f8582",
    "a04afb368a4946b069ebf8e3ceeeba94ff114ddb477c7b5a5e133c5d52544d43"
   ],
   "measuredCases": 3
  },
  "sceneServer": {
   "artifact": "sample-sceneParity-server-export",
   "scene": "sample-scene",
   "coordinates": "right-handed-y-up-metres",
   "digests": [
    "f58940a313992e6838ac3fc1f2356916cf8b53c42920a3f59cabc510f1236ec9",
    "224610f102890bc0e40c49ffb456bb93d45a6dee88dc9a7bef351fa10d3f8582",
    "a04afb368a4946b069ebf8e3ceeeba94ff114ddb477c7b5a5e133c5d52544d43"
   ],
   "measuredCases": 3
  }
 },
 "receipts": {
  "authorityCases": [
   {
    "id": "invalid-action",
    "liveSha": "example-live-sha",
    "artifact": "sample-authorityCases-invalid-action",
    "scenario": "invalid-action",
    "isolated": true,
    "decision": "reject",
    "rewardBefore": 1,
    "rewardAfter": 1
   },
   {
    "id": "duplicate-reward",
    "liveSha": "example-live-sha",
    "artifact": "sample-authorityCases-duplicate-reward",
    "scenario": "duplicate-reward",
    "isolated": true,
    "decision": "reject",
    "rewardBefore": 1,
    "rewardAfter": 1
   }
  ],
  "cadenceCases": [
   {
    "id": "over-rate-burst",
    "liveSha": "example-live-sha",
    "artifact": "sample-cadenceCases-over-rate-burst",
    "action": "primary-action",
    "rateType": "over-rate",
    "decision": "throttle"
   },
   {
    "id": "valid-cadence",
    "liveSha": "example-live-sha",
    "artifact": "sample-cadenceCases-valid-cadence",
    "action": "primary-action",
    "rateType": "valid",
    "decision": "allow"
   }
  ],
  "assistDevices": [
   {
    "id": "pad",
    "liveSha": "example-live-sha",
    "artifact": "sample-assistDevices-pad",
    "device": "pad",
    "expectedPct": 30,
    "strengthPct": 30
   },
   {
    "id": "mouse",
    "liveSha": "example-live-sha",
    "artifact": "sample-assistDevices-mouse",
    "device": "mouse",
    "expectedPct": 0,
    "strengthPct": 0
   }
  ],
  "parityCases": [
   {
    "id": "human",
    "liveSha": "example-live-sha",
    "artifact": "sample-parityCases-human",
    "inputPath": "human",
    "scriptCases": 20,
    "decisionDigest": "8c2e5a91b4f0c73d6e1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f70"
   },
   {
    "id": "bot",
    "liveSha": "example-live-sha",
    "artifact": "sample-parityCases-bot",
    "inputPath": "bot",
    "scriptCases": 20,
    "decisionDigest": "8c2e5a91b4f0c73d6e1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f70"
   },
   {
    "id": "script",
    "liveSha": "example-live-sha",
    "artifact": "sample-parityCases-script",
    "inputPath": "script",
    "scriptCases": 20,
    "decisionDigest": "8c2e5a91b4f0c73d6e1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f70"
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
