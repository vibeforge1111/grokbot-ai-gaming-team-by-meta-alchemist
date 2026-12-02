---
name: wcag-luminance-and-ui-frame-gate
description: "Measure text and icon contrast (the WCAG contrast ratio), colour-blind palette separation, touch target bounds and UI frame production cost from real gameplay captures."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-09-hud-ui-designer v2.2.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. Set `uiBudgetMs` for your weakest supported device in your game profile (or grade one pack per device when budgets differ).
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Measure contrast, colour separation, touch targets and UI cost

WCAG is the web accessibility guideline that defines the contrast ratio used here: how much brighter the lighter of two colours is than the darker one, from 1:1 (identical) to 21:1 (black on white). The engine compares the ratio with the minimum in your game profile; it never assumes a value.

## 1. Sample real screens for contrast

Take lossless captures (PNG, not a compressed video frame) of each essential text, icon and focus indicator over representative bright, dark and busy scenes. Sample the colour the player actually sees, including overlays, transparency and post-processing, never the colour declared in a theme file.

- **Text outlines, strokes and pills:** when text sits inside an opaque pill or carries a solid outline at least 1 px thick at target resolution, sample the text fill against the pill or outline pixels immediately adjacent to the glyphs; if the outline is thinner than 1 px or semi-transparent, sample the composited worst-case scene pixel behind the glyphs.
- **Dimmed HUD behind a modal or pause overlay:** audit the overlay's own text and active controls; only audit dimmed background HUD text if the player is still expected to read it while the overlay is open.

Examples:

- **Farming or life sim:** the clock and energy bar over a bright midday field and a dark night scene.
- **Racing game:** position and lap counter over sky, tarmac and a tunnel.
- **Mobile puzzle game:** the moves counter over the busiest board colours.
- **Narrative adventure:** dialogue text over the brightest and busiest backgrounds.
- **3D arena game, if your game has combat:** health and ammo over explosions and dark corners.

## 2. Compute the contrast ratio

For sRGB samples, convert each channel to linear light, then compute relative luminance with the channel weights 0.2126, 0.7152 and 0.0722. The contrast ratio is (lighter + 0.05) / (darker + 0.05). The engine computes this from the hex pairs in `contrast.pairs` (with `contrast.source: "pack-screenshots"`) and in the `elementContrast` receipt rows (one row per element and state in the profile). This feeds `readable-combat-states:1`; the line id says combat, but the line covers readable game states in any genre.

Keep `contrast.pairs` and `elementContrast` aligned with their thresholds: `contrast.pairs` is tested against the single `profile.minContrast` (for example 4.5:1 for text), while per-element minimums for text, icons/graphics and focus indicators (for example 3.0:1 for graphics and focus) live in `cases.elementContrast`. Put text pairs in `contrast.pairs` (or set `minContrast` to the lowest element floor); putting a 3.5:1 graphic or focus pair into `contrast.pairs` when `minContrast` is 4.5 will fail `readable-combat-states:1`.

Compare the lowest sampled ratio with the profile minimum for that element.

## 3. Pick and test palettes for colour blindness

1. From real captures, extract the distinct state hex colours for the HUD palette under review (`cvd.paletteA`, at least two hex colours). If the game also ships a second or alternate HUD theme (for example a high-contrast mode), put its hex colours in `cvd.paletteB` as well; single-palette games omit `cvd.paletteB`.
2. Check how the engine tests them: for `cvd.paletteA` (and `cvd.paletteB` when present, checked by the `secondary-palette-cvd` growth check beside the grade), the engine applies Machado 2009 full-severity protan, deutan and tritan simulations and checks that the minimum pairwise CIE76 deltaE stays at or above `profile.minCvdDeltaE`. Because CIE76 can overstate separation in saturated blues and greens, inspect borderline pairs visually under a colour-blindness simulator as well.
3. Convert a screenshot of each state in `profile.states` to greyscale and verify that every essential distinction (such as ready vs disabled, ally vs hazard, or active vs inactive) still reads via shape, icon, pattern or label rather than colour alone. Record `cvd.infoSurvivesGreyscale` (`true` or `false`) and cite the `capture` artifact.

This feeds `readable-combat-states:2` (and `secondary-palette-cvd` when `cvd.paletteB` is present).

## 4. Measure touch targets and spacing

Skip this step only if the owner approved the `no-touch` rubric profile.

1. Confirm `profile.sizeUnit` (`pt`, `dp`, or `px` at `profile.referenceHeightPx`), `profile.minTouchTarget` and `profile.minTouchSpacing` with the owner. Platform baselines are typically 44 pt on iOS or 48 dp on Android for target size, paired with around 8 dp or 8 pt edge-to-edge separation between adjacent targets; the engine compares numbers in the owner's declared unit.
2. On every supported touch device and orientation, measure the shortest interactive hit dimension (width or height, including invisible hit padding) of every touchable HUD control in `profile.sizeUnit`, and measure the smallest edge-to-edge gap between any two adjacent touch hit boxes (`touch.minSpacing`; 0 means touching edges, negative means overlapping hit boxes).
3. Put all measured dimensions in `touch.targetPx` and the smallest edge-to-edge gap in `touch.minSpacing`, citing the `capture` artifact.

This feeds `operability:2`.

## 5. Measure UI frame cost

Record per-frame UI pass **frame production time** directly from engine profiler markers (CPU and GPU work to update, lay out and draw the UI on each frame, not the display interval between presented frames, which a 60 fps cap hides at 16.67 ms) for at least `profile.minUiFrames` frames from one busy-moment trace on the **weakest supported device only**, and put those per-frame durations in `uiCost.uiMs` for `measured-ui-cost:1`. Do not subtract two unaligned runs or difference p95s to estimate UI cost; if you also capture a run with the tested overlay hidden, use it as a sanity check only. Never pool fast-device and weak-device samples into the same `uiCost.uiMs` array, because fast frames dilute the weak device's p95 (95th percentile frame time); if you enforce different budgets per device, build one evidence pack per device. Fewer than `profile.minUiFrames` samples leave `measured-ui-cost:1` U.

## 6. Prove the checks can fail

In a test copy, set one foreground colour close to its background and confirm that the contrast check catches it, even when the theme's declared colours look fine. Shrink one touch hit box below `profile.minTouchTarget`, or push two adjacent touch hit boxes closer than `profile.minTouchSpacing`, and confirm `operability:2` catches it.

## 7. When to stop

- The colours come from a theme file or a design mock-up and not from screenshots of the build: stop. The engine gives level 0 when `contrast.source` is not `"pack-screenshots"`, and it cannot verify where hex pairs came from, so the reviewer must confirm every colour came from real screenshots.
- No frame trace exists for the weakest supported device, or the trace has fewer than `profile.minUiFrames` frames: record NOT_RUN and leave `measured-ui-cost:1` unmeasured. A trace from a faster machine is not a substitute.
- The profile has no minimum contrast, CVD threshold, touch size unit, spacing floor, UI budget or minimum UI frame count: ask the owner. A missing threshold leaves the line unmeasured, never a default.

Hand back the sampled contrast pairs with their screenshot ids, the `elementContrast` case receipt rows, the tested CVD palette (`cvd.paletteA`, plus optional `cvd.paletteB`) and greyscale check result, the touch target dimensions and minimum edge-to-edge spacing with their unit, the UI cost samples, and one local ticket draft per pair, target, spacing or budget that failed.

Gather evidence for `node engine/lens.mjs <pack.json>`.
