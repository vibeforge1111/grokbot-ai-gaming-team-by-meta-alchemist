# Game Economy Director: rubric gbf-06-game-economy-director v1.8.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.4.0 to 1.5.0: Promoted source-sink flow into progression:1; added configured-odds Wilson check on loot-access:1; added simulationRun receipt checks; added range guards; added meta-diversity growth check. 1.5.0 to 1.6.0: Added a discrepancy count field to entitlementDrills receipts so any drill quantity disagreement blocks release with verdict BLOCKED and grade 0; divided loot-access:1 Wilson interval width by configuredRate (instead of observed rare/drops) so a broken 0%-drop table fails at level 1 instead of dividing by zero to U; required each progression:1 assumption in assumptionsStated to carry name, value and source (measured or assumed) rather than bare strings; clarified simulationRun lowDays/highDays as the 95 percent confidence interval of the median completion time. 1.6.0 to 1.7.0: Added profile.savePaths and required len(rewards.duplicateGrantsByPath) == profile.savePaths on reward-fairness:1 so every supported save path is checked; renamed boolean freeVsPaid.assumptionsStated to freeVsPaid.assumptionsWritten on reward-fairness:2 to avoid sharing a field name with the progression.assumptionsStated list. 1.7.0 to 1.8.0: Aligned loot-access:1 with engine/check-odds.mjs Bonferroni multiple-comparison control via randomRewards.tiersChecked, adjustedLow and adjustedHigh (verified against the drop table by engine/check-intake.mjs); added progression.measuredAssumptions on progression:1 so all-assumed progression models cap at level 3 instead of scoring level 4; added a non-negative range guard on paidEdge.paidPowerItems. Earlier version history is in CHANGELOG.md. Line ids, weights and passAt are unchanged.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:50dd583143c593824e0f05bbe335461ebfa4495e7554cce66e15c22ddba11cbd` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or a measured payment release blocker sets verdict to BLOCKED and grade to 0.
- Evidence: Resource definitions, session logs, simulated distributions and reconciliation tests from your game.

## Approved profiles

- **no-combat**: The game has no combat; its 20 points are shared over the other lines. Select only after the owner approves it, before scoring. Weights: combat-balance:1 = 0, combat-balance:2 = 0, loot-access:1 = 12.5, loot-access:2 = 12.5, progression:1 = 12.5, progression:2 = 12.5, reward-fairness:1 = 12.5, reward-fairness:2 = 12.5, entitlement-consistency:1 = 12.5, entitlement-consistency:2 = 12.5.
- **no-store**: The game sells nothing (no paid items, currency or access). Select only after the owner approves it, before scoring. Weights: reward-fairness:1 = 20, reward-fairness:2 = 0, entitlement-consistency:1 = 0, entitlement-consistency:2 = 20.
- **no-random-rewards**: The game has no random reward tables (no drops, chests or packs). Select only after the owner approves it, before scoring. Weights: loot-access:1 = 0, loot-access:2 = 20.
- **single-save-path**: The game uses one save path (for example local only or server only). Select only after the owner approves it, before scoring. Weights: progression:1 = 20, progression:2 = 0.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `timeToDefeat`: `perAttackP50S`.
- `multiAttacker`: `examples`.
- `randomRewards`: `drops`.
- `reachability`: `requiredPaths`.
- `progression`: `assumptionsStated`.
- `storage`: `pathACounts`.
- `rewards`: `retriesSimulated`, `duplicateGrantsByPath`.
- `freeVsPaid`: `paidItemsPerPeriod`.
- `payments`: `failurePathTests`.
- `balance`: `operations`.
- `flow`: `sinkToSourceRatio`.
- `storePricing`: `items`.
- `paidEdge`: `paidOfferItems`, `reviewedItems`.

## Release blockers

- A failed payment granted an item. (`entitlement-consistency:1`).
- A duplicate payment granted an item twice. (`entitlement-consistency:1`).
- A paid item was lost after payment. (`entitlement-consistency:1`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Combat balance | combat-balance:1 | Time to defeat a target (only with combat) | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line combat-balance:1 |
| Combat balance | combat-balance:2 | Multi-attacker damage follows the build's rules | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line combat-balance:2 |
| Rewards and goal access | loot-access:1 | Random reward rates reported with intervals and checked against configured odds | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line loot-access:1 |
| Rewards and goal access | loot-access:2 | No unreachable required path | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line loot-access:2 |
| Progression | progression:1 | Progression timing and source-sink flow stay inside targets | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line progression:1 |
| Progression | progression:2 | Progress consistency across save paths | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line progression:2 |
| Reward fairness | reward-fairness:1 | Idempotent reward counting | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line reward-fairness:1 |
| Reward fairness | reward-fairness:2 | Free and paid paths compared (only if the game sells something) | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line reward-fairness:2 |
| Entitlement consistency | entitlement-consistency:1 | Payment safety fails closed | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line entitlement-consistency:1 |
| Entitlement consistency | entitlement-consistency:2 | Displayed vs authoritative balance | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line entitlement-consistency:2 |

## Level anchors

### combat-balance:1 Time to defeat a target (only with combat)

- **0**: Time to defeat is not labelled as simulated from the build's definitions.
- **1**: At least one attack's median time to defeat falls outside the game profile's timeToDefeatBandS.
- **2**: Not emitted by this lens; out-of-band medians score 1 and unlabelled data scores 0.
- **3**: Every attack sits inside timeToDefeatBandS, but the simulated-to-recorded gap exceeds maxModelDeltaS.
- **4**: Per-attack time-to-defeat distributions simulated from the build's definitions, labelled simulated, inside timeToDefeatBandS and checked against recorded fights within maxModelDeltaS.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### combat-balance:2 Multi-attacker damage follows the build's rules

- **0**: Multi-attacker damage deviates from the build's combat model by more than maxMultiAttackerErrS (for example an unimplemented damping factor).
- **1**: One or more approved modelInputs receipts report the wrong damage routing for the build.
- **2**: Not emitted by this lens; routing mismatches score 1 and model errors score 0.
- **3**: Not emitted by this lens; passing both the model check and all modelInputs receipts earns level 4.
- **4**: Multi-attacker examples follow the implemented cadence and hit model within maxMultiAttackerErrS, and all approved modelInputs cases pass on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Link the versioned build configuration and an independently recorded timing trace. Export effective post-rounding damage and timestamps for each staggered contribution.

Match each case in `profile.cases.modelInputs` with one row in `receipts.modelInputs` by id. Each row needs liveSha and a static artifact ID. Required fields are config (artifact:config), timingTrace (artifact:trace), seed (text), rounding (text), cadence (text), reload (text), routing (text).

- `routing == case.routing` caps the line at 1 on failure.

### loot-access:1 Random reward rates reported with intervals and checked against configured odds

- **0**: Random reward rates are claimed without 95 percent probability intervals.
- **1**: Intervals are reported, but the configured or disclosed drop rate falls outside the observed Bonferroni-adjusted 95 percent Wilson interval [adjustedLow, adjustedHigh] across tiersChecked tiers (equal to the standard 95 percent Wilson interval when tiersChecked is 1).
- **2**: Configured odds match the observed interval, but the 95 percent Wilson width relative to configuredRate exceeds maxRewardRelativeWidth (sample too small for the rare drop rate).
- **3**: Not emitted by this lens; matching configured odds within maxRewardRelativeWidth earns level 4.
- **4**: Reward rates are reported with 95 percent probability intervals whose relative width stays within maxRewardRelativeWidth and whose Bonferroni-adjusted interval [adjustedLow, adjustedHigh] contains randomRewards.configuredRate.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### loot-access:2 No unreachable required path

- **0**: At least one required progression path is unreachable.
- **1**: Not emitted by this lens; any unreachable required path scores 0.
- **2**: Not emitted by this lens; any unreachable required path scores 0.
- **3**: Not emitted by this lens; zero unreachable required paths earn level 4.
- **4**: Every required progression path is reachable (reachability.unreachable is 0).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### progression:1 Progression timing and source-sink flow stay inside targets

- **0**: Completion time estimate states fewer sourced assumptions (each with name, value and source) than profile minAssumptions.
- **1**: An approved simulationRun receipt has an inverted range, disagrees with progression.stepDaysEstimate, or exceeds its horizon.
- **2**: Estimated days exceed maxProgressStepDays, simulation repetitions fall below minSimulationRuns, or flow.sinkToSourceRatio falls outside sinkToSourceBand.
- **3**: Assumptions, target days, source-sink flow and simulationRun receipts pass, but none of the listed assumptions is measured (progression.measuredAssumptions is 0).
- **4**: Estimates state at least minAssumptions sourced assumptions (name, value, source) with at least one measured, stay within maxProgressStepDays, flow.sinkToSourceRatio stays inside sinkToSourceBand, and every approved simulationRun receipt passes with at least minSimulationRuns runs.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Save the seeded cohort, action schedule, horizon and model inputs with replicate count and the 95 percent confidence interval of the median completion time (lowDays, estimateDays, highDays).

Match each case in `profile.cases.simulationRun` with one row in `receipts.simulationRun` by id. Each row needs liveSha and a static artifact ID. Required fields are cohort (text), seed (text), horizon (positive), repetitions (positive), config (artifact:config), lowDays (number), estimateDays (number), highDays (number).

- `lowDays <= row.estimateDays` caps the line at 1 on failure.
- `highDays >= row.estimateDays` caps the line at 1 on failure.
- `estimateDays == pack.metrics.progression.stepDaysEstimate` caps the line at 1 on failure.
- `highDays <= row.horizon` caps the line at 1 on failure.
- `repetitions >= profile.minSimulationRuns` caps the line at 2 on failure.

### progression:2 Progress consistency across save paths

- **0**: Save paths record different progress counts for the same seeded run.
- **1**: An approved storageReplay receipt fails to match the expected path, seed, operation digest or terminal state digest.
- **2**: Not emitted by this lens; replay mismatches score 1 and save-count divergences score 0.
- **3**: Not emitted by this lens; matching save counts and passing storageReplay receipts earn level 4.
- **4**: Each supported save path counts progress identically, and all approved storageReplay cases pass on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Replay the same seeded operation sequence using each approved storage path and compare authoritative terminal state.

Match each case in `profile.cases.storageReplay` with one row in `receipts.storageReplay` by id. Each row needs liveSha and a trace artifact ID. Required fields are path (text), seed (text), operationDigest (sha256), stateDigest (sha256).

- `path == case.path` caps the line at 1 on failure.
- `seed == case.seed` caps the line at 1 on failure.
- `operationDigest == case.operationDigest` caps the line at 1 on failure.
- `stateDigest == case.stateDigest` caps the line at 1 on failure.

### reward-fairness:1 Idempotent reward counting

- **0**: A retried reward claim double-counted a reward on at least one save path.
- **1**: Not emitted by this lens; any duplicate grant scores 0 and too few retries score 2.
- **2**: Zero duplicate grants were seen, but fewer than profile minRetries retries were simulated.
- **3**: Not emitted by this lens; zero duplicate grants across at least minRetries retries earn level 4.
- **4**: Reward counting stays idempotent (zero duplicate grants) across all profile savePaths supported save paths and at least minRetries retries.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### reward-fairness:2 Free and paid paths compared (only if the game sells something)

- **0**: Paid advantage is claimed or denied without stated play and period assumptions.
- **1**: Not emitted by this lens; missing assumptions score 0 and a low free share scores 2.
- **2**: Assumptions are stated, but the free-to-paid item ratio falls below profile minFreeShareOfPaid.
- **3**: Not emitted by this lens; stated assumptions and a ratio meeting minFreeShareOfPaid earn level 4.
- **4**: Free and paid paths are compared with stated assumptions, and the free share meets or exceeds minFreeShareOfPaid.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### entitlement-consistency:1 Payment safety fails closed

- **0**: A failed or duplicate payment granted an item, a paid item was lost, or an isolated entitlement drill disagreed with the expected quantity (blocks release).
- **1**: Fewer than profile minFailurePathTests sandbox drills ran, or an entitlement drill was not isolated.
- **2**: Not emitted by this lens; incomplete or non-isolated drills score 1 and payment grant or loss errors score 0 and block release.
- **3**: Not emitted by this lens; at least minFailurePathTests isolated drills with zero grant or loss errors earn level 4.
- **4**: At least minFailurePathTests isolated sandbox failure-path drills prove failed, duplicate and rolled-back payments never grant or lose an item.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Use owner-run isolated cases. Compare authoritative state with expected post-retry and post-rollback quantities; record discrepancy = |observed - expected| (any non-zero discrepancy blocks release).

Match each case in `profile.cases.entitlementDrills` with one row in `receipts.entitlementDrills` by id. Each row needs liveSha and a trace artifact ID. Required fields are isolated (bool), expected (count), observed (count), discrepancy (count), snapshot (artifact:trace).

Compute `absDelta` using `absdiff(observed, expected)`.

A confirmed failure on discrepancy blocks release, including when another case is missing.

- `isolated == true` caps the line at 1 on failure.
- `observed == row.expected` caps the line at 0 on failure.
- `discrepancy == row.absDelta` caps the line at 0 on failure.
- `discrepancy == 0` caps the line at 0 on failure.

### entitlement-consistency:2 Displayed vs authoritative balance

- **0**: Displayed player balance diverged from authoritative saved or server state.
- **1**: Not emitted by this lens; any balance mismatch scores 0 and too few operations score 2.
- **2**: Zero mismatches were observed, but fewer than profile minBalanceOperations operations were checked.
- **3**: Not emitted by this lens; zero mismatches across at least minBalanceOperations operations earn level 4.
- **4**: Displayed balances match authoritative saved or server state across at least minBalanceOperations earn or spend operations.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
