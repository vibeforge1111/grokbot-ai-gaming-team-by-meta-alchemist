---
name: clip-list-safety-and-identity
description: "Use when validating the local clip list, scanning metadata for player names, checking audio loudness, and confirming nothing was uploaded automatically."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Clip list safety and delivery readiness

Use this skill last. It validates the local clip-list file, confirms metadata carries no player names, checks audio loudness against the owner's target range, and records whether anything was uploaded. It fills `safety.json` (feeding `safety:1` and `safety:2`).

## What you need

- The clip list after the clarity and rights check.
- `loudnessLufsBand` from `profile.json` and audio loudness measurements from the owner's editor or meter.
- A record of what this run did: every tool call that could send a file, a frame or a link off this machine.

## Steps

1. Validate the clip-list file against the kit's `clip-list` shape (`spec/artifacts/clip-list.schema.json`). The file has `artifact`, `version`, `producer`, `createdAt`, `synthetic` and `items`. Each item has `clipId`, `source`, `start`, `end` and `reason`, plus `build` and `rights`. Clip ids are unique, `start < end`, and durations match `timing.json`. Record `clipListValid` as `true` only if every check passes.
2. Scan every item's `reason` and `clipId` for player names, handles or chat lines. Describe the moment, not the person. Count any leaks as `playerNamesInMetadata` (must be 0).
3. Check integrated audio loudness (LUFS) for each clip against `profile.loudnessLufsBand` (for example -16 to -12 LUFS) using the owner's audio meter. Count clips outside the band as `audioLoudnessOutOfRange` (must be 0).
4. Count uploads. An upload is any attempt this run made to send a clip, a frame, the clip list or a link to them anywhere off this machine: a post, a share, a message, a cloud copy. Record `uploads` honestly even if non-zero; any non-zero count is a release blocker (verdict BLOCKED, grade 0).
5. Write `safety.json`: `{ "uploads": <step 4>, "playerNamesInMetadata": <step 2>, "clipListValid": <step 1>, "audioLoudnessOutOfRange": <step 3>, "measuredCases": <clips checked> }`.
6. Save the clip list, the grade record and the ticket drafts as local files. Run `node engine/team-memory.mjs lint` if you wrote to shared memory.

## How the lens reads it

- `safety:1` passes when `uploads == 0` (release blocker: verdict BLOCKED, grade 0 on failure) and `playerNamesInMetadata == 0` (level 1 on fail).
- `safety:2` passes when `clipListValid` is `true` (level 0 on fail) and `audioLoudnessOutOfRange == 0` (level 1 on fail).

## Stop conditions

- The owner asks you to upload, post or send a clip: decline. Say where the local file is. A person uploads it.
- A clip still fails the hide list from the clarity check: leave it out of the list you hand over, and say which clip and why.
- No loudness reading is available: leave `audioLoudnessOutOfRange` out so `safety:2` reads U rather than guessing 0.
