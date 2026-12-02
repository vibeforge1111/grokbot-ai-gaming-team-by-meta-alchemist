---
name: beat-sync-and-secret-redaction-gate
description: "Use when timing a cut to its music or voice and checking every final export for sensitive or unlicensed material, captions and loudness before the human hands it on."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-10-trailer-director v3.1.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Time the cut and review every final export

Fit the edit to its rhythm, confirm the opening hook and end card read at tempo, then check every final file for anything that must not ship: private names, sensitive information, unlicensed sound, wrong captions or wrong loudness.

## Method
1. Mark beats, visible action and dialogue on the timeline. Move a cut to a beat only when the player's action, opening hook (within `profile.maxHookS`) and end card (`profile.endCardItems`) stay clear.
2. Take the loudness, true-peak and caption targets from the profile (`targetLufs`, `lufsTolerance`, `maxTruePeakDb`, `minCaptionMatch`). LUFS is the standard loudness unit; many video sites play back near -14 LUFS, but that is an example, not a default. The true peak on the decoded file must be at or below `maxTruePeakDb` in dBTP; the worked example uses -1.
3. Review the actual export frame by frame around transitions. Check each channel in `profile.reviewChannels`: picture, audio, captions, title, filename and embedded metadata.
4. Look for what your game can leak. Examples:
   - Online games, if your game shows them: player names, chat, friend lists, invite codes.
   - Single-player games: desktop notifications on the capture machine, save slots named after real people, debug overlays, unreleased levels.
   - Any game: a recording with unlicensed music, a test build watermark, an internal ticket id in a title card.
5. Replace or mask sensitive material in the source sequence and export again. Recheck the final encoded file after any edit. Any confirmed unredacted sensitive item in `redaction.namesVisibleUnredacted` or any sensitive hit (`hits > 0`) on any `receipts.finalReview` channel (`picture`, `audio`, `captions`, `title`, `filename`, `metadata`) triggers a release blocker (verdict BLOCKED, grade 0).
6. Planted-label test: put a visibly fictional label (for example "TEST NAME 01") in a test overlay. Confirm the review catches it and that the clean export removes it from every frame of the shot. This proves the review works. Keep its record with the export.
7. Captions: match every speech cue to the decoded caption track by id and time. Record `id`, `cue`, `caption`, `captionMs` (when the caption appears) and `cueMs` (when the speech or cue starts) on each `receipts.captionAlignment` row so the engine checks `abs(captionMs - cueMs) <= maxOffsetMs` symmetrically for both early and late captions. If the cut has no speech, caption the key sounds and on-screen text the viewer needs. If the cut has no speech and no essential audio cues to caption, ask the owner to approve the `no-captions-needed` rubric profile so `accessible-delivery:1` reads N/A.
8. Sound: measure integrated loudness and true peak on each decoded export file (an EBU R128 pass in FFmpeg or your editor), never on the project timeline. Record per-cut `integratedLufs`, `targetLufs`, `truePeakDb` and `decoder` in `receipts.cutLoudness` alongside the worst-case summary in `sound` (all loudness checks live solely under `accessible-delivery:2`, never duplicated in `technical-export:1`).
9. Music licensing: confirm every music track has written rights clearance (`licensing.licensedTracks == licensing.tracks`). Unlicensed music triggers the `unlicensed-music` release blocker (verdict BLOCKED, grade 0) unless the owner approved `no-music` for a music-free cut.
10. List every delivery file, video and audio stream, caption track and metadata field. Record total frames (`lengthS * fps` per cut, summed across cuts) and frames inspected per cut.

Record timecodes or file locations for hits without copying the sensitive text. A missing scan, incomplete coverage, an unlicensed track or a confirmed hit keeps the file out of the handoff draft. Leave the human a local draft only when every final export passes review.

## What this fills in the pack
- `redaction`: `framesScanned`, `totalFrames` and `namesVisibleUnredacted`, plus one `receipts.finalReview` row per cut and channel.
- `captions` (unless `no-captions-needed`): `matchedCues` and `totalCues`, plus one `receipts.captionAlignment` row per cue (`id`, `cue`, `caption`, `captionMs`, `cueMs`).
- `sound`: `checkedOnDecodedFile`, `integratedLufs`, `truePeakDb` and `measuredCases`, plus one `receipts.cutLoudness` row per cut in `profile.deliveryCuts` (`integratedLufs`, `targetLufs`, `truePeakDb`, `decoder`).

## What you save for other templates
When every final export has passed review (and no release blocker fired), write a `media-export-manifest` as a local file: one item per exported file with `path` (relative), `format` (container and aspect, for example mp4 16:9), `durationS`, `sha256` (the hex digest of the file) and `redactionReviewed`. Set `redactionReviewed` to true only after a human has reviewed that file for private information. Save it as `.grokbot-team/artifacts/media-export-manifest/<UTC date>-<short label>.json`. Store Page (19) and Patch Notes (20) read the newest file. If an export has not passed review, leave it out of the manifest.

## Negative fixture
Leave the planted label in one frame of one cut and confirm `composition:2` drops to 0 and `unredacted-sensitive` blocks release. Raise the master by 6 dB and confirm `accessible-delivery:2` fails. Set `licensing.licensedTracks` below `licensing.tracks` and confirm `unlicensed-music` blocks release.

## When to stop
- Any final export has not been decoded or scanned frame by frame: record NOT_RUN and hold back `media-export-manifest`.
- A confirmed sensitive leak or unlicensed music track is found: stop, keep the file out of the handoff draft, and hand a blocking local ticket draft to the owner.

Hand back the final review report, the populated `redaction`, `captions` and `sound` metric files and receipt rows, the local `media-export-manifest` (only when clean), and one local ticket draft per finding.

Gather evidence for `node engine/lens.mjs <pack.json>`.
