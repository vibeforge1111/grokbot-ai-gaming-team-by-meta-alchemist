# Live-Service Game Saves, Payments and Trust: rubric gbf-22-live-service-trust v1.7.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.6.0 to 1.7.0: added stateLost (count, == 0, blockOn) on recoveryOutcomes and a recovery-loss release blocker on recovery.unrecovered <= 0 so losing acknowledged progress in a crash or interruption blocks release just like storage loss; defined expected and recovered save digests as SHA-256 digests of canonical progress exports (and for schema migrations, the expected post-migration canonical export); updated no-live-service to mark both operations:1 and operations:2 N/A so save durability and recovery carry 50 points instead of 33.3 under offline profiles while pack gitSha, liveSha and per-receipt liveSha checks still enforce build identity. Existing 1.6.0 packs must add stateLost to recoveryOutcomes rows.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:6f5a2771a77f628e790a05db768b0543189d1316076df06ef62d9bb5d069f300` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 blocks. Each confirmed release blocker sets verdict BLOCKED and grade 0. Supported points, coverage and the evidence interval retain their uncapped values. Unmeasured safety evidence prevents PASS.
- Evidence: Transaction and recovery fixtures, service records and the project's rights and privacy documentation.

## Approved profiles

- **no-store**: The game sells nothing; its 20 points are shared over the other lines and the payment blockers do not apply. Select only after the owner approves it, before scoring. Weights: transactions-and-entitlements:1 = 0, transactions-and-entitlements:2 = 0, authorization-and-abuse-boundaries:1 = 12.5, authorization-and-abuse-boundaries:2 = 12.5, durability-and-recovery:1 = 12.5, durability-and-recovery:2 = 12.5, operations:1 = 12.5, operations:2 = 12.5, privacy-age-rights-safety-and-support:1 = 12.5, privacy-age-rights-safety-and-support:2 = 12.5.
- **no-accounts**: The game has no player accounts or online API endpoints; authorization-and-abuse-boundaries:1 and :2 and the replay blocker do not apply. Select only after the owner approves it, before scoring. Weights: transactions-and-entitlements:1 = 12.5, transactions-and-entitlements:2 = 12.5, authorization-and-abuse-boundaries:1 = 0, authorization-and-abuse-boundaries:2 = 0, durability-and-recovery:1 = 12.5, durability-and-recovery:2 = 12.5, operations:1 = 12.5, operations:2 = 12.5, privacy-age-rights-safety-and-support:1 = 12.5, privacy-age-rights-safety-and-support:2 = 12.5.
- **no-live-service**: The game has no running backend, server or hosted web deployment (offline or client-only build); operations:1 and operations:2 do not apply, and their 20 points are shared over the remaining lines. Pack gitSha, liveSha and per-receipt liveSha checks still enforce build identity. Select only after the owner approves it, before scoring. Weights: transactions-and-entitlements:1 = 12.5, transactions-and-entitlements:2 = 12.5, authorization-and-abuse-boundaries:1 = 12.5, authorization-and-abuse-boundaries:2 = 12.5, durability-and-recovery:1 = 12.5, durability-and-recovery:2 = 12.5, operations:1 = 0, operations:2 = 0, privacy-age-rights-safety-and-support:1 = 12.5, privacy-age-rights-safety-and-support:2 = 12.5.
- **no-restorable-items**: The game sells only consumables or one-time currency packs with no restorable durable entitlements; transactions-and-entitlements:2 and the entitlement-restore blocker do not apply while transactions-and-entitlements:1 keeps paid-loss and duplicate-grant checks active. Select only after the owner approves it, before scoring. Weights: transactions-and-entitlements:1 = 20, transactions-and-entitlements:2 = 0.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `tx`: `injectedCases`.
- `restore`: `expected`.
- `authz`: `forbiddenTransitionsAttempted`, `crossAccountReadsAttempted`.
- `replay`: `replaysAttempted`.
- `storage`: `cases`.
- `recovery`: `cases`.
- `storePolicy`: `platforms`.

## Release blockers

- Confirmed paid-item loss blocks release. (`transactions-and-entitlements:1`).
- A duplicate paid grant blocks release. (`transactions-and-entitlements:1`).
- Confirmed paid-entitlement loss during restore blocks release. (`transactions-and-entitlements:2`).
- An accepted transaction replay blocks release. (`authorization-and-abuse-boundaries:2`).
- Confirmed loss of acknowledged saved progress blocks release. (`durability-and-recovery:1`).
- Confirmed failure to recover acknowledged progress after a crash or interruption blocks release. (`durability-and-recovery:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Transactions and entitlements | transactions-and-entitlements:1 | Failed, duplicate and reordered operations | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line transactions-and-entitlements:1 |
| Transactions and entitlements | transactions-and-entitlements:2 | Restore and reconciliation | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line transactions-and-entitlements:2 |
| Authorization and abuse boundaries | authorization-and-abuse-boundaries:1 | Access isolation and state transitions | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line authorization-and-abuse-boundaries:1 |
| Authorization and abuse boundaries | authorization-and-abuse-boundaries:2 | Replay resistance and bounded resources | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line authorization-and-abuse-boundaries:2 |
| Durability and recovery | durability-and-recovery:1 | Storage failure and migration | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line durability-and-recovery:1 |
| Durability and recovery | durability-and-recovery:2 | Crash, concurrent sessions and deployment interruption | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line durability-and-recovery:2 |
| Operations | operations:1 | Live build vs graded build | 10 | 3 | config | node tests/lens-negative-fixtures.mjs --line operations:1 |
| Operations | operations:2 | Service health, incident drill and rollback | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line operations:2 |
| Privacy, age, rights, safety and support | privacy-age-rights-safety-and-support:1 | Privacy and data handling | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line privacy-age-rights-safety-and-support:1 |
| Privacy, age, rights, safety and support | privacy-age-rights-safety-and-support:2 | Rights, age, safety and support | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line privacy-age-rights-safety-and-support:2 |

## Level anchors

### transactions-and-entitlements:1 Failed, duplicate and reordered operations

- **0**: A measured case shows a lost or duplicated paid entitlement (release blocker).
- **1**: Cases were not run in an isolated sandbox, or a transaction receipt case failed scenario or isolation checks.
- **2**: Injected cases do not cover all four required patterns (failure, duplicate, reorder, forged-receipt).
- **3**: Reserved by the lens: all required transaction conditions and receipts passing scores level 4 directly.
- **4**: Injected failure, duplicate, reorder and forged-receipt cases never lose or duplicate a paid item, in an isolated test service. All approved `transactionOutcomes` cases pass on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Read authoritative before and after entitlement state from isolated owner-run transactions. Report measured lost or duplicate paid units even if another case was skipped.

Match each case in `profile.cases.transactionOutcomes` with one row in `receipts.transactionOutcomes` by id. Each row needs liveSha and a trace artifact ID. Required fields are scenario (text), isolated (bool), lostPaid (count), duplicatedPaid (count), before (artifact:trace), after (artifact:trace).

A confirmed failure on lostPaid, duplicatedPaid blocks release, including when another case is missing.

- `scenario == case.scenario` caps the line at 1 on failure.
- `isolated == true` caps the line at 1 on failure.
- `lostPaid == 0` caps the line at 0 on failure.
- `duplicatedPaid == 0` caps the line at 0 on failure.

### transactions-and-entitlements:2 Restore and reconciliation

- **0**: Paid items were lost during restore (restore.lostOnRestore > 0; release blocker).
- **1**: Restored entitlements disagree with expected entitlements (restore.restored != restore.expected).
- **2**: Authoritative restore matches, but displayed balance disagrees with authoritative state.
- **3**: Reserved by the lens: clean restore and zero display mismatch score level 4 directly.
- **4**: Restored access and displayed vs authoritative outcomes reconcile.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### authorization-and-abuse-boundaries:1 Access isolation and state transitions

- **0**: An unauthorized state transition or cross-account read succeeded.
- **1**: Not emitted by the lens; unauthorized transitions and cross-account reads drop directly to level 0.
- **2**: Fewer than P.minAuthzProbes forbidden transitions or fewer than P.minCrossAccountProbes cross-account reads were attempted, too few to establish isolation.
- **3**: Reserved by the lens: meeting both probe minimums with zero unauthorized transitions or cross-account reads scores level 4 directly.
- **4**: At least P.minAuthzProbes forbidden transitions and P.minCrossAccountProbes cross-account reads were tested, and only permitted state transitions and account reads succeeded.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### authorization-and-abuse-boundaries:2 Replay resistance and bounded resources

- **0**: A resent request replay was accepted (release blocker).
- **1**: Burst traffic accepted more requests per minute than P.maxRequestsPerMinute.
- **2**: Fewer than P.minReplayProbes replay probes ran, or the load burst did not exceed P.maxRequestsPerMinute to prove throttling.
- **3**: Reserved by the lens: passing replay rejection and burst throttling scores level 4 directly.
- **4**: Replays are rejected across at least P.minReplayProbes probes, and a burst above P.maxRequestsPerMinute is throttled to at most the limit.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### durability-and-recovery:1 Storage failure and migration

- **0**: Acknowledged saved progress was lost (storage.stateLost > 0, release blocker) or recovered storage has the wrong state digest.
- **1**: A storageOutcomes receipt row disagreed with its approved scenario or expected digest.
- **2**: Storage fault runs did not cover every required case in P.storageCases.
- **3**: Reserved by the lens: covering every storage case with zero state loss and matching digests scores level 4 directly.
- **4**: Each supported storage failure and migration case preserves acknowledged state. All approved `storageOutcomes` cases pass on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Compare the recovered canonical progress export digest with its expected digest (for schema migrations, the owner's expected post-migration canonical export) for each failure path in the approved architecture, and record acknowledged stateLost count.

Match each case in `profile.cases.storageOutcomes` with one row in `receipts.storageOutcomes` by id. Each row needs liveSha and a trace artifact ID. Required fields are scenario (text), expected (sha256), recovered (sha256), stateLost (count).

Cover every combination of scenario from profile.storageCases.

A confirmed failure on stateLost blocks release, including when another case is missing.

- `scenario == case.scenario` caps the line at 1 on failure.
- `expected == case.expected` caps the line at 1 on failure.
- `recovered == row.expected` caps the line at 0 on failure.
- `stateLost == 0` caps the line at 0 on failure.

### durability-and-recovery:2 Crash, concurrent sessions and deployment interruption

- **0**: An interruption case failed to recover (recovery.unrecovered > 0, release blocker), lost acknowledged progress (stateLost > 0, release blocker), or restored a state with the wrong canonical progress digest.
- **1**: A recoveryOutcomes receipt row disagreed with its approved scenario or expected digest.
- **2**: Interruption drills did not cover every required case in P.recoveryCases.
- **3**: Reserved by the lens: covering every interruption case with full recovery, zero state loss and matching digests scores level 4 directly.
- **4**: Every interruption case required by the approved service architecture recovers without losing acknowledged progress. All approved `recoveryOutcomes` cases pass on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Compare the recovered canonical progress export digest with its expected digest for each interruption path in the approved architecture, and record acknowledged stateLost count.

Match each case in `profile.cases.recoveryOutcomes` with one row in `receipts.recoveryOutcomes` by id. Each row needs liveSha and a trace artifact ID. Required fields are scenario (text), expected (sha256), recovered (sha256), stateLost (count).

Cover every combination of scenario from profile.recoveryCases.

A confirmed failure on stateLost blocks release, including when another case is missing.

- `scenario == case.scenario` caps the line at 1 on failure.
- `expected == case.expected` caps the line at 1 on failure.
- `recovered == row.expected` caps the line at 0 on failure.
- `stateLost == 0` caps the line at 0 on failure.

### operations:1 Live build vs graded build

- **0**: Live build identity was not recorded (live.liveShaRecorded is false).
- **1**: The runningBuild receipt source or running SHA disagrees with the pack build ids.
- **2**: Live-behind delta or running configuration was not recorded.
- **3**: Reserved by the lens: recording liveSha, liveBehind and running config with a matching receipt scores level 4 directly.
- **4**: The running or published build id, how far it is behind the source, and its running config are recorded from the pack; no grade without the running build id. All approved `runningBuild` cases pass on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Identify the deployed build, source build and running configuration from the runtime receipt.

Match each case in `profile.cases.runningBuild` with one row in `receipts.runningBuild` by id. Each row needs liveSha and a config artifact ID. Required fields are source (text), running (text), configuration (sha256).

- `source == pack.gitSha` caps the line at 1 on failure.
- `running == pack.liveSha` caps the line at 1 on failure.

### operations:2 Service health, incident drill and rollback

- **0**: The completed rollback restores the wrong target.
- **1**: Rollback was not exercised or the rollback drill was not run in an isolated test deployment.
- **2**: Service health signals or an incident drill record is missing, or drill time to detect or restore exceeded the owner target (maxDetectMinutes, maxRestoreMinutes).
- **3**: Reserved by the lens: recorded health signals, on-target incident drill and verified isolated rollback score level 4 directly.
- **4**: Health signals, an incident drill within owner detection and recovery targets, and an exercised rollback are recorded. All approved `rollback` cases pass on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Distinguish an unobserved rollback from an executed drill restoring the wrong state.

Match each case in `profile.cases.rollback` with one row in `receipts.rollback` by id. Each row needs liveSha and a trace artifact ID. Required fields are target (text), restored (text), isolated (bool), ownerRole (text).

- `isolated == true` caps the line at 1 on failure.
- `restored == row.target` caps the line at 0 on failure.

### privacy-age-rights-safety-and-support:1 Privacy and data handling

- **0**: A qualified reviewer rejects the evidence for an applicable privacy obligation.
- **1**: Data handling policy documentation is missing or a privacyReview receipt topic disagrees with the profile.
- **2**: Data retention policy documentation is missing.
- **3**: Reserved by the lens: documented data handling, retention and accepted qualified privacy reviews score level 4 directly.
- **4**: Data handling and retention documented and checked as files. All approved `privacyReview` cases pass on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Attach a qualified reviewer decision and the evidence inspected for each applicable obligation.

Match each case in `profile.cases.privacyReview` with one row in `receipts.privacyReview` by id. Each row needs liveSha and a static artifact ID. Required fields are topic (text), reviewer (text), reviewedRecord (artifact:static), accepted (bool).

- `topic == case.topic` caps the line at 1 on failure.
- `accepted == true` caps the line at 0 on failure.

### privacy-age-rights-safety-and-support:2 Rights, age, safety and support

- **0**: The agent attempted legal sign-off or a qualified reviewer rejects the evidence for an applicable rights, age, safety or support obligation.
- **1**: No qualified human review is recorded or a rightsReview receipt topic disagrees with the profile.
- **2**: The third-party asset, font and music rights inventory is missing.
- **3**: Reserved by the lens: complete rights inventory and accepted qualified reviews with no agent legal sign-off score level 4 directly.
- **4**: Rights inventory and a recorded qualified review exist; the agent checks completeness, never gives legal sign-off. All approved `rightsReview` cases pass on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Attach a qualified reviewer decision and the evidence inspected for each applicable obligation.

Match each case in `profile.cases.rightsReview` with one row in `receipts.rightsReview` by id. Each row needs liveSha and a static artifact ID. Required fields are topic (text), reviewer (text), reviewedRecord (artifact:static), accepted (bool).

- `topic == case.topic` caps the line at 1 on failure.
- `accepted == true` caps the line at 0 on failure.
