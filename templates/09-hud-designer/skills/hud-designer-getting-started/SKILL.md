---
name: hud-designer-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first HUD and Game UI Designer grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-09-hud-ui-designer v2.2.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. Set `uiBudgetMs` for your weakest supported device in your game profile (or grade one pack per device when budgets differ).
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# HUD and Game UI Designer: Getting Started

Check whether players can read your game's HUD and operate its controls on each target device, and list first-session friction for the owner.

The short name of this template is HUD Designer (09). It reviews any game's HUD and menus: score, timer, inventory, dialogue, map, health and anything else players must read. "Combat telemetry" (hit direction, damage recaps) is one optional part for games with combat, and "UI skin" means the visual theme of the interface. A browser DOM UI is one adapter among several; engine UI and canvas UI work the same way.

If `engine/lens-kit.mjs`, `engine/lens.mjs`, `engine/team-memory.mjs`, `engine/write-pack.mjs`, `engine/build-pack.mjs` or `fixtures/good-pack.json` are not on disk yet, write all six files byte for byte from the `hud-designer-lens-engine` skill and its parts first (Node 18+, no dependencies).

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: a screenshot of your HUD in a busy moment, taken on your smallest target screen. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Each threshold question below includes a plain suggested starting value that you must confirm or replace; a suggested value is never a default, and any threshold left unset makes its line grade U until you set it.

1. Which game are we reviewing (name, genre, engine and target platforms)?
2. Which build should I grade? I need two ids, and they can be the same: the commit (`gitSha`; in the game's folder, `git rev-parse HEAD` prints it) and the build players actually run (`liveSha`). No deployment yet: use the commit for both and I add a note saying so. No git: pick a short label such as `mygame-0.3-local` for both, and I note that it is a label, not a commit. Capture and trace lines still need a running build; a local one is fine.
3. Where will the evidence come from: a CI run, a test harness or a manual capture?
4. Which screens or moments must always be readable, for example planning, dialogue, inventory, map, results or busiest play? (`states`)
5. Which screen sizes and orientations do you support, for example `desktop-1280`, `phone-portrait` and `phone-landscape`? (`viewports`)
6. Does the game run in one orientation and aspect ratio only? If yes, approve the `fixed-orientation` profile so `responsive-behaviour:2` reads N/A.
7. Does any supported device use touch? If no device uses touch, approve `no-touch` (`operability:2` reads N/A).
8. If devices use touch, is every supported device touch only with no keyboard or gamepad navigation? If yes, approve `touch-only` (`operability:1` reads N/A). Pick at most one of `no-touch` and `touch-only` for a playable game.
9. If keyboard or gamepad navigation is supported, which non-touch navigation inputs should `operability:1` test, for example `keyboard` and `pad`? (`navInputs`)
10. On which viewports do those non-touch navigation inputs apply, for example `desktop-1280`? (`navViewports`)
11. Which HUD actions must every navigation input in `navInputs` reach on `navViewports`, for example `select` and `dismiss`? (`hudControls`)
12. Does the game have any player-facing text? If none at all, approve `no-text` (`information-priority:2`, `responsive-behaviour:1` and `measured-ui-cost:2` read N/A).
13. If the game has player-facing text, will it ship in more than one language? If one language only, approve `single-language` (`measured-ui-cost:2` reads N/A).
14. Which size unit will you measure text and touch targets in: `dp`, `pt`, or `px`? (`sizeUnit`; the engine requires one of these three units on `operability:2` and `responsive-behaviour:1`)
15. What reference height in pixels pairs with that size unit, for example `720` or `1080`? (`referenceHeightPx`)
16. If `no-text` is not active, what is the smallest rendered font size (em box in your `sizeUnit`, not cap height) you accept? Suggested starting value to confirm: `14` dp at 720p (or `16` dp for TV/couch play). (`minTextSize`)
17. If `no-touch` is not active, what is the smallest touch target (shortest hit-box dimension in your `sizeUnit`) you accept? Suggested starting value to confirm: `44` pt on iOS or `48` dp on Android. (`minTouchTarget`)
18. If `no-touch` is not active, what minimum edge-to-edge gap between adjacent touch hit boxes (in your `sizeUnit`, where 0 means touching edges and negative means overlapping) do you require? Suggested starting value to confirm: `8` dp or `8` pt. (`minTouchSpacing`)
19. Which HUD element types will you audit in every state for contrast? Suggested starting value to confirm: `["text", "graphic", "focus"]` (or `["text", "graphic"]` for `touch-only`). (`contrastElements`)
20. What minimum WCAG contrast ratio must normal text reach in `contrast.pairs` and text rows of `elementContrast`? Suggested starting value to confirm: `4.5`. (`minContrast` and text rows in `cases.elementContrast[].minimum`)
21. What minimum WCAG contrast ratio must non-text UI graphics and focus indicators reach in `elementContrast`? Suggested starting value to confirm: `3.0`. (non-text rows in `cases.elementContrast[].minimum`)
22. Which HUD palette should I check for colour blindness under simulated protan, deutan and tritan views? (`cvd.paletteA`)
23. Do you also ship a second or alternate HUD theme to check beside the grade in `secondary-palette-cvd`? (`cvd.paletteB`, optional)
24. How different must colours within each palette stay under simulated colour blindness (CIE76 deltaE, larger means more separation)? Suggested starting value to confirm: `12`. (`minCvdDeltaE`)
25. Which weakest supported device will the UI frame trace and captures run on?
26. Which busy-moment scene or sequence on that device will produce the UI frame trace?
27. How many milliseconds of UI pass production time per frame at **p95** (95th percentile: 95 percent of sampled frames finish at or under this time) may the HUD use on that weakest supported device? Suggested starting value to confirm: `2` ms for a 60 fps build. (`uiBudgetMs`; never mix fast and slow devices in one `uiCost.uiMs` array)
28. What is the minimum number of frames from one busy-moment trace needed before UI p95 counts as measured? Suggested starting value to confirm: `20` frames. (`minUiFrames`; fewer frames leave `measured-ui-cost:1` U)
29. How much of the screen may the HUD cover at the busiest moment, in percent? Suggested starting value to confirm: `20`. (`maxHudCoverPct`)
30. In a 2-second timed glance test, what share of fresh reviewers must name your must-read HUD items first? Suggested starting value to confirm: `0.85`. (`minGlancePassRate`)
31. If `single-language` and `no-text` are not active, what pseudo-localized text expansion factor must layouts survive? Suggested starting value to confirm: `1.4` (40 percent longer). (`pseudoLocExpansion`)
32. Who reviews the local finding drafts?

Write the answers into the game profile (`pack.profile`, stored in the intake folder's `profile.json` file when building a real pack with `engine/build-pack.mjs`), using the profile in `fixtures/good-pack.json` as the shape. Its numbers and its generic placeholder state names (`busiest-moment`, `fail-state`, `inventory`, `results`) are synthetic examples, never defaults. The engine compares `minTextSize`, `minTouchTarget` and `minTouchSpacing` as plain numbers in your declared `sizeUnit`. Read every profile you picked back to the owner and, once they approve, set them before scoring, for example `"rubricProfile": ["no-touch", "single-language"]`.

### Lines that may not apply to your game

Five lines have an approved profile in `RUBRIC.json`. With the owner's approval, set the profile in `pack.profile.rubricProfile`; each N/A line reads N/A (not U, not a defect), its partner line takes the pillar's 20 points, and the verdict can reach PASS:

| Profile | Use when the game has | Lines that read N/A | Example |
|---|---|---|---|
| `no-touch` | No supported device that uses touch | `operability:2` (`touch` can be left out) | A desktop or console game |
| `touch-only` | Touch on every supported device, with no keyboard or gamepad navigation | `operability:1` (`focus` can be left out) | A phone-only game |
| `fixed-orientation` | One orientation and aspect ratio only | `responsive-behaviour:2` (`orientation` can be left out) | A game shipped in landscape only |
| `single-language` | One language at release | `measured-ui-cost:2` (`expansion` can be left out; UI frame cost takes 20 points) | A game with no translation planned |
| `no-text` | No player-facing text at all | `information-priority:2`, `responsive-behaviour:1`, `measured-ui-cost:2` (`strings`, `text` and `expansion` can be left out) | An icon-only or wordless game |

For a playable game, pick at most one of `no-touch` and `touch-only`. Note that the shared engine accepts combining both (it treats the whole Operability pillar as N/A and redistributes its 20 points across the remaining pillars), so confirm with the owner before scoring that both were not selected by mistake. When more locales enter scope, drop `single-language` and test text expansion.

If you do not ship on phones, put your smallest supported screen (a handheld or the smallest window) in `text.minSizeSmallViewport` and name that screen in the profile notes. The line id `readable-combat-states` covers readable game states in any genre.

Before grading a real pack, check that its build and profile match what the owner chose. Record any capture or run that could not happen as NOT_RUN. Use the sample populations (the arrays or case counts each line needs) listed by `node engine/lens.mjs --meta`.

## 2. What you provide

- An intake folder built into an evidence pack with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>` (run `node engine/build-pack.mjs --groups` to list the intake files; in a full repository clone, `fixtures/example-intake/` shows a complete synthetic intake layout, though it is not embedded in a skills-only install). The resulting pack carries `status: "VALID"`, `gitSha` (the source commit), `liveSha` (the running build id), `packId`, `artifacts`, and the stamped `producerReceipt`. Every capture or trace metric group must name a real file from `captures/` or `traces/` in its `"artifact"` field.
- Metric groups this engine reads: `priority` (capture), `strings` (static), `contrast` (capture), `cvd` (capture: colour vision deficiency, that is colour blindness; `paletteA` is scored and optional `paletteB` feeds `secondary-palette-cvd`), `focus` (capture), `touch` (capture), `text` (capture), `orientation` (capture), `uiCost` (trace), `expansion` (capture), plus optional growth checks `hudChrome`, `hierarchy` (timed glance test) and `retryInput` (growth checks accept any artifact kind, such as a `capture` screenshot or the default `static` group file shown by `--groups`).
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
- Keep the screenshots and UI traces you used, per device and state, as a local `hud-capture-set` (for example under `.grokbot-team/artifacts/hud-capture-set/<pack id>/`) for Access, Input and Localization (21).
- Rubric lines: information-priority:1, information-priority:2, readable-combat-states:1, readable-combat-states:2, operability:1, operability:2, responsive-behaviour:1, responsive-behaviour:2, measured-ui-cost:1, measured-ui-cost:2.

## 5. Skills in this template

- `live-hud-updates-and-cost`: Keep HUD elements that change often (score, timer, health, resources, lap time) readable during the busiest moment, and measure what updating them costs on your weakest supported device, in any engine.
- `event-cues-and-recaps`: Show players what just happened and where: a direction cue for an off-screen event, or a short recap after a fail, a turn or a choice. Combat cues such as hit direction are one optional case.
- `wcag-luminance-and-ui-frame-gate`: Measure text and icon contrast (the WCAG contrast ratio), colour-blind palette separation, touch target bounds and UI frame production cost from real gameplay captures.
- `localization-and-layout-check`: Audit the player-facing string inventory, pseudo-localized text expansion, rendered text sizes, orientations, safe areas and keyboard or gamepad focus (`actionBounds`) across supported screens.
- `first-30s-onboarding-and-friction-killer`: Observe a new player's first task, run a timed HUD glance test and list first-session friction where discovery, controls or feedback interrupt progress.
- `hud-designer-lens-engine`: the engine source and how to run it.

## Blockers to tell the owner about

- Contrast and colour-blindness (CVD) inputs must come from captures of your build; the worked example is synthetic.

Set the contrast target for each essential UI element and the text expansion factor. Plan the first screenshot of the final rendered screen, the input sequence and the matching UI frame trace on each supported device. If Game Feel (01) left a local `feel-findings` file, read it first: it lists actions whose feedback was late or missing on screen.

Before capture, agree on the case IDs and expected values in `profile.cases` (for example one case per element and state, and one `actionBounds` case per combination of `hudControls`, `navInputs` and `navViewports`). Run `node engine/lens.mjs --meta` for the required row fields and comparisons. Record one case-receipt row per approved case in `case-receipts.json` (copied into `pack.receipts` by the producer, separate from the pack-level `producerReceipt`), including its id, liveSha and artifact ID. A skipped or stale case leaves its line U. The bundled rows and budgets are synthetic.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `feel-findings` (optional, ^1.0.0) | 01 Game Feel | `.grokbot-team/artifacts/feel-findings/` | Continue: review the HUD cues for the main actions yourself and write "ASSUMPTION: no feel-findings available" in the report. |
| `atlas-manifest` (optional, ^1.0.0) | 17 Sprites | `.grokbot-team/artifacts/atlas-manifest/` | Continue without it. Start the report with "ASSUMPTION: no atlas-manifest available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `loop-report` (optional, ^1.0.0) | 05 Game Loop | `.grokbot-team/artifacts/loop-report/` | Continue without it. Start the report with "ASSUMPTION: no loop-report available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `hud-capture-set` 1.0.0 | JSON manifest plus lossless PNG screenshots and UI traces | `.grokbot-team/artifacts/hud-capture-set/` | 01 Game Feel, 02 Playtest, 10 Trailer, 11 Environment, 19 Store Page, 21 Access, 30 Clipmaker |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-09-hud-ui-designer` and `2.3.3`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
