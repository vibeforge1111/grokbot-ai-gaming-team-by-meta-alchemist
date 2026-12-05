---
name: localization-and-layout-check
description: "Audit the player-facing string inventory, pseudo-localized text expansion, rendered text sizes, orientations, safe areas and keyboard or gamepad focus (actionBounds) across supported screens."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-09-hud-ui-designer v2.2.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. Set `uiBudgetMs` for your weakest supported device in your game profile (or grade one pack per device when budgets differ).
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Audit strings, expansion, focus and responsive layouts

This skill gathers the evidence for string completeness (`information-priority:2`), keyboard and gamepad focus and bounds (`operability:1`), rendered text size (`responsive-behaviour:1`), orientation and safe-area survival (`responsive-behaviour:2`) and pseudo-localized text expansion (`measured-ui-cost:2`).

## 1. Check the string inventory and scan for hard-coded text

Skip this step only if the owner approved the `no-text` rubric profile because the game has no player-facing text.

1. Export the game's string table (JSON, CSV, PO, Unity Localization Table, Unreal String Table or Godot translation file) for the build under review.
2. Walk every HUD and menu screen in `profile.states` and compare each visible label, prompt, tooltip and error message against the exported string table.
3. Scan the UI source files and scene assets for player-facing literals that bypass the string table (ignore debug logs and internal IDs).
4. Record `strings.inventoryComplete` (`true` only when every visible player-facing string maps to a key in the export), `strings.hardcodedStrings` (count of player-facing literals outside the table) and `strings.measuredCases` (count of screens or files audited), with a `static` artifact pointing to the exported inventory and scan log.
5. Prove the check can fail: plant one hard-coded label in a local test copy and confirm the scan reports `hardcodedStrings >= 1`.

This feeds `information-priority:2`.

## 2. Measure rendered font size in the profile's size unit

Skip this step only if the owner approved the `no-text` rubric profile because the game has no player-facing text.

1. Confirm `profile.sizeUnit` (for example `dp`, `pt`, or `px` at `profile.referenceHeightPx`) and `profile.minTextSize` with the owner. The engine compares numbers as given, so every measurement must use that same unit and reference height.
2. From lossless screenshots and UI layout inspection of every state in `profile.states` at the actual output resolution of your widest viewport in `profile.viewports` (`minSizeLargeViewport`) and your narrowest supported viewport (`minSizeSmallViewport`), measure the rendered font size (the em box / layout font size converted into `profile.sizeUnit`, not cap height, because cap height is roughly 0.7 of the font size) of the smallest player-facing text that carries gameplay or navigation information. Behind a dimmed modal or pause overlay, audit the overlay's own text and active controls; only include dimmed background HUD text if the player is still expected to read it while the overlay is open.
3. Record `text.minSizeLargeViewport`, `text.minSizeSmallViewport` and `text.measuredCases` (count of layouts measured), citing the `capture` artifact. If you ship on one screen size only, measure that layout for both fields and note it in the profile.

This feeds `responsive-behaviour:1`.

## 3. Check orientations, aspect ratios and safe areas

Skip this step only if the owner approved the `fixed-orientation` rubric profile.

1. Capture every state in `profile.states` across every orientation and aspect ratio listed in `profile.viewports` (for example portrait, landscape, ultrawide or split-screen), with hardware notches, rounded corners and gesture bars shown.
2. Count essential HUD elements or actions clipped at the viewport edge (`orientation.clippedEssential`) and essential elements covered by safe areas, system bars or overlapping panels (`orientation.obscuredEssential`).
3. Record both counts and `orientation.measuredCases` (number of orientation and state pairs checked), citing the `capture` artifact.
4. Prove the check can fail: narrow a test layout until one button crosses the edge or notch and confirm the audit counts it.

This feeds `responsive-behaviour:2`.

## 4. Test pseudo-localized text expansion

Skip this step only if the owner approved the `single-language` or `no-text` rubric profile.

1. Generate a local pseudo-localized string table that expands every player-facing string by at least `profile.pseudoLocExpansion` (for example 1.4 for 40 percent longer text, with accented markers at the start and end of each string so truncation is obvious).
2. Load the pseudo-localized table in a local test build and capture every state in `profile.states` across `profile.viewports`.
3. Count layouts where essential text truncates, clips, overlaps another control or pushes an action off screen (`expansion.overflowingLayouts`).
4. Record `expansion.factorTested`, `expansion.overflowingLayouts` and `expansion.measuredCases` (number of layouts checked), citing the `capture` artifact.
5. Prove the check can fail: expand one key past its container width and confirm the missing end marker is caught.

This feeds `measured-ui-cost:2`.

## 5. Verify keyboard and gamepad focus and actionBounds

Skip this step only if the owner approved the `touch-only` rubric profile.

1. Confirm the approved navigation matrix in the profile: `profile.hudControls`, `profile.navInputs` (non-touch inputs such as `keyboard` and `pad`), `profile.navViewports` (viewports supporting those inputs) and the matching case list in `profile.cases.actionBounds`.
2. On each viewport in `profile.navViewports`, navigate through every HUD action in `profile.hudControls` using each input in `profile.navInputs` without touching the pointer or touch screen.
3. Confirm whether the focus indicator stays visibly rendered on the active control (`focus.focusVisible`), count how many total HUD actions exist (`focus.hudActions`) and how many are reachable by every navigation input (`focus.navReachableActions`), and open then close a modal or pause dialog to confirm focus returns to the control that opened it (`focus.focusReturnsAfterDialog`). Cite the `capture` artifact.
4. For every approved case in `profile.cases.actionBounds`, record one row in `receipts.actionBounds` with `id`, `liveSha`, `artifact` (a `capture` id in `pack.artifacts`), `control`, `input`, `viewport`, final on-screen bounds (`left`, `top`, `right`, `bottom`), `viewportWidth`, `viewportHeight`, `reached` (`true`/`false`) and `focusReturned` (`true`/`false`).
5. Prove the check can fail: shift a control outside the viewport bounds or skip focus return on a test copy and confirm `operability:1` catches it.

This feeds `operability:1`.

## 6. When to stop

- The string table cannot be exported or UI source is unavailable: record NOT_RUN and leave `information-priority:2` unmeasured.
- The owner has not set `sizeUnit`, `minTextSize`, `pseudoLocExpansion` or `navInputs`/`navViewports`: ask before grading; a missing threshold or matrix leaves the line unmeasured, never a default.
- A target orientation, navigation input or device cannot be captured: record NOT_RUN for that layout and leave its line unmeasured.
- A fix would rewrite story dialogue or change game rules instead of layout, focus order and string keys: stop and hand a local ticket draft to the owner.

Hand back the string scan log, the measured minimum text sizes with their unit and reference height, the orientation and safe-area captures, the pseudo-localization captures, the `focus` metrics and `receipts.actionBounds` rows with their capture ids, the populated `strings`, `text`, `orientation`, `expansion` and `focus` metric files, and one local ticket draft per failing layout, focus trap or hard-coded string.

Gather evidence for `node engine/lens.mjs <pack.json>`.
