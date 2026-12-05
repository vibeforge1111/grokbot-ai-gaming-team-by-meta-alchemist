# Game SFX and Adaptive Music Director in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Review your game's sound effects, adaptive music transitions and mix levels against what each action must tell the player and each device's budget.

The short name is Audio (13). It reviews any game's sound, recorded or generated ("procedural"), in any engine or audio middleware: an engine mixer, FMOD or Wwise, a custom mixer, or Web Audio in a browser.

Template folder: [templates/13-audio-director](../../templates/13-audio-director/). Install and prompts: [HOW-TO-USE.md](../../templates/13-audio-director/HOW-TO-USE.md), [PROMPTS.md](../../templates/13-audio-director/PROMPTS.md).

## When to use it

- **Stage:** Polish
- **Trigger:** When adding sound, or when important actions sound unclear.

## Inputs and outputs

- **Inputs:** A list of sound events, music stems or cues, loudness targets, recordings and mixer traces from the target device, your game profile (`game-profile`), an evidence pack (`evidence-pack`), and optionally `feel-findings` from Game Feel (01).
- **Outputs:** A 100-point audio grade (`grade-record`), an audio bus plan, adaptive music rules, a loudness, bus and caption timing report (`audio-mix-report`) and local ticket drafts (`ticket-draft`).

## Handoffs

- **Takes from:** Your evidence pack, and optionally the local `feel-findings` file from Game Feel (01) listing actions whose sound was late, missing or unclear, and a `dialogue-draft` from NPC and Lore (14) listing the spoken lines.
- **Hands to:** Game Feel (01) for impact sounds and Game Trailer and Devlog Director (10) for the mix, through a local `audio-mix-report`; caption timing also helps Access, Input and Localization (21).
- **Findings:** one local ticket draft per finding for the human to review and file. Bug Desk (18) prepares the draft.
- **Exchange folder:** `.grokbot-team/artifacts/<artifact-id>/` in your game project. Nothing is sent anywhere.

## Recommended process

1. **Set up once:** run `audio-director-getting-started`; answer its questions one at a time; write the answers into your game profile. It also asks which rubric profiles apply (`no-input-unlock`, `no-music`, `no-spoken-lines`, `no-spatial-audio`); you approve them before scoring and they go in `rubricProfile` in the game profile.
2. **Get a pack:** use your CI run, a test harness or a manual capture of this build. Playtest and Performance (template 02) is a preview if you want a first pass on journeys and frame time. It is not required.
3. **audio-startup-mix-spatial-and-captions:** Measure cold load and first-input unlock latency, essential-cue margin in the busiest mix, spatial direction identification trials and spoken-line caption timing on target hardware.
4. **sound-effect-bus-and-voice-limits:** Route recorded or generated sound effects through a mixer bus in your engine or audio middleware, set voice limits and stealing, and verify playback, loudness and lifecycle on target hardware.
5. **adaptive-music-stem-crossfader** (when music changes with the game): test transition timing, expected gain changes, ducking and interrupted transitions.
6. **optional-microphone-input** (only if the game uses the microphone): keep it off by default, ask the player's consent, never record or send audio, and always offer an equal non-microphone control.
7. **Grade:** `node engine/lens.mjs <pack.json>` from the template folder. Lead with verdict, grade and coverage, and name the rubric profiles used and the lines that do not apply to your game.
8. **Polish loop:** fix the two lowest measured lines with before and after proof, regrade, keep passing lines above level 3.

## Rubric pillars

- **Load and start** (20): Load cost and asset streaming; Audio start on first input
- **Music and mix** (20): Music system; Essential cues stand out in the busiest mix
- **Loudness and voices** (20): Loudness and true-peak limiting; Active voice cap and stealing on the target device
- **Space and variety** (20): Spatial direction identification; Same-cue repeat rate and sample variety
- **Voice and lifecycle** (20): Spoken lines and captions; Lifecycle (mute, backgrounding, start rules, memory)

A native build whose audio starts before input or a game without music, spoken lines or positional sound selects the matching profiles (`no-input-unlock`, `no-music`, `no-spoken-lines` or `no-spatial-audio`) with the owner's approval before scoring. Each N/A line drops to weight 0, its partner line takes the pillar's 20 points, and the verdict can reach PASS.

See [README.md](README.md) for end to end pipelines that combine templates.
