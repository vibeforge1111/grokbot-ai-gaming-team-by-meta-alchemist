---
name: netcode-swarm-lens-engine
description: "Use when you need to grade a Netcode and Bot-Swarm pack: write the engine files from this skill and run them."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill writes the engine that computes the grade; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Netcode and Bot-Swarm lens engine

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

These files come in four skills, so each paste stays under 64 KB: this one, `netcode-swarm-lens-engine-part-2`, `netcode-swarm-lens-engine-part-3` and `netcode-swarm-lens-engine-part-4`. Save all four. Each file starts with a heading that gives its path.

### engine/lens.mjs

```
// Multiplayer Netcode and Bot-Swarm Director lens 1.6.0 for rubric gbf-04-netcode-swarm v0.6.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.6.0","rubric":{"id":"gbf-04-netcode-swarm","version":"0.6.0","hash":"sha256:8612fd4998ccfa840399b67e6abb184cf4e4dcc6bf005f8e90554afe67866068","sampleFields":{"sync":["stateChecks"]},"releaseBlockers":[{"id":"client-trusted-valuable","line":"authority:2","evidence":"trace","condition":["authority.clientTrustedValuables","<=",0,"zero"],"reason":"A valuable event was accepted from a client without a server check.","fixture":{"metrics.authority.clientTrustedValuables":1}},{"id":"pii-leak","line":"safety:1","evidence":"static","condition":["safety.piiLeaks","<=",0,"zero"],"reason":"Traces or reports contained personal data.","fixture":{"metrics.safety.piiLeaks":1}},{"id":"live-server-write","line":"safety:2","evidence":"static","condition":["safety.liveWrites","<=",0,"zero"],"reason":"A run attempted to write to a live server.","fixture":{"metrics.safety.liveWrites":1}}],"lines":[{"id":"prediction:1","weight":10,"passAt":3,"evidence":"trace","name":"Prediction corrections stay inside the owner budget","level4":"Overall and per-profile p95 correction distance (or rollback depth) and corrections per minute stay inside budget across at least minCorrectionSamples covering every approved network condition.","level0":"Overall or worst network-condition p95 correction distance (or rollback depth) exceeds predictionSevereMultiplier times the budget."},{"id":"prediction:2","weight":10,"passAt":3,"evidence":"trace","name":"Interpolation stays within overshoot and buffer-underrun rate budgets","level4":"Interpolation overshoot and buffer underruns per minute both stay at or below their profile maximums.","level0":"Interpolation overshoots the confirmed pose past the profile maximum."},{"id":"authority:1","weight":10,"passAt":3,"evidence":"trace","name":"Required events are server-owned and spoofed claims are rejected","level4":"Every required event type in the profile was observed as server-owned and every tested spoofed client claim was rejected.","level0":"One or more required event types in the profile were decided by a client instead of the server."},{"id":"authority:2","weight":10,"passAt":3,"evidence":"trace","name":"No valuable event is trusted from the client alone","level4":"Client-trusted valuable events are zero across all tested cases.","level0":"A client can grant a score, item, currency or match outcome without a server check (blocks release)."},{"id":"sync:1","weight":10,"passAt":3,"evidence":"trace","name":"Desync rate stays inside the soak budget","level4":"Desync rate is at or below the owner-set maximum across at least the owner-set minimum state checks.","level0":"Desync rate exceeds the owner-set severe soak limit."},{"id":"sync:2","weight":10,"passAt":3,"evidence":"trace","name":"The soak lasts at least the owner-set duration","level4":"Soak length meets or exceeds the owner-set minimum, in minutes.","level0":"The soak lasted less than 1 divided by soakSevereMultiplier of the required duration."},{"id":"swarm:1","weight":10,"passAt":3,"evidence":"trace","name":"Server or host simulation stays within tick budget under bot-swarm load","level4":"Server or host simulation p95 and p99 tick times stay within budget across at least minTickSamples at target peak connections and completed scenarios.","level0":"Server or host simulation p95 tick time exceeds tickSevereMultiplier times the tick budget under bot-swarm load."},{"id":"swarm:2","weight":10,"passAt":3,"evidence":"trace","name":"Bots are flagged and never counted as players","level4":"Every bot is flagged as a bot and zero bots are counted as players.","level0":"One or more bots were counted as real players in session metrics or leaderboards."},{"id":"safety:1","weight":10,"passAt":3,"evidence":"static","name":"Traces do not contain personal data","level4":"Personal-data leaks in traces and reports are zero.","level0":"Names, handles, emails or raw user ids appear in traces or reports (blocks release)."},{"id":"safety:2","weight":10,"passAt":3,"evidence":"static","name":"The run does not write to a live server","level4":"Live-server writes during the run are zero.","level0":"A tool or script attempted to write to a live server during the run (blocks release)."}],"profiles":{"lockstep":{"reason":"Deterministic lockstep games do not run client-side state prediction or entity interpolation.","weights":{"prediction:1":0,"prediction:2":0,"authority:1":12.5,"authority:2":12.5,"sync:1":12.5,"sync:2":12.5,"swarm:1":12.5,"swarm:2":12.5,"safety:1":12.5,"safety:2":12.5}},"rollback":{"reason":"Rollback netcode games run local prediction and frame rollbacks without remote entity interpolation; prediction:1 grades rollback depth in frames (or owner units) and prediction:2 is not applicable.","weights":{"prediction:1":20,"prediction:2":0,"authority:1":10,"authority:2":10,"sync:1":10,"sync:2":10,"swarm:1":10,"swarm:2":10,"safety:1":10,"safety:2":10}},"peer-to-peer":{"reason":"Peer-to-peer sessions without an authoritative game server skip server-authority checks (disabled blocker: client-trusted-valuable). Combine with no-bot-swarm when the game also has no bot swarm.","weights":{"prediction:1":12.5,"prediction:2":12.5,"authority:1":0,"authority:2":0,"sync:1":12.5,"sync:2":12.5,"swarm:1":12.5,"swarm:2":12.5,"safety:1":12.5,"safety:2":12.5},"blockersNotApplicable":["client-trusted-valuable"]},"no-bot-swarm":{"reason":"Multiplayer games without a headless bot swarm skip bot-swarm load and flagging checks.","weights":{"prediction:1":12.5,"prediction:2":12.5,"authority:1":12.5,"authority:2":12.5,"sync:1":12.5,"sync:2":12.5,"swarm:1":0,"swarm:2":0,"safety:1":12.5,"safety:2":12.5}}}},"lines":{"prediction:1":{"kind":"computed","why":"Record correction distances (or rollback depth in frames) between predicted and confirmed state for the same tick, per-network-profile sample lists (correctionDistanceByProfile) and their verified p95s (profileP95s), corrections per minute, and network conditions tested.","miss":"prediction.correctionDistance","conds":[["min(prediction.correctionDistance)",">=",0,"u"],["min(prediction.profileP95s)",">=",0,"u"],["prediction.correctionsPerMinute",">=",0,"u"],["P.predictionErrorMax",">",0,"u"],["P.correctionsPerMinMax",">=",0,"u"],["P.predictionSevereMultiplier",">=",1,"u"],["P.minCorrectionSamples",">=",1,"u"],["len(prediction.profileP95s)","==","len(prediction.profilesTested)","u"],["len(prediction.correctionDistanceByProfile)","==","len(prediction.profilesTested)","u"],["ratio(p95(prediction.correctionDistance), P.predictionErrorMax)","<=","P.predictionSevereMultiplier","zero","p95 correction distance exceeds predictionSevereMultiplier times budget"],["ratio(max(prediction.profileP95s), P.predictionErrorMax)","<=","P.predictionSevereMultiplier","zero","worst network-condition p95 correction distance exceeds predictionSevereMultiplier times budget"],["prediction.correctionsPerMinute","<=","P.correctionsPerMinMax","h","correction rate exceeds budget"],["p95(prediction.correctionDistance)","<=","P.predictionErrorMax","d","p95 correction distance exceeds budget"],["max(prediction.profileP95s)","<=","P.predictionErrorMax","d","worst network-condition p95 correction distance exceeds budget"],["missing(prediction.profilesTested, P.networkProfiles)","==",0,"d","not every approved network condition was sampled"],["len(prediction.correctionDistance)",">=","P.minCorrectionSamples","4","fewer correction samples recorded than owner minimum"]],"neg":[{"metrics.prediction.correctionDistance":[0.35,0.36,0.37,0.38,0.39,0.4,0.41,0.42,0.43,0.44]},{"metrics.prediction.profileP95s":[0.04,0.08,0.35]},{"metrics.prediction.correctionsPerMinute":12},{"metrics.prediction.correctionDistance":[0.18,0.19,0.2,0.18,0.19,0.2,0.21,0.22,0.19,0.2]},{"metrics.prediction.profileP95s":[0.04,0.08,0.22]},{"metrics.prediction.profilesTested":["lan-10ms"],"metrics.prediction.profileP95s":[0.04],"metrics.prediction.correctionDistanceByProfile":{"lan-10ms":[0.02,0.03,0.04]}}],"cases":[{"id":"prediction:1#neg-distance","expect":"U","set":{"metrics.prediction.correctionDistance":[-0.01,0.04,0.05,0.06,0.05,0.06,0.07,0.08,0.09,0.1]}},{"id":"prediction:1#neg-profile-p95","expect":"U","set":{"metrics.prediction.profileP95s":[-0.01,0.08,0.12]}},{"id":"prediction:1#neg-rate","expect":"U","set":{"metrics.prediction.correctionsPerMinute":-1}},{"id":"prediction:1#zero-error-max","expect":"U","set":{"profile.predictionErrorMax":-0.1}},{"id":"prediction:1#neg-rate-max","expect":"U","set":{"profile.correctionsPerMinMax":-1}},{"id":"prediction:1#bad-severe-mult","expect":"U","set":{"profile.predictionSevereMultiplier":0.5}},{"id":"prediction:1#bad-min-samples","expect":"U","set":{"profile.minCorrectionSamples":0}},{"id":"prediction:1#profile-p95-len-mismatch","expect":"U","set":{"metrics.prediction.profileP95s":[0.04,0.08]}},{"id":"prediction:1#by-profile-len-mismatch","expect":"U","set":{"metrics.prediction.correctionDistanceByProfile":{"lan-10ms":[0.02,0.04]}}},{"id":"prediction:1#severe-distance","expect":0,"set":{"metrics.prediction.correctionDistance":[0.35,0.36,0.37,0.38,0.39,0.4,0.41,0.42,0.43,0.44]}},{"id":"prediction:1#severe-profile-p95","expect":0,"set":{"metrics.prediction.profileP95s":[0.04,0.08,0.35]}},{"id":"prediction:1#high-rate","expect":1,"set":{"metrics.prediction.correctionsPerMinute":12}},{"id":"prediction:1#moderate-distance","expect":2,"set":{"metrics.prediction.correctionDistance":[0.18,0.19,0.2,0.18,0.19,0.2,0.21,0.22,0.19,0.2]}},{"id":"prediction:1#moderate-profile-p95","expect":2,"set":{"metrics.prediction.profileP95s":[0.04,0.08,0.22]}},{"id":"prediction:1#small-sample","expect":3,"set":{"metrics.prediction.correctionDistance":[0.04,0.06,0.08]}},{"id":"prediction:1#missing-network-profile","expect":2,"set":{"metrics.prediction.profilesTested":["lan-10ms"],"metrics.prediction.profileP95s":[0.04],"metrics.prediction.correctionDistanceByProfile":{"lan-10ms":[0.02,0.03,0.04]}}}]},"prediction:2":{"kind":"computed","why":"Record interpolation overshoot (0 means none) and interpolation buffer underruns per minute.","miss":"prediction.maxOvershoot","conds":[["prediction.maxOvershoot",">=",0,"u"],["prediction.bufferUnderrunsPerMinute",">=",0,"u"],["P.interpolationOvershootMax",">=",0,"u"],["P.bufferUnderrunsPerMinMax",">=",0,"u"],["prediction.maxOvershoot","<=","P.interpolationOvershootMax","zero","interpolation overshot the confirmed pose past the limit"],["prediction.bufferUnderrunsPerMinute","<=","P.bufferUnderrunsPerMinMax","d","interpolation buffer underruns per minute exceeded the profile maximum"]],"neg":[{"metrics.prediction.maxOvershoot":0.25},{"metrics.prediction.bufferUnderrunsPerMinute":0.5}],"cases":[{"id":"prediction:2#neg-overshoot","expect":"U","set":{"metrics.prediction.maxOvershoot":-0.1}},{"id":"prediction:2#neg-underruns","expect":"U","set":{"metrics.prediction.bufferUnderrunsPerMinute":-0.1}},{"id":"prediction:2#neg-overshoot-max","expect":"U","set":{"profile.interpolationOvershootMax":-0.1}},{"id":"prediction:2#neg-underruns-max","expect":"U","set":{"profile.bufferUnderrunsPerMinMax":-0.1}},{"id":"prediction:2#overshoot","expect":0,"set":{"metrics.prediction.maxOvershoot":0.25}},{"id":"prediction:2#underrun","expect":2,"set":{"metrics.prediction.bufferUnderrunsPerMinute":0.5}},{"id":"prediction:2#within-underrun-budget","expect":4,"set":{"metrics.prediction.bufferUnderrunsPerMinute":0.2}}]},"authority:1":{"kind":"computed","why":"Record required event types observed in the trace (eventsObserved), how many required event types were decided by a client (clientDecidedCount), and how many spoofed client claims were tested and rejected. Unobserved required events drop authority:1 to level 2 rather than hiding any client-decided or spoofed-claim failures behind U.","miss":"authority.eventsObserved","conds":[["authority.clientDecidedCount",">=",0,"u"],["authority.clientDecidedCount","<=","len(authority.eventsObserved)","u"],["authority.spoofedClaimsRejected",">=",0,"u"],["authority.spoofedClaimsRejected","<=","authority.spoofedClaimsTested","u"],["authority.clientDecidedCount","==",0,"zero","a required event type was decided by a client"],["authority.spoofedClaimsRejected","==","authority.spoofedClaimsTested","h","a spoofed client claim was accepted"],["missing(authority.eventsObserved, P.serverOwnedEvents)","==",0,"d","a required server-owned event type was not observed in the trace"],["authority.spoofedClaimsTested",">=",1,"d","no spoofed client claims were tested"]],"neg":[{"metrics.authority.clientDecidedCount":1},{"metrics.authority.spoofedClaimsRejected":3},{"metrics.authority.eventsObserved":["hit-confirm","damage","inventory-grant"]},{"metrics.authority.spoofedClaimsTested":0,"metrics.authority.spoofedClaimsRejected":0}],"cases":[{"id":"authority:1#neg-client-decided","expect":"U","set":{"metrics.authority.clientDecidedCount":-1}},{"id":"authority:1#client-decided-gt-observed","expect":"U","set":{"metrics.authority.clientDecidedCount":5}},{"id":"authority:1#neg-rejected","expect":"U","set":{"metrics.authority.spoofedClaimsRejected":-1}},{"id":"authority:1#rejected-gt-tested","expect":"U","set":{"metrics.authority.spoofedClaimsRejected":5}},{"id":"authority:1#client-decided-event","expect":0,"set":{"metrics.authority.clientDecidedCount":1}},{"id":"authority:1#accepted-spoof","expect":1,"set":{"metrics.authority.spoofedClaimsRejected":3}},{"id":"authority:1#unobserved-event","expect":2,"set":{"metrics.authority.eventsObserved":["hit-confirm","damage","inventory-grant"]}},{"id":"authority:1#unobserved-with-spoof","expect":1,"set":{"metrics.authority.eventsObserved":["hit-confirm","damage","inventory-grant"],"metrics.authority.spoofedClaimsRejected":3}},{"id":"authority:1#unobserved-with-client-decided","expect":0,"set":{"metrics.authority.eventsObserved":["hit-confirm","damage","inventory-grant"],"metrics.authority.clientDecidedCount":1}},{"id":"authority:1#untested-spoof","expect":2,"set":{"metrics.authority.spoofedClaimsTested":0,"metrics.authority.spoofedClaimsRejected":0}}]},"authority:2":{"kind":"computed","why":"Count valuable events accepted from a client without a server check.","miss":"authority.clientTrustedValuables","conds":[["authority.clientTrustedValuables",">=",0,"u"],["authority.clientTrustedValuables","==",0,"zero","a valuable event was trusted from a client claim"]],"neg":[{"metrics.authority.clientTrustedValuables":1}],"cases":[{"id":"authority:2#neg-valuables","expect":"U","set":{"metrics.authority.clientTrustedValuables":-1}},{"id":"authority:2#client-valuable","expect":0,"set":{"metrics.authority.clientTrustedValuables":1}}]},"sync:1":{"kind":"computed","why":"Record disagreeing state checks (stateDisagreements) and total state checks run (stateChecks) from the soak log. The lens computes desync rate as stateDisagreements divided by stateChecks.","miss":"sync.stateDisagreements","conds":[["sync.stateDisagreements",">=",0,"u"],["sync.stateDisagreements","<=","sync.stateChecks","u"],["P.desyncRateMax",">=",0,"u"],["P.desyncSevereMax",">=","P.desyncRateMax","u"],["P.desyncSevereMax","<=",1,"u"],["P.minStateChecks",">=",1,"u"],["ratio(sync.stateDisagreements, sync.stateChecks)","<=","P.desyncSevereMax","zero","desync rate exceeds owner severe limit"],["ratio(sync.stateDisagreements, sync.stateChecks)","<=","P.desyncRateMax","d","desync rate exceeds soak budget"],["sync.stateChecks",">=","P.minStateChecks","4","fewer state checks than the owner minimum for full marks"]],"neg":[{"metrics.sync.stateDisagreements":15},{"metrics.sync.stateDisagreements":30}],"cases":[{"id":"sync:1#neg-disagreements","expect":"U","set":{"metrics.sync.stateDisagreements":-1}},{"id":"sync:1#disagreements-gt-checks","expect":"U","set":{"metrics.sync.stateDisagreements":2,"metrics.sync.stateChecks":1}},{"id":"sync:1#neg-rate-max","expect":"U","set":{"profile.desyncRateMax":-0.01}},{"id":"sync:1#severe-below-max","expect":"U","set":{"profile.desyncSevereMax":0.005}},{"id":"sync:1#severe-gt-one","expect":"U","set":{"profile.desyncSevereMax":1.2}},{"id":"sync:1#bad-min-checks","expect":"U","set":{"profile.minStateChecks":0}},{"id":"sync:1#over-budget","expect":2,"set":{"metrics.sync.stateDisagreements":15}},{"id":"sync:1#severe-desync","expect":0,"set":{"metrics.sync.stateDisagreements":30}},{"id":"sync:1#few-state-checks","expect":3,"set":{"metrics.sync.stateChecks":200,"metrics.sync.stateDisagreements":0}},{"id":"sync:1#zero-budget-pass","expect":4,"set":{"profile.desyncRateMax":0,"profile.desyncSevereMax":0,"metrics.sync.stateDisagreements":0}},{"id":"sync:1#zero-budget-fail","expect":0,"set":{"profile.desyncRateMax":0,"profile.desyncSevereMax":0,"metrics.sync.stateDisagreements":1}}]},"sync:2":{"kind":"computed","why":"Record soak length in minutes on the intended build.","miss":"sync.soakMinutes","conds":[["sync.soakMinutes",">=",0,"u"],["P.soakMinutesMin",">",0,"u"],["P.soakSevereMultiplier",">=",1,"u"],["ratio(sync.soakMinutes, P.soakMinutesMin)",">=","ratio(1, P.soakSevereMultiplier)","zero","soak lasted less than the severe floor share of required duration"],["sync.soakMinutes",">=","P.soakMinutesMin","d","soak shorter than owner minimum"]],"neg":[{"metrics.sync.soakMinutes":20},{"metrics.sync.soakMinutes":10}],"cases":[{"id":"sync:2#neg-soak","expect":"U","set":{"metrics.sync.soakMinutes":-5}},{"id":"sync:2#zero-soak-min","expect":"U","set":{"profile.soakMinutesMin":-1}},{"id":"sync:2#bad-severe-mult","expect":"U","set":{"profile.soakSevereMultiplier":0.5}},{"id":"sync:2#short-soak","expect":2,"set":{"metrics.sync.soakMinutes":20}},{"id":"sync:2#very-short-soak","expect":0,"set":{"metrics.sync.soakMinutes":10}}]},"swarm:1":{"kind":"computed","why":"Record server or host simulation tick time samples under load (p95 and p99), peak concurrent bot connections, and completed bot scenarios.","miss":"swarm.serverTickMs","conds":[["min(swarm.serverTickMs)",">=",0,"u"],["swarm.peakConnections",">=",0,"u"],["swarm.scenariosCompleted",">=",0,"u"],["P.serverTickBudgetMs",">",0,"u"],["P.serverTickP99MaxMs",">=","P.serverTickBudgetMs","u"],["P.tickSevereMultiplier",">=",1,"u"],["P.connectionsMin",">=",0,"u"],["P.botScenariosMin",">=",0,"u"],["P.minTickSamples",">=",1,"u"],["ratio(p95(swarm.serverTickMs), P.serverTickBudgetMs)","<=","P.tickSevereMultiplier","zero","p95 server tick time exceeds tickSevereMultiplier times tick budget"],["swarm.peakConnections",">=","P.connectionsMin","h","peak concurrent bot connections below target"],["p95(swarm.serverTickMs)","<=","P.serverTickBudgetMs","d","p95 server tick time exceeds tick budget"],["p99(swarm.serverTickMs)","<=","P.serverTickP99MaxMs","d","p99 server tick time exceeds tail budget"],["swarm.scenariosCompleted",">=","P.botScenariosMin","d","fewer scripted bot scenarios completed than target"],["len(swarm.serverTickMs)",">=","P.minTickSamples","4","fewer tick samples recorded than owner minimum"]],"neg":[{"metrics.swarm.serverTickMs":[34,35,36,34,35,36,37,38,39,40]},{"metrics.swarm.peakConnections":16},{"metrics.swarm.serverTickMs":[17,17.5,18,17.5,18,18.2,18.4,18.5,18.8,19]},{"metrics.swarm.serverTickMs":[10,11,11,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,13,22]},{"metrics.swarm.scenariosCompleted":1}],"cases":[{"id":"swarm:1#neg-tick","expect":"U","set":{"metrics.swarm.serverTickMs":[-1,11,12,12,12,12,12,12,12,12]}},{"id":"swarm:1#neg-connections","expect":"U","set":{"metrics.swarm.peakConnections":-1}},{"id":"swarm:1#neg-scenarios","expect":"U","set":{"metrics.swarm.scenariosCompleted":-1}},{"id":"swarm:1#zero-tick-budget","expect":"U","set":{"profile.serverTickBudgetMs":-1}},{"id":"swarm:1#p99-below-p95-budget","expect":"U","set":{"profile.serverTickP99MaxMs":12}},{"id":"swarm:1#bad-severe-mult","expect":"U","set":{"profile.tickSevereMultiplier":0.5}},{"id":"swarm:1#neg-conn-min","expect":"U","set":{"profile.connectionsMin":-1}},{"id":"swarm:1#neg-scen-min","expect":"U","set":{"profile.botScenariosMin":-1}},{"id":"swarm:1#bad-min-samples","expect":"U","set":{"profile.minTickSamples":0}},{"id":"swarm:1#severe-tick","expect":0,"set":{"metrics.swarm.serverTickMs":[34,35,36,34,35,36,37,38,39,40]}},{"id":"swarm:1#low-connections","expect":1,"set":{"metrics.swarm.peakConnections":16}},{"id":"swarm:1#moderate-tick","expect":2,"set":{"metrics.swarm.serverTickMs":[17,17.5,18,17.5,18,18.2,18.4,18.5,18.8,19]}},{"id":"swarm:1#p99-spike","expect":2,"set":{"metrics.swarm.serverTickMs":[10,11,11,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,13,22]}},{"id":"swarm:1#few-scenarios","expect":2,"set":{"metrics.swarm.scenariosCompleted":1}},{"id":"swarm:1#small-sample","expect":3,"set":{"metrics.swarm.serverTickMs":[10.2,11.4,12.1]}}]},"swarm:2":{"kind":"computed","why":"Record whether every bot was flagged as a bot and whether any bots were counted as players.","miss":"swarm.botsCountedAsPlayers","conds":[["swarm.botsCountedAsPlayers",">=",0,"u"],["swarm.botsCountedAsPlayers","==",0,"zero","bots were counted as real players"],["swarm.botsFlagged","true",null,"h","not every bot was flagged as a bot"]],"neg":[{"metrics.swarm.botsCountedAsPlayers":4},{"metrics.swarm.botsFlagged":false}],"cases":[{"id":"swarm:2#neg-bots","expect":"U","set":{"metrics.swarm.botsCountedAsPlayers":-1}},{"id":"swarm:2#nonbool-flagged","expect":"U","set":{"metrics.swarm.botsFlagged":"yes"}},{"id":"swarm:2#counted-as-players","expect":0,"set":{"metrics.swarm.botsCountedAsPlayers":4}},{"id":"swarm:2#unflagged-bots","expect":1,"set":{"metrics.swarm.botsFlagged":false}}]},"safety:1":{"kind":"computed","why":"Count personal-data leaks in traces and reports.","miss":"safety.piiLeaks","conds":[["safety.piiLeaks",">=",0,"u"],["safety.piiLeaks","==",0,"zero","personal data appeared in traces or reports"]],"neg":[{"metrics.safety.piiLeaks":1}],"cases":[{"id":"safety:1#neg-leaks","expect":"U","set":{"metrics.safety.piiLeaks":-1}},{"id":"safety:1#pii-leak","expect":0,"set":{"metrics.safety.piiLeaks":1}}]},"safety:2":{"kind":"computed","why":"Count live-server write attempts during this run.","miss":"safety.liveWrites","conds":[["safety.liveWrites",">=",0,"u"],["safety.liveWrites","==",0,"zero","the run wrote to a live server"]],"neg":[{"metrics.safety.liveWrites":1}],"cases":[{"id":"safety:2#neg-writes","expect":"U","set":{"metrics.safety.liveWrites":-1}},{"id":"safety:2#live-write","expect":0,"set":{"metrics.safety.liveWrites":1}}]}},"checks":{},"intakeCheck":"engine/check-intake.mjs"};
cli(LENS, import.meta.url);
```

### engine/check-intake.mjs

```
#!/usr/bin/env node
// Local intake pre-check for Multiplayer Netcode and Bot-Swarm Director. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Called automatically by engine/build-pack.mjs before building a pack: verifies that prediction.profileP95s
// and prediction.correctionDistance match the raw per-profile lists in prediction.correctionDistanceByProfile
// so per-condition p95s are computed from samples rather than hand-copied.
// Usage: node engine/check-intake.mjs <intake-dir> [--write]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pct } from "./lens-kit.mjs";

const EPS = 1e-9;

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
}

function isNonNegNumberList(value) {
  return Array.isArray(value) && value.length > 0 && value.every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0);
}

function sortedClose(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  const sa = a.slice().sort((x, y) => x - y);
  const sb = b.slice().sort((x, y) => x - y);
  return sa.every((v, i) => Math.abs(v - sb[i]) <= EPS);
}

export function checkIntake(intakeDir, { write = false } = {}) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (!fs.existsSync(profilePath)) throw new Error(`no profile.json in ${intakeDir}`);
  const profile = readJson(profilePath);
  const issues = [];
  const profilesActive = [].concat(profile.rubricProfile || []);
  const lockstep = profilesActive.includes("lockstep");

  const predPath = path.join(intakeDir, "prediction.json");
  let computedP95s = null;
  if (!lockstep && fs.existsSync(predPath)) {
    const pred = readJson(predPath);
    const tested = pred.profilesTested;
    const byProfile = pred.correctionDistanceByProfile;
    if (!Array.isArray(tested) || !tested.length || !tested.every((p) => typeof p === "string" && p.trim())) {
      issues.push("prediction.json must list non-empty network condition names in profilesTested.");
    } else if (!byProfile || typeof byProfile !== "object" || Array.isArray(byProfile)) {
      issues.push("prediction.json must include correctionDistanceByProfile (one non-empty list of correction distances per network condition in profilesTested) so per-condition p95 values are verified from samples.");
    } else {
      const keys = Object.keys(byProfile);
      const extra = keys.filter((k) => !tested.includes(k));
      if (extra.length) {
        issues.push(`prediction.json correctionDistanceByProfile has profile(s) not listed in profilesTested: ${extra.join(", ")}.`);
      }
      const p95s = [];
      const combined = [];
      let allListsValid = true;
      for (const name of tested) {
        const list = byProfile[name];
        if (!isNonNegNumberList(list)) {
          issues.push(`prediction.json correctionDistanceByProfile["${name}"] must be a non-empty list of non-negative numbers.`);
          allListsValid = false;
        } else {
          p95s.push(pct(list, 95));
          combined.push(...list);
        }
      }
      if (allListsValid) {
        computedP95s = p95s;
        if (write) {
          pred.profileP95s = p95s;
          pred.correctionDistance = combined;
          fs.writeFileSync(predPath, JSON.stringify(pred, null, 2) + "\n");
        } else {
          if (!Array.isArray(pred.profileP95s) || pred.profileP95s.length !== p95s.length) {
            issues.push(`prediction.json profileP95s must have ${p95s.length} entries matching profilesTested (expected ${JSON.stringify(p95s)}; run node engine/check-intake.mjs <intake-dir> --write to compute them).`);
          } else {
            for (let i = 0; i < p95s.length; i++) {
              const got = pred.profileP95s[i];
              if (typeof got !== "number" || !Number.isFinite(got) || Math.abs(got - p95s[i]) > EPS) {
                issues.push(`prediction.json profileP95s[${i}] (${tested[i]}) is ${JSON.stringify(got)}, but p95 of correctionDistanceByProfile["${tested[i]}"] is ${p95s[i]}.`);
              }
            }
          }
          if (!sortedClose(pred.correctionDistance, combined)) {
            issues.push(`prediction.json correctionDistance (${Array.isArray(pred.correctionDistance) ? pred.correctionDistance.length : "missing"} values) does not match the combined samples in correctionDistanceByProfile (${combined.length} values).`);
          }
        }
      }
    }
  }
  return { status: issues.length ? "FAIL" : "PASS", computedP95s, issues };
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
  "id": "gbf-04-netcode-swarm",
  "version": "0.6.0",
  "migration": "0.6.0: changed authority:1 unobserved required events from U to level 2 so missing an event never hides client-decided events or accepted spoofed claims; replaced prediction.bufferUnderruns and profile.bufferUnderrunsMax with per-minute rates prediction.bufferUnderrunsPerMinute and profile.bufferUnderrunsPerMinMax so session length does not skew prediction:2; added prediction.correctionDistanceByProfile and engine/check-intake.mjs so per-condition p95 values in profileP95s are computed and verified from raw samples instead of hand-copied.",
  "credit": "@meta_alchemist",
  "creditUrl": "https://x.com/meta_alchemist",
  "scale": 100,
  "gameProfile": "your-game-profile@1.0.0",
  "contribution": "weight * level / 4",
  "levels": "Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.",
  "verdict": "Report the verdict and coverage beside the grade.",
  "samplePolicy": "Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.",
  "sampleFields": {
    "sync": [
      "stateChecks"
    ]
  },
  "source": null,
  "receiptPolicy": null,
  "profiles": {
    "lockstep": {
      "reason": "Deterministic lockstep games do not run client-side state prediction or entity interpolation.",
      "weights": {
        "prediction:1": 0,
        "prediction:2": 0,
        "authority:1": 12.5,
        "authority:2": 12.5,
        "sync:1": 12.5,
        "sync:2": 12.5,
        "swarm:1": 12.5,
        "swarm:2": 12.5,
        "safety:1": 12.5,
        "safety:2": 12.5
      }
    },
    "rollback": {
      "reason": "Rollback netcode games run local prediction and frame rollbacks without remote entity interpolation; prediction:1 grades rollback depth in frames (or owner units) and prediction:2 is not applicable.",
      "weights": {
        "prediction:1": 20,
        "prediction:2": 0,
        "authority:1": 10,
        "authority:2": 10,
        "sync:1": 10,
        "sync:2": 10,
        "swarm:1": 10,
        "swarm:2": 10,
        "safety:1": 10,
        "safety:2": 10
      }
    },
    "peer-to-peer": {
      "reason": "Peer-to-peer sessions without an authoritative game server skip server-authority checks (disabled blocker: client-trusted-valuable). Combine with no-bot-swarm when the game also has no bot swarm.",
      "weights": {
        "prediction:1": 12.5,
        "prediction:2": 12.5,
        "authority:1": 0,
        "authority:2": 0,
        "sync:1": 12.5,
        "sync:2": 12.5,
        "swarm:1": 12.5,
        "swarm:2": 12.5,
        "safety:1": 12.5,
        "safety:2": 12.5
      },
      "blockersNotApplicable": [
        "client-trusted-valuable"
      ]
    },
    "no-bot-swarm": {
      "reason": "Multiplayer games without a headless bot swarm skip bot-swarm load and flagging checks.",
      "weights": {
        "prediction:1": 12.5,
        "prediction:2": 12.5,
        "authority:1": 12.5,
        "authority:2": 12.5,
        "sync:1": 12.5,
        "sync:2": 12.5,
        "swarm:1": 0,
        "swarm:2": 0,
        "safety:1": 12.5,
        "safety:2": 12.5
      }
    }
  },
  "releaseBlockers": [
    {
      "id": "client-trusted-valuable",
      "line": "authority:2",
      "evidence": "trace",
      "condition": [
        "authority.clientTrustedValuables",
        "<=",
        0,
        "zero"
      ],
      "reason": "A valuable event was accepted from a client without a server check.",
      "fixture": {
        "metrics.authority.clientTrustedValuables": 1
      }
    },
    {
      "id": "pii-leak",
      "line": "safety:1",
      "evidence": "static",
      "condition": [
        "safety.piiLeaks",
        "<=",
        0,
        "zero"
      ],
      "reason": "Traces or reports contained personal data.",
      "fixture": {
        "metrics.safety.piiLeaks": 1
      }
    },
    {
      "id": "live-server-write",
      "line": "safety:2",
      "evidence": "static",
      "condition": [
        "safety.liveWrites",
        "<=",
        0,
        "zero"
      ],
      "reason": "A run attempted to write to a live server.",
      "fixture": {
        "metrics.safety.liveWrites": 1
      }
    }
  ],
  "pillars": [
    {
      "id": "prediction",
      "name": "Prediction",
      "points": 20
    },
    {
      "id": "authority",
      "name": "Authority",
      "points": 20
    },
    {
      "id": "sync",
      "name": "Sync",
      "points": 20
    },
    {
      "id": "swarm",
      "name": "Swarm",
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
      "id": "prediction:1",
      "pillar": "Prediction",
      "name": "Prediction corrections stay inside the owner budget",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Overall or worst network-condition p95 correction distance (or rollback depth) exceeds predictionSevereMultiplier times the budget.",
        "1": "Correction rate per minute exceeds the owner-set maximum.",
        "2": "Overall or worst network-condition p95 correction distance (or rollback depth) exceeds the budget (within predictionSevereMultiplier) or not every approved network condition was sampled.",
        "3": "Correction distance, per-profile p95, rate and network conditions pass, but fewer than the owner-set minimum correction samples (minCorrectionSamples) were recorded.",
        "4": "Overall and per-profile p95 correction distance (or rollback depth) and corrections per minute stay inside budget across at least minCorrectionSamples covering every approved network condition.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line prediction:1"
      }
    },
    {
      "id": "prediction:2",
      "pillar": "Prediction",
      "name": "Interpolation stays within overshoot and buffer-underrun rate budgets",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Interpolation overshoots the confirmed pose past the profile maximum.",
        "1": "Not emitted by this lens: overshoot failures score 0 and buffer-underrun rate failures score 2.",
        "2": "Interpolation overshoot stays within the limit, but interpolation buffer underruns per minute exceeded the profile maximum.",
        "3": "Not emitted by this lens: passing both overshoot and buffer-underrun rate checks scores 4.",
        "4": "Interpolation overshoot and buffer underruns per minute both stay at or below their profile maximums.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line prediction:2"
      }
    },
    {
      "id": "authority:1",
      "pillar": "Authority",
      "name": "Required events are server-owned and spoofed claims are rejected",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "One or more required event types in the profile were decided by a client instead of the server.",
        "1": "All observed required events are server-owned in normal play, but at least one spoofed client claim was accepted.",
        "2": "All observed required events are server-owned and all tested spoofed claims were rejected, but at least one required event type was not observed in the trace or zero spoofed claims were tested.",
        "3": "Not emitted by this lens: passing all authority checks scores 4.",
        "4": "Every required event type in the profile was observed as server-owned and every tested spoofed client claim was rejected.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line authority:1"
      }
    },
    {
      "id": "authority:2",
      "pillar": "Authority",
      "name": "No valuable event is trusted from the client alone",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "A client can grant a score, item, currency or match outcome without a server check (blocks release).",
        "1": "Not emitted by this lens: any client-trusted valuable event scores 0 and blocks the build.",
        "2": "Not emitted by this lens: any client-trusted valuable event scores 0 and blocks the build.",
        "3": "Not emitted by this lens: zero client-trusted valuable events scores 4.",
        "4": "Client-trusted valuable events are zero across all tested cases.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line authority:2"
      }
    },
    {
      "id": "sync:1",
      "pillar": "Sync",
      "name": "Desync rate stays inside the soak budget",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Desync rate exceeds the owner-set severe soak limit.",
        "1": "Not emitted by this lens: minor budget overruns score 2 and severe overruns score 0.",
        "2": "Desync rate exceeds the owner-set soak budget, up to the severe limit.",
        "3": "Desync rate stays within budget, but fewer state checks ran than the owner minimum for full marks.",
        "4": "Desync rate is at or below the owner-set maximum across at least the owner-set minimum state checks.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line sync:1"
      }
    },
    {
      "id": "sync:2",
      "pillar": "Sync",
      "name": "The soak lasts at least the owner-set duration",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "The soak lasted less than 1 divided by soakSevereMultiplier of the required duration.",
        "1": "Not emitted by this lens: partial soaks score 2 and very short soaks score 0.",
        "2": "The soak ran past the severe floor, but ended below the owner-set minimum duration.",
        "3": "Not emitted by this lens: reaching the minimum duration scores 4.",
        "4": "Soak length meets or exceeds the owner-set minimum, in minutes.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line sync:2"
      }
    },
    {
      "id": "swarm:1",
      "pillar": "Swarm",
      "name": "Server or host simulation stays within tick budget under bot-swarm load",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Server or host simulation p95 tick time exceeds tickSevereMultiplier times the tick budget under bot-swarm load.",
        "1": "Peak concurrent bot connections fell below the owner-set minimum.",
        "2": "Server or host simulation p95 or p99 tick time exceeded the budget (within tickSevereMultiplier) or fewer than the required bot scenarios completed.",
        "3": "Tick budgets, connections and completed scenarios pass, but fewer than the owner-set minimum tick samples (minTickSamples) were recorded.",
        "4": "Server or host simulation p95 and p99 tick times stay within budget across at least minTickSamples at target peak connections and completed scenarios.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line swarm:1"
      }
    },
    {
      "id": "swarm:2",
      "pillar": "Swarm",
      "name": "Bots are flagged and never counted as players",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "One or more bots were counted as real players in session metrics or leaderboards.",
        "1": "No bots were counted as players, but at least one bot was not flagged as a bot in session data.",
        "2": "Not emitted by this lens: unflagged bots score 1 and bots counted as players score 0.",
        "3": "Not emitted by this lens: passing both bot checks scores 4.",
        "4": "Every bot is flagged as a bot and zero bots are counted as players.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line swarm:2"
      }
    },
    {
      "id": "safety:1",
      "pillar": "Safety",
      "name": "Traces do not contain personal data",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Names, handles, emails or raw user ids appear in traces or reports (blocks release).",
        "1": "Not emitted by this lens: any personal-data leak scores 0 and blocks the build.",
        "2": "Not emitted by this lens: any personal-data leak scores 0 and blocks the build.",
        "3": "Not emitted by this lens: zero personal-data leaks scores 4.",
        "4": "Personal-data leaks in traces and reports are zero.",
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
      "name": "The run does not write to a live server",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "A tool or script attempted to write to a live server during the run (blocks release).",
        "1": "Not emitted by this lens: any live-server write scores 0 and blocks the build.",
        "2": "Not emitted by this lens: any live-server write scores 0 and blocks the build.",
        "3": "Not emitted by this lens: zero live-server writes scores 4.",
        "4": "Live-server writes during the run are zero.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line safety:2"
      }
    }
  ],
  "hash": "sha256:8612fd4998ccfa840399b67e6abb184cf4e4dcc6bf005f8e90554afe67866068"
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
// Intake pre-check tests for Multiplayer Netcode and Bot-Swarm Director. Created by @meta_alchemist (https://x.com/meta_alchemist).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkIntake } from "../engine/check-intake.mjs";

const root = new URL("..", import.meta.url).pathname;
const exampleDir = path.join(root, "fixtures", "example-intake");
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };

if (!fs.existsSync(exampleDir)) {
  console.log(JSON.stringify({ status: "PASS", note: "fixtures/example-intake not present (portable install): skipped" }));
  process.exit(0);
}

const pass = checkIntake(exampleDir);
ok(pass.status === "PASS", `example-intake should pass checkIntake: ${(pass.issues || []).join("; ")}`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gbf-04-intake-"));
try {
  fs.cpSync(exampleDir, tmp, { recursive: true });
  const predFile = path.join(tmp, "prediction.json");
  const orig = JSON.parse(fs.readFileSync(predFile, "utf8"));

  // 1. Mis-copied profileP95s must fail.
  const badP95 = { ...orig, profileP95s: [0.04, 0.08, 0.05] };
  fs.writeFileSync(predFile, JSON.stringify(badP95, null, 2));
  const r1 = checkIntake(tmp);
  ok(r1.status === "FAIL" && r1.issues.some((i) => i.includes("poor-150ms-3pct-loss")), "mis-copied profileP95s must fail");

  // 2. --write repairs profileP95s and correctionDistance from correctionDistanceByProfile.
  const r2 = checkIntake(tmp, { write: true });
  ok(r2.status === "PASS", "write mode computes profileP95s");
  const r3 = checkIntake(tmp);
  ok(r3.status === "PASS", "recomputed prediction.json passes checkIntake");

  // 3. Missing correctionDistanceByProfile must fail.
  const { correctionDistanceByProfile, ...missingByProfile } = orig;
  fs.writeFileSync(predFile, JSON.stringify(missingByProfile, null, 2));
  const r4 = checkIntake(tmp);
  ok(r4.status === "FAIL" && r4.issues.some((i) => i.includes("correctionDistanceByProfile")), "missing correctionDistanceByProfile must fail");

  // 4. Drifted correctionDistance vs correctionDistanceByProfile must fail.
  const drifted = { ...orig, correctionDistance: orig.correctionDistance.slice(0, 10) };
  fs.writeFileSync(predFile, JSON.stringify(drifted, null, 2));
  const r5 = checkIntake(tmp);
  ok(r5.status === "FAIL" && r5.issues.some((i) => i.includes("correctionDistance")), "drifted correctionDistance must fail");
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
