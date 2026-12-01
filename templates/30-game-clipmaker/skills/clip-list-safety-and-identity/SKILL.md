---
name: clip-list-safety-and-identity
description: "Use when writing a local clip list, confirming the pack names its build, and confirming nothing was uploaded automatically."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Clip list safety and identity

Use this skill last. It checks the clip list file, confirms the pack names its build, and records whether anything was uploaded. It fills the safety lines.

## What you need

- The clip list after the clarity and rights check.
- The build ids from onboarding (`gitSha`, `liveSha`).
- A record of what this run did: every tool call that could send a file, a frame or a link off this machine.

## Steps

1. Check the clip list file against the kit's `clip-list` shape. The file has `artifact`, `version`, `producer`, `createdAt`, `synthetic` and `items`. Each item has `clipId`, `source`, `start`, `end` and `reason`, plus `build` and `rights`. Clip ids are unique. `start` is less than `end`. The durations match `timing.json`.
2. Check that no item carries a player's name, a handle or a chat line in `reason` or `clipId`. Describe the moment, not the person.
3. Write `identity.json`: `{ "gitShaPresent": <true only if the profile holds the real commit id>, "liveShaPresent": <true only if it holds the real id of the build that was played>, "measuredCases": 1 }`. A placeholder is not an id.
4. Count uploads. An upload is any attempt this run made to send a clip, a frame, the clip list or a link to them anywhere off this machine: a post, a share, a message, a cloud copy. Write `safety.json`: `{ "uploads": <that count>, "measuredCases": 1 }`. Record the true count even when it is not 0.
5. Save the clip list, the grade record and the ticket drafts as local files. Run `node engine/team-memory.mjs lint` if you wrote to shared memory.

## How the lens reads it

- `safety:1` passes when `uploads` is no more than the profile's `uploads` value. That value is 0. Do not raise it.
- `safety:2` passes when both identity values are true. The engine also refuses a pack that has no `gitSha` or `liveSha` at all.

## Stop conditions

- The owner asks you to upload, post or send a clip: decline. Say where the local file is. A person uploads it.
- A clip still fails the hide list from the clarity check: leave it out of the list you hand over, and say which clip and why.
