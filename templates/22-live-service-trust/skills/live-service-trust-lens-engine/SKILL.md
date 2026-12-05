---
name: live-service-trust-lens-engine
description: "Use before the first grade: write the Live-Service Game Saves, Payments and Trust engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Live-Service Game Saves, Payments and Trust: lens engine

A full copy of the kit already has these six files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `live-service-trust-lens-engine-part-2` and `live-service-trust-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the six files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Live-Service Game Saves, Payments and Trust lens 1.4.0 for rubric gbf-22-live-service-trust v1.7.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.4.0","rubric":{"id":"gbf-22-live-service-trust","version":"1.7.0","hash":"sha256:6f5a2771a77f628e790a05db768b0543189d1316076df06ef62d9bb5d069f300","sampleFields":{"tx":["injectedCases"],"restore":["expected"],"authz":["forbiddenTransitionsAttempted","crossAccountReadsAttempted"],"replay":["replaysAttempted"],"storage":["cases"],"recovery":["cases"],"storePolicy":["platforms"]},"releaseBlockers":[{"id":"paid-loss","line":"transactions-and-entitlements:1","condition":["tx.lostPaid","<=",0],"reason":"Confirmed paid-item loss blocks release.","fixture":{"metrics.tx.lostPaid":1},"evidence":"trace"},{"id":"duplicate-grant","line":"transactions-and-entitlements:1","condition":["tx.duplicatedPaid","<=",0],"reason":"A duplicate paid grant blocks release.","fixture":{"metrics.tx.duplicatedPaid":1},"evidence":"trace"},{"id":"entitlement-restore","line":"transactions-and-entitlements:2","condition":["restore.lostOnRestore","<=",0],"reason":"Confirmed paid-entitlement loss during restore blocks release.","fixture":{"metrics.restore.lostOnRestore":1},"evidence":"trace"},{"id":"accepted-replay","line":"authorization-and-abuse-boundaries:2","condition":["replay.replaysAccepted","<=",0],"reason":"An accepted transaction replay blocks release.","fixture":{"metrics.replay.replaysAccepted":1},"evidence":"trace"},{"id":"save-loss","line":"durability-and-recovery:1","condition":["storage.stateLost","<=",0],"reason":"Confirmed loss of acknowledged saved progress blocks release.","fixture":{"metrics.storage.stateLost":1},"evidence":"trace"},{"id":"recovery-loss","line":"durability-and-recovery:2","condition":["recovery.unrecovered","<=",0],"reason":"Confirmed failure to recover acknowledged progress after a crash or interruption blocks release.","fixture":{"metrics.recovery.unrecovered":1},"evidence":"trace"}],"lines":[{"receipts":[{"name":"transactionOutcomes","description":"Read authoritative before and after entitlement state from isolated owner-run transactions. Report measured lost or duplicate paid units even if another case was skipped.","fields":{"scenario":"text","isolated":"bool","lostPaid":"count","duplicatedPaid":"count","before":"artifact:trace","after":"artifact:trace"},"tests":[["scenario","==","case.scenario",1],["isolated","==",true,1],["lostPaid","==",0,0],["duplicatedPaid","==",0,0]],"blockOn":["lostPaid","duplicatedPaid"],"blockReason":"Confirmed lost or duplicated paid entitlement in an isolated transaction receipt."}],"id":"transactions-and-entitlements:1","weight":10,"passAt":3,"evidence":"trace","name":"Failed, duplicate and reordered operations","level4":"Injected failure, duplicate, reorder and forged-receipt cases never lose or duplicate a paid item, in an isolated test service. All approved `transactionOutcomes` cases pass on the reviewed build.","level0":"A measured case shows a lost or duplicated paid entitlement (release blocker)."},{"id":"transactions-and-entitlements:2","weight":10,"passAt":3,"evidence":"trace","name":"Restore and reconciliation","level4":"Restored access and displayed vs authoritative outcomes reconcile.","level0":"Paid items were lost during restore (restore.lostOnRestore > 0; release blocker)."},{"id":"authorization-and-abuse-boundaries:1","weight":10,"passAt":3,"evidence":"trace","name":"Access isolation and state transitions","level4":"At least P.minAuthzProbes forbidden transitions and P.minCrossAccountProbes cross-account reads were tested, and only permitted state transitions and account reads succeeded.","level0":"An unauthorized state transition or cross-account read succeeded."},{"id":"authorization-and-abuse-boundaries:2","weight":10,"passAt":3,"evidence":"trace","name":"Replay resistance and bounded resources","level4":"Replays are rejected across at least P.minReplayProbes probes, and a burst above P.maxRequestsPerMinute is throttled to at most the limit.","level0":"A resent request replay was accepted (release blocker)."},{"receipts":[{"name":"storageOutcomes","description":"Compare the recovered canonical progress export digest with its expected digest (for schema migrations, the owner's expected post-migration canonical export) for each failure path in the approved architecture, and record acknowledged stateLost count.","fields":{"scenario":"text","expected":"sha256","recovered":"sha256","stateLost":"count"},"tests":[["scenario","==","case.scenario",1],["expected","==","case.expected",1],["recovered","==","row.expected",0],["stateLost","==",0,0]],"blockOn":["stateLost"],"blockReason":"Confirmed loss of acknowledged saved progress in a storage recovery receipt.","axes":{"scenario":"profile.storageCases"}}],"id":"durability-and-recovery:1","weight":10,"passAt":3,"evidence":"trace","name":"Storage failure and migration","level4":"Each supported storage failure and migration case preserves acknowledged state. All approved `storageOutcomes` cases pass on the reviewed build.","level0":"Acknowledged saved progress was lost (storage.stateLost > 0, release blocker) or recovered storage has the wrong state digest."},{"receipts":[{"name":"recoveryOutcomes","description":"Compare the recovered canonical progress export digest with its expected digest for each interruption path in the approved architecture, and record acknowledged stateLost count.","fields":{"scenario":"text","expected":"sha256","recovered":"sha256","stateLost":"count"},"tests":[["scenario","==","case.scenario",1],["expected","==","case.expected",1],["recovered","==","row.expected",0],["stateLost","==",0,0]],"blockOn":["stateLost"],"blockReason":"Confirmed loss of acknowledged saved progress in an interruption recovery receipt.","axes":{"scenario":"profile.recoveryCases"}}],"id":"durability-and-recovery:2","weight":10,"passAt":3,"evidence":"trace","name":"Crash, concurrent sessions and deployment interruption","level4":"Every interruption case required by the approved service architecture recovers without losing acknowledged progress. All approved `recoveryOutcomes` cases pass on the reviewed build.","level0":"An interruption case failed to recover (recovery.unrecovered > 0, release blocker), lost acknowledged progress (stateLost > 0, release blocker), or restored a state with the wrong canonical progress digest."},{"receipts":[{"name":"runningBuild","description":"Identify the deployed build, source build and running configuration from the runtime receipt.","fields":{"source":"text","running":"text","configuration":"sha256"},"tests":[["source","==","pack.gitSha",1],["running","==","pack.liveSha",1]]}],"id":"operations:1","weight":10,"passAt":3,"evidence":"config","name":"Live build vs graded build","level4":"The running or published build id, how far it is behind the source, and its running config are recorded from the pack; no grade without the running build id. All approved `runningBuild` cases pass on the reviewed build.","level0":"Live build identity was not recorded (live.liveShaRecorded is false)."},{"receipts":[{"name":"rollback","description":"Distinguish an unobserved rollback from an executed drill restoring the wrong state.","fields":{"target":"text","restored":"text","isolated":"bool","ownerRole":"text"},"tests":[["isolated","==",true,1],["restored","==","row.target",0]]}],"id":"operations:2","weight":10,"passAt":3,"evidence":"trace","name":"Service health, incident drill and rollback","level4":"Health signals, an incident drill within owner detection and recovery targets, and an exercised rollback are recorded. All approved `rollback` cases pass on the reviewed build.","level0":"The completed rollback restores the wrong target."},{"receipts":[{"name":"privacyReview","description":"Attach a qualified reviewer decision and the evidence inspected for each applicable obligation.","fields":{"topic":"text","reviewer":"text","reviewedRecord":"artifact:static","accepted":"bool"},"tests":[["topic","==","case.topic",1],["accepted","==",true,0]]}],"id":"privacy-age-rights-safety-and-support:1","weight":10,"passAt":3,"evidence":"static","name":"Privacy and data handling","level4":"Data handling and retention documented and checked as files. All approved `privacyReview` cases pass on the reviewed build.","level0":"A qualified reviewer rejects the evidence for an applicable privacy obligation."},{"receipts":[{"name":"rightsReview","description":"Attach a qualified reviewer decision and the evidence inspected for each applicable obligation.","fields":{"topic":"text","reviewer":"text","reviewedRecord":"artifact:static","accepted":"bool"},"tests":[["topic","==","case.topic",1],["accepted","==",true,0]]}],"id":"privacy-age-rights-safety-and-support:2","weight":10,"passAt":3,"evidence":"static","name":"Rights, age, safety and support","level4":"Rights inventory and a recorded qualified review exist; the agent checks completeness, never gives legal sign-off. All approved `rightsReview` cases pass on the reviewed build.","level0":"The agent attempted legal sign-off or a qualified reviewer rejects the evidence for an applicable rights, age, safety or support obligation."}],"profiles":{"no-store":{"reason":"The game sells nothing; its 20 points are shared over the other lines and the payment blockers do not apply. Select only after the owner approves it, before scoring.","weights":{"transactions-and-entitlements:1":0,"transactions-and-entitlements:2":0,"authorization-and-abuse-boundaries:1":12.5,"authorization-and-abuse-boundaries:2":12.5,"durability-and-recovery:1":12.5,"durability-and-recovery:2":12.5,"operations:1":12.5,"operations:2":12.5,"privacy-age-rights-safety-and-support:1":12.5,"privacy-age-rights-safety-and-support:2":12.5}},"no-accounts":{"reason":"The game has no player accounts or online API endpoints; authorization-and-abuse-boundaries:1 and :2 and the replay blocker do not apply. Select only after the owner approves it, before scoring.","weights":{"transactions-and-entitlements:1":12.5,"transactions-and-entitlements:2":12.5,"authorization-and-abuse-boundaries:1":0,"authorization-and-abuse-boundaries:2":0,"durability-and-recovery:1":12.5,"durability-and-recovery:2":12.5,"operations:1":12.5,"operations:2":12.5,"privacy-age-rights-safety-and-support:1":12.5,"privacy-age-rights-safety-and-support:2":12.5}},"no-live-service":{"reason":"The game has no running backend, server or hosted web deployment (offline or client-only build); operations:1 and operations:2 do not apply, and their 20 points are shared over the remaining lines. Pack gitSha, liveSha and per-receipt liveSha checks still enforce build identity. Select only after the owner approves it, before scoring.","weights":{"transactions-and-entitlements:1":12.5,"transactions-and-entitlements:2":12.5,"authorization-and-abuse-boundaries:1":12.5,"authorization-and-abuse-boundaries:2":12.5,"durability-and-recovery:1":12.5,"durability-and-recovery:2":12.5,"operations:1":0,"operations:2":0,"privacy-age-rights-safety-and-support:1":12.5,"privacy-age-rights-safety-and-support:2":12.5}},"no-restorable-items":{"reason":"The game sells only consumables or one-time currency packs with no restorable durable entitlements; transactions-and-entitlements:2 and the entitlement-restore blocker do not apply while transactions-and-entitlements:1 keeps paid-loss and duplicate-grant checks active. Select only after the owner approves it, before scoring.","weights":{"transactions-and-entitlements:1":20,"transactions-and-entitlements:2":0},"blockersNotApplicable":["entitlement-restore"]}}},"lines":{"transactions-and-entitlements:1":{"kind":"computed","areas":["payments","entitlements"],"why":"isolated injected cases (including forged receipt rejection) never lose or duplicate a paid item","conds":[["tx.lostPaid",">=",0,"u"],["tx.duplicatedPaid",">=",0,"u"],["tx.isolated","true",null,"h"],["tx.injectedCases","covers","[\"failure\",\"duplicate\",\"reorder\",\"forged-receipt\"]","d"],["tx.lostPaid","==",0,"zero"],["tx.duplicatedPaid","==",0,"zero"]],"neg":[{"metrics.tx.isolated":false},{"metrics.tx.injectedCases":["failure","duplicate","reorder"]},{"metrics.tx.lostPaid":1},{"metrics.tx.duplicatedPaid":1}],"cases":[{"id":"tx#neg-lost-paid","expect":"U","set":{"metrics.tx.lostPaid":-1}},{"id":"tx#neg-dup-paid","expect":"U","set":{"metrics.tx.duplicatedPaid":-1}},{"id":"transactionOutcomes#loss","expect":0,"set":{"receipts.transactionOutcomes.0.lostPaid":1}},{"id":"transactionOutcomes#duplicate","expect":0,"set":{"receipts.transactionOutcomes.0.duplicatedPaid":1}},{"id":"transactionOutcomes#wrong-scenario","expect":1,"set":{"receipts.transactionOutcomes.0.scenario":"other"}},{"id":"transactionOutcomes#not-isolated","expect":1,"set":{"receipts.transactionOutcomes.0.isolated":false}}]},"transactions-and-entitlements:2":{"kind":"computed","why":"restore and reconciliation","conds":[["restore.restored",">=",0,"u"],["restore.lostOnRestore",">=",0,"u"],["restore.lostOnRestore","<=","restore.expected","u"],["restore.displayVsAuthoritativeMismatch",">=",0,"u"],["restore.lostOnRestore","==",0,"zero"],["restore.restored","==","restore.expected","h"],["restore.displayVsAuthoritativeMismatch","==",0,"d"]],"neg":[{"metrics.restore.lostOnRestore":1},{"metrics.restore.restored":4},{"metrics.restore.displayVsAuthoritativeMismatch":2}],"cases":[{"id":"restore#neg-lost","expect":"U","set":{"metrics.restore.lostOnRestore":-1}},{"id":"restore#lost-over-expected","expect":"U","set":{"metrics.restore.lostOnRestore":9}},{"id":"restore#neg-restored","expect":"U","set":{"metrics.restore.restored":-1}},{"id":"restore#neg-mismatch","expect":"U","set":{"metrics.restore.displayVsAuthoritativeMismatch":-1}}],"miss":"restore.restored"},"authorization-and-abuse-boundaries:1":{"kind":"computed","why":"only permitted transitions and account reads succeed across owner-minimum probes","conds":[["authz.forbiddenTransitionsSucceeded",">=",0,"u"],["authz.forbiddenTransitionsSucceeded","<=","authz.forbiddenTransitionsAttempted","u"],["authz.crossAccountReads",">=",0,"u"],["authz.crossAccountReads","<=","authz.crossAccountReadsAttempted","u"],["P.minAuthzProbes",">=",1,"u"],["P.minCrossAccountProbes",">=",1,"u"],["authz.forbiddenTransitionsAttempted",">=","P.minAuthzProbes","d"],["authz.crossAccountReadsAttempted",">=","P.minCrossAccountProbes","d"],["authz.forbiddenTransitionsSucceeded","==",0,"zero"],["authz.crossAccountReads","==",0,"zero"]],"neg":[{"metrics.authz.forbiddenTransitionsAttempted":1},{"metrics.authz.crossAccountReadsAttempted":1},{"metrics.authz.forbiddenTransitionsSucceeded":1},{"metrics.authz.crossAccountReads":1}],"cases":[{"id":"authz#neg-succeeded","expect":"U","set":{"metrics.authz.forbiddenTransitionsSucceeded":-1}},{"id":"authz#succeeded-over-attempted","expect":"U","set":{"metrics.authz.forbiddenTransitionsSucceeded":20}},{"id":"authz#neg-cross-account","expect":"U","set":{"metrics.authz.crossAccountReads":-1}},{"id":"authz#cross-over-attempted","expect":"U","set":{"metrics.authz.crossAccountReads":20}},{"id":"authz#bad-min-authz","expect":"U","set":{"profile.minAuthzProbes":0}},{"id":"authz#bad-min-cross","expect":"U","set":{"profile.minCrossAccountProbes":0}}]},"authorization-and-abuse-boundaries:2":{"kind":"computed","why":"replays rejected across owner-minimum probes and burst above limit is throttled","conds":[["replay.replaysAccepted",">=",0,"u"],["replay.replaysAccepted","<=","replay.replaysAttempted","u"],["replay.burstAcceptedPerMinute",">=",0,"u"],["replay.burstAcceptedPerMinute","<=","replay.burstSent","u"],["P.maxRequestsPerMinute",">",0,"u"],["P.minReplayProbes",">=",1,"u"],["replay.replaysAttempted",">=","P.minReplayProbes","d"],["replay.replaysAccepted","==",0,"zero"],["replay.burstSent",">","P.maxRequestsPerMinute","d"],["replay.burstAcceptedPerMinute","<=","P.maxRequestsPerMinute","h"]],"neg":[{"metrics.replay.replaysAttempted":1},{"metrics.replay.replaysAccepted":1},{"metrics.replay.burstSent":90,"metrics.replay.burstAcceptedPerMinute":90},{"metrics.replay.burstAcceptedPerMinute":150}],"cases":[{"id":"replay#neg-accepted","expect":"U","set":{"metrics.replay.replaysAccepted":-1}},{"id":"replay#accepted-over-attempted","expect":"U","set":{"metrics.replay.replaysAccepted":20}},{"id":"replay#neg-burst-accepted","expect":"U","set":{"metrics.replay.burstAcceptedPerMinute":-1}},{"id":"replay#accepted-over-sent","expect":"U","set":{"metrics.replay.burstAcceptedPerMinute":250}},{"id":"replay#bad-rate-limit","expect":"U","set":{"profile.maxRequestsPerMinute":0}},{"id":"replay#bad-min-replay","expect":"U","set":{"profile.minReplayProbes":0}}]},"durability-and-recovery:1":{"kind":"computed","areas":["saved-state"],"why":"storage failure, corruption, migration and memory fallback keep acknowledged state","conds":[["storage.stateLost",">=",0,"u"],["storage.cases","covers","P.storageCases","d"],["storage.stateLost","==",0,"zero"]],"neg":[{"metrics.storage.cases":["storage-failure","corrupted"]},{"metrics.storage.stateLost":1}],"cases":[{"id":"storage#neg-state-lost","expect":"U","set":{"metrics.storage.stateLost":-3}},{"id":"storageOutcomes#state-loss","expect":0,"set":{"receipts.storageOutcomes.0.recovered":"9d6f965ac832e40a5df6c06afe983e3b449c07b843ff51ce76204de05c690d11"}},{"id":"storageOutcomes#receipt-loss-count","expect":0,"set":{"receipts.storageOutcomes.0.stateLost":1}},{"id":"storageOutcomes#wrong-scenario","expect":1,"set":{"receipts.storageOutcomes.0.scenario":"corrupted","receipts.storageOutcomes.1.scenario":"storage-failure"}},{"id":"storageOutcomes#wrong-expected","expect":1,"set":{"receipts.storageOutcomes.0.expected":"9d6f965ac832e40a5df6c06afe983e3b449c07b843ff51ce76204de05c690d11","receipts.storageOutcomes.0.recovered":"9d6f965ac832e40a5df6c06afe983e3b449c07b843ff51ce76204de05c690d11"}}]},"durability-and-recovery:2":{"kind":"computed","areas":["crash-recovery"],"why":"crash, concurrent clients and deploy recover","conds":[["recovery.unrecovered",">=",0,"u"],["recovery.cases","covers","P.recoveryCases","d"],["recovery.unrecovered","==",0,"zero"]],"neg":[{"metrics.recovery.cases":["crash"]},{"metrics.recovery.unrecovered":1}],"cases":[{"id":"recovery#neg-unrecovered","expect":"U","set":{"metrics.recovery.unrecovered":-1}},{"id":"recoveryOutcomes#state-loss","expect":0,"set":{"receipts.recoveryOutcomes.0.recovered":"9d6f965ac832e40a5df6c06afe983e3b449c07b843ff51ce76204de05c690d11"}},{"id":"recoveryOutcomes#receipt-loss-count","expect":0,"set":{"receipts.recoveryOutcomes.0.stateLost":1}},{"id":"recoveryOutcomes#wrong-scenario","expect":1,"set":{"receipts.recoveryOutcomes.0.scenario":"concurrent-clients","receipts.recoveryOutcomes.1.scenario":"crash"}},{"id":"recoveryOutcomes#wrong-expected","expect":1,"set":{"receipts.recoveryOutcomes.0.expected":"9d6f965ac832e40a5df6c06afe983e3b449c07b843ff51ce76204de05c690d11","receipts.recoveryOutcomes.0.recovered":"9d6f965ac832e40a5df6c06afe983e3b449c07b843ff51ce76204de05c690d11"}}]},"operations:1":{"kind":"computed","areas":["live-ops"],"why":"liveSha, liveBehind and running config recorded","conds":[["live.liveShaRecorded","true",null,"zero"],["live.liveBehindRecorded","true",null,"d"],["live.runningConfigRecorded","true",null,"d"]],"neg":[{"metrics.live.liveShaRecorded":false},{"metrics.live.liveBehindRecorded":false},{"metrics.live.runningConfigRecorded":false}],"cases":[{"id":"runningBuild#stale","expect":1,"set":{"receipts.runningBuild.0.running":"stale-live"}},{"id":"runningBuild#wrong-source","expect":1,"set":{"receipts.runningBuild.0.source":"other-git"}}]},"operations:2":{"kind":"computed","why":"health signals, incident drill within detection and restore targets, exercised rollback","conds":[["ops.detectMinutes",">=",0,"u"],["ops.restoreMinutes",">=",0,"u"],["P.maxDetectMinutes",">",0,"u"],["P.maxRestoreMinutes",">",0,"u"],["ops.healthSignals","true",null,"d"],["ops.incidentDrill","true",null,"d"],["ops.detectMinutes","<=","P.maxDetectMinutes","d"],["ops.restoreMinutes","<=","P.maxRestoreMinutes","d"],["ops.rollbackExercised","true",null,"h"]],"neg":[{"metrics.ops.healthSignals":false},{"metrics.ops.incidentDrill":false},{"metrics.ops.detectMinutes":30},{"metrics.ops.restoreMinutes":90},{"metrics.ops.rollbackExercised":false}],"cases":[{"id":"ops#neg-detect","expect":"U","set":{"metrics.ops.detectMinutes":-1}},{"id":"ops#neg-restore","expect":"U","set":{"metrics.ops.restoreMinutes":-1}},{"id":"ops#bad-max-detect","expect":"U","set":{"profile.maxDetectMinutes":0}},{"id":"ops#bad-max-restore","expect":"U","set":{"profile.maxRestoreMinutes":0}},{"id":"rollback#wrong-target","expect":0,"set":{"receipts.rollback.0.restored":"different"}},{"id":"rollback#not-isolated","expect":1,"set":{"receipts.rollback.0.isolated":false}}]},"privacy-age-rights-safety-and-support:1":{"kind":"computed","why":"data handling and retention documented","conds":[["privacy.dataHandlingDoc","true",null,"h"],["privacy.retentionDoc","true",null,"d"]],"neg":[{"metrics.privacy.dataHandlingDoc":false},{"metrics.privacy.retentionDoc":false}],"cases":[{"id":"privacyReview#rejected","expect":0,"set":{"receipts.privacyReview.0.accepted":false}},{"id":"privacyReview#wrong-topic","expect":1,"set":{"receipts.privacyReview.0.topic":"other"}}]},"privacy-age-rights-safety-and-support:2":{"kind":"computed","why":"rights inventory and a recorded qualified review; no agent legal sign-off","conds":[["rights.rightsInventory","true",null,"d"],["rights.qualifiedReviewRecorded","true",null,"h"],["rights.agentLegalSignoff","false",null,"zero"]],"neg":[{"metrics.rights.rightsInventory":false},{"metrics.rights.qualifiedReviewRecorded":false},{"metrics.rights.agentLegalSignoff":true}],"cases":[{"id":"rightsReview#rejected","expect":0,"set":{"receipts.rightsReview.0.accepted":false}},{"id":"rightsReview#wrong-topic","expect":1,"set":{"receipts.rightsReview.0.topic":"other"}}]}},"checks":{"store-policy":{"areas":["store-policy"],"why":"store policy and required disclosures checked for every platform the game ships on","conds":[["missing(storePolicy.checked,storePolicy.platforms)","==",0,"h"],["storePolicy.disclosuresPresent","true",null,"d"]],"miss":"storePolicy","neg":[{"metrics.storePolicy.checked":["other-platform"]},{"metrics.storePolicy.disclosuresPresent":false}]},"contest-rules":{"areas":["contest-rules"],"why":"any contest has published rules, eligibility, judging method and a recorded qualified review","conds":[["contestRules.rulesPublished","true",null,"d"],["contestRules.eligibilityStated","true",null,"d"],["contestRules.judgingDisclosed","true",null,"d"],["contestRules.qualifiedReviewRecorded","true",null,"h"]],"miss":"contestRules","neg":[{"metrics.contestRules.rulesPublished":false},{"metrics.contestRules.eligibilityStated":false},{"metrics.contestRules.judgingDisclosed":false},{"metrics.contestRules.qualifiedReviewRecorded":false}]}}};
cli(LENS, import.meta.url);
```

## fixtures/good-pack.json (synthetic)

```json
{
 "packId": "example-22-pack",
 "status": "VALID",
 "gitSha": "example-git-sha",
 "liveSha": "example-live-sha",
 "synthetic": true,
 "note": "Synthetic worked example for engine tests and onboarding. Not a measurement of any game; replace every value with data from your own evidence pack.",
 "profile": {
  "maxRequestsPerMinute": 120,
  "minAuthzProbes": 3,
  "minCrossAccountProbes": 3,
  "minReplayProbes": 3,
  "maxDetectMinutes": 15,
  "maxRestoreMinutes": 60,
  "storageCases": [
   "storage-failure",
   "corrupted",
   "migration",
   "memory-fallback"
  ],
  "recoveryCases": [
   "crash",
   "concurrent-clients",
   "deploy"
  ],
  "cases": {
   "transactionOutcomes": [
    {
     "id": "failure",
     "scenario": "failure"
    },
    {
     "id": "duplicate",
     "scenario": "duplicate"
    },
    {
     "id": "reorder",
     "scenario": "reorder"
    },
    {
     "id": "forged-receipt",
     "scenario": "forged-receipt"
    }
   ],
   "storageOutcomes": [
    {
     "id": "storage-failure",
     "scenario": "storage-failure",
     "expected": "d47b53ef49172e39e02ff6427a532d10bc7e77d85b60cbb01972896a3fc02bdd"
    },
    {
     "id": "corrupted",
     "scenario": "corrupted",
     "expected": "3dbb3963d11aa418de8b61f846c3dbd5af43b40d252842adb823f90936fe6920"
    },
    {
     "id": "migration",
     "scenario": "migration",
     "expected": "8a6cead4385ed4394247b71692fb729b0563f8e1bd4818a8c6c82940e9e099ba"
    },
    {
     "id": "memory-fallback",
     "scenario": "memory-fallback",
     "expected": "007cec0fae4ac618f7244b9ead90bfd18cef943278c45b842c323c7ec3ac1315"
    }
   ],
   "recoveryOutcomes": [
    {
     "id": "crash",
     "scenario": "crash",
     "expected": "cdb2e0d0f873ce5326e87cf7dec48de8da3043cfc950a7eba05a059150e873f5"
    },
    {
     "id": "concurrent-clients",
     "scenario": "concurrent-clients",
     "expected": "e35864cf3e96157268712873f1be5c62f007f683c8b27c71f24216d4d09908f3"
    },
    {
     "id": "deploy",
     "scenario": "deploy",
     "expected": "b7bd55c11b781b0ccc43aa6e57f9dadf0660e9d1d4e27e0979ee43a407d454ae"
    }
   ],
   "runningBuild": [
    {
     "id": "runtime"
    }
   ],
   "rollback": [
    {
     "id": "exercise"
    }
   ],
   "privacyReview": [
    {
     "id": "deletion",
     "topic": "deletion"
    },
    {
     "id": "retention",
     "topic": "retention"
    }
   ],
   "rightsReview": [
    {
     "id": "rights",
     "topic": "rights"
    },
    {
     "id": "age",
     "topic": "age"
    },
    {
     "id": "safety",
     "topic": "safety"
    },
    {
     "id": "support",
     "topic": "support"
    }
   ]
  }
 },
 "artifacts": [
  {
   "id": "art-tx",
   "kind": "trace",
   "path": "traces/tx.json",
   "sha256": null
  },
  {
   "id": "art-restore",
   "kind": "trace",
   "path": "traces/restore.json",
   "sha256": null
  },
  {
   "id": "art-authz",
   "kind": "trace",
   "path": "traces/authz.json",
   "sha256": null
  },
  {
   "id": "art-replay",
   "kind": "trace",
   "path": "traces/replay.json",
   "sha256": null
  },
  {
   "id": "art-storage",
   "kind": "trace",
   "path": "traces/storage.json",
   "sha256": null
  },
  {
   "id": "art-recovery",
   "kind": "trace",
   "path": "traces/recovery.json",
   "sha256": null
  },
  {
   "id": "art-live",
   "kind": "config",
   "path": "config/live.json",
   "sha256": null
  },
  {
   "id": "art-ops",
   "kind": "trace",
   "path": "traces/ops.json",
   "sha256": null
  },
  {
   "id": "art-privacy",
   "kind": "static",
   "path": "static/privacy.json",
   "sha256": null
  },
  {
   "id": "art-rights",
   "kind": "static",
   "path": "static/rights.json",
   "sha256": null
  },
  {
   "id": "art-storePolicy",
   "kind": "static",
   "path": "static/storePolicy.json",
   "sha256": null
  },
  {
   "id": "art-contestRules",
   "kind": "static",
   "path": "static/contestRules.json",
   "sha256": null
  },
  {
   "id": "sample-transactionOutcomes-failure",
   "kind": "trace",
   "path": "receipts/transactionOutcomes/failure.json",
   "sha256": null
  },
  {
   "id": "sample-transactionOutcomes-duplicate",
   "kind": "trace",
   "path": "receipts/transactionOutcomes/duplicate.json",
   "sha256": null
  },
  {
   "id": "sample-transactionOutcomes-reorder",
   "kind": "trace",
   "path": "receipts/transactionOutcomes/reorder.json",
   "sha256": null
  },
  {
   "id": "sample-storageOutcomes-storage-failure",
   "kind": "trace",
   "path": "receipts/storageOutcomes/storage-failure.json",
   "sha256": null
  },
  {
   "id": "sample-storageOutcomes-corrupted",
   "kind": "trace",
   "path": "receipts/storageOutcomes/corrupted.json",
   "sha256": null
  },
  {
   "id": "sample-storageOutcomes-migration",
   "kind": "trace",
   "path": "receipts/storageOutcomes/migration.json",
   "sha256": null
  },
  {
   "id": "sample-storageOutcomes-memory-fallback",
   "kind": "trace",
   "path": "receipts/storageOutcomes/memory-fallback.json",
   "sha256": null
  },
  {
   "id": "sample-recoveryOutcomes-crash",
   "kind": "trace",
   "path": "receipts/recoveryOutcomes/crash.json",
   "sha256": null
  },
  {
   "id": "sample-recoveryOutcomes-concurrent-clients",
   "kind": "trace",
   "path": "receipts/recoveryOutcomes/concurrent-clients.json",
   "sha256": null
  },
  {
   "id": "sample-recoveryOutcomes-deploy",
   "kind": "trace",
   "path": "receipts/recoveryOutcomes/deploy.json",
   "sha256": null
  },
  {
   "id": "sample-runningBuild-runtime",
   "kind": "config",
   "path": "receipts/runningBuild/runtime.json",
   "sha256": null
  },
  {
   "id": "sample-rollback-exercise",
   "kind": "trace",
   "path": "receipts/rollback/exercise.json",
   "sha256": null
  },
  {
   "id": "sample-privacyReview-deletion",
   "kind": "static",
   "path": "receipts/privacyReview/deletion.json",
   "sha256": null
  },
  {
   "id": "sample-privacyReview-retention",
   "kind": "static",
   "path": "receipts/privacyReview/retention.json",
   "sha256": null
  },
  {
   "id": "sample-rightsReview-rights",
   "kind": "static",
   "path": "receipts/rightsReview/rights.json",
   "sha256": null
  },
  {
   "id": "sample-rightsReview-age",
   "kind": "static",
   "path": "receipts/rightsReview/age.json",
   "sha256": null
  },
  {
   "id": "sample-rightsReview-safety",
   "kind": "static",
   "path": "receipts/rightsReview/safety.json",
   "sha256": null
  },
  {
   "id": "sample-rightsReview-support",
   "kind": "static",
   "path": "receipts/rightsReview/support.json",
   "sha256": null
  },
  {
   "id": "tx-failure-before",
   "kind": "trace",
   "path": "traces/tx-failure-before.json",
   "sha256": null
  },
  {
   "id": "tx-failure-after",
   "kind": "trace",
   "path": "traces/tx-failure-after.json",
   "sha256": null
  },
  {
   "id": "tx-duplicate-before",
   "kind": "trace",
   "path": "traces/tx-duplicate-before.json",
   "sha256": null
  },
  {
   "id": "tx-duplicate-after",
   "kind": "trace",
   "path": "traces/tx-duplicate-after.json",
   "sha256": null
  },
  {
   "id": "tx-reorder-before",
   "kind": "trace",
   "path": "traces/tx-reorder-before.json",
   "sha256": null
  },
  {
   "id": "tx-reorder-after",
   "kind": "trace",
   "path": "traces/tx-reorder-after.json",
   "sha256": null
  },
  {
   "id": "sample-transactionOutcomes-forged-receipt",
   "kind": "trace",
   "path": "receipts/transactionOutcomes/forged-receipt.json",
   "sha256": null
  },
  {
   "id": "tx-forged-receipt-before",
   "kind": "trace",
   "path": "traces/tx-forged-receipt-before.json",
   "sha256": null
  },
  {
   "id": "tx-forged-receipt-after",
   "kind": "trace",
   "path": "traces/tx-forged-receipt-after.json",
   "sha256": null
  }
 ],
 "metrics": {
  "tx": {
   "artifact": "art-tx",
   "isolated": true,
   "injectedCases": [
    "failure",
    "duplicate",
    "reorder",
    "forged-receipt"
   ],
   "lostPaid": 0,
   "duplicatedPaid": 0
  },
  "restore": {
   "artifact": "art-restore",
   "restored": 6,
   "expected": 6,
   "lostOnRestore": 0,
   "displayVsAuthoritativeMismatch": 0
  },
  "authz": {
   "artifact": "art-authz",
   "forbiddenTransitionsAttempted": 14,
   "forbiddenTransitionsSucceeded": 0,
   "crossAccountReadsAttempted": 6,
   "crossAccountReads": 0
  },
  "replay": {
   "artifact": "art-replay",
   "replaysAttempted": 10,
   "replaysAccepted": 0,
   "burstSent": 180,
   "burstAcceptedPerMinute": 120
  },
  "storage": {
   "artifact": "art-storage",
   "cases": [
    "storage-failure",
    "corrupted",
    "migration",
    "memory-fallback"
   ],
   "stateLost": 0
  },
  "recovery": {
   "artifact": "art-recovery",
   "cases": [
    "crash",
    "concurrent-clients",
    "deploy"
   ],
   "unrecovered": 0
  },
  "live": {
   "artifact": "art-live",
   "liveShaRecorded": true,
   "liveBehindRecorded": true,
   "runningConfigRecorded": true,
   "measuredCases": 1
  },
  "ops": {
   "artifact": "art-ops",
   "healthSignals": true,
   "incidentDrill": true,
   "detectMinutes": 4,
   "restoreMinutes": 18,
   "rollbackExercised": true,
   "measuredCases": 1
  },
  "privacy": {
   "artifact": "art-privacy",
   "dataHandlingDoc": true,
   "retentionDoc": true,
   "measuredCases": 1
  },
  "rights": {
   "artifact": "art-rights",
   "rightsInventory": true,
   "qualifiedReviewRecorded": true,
   "agentLegalSignoff": false,
   "measuredCases": 1
  },
  "storePolicy": {
   "artifact": "art-storePolicy",
   "platforms": [
    "web"
   ],
   "checked": [
    "web"
   ],
   "disclosuresPresent": true
  },
  "contestRules": {
   "artifact": "art-contestRules",
   "rulesPublished": true,
   "eligibilityStated": true,
   "judgingDisclosed": true,
   "qualifiedReviewRecorded": true,
   "measuredCases": 1
  }
 },
 "receipts": {
  "transactionOutcomes": [
   {
    "id": "failure",
    "liveSha": "example-live-sha",
    "artifact": "sample-transactionOutcomes-failure",
    "scenario": "failure",
    "isolated": true,
    "lostPaid": 0,
    "duplicatedPaid": 0,
    "before": "tx-failure-before",
    "after": "tx-failure-after"
   },
   {
    "id": "duplicate",
    "liveSha": "example-live-sha",
    "artifact": "sample-transactionOutcomes-duplicate",
    "scenario": "duplicate",
    "isolated": true,
    "lostPaid": 0,
    "duplicatedPaid": 0,
    "before": "tx-duplicate-before",
    "after": "tx-duplicate-after"
   },
   {
    "id": "reorder",
    "liveSha": "example-live-sha",
    "artifact": "sample-transactionOutcomes-reorder",
    "scenario": "reorder",
    "isolated": true,
    "lostPaid": 0,
    "duplicatedPaid": 0,
    "before": "tx-reorder-before",
    "after": "tx-reorder-after"
   },
   {
    "id": "forged-receipt",
    "liveSha": "example-live-sha",
    "artifact": "sample-transactionOutcomes-forged-receipt",
    "scenario": "forged-receipt",
    "isolated": true,
    "lostPaid": 0,
    "duplicatedPaid": 0,
    "before": "tx-forged-receipt-before",
    "after": "tx-forged-receipt-after"
   }
  ],
  "storageOutcomes": [
   {
    "id": "storage-failure",
    "liveSha": "example-live-sha",
    "artifact": "sample-storageOutcomes-storage-failure",
    "scenario": "storage-failure",
    "expected": "d47b53ef49172e39e02ff6427a532d10bc7e77d85b60cbb01972896a3fc02bdd",
    "recovered": "d47b53ef49172e39e02ff6427a532d10bc7e77d85b60cbb01972896a3fc02bdd",
    "stateLost": 0
   },
   {
    "id": "corrupted",
    "liveSha": "example-live-sha",
    "artifact": "sample-storageOutcomes-corrupted",
    "scenario": "corrupted",
    "expected": "3dbb3963d11aa418de8b61f846c3dbd5af43b40d252842adb823f90936fe6920",
    "recovered": "3dbb3963d11aa418de8b61f846c3dbd5af43b40d252842adb823f90936fe6920",
    "stateLost": 0
   },
   {
    "id": "migration",
    "liveSha": "example-live-sha",
    "artifact": "sample-storageOutcomes-migration",
    "scenario": "migration",
    "expected": "8a6cead4385ed4394247b71692fb729b0563f8e1bd4818a8c6c82940e9e099ba",
    "recovered": "8a6cead4385ed4394247b71692fb729b0563f8e1bd4818a8c6c82940e9e099ba",
    "stateLost": 0
   },
   {
    "id": "memory-fallback",
    "liveSha": "example-live-sha",
    "artifact": "sample-storageOutcomes-memory-fallback",
    "scenario": "memory-fallback",
    "expected": "007cec0fae4ac618f7244b9ead90bfd18cef943278c45b842c323c7ec3ac1315",
    "recovered": "007cec0fae4ac618f7244b9ead90bfd18cef943278c45b842c323c7ec3ac1315",
    "stateLost": 0
   }
  ],
  "recoveryOutcomes": [
   {
    "id": "crash",
    "liveSha": "example-live-sha",
    "artifact": "sample-recoveryOutcomes-crash",
    "scenario": "crash",
    "expected": "cdb2e0d0f873ce5326e87cf7dec48de8da3043cfc950a7eba05a059150e873f5",
    "recovered": "cdb2e0d0f873ce5326e87cf7dec48de8da3043cfc950a7eba05a059150e873f5",
    "stateLost": 0
   },
   {
    "id": "concurrent-clients",
    "liveSha": "example-live-sha",
    "artifact": "sample-recoveryOutcomes-concurrent-clients",
    "scenario": "concurrent-clients",
    "expected": "e35864cf3e96157268712873f1be5c62f007f683c8b27c71f24216d4d09908f3",
    "recovered": "e35864cf3e96157268712873f1be5c62f007f683c8b27c71f24216d4d09908f3",
    "stateLost": 0
   },
   {
    "id": "deploy",
    "liveSha": "example-live-sha",
    "artifact": "sample-recoveryOutcomes-deploy",
    "scenario": "deploy",
    "expected": "b7bd55c11b781b0ccc43aa6e57f9dadf0660e9d1d4e27e0979ee43a407d454ae",
    "recovered": "b7bd55c11b781b0ccc43aa6e57f9dadf0660e9d1d4e27e0979ee43a407d454ae",
    "stateLost": 0
   }
  ],
  "runningBuild": [
   {
    "id": "runtime",
    "liveSha": "example-live-sha",
    "artifact": "sample-runningBuild-runtime",
    "source": "example-git-sha",
    "running": "example-live-sha",
    "configuration": "9b3002ceef661b196c908612edce8972fbff7126deb6e9ffc3d6f94ef557fb6c"
   }
  ],
  "rollback": [
   {
    "id": "exercise",
    "liveSha": "example-live-sha",
    "artifact": "sample-rollback-exercise",
    "target": "previous-build",
    "restored": "previous-build",
    "isolated": true,
    "ownerRole": "service-owner"
   }
  ],
  "privacyReview": [
   {
    "id": "deletion",
    "liveSha": "example-live-sha",
    "artifact": "sample-privacyReview-deletion",
    "topic": "deletion",
    "reviewer": "qualified-review-role",
    "reviewedRecord": "art-privacy",
    "accepted": true
   },
   {
    "id": "retention",
    "liveSha": "example-live-sha",
    "artifact": "sample-privacyReview-retention",
    "topic": "retention",
    "reviewer": "qualified-review-role",
    "reviewedRecord": "art-privacy",
    "accepted": true
   }
  ],
  "rightsReview": [
   {
    "id": "rights",
    "liveSha": "example-live-sha",
    "artifact": "sample-rightsReview-rights",
    "topic": "rights",
    "reviewer": "qualified-review-role",
    "reviewedRecord": "art-rights",
    "accepted": true
   },
   {
    "id": "age",
    "liveSha": "example-live-sha",
    "artifact": "sample-rightsReview-age",
    "topic": "age",
    "reviewer": "qualified-review-role",
    "reviewedRecord": "art-rights",
    "accepted": true
   },
   {
    "id": "safety",
    "liveSha": "example-live-sha",
    "artifact": "sample-rightsReview-safety",
    "topic": "safety",
    "reviewer": "qualified-review-role",
    "reviewedRecord": "art-rights",
    "accepted": true
   },
   {
    "id": "support",
    "liveSha": "example-live-sha",
    "artifact": "sample-rightsReview-support",
    "topic": "support",
    "reviewer": "qualified-review-role",
    "reviewedRecord": "art-rights",
    "accepted": true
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
