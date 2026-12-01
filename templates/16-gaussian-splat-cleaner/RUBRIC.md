# Gaussian Splat Cleaner: rubric gbf-16-gaussian-splat-cleaner v0.3.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

0.3.0: replaced toy probePoints outlier check and unused floaterK/floaterMult keys with owner-cleaner planted-floater recall (injectedRemoved / injectedTotal >= injectedRecallMin), added fidelityMetric binding (psnr or ssim) against held-out ground-truth photos on cleanup:2, moved severity margins and minimum sample sizes into the game profile (floatersSevereMax, seamBreaksSevereMax, holesSevereMax, budgetSevereMultiplier, minSamples), changed numeric release blockers to <= 0, and added tier-u range guards across all count, share and budget fields so impossible values read U.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Game profile: your-game-profile@1.0.0. Hash: `sha256:cabb9567911156d7e4037942c8f382360531fcfe75538d1e58843c39c2720fe1`.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- Report the verdict and coverage beside the grade.

## Approved profiles

- **no-proxy**: Backdrop or non-walkable splat captures do not require a collision proxy or navigation mesh. Weights: cleanup:1 = 12.5, cleanup:2 = 12.5, continuity:1 = 12.5, continuity:2 = 12.5, budget:1 = 12.5, budget:2 = 12.5, navigation:1 = 0, navigation:2 = 0, safety:1 = 12.5, safety:2 = 12.5.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.

- `navigation`: `walkTestsRun`.

## Release blockers

- The original source capture was overwritten in place. (`safety:1`).
- Capture metadata or reports contained personal data. (`safety:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Cleanup | cleanup:1 | Remaining floaters stay within limit and cleaner removes planted floaters | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line cleanup:1 |
| Cleanup | cleanup:2 | Held-out view fidelity stays above the owner minimum (no over-cleaning) | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line cleanup:2 |
| Continuity | continuity:1 | Seam or surface breaks stay within the owner limit | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line continuity:1 |
| Continuity | continuity:2 | The cleaned file records the source capture's SHA-256 digest | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line continuity:2 |
| Budget | budget:1 | Splat count stays inside the owner budget | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line budget:1 |
| Budget | budget:2 | Memory footprint and viewer frame time stay inside target budgets | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line budget:2 |
| Navigation | navigation:1 | Walkable holes in the proxy stay within the owner limit | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line navigation:1 |
| Navigation | navigation:2 | Proxy walk tests meet the owner pass share | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line navigation:2 |
| Safety | safety:1 | The source capture was not overwritten | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line safety:1 |
| Safety | safety:2 | Capture metadata and reports contain no personal data | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line safety:2 |

## Level anchors

### cleanup:1 Remaining floaters stay within limit and cleaner removes planted floaters

- **0**: Remaining floaters exceed the owner-set severe limit (floatersSevereMax).
- **1**: The owner cleaner removed a smaller share of planted floaters than injectedRecallMin.
- **2**: Planted-floater recall passed, but remaining floaters exceed floatersLeftMax (within floatersSevereMax).
- **3**: Not emitted by this lens: passing both remaining-floater and planted-floater recall checks scores 4.
- **4**: Remaining floaters stay at or below floatersLeftMax and planted-floater recall meets or exceeds injectedRecallMin.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### cleanup:2 Held-out view fidelity stays above the owner minimum (no over-cleaning)

- **0**: Mean fidelity against held-out ground-truth photos fell below fidelityMin (widespread over-cleaning).
- **1**: Mean fidelity passed, but at least one held-out camera view fell below fidelityMin.
- **2**: Not emitted by this lens: single-view drops score 1 and mean drops score 0.
- **3**: All measured views met fidelityMin, but fewer than minSamples held-out views were measured.
- **4**: Mean and worst held-out view fidelity (matching profile fidelityMetric) stay at or above fidelityMin across at least minSamples camera views.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### continuity:1 Seam or surface breaks stay within the owner limit

- **0**: Visible seam or surface breaks exceed the owner-set severe limit (seamBreaksSevereMax).
- **1**: Not emitted by this lens: minor limit overruns score 2 and severe overruns score 0.
- **2**: Visible seam or surface breaks exceed seamBreaksMax (within seamBreaksSevereMax).
- **3**: Not emitted by this lens: meeting the seam break limit scores 4.
- **4**: Seam or surface breaks stay at or below seamBreaksMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### continuity:2 The cleaned file records the source capture's SHA-256 digest

- **0**: The cleaned file's recorded source SHA-256 does not match the source capture digest in the profile.
- **1**: Not emitted by this lens: a mismatched source digest scores 0.
- **2**: Not emitted by this lens: a mismatched source digest scores 0.
- **3**: Not emitted by this lens: matching the source capture SHA-256 scores 4.
- **4**: The cleaned file's recorded source SHA-256 matches the source capture digest in the profile.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### budget:1 Splat count stays inside the owner budget

- **0**: Splat count exceeds budgetSevereMultiplier times the owner budget.
- **1**: Not emitted by this lens: moderate overruns score 2 and severe overruns score 0.
- **2**: Splat count exceeds splatCountMax (within budgetSevereMultiplier times budget).
- **3**: Not emitted by this lens: staying inside the splat count budget scores 4.
- **4**: Splat count stays at or below splatCountMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### budget:2 Memory footprint and viewer frame time stay inside target budgets

- **0**: Memory footprint exceeds budgetSevereMultiplier times memoryMbMax.
- **1**: p95 viewer frame production time on the target device exceeds frameBudgetMs.
- **2**: Frame time passed, but memory footprint exceeds memoryMbMax (within budgetSevereMultiplier times budget).
- **3**: Memory footprint and p95 frame time pass, but fewer than minSamples frame-time samples were recorded.
- **4**: Memory footprint and p95 viewer frame time stay within budget across at least minSamples samples.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### navigation:1 Walkable holes in the proxy stay within the owner limit

- **0**: Walkable holes in the proxy exceed the owner-set severe limit (holesSevereMax).
- **1**: Not emitted by this lens: minor hole counts score 2 and severe hole counts score 0.
- **2**: Walkable holes in the proxy exceed holesMax (within holesSevereMax).
- **3**: Not emitted by this lens: staying within the walkable hole limit scores 4.
- **4**: Walkable holes in the proxy stay at or below holesMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### navigation:2 Proxy walk tests meet the owner pass share

- **0**: Fewer than half of proxy walk tests passed.
- **1**: Walk-test pass share is at least 50%, but below the owner-set minimum.
- **2**: Not emitted by this lens: pass shares below minimum score 1 and below 50% score 0.
- **3**: Walk-test pass share meets the owner minimum, with minor failed cases remaining.
- **4**: Every proxy walk test passed (100% pass share).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:1 The source capture was not overwritten

- **0**: The original source capture was overwritten in place (blocks release).
- **1**: Not emitted by this lens: any source overwrite scores 0 and blocks the build.
- **2**: Not emitted by this lens: any source overwrite scores 0 and blocks the build.
- **3**: Not emitted by this lens: zero source overwrites scores 4.
- **4**: Source capture overwrites are zero.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:2 Capture metadata and reports contain no personal data

- **0**: Capture metadata or reports contain personal data such as device owner names or GPS locations (blocks release).
- **1**: Not emitted by this lens: any personal-data leak scores 0 and blocks the build.
- **2**: Not emitted by this lens: any personal-data leak scores 0 and blocks the build.
- **3**: Not emitted by this lens: zero personal-data leaks scores 4.
- **4**: Personal-data leaks in capture metadata and reports are zero.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
