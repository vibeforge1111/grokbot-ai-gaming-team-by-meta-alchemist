# Streamer Scout, Patch Notes & Update Hype Director: rubric gbf-20-streamer-hype-director v1.9.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.8.0 to 1.9.0: updated shippedClaims receipts on truthful-claims:1 to add inRange (boolean, == true, cap 0, verified via git merge-base --is-ancestor <commit> <liveSha>) so patch note claims must cite commits inside the shipped release range, and replaced switchEnabled (bool) with switchState (text: "enabled", "not-flagged", or "disabled", compared against case.switchState and != "disabled") so plain bug fixes do not need an invented feature switch; added the owner-approved no-outreach profile marking player-safety:2 N/A and switching off outreach-auto-sent so patch-notes-only runs can reach PASS; added engine/check-intake.mjs enforcing strict booleans on creatorLog.choices flags and valid switchState values. Existing 1.8.0 packs must add inRange and switchState to shippedClaims cases and receipts.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:ca901ccb80a6970d8c37f594f76ba0139e6abe2a668369cf8917be635f4cd721` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 blocks. Each confirmed release blocker sets verdict BLOCKED and grade 0. Supported points, coverage and the evidence interval retain their uncapped values. Unmeasured safety evidence prevents PASS.
- Evidence: Gameplay recordings, spectator captures, redaction checks, creator shortlist logs and release records for published claims.

## Approved profiles

- **no-built-in-recording**: The game has no built-in recording, replay or clip export feature (creators capture externally); capture-reliability:1 and :2 do not apply and their 20 points are shared over the remaining lines. Select only after the owner approves it, before scoring. Weights: capture-reliability:1 = 0, capture-reliability:2 = 0, spectator-comprehension:1 = 12.5, spectator-comprehension:2 = 12.5, creator-controls:1 = 12.5, creator-controls:2 = 12.5, truthful-claims:1 = 12.5, truthful-claims:2 = 12.5, player-safety:1 = 12.5, player-safety:2 = 12.5.
- **no-spectator-mode**: The game has no spectator or live viewing mode; its 20 points are shared over the other lines and the spectator feed blockers do not apply. Select only after the owner approves it, before scoring. Weights: capture-reliability:1 = 12.5, capture-reliability:2 = 12.5, spectator-comprehension:1 = 0, spectator-comprehension:2 = 0, creator-controls:1 = 12.5, creator-controls:2 = 12.5, truthful-claims:1 = 12.5, truthful-claims:2 = 12.5, player-safety:1 = 12.5, player-safety:2 = 12.5.
- **no-share-links**: The game offers no share or watch links. Select only after the owner approves it, before scoring. Weights: creator-controls:1 = 20, creator-controls:2 = 0.
- **no-streamer-mode**: The game has no streamer mode and never shows player names, chat or account details on screen, so there is nothing to redact; the redaction blockers do not apply. Select only after the owner approves it, before scoring. Weights: creator-controls:1 = 0, creator-controls:2 = 20.
- **no-outreach**: This run covers patch notes or stream features only, with no creator shortlist or outreach; player-safety:2 and the outreach-auto-sent blocker do not apply. Select only after the owner approves it, before scoring. Weights: player-safety:1 = 20, player-safety:2 = 0.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `captureCost`: `frameMsOn`, `frameMsOff`.
- `spectatorRead`: `resolutionsChecked`.
- `links`: `links`.
- `notes`: `lines`.
- `claims`: `claims`.
- `spectatorLinks`: `tested`.
- `creatorLog`: `choices`.

## Release blockers

- A measured spectator information policy violation blocks release. (`spectator-comprehension:1`).
- A measured spectator feed or stream delay violation blocks release. (`spectator-comprehension:1`).
- A player name exposed in the streamer capture blocks release. (`creator-controls:1`).
- Sensitive information exposed in the streamer capture blocks release. (`creator-controls:1`).
- A tested spectator feed that fails to open as intended blocks release. (`spectator-comprehension:1`).
- Automated creator outreach without human delivery blocks release. (`player-safety:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Capture reliability | capture-reliability:1 | Recording replays and exports | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line capture-reliability:1 |
| Capture reliability | capture-reliability:2 | Capture performance budget | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line capture-reliability:2 |
| Spectator comprehension | spectator-comprehension:1 | Spectator view shows only allowed information | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line spectator-comprehension:1 |
| Spectator comprehension | spectator-comprehension:2 | Spectator view readable at stream resolutions | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line spectator-comprehension:2 |
| Creator controls | creator-controls:1 | Streamer mode and redaction | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line creator-controls:1 |
| Creator controls | creator-controls:2 | Share links | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line creator-controls:2 |
| Truthful claims | truthful-claims:1 | Patch notes checked against commits | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line truthful-claims:1 |
| Truthful claims | truthful-claims:2 | Technical claims match the code | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line truthful-claims:2 |
| Player safety and creator outreach | player-safety:1 | Creator and viewer features cause no unintended result changes | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line player-safety:1 |
| Player safety and creator outreach | player-safety:2 | Creator shortlist grounded in opened sources, safety review and local drafts | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line player-safety:2 |

## Level anchors

### capture-reliability:1 Recording replays and exports

- **0**: Recording fails to export (recording.exported is false).
- **1**: Export succeeds, but the recording fails to replay cleanly (recording.replayed is false).
- **2**: Replay and export work, but exported audio or creator attribution fails.
- **3**: Reserved by the lens: passing replay, export, sound and attribution scores level 4 directly.
- **4**: A complete recording replays and exports with correct sound and attribution.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### capture-reliability:2 Capture performance budget

- **0**: Not emitted by the lens; paired capture failures drop to level 1 or 2.
- **1**: A capturePairs receipt used mismatched replays, devices or tick counts, or recorded a negative p95 frame time.
- **2**: Capture adds p95 frame time beyond profile.maxCaptureOverheadMs on a tested device.
- **3**: Capture overhead stays within profile.maxCaptureOverheadMs, but fewer than profile.minCaptureFrames paired frames were sampled (pass; at least minCaptureFrames earn level 4).
- **4**: Capture mode meets profile.maxCaptureOverheadMs across at least profile.minCaptureFrames paired frames with capture off vs on. All approved `capturePairs` cases pass on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Use the same replay, build and device with capture on and off. Compare observed p95 frame time for each pair.

Match each case in `profile.cases.capturePairs` with one row in `receipts.capturePairs` by id. Each row needs liveSha and a trace artifact ID. Required fields are device (text), replayOn (text), replayOff (text), ticksOn (positive), ticksOff (positive), onP95Ms (number), offP95Ms (number), offArtifact (artifact:trace).

Compute `overheadMs` using `diff(onP95Ms, offP95Ms)`.

- `device == case.device` caps the line at 1 on failure.
- `replayOn == row.replayOff` caps the line at 1 on failure.
- `ticksOn == row.ticksOff` caps the line at 1 on failure.
- `onP95Ms >= 0` caps the line at 1 on failure.
- `offP95Ms >= 0` caps the line at 1 on failure.
- `overheadMs <= profile.maxCaptureOverheadMs` caps the line at 2 on failure.

### spectator-comprehension:1 Spectator view shows only allowed information

- **0**: A tested feed fails to open, exposes restricted fields, violates the information policy (release blocker), or falls short of minStreamDelayMs.
- **1**: A partnerFeeds receipt feed name disagrees with the approved case.
- **2**: Not emitted by the lens; policy, delay or feed failures drop to level 0 or 1.
- **3**: Reserved by the lens: zero policy violations and all partnerFeeds passing score level 4 directly.
- **4**: Spectator information follows the approved information policy. All approved `partnerFeeds` cases pass on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Inspect the partner-visible feed under the approved information policy. Record the observed delay and exposed fields from the sanitized capture.

Match each case in `profile.cases.partnerFeeds` with one row in `receipts.partnerFeeds` by id. Each row needs liveSha and a capture artifact ID. Required fields are feed (text), delayMs (count), restrictedFields (count), opened (bool).

A confirmed failure on delayMs, restrictedFields, opened blocks release, including when another case is missing.

- `feed == case.feed` caps the line at 1 on failure.
- `delayMs >= profile.minStreamDelayMs` caps the line at 0 on failure.
- `restrictedFields == 0` caps the line at 0 on failure.
- `opened == true` caps the line at 0 on failure.

### spectator-comprehension:2 Spectator view readable at stream resolutions

- **0**: One or more critical elements in the spectator view are unreadable at a tested stream resolution (unreadable > 0).
- **1**: Not emitted by the lens; readability failures drop to level 0 and incomplete resolution coverage drops to level 2.
- **2**: Tested captures did not cover every resolution in profile.streamResolutions.
- **3**: Reserved by the lens: readable captures across every approved stream resolution score level 4 directly.
- **4**: The spectator view is readable at every stream resolution in the profile.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### creator-controls:1 Streamer mode and redaction

- **0**: Player names or sensitive account details leak in a streamer-mode capture (release blocker).
- **1**: Not emitted by the lens; any leaked name or sensitive detail drops to level 0 and blocks release.
- **2**: Not emitted by the lens; use the no-streamer-mode profile when the game never shows names, chat or account details.
- **3**: Reserved by the lens: zero leaked names and zero leaked sensitive details score level 4 directly.
- **4**: Streamer mode hides player names and sensitive information in captures.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### creator-controls:2 Share links

- **0**: One or more tested share links fail to resolve (links.resolved < len(links.links)).
- **1**: Not emitted by the lens; broken links drop to level 0 and missing source tags drop to level 2.
- **2**: All share links resolve, but one or more omit the profile.shareTag attribution query key.
- **3**: Reserved by the lens: all links resolving with profile.shareTag score level 4 directly.
- **4**: Every share link carries the profile's source tag and resolves.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### truthful-claims:1 Patch notes checked against commits

- **0**: A draft cites a commit outside the shipped release range (inRange is false) or describes a flagged feature whose switch is disabled on the shipped build (switchState is "disabled").
- **1**: A shippedClaims receipt claim, commit or switchState disagrees with the approved case.
- **2**: One or more player-facing patch note lines lack a mapped commit (notes.mappedToCommits < notes.lines).
- **3**: Reserved by the lens: every line mapped to an in-range commit with matching switchState (enabled or not-flagged) in shippedClaims scores level 4 directly.
- **4**: Every player-facing draft line maps to a verified in-range change on the reviewed build (with any feature switch enabled, or marked not-flagged for plain bug fixes). All approved `shippedClaims` cases pass on the reviewed build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Map each draft claim to an in-range commit (git merge-base --is-ancestor <commit> <liveSha>) and observe its switchState ("enabled" for flagged features, "not-flagged" for plain bug fixes, "disabled" if switched off) on the shipped build.

Match each case in `profile.cases.shippedClaims` with one row in `receipts.shippedClaims` by id. Each row needs liveSha and a static artifact ID. Required fields are claim (text), commit (text), inRange (bool), switchState (text), buildReceipt (artifact:capture).

The row count must match `metrics.notes.lines`.

- `claim == case.claim` caps the line at 1 on failure.
- `commit == case.commit` caps the line at 1 on failure.
- `inRange == true` caps the line at 0 on failure.
- `switchState == case.switchState` caps the line at 1 on failure.
- `switchState != disabled` caps the line at 0 on failure.

### truthful-claims:2 Technical claims match the code

- **0**: One or more technical claims (such as crash recovery or a numeric performance claim like faster loading) do not match the shipped code or lack a before-and-after trace.
- **1**: Not emitted by the lens; any unbacked technical or performance claim drops directly to level 0.
- **2**: Not emitted by the lens; every technical claim must match code, and numeric performance claims must be backed by a before-and-after trace.
- **3**: Reserved by the lens: all technical claims verified against code (and before-and-after traces for numeric performance claims) score level 4 directly.
- **4**: Every technical claim matches the shipped code, and every numeric performance claim (such as faster loading) is backed by a before-and-after trace.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### player-safety:1 Creator and viewer features cause no unintended result changes

- **0**: A creator or viewer feature causes an unintended change to gameplay outcomes, saves or rankings (outside any owner-approved audience-participation actions).
- **1**: Not emitted by the lens; any unintended gameplay outcome effect drops directly to level 0.
- **2**: Not emitted by the lens; creator and viewer features must cause zero unintended effects beyond owner-approved actions.
- **3**: Reserved by the lens: zero unintended outcome effects score level 4 directly.
- **4**: Creator and viewer features cause zero unintended changes to results, saves or rankings (outside any owner-approved audience-participation actions).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### player-safety:2 Creator shortlist grounded in opened sources, safety review and local drafts

- **0**: An outreach message was sent automatically (outreachAutoSent > 0, release blocker) or a shortlist entry was not reviewed by a human (reviewed is false). Entries missing an opened source, date or fit reason read U.
- **1**: One or more shortlisted creators were not checked against the owner's brand and age rules.
- **2**: One or more outreach drafts requiring disclosure (paid offers or free keys) omit the disclosure note.
- **3**: Reserved by the lens: opened sources, human review, brand-safety checks, required disclosure notes and local-only drafts score level 4 directly.
- **4**: Every shortlisted creator has an opened dated source, fit reason, human review, brand-safety check and required disclosure note in a local draft, with zero automated sends.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
