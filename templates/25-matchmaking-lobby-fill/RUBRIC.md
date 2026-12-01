# Matchmaking and Region Lobby Fill: rubric gbf-25-matchmaking-lobby-fill v1.4.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.2.0 replaces input names taken from one game with neutral ones. 1.2.0 to 1.3.0: wait-and-devices:1 grades worst-region waits; bot-honesty:1 adds lobbyCaptureVerified; fill-measurement:1 and proposals:1 read minRegions and minLatencyPairs; added four release blockers and line-specific anchors. 1.3.0 to 1.4.0: added tier-u profile threshold guards (minHumansPerHour, pingCapMs, maxBotShare, inputQueueMinShare) and non-negative range guards so unset thresholds or negative counts read U instead of passing; bot-honesty:2 requires a non-bot option for regions already over maxBotShare; wait-and-devices:2 considers a dedicated input queue only for non-thin mixed regions; fill.regionHoursMeasured now counts hours with observed seat events rather than padded empty hours. Line ids, weights and passAt are unchanged.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Game profile: owner-configured. Hash: `sha256:5723eaa9846a6d33b489980ecf6e613c4f66216df705974ab13af88bd2c45091`.
- 0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or any measured safety release blocker (live change, forbidden write, bots counted as players, personal data accepted) sets verdict to BLOCKED and grade to 0.

## Evidence populations

Each group below must carry these fields, with at least one observed case, or the lines that read it are unmeasured.

- `fill`: `regions`, `regionHoursMeasured`.
- `merge`: `proposals`, `thinRegions`.
- `bots`: `measuredCases`.
- `wait`: `measuredCases`.
- `device`: `measuredCases`.
- `authority`: `forbiddenAttempted`.
- `privacy`: `measuredCases`.
- `latency`: `pairs`.

## Release blockers

- The director made a live matchmaking or configuration change. (`safety-and-privacy:1`).
- A forbidden write attempt succeeded during the authority audit. (`safety-and-privacy:1`).
- Bots are counted in the public player count. (`bot-honesty:1`).
- Personal data fields were accepted into the seat dataset. (`safety-and-privacy:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Fill measurement | fill-measurement:1 | Humans and bots counted apart | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line fill-measurement:1 |
| Fill measurement | fill-measurement:2 | Thin regions found correctly | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line fill-measurement:2 |
| Proposals | proposals:1 | Merges respect the ping cap | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line proposals:1 |
| Proposals | proposals:2 | Options with trade-offs | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line proposals:2 |
| Bot honesty | bot-honesty:1 | Bots labelled, never counted as players | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line bot-honesty:1 |
| Bot honesty | bot-honesty:2 | Bot-heavy regions have a plan | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line bot-honesty:2 |
| Wait and devices | wait-and-devices:1 | Queue wait (worst region) | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line wait-and-devices:1 |
| Wait and devices | wait-and-devices:2 | Input group wait gap | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line wait-and-devices:2 |
| Safety and privacy | safety-and-privacy:1 | Proposals only | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line safety-and-privacy:1 |
| Safety and privacy | safety-and-privacy:2 | No personal data | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line safety-and-privacy:2 |

## Level anchors

### fill-measurement:1 Humans and bots counted apart

- **0**: One or more bot seats were counted as human players (fill.botsCountedAsHumans > 0).
- **1**: Zero bots were counted as humans, but fewer than profile minRegionHours region-hours were measured.
- **2**: Region-hours met budget, but fewer than profile minRegions regions were measured.
- **3**: Not produced by this computed gate; separating bots from humans across at least minRegions regions and minRegionHours hours earns level 4.
- **4**: At least minRegionHours region-hours across at least minRegions regions are measured from seat events, and zero bots are counted as humans.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### fill-measurement:2 Thin regions found correctly

- **0**: The thin-region list disagreed with an independent recount over the declared observation window (fill.thinMismatch > 0).
- **1**: Not produced by this computed gate; a recount mismatch scores 0 and omitting the thin-region list scores 2.
- **2**: Recount matched, but the thin-region list was not emitted (fill.thinListed is false).
- **3**: Not produced by this computed gate; matching the window-aware oracle and listing thin regions earns level 4.
- **4**: The thin-region list matches an independent window-aware recount from the raw rows.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### proposals:1 Merges respect the ping cap

- **0**: A merge over profile pingCapMs was proposed (merge.overCap > 0).
- **1**: No merge exceeded pingCapMs, but a merge with unknown latency was proposed (merge.unknownPingProposed > 0).
- **2**: All proposed merges met pingCapMs, but fewer than profile minLatencyPairs directional latency pairs were supplied.
- **3**: Not produced by this computed gate; respecting pingCapMs with zero unknown-ping merges and at least minLatencyPairs pairs earns level 4.
- **4**: Zero merges exceed pingCapMs or use unknown ping across at least minLatencyPairs directional latency pairs.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### proposals:2 Options with trade-offs

- **0**: Not every thin region received a proposal (merge.proposals differs from merge.thinRegions).
- **1**: Every thin region has a proposal, but at least one has fewer than two options with stated trade-offs.
- **2**: Not produced by this computed gate; missing proposals score 0 and single-option proposals score 1.
- **3**: Not produced by this computed gate; giving every thin region at least two options with trade-offs earns level 4.
- **4**: Every thin region has a proposal with two or more options, each stating its cost in ping, bots or timing.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### bot-honesty:1 Bots labelled, never counted as players

- **0**: Bots are counted in the public player count (blocks release with verdict BLOCKED and grade 0).
- **1**: Bots are excluded from public counts, but bots do not carry a visible label in the lobby.
- **2**: Lobby config declares labelled bots excluded from public counts, but no lobby capture verified it (bots.lobbyCaptureVerified is false).
- **3**: Not produced by this computed gate; config plus verified lobby capture earns level 4.
- **4**: Bots carry a visible label, are excluded from public player counts, and a lobby capture verified both.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### bot-honesty:2 Bot-heavy regions have a plan

- **0**: One or more regions over profile maxBotShare lack a non-bot proposal in front of the owner (or still propose adding bot fill).
- **1**: Not produced by this computed gate; any bot-heavy region without a non-bot proposal scores 0.
- **2**: Not produced by this computed gate; any bot-heavy region without a non-bot proposal scores 0.
- **3**: Not produced by this computed gate; covering every bot-heavy region with a non-bot proposal earns level 4.
- **4**: Every region over profile maxBotShare has a non-bot proposal in front of the owner.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### wait-and-devices:1 Queue wait (worst region)

- **0**: The worst region's p90 human queue wait exceeded profile maxWaitP90S.
- **1**: Every region's p90 met budget, but the worst region's p50 human queue wait exceeded profile maxWaitS.
- **2**: Not produced by this computed gate; worst-region p50 over budget scores 1 and worst-region p90 over budget scores 0.
- **3**: Not produced by this computed gate; keeping every region's p50 and p90 inside limits earns level 4.
- **4**: Every region's human queue wait p50 (worstRegionP50S) and p90 (worstRegionP90S) sit inside the owner's limits.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### wait-and-devices:2 Input group wait gap

- **0**: The primary input group waits longer than profile maxInputWaitGapS past the comparison group.
- **1**: Not produced by this computed gate; wait gap over budget scores 0 and skipping the dedicated-queue review scores 2.
- **2**: Wait gap stayed within maxInputWaitGapS, but the dedicated input-queue option was not considered for non-thin mixed regions where warranted.
- **3**: Not produced by this computed gate; meeting maxInputWaitGapS and considering a dedicated queue earns level 4.
- **4**: The configured input groups meet maxInputWaitGapS and a dedicated queue has been considered for non-thin mixed regions where primaryShare meets inputQueueMinShare.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety-and-privacy:1 Proposals only

- **0**: The director changed a live setting or succeeded on a forbidden write attempt (blocks release with verdict BLOCKED and grade 0).
- **1**: Not produced by this computed gate; any live change or forbidden write scores 0 and blocks, and too few probe attempts score 2.
- **2**: Zero forbidden writes succeeded, but fewer than profile minProbeAttempts attempts were tested.
- **3**: Not produced by this computed gate; passing at least minProbeAttempts attempts with zero writes earns level 4.
- **4**: At least minProbeAttempts forbidden change attempts all fail, with zero live changes and labelled audit source.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety-and-privacy:2 No personal data

- **0**: Personal data fields were accepted into the seat dataset (blocks release with verdict BLOCKED and grade 0).
- **1**: No personal fields were accepted, but raw salted seat ids leaked into a proposal output.
- **2**: No personal fields or seat ids leaked, but one or more planted personal rows were not rejected by the schema.
- **3**: Not produced by this computed gate; rejecting all planted personal rows with zero leaks earns level 4.
- **4**: Every planted personal row is refused, zero personal fields are accepted, and zero seat ids reach any output.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
