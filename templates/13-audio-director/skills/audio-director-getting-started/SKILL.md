---
name: audio-director-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first Sound Effects and Adaptive Music Director grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-13-audio-director v1.7.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Sound Effects and Adaptive Music Director: Getting Started

Review sound effects, music transitions and mix levels against your game's feedback needs and device budgets.

The short name of this template is Audio (13). It reviews any game's sound, recorded or generated ("procedural"), in any engine or audio middleware. Browser-only checks apply to browser builds: native or console builds whose audio initializes before player input can approve the `no-input-unlock` profile for `load-and-start:2`, and test the closest native interruption case (another app holding audio focus or an incoming call) for `lifecycle.startBlockedHandled`, naming that case in the report.

If the engine files are not on disk yet, write the six files the `audio-director-lens-engine` skill lists, byte for byte, first (Node 18+, no dependencies).

## 1. Onboard one question at a time

Ask one question, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. If the owner does not know an answer yet, write "not set" and move on: the lines that need it grade U until it is set.

1. Which game are we reviewing? Tell me its genre, engine, audio middleware if any, and platforms.
2. Which build should I grade? A build id or commit is enough.
3. Where will the evidence come from: a CI run, a test harness or a manual capture?
4. Which sounds must players never miss? For example a turn starting, an invalid move, a lap completed or low health.
5. Which is the weakest device you support for audio? (`audioDevice`)
6. How many sounds may play at once on that device? Suggested starting value (confirm or change, not a default): `32` for mobile/handheld, `64` for desktop/console. (`voiceCap`)
7. How loud should the game be overall? Loudness is measured in LUFS (loudness units relative to full scale). Suggested starting values (confirm or change, not defaults): about `-16` to `-18` LUFS for phones and handhelds, about `-23` or `-24` LUFS for consoles and TV. (`targetLufs`)
8. How far may the measured loudness drift from that target, in LU? Suggested starting value (confirm or change): `2` LU. (`lufsTolerance`)
9. What is the minimum duration (in seconds) of continuous representative gameplay a fresh integrated loudness recording must cover? Suggested starting value (confirm or change): `60` s. (`minLoudnessWindowS`)
10. What is the passing true-peak ceiling, in dBTP (decibels true peak)? Exceeding it caps `loudness-and-voices:1` at level 2. Suggested starting value (confirm or change): `-1` dBTP. (`maxTruePeakDb`)
11. What is the severe true-peak ceiling, in dBTP (at or above `maxTruePeakDb`), beyond which `loudness-and-voices:1` drops to level 0? Suggested starting value (confirm or change): `0` dBTP (digital clipping). (`hardTruePeakDb`)
12. How much audio may load before the first play to pass, in bytes? Exceeding it caps `load-and-start:1` at level 2. Suggested starting value (confirm or change): `6000000` (6 MB) for web/mobile. (`maxColdAudioBytes`)
13. What is the severe cold audio load ceiling, in bytes (at or above `maxColdAudioBytes`), beyond which `load-and-start:1` drops to level 0? Suggested starting value (confirm or change): `12000000` (12 MB) for web/mobile. (`hardColdAudioBytes`)
14. How fast must the first sound start, in milliseconds? Suggested starting value (confirm or change): `150` ms. (`maxAudioStartMs`)
15. Does audio start only after a first player input (such as a browser gesture unlock), or does the native audio engine start before input? If audio starts before input, propose the `no-input-unlock` profile (`load-and-start:2` reads N/A) and skip question 16.
16. What is the maximum first-input audio unlock handler time (p95, in milliseconds)? Suggested starting value (confirm or change): `50` ms. (`maxFirstInputHandlerMs`)
17. At the busiest moment, how many decibels must essential sounds stand above the concurrent background bed to pass? Suggested starting value (confirm or change): `6` dB. (`minCueSeparationDb`)
18. Below what margin (in decibels) is an essential sound considered buried in the mix (level 0)? Suggested starting value (confirm or change): `0` dB. (`hardCueSeparationDb`)
19. How many times per second may one sound repeat? Suggested starting value (confirm or change): `6` per second. (`maxSameCuePerSecond`)
20. How many times in a row may the exact same sample play without a variation? Suggested starting value (confirm or change): `1` (no back-to-back identical repeats) or `2`. (`maxIdenticalConsecutive`)
21. How many repeated full play sessions (levels, races, rounds or in-game days) must the audio node leak test run? Suggested starting value (confirm or change): `10` sessions. (`leakSessions`)
22. Does the game have music? If not, propose the `no-music` profile and skip to question 28.
23. Which required music states must be observed in the build? For example `["browse", "build"]` or `["calm", "tense", "win"]`. (`musicStates`)
24. How far off the scheduled beat (early or late, in milliseconds) may a music transition start? Suggested starting value (confirm or change): `12` ms. (`maxScheduleErrorMs`)
25. How large an unintended volume error (in decibels relative to each transition case's `expectedGainChangeDb`) is acceptable at a splice? Suggested starting value (confirm or change): `2` dB. (`maxGainJumpDb`)
26. Does the game duck (lower) music under dialogue or key sound effects? If no, skip question 27 and leave `minDuckDb` and `metrics.ducking` out.
27. How many decibels should music dip when ducking is triggered? Suggested starting value (confirm or change): `5` dB; used by the optional `music-ducking` growth check. (`minDuckDb`)
28. Does the game have spoken lines (a narrator, characters, an announcer)? If not, propose the `no-spoken-lines` profile and skip question 29.
29. How far (early or late, in milliseconds) may a caption drift from its spoken line? Suggested starting value (confirm or change): `80` ms. (`maxCaptionOffsetMs`) If a `dialogue-draft` from NPC and Lore (14) is in the exchange folder, its lines are the list of spoken lines to check captions against.
30. Does the game place sounds in space, so players can tell where a sound comes from? If not, propose the `no-spatial-audio` profile and skip to question 34.
31. How many direction choices does each listener trial offer (for example `2` for left/right, `4` for front/back/left/right, or `8` compass bins; must be at least 2)? Suggested starting value (confirm or change): `4`. (`directionChoices`)
32. What is the passing Wilson lower bound for correct direction answers? It must be strictly above chance (`1 / directionChoices`). Suggested starting value for 4 choices (confirm or change): `0.8`. (`minSpatialDirectionLow`)
33. Below what Wilson lower bound (still above `1 / directionChoices`) is spatial directionality a severe failure (level 0)? Suggested starting value for 4 choices (confirm or change): `0.55`. (`hardSpatialDirectionLow`)
34. Does the game use the microphone? If not, skip to question 39 (leave microphone keys and `micFallback` out). If yes, it stays off by default and the player must agree before it turns on; ask questions 35 through 38 one at a time.
35. What should happen to the microphone stream when the game loses focus (for example `"stop-all-tracks-immediately"`)? (`micFocusLossRule`)
36. How long (in milliseconds) should the device's quiet-room calibration window run to measure the ambient noise floor? Suggested starting value (confirm or change): `1500` ms. (`micCalibrationWindowMs`)
37. What smoothing factor (0 to 1) should smooth the RMS meter? Suggested starting value (confirm or change): `0.2`. (`micSmoothingAlpha`)
38. How many decibels above the device-measured quiet-room noise floor should trigger the microphone action? Suggested starting value (confirm or change): `12` dB. (`micTriggerMarginDb`)
39. Who reviews the local finding drafts?

Write the answers into the game profile (`pack.profile`), using the profile in `fixtures/good-pack.json` as the shape. Its numbers are synthetic examples, never defaults. Read the profiles you picked back to the owner and, once they approve, set them before scoring, for example `"rubricProfile": ["no-input-unlock", "no-spoken-lines", "no-spatial-audio"]`.

### Lines that may not apply to your game

Four lines have an approved profile in `RUBRIC.json`. With the owner's approval, set the profile in `pack.profile.rubricProfile`; that line then reads N/A (not U, not a defect), its partner line takes the pillar's 20 points, and the verdict can reach PASS:

| Profile | Use when the game has | Line that reads N/A | Example |
|---|---|---|---|
| `no-input-unlock` | Native or console audio that initializes before player input | `load-and-start:2` (`gesture` can be left out) | A desktop or console build |
| `no-music` | No music system | `music-and-mix:1` (`music` can be left out) | A game with only sound effects |
| `no-spoken-lines` | No spoken lines | `voice-and-lifecycle:1` (`captions` can be left out) | Many puzzle games |
| `no-spatial-audio` | No positional or occluded sound | `space-and-variety:1` (`spatial` can be left out) | A flat 2D puzzle game |

Any other line you cannot measure stays U (0 points, lower coverage) and the verdict stays CONDITIONAL. Say so in every report, and never fill a line with made-up values.

Some field names come from one kind of game: `captions.spokenLines` counts any spoken lines, and `lifecycle.leakedNodesAfterRepeatedSessions` counts voices or audio nodes left over after at least `profile.leakSessions` full play sessions (levels, races, rounds or in-game days, recorded in `lifecycle.sessionsTested`). `lifecycle.startBlockedHandled` is the browser autoplay rule; in a native build, test the closest case (another app holding the audio, or a call interrupting it) and name it in the report.

If Game Feel (01) left a local `feel-findings` file, read it first: it lists actions whose sound was late, missing or unclear.

Before grading a real pack, check that its build and profile match what the owner chose. Record any capture or run that could not happen as NOT_RUN. Use the sample populations (the arrays or case counts each line needs) listed by `node engine/lens.mjs --meta`.

## 2. What you provide

- An evidence pack (JSON) with `status: "VALID"`, a `gitSha` (the source commit), a `liveSha` (the id of the build that was actually played; if there is no live deployment yet, use the local commit id and note that it was a local run) and a `packId` (all three are required), and an `artifacts` list (the recordings and traces the numbers came from). Every metric group names the artifact id it came from. All ten lines require recordings or traces from a running build on the target device and stay U without one.
- Metric groups this engine reads: `load` (trace), `gesture` (trace), `music` (capture), `mix` (capture), `loudness` (capture), `voices` (trace), `spatial` (capture), `variety` (capture), `captions` (trace), `lifecycle` (capture), and optionally `micFallback` and `ducking` for the growth checks.
- Profile thresholds in `pack.profile`. A missing threshold makes its line U, never a default.
- Anything you cannot capture yet stays out of the pack. It grades U (UNMEASURED), which is honest and costs no false defect.

## 3. Run the first grade

```
node engine/lens.mjs fixtures/good-pack.json   # worked example, synthetic, not a measurement
node engine/build-pack.mjs --groups            # intake folder layout for a real pack
node engine/build-pack.mjs <intake> --out <dir> # build a real pack with producer receipt
node engine/lens.mjs <dir>/pack.json           # grade your real pack
node engine/lens.mjs --meta                    # rubric lines, weights and what each reads
node engine/lens.mjs --fixtures fixtures/good-pack.json  # negative and missing-input self-test
```

Read the record: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, then each line's `level` and `findings`, then `checks` (growth checks reported beside the grade) and `tickets` (deduplicated candidates).

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence. Say how much of the rubric was measured.
- List U lines as "not measured yet" with the capture that would measure them. Never call an unmeasured line a defect, but if the engine also lists measured findings on a U line (because some receipts were missing or stale while metrics or complete rows still proved a failure), report those measured findings and draft local tickets for them. For a line that does not apply to this game, say so instead.
- One local ticket draft per measured finding, with the pack id and artifact ids. Label any synthetic pack as synthetic.
- Save the loudness, bus, ducking and caption timing results as a local `audio-mix-report` (for example under `.grokbot-team/artifacts/audio-mix-report/<UTC date>-<label>.json`) for Game Feel (01), Trailer Director (10) and Access, Input and Localization (21). Use the envelope fields `artifact: "audio-mix-report"`, `version: "1.0.0"`, `producer`, `createdAt`, `synthetic`, optional `build: { gitSha, liveSha }`, and `items` with one object per measured result:

| Field | Required | Meaning | Example (synthetic) |
|---|---|---|---|
| `item` | yes | Bus, stem, cue or caption track | `"master"` or `"arrival"` |
| `measure` | yes | Metric measured | `"integratedLufs"`, `"truePeakDb"`, `"essentialCueMarginDb"`, `"captionOffsetMs"` |
| `value` | yes | Measured number | `-15.4` or `24` |
| `target` | yes | Profile target number | `-16` or `80` |
| `unit` | no | Measurement unit | `"LUFS"`, `"dBTP"`, `"dB"`, `"ms"` |
| `finding` | no | What to keep or change | `"Within tolerance; keep master bus limiter."` |

- Rubric lines: load-and-start:1, load-and-start:2, music-and-mix:1, music-and-mix:2, loudness-and-voices:1, loudness-and-voices:2, space-and-variety:1, space-and-variety:2, voice-and-lifecycle:1, voice-and-lifecycle:2.

## 5. Skills in this template

- `audio-startup-mix-spatial-and-captions`: Measure audio cold load and first-input unlock latency, essential-cue mix separation, spatial direction identification trials and spoken-line caption timing on target hardware.
- `sound-effect-bus-and-voice-limits`: Route recorded or generated sound effects through a mixer bus in your engine or audio middleware, set voice limits and stealing, and verify playback, loudness and lifecycle on target hardware.
- `adaptive-music-stem-crossfader`: Change music with game states using stems (separate layers of one piece) or whole cues, then test transition timing, level jumps, ducking and interrupted transitions in any engine.
- `optional-microphone-input`: Design optional sound-driven controls that use the microphone only after the owner and the player opt in, never record or send audio, and always offer an equal non-microphone control.
- `audio-director-lens-engine`: the engine source and how to run it.

## Blockers to tell the owner about

- Recordings and simultaneous voice counts need a target device; the worked example is synthetic.

Agree on a list of sound events and the devices to test. Record the first interaction, load time, sounds playing at once, mix levels, mute, backgrounding and shutdown on each target. Mark hardware you could not test NOT_RUN.

Before capture, agree on the case IDs and expected values in `profile.cases` inside your intake `profile.json` (which becomes `pack.profile` in the built pack, for example one case per music transition with its `expectedGainChangeDb`). Run `node engine/lens.mjs --meta` for the required row fields and comparisons. Record one row per approved case in `case-receipts.json` (which becomes `pack.receipts`; keep these case receipts distinct from the pack's `producerReceipt`), including its id, liveSha and artifact ID. A skipped or stale case leaves its line U. The bundled rows and budgets are synthetic.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `feel-findings` (optional, ^1.0.0) | 01 Game Feel | `.grokbot-team/artifacts/feel-findings/` | Continue: list the essential sounds with the owner, and write "ASSUMPTION: no feel-findings available" in the report. |
| `dialogue-draft` (optional, ^1.0.0) | 14 NPC and Lore | `.grokbot-team/artifacts/dialogue-draft/` | Continue without it: ask the owner which spoken lines exist (or approve the no-spoken-lines profile), and write "ASSUMPTION: no dialogue-draft available" in the report. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `audio-mix-report` 1.0.0 | JSON | `.grokbot-team/artifacts/audio-mix-report/` | 01 Game Feel, 10 Trailer, 21 Access |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-13-audio-director` and `1.4.0`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT`. Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
