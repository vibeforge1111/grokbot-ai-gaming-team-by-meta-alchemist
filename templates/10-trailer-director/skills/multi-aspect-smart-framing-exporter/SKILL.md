---
name: multi-aspect-smart-framing-exporter
description: "Use when reframing gameplay for each approved delivery format (wide, vertical, square or feed) so the subject, essential UI, safe areas and captions stay visible, then exporting and decoding every cut."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-10-trailer-director v3.1.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Reframe and export every delivery cut

Turn one edit into each format the owner approved, keep what matters inside safe areas, then export and decode every cut.

## Formats: one list, owned by the profile
The profile's `deliveryCuts` list is the only promise of formats. Each cut in it needs a matching `profile.cases.decodedCuts` entry (`width`, `height`, `fps`, `codec`, `maxLengthS`) and a matching `profile.cases.cutLoudness` entry (`targetLufs`, `lufsTolerance`, `maxTruePeakDb`). Every non-wide cropped cut also goes into `profile.cropCuts` and `profile.cases.cropChecks`. Offer a format only after the owner adds it to those lists. Common shapes, as examples:
- Wide 16:9: trailers, store pages, video sites.
- Vertical 9:16: short-video apps and phone stories.
- Square 1:1 or portrait 4:5: social feeds.

The rubric grades the main wide cut under `readable-story:2` (judged). `composition:1` checks **every** non-wide cropped cut listed in `profile.cropCuts` (via `cropFraming.cutsChecked` and one `receipts.cropChecks` row per cut, such as vertical 9:16, square 1:1 and portrait 4:5). If the release ships in wide format only with no cropped cut, ask the owner to approve the `wide-only` rubric profile so `composition:1` reads N/A.

## Method
1. For each cut in `profile.deliveryCuts`, write down its aspect ratio, resolution, safe areas (the regions a destination platform's like/share buttons, progress bar or caption tray cover) and caption position.
2. For each shot, mark the subject and the UI the viewer needs. Examples:
   - 2D platformer: the character and the next platform. A damped tracking centre (a crop that follows smoothly, without jitter) usually works.
   - Turn-based strategy game: the map is too wide for a vertical crop. Use a designed layout instead, such as the map on top and the unit card below.
   - Narrative adventure: the dialogue box and the speaker's face both stay in.
   - Racing game: the car, the next corner and the position or lap counter.
   - Mobile puzzle game: the whole board. A portrait game may need letterboxing (bars at the sides) in the wide cut instead of a crop.
3. Keyframe the crop or use a damped tracking centre, with bounds that keep the essential information visible. Never stretch game footage.
4. Inspect entrance and exit frames, fast subject changes and static UI. When a crop loses the action, pick another shot, a designed layout or letterboxing.
5. Check safe areas on every cut in `profile.deliveryCuts` with platform button overlays shown: count any caption, title or essential UI clipped at frame edges (`safeAreas.clippedCaptionsOrUi`) or colliding with platform buttons (`safeAreas.platformOverlayCollisions`), and list checked cuts in `safeAreas.cutsChecked` (`technical-export:2`).
6. If your game shows no HUD, read `hudContextKept` as "the essential on-screen information survives the crop" (a score, a timer, dialogue text). If there is none at all, say so in the framing artifact and let the reviewer confirm it.
7. Export at the intended sizes and decode every requested cut with a separate decoder (`ffprobe` or similar). Record `exports.rendered`, `exports.lengthS`, `exports.independentDecodeOk`, `exports.avSyncMs` and one `receipts.decodedCuts` row per cut (with `width`, `height`, `fps`, `codec`, `lengthS`, `decoder` and `rights`). Loudness and true-peak measurements go into `receipts.cutLoudness` and `sound` (`accessible-delivery:2`) in `beat-sync-and-secret-redaction-gate` so loudness is never scored twice. If no decoder is available, mark the step NOT_RUN.
8. Optional tool recovery check (`export-recovery` growth check): in a disposable export job, interrupt one render, then resume or restart it, and record `recovery.interruptionsInjected` and `recovery.corruptedOutputs`.
9. Music rights (enforced as the `unlicensed-music` release blocker unless the owner approved `no-music`): link the track-by-track rights record in the `rights` field of `decodedCuts` and record `licensing.tracks` and `licensing.licensedTracks`. An unlicensed track blocks release with grade 0. Under `no-music`, `licensing` can be left out, but every `decodedCuts` row still requires a `static` `rights` artifact citing a "no music used" rights note (as in `fixtures/example-intake/static/rights-note.json`).

## What this fills in the pack
- `cropFraming` (unless `wide-only`): `shots`, `shotsWithActionPoint`, `hudContextKept` and `cutsChecked` (covering `profile.cropCuts`), plus one `receipts.cropChecks` row per cut in `profile.cropCuts` (`cut`, `shots`, `shotsWithActionPoint`, `hudContextKept`).
- `exports`: `rendered`, `lengthS`, `independentDecodeOk`, `avSyncMs` and `measuredCases`, plus one `receipts.decodedCuts` row per cut (`width`, `height`, `fps`, `codec`, `lengthS`, `decoder`, `rights`).
- `safeAreas`: `cutsChecked`, `clippedCaptionsOrUi` and `platformOverlayCollisions`.
- `licensing`: `tracks` and `licensedTracks` (enforced by the `unlicensed-music` release blocker unless `no-music` is approved).
- `recovery` (growth check `export-recovery`): `interruptionsInjected` and `corruptedOutputs`.

## Negative fixture
Place the subject at the edge of the frame in a test shot and confirm `composition:1` flags it. Place a caption inside a platform button overlay and confirm `technical-export:2` flags it. Export one cut at the wrong size and confirm `decodedCuts` fails.

## When to stop
- The owner has not approved `deliveryCuts` or `decodedCuts` dimensions: ask before exporting.
- No independent decoder is available: record NOT_RUN and leave `exports` out so `technical-export:1` stays U.
- Any music track lacks written rights clearance: stop and flag the `unlicensed-music` release blocker to the owner.

Hand back the decoded export manifests, safe-area overlay captures, populated `cropFraming`, `exports`, `safeAreas`, `licensing` and `recovery` metric files, `cropChecks` and `decodedCuts` receipts, and one local ticket draft per failed cut or safe-area collision.

Gather evidence for `node engine/lens.mjs <pack.json>`.
