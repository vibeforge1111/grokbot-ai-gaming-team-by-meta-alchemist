---
name: parallel-game-producer-lens-engine
description: "Use before the first grade: write the Parallel Game Producer and Pitch Architect engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Audit contract v1 (overrides everything below). Grade only with the installed lens. Use the owner's approved game profile for game facts, scope and budgets. Synthetic numbers illustrate one profile. Missing or stale evidence, an empty sample or list, and zero measured cases are UNMEASURED (U), earn 0 points and never pass. Record an unavailable run as NOT_RUN. A confirmed release blocker or unresolved P0 gives BLOCKED and grade 0. Keep each ticket as a local draft. Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Parallel Game Producer and Pitch Architect: lens engine

A full copy of the kit already has these six files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `parallel-game-producer-lens-engine-part-2` and `parallel-game-producer-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the six files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Parallel Game Producer and Pitch Architect lens 2.3.0 for rubric gbf-12-parallel-game-producer v2.3.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"2.3.0","rubric":{"id":"gbf-12-parallel-game-producer","version":"2.3.0","hash":"sha256:81ae7f39115628936d905b632e5fc4eecf20886f7c1adfb37e63fc654162b81c","sampleFields":{"scope":["samples"],"capacity":["samples"],"dependency":["samples"],"locks":["samples"],"counts":["samples"],"closure":["samples"],"gate":["samples"],"risk":["samples"],"claims":["samples"],"review":["samples"]},"releaseBlockers":[{"id":"invalid-handoff","line":"workstreams:1","evidence":"trace","reason":"A consumer ran before a required predecessor passed, or a required predecessor timed out.","condition":["observedFailure(dependency.samples,\"ready\",false)","false"],"fixture":{"metrics.dependency.samples":[{"caseId":"capture-to-review","ready":false}]}},{"id":"overlapping-lock","line":"workstreams:2","evidence":"trace","reason":"Two tasks in one wave claimed an exclusive resource and at least one clashing run failed, timed out or lacks a current passing receipt.","condition":["observedFailure(locks.samples,\"unverifiedClash\",true)","false"],"fixture":{"metrics.locks.samples":[{"caseId":"locks-1","conflictFree":false,"unverifiedClash":true}]}},{"id":"failed-gate","line":"release-decision:1","evidence":"trace","reason":"A required discipline gate has a measured failure.","condition":["observedFailure(gate.samples,\"passed\",false)","false"],"fixture":{"metrics.gate.samples":[{"caseId":"gate-1","passed":false}]}}],"receiptPolicy":"build-scope-line-v1","receiptFields":["milestone","audience","ask"],"lines":[{"id":"milestone:1","weight":10,"passAt":3,"evidence":"static","name":"Milestone work has acceptance evidence","level4":"At least the target share of cases shows this outcome: each sampled deliverable has a role, done condition and named verification source.","level0":"No measured case meets this condition: each sampled deliverable has a role, done condition and named verification source."},{"id":"milestone:2","weight":10,"passAt":3,"evidence":"config","name":"Role load fits wave capacity","level4":"At least the target share of cases shows this outcome: the sum of assigned hours per role and wave fits its approved capacity envelope.","level0":"No measured case meets this condition: the sum of assigned hours per role and wave fits its approved capacity envelope."},{"id":"workstreams:1","weight":10,"passAt":3,"evidence":"trace","name":"Predecessor receipts precede handoff","level4":"At least the target share of cases shows this outcome: the consumer starts after its predecessor has current passing evidence.","level0":"No measured case meets this condition: the consumer starts after its predecessor has current passing evidence."},{"id":"workstreams:2","weight":10,"passAt":3,"evidence":"trace","name":"Parallel tasks respect exclusive locks","level4":"At least the target share of cases shows this outcome: tasks in the same wave never hold conflicting write locks.","level0":"No measured case meets this condition: tasks in the same wave never hold conflicting write locks."},{"id":"ledger:1","weight":10,"passAt":3,"evidence":"static","name":"Backlog counts reconcile to ticket rows","level4":"At least the target share of cases shows this outcome: the reported count in each severity bucket equals the count derived from distinct open rows.","level0":"No measured case meets this condition: the reported count in each severity bucket equals the count derived from distinct open rows."},{"id":"ledger:2","weight":10,"passAt":3,"evidence":"trace","name":"Closure has independent live verification","level4":"At least the target share of cases shows this outcome: a claimed closure has current verification by another role and its required config state.","level0":"No measured case meets this condition: a claimed closure has current verification by another role and its required config state."},{"id":"release-decision:1","weight":10,"passAt":3,"evidence":"trace","name":"Required discipline gates pass","level4":"At least the target share of cases shows this outcome: the required gate reports a passing result for the decision build.","level0":"No measured case meets this condition: the required gate reports a passing result for the decision build."},{"id":"release-decision:2","weight":10,"passAt":3,"evidence":"static","name":"Risks have owned decision paths","level4":"At least the target share of cases shows this outcome: the risk names a known owner role, a measurable trigger source, a fallback, and a decision point matching a task or the milestone.","level0":"No measured case meets this condition: the risk names a known owner role, a measurable trigger source, a fallback, and a decision point matching a task or the milestone."},{"id":"pitch:1","weight":10,"passAt":3,"evidence":"static","name":"Pitch claims trace to approved facts","level4":"At least the target share of cases shows this outcome: the slide claim matches an approved project fact and cites its evidence.","level0":"No measured case meets this condition: the slide claim matches an approved project fact and cites its evidence."},{"id":"pitch:2","weight":10,"passAt":3,"evidence":"capture","name":"Deck covers the reviewed decision","level4":"At least the target share of cases shows this outcome: the reviewer signed off the current slide for the required audience and ask.","level0":"No measured case meets this condition: the reviewer signed off the current slide for the required audience and ask."}],"profiles":{"no-pitch":{"reason":"Internal milestone or release review with no investor, publisher or stakeholder pitch deck; owner confirms pitch lines do not apply.","weights":{"milestone:1":12.5,"milestone:2":12.5,"workstreams:1":12.5,"workstreams:2":12.5,"ledger:1":12.5,"ledger:2":12.5,"release-decision:1":12.5,"release-decision:2":12.5,"pitch:1":0,"pitch:2":0}},"solo-team":{"reason":"Solo developer with no separate second verifier role; owner confirms independent-role ticket verification does not apply (closed P0s still require current passing build verification).","weights":{"ledger:1":20,"ledger:2":0}}}},"lines":{"milestone:1":{"kind":"computed","why":"Inspect an included deliverable against its role, acceptance condition and verification source.","miss":"scope.samples","neg":[{"metrics.scope.samples":[{"caseId":"scope-1","testable":false}]}],"cases":[{"id":"milestone:1#band-0","expect":0,"set":{"metrics.scope.samples":[{"caseId":"scope-b0-0","testable":false},{"caseId":"scope-b0-1","testable":false},{"caseId":"scope-b0-2","testable":false},{"caseId":"scope-b0-3","testable":false}]}},{"id":"milestone:1#band-1","expect":1,"set":{"metrics.scope.samples":[{"caseId":"scope-b1-0","testable":true},{"caseId":"scope-b1-1","testable":false},{"caseId":"scope-b1-2","testable":false},{"caseId":"scope-b1-3","testable":false}]}},{"id":"milestone:1#band-2","expect":2,"set":{"metrics.scope.samples":[{"caseId":"scope-b2-0","testable":true},{"caseId":"scope-b2-1","testable":true},{"caseId":"scope-b2-2","testable":false},{"caseId":"scope-b2-3","testable":false}]}},{"id":"milestone:1#band-3","expect":3,"set":{"metrics.scope.samples":[{"caseId":"scope-b3-0","testable":true},{"caseId":"scope-b3-1","testable":true},{"caseId":"scope-b3-2","testable":true},{"caseId":"scope-b3-3","testable":false}]}}],"conds":[["valueShare(scope.samples,\"testable\",true)",">",0,"zero"],["valueShare(scope.samples,\"testable\",true)",">=","P.bands.floor","h"],["valueShare(scope.samples,\"testable\",true)",">=","P.bands.pass","d"],["valueShare(scope.samples,\"testable\",true)",">=","P.bands.target","4"]]},"milestone:2":{"kind":"computed","why":"Sum task hours by executing role within the same wave. Compare each total with that role's approved hours in the profile.","miss":"capacity.samples","neg":[{"metrics.capacity.samples":[{"caseId":"capacity-1","hours":12,"role":"design"}]}],"cases":[{"id":"milestone:2#band-0","expect":0,"set":{"metrics.capacity.samples":[{"caseId":"capacity-b0-0","hours":12,"role":"design"},{"caseId":"capacity-b0-1","hours":12,"role":"design"},{"caseId":"capacity-b0-2","hours":12,"role":"design"},{"caseId":"capacity-b0-3","hours":12,"role":"design"}]}},{"id":"milestone:2#band-1","expect":1,"set":{"metrics.capacity.samples":[{"caseId":"capacity-b1-0","hours":4,"role":"design"},{"caseId":"capacity-b1-1","hours":12,"role":"design"},{"caseId":"capacity-b1-2","hours":12,"role":"design"},{"caseId":"capacity-b1-3","hours":12,"role":"design"}]}},{"id":"milestone:2#band-2","expect":2,"set":{"metrics.capacity.samples":[{"caseId":"capacity-b2-0","hours":4,"role":"design"},{"caseId":"capacity-b2-1","hours":4,"role":"design"},{"caseId":"capacity-b2-2","hours":12,"role":"design"},{"caseId":"capacity-b2-3","hours":12,"role":"design"}]}},{"id":"milestone:2#band-3","expect":3,"set":{"metrics.capacity.samples":[{"caseId":"capacity-b3-0","hours":4,"role":"design"},{"caseId":"capacity-b3-1","hours":4,"role":"design"},{"caseId":"capacity-b3-2","hours":4,"role":"design"},{"caseId":"capacity-b3-3","hours":12,"role":"design"}]}}],"conds":[["withinShare(capacity.samples,\"hours\",P.hoursByRole,\"role\")",">",0,"zero"],["withinShare(capacity.samples,\"hours\",P.hoursByRole,\"role\")",">=","P.bands.floor","h"],["withinShare(capacity.samples,\"hours\",P.hoursByRole,\"role\")",">=","P.bands.pass","d"],["withinShare(capacity.samples,\"hours\",P.hoursByRole,\"role\")",">=","P.bands.target","4"]]},"workstreams:1":{"kind":"computed","why":"Check each dependency edge against the producer's receipt, build IDs and wave order. Include the final producer decision as a consumer.","miss":"dependency.samples","neg":[{"metrics.dependency.samples":[{"caseId":"dependency-1","ready":false}]}],"cases":[{"id":"workstreams:1#band-0","expect":0,"set":{"metrics.dependency.samples":[{"caseId":"dependency-b0-0","ready":false},{"caseId":"dependency-b0-1","ready":false},{"caseId":"dependency-b0-2","ready":false},{"caseId":"dependency-b0-3","ready":false}]}},{"id":"workstreams:1#band-1","expect":1,"set":{"metrics.dependency.samples":[{"caseId":"dependency-b1-0","ready":true},{"caseId":"dependency-b1-1","ready":false},{"caseId":"dependency-b1-2","ready":false},{"caseId":"dependency-b1-3","ready":false}]}},{"id":"workstreams:1#band-2","expect":2,"set":{"metrics.dependency.samples":[{"caseId":"dependency-b2-0","ready":true},{"caseId":"dependency-b2-1","ready":true},{"caseId":"dependency-b2-2","ready":false},{"caseId":"dependency-b2-3","ready":false}]}},{"id":"workstreams:1#band-3","expect":3,"set":{"metrics.dependency.samples":[{"caseId":"dependency-b3-0","ready":true},{"caseId":"dependency-b3-1","ready":true},{"caseId":"dependency-b3-2","ready":true},{"caseId":"dependency-b3-3","ready":false}]}}],"conds":[["valueShare(dependency.samples,\"ready\",true)",">",0,"zero"],["valueShare(dependency.samples,\"ready\",true)",">=","P.bands.floor","h"],["valueShare(dependency.samples,\"ready\",true)",">=","P.bands.pass","d"],["valueShare(dependency.samples,\"ready\",true)",">=","P.bands.target","4"]]},"workstreams:2":{"kind":"computed","why":"Inspect actual or proposed wave membership. Check exclusive resource keys in each observed wave; capture the conflicting pair.","miss":"locks.samples","neg":[{"metrics.locks.samples":[{"caseId":"locks-1","conflictFree":false,"unverifiedClash":false}]}],"cases":[{"id":"workstreams:2#band-0","expect":0,"set":{"metrics.locks.samples":[{"caseId":"locks-b0-0","conflictFree":false,"unverifiedClash":false},{"caseId":"locks-b0-1","conflictFree":false,"unverifiedClash":false},{"caseId":"locks-b0-2","conflictFree":false,"unverifiedClash":false},{"caseId":"locks-b0-3","conflictFree":false,"unverifiedClash":false}]}},{"id":"workstreams:2#band-1","expect":1,"set":{"metrics.locks.samples":[{"caseId":"locks-b1-0","conflictFree":true,"unverifiedClash":false},{"caseId":"locks-b1-1","conflictFree":false,"unverifiedClash":false},{"caseId":"locks-b1-2","conflictFree":false,"unverifiedClash":false},{"caseId":"locks-b1-3","conflictFree":false,"unverifiedClash":false}]}},{"id":"workstreams:2#band-2","expect":2,"set":{"metrics.locks.samples":[{"caseId":"locks-b2-0","conflictFree":true,"unverifiedClash":false},{"caseId":"locks-b2-1","conflictFree":true,"unverifiedClash":false},{"caseId":"locks-b2-2","conflictFree":false,"unverifiedClash":false},{"caseId":"locks-b2-3","conflictFree":false,"unverifiedClash":false}]}},{"id":"workstreams:2#band-3","expect":3,"set":{"metrics.locks.samples":[{"caseId":"locks-b3-0","conflictFree":true,"unverifiedClash":false},{"caseId":"locks-b3-1","conflictFree":true,"unverifiedClash":false},{"caseId":"locks-b3-2","conflictFree":true,"unverifiedClash":false},{"caseId":"locks-b3-3","conflictFree":false,"unverifiedClash":false}]}}],"conds":[["valueShare(locks.samples,\"conflictFree\",true)",">",0,"zero"],["valueShare(locks.samples,\"conflictFree\",true)",">=","P.bands.floor","h"],["valueShare(locks.samples,\"conflictFree\",true)",">=","P.bands.pass","d"],["valueShare(locks.samples,\"conflictFree\",true)",">=","P.bands.target","4"]]},"ledger:1":{"kind":"computed","why":"Count distinct open ticket keys per severity in the approved snapshot. Compare each derived count with the milestone brief.","miss":"counts.samples","neg":[{"metrics.counts.samples":[{"caseId":"counts-1","derived":2,"reported":7}]}],"cases":[{"id":"ledger:1#band-0","expect":0,"set":{"metrics.counts.samples":[{"caseId":"counts-b0-0","derived":2,"reported":7},{"caseId":"counts-b0-1","derived":2,"reported":7},{"caseId":"counts-b0-2","derived":2,"reported":7},{"caseId":"counts-b0-3","derived":2,"reported":7}]}},{"id":"ledger:1#band-1","expect":1,"set":{"metrics.counts.samples":[{"caseId":"counts-b1-0","derived":2,"reported":2},{"caseId":"counts-b1-1","derived":2,"reported":7},{"caseId":"counts-b1-2","derived":2,"reported":7},{"caseId":"counts-b1-3","derived":2,"reported":7}]}},{"id":"ledger:1#band-2","expect":2,"set":{"metrics.counts.samples":[{"caseId":"counts-b2-0","derived":2,"reported":2},{"caseId":"counts-b2-1","derived":2,"reported":2},{"caseId":"counts-b2-2","derived":2,"reported":7},{"caseId":"counts-b2-3","derived":2,"reported":7}]}},{"id":"ledger:1#band-3","expect":3,"set":{"metrics.counts.samples":[{"caseId":"counts-b3-0","derived":2,"reported":2},{"caseId":"counts-b3-1","derived":2,"reported":2},{"caseId":"counts-b3-2","derived":2,"reported":2},{"caseId":"counts-b3-3","derived":2,"reported":7}]}}],"conds":[["equalShare(counts.samples,\"derived\",\"reported\")",">",0,"zero"],["equalShare(counts.samples,\"derived\",\"reported\")",">=","P.bands.floor","h"],["equalShare(counts.samples,\"derived\",\"reported\")",">=","P.bands.pass","d"],["equalShare(counts.samples,\"derived\",\"reported\")",">=","P.bands.target","4"]]},"ledger:2":{"kind":"computed","why":"Inspect each claimed closure. Preserve distinct source, live and config state with verifying role and receipt.","miss":"closure.samples","neg":[{"metrics.closure.samples":[{"caseId":"closure-1","verified":false}]}],"cases":[{"id":"ledger:2#band-0","expect":0,"set":{"metrics.closure.samples":[{"caseId":"closure-b0-0","verified":false},{"caseId":"closure-b0-1","verified":false},{"caseId":"closure-b0-2","verified":false},{"caseId":"closure-b0-3","verified":false}]}},{"id":"ledger:2#band-1","expect":1,"set":{"metrics.closure.samples":[{"caseId":"closure-b1-0","verified":true},{"caseId":"closure-b1-1","verified":false},{"caseId":"closure-b1-2","verified":false},{"caseId":"closure-b1-3","verified":false}]}},{"id":"ledger:2#band-2","expect":2,"set":{"metrics.closure.samples":[{"caseId":"closure-b2-0","verified":true},{"caseId":"closure-b2-1","verified":true},{"caseId":"closure-b2-2","verified":false},{"caseId":"closure-b2-3","verified":false}]}},{"id":"ledger:2#band-3","expect":3,"set":{"metrics.closure.samples":[{"caseId":"closure-b3-0","verified":true},{"caseId":"closure-b3-1","verified":true},{"caseId":"closure-b3-2","verified":true},{"caseId":"closure-b3-3","verified":false}]}}],"conds":[["valueShare(closure.samples,\"verified\",true)",">",0,"zero"],["valueShare(closure.samples,\"verified\",true)",">=","P.bands.floor","h"],["valueShare(closure.samples,\"verified\",true)",">=","P.bands.pass","d"],["valueShare(closure.samples,\"verified\",true)",">=","P.bands.target","4"]]},"release-decision:1":{"kind":"computed","why":"Read each required gate's receipt. A witnessed failure blocks the grade even if all ticket counts reconcile.","miss":"gate.samples","neg":[{"metrics.gate.samples":[{"caseId":"gate-1","passed":false}]}],"cases":[{"id":"release-decision:1#band-0","expect":0,"set":{"metrics.gate.samples":[{"caseId":"gate-b0-0","passed":false},{"caseId":"gate-b0-1","passed":false},{"caseId":"gate-b0-2","passed":false},{"caseId":"gate-b0-3","passed":false}]}},{"id":"release-decision:1#band-1","expect":1,"set":{"metrics.gate.samples":[{"caseId":"gate-b1-0","passed":true},{"caseId":"gate-b1-1","passed":false},{"caseId":"gate-b1-2","passed":false},{"caseId":"gate-b1-3","passed":false}]}},{"id":"release-decision:1#band-2","expect":2,"set":{"metrics.gate.samples":[{"caseId":"gate-b2-0","passed":true},{"caseId":"gate-b2-1","passed":true},{"caseId":"gate-b2-2","passed":false},{"caseId":"gate-b2-3","passed":false}]}},{"id":"release-decision:1#band-3","expect":3,"set":{"metrics.gate.samples":[{"caseId":"gate-b3-0","passed":true},{"caseId":"gate-b3-1","passed":true},{"caseId":"gate-b3-2","passed":true},{"caseId":"gate-b3-3","passed":false}]}}],"conds":[["valueShare(gate.samples,\"passed\",true)",">",0,"zero"],["valueShare(gate.samples,\"passed\",true)",">=","P.bands.floor","h"],["valueShare(gate.samples,\"passed\",true)",">=","P.bands.pass","d"],["valueShare(gate.samples,\"passed\",true)",">=","P.bands.target","4"]]},"release-decision:2":{"kind":"computed","why":"Check each risk row against named responsibility, the observable trigger, a concrete fallback and the decision milestone.","miss":"risk.samples","neg":[{"metrics.risk.samples":[{"caseId":"risk-1","actionable":false}]}],"cases":[{"id":"release-decision:2#band-0","expect":0,"set":{"metrics.risk.samples":[{"caseId":"risk-b0-0","actionable":false},{"caseId":"risk-b0-1","actionable":false},{"caseId":"risk-b0-2","actionable":false},{"caseId":"risk-b0-3","actionable":false}]}},{"id":"release-decision:2#band-1","expect":1,"set":{"metrics.risk.samples":[{"caseId":"risk-b1-0","actionable":true},{"caseId":"risk-b1-1","actionable":false},{"caseId":"risk-b1-2","actionable":false},{"caseId":"risk-b1-3","actionable":false}]}},{"id":"release-decision:2#band-2","expect":2,"set":{"metrics.risk.samples":[{"caseId":"risk-b2-0","actionable":true},{"caseId":"risk-b2-1","actionable":true},{"caseId":"risk-b2-2","actionable":false},{"caseId":"risk-b2-3","actionable":false}]}},{"id":"release-decision:2#band-3","expect":3,"set":{"metrics.risk.samples":[{"caseId":"risk-b3-0","actionable":true},{"caseId":"risk-b3-1","actionable":true},{"caseId":"risk-b3-2","actionable":true},{"caseId":"risk-b3-3","actionable":false}]}}],"conds":[["valueShare(risk.samples,\"actionable\",true)",">",0,"zero"],["valueShare(risk.samples,\"actionable\",true)",">=","P.bands.floor","h"],["valueShare(risk.samples,\"actionable\",true)",">=","P.bands.pass","d"],["valueShare(risk.samples,\"actionable\",true)",">=","P.bands.target","4"]]},"pitch:1":{"kind":"computed","why":"Compare the actual local deck text with its cited fact and source. Mark forecasts explicitly as proposals.","miss":"claims.samples","neg":[{"metrics.claims.samples":[{"caseId":"claims-1","grounded":false}]}],"cases":[{"id":"pitch:1#band-0","expect":0,"set":{"metrics.claims.samples":[{"caseId":"claims-b0-0","grounded":false},{"caseId":"claims-b0-1","grounded":false},{"caseId":"claims-b0-2","grounded":false},{"caseId":"claims-b0-3","grounded":false}]}},{"id":"pitch:1#band-1","expect":1,"set":{"metrics.claims.samples":[{"caseId":"claims-b1-0","grounded":true},{"caseId":"claims-b1-1","grounded":false},{"caseId":"claims-b1-2","grounded":false},{"caseId":"claims-b1-3","grounded":false}]}},{"id":"pitch:1#band-2","expect":2,"set":{"metrics.claims.samples":[{"caseId":"claims-b2-0","grounded":true},{"caseId":"claims-b2-1","grounded":true},{"caseId":"claims-b2-2","grounded":false},{"caseId":"claims-b2-3","grounded":false}]}},{"id":"pitch:1#band-3","expect":3,"set":{"metrics.claims.samples":[{"caseId":"claims-b3-0","grounded":true},{"caseId":"claims-b3-1","grounded":true},{"caseId":"claims-b3-2","grounded":true},{"caseId":"claims-b3-3","grounded":false}]}}],"conds":[["valueShare(claims.samples,\"grounded\",true)",">",0,"zero"],["valueShare(claims.samples,\"grounded\",true)",">=","P.bands.floor","h"],["valueShare(claims.samples,\"grounded\",true)",">=","P.bands.pass","d"],["valueShare(claims.samples,\"grounded\",true)",">=","P.bands.target","4"]]},"pitch:2":{"kind":"computed","why":"Read the reviewer receipt for the current slide revision. Cross-check required topics, audience and ask against the profile.","miss":"review.samples","neg":[{"metrics.review.samples":[{"caseId":"review-1","reviewed":false}]}],"cases":[{"id":"pitch:2#band-0","expect":0,"set":{"metrics.review.samples":[{"caseId":"review-b0-0","reviewed":false},{"caseId":"review-b0-1","reviewed":false},{"caseId":"review-b0-2","reviewed":false},{"caseId":"review-b0-3","reviewed":false}]}},{"id":"pitch:2#band-1","expect":1,"set":{"metrics.review.samples":[{"caseId":"review-b1-0","reviewed":true},{"caseId":"review-b1-1","reviewed":false},{"caseId":"review-b1-2","reviewed":false},{"caseId":"review-b1-3","reviewed":false}]}},{"id":"pitch:2#band-2","expect":2,"set":{"metrics.review.samples":[{"caseId":"review-b2-0","reviewed":true},{"caseId":"review-b2-1","reviewed":true},{"caseId":"review-b2-2","reviewed":false},{"caseId":"review-b2-3","reviewed":false}]}},{"id":"pitch:2#band-3","expect":3,"set":{"metrics.review.samples":[{"caseId":"review-b3-0","reviewed":true},{"caseId":"review-b3-1","reviewed":true},{"caseId":"review-b3-2","reviewed":true},{"caseId":"review-b3-3","reviewed":false}]}}],"conds":[["valueShare(review.samples,\"reviewed\",true)",">",0,"zero"],["valueShare(review.samples,\"reviewed\",true)",">=","P.bands.floor","h"],["valueShare(review.samples,\"reviewed\",true)",">=","P.bands.pass","d"],["valueShare(review.samples,\"reviewed\",true)",">=","P.bands.target","4"]]}},"checks":{}};
cli(LENS, import.meta.url);
```

## fixtures/good-pack.json (synthetic)

```json
{
  "status": "VALID",
  "packId": "synthetic-parallel-game-producer",
  "synthetic": true,
  "gitSha": "synthetic-source-parallel-game-producer",
  "liveSha": "synthetic-build-parallel-game-producer",
  "openP0": 0,
  "profile": {
    "scope": "management-prototype-review-a",
    "genre": "management simulation",
    "bands": {
      "floor": 0.5,
      "pass": 0.75,
      "target": 1,
      "minCases": 2
    },
    "milestone": "one playable shift",
    "audience": "prototype review group",
    "ask": "authorize a second shift prototype",
    "hoursByRole": {
      "capture": 4,
      "design": 6,
      "art": 5,
      "producer": 3
    },
    "waveLengthDays": 5,
    "milestoneDays": 20,
    "firstTask": "capture",
    "decisionTask": "decision",
    "severities": [
      "P0",
      "P1",
      "P2"
    ],
    "requiredGates": [
      "playable",
      "readability"
    ],
    "requiredTopics": [
      "promise",
      "proof",
      "scope",
      "dependencies",
      "risk",
      "ask"
    ]
  },
  "artifacts": [
    {
      "id": "receipt-scope",
      "kind": "static",
      "lineId": "milestone:1",
      "gitSha": "synthetic-source-parallel-game-producer",
      "liveSha": "synthetic-build-parallel-game-producer",
      "scope": "management-prototype-review-a",
      "context": {
        "milestone": "one playable shift",
        "audience": "prototype review group",
        "ask": "authorize a second shift prototype"
      },
      "source": "fixtures/project.json#/snapshot"
    },
    {
      "id": "receipt-capacity",
      "kind": "config",
      "lineId": "milestone:2",
      "gitSha": "synthetic-source-parallel-game-producer",
      "liveSha": "synthetic-build-parallel-game-producer",
      "scope": "management-prototype-review-a",
      "context": {
        "milestone": "one playable shift",
        "audience": "prototype review group",
        "ask": "authorize a second shift prototype"
      },
      "source": "fixtures/project.json#/snapshot"
    },
    {
      "id": "receipt-dependency",
      "kind": "trace",
      "lineId": "workstreams:1",
      "gitSha": "synthetic-source-parallel-game-producer",
      "liveSha": "synthetic-build-parallel-game-producer",
      "scope": "management-prototype-review-a",
      "context": {
        "milestone": "one playable shift",
        "audience": "prototype review group",
        "ask": "authorize a second shift prototype"
      },
      "source": "fixtures/project.json#/snapshot"
    },
    {
      "id": "receipt-locks",
      "kind": "trace",
      "lineId": "workstreams:2",
      "gitSha": "synthetic-source-parallel-game-producer",
      "liveSha": "synthetic-build-parallel-game-producer",
      "scope": "management-prototype-review-a",
      "context": {
        "milestone": "one playable shift",
        "audience": "prototype review group",
        "ask": "authorize a second shift prototype"
      },
      "source": "fixtures/project.json#/snapshot"
    },
    {
      "id": "receipt-counts",
      "kind": "static",
      "lineId": "ledger:1",
      "gitSha": "synthetic-source-parallel-game-producer",
      "liveSha": "synthetic-build-parallel-game-producer",
      "scope": "management-prototype-review-a",
      "context": {
        "milestone": "one playable shift",
        "audience": "prototype review group",
        "ask": "authorize a second shift prototype"
      },
      "source": "fixtures/project.json#/snapshot"
    },
    {
      "id": "receipt-closure",
      "kind": "trace",
      "lineId": "ledger:2",
      "gitSha": "synthetic-source-parallel-game-producer",
      "liveSha": "synthetic-build-parallel-game-producer",
      "scope": "management-prototype-review-a",
      "context": {
        "milestone": "one playable shift",
        "audience": "prototype review group",
        "ask": "authorize a second shift prototype"
      },
      "source": "fixtures/project.json#/snapshot"
    },
    {
      "id": "receipt-gate",
      "kind": "trace",
      "lineId": "release-decision:1",
      "gitSha": "synthetic-source-parallel-game-producer",
      "liveSha": "synthetic-build-parallel-game-producer",
      "scope": "management-prototype-review-a",
      "context": {
        "milestone": "one playable shift",
        "audience": "prototype review group",
        "ask": "authorize a second shift prototype"
      },
      "source": "fixtures/project.json#/snapshot"
    },
    {
      "id": "receipt-risk",
      "kind": "static",
      "lineId": "release-decision:2",
      "gitSha": "synthetic-source-parallel-game-producer",
      "liveSha": "synthetic-build-parallel-game-producer",
      "scope": "management-prototype-review-a",
      "context": {
        "milestone": "one playable shift",
        "audience": "prototype review group",
        "ask": "authorize a second shift prototype"
      },
      "source": "fixtures/project.json#/snapshot"
    },
    {
      "id": "receipt-claims",
      "kind": "static",
      "lineId": "pitch:1",
      "gitSha": "synthetic-source-parallel-game-producer",
      "liveSha": "synthetic-build-parallel-game-producer",
      "scope": "management-prototype-review-a",
      "context": {
        "milestone": "one playable shift",
        "audience": "prototype review group",
        "ask": "authorize a second shift prototype"
      },
      "source": "fixtures/project.json#/snapshot"
    },
    {
      "id": "receipt-review",
      "kind": "capture",
      "lineId": "pitch:2",
      "gitSha": "synthetic-source-parallel-game-producer",
      "liveSha": "synthetic-build-parallel-game-producer",
      "scope": "management-prototype-review-a",
      "context": {
        "milestone": "one playable shift",
        "audience": "prototype review group",
        "ask": "authorize a second shift prototype"
      },
      "source": "fixtures/project.json#/snapshot"
    }
  ],
  "metrics": {
    "scope": {
      "artifact": "receipt-scope",
      "samples": [
        {
          "caseId": "capture",
          "testable": true
        },
        {
          "caseId": "model",
          "testable": true
        },
        {
          "caseId": "cue",
          "testable": true
        },
        {
          "caseId": "decision",
          "testable": true
        }
      ]
    },
    "capacity": {
      "artifact": "receipt-capacity",
      "samples": [
        {
          "caseId": "[\"capture\",0]",
          "role": "capture",
          "hours": 2
        },
        {
          "caseId": "[\"design\",1]",
          "role": "design",
          "hours": 5
        },
        {
          "caseId": "[\"art\",1]",
          "role": "art",
          "hours": 3
        },
        {
          "caseId": "[\"producer\",2]",
          "role": "producer",
          "hours": 2
        }
      ]
    },
    "dependency": {
      "artifact": "receipt-dependency",
      "samples": [
        {
          "caseId": "[\"capture\",\"model\"]",
          "ready": true
        },
        {
          "caseId": "[\"capture\",\"cue\"]",
          "ready": true
        },
        {
          "caseId": "[\"model\",\"decision\"]",
          "ready": true
        },
        {
          "caseId": "[\"cue\",\"decision\"]",
          "ready": true
        },
        {
          "caseId": "[\"capture\",\"decision\"]",
          "ready": true
        }
      ]
    },
    "locks": {
      "artifact": "receipt-locks",
      "samples": [
        {
          "caseId": "capture",
          "conflictFree": true,
          "unverifiedClash": false
        },
        {
          "caseId": "model",
          "conflictFree": true,
          "unverifiedClash": false
        },
        {
          "caseId": "cue",
          "conflictFree": true,
          "unverifiedClash": false
        },
        {
          "caseId": "decision",
          "conflictFree": true,
          "unverifiedClash": false
        }
      ]
    },
    "counts": {
      "artifact": "receipt-counts",
      "samples": [
        {
          "caseId": "P0",
          "derived": 0,
          "reported": 0
        },
        {
          "caseId": "P1",
          "derived": 1,
          "reported": 1
        },
        {
          "caseId": "P2",
          "derived": 1,
          "reported": 1
        }
      ]
    },
    "closure": {
      "artifact": "receipt-closure",
      "samples": [
        {
          "caseId": "shift-total",
          "verified": true
        },
        {
          "caseId": "queue-label-overlap",
          "verified": true
        }
      ]
    },
    "gate": {
      "artifact": "receipt-gate",
      "samples": [
        {
          "caseId": "playable",
          "passed": true
        },
        {
          "caseId": "readability",
          "passed": true
        }
      ]
    },
    "risk": {
      "artifact": "receipt-risk",
      "samples": [
        {
          "caseId": "density",
          "actionable": true
        },
        {
          "caseId": "design-load",
          "actionable": true
        }
      ]
    },
    "claims": {
      "artifact": "receipt-claims",
      "samples": [
        {
          "caseId": "promise",
          "grounded": true
        },
        {
          "caseId": "proof",
          "grounded": true
        },
        {
          "caseId": "scope",
          "grounded": true
        },
        {
          "caseId": "dependencies",
          "grounded": true
        },
        {
          "caseId": "risk",
          "grounded": true
        },
        {
          "caseId": "ask",
          "grounded": true
        }
      ]
    },
    "review": {
      "artifact": "receipt-review",
      "samples": [
        {
          "caseId": "promise",
          "reviewed": true
        },
        {
          "caseId": "proof",
          "reviewed": true
        },
        {
          "caseId": "scope",
          "reviewed": true
        },
        {
          "caseId": "dependencies",
          "reviewed": true
        },
        {
          "caseId": "risk",
          "reviewed": true
        },
        {
          "caseId": "ask",
          "reviewed": true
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
