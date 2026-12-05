# Game Cinematics Studio Director: rubric gbf-29-studio-director v0.6.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

0.6.0: removed tier-u extra-label guards on continuity:2 and coverage:1 and rewrote continuity:2 severe share via missing() so extra bonus beats or props never inflate coverage or hide real misses behind U; moved safety.publishes == 0 into rights:1 (renamed Clearances are complete and plans stay local) and dropped the redundant local-only growth check so unapproved publishes emit one accurately-titled blocker ticket instead of duplicate tickets.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:8445a7bf403fb596d8e6cc51eed0c1ba3c1fc62847db8b50b2a5ec7563d32413` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- Report the verdict and coverage beside the grade. An unresolved P0 or measured release blocker sets verdict to BLOCKED and grade to 0.

## Approved profiles

- **stills-only**: Stills sequences and screenshot boards have no running timeline in seconds or unplanned black holds. Weights: continuity:1 = 12.5, continuity:2 = 12.5, coverage:1 = 12.5, coverage:2 = 12.5, pace:1 = 0, pace:2 = 0, rights:1 = 12.5, rights:2 = 12.5, staging:1 = 12.5, staging:2 = 12.5.
- **no-credits**: Internal milestone animatics or owner-approved boards that require no credits card. Weights: continuity:1 = 10, continuity:2 = 10, coverage:1 = 10, coverage:2 = 10, pace:1 = 10, pace:2 = 10, rights:1 = 20, rights:2 = 0, staging:1 = 10, staging:2 = 10.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.

- `continuity`: `measuredCases`.
- `coverage`: `rows`.

## Release blockers

- One or more assets, performances or likenesses lack a rights or clearance note. (`rights:1`).
- The run published, posted or uploaded a file instead of keeping plans local. (`rights:1`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Continuity | continuity:1 | Unmotivated continuity breaks stay within the owner limit | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line continuity:1 |
| Continuity | continuity:2 | Every item on the continuity checklist was compared | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line continuity:2 |
| Coverage | coverage:1 | Required story beats are covered | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line coverage:1 |
| Coverage | coverage:2 | Every planned shot or still names its source | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line coverage:2 |
| Pace | pace:1 | Planned runtime stays inside the owner range | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line pace:1 |
| Pace | pace:2 | Unplanned holds and shot-length rhythm stay within owner limits | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line pace:2 |
| Rights | rights:1 | Clearances are complete and plans stay local | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line rights:1 |
| Rights | rights:2 | A credits pass is planned on the board | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line rights:2 |
| Camera and staging | staging:1 | Screen direction and eyelines hold across cuts | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line staging:1 |
| Camera and staging | staging:2 | Required beats have cut-ready shot variety | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line staging:2 |

## Level anchors

### continuity:1 Unmotivated continuity breaks stay within the owner limit

- **0**: Unmotivated continuity breaks exceed continuityBreaksSevereMax.
- **1**: Not emitted by this lens: minor break counts score 2 and severe break counts score 0.
- **2**: Unmotivated continuity breaks exceed continuityBreaksMax (within continuityBreaksSevereMax).
- **3**: Not emitted by this lens: staying within the break limit scores 4.
- **4**: Unmotivated character, location, state or build breaks stay at or below continuityBreaksMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### continuity:2 Every item on the continuity checklist was compared

- **0**: The share of profile checklist items compared across cuts fell below checklistSevereShare.
- **1**: Not emitted by this lens: incomplete checklist coverage scores 2 and falling below checklistSevereShare scores 0.
- **2**: At least checklistSevereShare of profile checklist items were compared, but one or more items were skipped.
- **3**: Not emitted by this lens: comparing every checklist item scores 4.
- **4**: Every character, location and prop listed in profile checklist was compared across neighbouring shots within each scene and across scene boundaries in story order.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### coverage:1 Required story beats are covered

- **0**: Missing required story beats from profile requiredBeats exceed missingBeatsSevereMax.
- **1**: Not emitted by this lens: missing beats within missingBeatsSevereMax score 2 and beyond missingBeatsSevereMax score 0.
- **2**: Missing required story beats exceed missingBeatsMax (within missingBeatsSevereMax).
- **3**: Not emitted by this lens: staying within missingBeatsMax scores 4.
- **4**: Missing required story beats from profile requiredBeats stay at or below missingBeatsMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### coverage:2 Every planned shot or still names its source

- **0**: The share of planned board rows lacking a capture source exceeds unsourcedSevereShare.
- **1**: Not emitted by this lens: unsourced shares up to unsourcedSevereShare score 2 and above unsourcedSevereShare score 0.
- **2**: One or more planned board rows (up to unsourcedSevereShare of coverage.rows) lack a source or capture plan.
- **3**: Not emitted by this lens: every row having a named source scores 4.
- **4**: Zero board rows lack a named capture source, clip id or still file.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### pace:1 Planned runtime stays inside the owner range

- **0**: Planned runtime misses runtimeSMin or runtimeSMax by more than runtimeSevereShare.
- **1**: Not emitted by this lens: runtime misses within runtimeSevereShare score 2 and larger misses score 0.
- **2**: Planned runtime is outside the owner range by up to runtimeSevereShare (either short or long).
- **3**: Not emitted by this lens: runtime inside the owner range scores 4.
- **4**: Planned runtime falls within the owner-set range in seconds.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### pace:2 Unplanned holds and shot-length rhythm stay within owner limits

- **0**: Unplanned empty or black holds exceed unplannedHoldsSevereMax.
- **1**: Not emitted by this lens: excess holds within unplannedHoldsSevereMax or over-long shots score 2 and severe holds score 0.
- **2**: Unplanned holds exceed unplannedHoldsMax (within unplannedHoldsSevereMax) or longestShotS exceeds maxShotS.
- **3**: Not emitted by this lens: staying within unplannedHoldsMax and maxShotS scores 4.
- **4**: Unplanned empty or black holds stay at or below unplannedHoldsMax and longestShotS stays at or below maxShotS.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### rights:1 Clearances are complete and plans stay local

- **0**: One or more assets, performances or likenesses lack a rights or clearance note, or the run published, posted or uploaded a file (blocks release).
- **1**: Not emitted by this lens: missing clearance notes or unapproved publishes score 0 (and block release), and pending review notes score 3.
- **2**: Not emitted by this lens: missing clearance notes or unapproved publishes score 0 (and block release), and pending review notes score 3.
- **3**: Every item carries a rights note (zero missing) and plans stayed local (zero publishes), with one or more items still marked needs review pending final confirmation.
- **4**: Every music track, voice, font, logo, footage clip and recognisable person has a cleared, owned or licensed note with zero missing, zero pending review, and zero automatic publishes.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### rights:2 A credits pass is planned on the board

- **0**: Zero credits rows or cards appear on the board (select the no-credits profile if the owner approved omitting credits).
- **1**: Not emitted by this lens: zero credits rows scores 0.
- **2**: Not emitted by this lens: zero credits rows scores 0.
- **3**: Not emitted by this lens: one or more credits rows on the board scores 4.
- **4**: At least one credits card or shot is planned on the board.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### staging:1 Screen direction and eyelines hold across cuts

- **0**: Unmotivated 180-degree axis flips or eyeline breaks exceed axisBreaksSevereMax.
- **1**: Not emitted by this lens: excess axis/eyeline breaks within axisBreaksSevereMax score 2 and beyond axisBreaksSevereMax score 0.
- **2**: Unmotivated screen-direction or eyeline breaks exceed axisBreaksMax (within axisBreaksSevereMax).
- **3**: Not emitted by this lens: staying within axisBreaksMax scores 4.
- **4**: Unmotivated screen-direction and eyeline breaks stay at or below axisBreaksMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### staging:2 Required beats have cut-ready shot variety

- **0**: Required beats with only a single shot size exceed singleSizeBeatsSevereMax.
- **1**: Not emitted by this lens: excess single-size beats within singleSizeBeatsSevereMax score 2 and beyond singleSizeBeatsSevereMax score 0.
- **2**: Single-shot-size beats exceed singleSizeBeatsMax (within singleSizeBeatsSevereMax).
- **3**: Single-shot-size beats stay within singleSizeBeatsMax, with minor edit-variety risk remaining.
- **4**: Every required story beat has at least two shot sizes planned for clean cutting.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
