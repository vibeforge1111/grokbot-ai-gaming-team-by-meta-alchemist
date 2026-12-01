# HUD and Game UI Designer: rubric gbf-09-hud-ui-designer v2.0.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.4.0 to 2.0.0: renames minTextPx to minTextSize, minTouchTargetPx to minTouchTarget, minPxLargeViewport to minSizeLargeViewport and minPxSmallViewport to minSizeSmallViewport so density-independent dp and pt profiles do not use Px field names (touch.targetPx and line id readable-combat-states stay unchanged for compatibility with kit fixtures); defines responsive-behaviour:1 as rendered font size (em box, not cap height); adds touch-target edge-to-edge spacing (touch.minSpacing >= profile.minTouchSpacing) to operability:2; adds an owner-set minimum frame count (profile.minUiFrames) as a tier-u range guard on measured-ui-cost:1.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:3be3d9d85af07be672814f93ffe986ec2907e63a286fc032e5d11b2b31cca17e` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 blocks.
- Evidence: Screen captures, input checks and UI timing traces from the profiled build and devices.

## Approved profiles

- **no-touch**: No supported device uses touch. Select only after the owner approves it, before scoring. Weights: operability:1 = 20, operability:2 = 0.
- **touch-only**: Every supported device is touch only, with no keyboard or gamepad navigation. Select only after the owner approves it, before scoring. Weights: operability:1 = 0, operability:2 = 20.
- **fixed-orientation**: The game runs in one orientation and aspect ratio only. Select only after the owner approves it, before scoring. Weights: responsive-behaviour:1 = 20, responsive-behaviour:2 = 0.
- **single-language**: The release ships one language, so text expansion is not tested and UI frame cost takes the UI cost and text expansion pillar's 20 points. Select only after the owner approves it, before scoring. Weights: measured-ui-cost:1 = 20, measured-ui-cost:2 = 0.
- **no-text**: The game has no player-facing text, so string inventory, minimum rendered text size and text expansion do not apply. Select only after the owner approves it, before scoring. Weights: information-priority:1 = 20, information-priority:2 = 0, responsive-behaviour:1 = 0, responsive-behaviour:2 = 20, measured-ui-cost:1 = 20, measured-ui-cost:2 = 0.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty inputs or zero measured cases earn U and zero points. A measured zero failures is valid.

- `priority`: `statesCaptured`.
- `contrast`: `pairs`.
- `cvd`: `paletteA`.
- `focus`: `hudActions`.
- `touch`: `targetPx`.
- `uiCost`: `uiMs`.
- `retryInput`: `runs`.

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Information priority | information-priority:1 | Captures of required game states | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line information-priority:1 |
| Information priority | information-priority:2 | String inventory | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line information-priority:2 |
| Readable game states | readable-combat-states:1 | Contrast from pack screenshots | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line readable-combat-states:1 |
| Readable game states | readable-combat-states:2 | Colour distinction across the two tested palettes | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line readable-combat-states:2 |
| Operability | operability:1 | Focus and navigation with keyboard or gamepad | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line operability:1 |
| Operability | operability:2 | Touch targets and spacing | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line operability:2 |
| Responsive behaviour | responsive-behaviour:1 | Minimum rendered font size | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line responsive-behaviour:1 |
| Responsive behaviour | responsive-behaviour:2 | Supported orientations and aspect ratios | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line responsive-behaviour:2 |
| UI cost and text expansion | measured-ui-cost:1 | UI frame cost | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line measured-ui-cost:1 |
| UI cost and text expansion | measured-ui-cost:2 | Text expansion | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line measured-ui-cost:2 |

## Level anchors

### information-priority:1 Captures of required game states

- **0**: Essential information is hidden in a capture (priority.essentialMissing > 0).
- **1**: One or more required game states in profile.states were not captured (priority.statesCaptured).
- **2**: Every required state was captured with no missing essentials, but a viewport in profile.viewports was skipped (priority.viewports).
- **3**: Not emitted by this automated line; passing state, viewport and essential visibility checks gives level 4.
- **4**: Essential information is visible in every state and viewport listed in the game profile.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### information-priority:2 String inventory

- **0**: No complete string inventory exists (strings.inventoryComplete is false).
- **1**: Not emitted by this automated line; a missing inventory gives level 0 and remaining hard-coded strings give level 2.
- **2**: A string inventory exists, but hard-coded player-facing strings remain (strings.hardcodedStrings > 0).
- **3**: Not emitted by this automated line; a complete inventory with zero hard-coded strings gives level 4.
- **4**: Every player-facing string is in the string inventory with zero hard-coded UI strings, keeping copy reviewable and ready for translation.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### readable-combat-states:1 Contrast from pack screenshots

- **0**: Contrast was taken from declared theme colours or a mock scene instead of real pack screenshots (contrast.source).
- **1**: An elementContrast receipt row does not match its approved element or state in profile.cases.elementContrast.
- **2**: Real screenshots were sampled, but at least one colour pair or elementContrast case falls below its profile contrast minimum.
- **3**: Not emitted by this automated line; passing all real-scene contrast pairs and elementContrast cases gives level 4.
- **4**: Contrast is sampled from pack screenshots over real scenes and every pair and approved elementContrast case meets its profile minimum.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Sample composited foreground and background for each element and required state. Approve the minimum separately for text, graphics and focus indicators.

Match each case in `profile.cases.elementContrast` with one row in `receipts.elementContrast` by id. Each row needs liveSha and a capture artifact ID. Required fields are element (text), state (text), foreground (color), background (color).

Cover every combination of element from profile.contrastElements, state from profile.states.

Compute `ratio` using `contrast(foreground, background)`.

- `element == case.element` caps the line at 1 on failure.
- `state == case.state` caps the line at 1 on failure.
- `ratio >= case.minimum` caps the line at 2 on failure.

### readable-combat-states:2 Colour distinction across the two tested palettes

- **0**: Essential game state relies on colour alone and fails in greyscale (cvd.infoSurvivesGreyscale is false).
- **1**: Greyscale passes, but primary palette (cvd.paletteA) pairs fall below profile.minCvdDeltaE under simulated colour blindness.
- **2**: Greyscale and primary palette pass, but secondary palette (cvd.paletteB) pairs fall below profile.minCvdDeltaE under simulated colour blindness.
- **3**: Not emitted by this automated line; passing greyscale and both CVD palette checks gives level 4.
- **4**: Required information survives greyscale and both tested palettes meet profile.minCvdDeltaE across simulated protan, deutan and tritan views.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### operability:1 Focus and navigation with keyboard or gamepad

- **0**: Focus indicator is invisible during navigation (focus.focusVisible is false).
- **1**: Focus is visible, but a HUD action is unreachable with a supported navigation input or an actionBounds receipt fails bounds, reach or focus return.
- **2**: Every HUD action is reachable, but focus fails to return after closing a dialog (focus.focusReturnsAfterDialog is false).
- **3**: Not emitted by this automated line; passing focus visibility, dialog return, reachability and all actionBounds cases gives level 4.
- **4**: Focus stays visible and returns after dialogs; every navigation input in profile.navInputs reaches every HUD action on every viewport in profile.navViewports, and all approved actionBounds cases pass.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

Record the control, navigation input (keyboard or gamepad) and navigation viewport for every approved combination in profile.navInputs and profile.navViewports. Touch targets are measured under operability:2. Capture focus return after a dialog and the final on-screen bounds.

Match each case in `profile.cases.actionBounds` with one row in `receipts.actionBounds` by id. Each row needs liveSha and a capture artifact ID. Required fields are control (text), input (text), viewport (text), left (count), top (count), right (positive), bottom (positive), viewportWidth (positive), viewportHeight (positive), reached (bool), focusReturned (bool).

Cover every combination of control from profile.hudControls, input from profile.navInputs, viewport from profile.navViewports.

- `control == case.control` caps the line at 1 on failure.
- `input == case.input` caps the line at 1 on failure.
- `viewport == case.viewport` caps the line at 1 on failure.
- `right > row.left` caps the line at 1 on failure.
- `bottom > row.top` caps the line at 1 on failure.
- `right <= row.viewportWidth` caps the line at 1 on failure.
- `bottom <= row.viewportHeight` caps the line at 1 on failure.
- `reached == true` caps the line at 1 on failure.
- `focusReturned == true` caps the line at 1 on failure.

### operability:2 Touch targets and spacing

- **0**: Not emitted by this automated line; any target smaller than profile.minTouchTarget or edge-to-edge gap below profile.minTouchSpacing gives level 2.
- **1**: Not emitted by this automated line; any target smaller than profile.minTouchTarget or edge-to-edge gap below profile.minTouchSpacing gives level 2.
- **2**: At least one measured touch target in touch.targetPx is smaller than profile.minTouchTarget, or the smallest edge-to-edge gap between adjacent targets (touch.minSpacing; negative when targets overlap) is below profile.minTouchSpacing in the profile's declared size unit.
- **3**: Not emitted by this automated line; meeting both profile.minTouchTarget and profile.minTouchSpacing gives level 4.
- **4**: Every measured touch target meets profile.minTouchTarget and adjacent touch targets keep at least profile.minTouchSpacing edge-to-edge separation in the profile's declared size unit on every supported touch device.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### responsive-behaviour:1 Minimum rendered font size

- **0**: Not emitted by this automated line; failing large-layout font size gives level 1 and failing small-layout font size gives level 2.
- **1**: Smallest rendered font size (em box, not cap height) on the large layout (text.minSizeLargeViewport) falls below profile.minTextSize.
- **2**: Large-layout font size passes, but smallest rendered font size (em box, not cap height) on the small layout (text.minSizeSmallViewport) falls below profile.minTextSize.
- **3**: Not emitted by this automated line; meeting profile.minTextSize on both layouts gives level 4.
- **4**: Rendered font size (em box, not cap height) on both large and small layouts meets profile.minTextSize in the profile's declared size unit.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### responsive-behaviour:2 Supported orientations and aspect ratios

- **0**: An essential HUD element or action is clipped in a supported orientation or aspect ratio (orientation.clippedEssential > 0).
- **1**: Not emitted by this automated line; clipped essentials give level 0 and obscured essentials give level 2.
- **2**: No essential element is clipped, but an essential element is obscured by safe areas or overlapping UI (orientation.obscuredEssential > 0).
- **3**: Not emitted by this automated line; zero clipped and zero obscured essentials give level 4.
- **4**: No essential HUD element or action is clipped or obscured in any orientation or aspect ratio the profile lists.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### measured-ui-cost:1 UI frame cost

- **0**: Not emitted by this single-threshold line; exceeding profile.uiBudgetMs gives level 2.
- **1**: Not emitted by this single-threshold line; exceeding profile.uiBudgetMs gives level 2.
- **2**: Measured UI p95 frame time (p95(uiCost.uiMs), from at least profile.minUiFrames frames of one busy-moment trace) exceeds profile.uiBudgetMs.
- **3**: Not emitted by this single-threshold line; staying within profile.uiBudgetMs across at least profile.minUiFrames frames gives level 4.
- **4**: Measured UI p95 frame time stays within profile.uiBudgetMs across at least profile.minUiFrames frames from one busy-moment trace on the weakest supported device.
- **U**: UNMEASURED: required evidence missing, stale, wrong build, or fewer than profile.minUiFrames frames recorded. Earns 0 points, never filed as a defect.

### measured-ui-cost:2 Text expansion

- **0**: Pseudo-localized text expansion overflows or truncates essential text (expansion.overflowingLayouts > 0).
- **1**: Not emitted by this automated line; overflowing layouts give level 0 and an under-tested expansion factor gives level 2.
- **2**: No overflow was recorded, but the tested expansion factor (expansion.factorTested) is below profile.pseudoLocExpansion.
- **3**: Not emitted by this automated line; testing at or above profile.pseudoLocExpansion with zero overflows gives level 4.
- **4**: Layouts are tested at or above profile.pseudoLocExpansion with zero overflowing or truncated essential text.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
