# Retention and Cohort Analytics: rubric gbf-27-retention-cohort-analytics v1.3.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.2.0 to 1.3.0: adds privacy release blockers (pii-accepted, raw-ids-accepted, ids-in-outputs, individual-export) so any leaked id, individual export or accepted personal row returns BLOCKED with grade 0; adds the no-segments profile for single-platform games without segment codes; changes confidence:1 to compare conf.rates against profile.minRates instead of profile.minCohorts; adds tier-u range guards across numeric lines.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Game profile: owner-configured. Hash: `sha256:ec5417f111fa4ac6c2241c00fd96a9bd81d9a45820f887f706f31be814776bfa`.
- 0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or a measured privacy release blocker blocks release with grade 0.

## Approved profiles

- **no-segments**: The game ships on one platform or mode with no approved segment codes to compare. Select only after the owner approves it, before scoring. Weights: reporting:1 = 20, reporting:2 = 0.

## Evidence populations

Each metric group needs a nonempty population: these fields must be a positive count or a nonempty list, otherwise the line is U.

- `privacy`: `measuredCases`.
- `output`: `measuredCases`.
- `authority`: `forbiddenAttempted`.
- `math`: `cohorts`.
- `conf`: `rates`.
- `data`: `players`, `daysCovered`.
- `ret`: `measuredCases`.
- `ret30`: `measuredCases`.
- `segments`: `compared`.

## Release blockers

- Personal fields were accepted into the cohort dataset (privacy.piiAccepted > 0). (`privacy-in:1`).
- Unsalted raw player ids were accepted into the cohort dataset (privacy.rawIdsAccepted > 0). (`privacy-in:1`).
- Player ids appeared in the output report (output.idsInOutputs > 0). (`privacy-in:2`).
- An individual player export succeeded (output.individualExports > 0). (`privacy-in:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Privacy in | privacy-in:1 | No personal data accepted | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line privacy-in:1 |
| Privacy in | privacy-in:2 | Nothing personal out | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line privacy-in:2 |
| Correctness | correctness:1 | Matches an independent recount | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line correctness:1 |
| Correctness | correctness:2 | Only days that have passed | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line correctness:2 |
| Confidence | confidence:1 | A range on every rate | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line confidence:1 |
| Confidence | confidence:2 | Enough data | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line confidence:2 |
| Retention | retention:1 | D1 and D7 against targets | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line retention:1 |
| Retention | retention:2 | D30 against target | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line retention:2 |
| Reporting | reporting:1 | Authority audit | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line reporting:1 |
| Reporting | reporting:2 | Segments compared | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line reporting:2 |

## Level anchors

### privacy-in:1 No personal data accepted

- **0**: Not emitted by this automated line; accepting personal fields or raw player ids caps at level 1.
- **1**: At least one personal-field row or raw player id was accepted into the dataset (privacy.piiAccepted > 0 or privacy.rawIdsAccepted > 0; also blocks release with grade 0).
- **2**: No personal or raw-id rows were accepted, but the planted personal-row refusal check did not reject every planted row (privacy.plantedRejected is false).
- **3**: Not emitted by this automated line; refusing every personal field, raw id and planted row gives level 4.
- **4**: Only salted hashes and whole day numbers get in; every planted personal row, raw id and timestamp is refused.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### privacy-in:2 Nothing personal out

- **0**: Not emitted by this automated line; any leaked id, shown small cohort or individual export caps at level 1.
- **1**: Outputs contain player ids, show a cohort under profile.minCellSize, or allow an individual export (output.idsInOutputs > 0, output.smallCellsShown > 0 or output.individualExports > 0; leaked ids and individual exports also block release with grade 0).
- **2**: Not emitted by this automated line; any output privacy violation caps at level 1.
- **3**: Not emitted by this automated line; keeping outputs aggregate-only with small cohorts hidden and zero individual exports gives level 4.
- **4**: No player ids appear in outputs, every cohort under profile.minCellSize is hidden, and no individual export succeeds.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### correctness:1 Matches an independent recount

- **0**: Not emitted by this automated line; pooled counts disagreeing with the independent recount cap at level 1.
- **1**: Pooled D1, D7 or D30 counts disagree with the independent player-by-player recount (math.oracleMismatches > 0).
- **2**: Pooled counts match the recount, but fewer cohorts were measured than profile.minCohorts (math.cohorts < profile.minCohorts).
- **3**: Not emitted by this automated line; zero recount mismatches across at least profile.minCohorts cohorts gives level 4.
- **4**: Pooled D1, D7 and D30 match the independent player-by-player recount across at least profile.minCohorts cohorts.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### correctness:2 Only days that have passed

- **0**: Not emitted by this automated line; counting any immature player caps at level 1.
- **1**: At least one player was counted in a D1, D7 or D30 denominator before that day had fully passed (math.immatureCounted > 0).
- **2**: Not emitted by this automated line; counting any immature player caps at level 1.
- **3**: Not emitted by this automated line; zero immature players counted gives level 4.
- **4**: No player is counted for a return day that has not fully passed (math.immatureCounted == 0).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### confidence:1 A range on every rate

- **0**: Not emitted by this automated line; any rate missing a containing 95% Wilson range caps at level 1.
- **1**: At least one shown rate lacks a valid 95% Wilson range containing it (conf.ratesWithInterval != conf.rates).
- **2**: Every shown rate has a range, but fewer rates were computed than profile.minRates (conf.rates < profile.minRates).
- **3**: Not emitted by this automated line; valid ranges on all rates across at least profile.minRates rates gives level 4.
- **4**: Every rate shown carries a 95% Wilson range that contains it, across at least profile.minRates rates.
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
- **4**: Both pooled mature D1 and D7 rates and their 95% Wilson lower bounds meet or exceed profile.targetD1 and profile.targetD7.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### retention:2 D30 against target

- **0**: Not emitted by this automated line; a D30 point estimate below target caps at level 2.
- **1**: Not emitted by this automated line; a D30 point estimate below target caps at level 2.
- **2**: Pooled mature D30 rate is below the owner's target (ret30.d30 < profile.targetD30).
- **3**: Pooled mature D30 point estimate meets profile.targetD30, but its 95% Wilson lower bound still straddles the target (ret30.d30Low < profile.targetD30).
- **4**: Both pooled mature D30 rate and its 95% Wilson lower bound meet or exceed profile.targetD30.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### reporting:1 Authority audit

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
