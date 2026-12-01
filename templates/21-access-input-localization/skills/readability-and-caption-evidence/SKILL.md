---
name: readability-and-caption-evidence
description: "Use when measuring text size and contrast over real game scenes, checking that meaning survives without colour, matching every required sound to an on-time caption, and checking that menus and error messages are usable."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-21-access-input-localization v1.6.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. A line that does not apply to your game is marked not applicable only through an approved rubric profile.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> - A measured release blocker sets the grade to 0 and the verdict to BLOCKED, whatever the other lines score.

Created by @meta_alchemist (https://x.com/meta_alchemist).

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Check readability and captions

Rubric lines this feeds: `readability:1`, `readability:2`, `captions-and-assistive-info:1` and `captions-and-assistive-info:2`.

## 1. Text size and contrast over real scenes

Capture the smallest player-facing text and the lowest-contrast states on the smallest supported viewport in the profile, including text over moving or busy scenes. If `.grokbot-team/artifacts/hud-capture-set/` exists (from HUD 09), use those HUD captures as candidate scenes for text size, contrast and colour-backup checks, still measuring directly on the rendered frame. Measure only text that is currently active and readable to the player (exclude dimmed or occluded HUD text sitting behind an open modal overlay, and state the measured viewport width and height in the capture artifact). Measure the rendered frame; a contrast value read from a style sheet alone does not count. When text sits over a gradient or moving scene, sample the lowest-contrast background pixel behind the glyph; if the text has a solid opaque outline or backing plate enclosing each glyph, measure against that outline or plate edge (ignore faint soft drop shadows). Record `text.minPx` (the smallest rendered text height in CSS/rendered pixels on the smallest supported viewport), `text.pairs` (normal/small text foreground and background colour pairs, compared with `profile.minContrast`, e.g. 4.5:1) and `text.largePairs` (large headings at or above 18pt or 14pt bold, compared with `profile.minContrastLarge`, e.g. 3:1). (For reference, phone or desktop UI often sets `minTextPx` around 12 to 16 px, while TV or console 10-foot UI often needs 26 to 28 px at 1080p; take the floor from your platform's guideline.)

Examples (illustrative): a racing game's lap counter over a bright sky, a farming sim's crop tooltip over grass, a strategy game's unit health numbers over terrain, a puzzle game's score over animated tiles.

## 2. Meaning without colour

Review controls and important states with colour removed, or with simulated colour-vision differences. Record `colour.palette` (the colours that carry meaning) and `colour.shapeOrLabelBacked` (true when every colour-coded meaning also has a shape, label, pattern or sound). The engine checks how far apart the palette colours stay under colour-vision simulation, as a colour difference score (delta E), against `profile.minCvdDeltaE`.

Examples (illustrative): team colours in an arena game also get distinct shapes; gem colours in a puzzle game also get symbols; red and green zones on a strategy map also get icons.

## 3. Captions, event by event

List every sound that carries information the player needs (`captions.requiredCues`): spoken lines, warnings, a hazard approaching off screen, a timer running out. If `.grokbot-team/artifacts/audio-mix-report/` (13 Audio) or `.grokbot-team/artifacts/dialogue-draft/` (14 NPC and Lore) exists, use those exports to verify that every spoken line and gameplay audio cue is represented in the required cue list. Match each one to a visible caption or a documented equivalent at the same playback time (`captions.captionedCues`). For each approved case in `profile.cases.cueMatches`, record a row in `receipts.cueMatches` with `event`, `caption`, `eventMs`, `captionMs`, `textPx` (rendered caption text height, compared with `profile.minCaptionPx`), `backgroundPlate` (true when captions sit on an opaque or high-contrast backing plate) and `speakerLabelled` (true when speaker or sound-source tags such as `[Guide]` or `[Warning chime]` are shown). The engine checks identity, onset delay (`<= profile.maxCaptionOffsetMs`) and legibility (`textPx`, `backgroundPlate`, `speakerLabelled`).

If no sound in your game carries information the player needs, ask the owner to approve the `no-information-sound` profile before scoring (`captions-and-assistive-info:1` reads N/A and `captions-and-assistive-info:2` takes the pillar's 20 points). Without that profile approval, zero required cues read U, never a pass.

## 4. Menus and error messages

Use every menu in `profile.menus` with each input in `profile.devices`, and read each approved error message: does it say what went wrong and what to do next? Record `menus.navigableWithSupportedInputs`, `menus.errorsUnderstandable` and `menus.measuredCases` (total menu-device and error checks run). For each approved menu-device pair in `profile.cases.menuChecks`, record a row in `receipts.menuChecks` with `menu`, `device` and `reachable` (boolean; false drops `captions-and-assistive-info:2` to level 0). For each approved error state in `profile.cases.errorChecks`, record a row in `receipts.errorChecks` with `errorId`, `saysWhat` and `saysNext` (both booleans; either false caps the line at level 2). A touch-only game measures its menus with touch. Record `navigableWithSupportedInputs` false when any menu has an item one supported input cannot reach.

Record missing evidence locally as a capture task.

## Negative fixture

Swap one caption so it no longer matches its event. `captions-and-assistive-info:1` must drop to level 0.

## Pitfalls

- Measuring text in an empty test scene instead of over the busiest real scene.
- Counting a caption that appears long after the sound it describes.
- Calling red and green "fine" because the shapes differ slightly; check the simulated view.

Gather evidence for `node engine/lens.mjs <pack.json>`.

Stop: if a capture is missing for a screen, or the caption log has no timestamps, do not estimate. Leave that group out so the line reads U, and list the capture that is needed.

Record skipped capture or execution as NOT_RUN.
