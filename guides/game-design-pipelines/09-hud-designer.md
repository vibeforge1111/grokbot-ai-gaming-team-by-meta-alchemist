# HUD and Game UI Designer in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Check whether players can read the information they need and operate the controls on each target device, and list first-session friction for the owner.

The short name is HUD Designer (09). It reviews any game's HUD and menus: score, timer, inventory, dialogue, map, health and anything else players must read. "Combat telemetry" (hit direction, damage recaps) is one optional part for games with combat, and a browser DOM UI is one adapter among engine and canvas UIs.

Template folder: [templates/09-hud-designer](../../templates/09-hud-designer/). Install and prompts: [HOW-TO-USE.md](../../templates/09-hud-designer/HOW-TO-USE.md), [PROMPTS.md](../../templates/09-hud-designer/PROMPTS.md).

## When to use it

- **Stage:** Polish
- **Trigger:** When the HUD or menus change, and before you prepare store screenshots or material for creators.

## Inputs and outputs

- **Inputs:** HUD and menu screenshots at your supported screen sizes, UI frame traces, your game profile (`game-profile`), an evidence pack (`evidence-pack`), and optionally `feel-findings` from Game Feel (01), `atlas-manifest` from Sprites (17) and `loop-report` from Game Loop (05).
- **Outputs:** A 100-point HUD grade (`grade-record`), a contrast and touch target report, an advisory first-session friction list for the owner, the captures used (`hud-capture-set`) and local ticket drafts (`ticket-draft`).

## Handoffs

- **Takes from:** Your game profile and evidence pack, and optionally `feel-findings` from Game Feel (01) (actions whose on-screen feedback was late or missing), `atlas-manifest` from Sprites (17) and `loop-report` from Game Loop (05).
- **Hands to:** Game Feel (01), Playtest (02), Trailer (10), Environment (11), Store Page (19), Access (21) and Clipmaker (30) through `hud-capture-set`.
- **Findings:** one local ticket draft per finding for the human to review and file. Bug Desk (18) and Producer (12) read the drafts, and Producer (12) reads `grade-record`.
- **Exchange folder:** `.grokbot-team/artifacts/<artifact-id>/` in your game project. Nothing is sent anywhere.

## Recommended process

1. **Set up once:** run `hud-designer-getting-started`; answer its questions one at a time; write the answers into your game profile (`sizeUnit`, `referenceHeightPx`, `navInputs`, `navViewports` and thresholds). It also asks which rubric profiles apply (`no-touch` or `touch-only`, `fixed-orientation`, `single-language`, `no-text`); you approve them before scoring and they go in `rubricProfile` in the game profile.
2. **Get a pack:** use your CI run, a test harness or a manual capture of this build, and stamp a real pack with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`. Playtest and Performance (template 02) is a preview if you want a first pass on journeys and frame time. It is not required.
3. **live-hud-updates-and-cost:** Keep HUD elements that change often (score, timer, health, resources, lap time) readable during the busiest moment, and measure what updating them costs on your weakest supported device, in any engine.
4. **event-cues-and-recaps** (when players miss important events): show what just happened and where, with a direction cue or a short recap after a fail, a turn or a choice.
5. **wcag-luminance-and-ui-frame-gate:** Measure text and icon contrast (the WCAG contrast ratio), colour-blind palette separation, touch target bounds and UI frame production cost from real gameplay captures.
6. **localization-and-layout-check:** Audit the player-facing string inventory, pseudo-localized text expansion, rendered text sizes, orientations, safe areas and keyboard or gamepad focus (`actionBounds`) across supported screens.
7. **first-30s-onboarding-and-friction-killer:** Observe a new player's first task, run a timed HUD glance test (`hud-hierarchy`) and list first-session friction for the owner.
8. **Grade:** `node engine/lens.mjs <pack.json>` from the template folder. Lead with verdict, grade and coverage, and name the rubric profiles used and the lines that do not apply to your game.
9. **Polish loop:** fix the two lowest measured lines with before and after proof, regrade, keep passing lines above level 3.

## Rubric pillars

- **Information priority** (20): Captures of required game states; String inventory
- **Readable game states** (20): Contrast from pack screenshots; Colour distinction across the two tested palettes
- **Operability** (20): Focus and navigation with keyboard or gamepad; Touch targets and spacing
- **Responsive behaviour** (20): Minimum rendered font size; Supported orientations and aspect ratios
- **UI cost and text expansion** (20): UI frame cost; Text expansion

"Readable game states" is the rubric's name for readable game states in any genre. A game without touch, without keyboard or gamepad navigation, in one orientation only, in one language or without player-facing text selects the matching profile (`no-touch`, `touch-only`, `fixed-orientation`, `single-language` or `no-text`) with the owner's approval before scoring. Each N/A line reads N/A, its partner line takes the pillar's 20 points, and the verdict can reach PASS.

See [README.md](README.md) for end to end pipelines that combine templates.
