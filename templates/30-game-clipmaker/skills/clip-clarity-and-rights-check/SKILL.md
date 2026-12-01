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
- The owner's hide list from onboarding, and `redactionMissesMax` and `rightsMissingMax` from the profile.
- The owner's rights notes. This bot does not grant rights. It checks that a note exists for a person to review.

## Rules that do not change

Other players' names, chat and voice are always on the hide list. That covers name plates, kill feeds, scoreboards, text chat, voice chat and friend lists. The owner can add to the hide list. Nothing removes these. A clip that still shows or plays any of them does not leave this machine.

## Steps

1. Watch each clip from `start` to `end` as a stranger would. Mark it unwatchable when a viewer who did not see the match cannot tell what happened. Common causes: it starts after the trigger, it ends before the result, the subject is off screen or covered, or the picture or sound is unreadable.
2. Scrub each clip for the hide list. Check the first frame, the trigger, the last frame, and every frame where a name plate, a feed, a scoreboard or chat is on screen. Listen for voices that are not the owner's. A clip with anything from the hide list still visible or audible is one redaction miss.
3. For each clip, find the rights note. It says who owns the recording, whether the clip carries music or voices and who cleared them, and it ends in one status: `owned`, `licensed`, `cleared` or `needs review`. Write that status into the clip's `rights` field in the clip list.
4. Check that each clip names the build it shows in its `build` field.
5. Write `clarity.json`: `{ "unwatchable": <clips marked in step 1>, "redactionMisses": <clips marked in step 2>, "measuredCases": <clips you reviewed> }`.
6. Write `rights.json`: `{ "missing": <clips with no note, or with needs review>, "sourceBuildPresent": <true only if every clip names its build>, "measuredCases": <clips you reviewed> }`.
7. Write one local ticket draft per unwatchable clip and per redaction miss, with the clip id and the time of the problem.

## How the lens reads it

- `clarity:1` passes only when `unwatchable` is 0. This limit is fixed in the lens.
- `clarity:2` passes when `redactionMisses` is no more than `redactionMissesMax` (write 0: a clip with a miss does not leave the machine).
- `rights:1` passes when `missing` is no more than `rightsMissingMax` (write 0: a clip with a miss does not leave the machine).
- `rights:2` passes when `sourceBuildPresent` is true.

## Stop conditions

- You cannot open the recordings: stop. The clarity lines read U. Do not judge a clip from its description.
- No rights notes exist: record every clip as missing and say where a note would go. Do not write a note for the owner.
- A clip shows a person who can be identified and the owner has no consent note: mark it `needs review` and flag it in the report.
