---
name: wcag-luminance-and-ui-frame-gate
description: "Measure text and icon contrast (the WCAG contrast ratio), colour-blind palette separation, touch target bounds and UI frame cost from real gameplay captures."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-09-hud-ui-designer v1.3.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. Set the frame-time budget separately for each target device in your game profile.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Measure contrast, colour separation, touch targets and UI cost

WCAG is the web accessibility guideline that defines the contrast ratio used here: how much brighter the lighter of two colours is than the darker one, from 1:1 (identical) to 21:1 (black on white). The engine compares the ratio with the minimum in your game profile; it never assumes a value.

## 1. Sample real screens for contrast

Take lossless captures (PNG, not a compressed video frame) of each essential text, icon and focus indicator over representative bright, dark and busy scenes. Sample the colour the player actually sees, including overlays, transparency and post-processing, never the colour declared in a theme file. Examples:

- **Farming or life sim:** the clock and energy bar over a bright midday field and a dark night scene.
- **Racing game:** position and lap counter over sky, tarmac and a tunnel.
- **Mobile puzzle game:** the moves counter over the busiest board colours.
- **Narrative adventure:** dialogue text over the brightest and busiest backgrounds.
- **3D arena game, if your game has combat:** health and ammo over explosions and dark corners.

## 2. Compute the contrast ratio

For sRGB samples, convert each channel to linear light, then compute relative luminance with the channel weights 0.2126, 0.7152 and 0.0722. The contrast ratio is (lighter + 0.05) / (darker + 0.05). The engine does this for you from the hex pairs in `contrast.pairs` (with `contrast.source: "pack-screenshots"`) and in the `elementContrast` receipt rows (one row per element and state in the profile). This feeds `readable-combat-states:1`; the line id says combat, but the line covers readable game states in any genre.

Compare the lowest sampled ratio with the profile minimum for that element.

## 3. Pick and test palettes for colour blindness

1. From real captures, extract the distinct state hex colours for the two UI palettes under review (for example your default palette in `cvd.paletteA` and an alternate or high-contrast theme in `cvd.paletteB`; each palette needs at least two hex colours).
2. Check how the engine tests them: for each palette, the engine applies Machado 2009 full-severity protan, deutan and tritan simulations and checks that the minimum pairwise CIE76 deltaE stays at or above `profile.minCvdDeltaE`. Because CIE76 can overstate separation in saturated blues and greens, inspect borderline pairs visually under a colour-blindness simulator as well.
3. Convert a screenshot of each state in `profile.states` to greyscale and verify that every essential distinction (such as ready vs disabled, ally vs hazard, or active vs inactive) still reads via shape, icon, pattern or label rather than colour alone. Record `cvd.infoSurvivesGreyscale` (`true` or `false`) and cite the `capture` artifact.

This feeds `readable-combat-states:2`.

## 4. Measure touch targets

Skip this step only if the owner approved the `no-touch` rubric profile.

1. Confirm `profile.sizeUnit` (`pt`, `dp`, or `px` at `profile.referenceHeightPx`) and `profile.minTouchTargetPx` with the owner. Platform baselines are typically 44 pt on iOS and 48 dp on Android; the engine compares numbers in the owner's declared unit.
2. On every supported touch device and orientation, measure the shortest interactive hit dimension (width or height, including invisible hit padding) of every touchable HUD control in `profile.sizeUnit`.
3. Put all measured dimensions in `touch.targetPx` and cite the `capture` artifact.

This feeds `operability:2`.

## 5. Measure UI frame cost

Record UI frame time during a busy moment on each target device, then a matched run with the tested overlay hidden. Use your engine's profiler or a frame-time trace. Put the UI share in `uiCost.uiMs` for `measured-ui-cost:1`.

## 6. Prove the checks can fail

In a test copy, set one foreground colour close to its background and confirm that the contrast check catches it, even when the theme's declared colours look fine. Shrink one touch hit box below `profile.minTouchTargetPx` and confirm `operability:2` catches it.

## 7. When to stop

- The colours come from a theme file or a design mock-up and not from screenshots of the build: stop. The engine refuses a declared colour table, so capture real screens first.
- No frame trace exists for the weakest supported device: record NOT_RUN and leave `measured-ui-cost:1` unmeasured. A trace from a faster machine is not a substitute.
- The profile has no minimum contrast, CVD threshold, touch size unit or UI budget: ask the owner. A missing threshold leaves the line unmeasured, never a default.

Hand back the sampled contrast pairs with their screenshot ids, the `elementContrast` receipt rows, the two CVD palettes and greyscale check result, the touch target measurements with their unit, the UI cost samples, and one local ticket draft per pair, target or budget that failed.

Gather evidence for `node engine/lens.mjs <pack.json>`.
