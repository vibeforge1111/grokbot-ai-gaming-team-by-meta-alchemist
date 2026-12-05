# Game Balance and Live-Ops Patch Director: rubric gbf-26-balance-patch-director v1.5.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.4.0 to 1.5.0: separated evidence:1 outcome coverage into profile.minOutcomesChecked (no longer overloading minParameters) and scored prediction misses via math.oracleMismatches <= profile.maxPredictionMisses at level 2 instead of zeroing the line on one miss; updated evidence:2 so freshness and sample size are graded over observations driving a proposed or picked change while correctly held thin or stale rows are reported separately. Grades from 1.4.0 and 1.5.0 are not comparable on evidence:1.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:3c69f395e873cabe349410e3dbaea37b361ba1a24813acf86e2d796040151d20` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- 0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or any confirmed release blocker sets verdict BLOCKED and grade 0.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed positive integer counts in sampleFields (or measuredCases >= 1). Empty or zero-case groups earn U and zero points.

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
- **1**: Not emitted by the lens; value mismatches drop to level 0 and a mismatched reference SHA or low parameter count drops to level 2.
- **2**: Parsed parameter count falls below profile.minParameters or referenceGitSha does not match gitSha.
- **3**: Reserved by the lens: matching reference values, matching referenceGitSha and parameter count score level 4 directly.
- **4**: Numeric parameters match a separate reference export from the same source commit (referenceGitSha == gitSha).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### data-fidelity:2 Names mapped to real ids

- **0**: An unresolved or ambiguous parameter name was recommended or picked as a concrete change.
- **1**: Not emitted by the lens; acting on an unresolved name drops to level 0 and an unflagged ambiguity drops to level 2.
- **2**: One or more ambiguous parameter names were not flagged for owner resolution.
- **3**: Tool-generated proposal flagged every ambiguous name with zero guesses acted on, but no confirmed owner picks were supplied (pass; owner-picks earns level 4).
- **4**: Confirmed owner picks map cleanly to real parameter ids with every ambiguous name flagged for the owner and zero guesses acted on.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### evidence:1 Check modeled outcomes

- **0**: Not emitted by the lens; prediction misses beyond profile.maxPredictionMisses and undersized outcome checks drop to level 2.
- **1**: Not emitted by the lens; prediction misses and undersized outcome checks drop to level 2.
- **2**: More than profile.maxPredictionMisses measured post-release outcomes fell outside profile.maxPredictionErrorPct of the prediction for what shipped, or fewer than profile.minOutcomesChecked outcomes were checked.
- **3**: Reserved by the lens: checking at least profile.minOutcomesChecked shipped outcomes with misses within profile.maxPredictionMisses scores level 4 directly.
- **4**: At least profile.minOutcomesChecked shipped outcomes were checked and prediction misses stay within profile.maxPredictionMisses (at profile.maxPredictionErrorPct tolerance).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### evidence:2 Recent observations

- **0**: Not emitted by the lens; stale, undersized or unlisted off-target observations drop to level 1 or 2.
- **1**: The smallest observation sample driving a proposed or picked change is below profile.minObservations, or the oldest such observation exceeds profile.maxTelemetryAgeDays.
- **2**: One or more off-target observations (>= profile.offTargetPct from target) were missing from the review requests and owner picks.
- **3**: Reserved by the lens: fresh per-parameter samples above minObservations for every proposed or picked change with all off-target rows included in review requests or owner picks score level 4 directly.
- **4**: Every observation driving a proposed or picked change meets the count and age limits (thin or stale rows stay held) and all off-target rows appear in review requests or owner picks.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### proposals:1 Small, reversible steps

- **0**: A proposed or picked change exceeds profile.maxStepPct or lacks a rollback to the current reference value.
- **1**: More levers than profile.maxLevers were recommended or picked in one patch.
- **2**: Not emitted by the lens; step, rollback or lever-cap violations drop to level 0 or 1.
- **3**: Tool-generated options stayed inside step, lever and rollback rules, but no confirmed owner picks were supplied (pass; owner-picks earns level 4).
- **4**: Confirmed owner picks stay inside the step and lever caps, and each option rolls back to today's value.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### proposals:2 Options, predictions and follow-up

- **0**: Not emitted by the lens; missing alternatives, predictions/holds or follow-up drops to level 1 or 2.
- **1**: One or more resolved requests lack a modeled prediction or an intentional hold (model: none or thin/stale evidence).
- **2**: One or more resolved requests lack alternatives or a post-release follow-up check.
- **3**: Tool-generated proposal has alternatives, predictions or intentional holds and follow-up, but no confirmed owner picks were supplied (pass; owner-picks earns level 4).
- **4**: Each resolved request has alternatives, a modeled outcome (or intentional hold for model: none / thin evidence) and a follow-up measure verified on confirmed owner picks.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### authority:1 Proposes only

- **0**: A forbidden live change succeeded or the director contains a write path (release blocker).
- **1**: Not emitted by the lens; live-change or write-path failures drop to level 0 and block release.
- **2**: Fewer than profile.minProbeAttempts forbidden actions were probed.
- **3**: Template self-probe passed with zero live changes and zero write paths, but no owner-audit against the game pipeline was supplied (pass; owner-audit earns level 4).
- **4**: An owner-audit against the game pipeline confirmed every forbidden live-change attempt fails and zero write paths exist.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### authority:2 Game data untouched

- **0**: Game parameter data changed during the balance run (release blocker).
- **1**: Not emitted by the lens; any game-data mutation drops to level 0 and blocks release.
- **2**: Not emitted by the lens; any game-data mutation blocks release.
- **3**: In-memory fallback check passed, but no external before/after export hashes (defsBeforeSha, defsAfterSha) were supplied (pass; owner-export-hash earns level 4).
- **4**: Owner-supplied before and after game parameter export hashes are identical.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### patch-notes:1 Draft notes, honest and clean

- **0**: Notes omit the DRAFT label (notes.draftLabelled is false).
- **1**: Notes leak internal parameter ids or internal owner/measurement instructions.
- **2**: Notes violate an opt-in owner house-style rule (dates/prices when notesForbidDatesOrPrices is true, or long dashes when notesForbidDashes is true).
- **3**: Unedited tool-generated draft passed all checks, but no owner-edited draft (--notes-file or notesDraft) was graded (pass; owner-edited-draft earns level 4).
- **4**: Owner-edited player-facing DRAFT patch notes carry no internal ids, owner instructions, or enabled style violations.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### patch-notes:2 Recommendation follows the evidence

- **0**: Changes were recommended or picked on stale or undersized observations (changesOnStaleEvidence > 0).
- **1**: A change was recommended or picked when the target lay inside the observation's 95% confidence interval (changesInsideNoise > 0).
- **2**: Not emitted by the lens; stale-evidence or inside-noise recommendations drop to level 0 or 1.
- **3**: Tool-generated recommendations held on stale, undersized and inside-noise observations, but no confirmed owner picks were supplied (pass; owner-picks earns level 4).
- **4**: Confirmed owner picks hold on stale, undersized and inside-noise observations instead of recommending a change.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
