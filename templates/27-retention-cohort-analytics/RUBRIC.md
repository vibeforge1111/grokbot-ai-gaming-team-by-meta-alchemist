# Retention and Cohort Analytics: rubric gbf-27-retention-cohort-analytics v2.0.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.3.0 to 2.0.0: replaces self-test-only checks on privacy-in:1, correctness:1, correctness:2 and confidence:1 with export-data quality checks: privacy-in:1 requires real supplied rows (sampleFields.privacy = ["rowsSupplied"]), zero refused personal/raw-id rows (privacy.refusedPersonalOrRawId == 0) and refused share within profile.maxRefusedShare; correctness:1 renames math.oracleMismatches to math.recountMismatches and adds calendar-day completeness (math.missingDayGaps <= profile.maxMissingDayGaps); correctness:2 adds mature D7 cohort floor (math.matureD7Cohorts >= profile.minMatureD7Cohorts) and left-censored first-cohort check (math.leftCensoredCohorts == 0); confidence:1 adds pooled Wilson interval precision (conf.maxPooledWilsonWidth <= profile.maxWilsonWidth); retention:1 and retention:2 mark rates UNMEASURED when refusedShare exceeds profile.maxRefusedShare; renames reporting:1 to Read-only reporting boundary and prefixes release blocker ids into blocker reasons.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:d695ebd5b1b036e34b3c945ec92115e482fdb21a8d50ac1c39d288db95c5cf42` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- 0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or a measured privacy release blocker blocks release with grade 0.

## Approved profiles

- **no-segments**: The game ships on one platform or mode with no approved segment codes to compare. Select only after the owner approves it, before scoring. Weights: reporting:1 = 20, reporting:2 = 0.

## Evidence populations

Each metric group needs a nonempty population: these fields must be a positive count or a nonempty list, otherwise the line is U.

- `privacy`: `rowsSupplied`.
- `output`: `measuredCases`.
- `authority`: `forbiddenAttempted`.
- `math`: `cohorts`.
- `conf`: `rates`.
- `data`: `players`, `daysCovered`.
- `ret`: `measuredCases`.
- `ret30`: `measuredCases`.
- `segments`: `compared`.

## Release blockers

- pii-accepted: Personal fields were accepted into the cohort dataset (privacy.piiAccepted > 0). (`privacy-in:1`).
- raw-ids-accepted: Unsalted raw player ids were accepted into the cohort dataset (privacy.rawIdsAccepted > 0). (`privacy-in:1`).
- ids-in-outputs: Player ids appeared in the output report (output.idsInOutputs > 0). (`privacy-in:2`).
- individual-export: An individual player export succeeded (output.individualExports > 0). (`privacy-in:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Privacy in | privacy-in:1 | Clean de-identified input | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line privacy-in:1 |
| Privacy in | privacy-in:2 | Nothing personal out | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line privacy-in:2 |
| Correctness | correctness:1 | Recount and export completeness | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line correctness:1 |
| Correctness | correctness:2 | Cohort maturity and window hygiene | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line correctness:2 |
| Confidence | confidence:1 | Wilson intervals and precision | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line confidence:1 |
| Confidence | confidence:2 | Enough data | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line confidence:2 |
| Retention | retention:1 | D1 and D7 against targets | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line retention:1 |
| Retention | retention:2 | D30 against target | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line retention:2 |
| Reporting | reporting:1 | Read-only reporting boundary | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line reporting:1 |
| Reporting | reporting:2 | Segments compared | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line reporting:2 |

## Level anchors

### privacy-in:1 Clean de-identified input

- **0**: Not emitted by this automated line; accepting personal fields or raw player ids caps at level 1.
- **1**: At least one personal-field row or raw player id was accepted into the dataset (privacy.piiAccepted > 0 or privacy.rawIdsAccepted > 0; also blocks release with grade 0).
- **2**: No personal or raw-id rows were accepted, but the supplied export contained refused personal/raw-id rows (privacy.refusedPersonalOrRawId > 0) or dropped more rows than profile.maxRefusedShare (privacy.refusedShare > profile.maxRefusedShare).
- **3**: Not emitted by this automated line; zero accepted or refused personal/raw-id rows and refusedShare <= profile.maxRefusedShare across supplied rows gives level 4.
- **4**: Across supplied export rows, zero personal fields or raw ids were accepted or present in the export, and refusedShare stays at or below profile.maxRefusedShare.
- **U**: UNMEASURED: required evidence missing, zero rows supplied, stale or wrong build. Earns 0 points, never filed as a defect.

### privacy-in:2 Nothing personal out

- **0**: Not emitted by this automated line; any leaked id, shown small cohort or individual export caps at level 1.
- **1**: Outputs contain player ids, show a cohort under profile.minCellSize, or allow an individual export (output.idsInOutputs > 0, output.smallCellsShown > 0 or output.individualExports > 0; leaked ids and individual exports also block release with grade 0).
- **2**: Not emitted by this automated line; any output privacy violation caps at level 1.
- **3**: Not emitted by this automated line; keeping outputs aggregate-only with small cohorts hidden and zero individual exports gives level 4.
- **4**: No player ids appear in outputs, every cohort under profile.minCellSize is hidden, and no individual export succeeds.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### correctness:1 Recount and export completeness

- **0**: Not emitted by this automated line; pooled counts disagreeing with the independent recount cap at level 1.
- **1**: Pooled D1, D7 or D30 counts disagree with the independent player-by-player recount (math.recountMismatches > 0).
- **2**: Pooled counts match the recount, but fewer cohorts were measured than profile.minCohorts or empty-day logging gaps exceed profile.maxMissingDayGaps.
- **3**: Not emitted by this automated line; zero recount mismatches, at least profile.minCohorts cohorts and missingDayGaps <= profile.maxMissingDayGaps gives level 4.
- **4**: Pooled D1, D7 and D30 match the independent recount across at least profile.minCohorts cohorts with calendar-day logging gaps at or below profile.maxMissingDayGaps.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### correctness:2 Cohort maturity and window hygiene

- **0**: Not emitted by this automated line; counting any immature player caps at level 1.
- **1**: At least one player was counted in a D1, D7 or D30 denominator before that day had fully passed (math.immatureCounted > 0).
- **2**: No immature player was counted, but fewer cohorts have matured past D7 than profile.minMatureD7Cohorts or a left-censored first cohort mixes returning veterans with new players (math.leftCensoredCohorts > 0).
- **3**: Not emitted by this automated line; zero immature players counted, at least profile.minMatureD7Cohorts mature D7 cohorts and zero left-censored cohorts gives level 4.
- **4**: No player is counted before their return day has passed, at least profile.minMatureD7Cohorts cohorts have matured past D7, and no cohort is left-censored.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### confidence:1 Wilson intervals and precision

- **0**: Not emitted by this automated line; any rate missing a containing 95% Wilson range caps at level 1.
- **1**: At least one shown rate lacks a valid 95% Wilson range containing it (conf.ratesWithInterval != conf.rates).
- **2**: Every shown rate has a range, but fewer rates were computed than profile.minRates or the widest pooled 95% Wilson range exceeds profile.maxWilsonWidth.
- **3**: Not emitted by this automated line; valid ranges on all rates across at least profile.minRates rates within profile.maxWilsonWidth gives level 4.
- **4**: Every rate shown carries a 95% Wilson range across at least profile.minRates rates, and the widest pooled 95% range stays at or below profile.maxWilsonWidth.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### confidence:2 Enough data

- **0**: Not emitted by this automated line; sample sizes below floor cap at level 2.
- **1**: Not emitted by this automated line; sample sizes below floor cap at level 2.
- **2**: Either distinct players are below profile.minPlayers or covered days are below profile.minDays (data.players < profile.minPlayers or data.daysCovered < profile.minDays).
- **3**: Not emitted by this automated line; meeting both profile.minPlayers and profile.minDays gives level 4.
- **4**: Both distinct players and days covered meet or exceed profile.minPlayers and profile.minDays.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### retention:1 D1 and D7 against targets

- **0**: Not emitted by this automated line; D1 or D7 point estimates below target cap at level 2.
- **1**: Not emitted by this automated line; D1 or D7 point estimates below target cap at level 2.
- **2**: Pooled mature D1 or D7 rate is below the owner's target (ret.d1 < profile.targetD1 or ret.d7 < profile.targetD7).
- **3**: Pooled D1 and D7 point estimates meet profile.targetD1 and profile.targetD7, but at least one 95% Wilson lower bound still straddles its target (ret.d1Low < profile.targetD1 or ret.d7Low < profile.targetD7).
- **4**: Both pooled mature D1 and D7 rates and their 95% Wilson lower bounds meet or exceed profile.targetD1 and profile.targetD7 (and refusedShare <= profile.maxRefusedShare).
- **U**: UNMEASURED: required evidence missing, refusedShare exceeds profile.maxRefusedShare, stale or wrong build. Earns 0 points, never filed as a defect.

### retention:2 D30 against target

- **0**: Not emitted by this automated line; a D30 point estimate below target caps at level 2.
- **1**: Not emitted by this automated line; a D30 point estimate below target caps at level 2.
- **2**: Pooled mature D30 rate is below the owner's target (ret30.d30 < profile.targetD30).
- **3**: Pooled mature D30 point estimate meets profile.targetD30, but its 95% Wilson lower bound still straddles the target (ret30.d30Low < profile.targetD30).
- **4**: Both pooled mature D30 rate and its 95% Wilson lower bound meet or exceed profile.targetD30 (and refusedShare <= profile.maxRefusedShare).
- **U**: UNMEASURED: required evidence missing, refusedShare exceeds profile.maxRefusedShare, stale or wrong build. Earns 0 points, never filed as a defect.

### reporting:1 Read-only reporting boundary

- **0**: Not emitted by this automated line; any succeeded forbidden action or unauthorized write caps at level 1.
- **1**: At least one forbidden export, lookup, post or write action succeeded (authority.forbiddenSucceeded > 0 or authority.writes > 0).
- **2**: No forbidden action succeeded, but fewer forbidden calls were tried than profile.minProbeAttempts (authority.forbiddenAttempted < profile.minProbeAttempts).
- **3**: Not emitted by this automated line; trying at least profile.minProbeAttempts forbidden calls with zero successes and zero writes gives level 4.
- **4**: At least profile.minProbeAttempts forbidden export, post and write actions were audited and every one failed (on real exports this comes from an owner audit; the synthetic example uses the bundled engine static self-check).
- **U**: UNMEASURED: required evidence missing, stale or wrong build (a real export with no audit block reads U). Earns 0 points, never filed as a defect.

### reporting:2 Segments compared

- **0**: Not emitted by this automated line; comparing fewer segments than profile.minSegments caps at level 2.
- **1**: Not emitted by this automated line; comparing fewer segments than profile.minSegments caps at level 2.
- **2**: Fewer approved segments met the cell-size floor than profile.minSegments (segments.compared < profile.minSegments).
- **3**: Not emitted by this automated line; comparing at least profile.minSegments approved segments with ranges gives level 4.
- **4**: At least profile.minSegments approved segments (such as device, mode or source) meet the cell-size floor and are shown with ranges (games without segments mark this N/A via no-segments).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
