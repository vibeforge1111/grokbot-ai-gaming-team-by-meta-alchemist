# Gaussian Splat Cleaner for Game Worlds: rubric gbf-16-gaussian-splat-cleaner v0.6.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

0.6.0: moved continuity:2 sourceDigests into its own lineage metric group (lineage.json, evidence type config) so source capture digests come from a cleaned-file lineage header artifact under config/ verified by engine/check-intake.mjs rather than a typed duplicate of profile.sourceDigests; engine/check-intake.mjs also verifies cleanup.perViewDrops against preCleanupFidelity minus heldOutFidelity.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:b9c8f29ef154db9cda2d8a16fb2def0792e6d6957c3955a8a12d52645f3be4fe` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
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
| Cleanup | cleanup:2 | Held-out view fidelity stays above minimum without over-cleaning drop | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line cleanup:2 |
| Continuity | continuity:1 | Seam or surface breaks stay within the owner limit | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line continuity:1 |
| Continuity | continuity:2 | The cleaned file's lineage header records valid 64-hex SHA-256 source capture digests | 10 | 3 | config | node tests/lens-negative-fixtures.mjs --line continuity:2 |
| Budget | budget:1 | Splat count stays inside the owner budget | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line budget:1 |
| Budget | budget:2 | Memory footprint and viewer frame time stay inside target budgets | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line budget:2 |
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

### cleanup:2 Held-out view fidelity stays above minimum without over-cleaning drop

- **0**: Mean fidelity against held-out ground-truth photos fell below fidelityMin (widespread over-cleaning or poor fidelity).
- **1**: Mean fidelity passed, but at least one held-out camera view fell below fidelityMin.
- **2**: Every held-out view met fidelityMin, but mean fidelity dropped more than fidelityDropMax or a single held-out view dropped more than fidelityViewDropMax relative to the uncleaned pre-cleanup splat.
- **3**: Fidelity minimums and drop budget pass, but fewer than minHeldOutViews held-out views were measured.
- **4**: Mean and worst held-out view fidelity meet fidelityMin, mean drop stays within fidelityDropMax, worst single-view drop stays within fidelityViewDropMax, and at least minHeldOutViews views were measured.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### continuity:1 Seam or surface breaks stay within the owner limit

- **0**: Visible seam or surface breaks exceed the owner-set severe limit (seamBreaksSevereMax).
- **1**: Not emitted by this lens: minor limit overruns score 2 and severe overruns score 0.
- **2**: Visible seam or surface breaks exceed seamBreaksMax (within seamBreaksSevereMax).
- **3**: Not emitted by this lens: meeting the seam break limit scores 4.
- **4**: Seam or surface breaks stay at or below seamBreaksMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### continuity:2 The cleaned file's lineage header records valid 64-hex SHA-256 source capture digests

- **0**: The cleaned file's config lineage header sourceDigests do not match the source capture digests in the profile.
- **1**: Not emitted by this lens: mismatched source digests score 0.
- **2**: Not emitted by this lens: mismatched source digests score 0.
- **3**: Not emitted by this lens: matching valid 64-hex source digests from a config lineage header scores 4.
- **4**: Every source capture digest read from the cleaned file's config lineage header is a valid 64-hex SHA-256 and matches profile sourceDigests.
- **U**: UNMEASURED: required evidence missing, stale, non-SHA-256, missing config lineage header, or wrong build. Earns 0 points, never filed as a defect.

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
- **3**: Memory footprint and p95 frame time pass, but fewer than minFrameSamples frame-time samples were recorded.
- **4**: Memory footprint and p95 viewer frame time stay within budget across at least minFrameSamples samples.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### navigation:1 Walkable holes in the proxy stay within the owner limit

- **0**: Walkable holes in the proxy exceed the owner-set severe limit (holesSevereMax).
- **1**: Not emitted by this lens: minor hole counts score 2 and severe hole counts score 0.
- **2**: Walkable holes in the proxy exceed holesMax (within holesSevereMax).
- **3**: Not emitted by this lens: staying within the walkable hole limit scores 4.
- **4**: Walkable holes in the proxy stay at or below holesMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### navigation:2 Proxy walk tests meet the owner pass share

- **0**: Proxy walk-test pass share fell below the owner-set severe floor (walkPassSevereMin).
- **1**: Walk-test pass share met walkPassSevereMin, but fell below walkPassShareMin.
- **2**: Not emitted by this lens: pass shares below walkPassShareMin score 1 and below walkPassSevereMin score 0.
- **3**: Walk-test pass share meets walkPassShareMin, with minor failed cases remaining.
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
