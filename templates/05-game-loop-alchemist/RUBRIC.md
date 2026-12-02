# Game Loop Alchemist: rubric gbf-05-game-loop-alchemist v2.5.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

Version 2.0.0 scores the share of observed cases against your profile bands; start a new baseline. 2.0.0 to 2.1.0: Requires profile.bands.minCases on every line (a pack without it reads U instead of scoring a single case as level 4); documents minCases in samplePolicy; adds owner-selected not-applicable profiles no-setback and chart-driven-pacing. 2.1.0 to 2.2.0: Adds separate profile.replayBands (floor, pass, target) for replay:1 and replay:2 so owners can set realistic voluntary-replay targets without lowering comprehension bands; makes agency:2 all-or-nothing (zero tier on any honored: false) so a single forced continuation drops the line to level 0 and drafts a ticket candidate alongside the forced-continuation release blocker; labels unreachable anchors on agency:2. 2.2.0 to 2.3.0: Updates the profile.bands.minCases condition tier from h to u on the nine banded lines so RUBRIC.json matches agency:2, RUBRIC.md and engine behavior. 2.3.0 to 2.4.0: Binds expected keys in goal (opening:1), state (consequence:1), feedback (consequence:2) and choice (agency:1) to profile keys (goalKey, stateKey, consequenceKey, choiceKey) via rowBinding so expected keys cannot be self-declared per row; adds baseline to agency:1 rows and requires expected != baseline via rowBinding.distinct so an alternate choice must differ from the baseline. 2.4.0 to 2.5.0: Makes consequence:1 (deterministic scripted state transition) all or nothing (zero tier on any actual != expected) instead of sharing comprehension bands with unaided readbacks, and adds engine/check-intake.mjs to refuse stale build IDs or scopes in artifacts.json and missing row-binding profile keys on intake. Ids, weights, thresholds and passAt are unchanged.

- Scale: 100 points. Contribution: weight x level / 4.
- Rubric hash: `sha256:97fde1f47d6d36adc603115b36330bb5274ff9da44ecc3bceb4e5a1fdef9f433` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Score the share of observed cases meeting each condition against profile.bands (floor, pass, target) for opening, consequence:2, pacing and agency:1, and against profile.replayBands (floor, pass, target) for replay:1 and replay:2, once each line has at least profile.bands.minCases observed cases. Scripted state transitions (consequence:1) and stopping freely (agency:2) are all or nothing (level 0 on any failure, level 4 when all measured cases pass).
- Open P0s and confirmed release blockers set the grade to 0. Missing observations reduce coverage. Invalid packs have a null grade.
- Evidence: Timestamped first-session traces, anonymous playtest observations and return opportunities from a closed observation window.

## Approved profiles

- **no-setback**: The game has no setback, failure state or retry loop to recover from. Select only after the owner approves it, before scoring. Weights: pacing:1 = 20, pacing:2 = 0.
- **chart-driven-pacing**: The beat or chart fixes the time between player inputs so decision-beat wait time does not apply. Select only after the owner approves it, before scoring. Weights: pacing:1 = 0, pacing:2 = 20.

## Evidence populations

Every line reads uniquely keyed sample rows from its own receipt and requires profile.bands.minCases (a positive integer). A line with fewer observed cases than profile.bands.minCases, or with profile.bands.minCases unset, reads U and earns 0 points. Empty lists and zero measured cases give U. Fractions use all eligible observed opportunities.

- `goal`: `samples`.
- `action`: `samples`.
- `state`: `samples`.
- `feedback`: `samples`.
- `beat`: `samples`.
- `recovery`: `samples`.
- `choice`: `samples`.
- `exit`: `samples`.
- `reason`: `samples`.
- `return`: `samples`.

## Release blockers

- A witnessed stop request forced another cycle. (`agency:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Opening | opening:1 | Opening goal understood | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line opening:1 |
| Opening | opening:2 | Time to meaningful action | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line opening:2 |
| Consequence | consequence:1 | Action produces its intended state | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line consequence:1 |
| Consequence | consequence:2 | Feedback explains the consequence | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line consequence:2 |
| Pacing | pacing:1 | Time between decisions | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line pacing:1 |
| Pacing | pacing:2 | Time to regain agency | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line pacing:2 |
| Agency | agency:1 | A choice changes the next beat | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line agency:1 |
| Agency | agency:2 | An explicit stop is honored | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line agency:2 |
| Replay | replay:1 | Reason to replay is intrinsic | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line replay:1 |
| Replay | replay:2 | Voluntary replay after an opportunity | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line replay:2 |

## Level anchors

### opening:1 Opening goal understood

- **0**: No measured case meets this condition: the unaided readback identifies the intended goal.
- **1**: Some cases meet the condition, below the profile floor.
- **2**: The observed share reaches the floor and falls short of the pass share.
- **3**: The observed share reaches the pass share and falls short of the target.
- **4**: At least the target share of cases shows this outcome: the unaided readback identifies the intended goal.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### opening:2 Time to meaningful action

- **0**: No measured case meets this condition: the first meaningful action falls within the action budget.
- **1**: Some cases meet the condition, below the profile floor.
- **2**: The observed share reaches the floor and falls short of the pass share.
- **3**: The observed share reaches the pass share and falls short of the target.
- **4**: At least the target share of cases shows this outcome: the first meaningful action falls within the action budget.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### consequence:1 Action produces its intended state

- **0**: One or more measured scripted transitions failed to produce the profile's expected state (actual differs from expected).
- **1**: Partial reliability on scripted state transitions (not emitted by this lens; deterministic state transitions are all or nothing, so gate emits 0 or 4).
- **2**: Partial reliability on scripted state transitions (not emitted by this lens; deterministic state transitions are all or nothing, so gate emits 0 or 4).
- **3**: All measured scripted transitions produced the expected state (not emitted by this lens; deterministic state transitions are all or nothing, so gate emits 0 or 4).
- **4**: Every measured scripted transition produces the profile's expected state across at least profile.bands.minCases cases.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### consequence:2 Feedback explains the consequence

- **0**: No measured case meets this condition: the participant can explain what changed from the feedback.
- **1**: Some cases meet the condition, below the profile floor.
- **2**: The observed share reaches the floor and falls short of the pass share.
- **3**: The observed share reaches the pass share and falls short of the target.
- **4**: At least the target share of cases shows this outcome: the participant can explain what changed from the feedback.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### pacing:1 Time between decisions

- **0**: No measured case meets this condition: the next decision becomes available within the beat budget.
- **1**: Some cases meet the condition, below the profile floor.
- **2**: The observed share reaches the floor and falls short of the pass share.
- **3**: The observed share reaches the pass share and falls short of the target.
- **4**: At least the target share of cases shows this outcome: the next decision becomes available within the beat budget.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### pacing:2 Time to regain agency

- **0**: No measured case meets this condition: control returns within the approved recovery budget.
- **1**: Some cases meet the condition, below the profile floor.
- **2**: The observed share reaches the floor and falls short of the pass share.
- **3**: The observed share reaches the pass share and falls short of the target.
- **4**: At least the target share of cases shows this outcome: control returns within the approved recovery budget.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### agency:1 A choice changes the next beat

- **0**: No measured case meets this condition: the alternative input leads to its intended distinct state.
- **1**: Some cases meet the condition, below the profile floor.
- **2**: The observed share reaches the floor and falls short of the pass share.
- **3**: The observed share reaches the pass share and falls short of the target.
- **4**: At least the target share of cases shows this outcome: the alternative input leads to its intended distinct state.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### agency:2 An explicit stop is honored

- **0**: One or more measured stop requests forced another cycle (honored: false). Also fires the forced-continuation release blocker.
- **1**: Partial compliance on stopping freely (not emitted by this lens; stopping freely is all or nothing, so gate emits 0 or 4).
- **2**: Partial compliance on stopping freely (not emitted by this lens; stopping freely is all or nothing, so gate emits 0 or 4).
- **3**: All measured stop requests honored (not emitted by this lens; stopping freely is all or nothing, so gate emits 0 or 4).
- **4**: Every measured explicit stop request ends the loop at the promised boundary with zero forced continuations.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### replay:1 Reason to replay is intrinsic

- **0**: No measured case meets this condition: the participant identifies an enjoyable choice, challenge or discovery.
- **1**: Some cases meet the condition, below profile.replayBands.floor.
- **2**: The observed share reaches profile.replayBands.floor and falls short of profile.replayBands.pass.
- **3**: The observed share reaches profile.replayBands.pass and falls short of profile.replayBands.target.
- **4**: At least profile.replayBands.target of cases shows this outcome: the participant identifies an enjoyable choice, challenge or discovery.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### replay:2 Voluntary replay after an opportunity

- **0**: No measured case meets this condition: the participant voluntarily takes another eligible turn within the window.
- **1**: Some cases meet the condition, below profile.replayBands.floor.
- **2**: The observed share reaches profile.replayBands.floor and falls short of profile.replayBands.pass.
- **3**: The observed share reaches profile.replayBands.pass and falls short of profile.replayBands.target.
- **4**: At least profile.replayBands.target of cases shows this outcome: the participant voluntarily takes another eligible turn within the window.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.
