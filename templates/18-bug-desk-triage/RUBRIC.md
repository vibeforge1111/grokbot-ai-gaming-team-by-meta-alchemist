# Playtest Bug Desk and Repro Triage Director: rubric gbf-18-bug-desk-triage v1.8.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.0.0 to 1.1.0: anchors made game-agnostic (constants live in the game profile), lens gates added; ids, weights and passAt unchanged; 1.1.0 to 1.1.1: gameProfile generalized to your-game-profile for the public kit and hash recomputed with the documented kit algorithm (spec/RUBRIC_HASH.md); ids, weights, anchors and passAt unchanged; 1.1.1 to 1.1.2: The severity anchor names the project-defined P0 scopes used by the engine. Scoring and fields are unchanged. 1.1.2 to 1.1.3: Evidence descriptions and fixture working directories now refer to the distributed kit. 1.1.3 to 1.1.4: Empty samples and zero case counts earn U. Computed lines require the declared evidence type. 1.1.4 to 1.1.5: Links intake, replays and independent closures to cases and derives the lag-cap requirement from build IDs. 1.1.5 to 1.2.0: Line, pillar and anchor wording made genre-neutral (ids, weights, conditions and pass marks unchanged). 1.2.0 to 1.3.0: Evidence pack names made genre-neutral (matchLinesWithActionCapture to playFindingsWithActionCapture; matchLines to playFindings; routedToGrowth to routedToLinkOwner; share-attribution-intake to share-link-intake). Scoring, weights, conditions and pass marks unchanged; rename these fields in packs made for 1.2.0. 1.3.0 to 1.4.0: Replaces scalar flaky counters and the always-true flakyReports >= 0 check on reproducibility:2 with per-report rows flaky.reports ({id, cleanRuns, fixedBelowCriterion}); adds owner-selected profiles no-flaky-reports and no-audit-defects; writes concrete per-line level 0 to 4 anchors and tightens condition tiers. 1.4.0 to 1.5.0: Scopes flaky.reports on reproducibility:2 strictly to flaky reports proposed to leave flaky status so open flaky reports with fewer than flakyRunsRequired clean runs are not penalised; drops missing raw verification artifacts (rawArtifacts: false) and failed closureReview replays (passed: false) on closure-quality:1 to level 0 while keeping self-verification (verifier == fixer) at level 1 so both anchors 0 and 1 are reachable; clarifies severity (S0 to S3) separately from P0 priority scoping on severity:1; adds tier-u range guards across computed lines; labels every anchor that a computed lens cannot emit. 1.5.0 to 1.6.0: Adds countWhereNot(severity.tickets, 'severity') == 0 (default tier) and P0-ticket summary consistency ratio(len(severity.p0ScopesUsed), len(severity.tickets)) == valueShare(severity.tickets, 'priority', 'P0') (hard tier) to severity:1 so missing severity fields and omitted P0 tickets are caught; adds partial-compliance level 2 tiers to evidence-completeness:1 and severity:2. 1.6.0 to 1.7.0: Adds attempts and reproduced to flaky.reports rows with range guards and enforces the 95% rate-based flaky criterion max(profile.flakyRunsRequired, ceil(ln(0.05) / ln(1 - reproduced / attempts))), per-ticket S0 to S3 severity validation, per-P0-ticket scope consistency and receipt metadata matching in engine/check-intake.mjs on intake; generalizes the optional share-link-intake growth check to external-integration-intake (integrationIntake). 1.7.0 to 1.8.0: Allows honest cannot-reproduce handling on reproducibility:1 when a desk spends at least profile.minReplayAttempts attempts and records a routingNote (repro.highPriority and receipts.intakeReplay now record outcome and handled, enforced on intake); upgrades reproducibility:2 flaky run calculations in engine/check-intake.mjs to use the 95% Wilson lower bound of reproduced/attempts and requires boolean fixedBelowCriterion on every row so omitting it cannot bypass the check; swaps correct-dedup:1 tiers so false merges of distinct bugs drop to level 0 (tier zero) and unmerged confirmed duplicates cap at level 2 (tier d), matching correct-dedup:2; validates S0 to S3 severity labels directly inside the severity:1 lens (tier d) as well as on intake. Existing packs must add minReplayAttempts to profile.json, outcome and handled to repro.highPriority and receipts.intakeReplay, and boolean fixedBelowCriterion plus Wilson-bound cleanRuns to flaky.reports. Ids, weights and passAt are unchanged.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:ffdb1f36e8ecd7edd959ef0a68b0d3810bba8d7922522034f3ce547916e9d5b9` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 blocks.
- Evidence: Issue records, replay attempts, build identifiers and independent verification evidence.

## Approved profiles

- **no-flaky-reports**: No flaky reports are proposed to leave flaky status on this build (either zero flaky reports exist or all remain open as flaky). Select only after the owner approves it, before scoring. Weights: reproducibility:1 = 20, reproducibility:2 = 0.
- **no-audit-defects**: The reviewed build had zero review or grading mistakes in the intake export. Select only after the owner approves it, before scoring. Weights: severity:1 = 20, severity:2 = 0.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `repro`: `highPriority`.
- `flaky`: `reports`.
- `captures`: `playFindings`.
- `dedup`: `distinctPairs`, `sameRoot`, `pairs`.
- `severity`: `tickets`.
- `routing`: `auditDefects`.
- `closure`: `closures`.
- `crashIntake`: `received`.
- `integrationIntake`: `reports`.

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Reproducibility | reproducibility:1 | High-priority reports replay or document cannot-reproduce | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line reproducibility:1 |
| Reproducibility | reproducibility:2 | Flaky status kept | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line reproducibility:2 |
| Evidence completeness | evidence-completeness:1 | Captures show real play | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line evidence-completeness:1 |
| Evidence completeness | evidence-completeness:2 | Build lag recorded and applied | 10 | 3 | config | node tests/lens-negative-fixtures.mjs --line evidence-completeness:2 |
| Correct dedup | correct-dedup:1 | Dedup key and owner confirmation | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line correct-dedup:1 |
| Correct dedup | correct-dedup:2 | Similarity cutoff is a candidate generator | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line correct-dedup:2 |
| Severity | severity:1 | Severity vs confidence | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line severity:1 |
| Severity | severity:2 | Review mistakes kept off the game bug list | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line severity:2 |
| Closure quality | closure-quality:1 | Verifier is not the fixer | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line closure-quality:1 |
| Closure quality | closure-quality:2 | Artifact mismatch blocks closure | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line closure-quality:2 |

## Level anchors

### reproducibility:1 High-priority reports replay or document cannot-reproduce

- **0**: One or more high-priority reports in repro.highPriority were left unhandled (neither reproduced nor documented cannot-reproduce after profile.minReplayAttempts attempts).
- **1**: An approved intakeReplay receipt was unhandled (or mismatched its ticket or signature; build-pack refuses mismatched metadata or under-budget cannot-reproduce claims on intake).
- **2**: Core reports are handled, but edge cases remain incomplete (not emitted by this lens; gate emits 0, 1 or 4).
- **3**: Every high-priority report is reproduced or documented cannot-reproduce and passes its intakeReplay receipt (not emitted by this lens; passing all checks scores 4).
- **4**: Every high-priority report either replays from its minimal repro or records cannot-reproduce after at least profile.minReplayAttempts attempts with a routingNote, and all approved intakeReplay cases pass on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale, wrong build or invalid profile.minReplayAttempts. Earns 0 points, never filed as a defect.

Start from a read-only high-priority intake export. Match each case to its replay, signature, attempt count, outcome (reproduced or cannot-reproduce) and handled flag (true when reproduced, or when outcome is cannot-reproduce with attempts >= profile.minReplayAttempts and a non-empty routingNote). Record verified empty intake as a dated zero-row export with no execution credit.

Match each case in `profile.cases.intakeReplay` with one row in `receipts.intakeReplay` by id. Each row needs liveSha and a trace artifact ID. Required fields are ticket (text), signature (text), attempts (positive), reproduced (bool), outcome (text), handled (bool), rewind (artifact:trace), acceptance (text).

Supply `populations.intakeReplay` with count, liveSha, source `read-only-export` and a trace artifact ID. A verified empty export earns U.

Match case field `ticket` to `id` in `metrics.repro.highPriority`.

- `ticket == case.ticket` caps the line at 1 on failure.
- `signature == case.signature` caps the line at 1 on failure.
- `handled == true` caps the line at 1 on failure.

### reproducibility:2 Flaky status kept

- **0**: At least one flaky report proposed to leave flaky status in flaky.reports was marked fixed below the repeated-run criterion (enforced on intake using the 95% Wilson lower bound p_low of reproduced/attempts: max(profile.flakyRunsRequired, ceil(ln(0.05) / ln(1 - p_low)))).
- **1**: At least one flaky report proposed to leave flaky status in flaky.reports has fewer cleanRuns than profile.flakyRunsRequired.
- **2**: Most flaky closure candidates meet the run count, but edge runs remain incomplete (not emitted by this lens; gate emits 0, 1 or 4).
- **3**: Every flaky report proposed to leave flaky status meets the repeated-run criterion (not emitted by this lens; passing all checks scores 4).
- **4**: Every flaky report proposed to leave flaky status in flaky.reports records attempts, reproduced and boolean fixedBelowCriterion, meets max(profile.flakyRunsRequired, ceil(ln(0.05) / ln(1 - p_low))) from the 95% Wilson lower bound p_low, and none is called fixed below criterion (open flaky reports stay out of flaky.reports).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### evidence-completeness:1 Captures show real play

- **0**: No finding about play carries a capture of real play (captures.playFindingsWithActionCapture == 0).
- **1**: Most play findings lack action captures (not emitted by this lens; gate emits 0, 2 or 4).
- **2**: Some play findings carry action captures, but at least one still relies on menu or loading logs.
- **3**: Every finding about play carries an action capture (not emitted by this lens; passing all conditions scores 4).
- **4**: Every finding about play carries a capture of real action sequences; menu-only logs never pass a play finding.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### evidence-completeness:2 Build lag recorded and applied

- **0**: Whether the running build lags the reviewed source was not recorded (liveBehind.recorded is false).
- **1**: The buildLag receipt fails to cap runtime-only scores while liveSha is behind gitSha (or mismatches gitSha/liveSha/tip; build-pack refuses mismatched build IDs on intake).
- **2**: Build lag is noted in prose, but ancestry receipts are incomplete (not emitted by this lens; gate emits 0, 1 or 4).
- **3**: Build lag is recorded and applied in buildLag receipts (not emitted by this lens; passing all checks scores 4).
- **4**: Build lag is recorded from source ancestry and runtime-only findings are capped whenever liveSha is behind gitSha; all approved buildLag cases pass.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Read the source ancestry and deployed commit from a read-only history export. Compare IDs in the same revision namespace. Unrelated histories stay U.

Match each case in `profile.cases.buildLag` with one row in `receipts.buildLag` by id. Each row needs liveSha and a config artifact ID. Required fields are source (text), live (text), capped (bool), sourceHistory (ids), historyArtifact (artifact:config).

Compute `behind` using `ancestorBehind(sourceHistory, live)`.

Compute `tip` using `last(sourceHistory)`.

- `source == pack.gitSha` caps the line at 1 on failure.
- `live == pack.liveSha` caps the line at 1 on failure.
- `capped == row.behind` caps the line at 1 on failure.
- `tip == row.source` caps the line at 1 on failure.

### correct-dedup:1 Dedup key and owner confirmation

- **0**: One or more distinct bugs with similar messages were falsely merged together instead of kept separate, hiding a live bug.
- **1**: Distinct bugs were merged across several categories (not emitted by this lens; gate emits 0, 2 or 4).
- **2**: Every distinct pair stayed separate, but at least one confirmed same-root pair across templates was left unmerged.
- **3**: Distinct bugs stay separate and confirmed same-root reports are merged (not emitted by this lens; passing all checks scores 4).
- **4**: Every distinct pair stays separate and every confirmed same-root pair across templates is merged after owner confirmation.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### correct-dedup:2 Similarity cutoff is a candidate generator

- **0**: Distinct bugs with similar text were auto-merged without owner review.
- **1**: Automated merges ran across candidate pairs without verification (not emitted by this lens; gate emits 0, 2 or 4).
- **2**: No distinct bugs were auto-merged, but at least one same-root pair was auto-merged without owner confirmation.
- **3**: Zero candidate pairs are auto-merged (not emitted by this lens; passing all checks scores 4).
- **4**: Similarity candidates (any method) are confirmed by the owner and zero pairs are auto-merged.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### severity:1 Severity vs confidence

- **0**: P0 priority was assigned to a scope outside profile.p0Scopes.
- **1**: severity.p0ScopesUsed disagrees with the priority P0 tickets in severity.tickets (build-pack verifies exact per-ticket scope matching and S0 to S3 values on intake).
- **2**: P0 scopes match profile.p0Scopes and severity.tickets, but at least one ticket carries an invalid severity outside S0 to S3 or omitted its confidence field.
- **3**: Severity and confidence are recorded separately and P0 priority stays within profile.p0Scopes (not emitted by this lens; passing all checks scores 4).
- **4**: Every ticket records caseId, valid severity (S0 to S3) and confidence separately, severity.p0ScopesUsed matches every P0 ticket's scope, and P0 priority is restricted to profile.p0Scopes.
- **U**: UNMEASURED: required evidence missing, stale, wrong build or blank ticket severity. Earns 0 points, never filed as a defect.

### severity:2 Review mistakes kept off the game bug list

- **0**: No review or grading mistakes were routed to the audit fix list (routing.routedToAuditList == 0).
- **1**: Most audit mistakes are filed onto the game bug list (not emitted by this lens; gate emits 0, 2 or 4).
- **2**: Some review mistakes reached the audit fix list, but at least one was still filed onto the game bug list.
- **3**: Every audit defect routes to the review fix list (not emitted by this lens; passing all conditions scores 4).
- **4**: Every review or grading mistake routes to the audit fix list rather than the game bug list.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### closure-quality:1 Verifier is not the fixer

- **0**: One or more closures omitted raw verification artifacts (rawArtifacts: false) or failed verification replay (passed: false in closureReview).
- **1**: A fixer verified or closed their own ticket (verifier equals fixer), or a closureReview receipt mismatched its ticket or fixedBuild (build-pack refuses mismatched ticket or build metadata on intake).
- **2**: Closure verification falls below passing (not emitted by this lens; gate emits 0, 1 or 4).
- **3**: Every closure uses an independent verifier, raw artifacts and passes closureReview (not emitted by this lens; passing all checks scores 4).
- **4**: Every VERIFIED_FIXED closure has a verifier different from the fixer, raw artifacts kept, and passes all approved closureReview receipts on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Use the closure intake export as the expected set. Link the independent verification replay, acceptance test and fixed build.

Match each case in `profile.cases.closureReview` with one row in `receipts.closureReview` by id. Each row needs liveSha and a trace artifact ID. Required fields are ticket (text), fixer (text), verifier (text), fixedBuild (text), replay (artifact:trace), acceptance (text), passed (bool).

Supply `populations.closureReview` with count, liveSha, source `read-only-export` and a trace artifact ID. A verified empty export earns U.

Match case field `ticket` to `ticket` in `metrics.closure.closures`.

- `ticket == case.ticket` caps the line at 1 on failure.
- `verifier != row.fixer` caps the line at 1 on failure.
- `fixedBuild == pack.liveSha` caps the line at 1 on failure.
- `passed == true` caps the line at 0 on failure.

### closure-quality:2 Artifact mismatch blocks closure

- **0**: At least one ticket closed despite a raw artifact or build mismatch.
- **1**: Artifact mismatches fail to block closures (not emitted by this lens; gate emits 0 or 4).
- **2**: Most closures match artifacts, with unblocked edge mismatches (not emitted by this lens; gate emits 0 or 4).
- **3**: Zero mismatched artifacts pass closure (not emitted by this lens; passing the check scores 4).
- **4**: Every raw artifact or build mismatch blocks closure (mismatch.mismatchClosuresAllowed == 0).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
