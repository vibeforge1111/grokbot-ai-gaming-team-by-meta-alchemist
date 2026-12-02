---
name: clip-clarity-and-rights-check
description: "Use when checking that a clip is watchable, that required redaction was applied, and that rights and source-build notes are present."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Clip clarity and rights check

Use this skill to check each listed clip for watchability, for what must be hidden, and for rights and source-build notes. It fills the clarity and rights lines.

## What you need

- The clip list from `peak-moment-and-timecode-pass`, and access to the recordings it points at.
- The owner's hide list from onboarding, plus `unwatchableMax`, `targetAspect`, `safeAreaSpec`, `safeAreaMissesMax`, `captionMissesMax` and `rightsMissingMax` from `profile.json`.
- The owner's rights notes. This bot does not grant rights. It checks that a note exists for a person to review.

## Rules that do not change

Other players' names, chat and voice are always on the hide list. That covers name plates, kill feeds, scoreboards, text chat, voice chat and friend lists. The owner can add to the hide list. Nothing removes these. A person must hide them before any clip leaves this machine; any redaction miss (`clarity.redactionMisses > 0`) is a release blocker (verdict BLOCKED, grade 0).

## Steps

1. Watch each clip from `start` to `end` as a stranger would. Mark it unwatchable when a viewer who did not see the match cannot tell what happened. Common causes: it starts after the trigger, it ends before the result, the subject is off screen or covered, or the picture or sound is unreadable.
2. Check framing and sound-off readability for each clip:
   - Record `targetAspect` (for example `"9:16"` or `"16:9"`) matching `profile.targetAspect` and `profile.safeAreaSpec` (a mismatch against `profile.targetAspect` scores level 0 on `clarity:1`), and count `safeAreaMisses`: clips where key action or text is cut off or collides with platform overlays under `profile.safeAreaSpec`.
   - Count `captionMisses`: clips missing readable captions or callouts for sound-off feeds.
3. Scrub each clip for the hide list. Check the first frame, the trigger, the last frame, and every frame where a name plate, a feed, a scoreboard or chat is on screen. Listen for voices that are not the owner's. A clip with anything from the hide list still visible or audible is one redaction miss (`redactionMisses`).
4. For each clip, find the rights note. It says who owns the recording, whether the clip carries music or voices and who cleared them, and it ends in one status: `owned`, `licensed`, `cleared` or `needs review`. Write that status into the clip's `rights` field in the clip list. Count every clip whose rights status is `needs review` or missing (not `owned`, `licensed`, or `cleared`) as `missing`.
5. Check that each clip names the build it shows in its `build` field, and count clips that lack a build id (`clipsWithoutBuild`).
6. Place the reviewed clip capture (or clip review log) under `captures/` and write `clarity.json` (evidence kind `capture`, citing that file's id in `"artifact"`): `{ "artifact": "<capture-id>", "targetAspect": "9:16", "unwatchable": <step 1>, "safeAreaMisses": <step 2>, "captionMisses": <step 2>, "redactionMisses": <step 3>, "measuredCases": <clips you reviewed> }`.
7. Place the rights notes under `static/` and write `rights.json` (evidence kind `static`, citing that file's id in `"artifact"`): `{ "artifact": "<static-id>", "missing": <clips not owned, licensed or cleared from step 4>, "clipsWithoutBuild": <step 5>, "measuredCases": <clips you reviewed> }`.
8. Write one local ticket draft per unwatchable clip, safe-area miss, caption miss and redaction miss, with the clip id and the time of the problem.

## How the lens reads it

- `clarity:1` (evidence kind `capture`) passes when `P.safeAreaSpec` and `P.targetAspect` are non-empty, `clarity.targetAspect == P.targetAspect` and `unwatchable <= P.unwatchableMax` (level 0 on fail), `safeAreaMisses <= P.safeAreaMissesMax` (level 1 on fail), and `captionMisses <= P.captionMissesMax` (level 2 on fail).
- `clarity:2` (evidence kind `capture`) passes only when `redactionMisses == 0`. Any non-zero count scores 0 and blocks release (verdict BLOCKED, grade 0).
- `rights:1` (evidence kind `static`) passes when `missing <= P.rightsMissingMax` (level 0 on fail).
- `rights:2` (evidence kind `static`) passes when `clipsWithoutBuild == 0` (level 0 on fail).

## Stop conditions

- You cannot open the recordings: stop. The clarity lines read U. Do not judge a clip from its description.
- No rights notes exist: record every clip as missing and say where a note would go. Do not write a note for the owner.
- A clip shows a person who can be identified and the owner has no consent note: mark it `needs review` and flag it in the report.
