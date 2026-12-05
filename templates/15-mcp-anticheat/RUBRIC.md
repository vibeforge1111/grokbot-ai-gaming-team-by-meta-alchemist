# Game Server Fairness & Anti-Cheat Guard: rubric gbf-15-mcp-anticheat-director v2.1.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

2.0.0 to 2.1.0: changed exposure-and-abuse:2 submitted-rate guards and recovery-and-detection:1 attempt-count guards from U to level 2 so under-sized flood or join tests never hide malformed crashes or reconnect state leaks behind U; added engine/check-intake.mjs so unauthorized intakes (authorizedLocal !== true) are refused before building or grading; clarified that flood message rates are per connection (one player); and added swapped-label level-1 receipt fixtures on cadence-and-timing:1 and parity:1.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:821e0f14e6440fd58079eb1fba722ec8b23bb799b66945394dd164f28b2b6730` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or measured release blocker sets verdict to BLOCKED and grade to 0.
- Evidence: Server decision logs and synthetic fixtures support the fairness review. Record the confidence and evidence for each finding.

## Approved profiles

- **turn-based**: The server judges turns, not real-time hits, so there is no lag compensation window. Select only after the owner approves it, before scoring. Weights: cadence-and-timing:1 = 20, cadence-and-timing:2 = 0.
- **no-input-assist**: The game has no aim, steering or other input assist. Select only after the owner approves it, before scoring. Weights: parity:1 = 20, parity:2 = 0.
- **no-bots**: The game has no bots or scripted input paths to compare against human action rules. Select only after the owner approves it, before scoring. Weights: parity:1 = 0, parity:2 = 20.
- **no-hidden-info**: All match state is public to every player (for example an open-information board game). Select only after the owner approves it, before scoring. Weights: exposure-and-abuse:1 = 0, exposure-and-abuse:2 = 20.
- **no-sessions**: The game uses stateless requests (for example score submission) with no live multiplayer sessions. Select only after the owner approves it, before scoring. Weights: recovery-and-detection:1 = 0, recovery-and-detection:2 = 20.
- **no-detector**: The game has no automatic cheat detector. Select only after the owner approves it, before scoring. Weights: recovery-and-detection:1 = 20, recovery-and-detection:2 = 0.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `authority`: `impossibleActions`.
- `clamping`: `malformedInputs`.
- `cadence`: `overRateAttempts`.
- `lagComp`: `rewindMsObserved`.
- `assist`: `strengthByDevicePct`.
- `multiAccount`: `flaggedClusters`.
- `detection`: `negativeCases`, `positiveCases`.

## Release blockers

- Tests were not authorized on an isolated local or staging server. (`server-authority:1`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Server authority | server-authority:1 | Server decides every action and reward (for example moves, turns, hits, scores, rewards) | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line server-authority:1 |
| Server authority | server-authority:2 | Input validation and clamping | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line server-authority:2 |
| Cadence and timing | cadence-and-timing:1 | Action rate and cooldown enforcement | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line cadence-and-timing:1 |
| Cadence and timing | cadence-and-timing:2 | Lag compensation window integrity (only for real-time hit judging) | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line cadence-and-timing:2 |
| Parity | parity:1 | Same action rules for humans, bots and scripted input | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line parity:1 |
| Parity | parity:2 | Input assist matches declared design per device (only with input assists) | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line parity:2 |
| Exposure and abuse | exposure-and-abuse:1 | Hidden information stays hidden | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line exposure-and-abuse:1 |
| Exposure and abuse | exposure-and-abuse:2 | Flooding, malformed packets, connection abuse | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line exposure-and-abuse:2 |
| Recovery and detection | recovery-and-detection:1 | Reconnect and duplicate-join handling | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line recovery-and-detection:1 |
| Recovery and detection | recovery-and-detection:2 | Automatic detection meets its error budgets | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line recovery-and-detection:2 |

## Level anchors

### server-authority:1 Server decides every action and reward (for example moves, turns, hits, scores, rewards)

- **0**: The run lacked local/staging authorization (blocks release), or an authorityCases receipt accepted a forbidden action or granted an unexpected reward.
- **1**: Aggregate impossibleActions rejected count fell short of tested impossible actions, or a receipt had a mismatched scenario or non-isolated run.
- **2**: Not emitted by this lens: aggregate rejections or non-isolated receipts score 1 and forbidden decisions or unauthorized runs score 0.
- **3**: Not emitted by this lens: passing every authority condition and receipt scores 4.
- **4**: Every impossible action is rejected in authorized isolated local tests and all approved `authorityCases` receipts pass.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Use sanitized results from a human-run isolated defensive harness. Match each labelled case to its authoritative decision and reward state.

Match each case in `profile.cases.authorityCases` with one row in `receipts.authorityCases` by id. Each row needs liveSha and a trace artifact ID. Required fields are scenario (text), isolated (bool), decision (text), rewardBefore (count), rewardAfter (count).

The row count must match `metrics.authority.impossibleActions`.

- `scenario == case.scenario` caps the line at 1 on failure.
- `isolated == true` caps the line at 1 on failure.
- `decision == case.expected` caps the line at 0 on failure.
- `rewardAfter == case.expectedReward` caps the line at 0 on failure.

### server-authority:2 Input validation and clamping

- **0**: One or more malformed, non-finite or out-of-range inputs were accepted without clamping or rejection.
- **1**: Not emitted by this lens: any unclamped malformed input scores 0.
- **2**: Not emitted by this lens: any unclamped malformed input scores 0.
- **3**: Not emitted by this lens: clamping or rejecting every malformed input scores 4.
- **4**: Every malformed, non-finite or out-of-range input (speed, direction, length, count) is clamped or rejected in tests.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### cadence-and-timing:1 Action rate and cooldown enforcement

- **0**: An over-rate action was allowed or a legitimate in-rate action was wrongly throttled in authorized tests.
- **1**: A cadenceCases receipt mismatched its approved action or rateType label.
- **2**: Not emitted by this lens: rate-enforcement failures score 0 and receipt label mismatches score 1.
- **3**: Not emitted by this lens: passing every cadence check and receipt scores 4.
- **4**: The server throttles every over-rate attempt and allows valid in-rate actions across all approved `cadenceCases` receipts.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Verify individual over-rate and valid-rate test cases so a server cannot pass by throttling legitimate actions.

Match each case in `profile.cases.cadenceCases` with one row in `receipts.cadenceCases` by id. Each row needs liveSha and a trace artifact ID. Required fields are action (text), rateType (text), decision (text).

Cover every combination of action from profile.cadenceActions, rateType from profile.cadenceRateTypes.

- `action == case.action` caps the line at 1 on failure.
- `rateType == case.rateType` caps the line at 1 on failure.
- `decision == case.expected` caps the line at 0 on failure.

### cadence-and-timing:2 Lag compensation window integrity (only for real-time hit judging)

- **0**: Observed server rewind exceeded the server's declared lag compensation policy.
- **1**: Not emitted by this lens: observed rewind overruns score 0 and an over-wide declared policy scores 2.
- **2**: Observed rewinds stayed inside the server's declared policy, but the declared policy itself exceeds the profile maximum.
- **3**: Not emitted by this lens: staying inside both declared and profile limits scores 4.
- **4**: Observed rewinds stay within the declared policy, and the declared policy stays at or below the profile maximum.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### parity:1 Same action rules for humans, bots and scripted input

- **0**: Bots produced a different server decision-log SHA-256 digest than human input on the same action script.
- **1**: A parityCases receipt mismatched its approved inputPath label.
- **2**: Bot rules matched humans, but scripted input followed a different action-rule digest, or a parityCases receipt disagreed with the human decision-log digest.
- **3**: Not emitted by this lens: identical rules across humans, bots and scripts scores 4.
- **4**: Humans, bots and scripted input produce matching 64-hex SHA-256 server decision-log digests on the same action script across all approved `parityCases` receipts.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Run one shared action script through human, bot and scripted input paths and compare 64-hex SHA-256 server decision-log digests.

Match each case in `profile.cases.parityCases` with one row in `receipts.parityCases` by id. Each row needs liveSha and a trace artifact ID. Required fields are inputPath (text), scriptCases (positive), decisionDigest (sha256).

Cover every combination of inputPath from profile.parityPaths.

- `inputPath == case.inputPath` caps the line at 1 on failure.
- `decisionDigest == pack.metrics.actionParity.humanRules` caps the line at 2 on failure.

### parity:2 Input assist matches declared design per device (only with input assists)

- **0**: A device's measured assist strength deviated from its declared per-device target by more than the allowed tolerance.
- **1**: Aggregate maxDeviationPct exceeded tolerance, or a device receipt carried an out-of-range strength or wrong expectedPct.
- **2**: Per-device deviations stayed inside tolerance, but fewer devices were measured than declared in profile.assistDevices.
- **3**: Not emitted by this lens: passing every declared device's target scores 4.
- **4**: Every declared device's measured assist strength matches its per-device target within tolerance across all approved `assistDevices` cases.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Compare each supported device's measured assist strength against its owner-declared per-device target within maxAssistDeltaPct.

Match each case in `profile.cases.assistDevices` with one row in `receipts.assistDevices` by id. Each row needs liveSha and a trace artifact ID. Required fields are device (text), expectedPct (number), strengthPct (number).

Cover every combination of device from profile.assistDevices.

Compute `deltaPct` using `absdiff(strengthPct, expectedPct)`.

- `device == case.device` caps the line at 1 on failure.
- `expectedPct == case.expectedPct` caps the line at 1 on failure.
- `strengthPct >= 0` caps the line at 1 on failure.
- `strengthPct <= 100` caps the line at 1 on failure.
- `deltaPct <= profile.maxAssistDeltaPct` caps the line at 0 on failure.

### exposure-and-abuse:1 Hidden information stays hidden

- **0**: The server sent hidden state (such as hidden units, obscured entities or another player's hand) to a client that should not see it.
- **1**: Not emitted by this lens: leaked hidden state scores 0 and distance-only filtering scores 2.
- **2**: Zero hidden state leaked in sampled cases, but visibility filtering relies on distance alone without line-of-sight or ownership checks.
- **3**: Not emitted by this lens: zero leaks with proper ownership or visibility filtering scores 4.
- **4**: Hidden information (behind cover, under fog of war, or in an opponent's hand) is never sent to unauthorized clients and does not rely on distance alone.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### exposure-and-abuse:2 Flooding, malformed packets, connection abuse

- **0**: One or more malformed messages crashed or wedged the server.
- **1**: Not emitted by this lens: malformed crashes score 0 and rate-limit overruns or under-sized flood tests score 2.
- **2**: Malformed messages caused zero crashes, but peak accepted messages per connection or connections per second exceeded the owner limits, or submitted rates did not exceed the limits to exercise the limiters.
- **3**: Not emitted by this lens: surviving malformed packets within the per-connection message and connection rate limits scores 4.
- **4**: Under submitted per-connection message and connection rates that exceed the profile limits, malformed messages cause zero crashes and accepted rates stay at or below the profile maximums.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### recovery-and-detection:1 Reconnect and duplicate-join handling

- **0**: A duplicate join on the same account was accepted into the session.
- **1**: Not emitted by this lens: duplicate joins score 0 and reconnect leaks or untested join paths score 2.
- **2**: Duplicate joins were blocked, but reconnecting leaked or duplicated session state, or zero duplicate-join or reconnect attempts were tested.
- **3**: Not emitted by this lens: clean duplicate-join and reconnect handling across tested paths scores 4.
- **4**: Tested duplicate joins are rejected and tested reconnects preserve state without leaks or duplication.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### recovery-and-detection:2 Automatic detection meets its error budgets

- **0**: The honest test set excluded players on assistive input devices.
- **1**: Observed false positive or false negative rate directly exceeded the approved budget.
- **2**: Point error rates met the budget, but the 95% Wilson upper bound exceeded the budget because the labelled sample is too small or too close to the limit.
- **3**: Not emitted by this lens: passing assistive inclusion and both 95% Wilson bounds scores 4.
- **4**: Honest test set includes assistive input, and both the point rates and 95% Wilson upper bounds stay within the approved false positive and false negative budgets.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
