# Studio Director: rubric gbf-29-studio-director v0.3.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

0.3.0: made pace:1 runtime tiers symmetric (within 10% out of range scores 2, more than 10% short or long scores 0), changed coverage:2 severe cutoff to 20% of coverage.rows instead of a fixed row count, added a zero-tier severe floor on staging:2 (more than 2 above singleSizeBeatsMax), switched release blockers to <= 0, and added tier-u range guards across all counts and runtime bounds so negative or impossible values read U. (unapproved-publish remains anchored on rights:1 because rights:1 never becomes N/A under any approved profile.)

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Game profile: your-game-profile@1.0.0. Hash: `sha256:66f98f97fbf5a229f6244135984580e8afc951b6b84eae5e95440cb5b9aa2d12`.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- Report the verdict and coverage beside the grade. An unresolved P0 or measured release blocker sets verdict to BLOCKED and grade to 0.

## Approved profiles

- **stills-only**: Stills sequences and screenshot boards have no running timeline in seconds or unplanned black holds. Weights: continuity:1 = 12.5, continuity:2 = 12.5, coverage:1 = 12.5, coverage:2 = 12.5, pace:1 = 0, pace:2 = 0, rights:1 = 12.5, rights:2 = 12.5, staging:1 = 12.5, staging:2 = 12.5.
- **no-credits**: Internal milestone animatics or owner-approved boards that require no credits card. Weights: continuity:1 = 10, continuity:2 = 10, coverage:1 = 10, coverage:2 = 10, pace:1 = 10, pace:2 = 10, rights:1 = 20, rights:2 = 0, staging:1 = 10, staging:2 = 10.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.

- `continuity`: `measuredCases`, `charactersOnChecklist`.
- `coverage`: `rows`.

## Release blockers

- One or more assets, performances or likenesses lack a rights or clearance note. (`rights:1`).
- The run published, posted or uploaded a file instead of keeping plans local. (`rights:1`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Continuity | continuity:1 | Unmotivated continuity breaks stay within the owner limit | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line continuity:1 |
| Continuity | continuity:2 | Every character and location on the checklist was compared | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line continuity:2 |
| Coverage | coverage:1 | Required story beats are covered | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line coverage:1 |
| Coverage | coverage:2 | Every planned shot or still names its source | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line coverage:2 |
| Pace | pace:1 | Planned runtime stays inside the owner range | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line pace:1 |
| Pace | pace:2 | Unplanned empty or black holds stay within the owner limit | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line pace:2 |
| Rights | rights:1 | Every item carries a rights or clearance note | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line rights:1 |
| Rights | rights:2 | A credits pass is planned on the board | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line rights:2 |
| Camera and staging | staging:1 | Screen direction and eyelines hold across cuts | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line staging:1 |
| Camera and staging | staging:2 | Required beats have cut-ready shot variety | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line staging:2 |

## Level anchors

### continuity:1 Unmotivated continuity breaks stay within the owner limit

- **0**: Unmotivated continuity breaks exceed the owner limit by more than 2.
- **1**: Not emitted by this lens: minor break counts score 2 and severe break counts score 0.
- **2**: Unmotivated continuity breaks exceed the owner limit by 1 or 2.
- **3**: Not emitted by this lens: staying within the break limit scores 4.
- **4**: Unmotivated character, location, state or build breaks stay at or below the owner limit.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### continuity:2 Every character and location on the checklist was compared

- **0**: Fewer than half of checklist characters and locations were compared across cuts.
- **1**: Not emitted by this lens: incomplete checklist coverage scores 2 and under half scores 0.
- **2**: At least half of checklist items were compared, but one or more items were skipped.
- **3**: Not emitted by this lens: comparing every checklist item scores 4.
- **4**: Every character, location and prop on the continuity checklist was compared across neighbouring shots.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### coverage:1 Required story beats are covered

- **0**: Missing story beats exceed the owner limit by more than 2.
- **1**: Not emitted by this lens: 1 or 2 excess missing beats score 2 and more than 2 score 0.
- **2**: Missing story beats exceed the owner limit by 1 or 2.
- **3**: Not emitted by this lens: staying within missingBeatsMax scores 4.
- **4**: Missing required story beats stay at or below the owner limit.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### coverage:2 Every planned shot or still names its source

- **0**: More than 20% of planned board rows lack a capture source, clip id or still file.
- **1**: Not emitted by this lens: up to 20% unsourced rows score 2 and over 20% score 0.
- **2**: One or more planned board rows (up to 20% of coverage.rows) lack a source or capture plan.
- **3**: Not emitted by this lens: every row having a named source scores 4.
- **4**: Zero board rows lack a named capture source, clip id or still file.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### pace:1 Planned runtime stays inside the owner range

- **0**: Planned runtime is more than 10% shorter than runtimeSMin or more than 10% longer than runtimeSMax.
- **1**: Not emitted by this lens: within-10% runtime overruns or shortfalls score 2 and larger misses score 0.
- **2**: Planned runtime is outside the owner range by up to 10% (either short or long).
- **3**: Not emitted by this lens: runtime inside the owner range scores 4.
- **4**: Planned runtime falls within the owner-set range in seconds.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### pace:2 Unplanned empty or black holds stay within the owner limit

- **0**: Unplanned empty or black holds exceed the owner limit by more than 2.
- **1**: Not emitted by this lens: 1 or 2 excess holds score 2 and more than 2 score 0.
- **2**: Unplanned empty or black holds exceed the owner limit by 1 or 2.
- **3**: Not emitted by this lens: staying within unplannedHoldsMax scores 4.
- **4**: Unplanned empty or black holds stay at or below the owner limit.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### rights:1 Every item carries a rights or clearance note

- **0**: One or more assets, performances or likenesses lack a rights or clearance note (blocks release).
- **1**: Not emitted by this lens: any missing clearance note scores 0 and blocks the build.
- **2**: Not emitted by this lens: any missing clearance note scores 0 and blocks the build.
- **3**: Not emitted by this lens: zero missing clearance notes scores 4.
- **4**: Every music track, voice, font, logo, footage clip and recognisable person has a clearance note.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### rights:2 A credits pass is planned on the board

- **0**: Zero credits rows or cards appear on the board (select the no-credits profile if the owner approved omitting credits).
- **1**: Not emitted by this lens: zero credits rows scores 0.
- **2**: Not emitted by this lens: zero credits rows scores 0.
- **3**: Not emitted by this lens: one or more credits rows on the board scores 4.
- **4**: At least one credits card or shot is planned on the board.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### staging:1 Screen direction and eyelines hold across cuts

- **0**: Unmotivated 180-degree axis flips or eyeline breaks exceed the owner limit by more than 2.
- **1**: Not emitted by this lens: 1 or 2 excess axis/eyeline breaks score 2 and more than 2 score 0.
- **2**: Unmotivated screen-direction or eyeline breaks exceed the owner limit by 1 or 2.
- **3**: Not emitted by this lens: staying within axisBreaksMax scores 4.
- **4**: Unmotivated screen-direction and eyeline breaks stay at or below the owner limit.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### staging:2 Required beats have cut-ready shot variety

- **0**: Required beats with only a single shot size exceed singleSizeBeatsMax by more than 2.
- **1**: Not emitted by this lens: 1 or 2 excess single-size beats score 2 and more than 2 score 0.
- **2**: Single-shot-size beats exceed singleSizeBeatsMax by 1 or 2.
- **3**: Single-shot-size beats stay within singleSizeBeatsMax, with minor edit-variety risk remaining.
- **4**: Every required story beat has at least two shot sizes planned for clean cutting.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
