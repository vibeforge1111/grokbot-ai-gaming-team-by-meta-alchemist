---
name: gameplay-moment-finder
description: "Use when picking moments for a trailer, devlog or short from recorded gameplay: rank candidates from the game's own events and the footage, structure the opening hook and end card, and build the edit decision list."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-10-trailer-cut-director v1.5.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Find the moments worth cutting

Pick the moments that show what your game is about, from footage of the build you are grading. The game's own events and the footage drive the pick. Loudness, fast motion or a high score never qualify a moment on their own.

## Method
1. Ask the owner, in one sentence, what a viewer should understand by the end of the cut (for example "every level is one screen of tight jumps" or "your farm changes with the seasons"), plus `profile.maxHookS` (how soon real gameplay must start) and `profile.endCardItems` (what the end card must display).
2. Collect signals from the same build on one timeline:
   - Game events, if your game logs them: level complete, puzzle solved, new area reached, lap record, story choice, item crafted, objective taken.
   - Footage changes: scene cuts, camera moves, on-screen text, music changes, sound onsets.
   - Hand picks: moments the owner or a reviewer marks while watching.
3. Choose the signals that fit your genre and write them, with how much each counts, into the local edit list before ranking. Examples:
   - 2D platformer: a hard jump landed, a secret found, a checkpoint reached.
   - Mobile puzzle game: the last piece settling, a chain reaction, a board cleared.
   - Turn-based strategy game: a flank that turns a battle, a city founded, an end-of-turn reveal.
   - Racing game: an overtake into the last corner, a photo finish, a new lap record.
   - Narrative adventure: a choice and its visible result, a character's first line, a reveal.
   - Farming or life sim: the first harvest, a change of season, a festival, a house upgrade.
   - 3D arena game: a team objective taken, a comeback, a round won. Combat signals belong here, as one genre among many.
4. Hand-picked fallback: when the game logs no events, or none fit (a cozy or puzzle game often has few spikes), watch the footage at playback size and mark moments by hand. Record who picked each one and why. A hand pick is as valid as a logged event.
5. Structure the cut for viewer comprehension:
   - **Opening hook:** place real, readable gameplay within `profile.maxHookS` seconds from the start (skip long studio logos before play) and record the exact second in `edl.firstGameplayS`.
   - **Pacing curve:** add lead-in and recovery time so the viewer can follow cause and effect, vary shot length to build momentum, and drop candidates that repeat the same beat.
   - **End card:** include every owner-required item in `profile.endCardItems` (for example title, platforms, release window or date, and call to action such as wishlist) and record what is shown in `edl.endCardHas`.
6. Review each candidate at its playback size with sound on and off. Save accepted and rejected time ranges with a reason in the edit decision list.
7. Check build authenticity and devlog comparisons:
   - For a store trailer, every shot must come from the graded build (`shots.labelledComparisonShots = 0`, `shots.unlabelledOlderBuildShots = 0`), with `expectedBuild = liveSha` and `requireBuildLabel = false` on every `editDecisions` row.
   - For a before-and-after devlog, any older-build comparison shot must be pre-approved in `profile.cases.editDecisions` with its older `expectedBuild` and `requireBuildLabel: true`, and must display a clear on-screen "earlier build" label (`buildLabelVisible: true`). Count those in `shots.labelledComparisonShots`; any unlabelled older-build shot counts in `shots.unlabelledOlderBuildShots` and fails `authentic-gameplay:1`.
   - Audit every visual and text claim made in the cut: record total claims made (`claims.claimsMade`), claims verified against the build (`claims.claimsChecked == claims.claimsMade`) and any unavailable feature implied (`claims.unavailableImplied == 0`).

## What this fills in the pack
- `shots`: `total`, `fromGradedBuild`, `labelledComparisonShots`, `unlabelledOlderBuildShots` and `namedInPack`.
- `claims`: `claimsMade`, `claimsChecked` and `unavailableImplied`.
- `edl` (the edit decision list): `sourceClipsRecorded`, `decisionsRecorded`, `firstGameplayS` and `endCardHas`, plus one `receipts.editDecisions` row per approved shot (`shot`, `sourceBuild`, `buildLabelVisible`, `sourceClip`, `inFrame`, `outFrame`, `decision`).
- `readable-story:2` stays U until a named reviewer watches the wide cut and records a judgement.

## What you save for other templates
Write the moments that survived review as a `clip-list`, a local file: one item per clip with `clipId`, `source` (the recording file or capture id), `build` (the build the footage shows), `start` and `end` in seconds, `reason` (why this moment shows the game well, in one line) and `rights` (owned, licensed, cleared or needs review). Save it as `.grokbot-team/artifacts/clip-list/<UTC date>-<short label>.json`. Store Page (19), Patch Notes (20) and Studio (29) read the newest file. Leave out any clip that is not from the graded build unless explicitly marked as a labelled devlog comparison.

## Negative fixture
Add a loud menu transition with no gameplay to the candidates and confirm it is rejected, because volume alone cannot qualify a clip. Add one unlabelled shot from an older build and confirm `authentic-gameplay:1` drops to level 0. Delay gameplay past `profile.maxHookS` and confirm `readable-story:1` drops below pass.

## When to stop
- No footage exists for the graded build: record NOT_RUN and leave `shots`, `edl` and `editDecisions` out of the pack. Never substitute older footage without owner-approved devlog labels.
- The owner has not stated what the viewer should understand, `maxHookS` or `endCardItems`: stop and ask before cutting.
- A requested title card or narration implies a feature not present in the build: stop and hand a local ticket draft to the owner.

Hand back the ranked candidate log, the edit decision list (`edl` and `receipts.editDecisions`), the `shots` and `claims` metric files, the local `clip-list` artifact, and one local ticket draft per rejected claim or unlabelled older-build shot.

Gather evidence for `node engine/lens.mjs <pack.json>`.
