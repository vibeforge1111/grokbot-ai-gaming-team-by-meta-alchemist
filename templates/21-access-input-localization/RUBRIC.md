# Game Accessibility, Controls and Localization QA: rubric gbf-21-access-input-localization v1.6.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.6.0: added journey.devicesTested and journey.tasksTested to input:1 so untested devices or tasks read U instead of failing; removed unused flash.flashAreaShare from motion-and-flash-comfort:2 (measure luminanceSeries and flash counts on qualifying flash areas per the safety guideline); aligned localeCaptures truncations failure cap to level 0 on localization-readiness:2. Recapture or update packs from 1.5.0.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:5a3878a59911b48677030969dc0a538ba09f6ae8c836cdeabde7133aaa81d3d2` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 blocks. Each confirmed release blocker sets verdict BLOCKED and grade 0. Supported points, coverage and the evidence interval retain their uncapped values. Unmeasured safety evidence prevents PASS.
- Evidence: Input traces, accessibility settings, string inventories and captures from the supported locales.

## Approved profiles

- **single-language**: For a single-language release, score the string inventory. Use the default profile when additional locales enter scope. Weights: localization-readiness:1 = 20, localization-readiness:2 = 0.
- **single-input**: The game supports one input method, so there is nothing to remap or switch. Select only after the owner approves it, before scoring. Weights: input:1 = 20, input:2 = 0.
- **no-information-sound**: No sound in the game carries information the player needs; owner approves this before scoring so captions-and-assistive-info:2 takes the pillar points. Weights: captions-and-assistive-info:1 = 0, captions-and-assistive-info:2 = 20.
- **no-motion-effects**: The game has no camera shake, pans, zooms or motion effects needing reduced motion; owner approves this before scoring. Flash safety still applies and blocks release. Weights: motion-and-flash-comfort:1 = 0, motion-and-flash-comfort:2 = 20.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `journey`: `devicesTested`.
- `text`: `pairs`, `largePairs`.
- `colour`: `palette`.
- `captions`: `requiredCues`.
- `motion`: `measuredCases`.

## Release blockers

- Flashing above the approved safety limit blocks release. (`motion-and-flash-comfort:2`).
- Captured luminance transitions above the approved safety limit block release. (`motion-and-flash-comfort:2`).
- Saturated-red flashing above the approved safety limit blocks release. (`motion-and-flash-comfort:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Input | input:1 | Required tasks across supported inputs | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line input:1 |
| Input | input:2 | Remapping, prompts and device switching | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line input:2 |
| Readability | readability:1 | Text size and contrast over real scenes | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line readability:1 |
| Readability | readability:2 | Meaning without colour | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line readability:2 |
| Captions and assistive info | captions-and-assistive-info:1 | Caption event log | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line captions-and-assistive-info:1 |
| Captions and assistive info | captions-and-assistive-info:2 | Menus and error messages | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line captions-and-assistive-info:2 |
| Motion and flash comfort | motion-and-flash-comfort:1 | Reduced motion respected everywhere | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line motion-and-flash-comfort:1 |
| Motion and flash comfort | motion-and-flash-comfort:2 | Flash safety and hold/toggle alternatives | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line motion-and-flash-comfort:2 |
| Localization readiness | localization-readiness:1 | String inventory | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line localization-readiness:1 |
| Localization readiness | localization-readiness:2 | Locale tests (N/A under the single-language profile) | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line localization-readiness:2 |

## Level anchors

### input:1 Required tasks across supported inputs

- **0**: A tested input device in profile.devices fails the required journey, or a required device-task pair is missing from passedByDevice.
- **1**: Not awarded separately: device or device-task coverage failures give level 0 and summary task-list misses give level 2.
- **2**: Every supported device and task was tested, but journey.tasksPassed does not cover every task in profile.journeyTasks.
- **3**: Not awarded separately: every supported device finishing every required task earns level 4.
- **4**: Captures show every required task in profile.journeyTasks tested and completed on every supported device in profile.devices.
- **U**: UNMEASURED: required evidence missing, stale or wrong build, or a supported device or task was not tested (missing from journey.devicesTested or journey.tasksTested). Earns 0 points, never filed as a defect.

### input:2 Remapping, prompts and device switching

- **0**: Controller or device disconnect does not recover safely.
- **1**: An approved navigationRecovery receipt fails (wrong device/task, remap/disconnect status fails its per-device expectation, or focus not restored).
- **2**: Remapping, prompt switching or dialog focus recovery fails.
- **3**: Not awarded separately: remapping, prompt switching, recovery and all navigationRecovery receipts passing earn level 4.
- **4**: Remapping works, prompts switch with the device, disconnects and focus recover, and every approved navigationRecovery case passes.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Run each approved task and device through remapping, disconnect recovery (pass or na per case, for example na on built-in touch screens) and focus restoration.

Match each case in `profile.cases.navigationRecovery` with one row in `receipts.navigationRecovery` by id. Each row needs liveSha and a capture artifact ID. Required fields are device (text), task (text), remapped (text), recovered (text), focusRestored (bool).

Cover every combination of device from profile.devices, task from profile.journeyTasks.

- `device == case.device` caps the line at 1 on failure.
- `task == case.task` caps the line at 1 on failure.
- `remapped == case.expectRemapped` caps the line at 1 on failure.
- `recovered == case.expectRecovered` caps the line at 1 on failure.
- `focusRestored == true` caps the line at 1 on failure.

### readability:1 Text size and contrast over real scenes

- **0**: Smallest captured text falls below profile.minTextPx over real scenes.
- **1**: Not awarded separately: text size below floor gives level 0 and contrast below floor gives level 2.
- **2**: Minimum rendered contrast falls below profile.minContrast (normal text) or profile.minContrastLarge (large headings).
- **3**: Not awarded separately: text size and rendered contrast meeting the profile earn level 4.
- **4**: Captured text sizes and rendered contrast over real scenes meet profile.minTextPx, profile.minContrast (normal text) and profile.minContrastLarge (large text).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### readability:2 Meaning without colour

- **0**: Essential gameplay or UI meaning relies on colour alone without a shape, label, pattern or sound backup.
- **1**: Not awarded separately: colour-only meaning gives level 0 and low simulated CVD separation gives level 2.
- **2**: Palette colour separation under colour-vision simulation falls below profile.minCvdDeltaE.
- **3**: Not awarded separately: non-colour cues plus simulated CVD separation at or above minCvdDeltaE earn level 4.
- **4**: Essential states stay distinguishable under colour-vision simulation (at or above profile.minCvdDeltaE) and carry shape, label or pattern backups.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### captions-and-assistive-info:1 Caption event log

- **0**: An observed cue is paired with the wrong caption, or fewer required cues are captioned than captions.requiredCues.
- **1**: An approved cueMatches receipt mismatches its expected event.
- **2**: A caption appears later than profile.maxCaptionOffsetMs, renders below profile.minCaptionPx, lacks a background plate, or omits speaker/source identification.
- **3**: Not awarded separately: every required sound cue captioned accurately and on time earns level 4.
- **4**: Every required sound cue has a matching on-time, legible caption (size, backing plate, speaker label) and all approved cueMatches cases pass.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Compare each required event and caption identity, measure onset delay, and verify caption size, backing plate and speaker label.

Match each case in `profile.cases.cueMatches` with one row in `receipts.cueMatches` by id. Each row needs liveSha and a trace artifact ID. Required fields are event (text), caption (text), eventMs (count), captionMs (count), textPx (positive), backgroundPlate (bool), speakerLabelled (bool).

The row count must match `metrics.captions.requiredCues`.

Compute `offsetMs` using `absdiff(eventMs, captionMs)`.

- `event == case.event` caps the line at 1 on failure.
- `caption == case.caption` caps the line at 0 on failure.
- `offsetMs <= profile.maxCaptionOffsetMs` caps the line at 2 on failure.
- `textPx >= profile.minCaptionPx` caps the line at 2 on failure.
- `backgroundPlate == true` caps the line at 2 on failure.
- `speakerLabelled == true` caps the line at 2 on failure.

### captions-and-assistive-info:2 Menus and error messages

- **0**: A menu cannot be operated with one of the supported input devices, or an approved menuChecks receipt records reachable false.
- **1**: An approved menuChecks or errorChecks receipt mismatches its declared menu, device or error id.
- **2**: Menus work with supported inputs, but error messages do not clearly explain what happened or what to do next (or an errorChecks receipt fails saysWhat or saysNext).
- **3**: Not awarded separately: navigable menus across all supported devices and clear error messages with all menuChecks and errorChecks receipts passing earn level 4.
- **4**: Every menu is navigable with every supported input device, error messages clearly explain what happened and what to do next, and all approved menuChecks and errorChecks cases pass.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Operate each approved menu with every supported input device in profile.devices and confirm every control is reachable.

Match each case in `profile.cases.menuChecks` with one row in `receipts.menuChecks` by id. Each row needs liveSha and a capture artifact ID. Required fields are menu (text), device (text), reachable (bool).

Cover every combination of menu from profile.menus, device from profile.devices.

- `menu == case.menu` caps the line at 1 on failure.
- `device == case.device` caps the line at 1 on failure.
- `reachable == true` caps the line at 0 on failure.

Review each approved error state and confirm the message states both what went wrong and what to do next.

Match each case in `profile.cases.errorChecks` with one row in `receipts.errorChecks` by id. Each row needs liveSha and a capture artifact ID. Required fields are errorId (text), saysWhat (bool), saysNext (bool).

- `errorId == case.errorId` caps the line at 1 on failure.
- `saysWhat == true` caps the line at 2 on failure.
- `saysNext == true` caps the line at 2 on failure.

### motion-and-flash-comfort:1 Reduced motion respected everywhere

- **0**: One or more promised motion reductions fail to apply in paired captures.
- **1**: An approved motionPairs receipt mismatches its declared scenario or device pair.
- **2**: A motion scenario in profile.motionScenarios has no reduced-motion option, reduced amplitude does not drop below normalAmplitude, or it exceeds case.maxAmplitude.
- **3**: Not awarded separately: every declared motion scenario covered and reduced within maxAmplitude earns level 4.
- **4**: Every motion scenario in profile.motionScenarios has a promised reduction that applies in paired captures and all motionPairs cases pass.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Pair normal and reduced recordings of the same scenario and device. Compare the promised effect with its approved limit.

Match each case in `profile.cases.motionPairs` with one row in `receipts.motionPairs` by id. Each row needs liveSha and a capture artifact ID. Required fields are scenario (text), normalDevice (text), reducedDevice (text), normalScenario (text), reducedArtifact (artifact:capture), normalAmplitude (number), reducedAmplitude (number).

Cover every combination of normalDevice from profile.devices, scenario from profile.motionScenarios.

- `scenario == case.scenario` caps the line at 1 on failure.
- `normalDevice == case.device` caps the line at 1 on failure.
- `reducedDevice == row.normalDevice` caps the line at 1 on failure.
- `normalScenario == row.scenario` caps the line at 1 on failure.
- `reducedAmplitude < row.normalAmplitude` caps the line at 2 on failure.
- `reducedAmplitude <= case.maxAmplitude` caps the line at 2 on failure.

### motion-and-flash-comfort:2 Flash safety and hold/toggle alternatives

- **0**: General luminance flashing (maxFlashesPerSecond or luminanceSeries at fps, measured over the whole frame or qualifying flash area per the safety guideline) exceeds profile.maxFlashesPerSecond, or saturated-red flashing (redFlashesPerSecond) exceeds profile.maxRedFlashesPerSecond; blocks release under every profile.
- **1**: Not awarded separately: unsafe general or saturated-red flashing gives level 0 (BLOCKED) and missing hold/toggle alternatives give level 2.
- **2**: Flashing is within both general and saturated-red safety limits, but hold actions lack toggle or alternative controls.
- **3**: Not awarded separately: safe general and saturated-red flash rates plus hold/toggle alternatives earn level 4.
- **4**: Peak general flash rate and captured luminance series (measured over the whole frame or qualifying flash area per the safety guideline) stay within profile.maxFlashesPerSecond, saturated-red flashing stays within profile.maxRedFlashesPerSecond, and hold/toggle alternatives exist.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### localization-readiness:1 String inventory

- **0**: No complete string inventory exists for player-facing text.
- **1**: Not awarded separately: missing inventory gives level 0, unlisted hard-coded strings give level 2, and missing guard gives level 3.
- **2**: An inventory exists, but hard-coded player-facing strings are not listed.
- **3**: The string inventory is complete and hard-coded strings are listed, but the build guard does not reject a newly planted hard-coded string.
- **4**: Complete string inventory with hard-coded strings listed and a recorded build guard run rejecting a planted hard-coded string.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Retain the build guard output for the planted hard-coded string. An executed guard accepting the string limits the complete inventory to level 3.

Match each case in `profile.cases.stringGuard` with one row in `receipts.stringGuard` by id. Each row needs liveSha and a static artifact ID. Required fields are planted (text), rejected (bool), guardOutput (artifact:static).

- `rejected == true` caps the line at 3 on failure.

### localization-readiness:2 Locale tests (N/A under the single-language profile)

- **0**: Essential text is truncated in a supported or pseudo-locale capture (locale.truncations > 0 or a localeCaptures receipt records truncations > 0).
- **1**: An approved localeCaptures receipt mismatches its declared locale or viewport.
- **2**: Pseudo-locale or supported-locale checks fail, pseudo-locale expansion falls below case.minExpansion, RTL/bidirectional layout fails, or a locale capture shows missing glyphs.
- **3**: Not awarded separately: passing pseudo-locale and supported-locale captures with zero truncations and zero missing glyphs earn level 4.
- **4**: Pseudo-locale and supported-locale captures pass with zero truncations or missing glyphs; N/A under the single-language profile.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Record essential-string truncation, glyph misses, pseudo-locale expansion ratio, RTL/bidi layout status and font for each approved locale and viewport.

Match each case in `profile.cases.localeCaptures` with one row in `receipts.localeCaptures` by id. Each row needs liveSha and a capture artifact ID. Required fields are locale (text), viewport (text), font (text), expansionRatio (number), rtlLayoutOk (bool), truncations (count), missingGlyphs (count).

Cover every combination of locale from profile.reviewLocales, viewport from profile.localeViewports.

- `locale == case.locale` caps the line at 1 on failure.
- `viewport == case.viewport` caps the line at 1 on failure.
- `expansionRatio >= case.minExpansion` caps the line at 2 on failure.
- `rtlLayoutOk == true` caps the line at 2 on failure.
- `truncations == 0` caps the line at 0 on failure.
- `missingGlyphs == 0` caps the line at 2 on failure.
