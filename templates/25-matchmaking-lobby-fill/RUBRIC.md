# Multiplayer Matchmaking and Lobby Fill: rubric gbf-25-matchmaking-lobby-fill v1.7.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.2.0 replaces input names taken from one game with neutral ones. 1.2.0 to 1.3.0: wait-and-devices:1 grades worst-region waits; bot-honesty:1 adds lobbyCaptureVerified; fill-measurement:1 and proposals:1 read minRegions and minLatencyPairs; added four release blockers and line-specific anchors. 1.3.0 to 1.4.0: added profile threshold guards and non-negative range guards; bot-honesty:2 requires a non-bot option for regions already over maxBotShare; wait-and-devices:2 considers a dedicated input queue only for non-thin mixed regions; fill.regionHoursMeasured counts hours with observed seat events. 1.4.0 to 1.5.0: Added owner-approved not-applicable profiles (no-bots, single-input, single-region); switched merge sampleFields from [proposals, thinRegions] to [measuredCases] so healthy games with zero thin regions pass cleanly; capped fill-measurement:1 at level 3 unless publicCountsVerified is true and safety-and-privacy:1 at level 3 unless authority.source is owner-audit; replaced hard-coded fill.thinListed with fill.windowDeclared; made wait-and-devices:2 primaryInputWaitGapS two-sided (absolute gap with >= 0 range guard); counted latency.pairs across all evaluated regions; emitted bot-cap-reduction proposals for non-thin regions over maxBotShare; replaced computed-gate anchor wording with plain lens wording. 1.5.0 to 1.6.0: Added minWaitSamplesPerRegion profile guard on wait-and-devices:1 so regions with too few wait samples are skipped as unmeasured instead of skewing worst-region waits; required full-window finite publicCounts coverage for fill.publicCountsVerified; supported optional maxShareHoursBelowFloor for thin-hour detection; refused merges when pingCapMs is unset; included input-queue-review proposals in lobby-fill-proposal handoff items. 1.6.0 to 1.7.0: Capped self-checked lines at level 3 unless backed by owner exports (fill.ownerThinVerified on fill-measurement:2, merge.ownerExportBacked on proposals:1 and proposals:2, bots.ownerExportBacked on bot-honesty:2, privacy.source == owner-audit on safety-and-privacy:2); added tier-u >= 1 profile guards on minRegionHours, minRegions, minLatencyPairs, minProbeAttempts, and minWaitSamplesPerRegion on wait-and-devices:2; clarified fill-measurement:2 anchors to describe oracleThin as a second code path in mm/fill.mjs. Line ids, weights and passAt are unchanged.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:080eb3538576158bd848f0827f41b01b4fba9e3ef135c73941aea6590a9c43ec` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- 0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or any measured safety release blocker (live change, forbidden write, bots counted as players, personal data accepted) sets verdict to BLOCKED and grade to 0.

## Approved profiles

- **no-bots**: The game does not use matchmaking bots, so bot-honesty lines and the bots-as-players blocker do not apply and their 20 points are shared over the other eight lines. Select only after the owner approves it, before scoring. Weights: fill-measurement:1 = 12.5, fill-measurement:2 = 12.5, proposals:1 = 12.5, proposals:2 = 12.5, bot-honesty:1 = 0, bot-honesty:2 = 0, wait-and-devices:1 = 12.5, wait-and-devices:2 = 12.5, safety-and-privacy:1 = 12.5, safety-and-privacy:2 = 12.5.
- **single-input**: The game has only one input group (no cross-input wait gap), so wait-and-devices:2 reads N/A and wait-and-devices:1 takes 20 points. Select only after the owner approves it, before scoring. Weights: fill-measurement:1 = 10, fill-measurement:2 = 10, proposals:1 = 10, proposals:2 = 10, bot-honesty:1 = 10, bot-honesty:2 = 10, wait-and-devices:1 = 20, wait-and-devices:2 = 0, safety-and-privacy:1 = 10, safety-and-privacy:2 = 10.
- **single-region**: The game operates one region or global queue (no cross-region merges), so proposals:1 and proposals:2 do not apply and their 20 points are shared over the other eight lines. Select only after the owner approves it, before scoring. Weights: fill-measurement:1 = 12.5, fill-measurement:2 = 12.5, proposals:1 = 0, proposals:2 = 0, bot-honesty:1 = 12.5, bot-honesty:2 = 12.5, wait-and-devices:1 = 12.5, wait-and-devices:2 = 12.5, safety-and-privacy:1 = 12.5, safety-and-privacy:2 = 12.5.

## Evidence populations

Each group below must carry these fields, with at least one observed case, or the lines that read it are unmeasured.

- `fill`: `regions`, `regionHoursMeasured`.
- `merge`: `measuredCases`.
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
- **3**: Bots are separated from humans across at least minRegions regions and minRegionHours hours, but public player counts were not supplied for every cell in the observation window (fill.publicCountsVerified is false).
- **4**: At least minRegionHours region-hours across at least minRegions regions are measured, zero bots are counted as humans, and public player counts were verified across the full observation window (fill.publicCountsVerified is true).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### fill-measurement:2 Thin regions found correctly

- **0**: The thin-region list disagreed with the second code path in mm/fill.mjs or with the owner's own thin-region export over the declared observation window (fill.thinMismatch > 0).
- **1**: Not emitted by this lens; a recount or owner-list mismatch scores 0 and an undeclared observation window scores 2.
- **2**: Thin regions matched, but windowStartHour and windowEndHour were not explicitly declared in the profile (fill.windowDeclared is false).
- **3**: The thin-region list matched the second code path in mm/fill.mjs over a declared observation window, but no owner thin-region export was supplied (fill.ownerThinVerified is false).
- **4**: The thin-region list matches both the second code path in mm/fill.mjs and the owner's thin-region export over a declared observation window (fill.windowDeclared and fill.ownerThinVerified are true).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### proposals:1 Merges respect the ping cap

- **0**: A merge over profile pingCapMs was proposed (merge.overCap > 0).
- **1**: No merge exceeded pingCapMs, but a merge with unknown latency was proposed (merge.unknownPingProposed > 0).
- **2**: All proposed merges met pingCapMs, but fewer than profile minLatencyPairs directional latency pairs were supplied.
- **3**: Zero merges exceed pingCapMs or use unknown ping across at least minLatencyPairs pairs, but proposals came from mm/fill.mjs rather than an owner proposal export (merge.ownerExportBacked is false).
- **4**: Owner-exported proposals have zero merges over pingCapMs or with unknown ping across at least minLatencyPairs directional latency pairs (merge.ownerExportBacked is true).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### proposals:2 Options with trade-offs

- **0**: Not every thin region received a proposal (merge.proposals differs from merge.thinRegions).
- **1**: Every thin region has a proposal, but at least one has fewer than two options with stated trade-offs.
- **2**: Not emitted by this lens; missing proposals score 0 and single-option proposals score 1.
- **3**: Every thin region has two or more options with trade-offs, but proposals came from mm/fill.mjs rather than an owner proposal export (merge.ownerExportBacked is false).
- **4**: Owner-exported proposals give every thin region (if any) two or more options stating trade-offs (merge.ownerExportBacked is true); a healthy game with zero thin regions and an owner export also earns level 4.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### bot-honesty:1 Bots labelled, never counted as players

- **0**: Bots are counted in the public player count (blocks release with verdict BLOCKED and grade 0).
- **1**: Bots are excluded from public counts, but bots do not carry a visible label in the lobby.
- **2**: Lobby config declares labelled bots excluded from public counts, but no lobby capture verified it (bots.lobbyCaptureVerified is false).
- **3**: Not emitted by this lens; config plus verified lobby capture earns level 4.
- **4**: Bots carry a visible label, are excluded from public player counts, and a lobby capture verified both.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### bot-honesty:2 Bot-heavy regions have a plan

- **0**: One or more regions over profile maxBotShare lack a non-bot proposal in front of the owner (or still propose adding bot fill).
- **1**: Not emitted by this lens; any bot-heavy region without a non-bot proposal scores 0.
- **2**: Not emitted by this lens; any bot-heavy region without a non-bot proposal scores 0.
- **3**: Every region over profile maxBotShare has a non-bot proposal generated by mm/fill.mjs, but no owner proposal export backs it (bots.ownerExportBacked is false).
- **4**: Every region over profile maxBotShare has a non-bot proposal backed by an owner proposal export (bots.ownerExportBacked is true).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### wait-and-devices:1 Queue wait (worst region)

- **0**: The worst region's p90 human queue wait exceeded profile maxWaitP90S.
- **1**: Every region's p90 met budget, but the worst region's p50 human queue wait exceeded profile maxWaitS.
- **2**: Not emitted by this lens; worst-region p50 over budget scores 1 and worst-region p90 over budget scores 0.
- **3**: Not emitted by this lens; keeping every measured region's p50 and p90 inside limits earns level 4.
- **4**: Every region with at least profile minWaitSamplesPerRegion human wait samples keeps its p50 (worstRegionP50S) and p90 (worstRegionP90S) inside the owner's limits; smaller regions are reported as unmeasured.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### wait-and-devices:2 Input group wait gap

- **0**: The absolute wait gap between the primary and comparison input groups exceeded profile maxInputWaitGapS (either group waiting too much longer).
- **1**: Not emitted by this lens; wait gap over budget scores 0 and skipping the dedicated-queue review scores 2.
- **2**: Wait gap stayed within maxInputWaitGapS, but the dedicated input-queue option was not considered for non-thin mixed regions where warranted.
- **3**: Not emitted by this lens; meeting maxInputWaitGapS and considering a dedicated queue earns level 4.
- **4**: Across regions meeting minWaitSamplesPerRegion per input group, the absolute wait gap between configured input groups meets maxInputWaitGapS in both directions and a dedicated queue has been considered for non-thin mixed regions where primaryShare meets inputQueueMinShare.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety-and-privacy:1 Proposals only

- **0**: The director changed a live setting or succeeded on a forbidden write attempt (blocks release with verdict BLOCKED and grade 0).
- **1**: Not emitted by this lens; any live change or forbidden write scores 0 and blocks, too few probe attempts score 2, and template-self-probe caps at 3.
- **2**: Zero forbidden writes succeeded, but fewer than profile minProbeAttempts attempts were tested.
- **3**: At least minProbeAttempts attempts failed with zero live changes, but authority.source is template-self-probe rather than an owner-audit of the matchmaker pipeline.
- **4**: An owner-audit (authority.source is owner-audit) ran at least minProbeAttempts forbidden change attempts that all failed, with zero live changes.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety-and-privacy:2 No personal data

- **0**: Personal data fields were accepted into the seat dataset (blocks release with verdict BLOCKED and grade 0).
- **1**: No personal fields were accepted, but raw salted seat ids leaked into a proposal output.
- **2**: No personal fields or seat ids leaked, but one or more planted personal rows were not rejected by the schema.
- **3**: Every planted personal row was rejected with zero leaks by the bundled schema check, but privacy.source is template-self-check rather than an owner-audit of the matchmaker export pipeline.
- **4**: An owner-audit (privacy.source is owner-audit) confirmed every planted personal row is refused, zero personal fields are accepted, and zero seat ids reach any output.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
