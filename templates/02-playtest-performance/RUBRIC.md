# Game Playtest and Performance Director: rubric gbf-02-playtest-performance v0.6.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

0.1.0 to 0.2.0: Added frame pacing checks, extraFrameBudgetsMs, profile-driven minimums, trace-to-liveSha verification and concrete anchors. 0.2.0 to 0.3.0: Added range guards on shares, frame times, pacing deltas, capture minutes, heap values and counts so impossible values read U; normalized hitches on performance:1 to hitches per minute (hitchesPerMinMax with captureMinutes) and added consecutive frame-to-frame pacing delta (frameDeltaMs against pacingDeltaP95MaxMs); replaced self-reported profilesMeasured and primary duplication on performance:2 with coversTasks over extraProfiles and deviceProfiles; updated coverage:2 to record traceReportedSha alongside owner confirmation and capture conditions; raised example minFrameSamples to 1800 (30 s at 60 Hz). 0.3.0 to 0.4.0: Redefined performance:1 primaryFrameMs as per-frame present intervals, derived capture length directly from sum(primaryFrameMs) / 60000 (removing self-reported captureMinutes), and added a range guard requiring len(frameDeltaMs) == len(primaryFrameMs) - 1; added crash-free-below-budget (stability:1) and wrong-build-trace (coverage:2) release blockers; added profile.openingJourney and profile.coreJourney nonEmpty guards on journeys:1 and journeys:2; replaced computed-gate anchor wording with plain lens wording. 0.4.0 to 0.5.0: Required raw present-interval arrays (frameMs) on every performance.deviceProfiles row on performance:2 and added automatic engine/check-intake.mjs verification in build-pack.mjs to enforce traceReportedSha against liveSha, exact consecutive frameDeltaMs values, and derived extra-device p95Ms values before packing. 0.5.0 to 0.6.0: Added profile.minStabilitySessions (tier-4 sample floor with >= 1 tier-u guard on stability:1); added profile.primaryDevice (nonEmpty) and profile.refreshHz (> 0) tier-u guards on performance:1; replaced inline frameMs arrays on performance:2 deviceProfiles rows with trace (CSV name under traces/), sampleCount (with >= 1 tier-u guard and tier-4 floor profile.minExtraFrameSamples) and derived p95Ms (> 0 tier-u guard), verified against raw CSV traces by engine/check-intake.mjs so large real captures stay compact; moved suggested hitchThresholdMs from 33.34 ms to 25 ms (1.5x refresh interval). Line ids, weights and passAt are unchanged.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:10edc1e46464c656caa6cbab83889a1b02f3aa9f1641b6d00e09ba800a179fc7` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- Report the verdict and coverage beside the grade. When building a pack with engine/build-pack.mjs, engine/check-intake.mjs refuses mismatched traceReportedSha claims, tampered pacing deltas, and extra-device rows whose trace, sampleCount or p95Ms disagrees with raw CSV captures. In the lens, a crash-free share below crashFreeMin or identity.traceMatchesLiveSha set to false sets verdict to BLOCKED and grade to 0.

## Approved profiles

- **single-device**: The owner has one device profile in scope, so additional device lines are not scored. Select only after the owner approves it, before scoring. Weights: journeys:1 = 10, journeys:2 = 10, scenarios:1 = 10, scenarios:2 = 10, stability:1 = 10, stability:2 = 10, performance:1 = 20, performance:2 = 0, coverage:1 = 10, coverage:2 = 10.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.


## Release blockers

- Crash-free session share fell below profile crashFreeMin. (`stability:1`).
- Captured traces did not match the declared liveSha on the pack. (`coverage:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Journeys | journeys:1 | Opening journey completes inside the time budget | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line journeys:1 |
| Journeys | journeys:2 | Core journey completes on each required viewport | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line journeys:2 |
| Scenarios | scenarios:1 | Planned scenarios have a trace | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line scenarios:1 |
| Scenarios | scenarios:2 | Failed scenarios are recorded and explained | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line scenarios:2 |
| Stability | stability:1 | Sessions stay crash-free, with errors explained | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line stability:1 |
| Stability | stability:2 | Repeated sessions do not grow memory past the slope budget | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line stability:2 |
| Performance | performance:1 | Primary device present intervals and pacing stay inside budget | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line performance:1 |
| Performance | performance:2 | Additional required device profiles stay inside their budgets | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line performance:2 |
| Coverage | coverage:1 | Required viewports and seeds were run | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line coverage:1 |
| Coverage | coverage:2 | Capture conditions and build-match confirmation recorded | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line coverage:2 |

## Level anchors

### journeys:1 Opening journey completes inside the time budget

- **0**: Opening completion share fell below profile openingShareFloor (most attempts failed to finish).
- **1**: p95 opening duration exceeded profile openingBudgetS.
- **2**: p95 opening duration met budget, but completion share stayed below profile openingShareMin.
- **3**: p95 duration and completion share met budget, but fewer than minOpeningAttempts attempts were recorded.
- **4**: p95 opening duration is inside openingBudgetS, completion share meets openingShareMin, and at least minOpeningAttempts attempts were recorded.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### journeys:2 Core journey completes on each required viewport

- **0**: At least one required viewport did not complete the core journey.
- **1**: Every required viewport finished once, but core completion share fell below profile coreShareMin.
- **2**: Not emitted by this lens; low completion share scores 1 and a missing viewport scores 0.
- **3**: Not emitted by this lens; covering every required viewport at or above coreShareMin earns level 4.
- **4**: Every required viewport has a completed core journey trace and completion share meets or exceeds coreShareMin.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### scenarios:1 Planned scenarios have a trace

- **0**: One or more planned scenarios have no trace (scenarios.missingTrace > 0).
- **1**: Not emitted by this lens; missing traces score 0 and too few planned scenarios score 2.
- **2**: Every planned scenario has a trace, but fewer than profile scenariosMin scenarios were planned.
- **3**: Not emitted by this lens; tracing at least scenariosMin planned scenarios earns level 4.
- **4**: At least profile scenariosMin scenarios were planned and every one has a recorded trace.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### scenarios:2 Failed scenarios are recorded and explained

- **0**: One or more failed scenarios left no failure record (scenarios.failedUnrecorded > 0).
- **1**: Failures were recorded, but at least one is neither explained nor tagged as an accepted known issue.
- **2**: Not emitted by this lens; unexplained failures score 1 and unrecorded failures score 0.
- **3**: Not emitted by this lens; recording and explaining every failed scenario earns level 4.
- **4**: Every failed scenario has a record and is explained or tagged as a known issue the owner already accepted.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### stability:1 Sessions stay crash-free, with errors explained

- **0**: Crash-free session share fell below profile crashFreeMin (blocks release with verdict BLOCKED and grade 0).
- **1**: Crash-free share met budget, but one or more console or log errors have no explanation.
- **2**: Not emitted by this lens; unexplained errors score 1, crashes below crashFreeMin score 0, and fewer than minStabilitySessions sessions score 3.
- **3**: Crash-free share met budget with zero unexplained errors, but fewer than profile minStabilitySessions sessions were measured.
- **4**: Crash-free share meets profile crashFreeMin with zero unexplained errors across at least minStabilitySessions sessions.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### stability:2 Repeated sessions do not grow memory past the slope budget

- **0**: Post-cleanup heap size grows faster than profile heapSlopeMax across repeated sessions.
- **1**: Not emitted by this lens; slope over budget scores 0 and fewer than minHeapSessions sessions score 3.
- **2**: Not emitted by this lens; slope over budget scores 0 and fewer than minHeapSessions sessions score 3.
- **3**: Heap slope stays within heapSlopeMax, but fewer than profile minHeapSessions repeated sessions were measured.
- **4**: Post-cleanup heap trend stays inside heapSlopeMax across at least minHeapSessions repeated sessions.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### performance:1 Primary device present intervals and pacing stay inside budget

- **0**: p99 present interval on the primary device exceeded profile frameP99BudgetMs (severe tail spikes).
- **1**: p95 present interval on the primary device exceeded profile frameP95BudgetMs.
- **2**: p95 and p99 met budget, but hitches per minute (derived from sum(primaryFrameMs)) exceeded hitchesPerMinMax or p95 consecutive present delta exceeded pacingDeltaP95MaxMs.
- **3**: p95, p99, hitches per minute and pacing delta met budget, but fewer than profile minFrameSamples present intervals were captured.
- **4**: Primary device p95, p99, derived hitches per minute and consecutive present-interval delta stay inside owner budgets across at least minFrameSamples frames.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### performance:2 Additional required device profiles stay inside their budgets

- **0**: At least one additional device profile in extraProfiles has no measured frame-p95 row in deviceProfiles.
- **1**: Every additional device profile in extraProfiles has a measured row, but at least one exceeded its p95 budget in extraFrameBudgetsMs.
- **2**: Not emitted by this lens; an over-budget device scores 1, a missing device row scores 0, and fewer than minExtraFrameSamples frames score 3.
- **3**: Every additional device profile stayed inside its p95 budget from a named trace, but at least one had fewer than profile minExtraFrameSamples frames.
- **4**: Every additional device profile in extraProfiles has a measured row in deviceProfiles backed by a named raw trace with at least minExtraFrameSamples frames and stayed inside its own p95 budget in extraFrameBudgetsMs.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### coverage:1 Required viewports and seeds were run

- **0**: At least one viewport in requiredViewports was skipped.
- **1**: All required viewports ran, but fewer than profile knownSeedsMin known seeds or setups were run.
- **2**: Not emitted by this lens; missing viewports score 0, short known seeds score 1 and short held-out seeds score 3.
- **3**: All required viewports and known seeds ran, but fewer than profile heldOutSeedsMin held-out seeds were run.
- **4**: All required viewports, at least knownSeedsMin known seeds and at least heldOutSeedsMin held-out seeds were run.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### coverage:2 Capture conditions and build-match confirmation recorded

- **0**: Captured traces did not match the declared liveSha (identity.traceMatchesLiveSha is false; blocks release with verdict BLOCKED and grade 0).
- **1**: Not emitted by this lens; mismatched liveSha scores 0 and missing capture conditions score 2 (missing traceReportedSha reads U).
- **2**: The trace build string was recorded and matched liveSha, but capture conditions (capture length, vsync state and power mode) were not recorded.
- **3**: Not emitted by this lens; recording traceReportedSha, confirming it matches liveSha, and recording capture conditions earns level 4.
- **4**: The trace's reported build string is recorded, the owner confirmed it matches liveSha, and capture length, vsync state and power mode are recorded.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
