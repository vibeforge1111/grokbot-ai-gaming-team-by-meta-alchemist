---
name: audio-director-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first Game SFX and Adaptive Music Director grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-13-audio-director v1.8.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game SFX and Adaptive Music Director: Getting Started

Review your game's sound effects, adaptive music transitions and mix levels against what each action must tell the player and each device's budget.

The short name of this template is Audio (13). It reviews any game's sound, recorded or generated ("procedural"), in any engine or audio middleware. Browser-only checks apply to browser builds: native or console builds whose audio initializes before player input can approve the `no-input-unlock` profile for `load-and-start:2`, and test the closest native interruption case (another app holding audio focus or an incoming call) for `lifecycle.startBlockedHandled`, naming that case in the report.

If the engine files are not on disk yet, write the seven files the `audio-director-lens-engine` skill lists, byte for byte, first (Node 18+, no dependencies).

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: a 30 to 60 second gameplay clip with sound on, plus the devices your players use. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Keep first-run onboarding short: ask only what the first pack and approved profiles need, and let each measuring skill confirm its own group's thresholds with the owner when that group is captured. If the owner does not know a value yet, write "not set" and move on: lines that need it grade U until set.

1. Which game are we reviewing?
2. Which engine or audio middleware does it use (for example Unity, Unreal, Godot, FMOD, Wwise, Web Audio or a custom mixer)?
3. Which build should I grade? A build id or commit is enough.
4. Where will the evidence come from: a CI run, a test harness or a manual capture?
5. Which is the weakest device you support for audio? (`audioDevice`)
6. Which scenes or busiest gameplay moments should the measuring skills capture?
7. Which sounds must players never miss? For example a turn starting, an invalid move, a lap completed or low health.
8. Does audio start only after a first player input (such as a browser gesture unlock), or does the native audio engine start before input? If audio starts before input, propose the `no-input-unlock` profile (`load-and-start:2` reads N/A).
9. Does the game have music? If not, propose the `no-music` profile (`music-and-mix:1` reads N/A).
10. Does the game have spoken lines (a narrator, characters or an announcer)? If not, propose the `no-spoken-lines` profile (`voice-and-lifecycle:1` reads N/A).
11. Does the game place sounds in space so players can tell where a sound comes from? If not, propose the `no-spatial-audio` profile (`space-and-variety:1` reads N/A).
12. Which approved test cases go into `profile.cases` before capture (the music `transitions`, `voiceStress` burst, `mixedPeak` burst and `captionEvents` spoken lines that apply to your build)?
13. Who reviews the local finding drafts?

### Profile thresholds confirmed as each group is captured

Do not ask all threshold keys up front in one long interview. Confirm each group's keys one at a time when its measuring skill runs (and leave out optional groups you are not using: `music-ducking`, `feedback-latency`, `optional-microphone-input`). Suggested starting values are illustrative only, never automatic defaults:

| Group / skill | Profile keys | Suggested starting values (owner confirms or changes) |
|---|---|---|
| Startup (`load`, `gesture`) | `maxColdAudioBytes`, `hardColdAudioBytes`, `maxAudioStartMs`, `maxFirstInputHandlerMs`, `hardFirstInputHandlerMs` | `6000000` / `12000000` bytes; `150` ms start; `50` / `100` ms unlock (skip unlock if `no-input-unlock`) |
| Feedback latency (`latency`, optional growth check) | `minLatencySamples`, `maxActionToSoundMs`, `hardActionToSoundMs` | `minLatencySamples: 20` (minimum 20 for p95); `50` ms soft, `100` ms hard on `audioDevice` |
| Music (`music`, `transitions`; skip if `no-music`) | `musicStates`, `maxScheduleErrorMs`, `maxGainJumpDb` | Your state list (for example `["browse", "build"]`); `12` ms schedule error; `2` dB gain error |
| Music ducking (`ducking`, optional growth check) | `minDuckDb` | `5` dB (omit if the game does not duck music) |
| Mix (`mix`) | `minCueSeparationDb`, `hardCueSeparationDb` | `6` dB pass, `0` dB severe floor |
| Loudness (`loudness`, `mixedPeak`) | `targetLufs`, `lufsTolerance`, `minLoudnessWindowS`, `maxTruePeakDb`, `hardTruePeakDb` | `-16` to `-18` LUFS (mobile) or `-23` to `-24` LUFS (console/TV), `+/- 2` LU; `minLoudnessWindowS: 1800` s (30 minutes of representative play per ASWG-R001, or a shorter documented window for a vertical slice); `-1` dBTP soft, `0` dBTP hard |
| Voices (`voices`, `voiceStress`) | `voiceCap`, `hardVoiceCap` | `32` soft / `40` hard (mobile/handheld) or `64` / `80` (desktop/console) |
| Variety (`variety`) | `maxSameCuePerSecond`, `hardSameCuePerSecond`, `maxIdenticalConsecutive` | `6` soft / `12` hard repeats per second; `1` or `2` consecutive identical samples |
| Spatial (`spatial`; skip if `no-spatial-audio`) | `directionChoices`, `minSpatialDirectionLow`, `hardSpatialDirectionLow` | `4` choices (`>= 2`); Wilson lower bound `0.8` soft, `0.55` hard (both strictly above `1 / directionChoices`) |
| Captions (`captions`, `captionEvents`; skip if `no-spoken-lines`) | `maxCaptionOffsetMs` | `80` ms early or late (use `dialogue-draft` from NPC and Lore (14) when present) |
| Lifecycle (`lifecycle`) | `leakSessions` | `10` repeated full play sessions |
| Optional microphone (`micFallback`, opt-in only) | `micFocusLossRule`, `micCalibrationWindowMs`, `micSmoothingAlpha`, `micTriggerMarginDb` | Ask only if the owner enables `optional-microphone-input`: `"stop-all-tracks-immediately"`, `1500` ms, `0.2`, `12` dB above quiet-room floor |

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

- An evidence pack (JSON) built with `engine/build-pack.mjs` from an intake folder (`status: "VALID"`, `gitSha`, `liveSha`, `packId` and `artifacts`; if there is no live deployment yet, use the local commit id for `liveSha` and note that it was a local run). A complete synthetic intake folder (`fixtures/example-intake/`) is included in the repository checkout (not embedded in a skills-only install; run `node engine/build-pack.mjs --groups` in any install to print the required layout). Every metric group names the artifact id it came from. All ten lines require recordings or traces from a running build on the target device and stay U without one.
- Metric groups this engine reads: `load` (trace), `gesture` (trace), `music` (capture), `mix` (capture), `loudness` (capture), `voices` (trace), `spatial` (capture), `variety` (capture), `captions` (trace), `lifecycle` (capture), and optionally `latency`, `micFallback` and `ducking` for the growth checks.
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
- Save the loudness, bus, ducking and caption timing results as a local `audio-mix-report` (for example under `.grokbot-team/artifacts/audio-mix-report/<UTC date>-<label>.json`) for Game Feel (01), Game Trailer and Devlog Director (10) and Access, Input and Localization (21). Use the envelope fields `artifact: "audio-mix-report"`, `version: "1.0.0"`, `producer`, `createdAt`, `synthetic`, optional `build: { gitSha, liveSha }`, and `items` with one object per measured result:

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
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-13-audio-director` and `1.6.4`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
