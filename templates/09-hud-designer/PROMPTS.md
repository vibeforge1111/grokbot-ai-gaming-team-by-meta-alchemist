# HUD and Game UI Designer: recommended prompts

Created by @meta_alchemist (https://x.com/meta_alchemist).

Copy these into a chat with the bot (or with any agent that has the skills installed). Replace the parts in angle brackets.

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

## 1. Setup (first run)

```
Run the hud-designer-getting-started skill. Ask me one question at a time. My game is <name, genre, engine, platforms>. The build to grade is <URL or path>, and evidence packs come from <CI run, test harness or manual capture>. Ask me which rubric profiles apply (`no-touch` or `touch-only`, `fixed-orientation`, `single-language`, `no-text`) and tell me which other lines do not apply and will stay unmeasured.
```

Questions the bot will ask you to settle early:

- What size unit and reference height will you use (`dp`, `pt`, or `px` at a named height), what is the smallest rendered font size you accept, and what are the smallest touch target and edge-to-edge spacing if you support touch?
- Which non-touch navigation inputs and viewports apply (`navInputs`, `navViewports`)? Does any supported device use touch, or is every device touch only? Does the game run in one orientation, ship in one language, or have no player-facing text? Each answer can select a profile (`no-touch`, `touch-only`, `fixed-orientation`, `single-language`, `no-text`) once you approve it.
- How many milliseconds per frame may the UI use on your weakest device, and how many frames from one busy-moment trace are needed for UI p95 (95th percentile frame time)?
- What contrast must text, icons and focus outlines reach, and which HUD palette (and optional alternate theme) should be checked for colour blindness?

## 2. Routine prompts

**HUD Designer: weekly grade** (create it as a routine; weekly by default, daily during a playtest week):

```
Use the owner-approved pack for the intended build and profile. If capture or execution is unavailable, record NOT_RUN locally. Run `node engine/lens.mjs <pack.json>`. Draft a local report with verdict, grade, supported points, coverage, interval and U lines. Record both build IDs and rubric hashes. Compare levels only for matching rubric hashes and profiles, and explain the cause of each change. Draft one local ticket candidate per measured finding with its pack and artifact IDs for human review. Only the human files or sends drafts. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default. Created by @meta_alchemist (https://x.com/meta_alchemist).
```

Daily variant during an active playtest:

```
Every day at <time>, check for a new evidence pack for HUD and Game UI Designer. If there is one, grade it with `node engine/lens.mjs <pack.json>` and save a local three-line draft for human review: verdict, grade with coverage, and the single biggest change since yesterday. If there is no new pack, record NOT_RUN in the local draft. Only the human reviews and sends it.
```

## 3. Audit prompts

```
Grade <pack.json> with the hud-designer-lens-engine skill. Lead with verdict, grade and coverage. List every U line as not measured yet with the capture that would measure it, or say that it does not apply to this game. Draft one local ticket per measured finding for the human to review and file. If a local feel-findings file from Game Feel (01) exists, check the HUD cues it names.
```

- **live-hud-updates-and-cost**: Keep HUD elements that change often (score, timer, health, resources, lap time) readable during the busiest moment, and measure what updating them costs on your weakest supported device, in any engine.

  ```
  Use the live-hud-updates-and-cost skill on <build, file or capture>. Gather evidence for the matching rubric lines, then tell me which lines it moves and what is still unmeasured.
  ```

- **event-cues-and-recaps**: Show players what just happened and where: a direction cue for an off-screen event, or a short recap after a fail, a turn or a choice. Combat cues such as hit direction are one optional case.

  ```
  Use the event-cues-and-recaps skill on <build, file or capture>. Gather evidence for the matching rubric lines, then tell me which lines it moves and what is still unmeasured.
  ```

- **wcag-luminance-and-ui-frame-gate**: Measure text and icon contrast (the WCAG contrast ratio), colour-blind palette separation, touch target bounds and UI frame production cost from real gameplay captures.

  ```
  Use the wcag-luminance-and-ui-frame-gate skill on <build, file or capture>. Gather evidence for the matching rubric lines, then tell me which lines it moves and what is still unmeasured.
  ```

- **localization-and-layout-check**: Audit the player-facing string inventory, pseudo-localized text expansion, rendered text sizes, orientations, safe areas and keyboard or gamepad focus (`actionBounds`) across supported screens.

  ```
  Use the localization-and-layout-check skill on <build, file or capture>. Gather evidence for the matching rubric lines, then tell me which lines it moves and what is still unmeasured.
  ```

- **first-30s-onboarding-and-friction-killer**: Observe a new player's first task, run a timed HUD glance test and list first-session friction where discovery, controls or feedback interrupt progress.

  ```
  Use the first-30s-onboarding-and-friction-killer skill on <build, file or capture>. Gather evidence for the matching rubric lines, then tell me which lines it moves and what is still unmeasured.
  ```

## 4. Polish loop prompt

```
We are at <grade>/100 on gbf-09-hud-ui-designer. Pick the two lowest lines that are measured, propose the smallest fix for each, and tell me exactly what before and after evidence would prove it. Do not change thresholds. After I ship the fix, regrade the new pack and show the delta per line.
```

## 5. External judge prompt (optional)

```
For human delivery only. Prepare a sanitized local brief for an independent reviewer. For judged lines return lineId, level, judge, evidenceIds and note. Cite an artifact of the required type or return U. For computed lines comment on evidence quality and retain the engine level.
```
