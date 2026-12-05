---
name: game-vibes-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first Game Feel Director grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-01-game-feel v3.0.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Feel Director: Getting Started

Measure how quickly a game responds to input and how clearly its camera, sound and visuals communicate each action.

Game Feel Director (short name: Game Feel (01), folder `01-game-feel`; the `game-vibes-*` skill filenames stay unchanged for backwards compatibility) measures *game feel*: how fast and how clearly the game answers what the player does. It works with any engine, and with any genre where the player does something and the game answers. Some lines need a feature (aiming, off-screen hazards, online prediction, held input, a ready-again cue, motion effects). The questions below ask about each one, and a line the game cannot fill is reported as not applicable or unmeasured, never guessed.

If `engine/lens-kit.mjs`, `engine/lens.mjs`, `engine/team-memory.mjs`, `engine/write-pack.mjs`, `engine/build-pack.mjs` or `fixtures/good-pack.json` are not on disk yet, write all six files byte for byte from the `game-vibes-lens-engine` skill and its parts first (Node 18+, no dependencies).

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: a 20 to 30 second clip of your core action (a jump, shot, hit or turn) or a link to a playable build, plus the device it runs on. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Each threshold question below includes a plain suggested starting value that you must confirm or replace; a suggested value is never a default, and any threshold left unset makes its line grade U until you set it.

1. Which game are we reviewing (name, genre, engine and platforms), and where is its project: a folder on this computer, or somewhere I cannot reach?
2. Which build should I grade? I need two ids, and they can be the same: the commit (`gitSha`; in the game's folder, `git rev-parse HEAD` prints it) and the build players actually run (`liveSha`). No deployment yet: use the commit for both and I add a note saying so. No git: pick a short label such as `mygame-0.3-local` for both, and I note that it is a label, not a commit. Captures and replays still need a running build; a local one is fine.
3. How will you capture evidence: by hand (a screen recording or the game's own log), with a test script, or in CI (an automated build that runs your tests)? By hand is fine to start.
4. Which two or three actions do players use most (for example jump, tile swap, confirm move, brake, dialogue choice)?
5. What is the first confirmation cue that shows each of those actions worked (visual change, sound or short vibration)?
6. Which test scene or level will the latency, feedback and replay captures run in?
7. Which input devices will you actually capture on this build (for example `mouse`, `touch`, `pad`)? List only devices you can capture in your harness or on real hardware, because listing an uncapturable device leaves `response:1`, `readable-feedback:1` and `control-intent:1` unmeasured. (`inputDevices`)
8. Which screen sizes or viewports should I check, for example `desktop` and `phone`? (`viewports`)
9. What is the maximum **p95** (95th percentile: 95 percent of samples finish at or under this time) end-to-end input-to-response latency (in milliseconds) for each device you listed? Suggested starting values to confirm: `85` ms for wired mouse/keyboard, `100` ms for gamepad, `115` ms for touch. (Stored per case in `profile.cases.deviceLatency[].maxP95Ms`)
10. How many repeat runs per device will you capture? Suggested starting value to confirm: `3` (`["run-0", "run-1", "run-2"]`). (`latencyRunIds`)
11. How many latency samples per run should count as a valid p95? Suggested starting value to confirm: `20` (so p95 is not just the single worst sample). (`minLatencySamples`)
12. Once an action takes effect in the simulation, how soon must the first confirmation cue appear (in milliseconds, measured from action-takes-effect to first cue, separate from end-to-end input latency)? Suggested starting value to confirm: `50` ms. (`feedbackCueMaxMs`)
13. How many of your devices in `inputDevices` must deliver a second (audio or haptic) confirmation cue alongside the visual cue? Suggested starting value to confirm: every device in `inputDevices`, or `0` for an explicitly visual-only or muted-by-default build with no haptics. (`secondCueMinDevices`)
14. Does your game have buffered or held input actions (such as jump buffering or hold to accelerate)? If not, approve `no-held-input` so `response:2` reads N/A.
15. If `no-held-input` is not active, how much may held-input cadence drift across controls or modes (in percent)? Suggested starting value to confirm: `5`. (`heldInputMaxDeltaPct`)
16. Does anything in the game enter a cooldown or become ready again (ability recharge, turn start, crop ready)? If not, approve `no-ready-cue` so `readable-feedback:2` reads N/A.
17. Which tasks should every control in `inputDevices` complete? (`journeyTasks`)
18. Does your game have aimed, selected or steered input toward a target? If not, approve `no-aiming` so `control-intent:2` reads N/A.
19. If `no-aiming` is not active, which devices are evaluated for targeting outcomes (for example `["touch", "pad"]` for assisted controls, or `["mouse"]` if only raw mouse aiming with zero assist is used)? (`targetingDevices`)
20. If `no-aiming` is not active, which unit measures targeting error: `deg` (directional aiming), `px` or `dp` or `pt` (cursor or tap offset), `tiles` (grid selection) or `pct`? (`targetingErrorUnit`)
21. If `no-aiming` is not active, what maximum p95 targeting error is acceptable in that unit? Suggested starting value to confirm: `2` deg for directional aiming (or `4` px / `0` tiles for cursor or tile selection). (`targetingErrorP95Max`)
22. If `no-aiming` is not active, how close must the measured target-acquisition or hit rates (`targeting.hitRates`, 0 to 1) stay across `targetingDevices`? Suggested starting value to confirm: `0.05` (5 percentage points; with one device and zero assist, spread is 0 and still passes when documented). (`assistParityTolerance`)
23. Can anything hurt the player or make them fail from off screen or near its edge? If not, approve `no-hazards` so `camera-comfort:1` reads N/A. (Off-screen hazards with a prior on-screen or audio warning cue do not count as unwarned.)
24. If `no-hazards` is not active, what minimum share of edge hazards must stay visible (0 to 1)? Suggested starting value to confirm: `0.95`. (`edgeHazardVisibleMin`)
25. Does your game have motion effects (screen shake, flash or camera zoom)? If not, approve `no-motion-fx` so `camera-comfort:2` reads N/A.
26. If `no-motion-fx` is not active, which reductions does your settings screen promise (for example `shake`, `flash`, `zoom`)?
27. If `no-motion-fx` is not active, how many pixels of camera shake are allowed when reduced motion is on? Suggested starting value to confirm: `0` px. (`reducedMotionShakeMaxPx`)
28. Is the game online with client prediction, or offline only? If offline only, approve `offline-only` so `parity:1` (predicted/online parity) reads N/A while `parity:2` takes 20 points and still scores offline FX-to-simulation timing parity (`style.offlineWithFx == style.offlineNoFx`).
29. Which style effects are in the game on purpose (your written design contract for `parity:2`, such as `hitstop-3f`, `impact-flash`, `coyote-time`, or `["none"]` when zero style effects are contracted)?
30. Which of those contracted effects intentionally alter simulation time (like gameplay hitstop) so they stay ON in both traces of a paired replay?
31. Who reviews the local finding drafts?

Write the answers into the game profile (`pack.profile`, stored in the intake folder's `profile.json` file when building a real pack with `engine/build-pack.mjs`), using the profile in `fixtures/good-pack.json` as the shape. Its numbers are synthetic examples, never defaults. Read the profiles you picked back to the owner and, once they approve, set them before scoring, for example `"rubricProfile": ["no-aiming", "offline-only"]`.

### Lines that may not apply to your game

Six lines have an approved profile in `RUBRIC.json`. With the owner's approval, set the profile in `pack.profile.rubricProfile`; that line then reads N/A (not U, not a defect), its partner line takes the pillar's 20 points (or if both lines of a pillar are N/A, that pillar's 20 points are shared proportionally across the remaining lines), and the verdict can reach PASS:

| Profile | Use when the game has | Line that reads N/A | Example genres |
|---|---|---|---|
| `no-aiming` | No aimed, selected or steered input | `control-intent:2` (`targeting` can be left out) | Rhythm, idle and some narrative games |
| `no-hazards` | Nothing that can hurt the player or make them fail from off screen | `camera-comfort:1` (`camera` can be left out) | Calm puzzle, narrative and life sims |
| `offline-only` | No online or predicted simulation path | `parity:1` (`simTiming` can be left out; `parity:2` takes 20 points and still scores offline FX parity) | Single-player offline games |
| `no-held-input` | No buffered or held input actions | `response:2` (`heldInput` can be left out) | Turn-based and click-only narrative games |
| `no-ready-cue` | Nothing that enters a cooldown or becomes ready again | `readable-feedback:2` (`readyCue` can be left out) | Pure puzzle or narrative games |
| `no-motion-fx` | No screen shake, flash or camera zoom effects | `camera-comfort:2` (`reducedMotion` can be left out) | Static-camera puzzle or card games |

If a game has motion effects but no reduced-motion setting, do not select `no-motion-fx`; leave `camera-comfort:2` unmeasured (U) and raise it as a note for the owner and for Access, Input and Localization (21).

Before grading a real pack, check that its build and profile match what the owner chose. Record any capture or run that could not happen as NOT_RUN. Use the sample populations (the arrays or case counts each line needs) listed by `node engine/lens.mjs --meta`.

## 2. What you provide

- An intake folder built into an evidence pack with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>` (run `node engine/build-pack.mjs --groups` to list the intake files; in a full repository clone, `fixtures/example-intake/` shows a complete synthetic intake layout, though it is not embedded in a skills-only install). The resulting pack carries `status: "VALID"`, `gitSha`, `liveSha`, `packId`, `artifacts`, and the stamped `producerReceipt`. Every capture or trace metric group must name a real file from `captures/` or `traces/` in its `"artifact"` field.
- Metric groups this engine reads: `latency` (capture), `heldInput` (capture), `hitFeedback` (capture), `readyCue` (trace), `tasks` (capture), `targeting` (capture), `camera` (capture), `reducedMotion` (capture), `simTiming` (trace), `style` (capture).
- Game profile thresholds in `pack.profile` (written in the intake folder's `profile.json`). A missing threshold makes its line U, never a default.
- Anything you cannot capture yet stays out of the pack. It grades U (UNMEASURED), which is honest and costs no false defect.

## 3. Run the first grade

```
node engine/lens.mjs fixtures/good-pack.json                 # worked example, synthetic, not a measurement
node engine/build-pack.mjs <intake-folder> --out <pack-dir>  # build and stamp a real pack (--groups lists files)
node engine/lens.mjs <pack-dir>/pack.json                    # grade your build from its pack folder
node engine/lens.mjs --meta                                  # rubric lines, weights and what each reads
node engine/lens.mjs --fixtures fixtures/good-pack.json      # negative and missing-input self-test
```

Read the record: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, then each line's `level` and `findings`, then `checks` (growth checks reported beside the grade) and `tickets` (deduplicated candidates).

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence. Say how much of the rubric was measured.
- List U lines as "not measured yet" with the capture that would measure them. Never call them defects. For a line that does not apply to this game, say so instead.
- One local ticket draft per measured finding, with the pack id and artifact ids. Label any synthetic pack as synthetic.
- Findings about a HUD element or a sound also go in a local `feel-findings` file for HUD Designer (09) and Audio Director (13).
- Rubric lines: response:1, response:2, readable-feedback:1, readable-feedback:2, control-intent:1, control-intent:2, camera-comfort:1, camera-comfort:2, parity:1, parity:2.

## 5. Skills in this template

- `game-feel-audit`: Measure how fast and how clearly the game answers the actions players use most, in any genre and any engine, and gather the evidence for each Game Feel rubric line.
- `ship-juice-module`: Add visual, audio or haptic feedback (often called juice) to an action without changing input handling or game timing, behind a switch that is off by default.
- `before-after-feel-proof`: Compare the same player action before and after a feedback change and record both timing and perception.
- `assist-and-forgiveness-check`: Check that aim assist, ledge grabs, snap-to-tile and other input help land where the player meant, the same way on every supported control. Use only when your game has such help.
- `game-vibes-lens-engine`: the engine source and how to run it.

## Blockers to tell the owner about

- Latency and targeting evidence needs captures from the supported input devices; the shipped fixture is synthetic.

Before capture, agree on the case IDs and expected values in `profile.cases` (for example one case per device and run). Run `node engine/lens.mjs --meta` for the required row fields and comparisons. Record one case-receipt row per approved case in `case-receipts.json` (copied into `pack.receipts` by the producer, separate from the pack-level `producerReceipt`), including its id, liveSha and artifact ID. A skipped or stale case leaves its line U. The bundled rows and budgets are synthetic.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `hud-capture-set` (optional, ^1.0.0) | 09 HUD | `.grokbot-team/artifacts/hud-capture-set/` | Continue: capture the HUD side of each action yourself, or leave the HUD cue checks unmeasured, and write "ASSUMPTION: no hud-capture-set available" in the report. |
| `audio-mix-report` (optional, ^1.0.0) | 13 Audio | `.grokbot-team/artifacts/audio-mix-report/` | Continue without it. Start the report with "ASSUMPTION: no audio-mix-report available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `atlas-manifest` (optional, ^1.0.0) | 17 Sprites | `.grokbot-team/artifacts/atlas-manifest/` | Continue without it. Start the report with "ASSUMPTION: no atlas-manifest available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `loop-report` (optional, ^1.0.0) | 05 Game Loop | `.grokbot-team/artifacts/loop-report/` | Continue without it. Start the report with "ASSUMPTION: no loop-report available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `feel-findings` 1.0.0 | JSON | `.grokbot-team/artifacts/feel-findings/` | 02 Playtest, 05 Game Loop, 09 HUD, 13 Audio, 17 Sprites |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-01-game-feel` and `3.1.3`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
