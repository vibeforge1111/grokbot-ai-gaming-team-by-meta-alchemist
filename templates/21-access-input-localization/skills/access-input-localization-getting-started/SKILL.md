---
name: access-input-localization-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first Game Accessibility, Controls and Localization QA grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-21-access-input-localization v1.6.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. A line that does not apply to your game is marked not applicable only through an approved rubric profile.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> - A measured release blocker sets the grade to 0 and the verdict to BLOCKED, whatever the other lines score.

Created by @meta_alchemist (https://x.com/meta_alchemist).

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Accessibility, Controls and Localization QA: Getting Started

Check whether players can navigate, read and control your game with every supported controller, keyboard, touch screen, language and accessibility setting. This works for any genre: a puzzle game, a platformer, a strategy game, a racing game or a story game all have menus, text, sounds and controls to check.

If `engine/lens.mjs`, `engine/lens-kit.mjs`, `engine/team-memory.mjs`, `engine/write-pack.mjs`, `engine/build-pack.mjs` or `fixtures/good-pack.json` are not on disk yet, write all six byte for byte from the `access-input-localization-lens-engine` skill and its parts first (Node 18+, no dependencies).

## Words used here

- **Evidence pack:** one JSON file with the measurements for one build. The engine grades it.
- **Game profile (`pack.profile`):** the owner's settings: devices, required tasks and limits. Thresholds live here, never in the engine.
- **Journey task:** something every player must be able to do, such as open the pause menu or finish a level.
- **Approved profile:** a rubric variant the owner chooses on purpose. This template has four: `single-language` (one language), `single-input` (one input method), `no-information-sound` (no sound carries gameplay information) and `no-motion-effects` (no camera shake, pans, zooms or motion effects). Any combination can be selected.
- **Release blocker:** a measured problem that stops release whatever the score. Here: flashing above the safety limit.
- **Case and receipt:** a case is one item the owner approved for checking, listed in `profile.cases`. A receipt is the matching row under `receipts` that records what was run, on which build, and what happened.
- **U (UNMEASURED), N/A and NOT_RUN:** U means no evidence yet (0 points, not a defect). N/A means the approved profile leaves the line out. NOT_RUN means a test was planned but did not run.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: a screenshot of your settings menu, plus the inputs and languages you support. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Suggested starting values below are illustrative suggestions the owner confirms; never treat them as silent defaults.

1. "Which game are we working on (name, genre and platforms)?"
   Then ask: "Which build should I check first (`gitSha` and `liveSha`)? If there is no live deployment yet, use the commit id for both and say so in a note."
   Then ask: "Where will the evidence come from: a CI run or a manual capture?"
2. "Which input devices will you capture for this build? List only devices you will actually capture (for example `gamepad`, `touch`, `keyboard-mouse`); any listed device left uncaptured leaves its lines U." Store the answer as `devices`.
3. "Does your game support only one input method, so there is nothing to remap or switch?" If so, we use the `single-input` profile once the owner approves it: `input:2` (remapping, prompts and device switching) reads N/A and `input:1` is worth 20 points. Leave `remap` and `receipts.navigationRecovery` out of the pack.
4. "Which tasks must every player be able to finish with each of those inputs? Think of the path from starting the game to playing and back: the title screen, settings, the pause menu, one core play task and saving or seeing results." Store the answer as `journeyTasks`. The worked example's `title-screen`, `core-play`, `results` and `play-again` come from one synthetic online game; use your own task names.
   If `single-input` is not approved, then ask: "For each supported device in `devices`, which devices support remapping and disconnect recovery (`pass`) versus built-in inputs that do not (`na`, for example a touch screen)?" Store every `device` x `journeyTasks` case with `expectRemapped` and `expectRecovered` in `profile.cases.navigationRecovery`.
5. "What is the smallest text size you will accept, in pixels on your smallest supported viewport? (Suggested starting values to confirm: 12 to 16 px for phone or desktop UI, 26 to 28 px at 1080p for TV or console 10-foot UI.)" Store the answer as `minTextPx`.
   Then ask: "What is the lowest contrast ratio you will accept for normal/body text? (Suggested starting value to confirm: `4.5`.)" Store the answer as `minContrast`.
   Then ask: "What is the lowest contrast ratio you will accept for large headings (18pt or 14pt bold and above)? (Suggested starting value to confirm: `3.0`.)" Store the answer as `minContrastLarge`.
6. "How different must two colours that carry meaning stay for players with colour-vision differences? This is a colour difference score called delta E (suggested starting value to confirm: `12`)." Store the answer as `minCvdDeltaE`.
7. "Which flash safety limit do you follow for general luminance flashes? (Suggested starting value to confirm: `3` flashes per second, from WCAG 2.3.1 / broadcast guidelines; take the number from the guideline you follow.)" Store the answer as `maxFlashesPerSecond`.
   Then ask: "Which limit do you follow for saturated-red flashes per second? (Suggested starting value to confirm: `3` flashes per second, from WCAG 2.3.1.)" Store the answer as `maxRedFlashesPerSecond`. Tell the owner that exceeding either limit (or the luminance series captured at `fps`) blocks release under every profile.
8. "Does any sound carry information the player needs (warnings, speech, off-screen cues)?" If no, we use the `no-information-sound` profile once the owner approves it (`captions-and-assistive-info:1` reads N/A and `captions-and-assistive-info:2` is worth 20 points).
   If yes, then ask: "Which required sound cues and expected caption texts must we verify event by event?" Store each `{ id, event, caption }` case in `profile.cases.cueMatches`.
   Then ask: "How late may a caption appear after its sound, in milliseconds? (Suggested starting value to confirm: `80` ms.)" Store the answer as `maxCaptionOffsetMs`.
   Then ask: "What is the smallest caption text height you will accept, in pixels? (Suggested starting value to confirm: `14` px for desktop/phone, `28` px for 10-foot TV.)" Store the answer as `minCaptionPx`.
9. "Which menus (for example `pause`, `settings`) must we test with every supported input?" Store the menu list as `menus` and the device pairs in `profile.cases.menuChecks`.
   Then ask: "Which error states (for example `save-failed`, `connection-lost`) must we check for clear 'what happened' and 'what to do next' messages?" Store the cases in `profile.cases.errorChecks`. (Ask this even when `no-information-sound` is approved, because menus and error messages still count.)
10. "Does the game have camera shake, pans, zooms or other intense motion effects?" If no, we use the `no-motion-effects` profile once the owner approves it (`motion-and-flash-comfort:1` reads N/A; flash safety still applies and blocks release).
    If yes, then ask: "Which motion scenes should the reduced-motion setting calm?" Store the answer as `motionScenarios` (listing scenarios with `promisedReductions: 0` and no `motionPairs` receipts leaves `motion-and-flash-comfort:1` at U with a measured level-2 finding and candidate ticket, or level 2 directly when `motionPairs` receipts exist).
    Then ask: "For each motion scenario in `motionScenarios`, what is the highest reduced amplitude (`maxAmplitude`) you will accept in paired captures? (Suggested starting value to confirm: `1.0` in the scenario's measurement units, strictly below `normalAmplitude`.)" Store each in `profile.cases.motionPairs`.
11. "Which disposable hard-coded string case id will we use to test the build guard against new unlocalized text? (Suggested starting value to confirm: one case such as `disposable-control`.)" Store in `profile.cases.stringGuard`. (Ask this even for single-language games, because the string inventory and guard still apply.)
12. "Will this release ship in one language, or in more than one?" If one, we use the `single-language` profile once the owner approves it; record who approved it, the build and the reason. Under it the locale tests line is N/A and the string inventory line is worth 20 points.
    If more than one, then ask: "Which languages (including `pseudo` and any RTL languages such as `ar` or `he`) will we capture?" Store as `reviewLocales`.
    Then ask: "Which viewports will we capture for each locale (for example `wide`, `compact`)?" Store as `localeViewports`.
    Then ask: "What pseudo-locale expansion ratio should we require on `pseudo` cases (suggested starting value to confirm: `0.35`, meaning 35% longer text)?" Store as `minExpansion` on each `pseudo` case in `profile.cases.localeCaptures` (and `0` on non-pseudo cases).
13. "Who should review my local finding drafts before anything is filed?"

Read the profiles you picked back to the owner and, once they approve, set them before scoring, for example `"rubricProfile": ["single-language", "single-input"]` in `pack.profile`. An N/A line is not U and not a defect, and the verdict can reach PASS.

Before grading a real pack, check that its build and profile match what the owner chose. Record unavailable capture or execution as NOT_RUN. Use the populations (the sets of measured cases) listed by `--meta`.

## 2. What you provide

- Build real packs from an intake folder with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. A hand-made real pack without a producer receipt grades INVALID. Run `node engine/build-pack.mjs --groups` to list every metric group, field, population, threshold and receipt. When you have the repo folder on disk, you can try the full intake flow on `fixtures/example-intake/`; on a chat-only skills install, use `node engine/build-pack.mjs --groups` and `fixtures/good-pack.json` as your field reference.
- Put `profile.json` (with `gitSha`, `liveSha` and confirmed thresholds), one `<group>.json` per metric group, `case-receipts.json` (for `navigationRecovery`, `cueMatches`, `menuChecks`, `errorChecks`, `motionPairs`, `stringGuard`, `localeCaptures`), and your evidence files under `captures/`, `traces/`, `static/` or `config/` in the intake folder.
- Profile values in `pack.profile`. A missing threshold makes its line U, never a default.
- Anything you cannot capture yet stays out of the pack. It grades U (UNMEASURED), which is honest and costs no false defect.

Metric groups this engine reads, and the skill that fills each one:

| Group | Evidence type | Skill |
|---|---|---|
| `journey`, `remap` | capture | `input-navigation-and-device-switch-audit` |
| `text`, `colour`, `menus` | capture | `readability-and-caption-evidence` |
| `captions` | trace | `readability-and-caption-evidence` |
| `motion`, `flash` | capture | `motion-flash-comfort-check` |
| `strings` | static | `string-inventory-and-pseudo-locale` |
| `locale` | capture (default profile only) | `string-inventory-and-pseudo-locale` |

If part of a line does not exist in your game, never record it as passed. A game with one input method uses the `single-input` profile, so `input:2` reads N/A. For multi-input games that include touch, set `expectRemapped: "na"` and `expectRecovered: "na"` on touch cases in `profile.cases.navigationRecovery` while testing `focusRestored` honestly. A touch-only game still measures its menus, with touch (`captions-and-assistive-info:2` checks the inputs you support, not a fixed list). For anything no profile covers, leave that group out so the line stays U, and write the reason next to the profile approval.

## 3. Run the first grade

```
node engine/lens.mjs fixtures/good-pack.json                  # worked example, synthetic, not a measurement
node engine/build-pack.mjs fixtures/example-intake --out /tmp/pack-21 && node engine/lens.mjs /tmp/pack-21/pack.json  # synthetic intake walkthrough (repo folder)
node engine/build-pack.mjs <intake-folder> --out pack-dir     # assemble your real pack and producer receipt
node engine/lens.mjs pack-dir/pack.json                       # grade your build
node engine/lens.mjs --meta                                   # rubric lines, weights and what each reads
node engine/lens.mjs --fixtures fixtures/good-pack.json       # negative and missing-input self-test
```

Read the record: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, then each line's `level` and `findings`, then `blocking` and `unmeasuredBlockers` (the flash release blocker), then `tickets` (candidate ticket drafts, already deduplicated).

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence. Say how much of the rubric was measured.
- If the verdict is BLOCKED, say so first and name the capture that shows the flashing.
- List U lines as "not measured yet" with the capture that would measure them. Never call them defects. List N/A lines as "not applicable under the approved profile" and name it (`single-language`, `single-input`, `no-information-sound`, `no-motion-effects`).
- One local ticket draft per measured finding, with the pack id and artifact ids. Label any synthetic pack as synthetic.
- When working with other templates, save a local `access-report` JSON under `.grokbot-team/artifacts/access-report/<UTC-date>-access-report.json` matching `spec/artifacts/access-report.schema.json` (envelope with `artifact: "access-report"`, `version: "1.0.0"`, `producer`, `createdAt`, `synthetic`, and `items[]` of `{ area, finding, blocker }`, where `area` is one of the five schema enum values `"input"`, `"readability"`, `"motion"`, `"captions"` or `"locale"`, `finding` is the plain-English observation, and `blocker` is true for release blockers such as flash-safety violations).
- Rubric lines: input:1, input:2, readability:1, readability:2, captions-and-assistive-info:1, captions-and-assistive-info:2, motion-and-flash-comfort:1, motion-and-flash-comfort:2, localization-readiness:1, localization-readiness:2.

## 5. Skills in this template

- `input-navigation-and-device-switch-audit`: Use when checking that players can finish the game's required tasks with every supported input (for example touch, gamepad, or keyboard and mouse), and that remapping, button prompts, controller disconnects and menu focus all recover. Feeds `input:1` and `input:2`.
- `readability-and-caption-evidence`: Use when measuring text size and contrast over real game scenes, checking that meaning survives without colour, matching every required sound to an on-time caption, and checking that menus and error messages are usable. Feeds `readability:1`, `readability:2`, `captions-and-assistive-info:1` and `captions-and-assistive-info:2`.
- `motion-flash-comfort-check`: Use when checking reduced motion, camera shake, flash safety (a release blocker) and hold or toggle alternatives with paired captures from the evidence pack. Feeds `motion-and-flash-comfort:1` and `motion-and-flash-comfort:2`.
- `string-inventory-and-pseudo-locale`: Use when building the inventory of every player-facing string and the build guard against new hard-coded text (this applies to single-language games too), and, once a second language is planned, running pseudo-locale and supported-locale captures for truncation, missing glyphs and layout. Feeds `localization-readiness:1` and `localization-readiness:2`.
- `draft-ledger-ticket`: Use when turning a confirmed access, input or localization finding into a local ticket draft, or a proposed change to an existing ticket, for the human to review and file in their tracker.
- `access-input-localization-lens-engine`: the engine source and how to run it.

## Blockers to tell the owner about

- General luminance flashing (`maxFlashesPerSecond` or `luminanceSeries` at `fps`) or saturated-red flashing (`redFlashesPerSecond`) above the approved safety limits blocks release (verdict BLOCKED, grade 0) under every profile. Missing flash evidence keeps the verdict below PASS.
- Capture the player journey on each supported input device; the worked example is synthetic.

Before capture, agree on the case ids and expected values in `profile.cases` (for example the device and task pairs to test for recovery, and the sound cues to match). Run `node engine/lens.mjs --meta` for the required row fields and comparisons. Record one row per approved case under `receipts`, including its id, liveSha and artifact id. A skipped or stale case leaves its line U. The bundled rows and budgets are synthetic.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `hud-capture-set` (optional, ^1.0.0) | 09 HUD | `.grokbot-team/artifacts/hud-capture-set/` | Continue: capture text and contrast states yourself, or leave readability:1 and readability:2 unmeasured, and write "ASSUMPTION: no hud-capture-set available". |
| `audio-mix-report` (optional, ^1.0.0) | 13 Audio | `.grokbot-team/artifacts/audio-mix-report/` | Continue: build the cue list from the game's event log, or leave captions-and-assistive-info:1 unmeasured. |
| `tracker-export` (optional, ^1.0.0) | the owner | `.grokbot-team/artifacts/tracker-export/` | Continue: draft new findings without duplicate-ticket cross-checks, and write "ASSUMPTION: no tracker-export available" in the report. |
| `dialogue-draft` (optional, ^1.0.0) | 14 NPC and Lore | `.grokbot-team/artifacts/dialogue-draft/` | Continue: build the caption cue list and string inventory directly from the build's text and audio files, and write "ASSUMPTION: no dialogue-draft available" in the report. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `access-report` 1.0.0 | JSON plus a Markdown summary | `.grokbot-team/artifacts/access-report/` | 14 NPC and Lore, 19 Store Page, 28 App Store |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-21-access-input-localization` and `2.1.5`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
