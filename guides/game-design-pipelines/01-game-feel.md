# Game Feel Director in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Measure how quickly a game responds to input and how clearly its camera, sound and visuals communicate each action.

Game Feel Director (short name: Game Feel (01), folder `01-game-feel`) measures *game feel*: how fast and how clearly the game answers what the player does. It fits any genre where the player does something and the game answers: a jump in a platformer, a tile swap in a puzzle game, a confirmed move in a strategy game, braking in a racing game, a dialogue choice in a narrative adventure.

Template folder: [templates/01-game-feel](../../templates/01-game-feel/). Install and prompts: [HOW-TO-USE.md](../../templates/01-game-feel/HOW-TO-USE.md), [PROMPTS.md](../../templates/01-game-feel/PROMPTS.md).

## When to use it

- **Stage:** Prototype, Polish
- **Trigger:** As soon as the core loop is playable, and again after changes to an action, input or camera.

## Inputs and outputs

- **Inputs:** A playable build, input and camera captures, your game profile (`game-profile`), an evidence pack (`evidence-pack`), and optionally `hud-capture-set` (09), `audio-mix-report` (13), `atlas-manifest` (17) and `loop-report` (05).
- **Outputs:** A 100-point feel grade (`grade-record`), a plan for added feedback (juice), before and after proof clips, `feel-findings` and local ticket drafts (`ticket-draft`).

## Handoffs

- **Takes from:** Your game profile and evidence pack (from a CI run, a test harness or a manual capture), and optionally `hud-capture-set` from HUD Designer (09), `audio-mix-report` from Audio Director (13), `atlas-manifest` from Sprites (17) and `loop-report` from Game Loop (05).
- **Hands to:** Playtest (02), Game Loop (05), HUD Designer (09), Audio Director (13) and Sprites (17) through a local `feel-findings` file: one entry per action with the device, measured delay, the missing or late cue, the pack id and capture ids.
- **Findings:** one local ticket draft per finding for the human to review and file. Bug Desk (18) and Producer (12) read the drafts, and Producer (12) reads `grade-record`.
- **Exchange folder:** `.grokbot-team/artifacts/<artifact-id>/` in your game project. Nothing is sent anywhere.

## Recommended process

1. **Set up once:** run `game-vibes-getting-started`; answer its questions one at a time; write the answers into your game profile (`inputDevices` listing only devices you can capture, per-device latency budgets in `cases.deviceLatency[].maxP95Ms`, `targetingDevices`, `targetingErrorUnit`, `minLatencySamples` and budgets). It also asks which rubric profiles apply (`no-aiming`, `no-hazards`, `offline-only`, `no-held-input`, `no-ready-cue`, `no-motion-fx`); you approve them before scoring and they go in `rubricProfile` in the game profile.
2. **Get a pack:** use your CI run, a test harness or a manual capture of this build, and stamp a real pack with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`. Playtest and Performance (template 02) is a preview if you want a first pass on journeys and frame time. It is not required.
3. **game-feel-audit:** Measure how fast and how clearly the game answers the actions players use most, in any genre and any engine, and gather the evidence for each rubric line.
4. **ship-juice-module:** Add visual, audio or haptic feedback (often called juice) to an action without changing input handling or game timing, behind a switch that is off by default.
5. **before-after-feel-proof:** Compare the same player action before and after a feedback change and record both timing and perception.
6. **assist-and-forgiveness-check** (only if your game has aiming, selection, ledge grabs, snapping or similar help): check that the help lands where the player meant, the same way across every device in `profile.targetingDevices`.
7. **Grade:** `node engine/lens.mjs <pack.json>` from the template folder. Lead with verdict, grade and coverage, and name the rubric profiles used and the lines that do not apply to your game.
8. **Polish loop:** fix the two lowest measured lines with before and after proof, regrade, keep passing lines above level 3.

## Rubric pillars

- **Response** (20): Input-to-action latency sample; Buffered and held input behaviour
- **Readable feedback** (20): Action feedback capture; Ready-again cues
- **Control intent** (20): Input task completion; Input intent and targeting parity
- **Camera comfort** (20): Camera framing and hazard warnings; Reduced motion respected
- **Parity** (20): Predicted and online simulation timing parity; Offline simulation parity and contracted style effects

A game without aiming, hazards, online prediction, held input, ready-again cues or motion effects selects the matching profiles (`no-aiming`, `no-hazards`, `offline-only`, `no-held-input`, `no-ready-cue`, `no-motion-fx`) with the owner's approval before scoring. Each marked line reads N/A, its partner takes the pillar's 20 points (or a missing pillar's 20 points are shared proportionally), and the verdict can reach PASS.

See [README.md](README.md) for end to end pipelines that combine templates.
