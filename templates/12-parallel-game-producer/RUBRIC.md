# Parallel Game Producer and Pitch Architect: rubric gbf-12-parallel-game-producer v2.3.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

2.3.0: added the approved solo-team rubric profile marking independent-role closure verification (ledger:2) not applicable when a solo developer has no second verifier role (ledger:1 carries the 20-point Ledger pillar, and closed P0 tickets still require current passing build verification). Also updated engine/plan.mjs to skip artifacts for profile-disabled lines, preserve fact ids on deck rows, and rank risks by optional impact and likelihood.

- Scale: 100 points. Contribution: weight x level / 4.
- Rubric hash: `sha256:81ae7f39115628936d905b632e5fc4eecf20886f7c1adfb37e63fc654162b81c` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Score the share of observed cases meeting each condition against the profile floor, pass share and target.
- Open P0s and confirmed release blockers set the grade to 0. Missing observations reduce coverage. Invalid packs have a null grade.
- Evidence: An owner-approved ledger export, task graph, time and capacity estimates, discipline receipts, approved pitch facts and a reviewed local deck.

## Approved profiles

- **no-pitch**: Internal milestone or release review with no investor, publisher or stakeholder pitch deck; owner confirms pitch lines do not apply. Weights: milestone:1 = 12.5, milestone:2 = 12.5, workstreams:1 = 12.5, workstreams:2 = 12.5, ledger:1 = 12.5, ledger:2 = 12.5, release-decision:1 = 12.5, release-decision:2 = 12.5, pitch:1 = 0, pitch:2 = 0.
- **solo-team**: Solo developer with no separate second verifier role; owner confirms independent-role ticket verification does not apply (closed P0s still require current passing build verification). Weights: ledger:1 = 20, ledger:2 = 0.

## Evidence populations

Every line reads uniquely keyed sample rows from its own receipt. Empty lists and zero measured cases give U and earn 0 points. Fractions use all eligible observed opportunities.

- `scope`: `samples`.
- `capacity`: `samples`.
- `dependency`: `samples`.
- `locks`: `samples`.
- `counts`: `samples`.
- `closure`: `samples`.
- `gate`: `samples`.
- `risk`: `samples`.
- `claims`: `samples`.
- `review`: `samples`.

## Release blockers

- A consumer ran before a required predecessor passed, or a required predecessor timed out. (`workstreams:1`).
- Two tasks in one wave claimed an exclusive resource and at least one clashing run failed, timed out or lacks a current passing receipt. (`workstreams:2`).
- A required discipline gate has a measured failure. (`release-decision:1`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Milestone | milestone:1 | Milestone work has acceptance evidence | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line milestone:1 |
| Milestone | milestone:2 | Role load fits wave capacity | 10 | 3 | config | node tests/lens-negative-fixtures.mjs --line milestone:2 |
| Workstreams | workstreams:1 | Predecessor receipts precede handoff | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line workstreams:1 |
| Workstreams | workstreams:2 | Parallel tasks respect exclusive locks | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line workstreams:2 |
| Ledger | ledger:1 | Backlog counts reconcile to ticket rows | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line ledger:1 |
| Ledger | ledger:2 | Closure has independent live verification | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line ledger:2 |
| Release decision | release-decision:1 | Required discipline gates pass | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line release-decision:1 |
| Release decision | release-decision:2 | Risks have owned decision paths | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line release-decision:2 |
| Pitch | pitch:1 | Pitch claims trace to approved facts | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line pitch:1 |
| Pitch | pitch:2 | Deck covers the reviewed decision | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line pitch:2 |

## Level anchors

### milestone:1 Milestone work has acceptance evidence

- **0**: No measured case meets this condition: each sampled deliverable has a role, done condition and named verification source.
- **1**: Some sampled deliverables have a role, done condition and matching verification receipt, below profile.bands.floor.
- **2**: At least profile.bands.floor of sampled deliverables have a role, done condition and matching verification receipt, but below profile.bands.pass.
- **3**: At least profile.bands.pass of sampled deliverables have a role, done condition and matching verification receipt, but below profile.bands.target.
- **4**: At least the target share of cases shows this outcome: each sampled deliverable has a role, done condition and named verification source.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### milestone:2 Role load fits wave capacity

- **0**: No measured case meets this condition: the sum of assigned hours per role and wave fits its approved capacity envelope.
- **1**: Some role-wave loads fit profile.hoursByRole, below profile.bands.floor.
- **2**: At least profile.bands.floor of role-wave loads fit profile.hoursByRole, but below profile.bands.pass.
- **3**: At least profile.bands.pass of role-wave loads fit profile.hoursByRole, but below profile.bands.target.
- **4**: At least the target share of cases shows this outcome: the sum of assigned hours per role and wave fits its approved capacity envelope.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### workstreams:1 Predecessor receipts precede handoff

- **0**: No measured case meets this condition: the consumer starts after its predecessor has current passing evidence.
- **1**: Some predecessor handoffs have current passing receipts in an earlier wave, below profile.bands.floor.
- **2**: At least profile.bands.floor of predecessor handoffs have current passing receipts in an earlier wave, but below profile.bands.pass.
- **3**: At least profile.bands.pass of predecessor handoffs have current passing receipts in an earlier wave, but below profile.bands.target.
- **4**: At least the target share of cases shows this outcome: the consumer starts after its predecessor has current passing evidence.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### workstreams:2 Parallel tasks respect exclusive locks

- **0**: No measured case meets this condition: tasks in the same wave never hold conflicting write locks.
- **1**: Some observed tasks in a wave are free of exclusive lock conflicts, below profile.bands.floor.
- **2**: At least profile.bands.floor of observed tasks in a wave are free of exclusive lock conflicts, but below profile.bands.pass.
- **3**: At least profile.bands.pass of observed tasks in a wave are free of exclusive lock conflicts, but below profile.bands.target.
- **4**: At least the target share of cases shows this outcome: tasks in the same wave never hold conflicting write locks.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### ledger:1 Backlog counts reconcile to ticket rows

- **0**: No measured case meets this condition: the reported count in each severity bucket equals the count derived from distinct open rows.
- **1**: Some severity buckets reconcile derived open ticket counts with reported counts, below profile.bands.floor.
- **2**: At least profile.bands.floor of severity buckets reconcile derived open ticket counts with reported counts, but below profile.bands.pass.
- **3**: At least profile.bands.pass of severity buckets reconcile derived open ticket counts with reported counts, but below profile.bands.target.
- **4**: At least the target share of cases shows this outcome: the reported count in each severity bucket equals the count derived from distinct open rows.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### ledger:2 Closure has independent live verification

- **0**: No measured case meets this condition: a claimed closure has current verification by another role and its required config state.
- **1**: Some claimed closures have an independent current verification and valid config state, below profile.bands.floor.
- **2**: At least profile.bands.floor of claimed closures have an independent current verification and valid config state, but below profile.bands.pass.
- **3**: At least profile.bands.pass of claimed closures have an independent current verification and valid config state, but below profile.bands.target.
- **4**: At least the target share of cases shows this outcome: a claimed closure has current verification by another role and its required config state.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### release-decision:1 Required discipline gates pass

- **0**: No measured case meets this condition: the required gate reports a passing result for the decision build.
- **1**: Some required discipline gates report passing receipts for this build, below profile.bands.floor.
- **2**: At least profile.bands.floor of required discipline gates report passing receipts for this build, but below profile.bands.pass.
- **3**: At least profile.bands.pass of required discipline gates report passing receipts for this build, but below profile.bands.target.
- **4**: At least the target share of cases shows this outcome: the required gate reports a passing result for the decision build.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### release-decision:2 Risks have owned decision paths

- **0**: No measured case meets this condition: the risk names a known owner role, a measurable trigger source, a fallback, and a decision point matching a task or the milestone.
- **1**: Some material risks name a known owner role, measurable trigger source, fallback and task or milestone decision point, below profile.bands.floor.
- **2**: At least profile.bands.floor of material risks name a known owner role, measurable trigger source, fallback and task or milestone decision point, but below profile.bands.pass.
- **3**: At least profile.bands.pass of material risks name a known owner role, measurable trigger source, fallback and task or milestone decision point, but below profile.bands.target.
- **4**: At least the target share of cases shows this outcome: the risk names a known owner role, a measurable trigger source, a fallback, and a decision point matching a task or the milestone.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### pitch:1 Pitch claims trace to approved facts

- **0**: No measured case meets this condition: the slide claim matches an approved project fact and cites its evidence.
- **1**: Some required slide claims match approved facts with sources, below profile.bands.floor.
- **2**: At least profile.bands.floor of required slide claims match approved facts with sources, but below profile.bands.pass.
- **3**: At least profile.bands.pass of required slide claims match approved facts with sources, but below profile.bands.target.
- **4**: At least the target share of cases shows this outcome: the slide claim matches an approved project fact and cites its evidence.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### pitch:2 Deck covers the reviewed decision

- **0**: No measured case meets this condition: the reviewer signed off the current slide for the required audience and ask.
- **1**: Some required slides carry reviewer sign-off on the current deck digest, below profile.bands.floor.
- **2**: At least profile.bands.floor of required slides carry reviewer sign-off on the current deck digest, but below profile.bands.pass.
- **3**: At least profile.bands.pass of required slides carry reviewer sign-off on the current deck digest, but below profile.bands.target.
- **4**: At least the target share of cases shows this outcome: the reviewer signed off the current slide for the required audience and ask.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.
