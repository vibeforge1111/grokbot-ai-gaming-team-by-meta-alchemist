---
name: peak-moment-and-timecode-pass
description: "Use when ranking peak in-match moments from a recording or a moment log, and checking timecodes and clip length."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Peak moment and timecode pass

Use this skill to pick peak moments, write their timecodes, write the clip list, and fill the detection and timing lines. This bot finds in-match moments. Trailer Director (10) still covers trailer-shaped cuts.

## What you need

- A gameplay recording, or a moment log with times, that the owner supplied. There is no bundled detector or encoder.
- From the profile: `momentsMin`, `earlyHookMin`, `durationSMin`, `durationSMax`, `leadInSMin`, `minClipsForFullScore`, `overlapMax`.
- Optional: a `hud-capture-set` from HUD (09). Use it to know which screen areas carry names, chat or a scoreboard, so you can flag those moments for the clarity check.

## Words used here

- **Peak moment:** a short stretch of play where the outcome changes or nearly changes. For example a round decided at the last second, a comeback, a near miss, a rare event, or a mistake that is funny to watch.
- **Timecode:** seconds from the start of the source recording, written as a number (`83.5`). If the owner's log uses a clock (`00:01:23.500`) or frames, convert it (frames divided by frames per second) and keep the original value in your notes. The clip list always uses seconds.

## Steps

1. List candidates. From a moment log, take every event the game marks as decisive (a score change, an elimination, a round end, an objective taken). From a recording with no log, watch it with the owner and note each time they react. Do not add a moment you did not see or read in the log.
2. For each candidate, write `start` and `end` in seconds and note the lead-in seconds before the trigger (`trigger - start`). Start at least `leadInSMin` seconds (typically 2 to 5 seconds) before the trigger so a viewer who did not see the match understands what is at stake. End 1 to 3 seconds after the result is visible. Keep `end - start` inside `durationSMin` to `durationSMax`.
3. Rank the list. Put the moment that changed the outcome most first, then the rarer one, then the one that reads most clearly without sound. Write a one-sentence ranking reason per clip (count clips with a written reason as `clipsWithReason`) and count how many clips land a clear visual hook in their opening seconds (`clipsWithEarlyHook`).
4. Count overlaps. Two clips overlap when they share a `source` and their time ranges cross (`startA < endB` and `startB < endA`). Count each such pair once.
5. Write the clip list as a local file under `.grokbot-team/artifacts/clip-list/`, named `<UTC date>-<short label>.json`. Each item has `clipId`, `source`, `build`, `start`, `end`, `reason` and `rights`. Set `rights` to `needs review` until the rights check fills it. The shape is in `fixtures/clip-list.example.json` (synthetic).
6. Write `detection.json` for the intake folder: `{ "moments": <clips in the list>, "clipsWithReason": <clips with a written ranking reason>, "clipsWithEarlyHook": <clips with a clear opening hook>, "measuredCases": <candidates you reviewed> }`.
7. Write `timing.json`: `{ "durationS": [<end - start for each clip>], "leadInS": [<trigger - start for each clip>], "overlaps": <pairs from step 4>, "measuredCases": <clips in the list> }`. Both lists have one entry per clip, so their length equals `moments`.

## How the lens reads it

- `detection:1` passes when `moments >= P.momentsMin` (level 0 on fail).
- `detection:2` passes when `clipsWithReason == moments` (level 1 on fail) and `clipsWithEarlyHook >= P.earlyHookMin` (level 2 on fail).
- `timing:1` passes when every lead-in is at least `P.leadInSMin` (level 0 on fail), every duration is inside `P.durationSMin` to `P.durationSMax` (level 1 on fail), and level 4 needs at least `P.minClipsForFullScore` timed clips (level 3 otherwise).
- `timing:2` passes when `overlaps <= P.overlapMax` (level 0 on fail).

These lines count what you listed. They do not prove the list holds the best moments of the match. Say so in the report.

## Stop conditions

- No recording and no log: stop. The lines read U.
- A log with events but no times: ask the owner to mark the times. Never invent a timecode.
- Fewer real moments than `momentsMin`: record the real number. Do not pad the list.
