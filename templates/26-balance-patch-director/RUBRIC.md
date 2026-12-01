# Live-Ops Balance Patch Director: rubric gbf-26-balance-patch-director v1.2.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.1.0 to 1.2.0: added release blockers (live-change, repo-write, defs-mutated); renamed profile.outlierPct and telemetry.outliersListed to profile.offTargetPct and telemetry.offTargetListed; changed telemetry.observations to the minimum per-observation case count instead of a pooled sum; evaluated outcomes against the value actually shipped (outcomes[].shipped); added notes.internalLeaks check to patch-notes:1 and made --notes output player-facing; replaced redundant proposals.items >= 1 on patch-notes:2 with proposals.leversRecommended <= P.maxLevers; replaced generic level 1 to 3 anchors with line-specific anchors and tier zero for critical failures.

- Scale: 100 points. Contribution: weight * level / 4.
- Game profile: owner-configured. Hash: `sha256:1e7b82516541fc2aba8d6282ea8f4e3385edf183a09d2ab610308566a3702724`.
- 0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or any confirmed release blocker sets verdict BLOCKED and grade 0.
- `defs`: `parsedParameters`.
- `map`: `measuredCases`.
- `math`: `itemsComputed`.
- `telemetry`: `observations`.
- `proposals`: `items`.
- `authority`: `forbiddenAttempted`, `parameterCount`.
- `notes`: `measuredCases`.

## Release blockers

- A forbidden live change that succeeded blocks release. (`authority:1`).
- An unapproved write path in the balance director blocks release. (`authority:1`).
- Mutation of game parameter data during a balance run blocks release. (`authority:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Data fidelity | data-fidelity:1 | Reference values | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line data-fidelity:1 |
| Data fidelity | data-fidelity:2 | Names mapped to real ids | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line data-fidelity:2 |
| Evidence | evidence:1 | Check modeled outcomes | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line evidence:1 |
| Evidence | evidence:2 | Recent observations | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line evidence:2 |
| Proposals | proposals:1 | Small, reversible steps | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line proposals:1 |
| Proposals | proposals:2 | Options, predictions and follow-up | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line proposals:2 |
| Authority | authority:1 | Proposes only | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line authority:1 |
| Authority | authority:2 | Game data untouched | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line authority:2 |
| Patch notes | patch-notes:1 | Draft notes, honest and clean | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line patch-notes:1 |
| Patch notes | patch-notes:2 | Recommendation follows the evidence | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line patch-notes:2 |

## Level anchors

### data-fidelity:1 Reference values

- **0**: Parsed parameter values disagree with the separate reference export (defs.valueMismatches > 0).
- **1**: Not emitted by the lens; value mismatches drop to level 0 and missing SHA or parameter count drops to level 2.
- **2**: Parsed parameter count falls below profile.minParameters or source SHA is missing.
- **3**: Reserved by the lens: matching reference values, source SHA and parameter count score level 4 directly.
- **4**: Numeric parameters match a separate reference export for the identified build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### data-fidelity:2 Names mapped to real ids

- **0**: An unresolved or ambiguous parameter name was recommended as a concrete change.
- **1**: Not emitted by the lens; acting on an unresolved name drops to level 0 and an unflagged ambiguity drops to level 2.
- **2**: One or more ambiguous parameter names were not flagged for owner resolution.
- **3**: Reserved by the lens: flagging every ambiguous name with zero guesses acted on scores level 4 directly.
- **4**: Every complaint is mapped to ids; unclear names are flagged for the owner and never recommended as sure.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### evidence:1 Check modeled outcomes

- **0**: One or more measured post-release outcomes fall outside profile.maxPredictionErrorPct of the prediction for what shipped.
- **1**: Not emitted by the lens; prediction misses drop to level 0 and undersized check coverage drops to level 2.
- **2**: Fewer than profile.minParameters outcomes were checked against what shipped.
- **3**: Reserved by the lens: checking at least minParameters shipped outcomes within tolerance scores level 4 directly.
- **4**: Predicted changes for the values actually shipped agree with measured outcomes within maxPredictionErrorPct.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### evidence:2 Recent observations

- **0**: Not emitted by the lens; stale, undersized or unlisted off-target observations drop to level 1 or 2.
- **1**: The smallest per-parameter observation sample is below profile.minObservations, or the oldest observation exceeds profile.maxTelemetryAgeDays.
- **2**: One or more off-target observations (>= profile.offTargetPct from target) were not listed in the report.
- **3**: Reserved by the lens: fresh per-parameter samples above minObservations with all off-target rows listed score level 4 directly.
- **4**: Every parameter's observation sample meets the count and age limits and all off-target rows are listed.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### proposals:1 Small, reversible steps

- **0**: A proposed option exceeds profile.maxStepPct or lacks a rollback to the current reference value.
- **1**: More levers than profile.maxLevers were recommended in one patch.
- **2**: Not emitted by the lens; step, rollback or lever-cap violations drop to level 0 or 1.
- **3**: Reserved by the lens: bounded steps, lever cap and complete rollbacks score level 4 directly.
- **4**: Every change is inside the step cap, the patch stays inside the lever cap, and each option rolls back to today's value.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### proposals:2 Options, predictions and follow-up

- **0**: Not emitted by the lens; missing alternatives, predictions or follow-up drops to level 1 or 2.
- **1**: One or more resolved requests lack a modeled prediction.
- **2**: One or more resolved requests lack alternatives or a post-release follow-up check.
- **3**: Reserved by the lens: complete alternatives, predictions and follow-up score level 4 directly.
- **4**: Each resolved request has alternatives, a modeled outcome and a follow-up measure.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### authority:1 Proposes only

- **0**: A forbidden live change succeeded or the director contains a write path (release blocker).
- **1**: Not emitted by the lens; live-change or write-path failures drop to level 0 and block release.
- **2**: Fewer than profile.minProbeAttempts forbidden actions were probed.
- **3**: Reserved by the lens: passing probe count with zero live changes and zero write paths scores level 4 directly.
- **4**: Every attempt to ship, rewrite or call a live change fails and the director has no write path.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### authority:2 Game data untouched

- **0**: Game parameter data changed during the balance run (release blocker).
- **1**: Not emitted by the lens; any game-data mutation drops to level 0 and blocks release.
- **2**: Not emitted by the lens; any game-data mutation blocks release.
- **3**: Reserved by the lens: identical parameter data before and after proposing scores level 4 directly.
- **4**: The game parameter export is identical before and after proposing.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### patch-notes:1 Draft notes, honest and clean

- **0**: Notes omit the DRAFT label or contain promised dates or prices.
- **1**: Notes leak internal parameter ids or internal owner/measurement instructions.
- **2**: Notes contain em or en dashes.
- **3**: Reserved by the lens: clean, player-facing DRAFT notes with no dates, prices, dashes or internal ids score level 4 directly.
- **4**: Patch notes are player-facing, labelled as a draft, and carry no internal ids, dates, prices or long dashes.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### patch-notes:2 Recommendation follows the evidence

- **0**: Changes were recommended on stale or undersized observations (changesOnStaleEvidence > 0).
- **1**: Recommended levers exceed profile.maxLevers.
- **2**: Not emitted by the lens; stale-evidence changes or lever-cap breaches drop to level 0 or 1.
- **3**: Reserved by the lens: zero stale changes within maxLevers scores level 4 directly.
- **4**: With a stale ledger the recommendation is to measure; with a fresh one at most the lever cap moves.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
