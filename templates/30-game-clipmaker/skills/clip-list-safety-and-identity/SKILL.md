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

1. Validate the clip-list file against the kit's `clip-list` shape (`spec/artifacts/clip-list.schema.json`). The file has `artifact`, `version`, `producer`, `createdAt`, `synthetic` and `items`. Each item has `clipId`, `source`, `start`, `trigger`, `end` and `reason`, plus `build` and `rights`. Clip ids are unique, `start < end`, and durations match `timing.json`. Record `clipListValid` as `true` only if every check passes.
2. Scan every item's `clipId`, `source` file path and `reason` for player names, handles or chat lines. Describe the moment, not the person. Count any leaks as `playerNamesInMetadata` (must be 0).
3. Measure integrated audio loudness (LUFS) for each clip with the owner's audio meter and record the per-clip values as `loudnessLufs` (a list of numbers). The lens checks every value against `profile.loudnessLufsBand` (`[min, max]`, for example `[-16, -12]`). For muted exports with no audio track, confirm the owner approved `"rubricProfile": "silent-clips"` so `safety:2` reads N/A instead of U.
4. Count uploads. An upload is any attempt this run made to send a clip, a frame, the clip list or a link to them anywhere off this machine: a post, a share, a message, a cloud copy. Record `uploads` honestly even if non-zero; any non-zero count is a release blocker (verdict BLOCKED, grade 0).
5. Place your safety audit notes under `static/` and write `safety.json` (evidence kind `static`): `{ "artifact": "<static-id>", "uploads": <step 4>, "playerNamesInMetadata": <step 2>, "clipListValid": <step 1>, "loudnessLufs": [<per-clip LUFS readings>], "measuredCases": <clips checked> }` (omit `loudnessLufs` if no loudness reading exists or when using `silent-clips`).
6. Save the clip list, the grade record and the ticket drafts as local files. Run `node engine/team-memory.mjs lint` if you wrote to shared memory.

## How the lens reads it

- `safety:1` (evidence kind `static`) passes when `uploads == 0` (release blocker: verdict BLOCKED, grade 0 on failure), `clipListValid` is `true` (level 0 on fail), and `playerNamesInMetadata == 0` (level 1 on fail).
- `safety:2` (evidence kind `static`) passes when every value in `safety.loudnessLufs` sits inside `P.loudnessLufsBand[0]..P.loudnessLufsBand[1]` (level 1 on fail). If `loudnessLufsBand` or `loudnessLufs` is missing, `safety:2` reads U unless the owner approved the `silent-clips` rubric profile.

## Stop conditions

- The owner asks you to upload, post or send a clip: decline. Say where the local file is. A person uploads it.
- A clip still fails the hide list from the clarity check: do not silently delete it to hide the blocker. Either keep `clarity.redactionMisses` as measured so the grade blocks until the clip is redacted, or drop the clip from the hand-over list, rebuild `detection.json`, `timing.json`, `clarity.json`, `rights.json` and `safety.json` on the shortened list as a new pack, and state in the report which clip was dropped and why.
- No loudness reading is available (and `silent-clips` was not approved): leave `loudnessLufs` out so `safety:2` reads U rather than guessing values.
