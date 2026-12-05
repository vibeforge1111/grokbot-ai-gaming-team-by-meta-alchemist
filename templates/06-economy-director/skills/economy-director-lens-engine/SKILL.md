---
name: economy-director-lens-engine
description: "Use before the first grade: write the Game Economy Director engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Economy Director: lens engine

A full copy of the kit already has these seven files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `economy-director-lens-engine-part-2` and `economy-director-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the seven files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Game Economy Director lens 1.5.0 for rubric gbf-06-game-economy-director v1.8.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.5.0","intakeCheck":"engine/check-intake.mjs","rubric":{"id":"gbf-06-game-economy-director","version":"1.8.0","hash":"sha256:50dd583143c593824e0f05bbe335461ebfa4495e7554cce66e15c22ddba11cbd","sampleFields":{"timeToDefeat":["perAttackP50S"],"multiAttacker":["examples"],"randomRewards":["drops"],"reachability":["requiredPaths"],"progression":["assumptionsStated"],"storage":["pathACounts"],"rewards":["retriesSimulated","duplicateGrantsByPath"],"freeVsPaid":["paidItemsPerPeriod"],"payments":["failurePathTests"],"balance":["operations"],"flow":["sinkToSourceRatio"],"storePricing":["items"],"paidEdge":["paidOfferItems","reviewedItems"]},"releaseBlockers":[{"id":"failed-payment-grant","line":"entitlement-consistency:1","evidence":"trace","reason":"A failed payment granted an item.","condition":["payments.failedPaymentGrants","==",0,"zero"],"fixture":{"metrics.payments.failedPaymentGrants":1}},{"id":"duplicate-payment-grant","line":"entitlement-consistency:1","evidence":"trace","reason":"A duplicate payment granted an item twice.","condition":["payments.duplicatePaymentGrants","==",0,"zero"],"fixture":{"metrics.payments.duplicatePaymentGrants":1}},{"id":"paid-item-lost","line":"entitlement-consistency:1","evidence":"trace","reason":"A paid item was lost after payment.","condition":["payments.lostItems","==",0,"zero"],"fixture":{"metrics.payments.lostItems":1}}],"lines":[{"id":"combat-balance:1","weight":10,"passAt":3,"evidence":"trace","name":"Time to defeat a target (only with combat)","level4":"Per-attack time-to-defeat distributions simulated from the build's definitions, labelled simulated, inside timeToDefeatBandS and checked against recorded fights within maxModelDeltaS.","level0":"Time to defeat is not labelled as simulated from the build's definitions."},{"receipts":[{"name":"modelInputs","description":"Link the versioned build configuration and an independently recorded timing trace. Export effective post-rounding damage and timestamps for each staggered contribution.","fields":{"config":"artifact:config","timingTrace":"artifact:trace","seed":"text","rounding":"text","cadence":"text","reload":"text","routing":"text"},"tests":[["routing","==","case.routing",1]]}],"id":"combat-balance:2","weight":10,"passAt":3,"evidence":"static","name":"Multi-attacker damage follows the build's rules","level4":"Multi-attacker examples follow the implemented cadence and hit model within maxMultiAttackerErrS, and all approved modelInputs cases pass on the reviewed build.","level0":"Multi-attacker damage deviates from the build's combat model by more than maxMultiAttackerErrS (for example an unimplemented damping factor)."},{"id":"loot-access:1","weight":10,"passAt":3,"evidence":"static","name":"Random reward rates reported with intervals and checked against configured odds","level4":"Reward rates are reported with 95 percent probability intervals whose relative width stays within maxRewardRelativeWidth and whose Bonferroni-adjusted interval [adjustedLow, adjustedHigh] contains randomRewards.configuredRate.","level0":"Random reward rates are claimed without 95 percent probability intervals."},{"id":"loot-access:2","weight":10,"passAt":3,"evidence":"trace","name":"No unreachable required path","level4":"Every required progression path is reachable (reachability.unreachable is 0).","level0":"At least one required progression path is unreachable."},{"receipts":[{"name":"simulationRun","description":"Save the seeded cohort, action schedule, horizon and model inputs with replicate count and the 95 percent confidence interval of the median completion time (lowDays, estimateDays, highDays).","fields":{"cohort":"text","seed":"text","horizon":"positive","repetitions":"positive","config":"artifact:config","lowDays":"number","estimateDays":"number","highDays":"number"},"tests":[["lowDays","<=","row.estimateDays",1],["highDays",">=","row.estimateDays",1],["estimateDays","==","pack.metrics.progression.stepDaysEstimate",1],["highDays","<=","row.horizon",1],["repetitions",">=","profile.minSimulationRuns",2]]}],"id":"progression:1","weight":10,"passAt":3,"evidence":"static","name":"Progression timing and source-sink flow stay inside targets","level4":"Estimates state at least minAssumptions sourced assumptions (name, value, source) with at least one measured, stay within maxProgressStepDays, flow.sinkToSourceRatio stays inside sinkToSourceBand, and every approved simulationRun receipt passes with at least minSimulationRuns runs.","level0":"Completion time estimate states fewer sourced assumptions (each with name, value and source) than profile minAssumptions."},{"receipts":[{"name":"storageReplay","description":"Replay the same seeded operation sequence using each approved storage path and compare authoritative terminal state.","fields":{"path":"text","seed":"text","operationDigest":"sha256","stateDigest":"sha256"},"tests":[["path","==","case.path",1],["seed","==","case.seed",1],["operationDigest","==","case.operationDigest",1],["stateDigest","==","case.stateDigest",1]]}],"id":"progression:2","weight":10,"passAt":3,"evidence":"trace","name":"Progress consistency across save paths","level4":"Each supported save path counts progress identically, and all approved storageReplay cases pass on the reviewed build.","level0":"Save paths record different progress counts for the same seeded run."},{"id":"reward-fairness:1","weight":10,"passAt":3,"evidence":"trace","name":"Idempotent reward counting","level4":"Reward counting stays idempotent (zero duplicate grants) across all profile savePaths supported save paths and at least minRetries retries.","level0":"A retried reward claim double-counted a reward on at least one save path."},{"id":"reward-fairness:2","weight":10,"passAt":3,"evidence":"static","name":"Free and paid paths compared (only if the game sells something)","level4":"Free and paid paths are compared with stated assumptions, and the free share meets or exceeds minFreeShareOfPaid.","level0":"Paid advantage is claimed or denied without stated play and period assumptions."},{"receipts":[{"name":"entitlementDrills","description":"Use owner-run isolated cases. Compare authoritative state with expected post-retry and post-rollback quantities; record discrepancy = |observed - expected| (any non-zero discrepancy blocks release).","fields":{"isolated":"bool","expected":"count","observed":"count","discrepancy":"count","snapshot":"artifact:trace"},"derive":{"absDelta":["absdiff","observed","expected"]},"tests":[["isolated","==",true,1],["observed","==","row.expected",0],["discrepancy","==","row.absDelta",0],["discrepancy","==",0,0]],"blockOn":["discrepancy"],"blockReason":"An isolated entitlement drill observed a different quantity than expected (failed/duplicate payment grant or lost paid item)."}],"id":"entitlement-consistency:1","weight":10,"passAt":3,"evidence":"trace","name":"Payment safety fails closed","level4":"At least minFailurePathTests isolated sandbox failure-path drills prove failed, duplicate and rolled-back payments never grant or lose an item.","level0":"A failed or duplicate payment granted an item, a paid item was lost, or an isolated entitlement drill disagreed with the expected quantity (blocks release)."},{"id":"entitlement-consistency:2","weight":10,"passAt":3,"evidence":"trace","name":"Displayed vs authoritative balance","level4":"Displayed balances match authoritative saved or server state across at least minBalanceOperations earn or spend operations.","level0":"Displayed player balance diverged from authoritative saved or server state."}],"profiles":{"no-combat":{"reason":"The game has no combat; its 20 points are shared over the other lines. Select only after the owner approves it, before scoring.","weights":{"combat-balance:1":0,"combat-balance:2":0,"loot-access:1":12.5,"loot-access:2":12.5,"progression:1":12.5,"progression:2":12.5,"reward-fairness:1":12.5,"reward-fairness:2":12.5,"entitlement-consistency:1":12.5,"entitlement-consistency:2":12.5}},"no-store":{"reason":"The game sells nothing (no paid items, currency or access). Select only after the owner approves it, before scoring.","weights":{"reward-fairness:1":20,"reward-fairness:2":0,"entitlement-consistency:1":0,"entitlement-consistency:2":20}},"no-random-rewards":{"reason":"The game has no random reward tables (no drops, chests or packs). Select only after the owner approves it, before scoring.","weights":{"loot-access:1":0,"loot-access:2":20}},"single-save-path":{"reason":"The game uses one save path (for example local only or server only). Select only after the owner approves it, before scoring.","weights":{"progression:1":20,"progression:2":0}}}},"lines":{"combat-balance:1":{"kind":"computed","why":"time to defeat per attack inside the band, simulated data labelled and checked against recorded fights","conds":[["min(timeToDefeat.perAttackP50S)",">",0,"u"],["timeToDefeat.simVsRecordedMaxDeltaS",">=",0,"u"],["timeToDefeat.labelledSimulated","true",null,"zero"],["min(timeToDefeat.perAttackP50S)",">=","P.timeToDefeatBandS.0","h"],["max(timeToDefeat.perAttackP50S)","<=","P.timeToDefeatBandS.1","h"],["timeToDefeat.simVsRecordedMaxDeltaS","<=","P.maxModelDeltaS","4"]],"neg":[{"metrics.timeToDefeat.labelledSimulated":false},{"metrics.timeToDefeat.perAttackP50S":[0.4,2.6,3.4,4.1]},{"metrics.timeToDefeat.perAttackP50S":[1.8,2.6,3.4,9.1]}],"cases":[{"id":"combat-balance:1#nonpos-ttk","expect":"U","set":{"metrics.timeToDefeat.perAttackP50S":[0,2.6,3.4,4.1]}},{"id":"combat-balance:1#neg-delta","expect":"U","set":{"metrics.timeToDefeat.simVsRecordedMaxDeltaS":-0.1}},{"id":"combat-balance:1#sim-delta-cap","expect":3,"set":{"metrics.timeToDefeat.simVsRecordedMaxDeltaS":0.9}}]},"combat-balance:2":{"kind":"computed","why":"multi-attacker examples follow the implemented cadence and hit model","conds":[["multiAttackerMaxErr(multiAttacker.examples,P.combatModel)","<=","P.maxMultiAttackerErrS","zero"]],"neg":[{"metrics.multiAttacker.examples":[{"hp":100,"damage":20,"attackers":2,"intervalS":0.5,"reportedTtkS":0.6,"model":"simultaneous"}]}],"cases":[{"id":"staggered-damped-passes","expect":4,"set":{"profile.combatModel":"event-ledger","metrics.multiAttacker.examples":[{"model":"event-ledger","hp":10,"events":[{"timeS":0,"applied":4},{"timeS":0.7,"applied":3},{"timeS":1.8,"applied":3}],"reportedTtkS":1.8}]}},{"id":"staggered-disagrees","expect":"fail","set":{"profile.combatModel":"event-ledger","metrics.multiAttacker.examples":[{"model":"event-ledger","hp":10,"events":[{"timeS":0,"applied":4},{"timeS":0.7,"applied":3},{"timeS":1.8,"applied":3}],"reportedTtkS":0.7}]}},{"id":"modelInputs#wrong-routing","expect":1,"set":{"receipts.modelInputs.0.routing":"wrong-route"}}]},"loot-access:1":{"kind":"computed","why":"random reward rates reported with tight 95 percent Wilson probability intervals (width relative to configuredRate) whose Bonferroni-adjusted interval contains the configured odds","conds":[["randomRewards.configuredRate",">",0,"u"],["randomRewards.configuredRate","<=",1,"u"],["randomRewards.tiersChecked",">=",1,"u"],["randomRewards.adjustedLow",">=",0,"u"],["randomRewards.adjustedHigh","<=",1,"u"],["randomRewards.adjustedLow","<=","wilsonLow(randomRewards.rare,randomRewards.drops)","u"],["diff(randomRewards.adjustedHigh,wilsonLow(randomRewards.rare,randomRewards.drops))",">=","wilsonWidth(randomRewards.rare,randomRewards.drops)","u"],["randomRewards.intervalsReported","true",null,"zero"],["randomRewards.configuredRate",">=","randomRewards.adjustedLow","h"],["randomRewards.configuredRate","<=","randomRewards.adjustedHigh","h"],["ratio(wilsonWidth(randomRewards.rare,randomRewards.drops),randomRewards.configuredRate)","<=","P.maxRewardRelativeWidth","d"]],"neg":[{"metrics.randomRewards.intervalsReported":false},{"metrics.randomRewards.configuredRate":0.03},{"metrics.randomRewards.configuredRate":0.08},{"metrics.randomRewards.drops":400,"metrics.randomRewards.rare":20,"metrics.randomRewards.adjustedLow":0.032597,"metrics.randomRewards.adjustedHigh":0.075965}],"cases":[{"id":"loot-access:1#neg-rare","expect":"U","set":{"metrics.randomRewards.rare":-1}},{"id":"loot-access:1#rare-over-drops","expect":"U","set":{"metrics.randomRewards.rare":25000}},{"id":"loot-access:1#rate-nonpos","expect":"U","set":{"metrics.randomRewards.configuredRate":-0.05}},{"id":"loot-access:1#rate-over-one","expect":"U","set":{"metrics.randomRewards.configuredRate":1.2}},{"id":"loot-access:1#tiers-nonpos","expect":"U","set":{"metrics.randomRewards.tiersChecked":0}},{"id":"loot-access:1#neg-adj-low","expect":"U","set":{"metrics.randomRewards.adjustedLow":-0.01}},{"id":"loot-access:1#adj-high-over-one","expect":"U","set":{"metrics.randomRewards.adjustedHigh":1.05}},{"id":"loot-access:1#adj-low-too-tight","expect":"U","set":{"metrics.randomRewards.adjustedLow":0.049}},{"id":"loot-access:1#adj-high-too-tight","expect":"U","set":{"metrics.randomRewards.adjustedHigh":0.051}},{"id":"loot-access:1#zero-drops-fails","expect":1,"set":{"metrics.randomRewards.rare":0,"metrics.randomRewards.drops":1000,"metrics.randomRewards.adjustedLow":0,"metrics.randomRewards.adjustedHigh":0.003827}}]},"loot-access:2":{"kind":"computed","why":"no required progression path unreachable","conds":[["reachability.unreachable",">=",0,"u"],["reachability.unreachable","==",0,"zero"]],"miss":"reachability.unreachable","neg":[{"metrics.reachability.unreachable":1}],"cases":[{"id":"loot-access:2#neg-unreachable","expect":"U","set":{"metrics.reachability.unreachable":-1}}]},"progression:1":{"kind":"computed","why":"progression step estimate states sourced assumptions (name, value, source) with at least one measured, meets target days, balances source-sink flow and passes simulationRun receipts","conds":[["progression.stepDaysEstimate",">",0,"u"],["min(flow.sinkToSourceRatio)",">=",0,"u"],["progression.measuredAssumptions",">=",0,"u"],["progression.measuredAssumptions","<=","len(progression.assumptionsStated)","u"],["countWhere(progression.assumptionsStated,\"name\")",">=","P.minAssumptions","zero"],["countWhere(progression.assumptionsStated,\"value\")",">=","P.minAssumptions","zero"],["countWhere(progression.assumptionsStated,\"source\")",">=","P.minAssumptions","zero"],["progression.stepDaysEstimate","<=","P.maxProgressStepDays","d"],["min(flow.sinkToSourceRatio)",">=","P.sinkToSourceBand.0","d"],["max(flow.sinkToSourceRatio)","<=","P.sinkToSourceBand.1","d"],["progression.measuredAssumptions",">=",1,"4"]],"neg":[{"metrics.progression.assumptionsStated":[{"value":"25 min/day","source":"measured"},{"value":"72%","source":"assumed"}]},{"metrics.progression.assumptionsStated":[{"name":"daily-minutes","source":"measured"},{"name":"success-rate","source":"assumed"}]},{"metrics.progression.assumptionsStated":[{"name":"daily-minutes","value":"25 min/day"},{"name":"success-rate","value":"72%"}]},{"metrics.progression.stepDaysEstimate":60,"receipts.simulationRun.0.estimateDays":60,"receipts.simulationRun.0.highDays":60},{"metrics.flow.sinkToSourceRatio":[0.25,0.88,0.92]},{"metrics.flow.sinkToSourceRatio":[0.85,0.92,1.45]}],"areas":["progression-analytics","sources-and-sinks"],"cases":[{"id":"progression:1#nonpos-days","expect":"U","set":{"metrics.progression.stepDaysEstimate":0}},{"id":"progression:1#neg-flow","expect":"U","set":{"metrics.flow.sinkToSourceRatio":[-0.2,0.9]}},{"id":"progression:1#unsourced-labels-zero","expect":0,"set":{"metrics.progression.assumptionsStated":["daily-minutes","success-rate"]}},{"id":"simulationRun#low-over-estimate","expect":1,"set":{"receipts.simulationRun.0.lowDays":30}},{"id":"simulationRun#inverted-interval","expect":1,"set":{"receipts.simulationRun.0.highDays":12}},{"id":"simulationRun#estimate-disagrees-metric","expect":1,"set":{"receipts.simulationRun.0.estimateDays":25}},{"id":"simulationRun#high-over-horizon","expect":1,"set":{"receipts.simulationRun.0.highDays":70}},{"id":"simulationRun#over-budget","expect":2,"set":{"metrics.progression.stepDaysEstimate":50,"receipts.simulationRun.0.estimateDays":50,"receipts.simulationRun.0.highDays":55}},{"id":"simulationRun#too-few-runs","expect":2,"set":{"receipts.simulationRun.0.repetitions":1}},{"id":"progression:1#neg-measured-assumptions","expect":"U","set":{"metrics.progression.measuredAssumptions":-1}},{"id":"progression:1#measured-over-total","expect":"U","set":{"metrics.progression.measuredAssumptions":3}},{"id":"progression:1#all-assumed-cap","expect":3,"set":{"metrics.progression.measuredAssumptions":0}}]},"progression:2":{"kind":"computed","why":"every supported save path counts progress identically","conds":[["storage.pathACounts","==","storage.pathBCounts","zero"]],"neg":[{"metrics.storage.pathBCounts":[3,6,12]}],"cases":[{"id":"storageReplay#wrong-path","expect":1,"set":{"receipts.storageReplay.0.path":"other"}},{"id":"storageReplay#wrong-seed","expect":1,"set":{"receipts.storageReplay.0.seed":"wrong-seed"}},{"id":"storageReplay#wrong-op-digest","expect":1,"set":{"receipts.storageReplay.0.operationDigest":"0000000000000000000000000000000000000000000000000000000000000000"}},{"id":"storageReplay#state-loss","expect":1,"set":{"receipts.storageReplay.0.stateDigest":"3432edbfd674e72ffc914303d05a39152b6a0e01f812f08f5647db2e9ca4e8e3"}}]},"reward-fairness:1":{"kind":"computed","why":"idempotent reward counting on every supported save path under retry","conds":[["len(rewards.duplicateGrantsByPath)","==","P.savePaths","u"],["min(rewards.duplicateGrantsByPath)",">=",0,"u"],["rewards.retriesSimulated",">=","P.minRetries","d"],["max(rewards.duplicateGrantsByPath)","==",0,"zero"]],"neg":[{"metrics.rewards.retriesSimulated":4},{"metrics.rewards.duplicateGrantsByPath":[0,2]}],"cases":[{"id":"reward-fairness:1#savePaths-nonpositive","expect":"U","set":{"profile.savePaths":0}},{"id":"reward-fairness:1#missing-save-path-entry","expect":"U","set":{"metrics.rewards.duplicateGrantsByPath":[0]}},{"id":"reward-fairness:1#neg-dup","expect":"U","set":{"metrics.rewards.duplicateGrantsByPath":[-1,0]}},{"id":"reward-fairness:1#single-path-passes","expect":4,"set":{"profile.savePaths":1,"metrics.rewards.duplicateGrantsByPath":[0]}}],"areas":["reward-persistence"]},"reward-fairness:2":{"kind":"computed","why":"free and paid paths compared with stated assumptions","conds":[["freeVsPaid.freeItemsPerPeriod",">=",0,"u"],["freeVsPaid.assumptionsWritten","true",null,"zero"],["ratio(freeVsPaid.freeItemsPerPeriod,freeVsPaid.paidItemsPerPeriod)",">=","P.minFreeShareOfPaid","d"]],"neg":[{"metrics.freeVsPaid.assumptionsWritten":false},{"metrics.freeVsPaid.freeItemsPerPeriod":12}],"cases":[{"id":"reward-fairness:2#neg-free","expect":"U","set":{"metrics.freeVsPaid.freeItemsPerPeriod":-1}}]},"entitlement-consistency:1":{"kind":"computed","areas":["payments","payment-safety"],"why":"failure-path tests prove no grant or loss; fails closed without them","conds":[["payments.failedPaymentGrants",">=",0,"u"],["payments.duplicatePaymentGrants",">=",0,"u"],["payments.lostItems",">=",0,"u"],["payments.failurePathTests",">=","P.minFailurePathTests","h"],["payments.failedPaymentGrants","==",0,"zero"],["payments.duplicatePaymentGrants","==",0,"zero"],["payments.lostItems","==",0,"zero"]],"neg":[{"metrics.payments.failurePathTests":1},{"metrics.payments.failedPaymentGrants":1},{"metrics.payments.duplicatePaymentGrants":1},{"metrics.payments.lostItems":1}],"cases":[{"id":"entitlement-consistency:1#neg-failed","expect":"U","set":{"metrics.payments.failedPaymentGrants":-1}},{"id":"entitlement-consistency:1#neg-dup","expect":"U","set":{"metrics.payments.duplicatePaymentGrants":-1}},{"id":"entitlement-consistency:1#neg-lost","expect":"U","set":{"metrics.payments.lostItems":-1}},{"id":"entitlementDrills#not-isolated","expect":1,"set":{"receipts.entitlementDrills.0.isolated":false}},{"id":"entitlementDrills#excess-grant","expect":0,"set":{"receipts.entitlementDrills.0.observed":2}},{"id":"entitlementDrills/failed/discrepancy","expect":"BLOCKED","set":{"receipts.entitlementDrills.0.observed":1,"receipts.entitlementDrills.0.discrepancy":1}}]},"entitlement-consistency:2":{"kind":"computed","areas":["payments"],"why":"displayed balance equals authoritative saved or server state after every operation","conds":[["balance.mismatches",">=",0,"u"],["balance.operations",">=","P.minBalanceOperations","d"],["balance.mismatches","==",0,"zero"]],"neg":[{"metrics.balance.operations":5},{"metrics.balance.mismatches":3}],"cases":[{"id":"entitlement-consistency:2#neg-mismatches","expect":"U","set":{"metrics.balance.mismatches":-1}}]}},"checks":{"meta-diversity":{"areas":["meta-balance"],"why":"normalized choice entropy stays at or above the profile floor so no single choice dominates the meta","conds":[["meta.normalizedEntropy",">=",0,"u"],["meta.normalizedEntropy","<=",1,"u"],["meta.normalizedEntropy",">=","P.minChoiceEntropy","d"]],"miss":"meta","neg":[{"metrics.meta.normalizedEntropy":0.25}]},"store-pricing":{"areas":["store-pricing"],"why":"every store item priced from the regional price table, with price changes logged","conds":[["storePricing.pricedFromTable","==","storePricing.items"],["storePricing.priceChangesLogged","true",null]],"miss":"storePricing","neg":[{"metrics.storePricing.pricedFromTable":9},{"metrics.storePricing.priceChangesLogged":false}]},"paid-advantage":{"areas":["paid-advantage"],"why":"no paid or pass-only item changes a gameplay outcome players cannot reach for free","conds":[["paidEdge.paidPowerItems",">=",0,"u"],["paidEdge.paidPowerItems","==",0,"h"],["paidEdge.reviewedItems",">=","paidEdge.paidOfferItems"]],"miss":"paidEdge","neg":[{"metrics.paidEdge.paidPowerItems":2},{"metrics.paidEdge.reviewedItems":10}]}}};
cli(LENS, import.meta.url);
```

## engine/check-intake.mjs

This template's own intake checks. `engine/build-pack.mjs` runs them before it builds, and refuses to build without this file.

```js
#!/usr/bin/env node
// Intake verification for Game Economy Director. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Self-contained (no sibling imports) so skills-only installs run cleanly via engine/build-pack.mjs.
// Checks:
//  1. Plain-object JSON for profile.json, group files and case-receipts.json.
//  2. entitlementDrills rows: discrepancy === |observed - expected| (cannot zero discrepancy to hide a grant/loss).
//  3. progression.json: every assumption source is "measured" or "assumed", and measuredAssumptions matches the count.
//  4. randomRewards.json: adjustedLow/adjustedHigh match the exact Bonferroni Wilson interval for (rare, drops, tiersChecked);
//     when tiersChecked > 1 (or a drop-table file is present), verifies against the full drop-table tiers so tiers cannot be cherry-picked.
//  5. Cross-checks balance.json, rewards.json and simulationRun receipts against their JSON trace/log artifacts when present.
// Usage: node engine/check-intake.mjs <intake-folder>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const floor6 = (x) => Math.max(0, Math.floor(x * 1e6) / 1e6);
const ceil6 = (x) => Math.min(1, Math.ceil(x * 1e6) / 1e6);

function wilson(k, n, z = 1.96) {
  if (!Number.isSafeInteger(n) || n <= 0 || !Number.isSafeInteger(k) || k < 0 || k > n) return null;
  const p = k / n, d = 1 + (z * z) / n, c = (p + (z * z) / (2 * n)) / d;
  const h = (z / d) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, c - h), Math.min(1, c + h)];
}

function zForTwoSidedAlpha(alpha) {
  const p = alpha / 2;
  if (!(p > 0 && p < 0.5)) throw new Error("alpha must be in (0, 1)");
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  const pLow = 0.02425;
  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  const q = p - 0.5;
  const r = q * q;
  return -(((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

function selectWorstTier(tiers, maxRelWidth) {
  const z = tiers.length === 1 ? 1.96 : zForTwoSidedAlpha(0.05 / tiers.length);
  const results = [];
  for (const row of tiers) {
    if (!isPlainObject(row)) throw new Error("every tier row in drop table must be a JSON object");
    const name = String(row.tier || "").trim();
    if (!name) throw new Error("every tier row in drop table needs a non-empty tier name");
    const { configuredRate, rare, drops } = row;
    if (!Number.isFinite(configuredRate) || configuredRate <= 0 || configuredRate > 1) throw new Error(`drop table ${name}: configuredRate must be in (0, 1]`);
    if (!Number.isSafeInteger(drops) || drops <= 0) throw new Error(`drop table ${name}: drops must be a positive integer`);
    if (!Number.isSafeInteger(rare) || rare < 0 || rare > drops) throw new Error(`drop table ${name}: rare must be an integer in 0..drops`);
    const [low95, high95] = wilson(rare, drops, 1.96);
    const [lowAdj, highAdj] = wilson(rare, drops, z);
    const adjustedLow = floor6(lowAdj);
    const adjustedHigh = ceil6(highAdj);
    const relWidth = (high95 - low95) / configuredRate;
    const containsConfigured = configuredRate >= adjustedLow && configuredRate <= adjustedHigh;
    const widthOk = Number.isFinite(maxRelWidth) && maxRelWidth > 0 ? relWidth <= maxRelWidth : true;
    results.push({ tier: name, configuredRate, rare, drops, adjustedLow, adjustedHigh, relWidth, containsConfigured, widthOk, pass: containsConfigured && widthOk });
  }
  results.sort((a, b) => {
    if (a.containsConfigured !== b.containsConfigured) return a.containsConfigured ? 1 : -1;
    if (a.widthOk !== b.widthOk) return a.widthOk ? 1 : -1;
    if (!a.pass && !b.pass) return b.relWidth - a.relWidth;
    return a.configuredRate - b.configuredRate;
  });
  return results[0];
}

function readJsonObject(file, label, issues) {
  let parsed;
  try { parsed = JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { issues.push(`${label} is not valid JSON: ${err.message}`); return null; }
  if (!isPlainObject(parsed)) {
    issues.push(`${label} must be a JSON object`);
    return null;
  }
  return parsed;
}

function findArtifactJson(intakeDir, kindDir, artifactId) {
  if (typeof artifactId !== "string" || !artifactId.trim()) return null;
  const candidate = path.join(intakeDir, kindDir, `${artifactId}.json`);
  if (fs.existsSync(candidate)) return candidate;
  const subDir = path.join(intakeDir, kindDir);
  if (!fs.existsSync(subDir)) return null;
  for (const name of fs.readdirSync(subDir)) {
    if (name.endsWith(".json") && name.slice(0, -5) === artifactId) return path.join(subDir, name);
  }
  return null;
}

export function checkIntake(intakeDir) {
  const dir = path.resolve(intakeDir);
  const issues = [];
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    return { status: "FAIL", issues: [`intake folder not found: ${dir}`] };
  }
  const profilePath = path.join(dir, "profile.json");
  if (!fs.existsSync(profilePath)) {
    return { status: "FAIL", issues: ["profile.json is missing from the intake folder"] };
  }
  const profile = readJsonObject(profilePath, "profile.json", issues);
  if (!profile) return { status: "FAIL", issues };

  // 1. Validate case-receipts.json (entitlementDrills discrepancy consistency & simulationRun log consistency)
  const receiptsPath = path.join(dir, "case-receipts.json");
  if (fs.existsSync(receiptsPath)) {
    const receipts = readJsonObject(receiptsPath, "case-receipts.json", issues);
    if (receipts) {
      if (Array.isArray(receipts.entitlementDrills)) {
        for (const [i, row] of receipts.entitlementDrills.entries()) {
          if (!isPlainObject(row)) { issues.push(`case-receipts.json: entitlementDrills[${i}] must be a JSON object`); continue; }
          if (Number.isSafeInteger(row.expected) && row.expected >= 0 && Number.isSafeInteger(row.observed) && row.observed >= 0) {
            const absDelta = Math.abs(row.observed - row.expected);
            if (!Number.isSafeInteger(row.discrepancy) || row.discrepancy !== absDelta) {
              issues.push(`case-receipts.json: entitlementDrills[${i}] (${row.id ?? "unnamed"}) has discrepancy ${JSON.stringify(row.discrepancy)}, expected |observed - expected| = ${absDelta}`);
            }
          }
        }
      }
      if (Array.isArray(receipts.simulationRun)) {
        for (const [i, row] of receipts.simulationRun.entries()) {
          if (!isPlainObject(row)) { issues.push(`case-receipts.json: simulationRun[${i}] must be a JSON object`); continue; }
          const logFile = findArtifactJson(dir, "static", row.artifact);
          if (logFile) {
            const log = readJsonObject(logFile, `static/${path.basename(logFile)}`, issues);
            if (log) {
              if (typeof log.medianDays === "number" && typeof row.estimateDays === "number" && row.estimateDays !== log.medianDays) {
                issues.push(`case-receipts.json: simulationRun[${i}] estimateDays (${row.estimateDays}) disagrees with static/${path.basename(logFile)} medianDays (${log.medianDays})`);
              }
              if (isPlainObject(log.medianCi95)) {
                if (typeof log.medianCi95.lowDays === "number" && typeof row.lowDays === "number" && row.lowDays !== log.medianCi95.lowDays) {
                  issues.push(`case-receipts.json: simulationRun[${i}] lowDays (${row.lowDays}) disagrees with static/${path.basename(logFile)} medianCi95.lowDays (${log.medianCi95.lowDays})`);
                }
                if (typeof log.medianCi95.highDays === "number" && typeof row.highDays === "number" && row.highDays !== log.medianCi95.highDays) {
                  issues.push(`case-receipts.json: simulationRun[${i}] highDays (${row.highDays}) disagrees with static/${path.basename(logFile)} medianCi95.highDays (${log.medianCi95.highDays})`);
                }
              }
              if (Array.isArray(log.perRunCompletionDays) && typeof row.repetitions === "number" && row.repetitions !== log.perRunCompletionDays.length) {
                issues.push(`case-receipts.json: simulationRun[${i}] repetitions (${row.repetitions}) disagrees with static/${path.basename(logFile)} perRunCompletionDays length (${log.perRunCompletionDays.length})`);
              }
            }
          }
        }
      }
    }
  }

  // 2. Validate progression.json assumptionsStated and measuredAssumptions
  const progPath = path.join(dir, "progression.json");
  if (fs.existsSync(progPath)) {
    const prog = readJsonObject(progPath, "progression.json", issues);
    if (prog && Array.isArray(prog.assumptionsStated)) {
      let measuredCount = 0;
      for (const [i, item] of prog.assumptionsStated.entries()) {
        if (!isPlainObject(item)) {
          issues.push(`progression.json: assumptionsStated[${i}] must be an object with name, value and source`);
          continue;
        }
        if (item.source !== "measured" && item.source !== "assumed") {
          issues.push(`progression.json: assumptionsStated[${i}].source must be "measured" or "assumed", got ${JSON.stringify(item.source)}`);
        } else if (item.source === "measured") {
          measuredCount += 1;
        }
      }
      if (!Number.isSafeInteger(prog.measuredAssumptions) || prog.measuredAssumptions !== measuredCount) {
        issues.push(`progression.json: measuredAssumptions (${JSON.stringify(prog.measuredAssumptions)}) must equal the number of assumptions with source "measured" (${measuredCount})`);
      }
    }
  }

  // 3. Validate randomRewards.json Bonferroni adjusted bounds (and backing drop-table when multi-tier or present)
  const rrPath = path.join(dir, "randomRewards.json");
  if (fs.existsSync(rrPath)) {
    const rr = readJsonObject(rrPath, "randomRewards.json", issues);
    if (rr) {
      const { drops, rare, configuredRate, tiersChecked, adjustedLow, adjustedHigh } = rr;
      if (!Number.isSafeInteger(tiersChecked) || tiersChecked < 1) {
        issues.push(`randomRewards.json: tiersChecked must be a positive integer, got ${JSON.stringify(tiersChecked)}`);
      } else if (Number.isSafeInteger(drops) && drops > 0 && Number.isSafeInteger(rare) && rare >= 0 && rare <= drops) {
        const z = tiersChecked === 1 ? 1.96 : zForTwoSidedAlpha(0.05 / tiersChecked);
        const [low95, high95] = wilson(rare, drops, 1.96);
        const [lowAdj, highAdj] = wilson(rare, drops, z);
        const expLow = floor6(lowAdj);
        const expHigh = ceil6(highAdj);
        if (typeof adjustedLow !== "number" || !Number.isFinite(adjustedLow) || Math.abs(adjustedLow - expLow) > 1e-5 || adjustedLow > low95) {
          issues.push(`randomRewards.json: adjustedLow (${JSON.stringify(adjustedLow)}) does not match Bonferroni Wilson lower bound ${expLow} for ${rare}/${drops} across ${tiersChecked} tier(s)`);
        }
        if (typeof adjustedHigh !== "number" || !Number.isFinite(adjustedHigh) || Math.abs(adjustedHigh - expHigh) > 1e-5 || adjustedHigh < high95) {
          issues.push(`randomRewards.json: adjustedHigh (${JSON.stringify(adjustedHigh)}) does not match Bonferroni Wilson upper bound ${expHigh} for ${rare}/${drops} across ${tiersChecked} tier(s)`);
        }
        // Locate drop-table backing file if present (required when tiersChecked > 1)
        const candidates = [
          findArtifactJson(dir, "static", rr.artifact),
          path.join(dir, "static", "drop-table.json"),
          path.join(dir, "drop-table.json"),
        ].filter((p) => p && fs.existsSync(p));
        let dropTableFile = null;
        let dropTableTiers = null;
        for (const cand of candidates) {
          try {
            const parsed = JSON.parse(fs.readFileSync(cand, "utf8"));
            if (Array.isArray(parsed?.tiers) && parsed.tiers.length) {
              dropTableFile = cand;
              dropTableTiers = parsed.tiers;
              break;
            }
          } catch { /* reported below if needed */ }
        }
        if (tiersChecked > 1 && !dropTableTiers) {
          issues.push(`randomRewards.json: tiersChecked is ${tiersChecked}, which requires a backing drop-table JSON with a tiers array (for example static/drop-table.json cited as artifact)`);
        } else if (dropTableTiers) {
          if (dropTableTiers.length !== tiersChecked) {
            issues.push(`randomRewards.json: tiersChecked (${tiersChecked}) disagrees with ${path.relative(dir, dropTableFile)} tiers length (${dropTableTiers.length})`);
          } else {
            try {
              const worst = selectWorstTier(dropTableTiers, profile.maxRewardRelativeWidth);
              if (drops !== worst.drops || rare !== worst.rare || configuredRate !== worst.configuredRate) {
                issues.push(`randomRewards.json: must report worst/rarest tier "${worst.tier}" (${worst.rare}/${worst.drops} at ${worst.configuredRate}) from ${path.relative(dir, dropTableFile)}; re-run engine/check-odds.mjs`);
              }
            } catch (err) {
              issues.push(`${path.relative(dir, dropTableFile)}: ${err.message}`);
            }
          }
        }
      }
    }
  }

  // 4. Cross-check balance.json and rewards.json against their JSON trace files when present
  const balPath = path.join(dir, "balance.json");
  if (fs.existsSync(balPath)) {
    const bal = readJsonObject(balPath, "balance.json", issues);
    if (bal) {
      const traceFile = findArtifactJson(dir, "traces", bal.artifact);
      if (traceFile) {
        const trace = readJsonObject(traceFile, `traces/${path.basename(traceFile)}`, issues);
        if (trace) {
          if (typeof trace.operations === "number" && typeof bal.operations === "number" && bal.operations !== trace.operations) {
            issues.push(`balance.json: operations (${bal.operations}) disagrees with traces/${path.basename(traceFile)} (${trace.operations})`);
          }
          if (typeof trace.mismatches === "number" && typeof bal.mismatches === "number" && bal.mismatches !== trace.mismatches) {
            issues.push(`balance.json: mismatches (${bal.mismatches}) disagrees with traces/${path.basename(traceFile)} (${trace.mismatches})`);
          }
        }
      }
    }
  }

  const rewPath = path.join(dir, "rewards.json");
  if (fs.existsSync(rewPath)) {
    const rew = readJsonObject(rewPath, "rewards.json", issues);
    if (rew) {
      const traceFile = findArtifactJson(dir, "traces", rew.artifact);
      if (traceFile) {
        const trace = readJsonObject(traceFile, `traces/${path.basename(traceFile)}`, issues);
        if (trace) {
          if (typeof trace.retriesSimulated === "number" && typeof rew.retriesSimulated === "number" && rew.retriesSimulated !== trace.retriesSimulated) {
            issues.push(`rewards.json: retriesSimulated (${rew.retriesSimulated}) disagrees with traces/${path.basename(traceFile)} (${trace.retriesSimulated})`);
          }
          if (Array.isArray(trace.duplicateGrantsByPath) && Array.isArray(rew.duplicateGrantsByPath) && JSON.stringify(rew.duplicateGrantsByPath) !== JSON.stringify(trace.duplicateGrantsByPath)) {
            issues.push(`rewards.json: duplicateGrantsByPath (${JSON.stringify(rew.duplicateGrantsByPath)}) disagrees with traces/${path.basename(traceFile)} (${JSON.stringify(trace.duplicateGrantsByPath)})`);
          }
        }
      }
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const dir = process.argv[2];
  if (!dir || dir.startsWith("-")) {
    console.error("usage: node engine/check-intake.mjs <intake-folder>");
    process.exit(2);
  }
  const res = checkIntake(dir);
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.status === "PASS" ? 0 : 1);
}
```

## fixtures/good-pack.json (synthetic)

```json
{
 "packId": "example-06-pack",
 "status": "VALID",
 "gitSha": "example-git-sha",
 "liveSha": "example-live-sha",
 "synthetic": true,
 "note": "Synthetic worked example for engine tests and onboarding. Not a measurement of any game; replace every value with data from your own evidence pack.",
 "profile": {
  "timeToDefeatBandS": [
   1.2,
   6
  ],
  "maxMultiAttackerErrS": 0.05,
  "maxRewardRelativeWidth": 0.25,
  "maxProgressStepDays": 45,
  "minAssumptions": 2,
  "minRetries": 10,
  "minFreeShareOfPaid": 0.6,
  "minFailurePathTests": 3,
  "minBalanceOperations": 20,
  "sinkToSourceBand": [
   0.6,
   1.15
  ],
  "maxModelDeltaS": 0.5,
  "combatModel": "simultaneous",
  "cases": {
   "modelInputs": [
    {
     "id": "boundary",
     "routing": "approved-route"
    }
   ],
   "storageReplay": [
    {
     "id": "primary",
     "path": "primary",
     "seed": "sample-seed",
     "operationDigest": "74de07c4e919534b1b460e3465bb216ce0cc2bd458e42abaf0f22448da08d063",
     "stateDigest": "60e0b9b14540af0cbeb5255ac71b2f842c5130f748e3ae2358145d6d8d005c76"
    },
    {
     "id": "fallback",
     "path": "fallback",
     "seed": "sample-seed",
     "operationDigest": "74de07c4e919534b1b460e3465bb216ce0cc2bd458e42abaf0f22448da08d063",
     "stateDigest": "60e0b9b14540af0cbeb5255ac71b2f842c5130f748e3ae2358145d6d8d005c76"
    }
   ],
   "entitlementDrills": [
    {
     "id": "failed"
    },
    {
     "id": "duplicate"
    },
    {
     "id": "rollback"
    }
   ],
   "simulationRun": [
    {
     "id": "cohort"
    }
   ]
  },
  "minSimulationRuns": 30,
  "minChoiceEntropy": 0.6,
  "savePaths": 2
 },
 "artifacts": [
  {
   "id": "art-timeToDefeat",
   "kind": "trace",
   "path": "traces/timeToDefeat.json",
   "sha256": null
  },
  {
   "id": "art-multiAttacker",
   "kind": "static",
   "path": "static/multiAttacker.json",
   "sha256": null
  },
  {
   "id": "art-randomRewards",
   "kind": "static",
   "path": "static/randomRewards.json",
   "sha256": null
  },
  {
   "id": "art-reachability",
   "kind": "trace",
   "path": "traces/reachability.json",
   "sha256": null
  },
  {
   "id": "art-progression",
   "kind": "static",
   "path": "static/progression.json",
   "sha256": null
  },
  {
   "id": "art-storage",
   "kind": "trace",
   "path": "traces/storage.json",
   "sha256": null
  },
  {
   "id": "art-rewards",
   "kind": "trace",
   "path": "traces/rewards.json",
   "sha256": null
  },
  {
   "id": "art-freeVsPaid",
   "kind": "static",
   "path": "static/freeVsPaid.json",
   "sha256": null
  },
  {
   "id": "art-payments",
   "kind": "trace",
   "path": "traces/payments.json",
   "sha256": null
  },
  {
   "id": "art-balance",
   "kind": "trace",
   "path": "traces/balance.json",
   "sha256": null
  },
  {
   "id": "art-flow",
   "kind": "static",
   "path": "static/flow.json",
   "sha256": null
  },
  {
   "id": "art-storePricing",
   "kind": "static",
   "path": "static/storePricing.json",
   "sha256": null
  },
  {
   "id": "art-paidEdge",
   "kind": "static",
   "path": "static/paidEdge.json",
   "sha256": null
  },
  {
   "id": "sample-combat-config",
   "kind": "config",
   "path": "receipts/combat-config.json",
   "sha256": null
  },
  {
   "id": "sample-progression-config",
   "kind": "config",
   "path": "receipts/progression-config.json",
   "sha256": null
  },
  {
   "id": "sample-storageReplay-primary",
   "kind": "trace",
   "path": "receipts/storageReplay/primary.json",
   "sha256": null
  },
  {
   "id": "sample-storageReplay-fallback",
   "kind": "trace",
   "path": "receipts/storageReplay/fallback.json",
   "sha256": null
  },
  {
   "id": "sample-entitlementDrills-failed",
   "kind": "trace",
   "path": "receipts/entitlementDrills/failed.json",
   "sha256": null
  },
  {
   "id": "sample-entitlementDrills-duplicate",
   "kind": "trace",
   "path": "receipts/entitlementDrills/duplicate.json",
   "sha256": null
  },
  {
   "id": "sample-entitlementDrills-rollback",
   "kind": "trace",
   "path": "receipts/entitlementDrills/rollback.json",
   "sha256": null
  },
  {
   "id": "sample-simulationRun-cohort",
   "kind": "static",
   "path": "receipts/simulationRun/cohort.json",
   "sha256": null
  },
  {
   "id": "art-meta",
   "kind": "static",
   "path": "static/meta.json",
   "sha256": null
  }
 ],
 "metrics": {
  "timeToDefeat": {
   "artifact": "art-timeToDefeat",
   "label": "sim",
   "labelledSimulated": true,
   "perAttackP50S": [
    1.8,
    2.6,
    3.4,
    4.1
   ],
   "simVsRecordedMaxDeltaS": 0.2
  },
  "multiAttacker": {
   "artifact": "art-multiAttacker",
   "examples": [
    {
     "hp": 100,
     "damage": 20,
     "attackers": 2,
     "intervalS": 0.5,
     "reportedTtkS": 1,
     "model": "simultaneous"
    },
    {
     "hp": 150,
     "damage": 25,
     "attackers": 3,
     "intervalS": 0.4,
     "reportedTtkS": 0.4,
     "model": "simultaneous"
    }
   ]
  },
  "randomRewards": {
   "artifact": "art-randomRewards",
   "drops": 20000,
   "rare": 1000,
   "intervalsReported": true,
   "configuredRate": 0.05,
   "tiersChecked": 1,
   "adjustedLow": 0.047064,
   "adjustedHigh": 0.053108
  },
  "reachability": {
   "artifact": "art-reachability",
   "requiredPaths": 14,
   "unreachable": 0
  },
  "progression": {
   "artifact": "art-progression",
   "assumptionsStated": [
    {
     "name": "daily-minutes",
     "value": "25 min/day",
     "source": "measured"
    },
    {
     "name": "success-rate",
     "value": "72%",
     "source": "assumed"
    }
   ],
   "measuredAssumptions": 1,
   "stepDaysEstimate": 22
  },
  "storage": {
   "artifact": "art-storage",
   "pathACounts": [
    3,
    7,
    12
   ],
   "pathBCounts": [
    3,
    7,
    12
   ]
  },
  "rewards": {
   "artifact": "art-rewards",
   "retriesSimulated": 50,
   "duplicateGrantsByPath": [
    0,
    0
   ]
  },
  "freeVsPaid": {
   "artifact": "art-freeVsPaid",
   "freeItemsPerPeriod": 42,
   "paidItemsPerPeriod": 60,
   "assumptionsWritten": true
  },
  "payments": {
   "artifact": "art-payments",
   "failurePathTests": 6,
   "failedPaymentGrants": 0,
   "duplicatePaymentGrants": 0,
   "lostItems": 0
  },
  "balance": {
   "artifact": "art-balance",
   "operations": 120,
   "mismatches": 0
  },
  "flow": {
   "artifact": "art-flow",
   "sinkToSourceRatio": [
    0.82,
    0.91,
    0.96
   ]
  },
  "storePricing": {
   "artifact": "art-storePricing",
   "items": 12,
   "pricedFromTable": 12,
   "priceChangesLogged": true
  },
  "paidEdge": {
   "artifact": "art-paidEdge",
   "paidOfferItems": 20,
   "reviewedItems": 20,
   "paidPowerItems": 0
  },
  "meta": {
   "artifact": "art-meta",
   "normalizedEntropy": 0.84,
   "measuredCases": 500
  }
 },
 "receipts": {
  "modelInputs": [
   {
    "id": "boundary",
    "liveSha": "example-live-sha",
    "artifact": "art-multiAttacker",
    "config": "sample-combat-config",
    "timingTrace": "art-timeToDefeat",
    "seed": "sample-seed",
    "rounding": "floor per contribution",
    "cadence": "config interval",
    "reload": "config schedule",
    "routing": "approved-route"
   }
  ],
  "storageReplay": [
   {
    "id": "primary",
    "liveSha": "example-live-sha",
    "artifact": "sample-storageReplay-primary",
    "path": "primary",
    "seed": "sample-seed",
    "operationDigest": "74de07c4e919534b1b460e3465bb216ce0cc2bd458e42abaf0f22448da08d063",
    "stateDigest": "60e0b9b14540af0cbeb5255ac71b2f842c5130f748e3ae2358145d6d8d005c76"
   },
   {
    "id": "fallback",
    "liveSha": "example-live-sha",
    "artifact": "sample-storageReplay-fallback",
    "path": "fallback",
    "seed": "sample-seed",
    "operationDigest": "74de07c4e919534b1b460e3465bb216ce0cc2bd458e42abaf0f22448da08d063",
    "stateDigest": "60e0b9b14540af0cbeb5255ac71b2f842c5130f748e3ae2358145d6d8d005c76"
   }
  ],
  "entitlementDrills": [
   {
    "id": "failed",
    "liveSha": "example-live-sha",
    "artifact": "sample-entitlementDrills-failed",
    "isolated": true,
    "expected": 0,
    "observed": 0,
    "snapshot": "art-payments",
    "discrepancy": 0
   },
   {
    "id": "duplicate",
    "liveSha": "example-live-sha",
    "artifact": "sample-entitlementDrills-duplicate",
    "isolated": true,
    "expected": 1,
    "observed": 1,
    "snapshot": "art-payments",
    "discrepancy": 0
   },
   {
    "id": "rollback",
    "liveSha": "example-live-sha",
    "artifact": "sample-entitlementDrills-rollback",
    "isolated": true,
    "expected": 0,
    "observed": 0,
    "snapshot": "art-payments",
    "discrepancy": 0
   }
  ],
  "simulationRun": [
   {
    "id": "cohort",
    "liveSha": "example-live-sha",
    "artifact": "sample-simulationRun-cohort",
    "cohort": "returning",
    "seed": "sample-seed",
    "horizon": 60,
    "repetitions": 50,
    "config": "sample-progression-config",
    "lowDays": 18,
    "estimateDays": 22,
    "highDays": 28
   }
  ]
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
