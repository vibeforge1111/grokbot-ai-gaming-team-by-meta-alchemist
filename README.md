# Grok Bot AI Gaming Team by Meta Alchemist

A team of 30 AI game-dev bots. Each one checks one part of your game, grades it out of 100 from evidence you captured, and drafts the fixes for you to approve.

**30 templates: 23 shipping, 7 previews.** They are plain files, so they work in Grok Bot, Claude, ChatGPT, Codex, Cursor, Gemini, or any other AI chat. For solo developers and small teams, any genre, any engine. [MIT licensed](LICENSE). Created by [@meta_alchemist](https://x.com/meta_alchemist).

## Quick start

1. Get the files. If you do not use git, press the green **Code** button on GitHub, choose **Download ZIP**, and open the unzipped folder.

   ```bash
   git clone https://github.com/vibeforge1111/grokbot-ai-gaming-team-by-meta-alchemist.git
   cd grokbot-ai-gaming-team-by-meta-alchemist
   ```

2. See what a grade looks like. This step is optional. It needs [Node](https://nodejs.org) 18 or newer and nothing else to install.

   ```bash
   node templates/01-game-feel/engine/lens.mjs templates/01-game-feel/fixtures/good-pack.json
   ```

   Near the end of the output you should see `"grade": 100` and `"verdict": "PASS"`. The sample is synthetic. It is not your game.

3. Start your first bot, Game Feel. Open an AI coding tool in this folder (Claude Code, Cursor, Codex, or Gemini CLI) and paste this:

   ```
   Set up the Game Feel bot from this folder. Read templates/01-game-feel/skills/game-vibes-getting-started/SKILL.md first, then the other skills in templates/01-game-feel/skills and the facts in templates/01-game-feel/MEMORY.md. The engine is already in templates/01-game-feel/engine, so do not write it again: the game-vibes-lens-engine skills are its source, and you only need their first lines. Run engine commands from templates/01-game-feel. Then run the game-vibes-getting-started skill and ask me one question at a time about my game. Do not post, file, email or send anything.
   ```

   The bot answers with its first question about your game. The first session is questions: it ends with your answers and a list of what to capture from your build, and the first real grade comes after you capture them. In a chat app that cannot read a folder (Grok Bot, ChatGPT, Claude, or Gemini on the web), paste the skill files yourself. The exact steps are in [Get started with your AI gaming team](GETTING-STARTED.md#1-game-feel).

Stuck? Read the [FAQ](FAQ.md). When Game Feel is grading, add the next four starter bots with [GETTING-STARTED.md](GETTING-STARTED.md), or paste the block under [Set up the whole starter team](#set-up-the-whole-starter-team).

## What each bot does

You do not need all 30. Start with the five starter bots, in this order.

| Order | Bot | What it does |
|---|---|---|
| 1 | [Game Feel](templates/01-game-feel/) | Checks how fast and how clearly the game answers each press, tap or key. |
| 2 | [Game Loop](templates/05-game-loop-alchemist/) | Checks why a player takes another turn, and whether they are free to stop. |
| 3 | [HUD](templates/09-hud-designer/) | Checks that players can read the screen and work the controls on each device. |
| 4 | [Bug Desk](templates/18-bug-desk-triage/) | Turns playtest notes into bug drafts with steps to reproduce, and groups duplicates. |
| 5 | [Producer](templates/12-parallel-game-producer/) | Plans the work against the time you really have, and helps with go or hold calls. |

The other 18 shipping bots. Add one when your game needs it.

- [Prop and Rig](templates/03-prop-rig/) (03) checks 3D props, characters and rigs against your art and performance targets.
- [Economy](templates/06-economy-director/) (06) models where rewards and currencies come from and where they go, before you change them.
- [Trailer](templates/10-trailer-director/) (10) picks the moments from recorded gameplay for a trailer or devlog, and checks the cut.
- [Environment](templates/11-environment-design/) (11) reviews levels for landmarks, sightlines and routes players can follow.
- [Audio](templates/13-audio-director/) (13) reviews sound effects, music changes and mix levels.
- [NPC and Lore](templates/14-living-npc-lore/) (14) sets what a character may remember and reveal, and checks it against transcripts.
- [Server Fairness](templates/15-mcp-anticheat/) (15) checks that the server enforces the rules, before ranked play or events.
- [Sprites](templates/17-sprite-hitbox-packer/) (17) checks sprite atlases you packed for silhouettes, hitboxes, palettes and download size.
- [Store Page](templates/19-presskit-director/) (19) prepares store copy, screenshots and a press kit that show what players really do.
- [Patch Notes](templates/20-streamer-hype/) (20) turns verified build changes into patch notes, and matches creators to your audience.
- [Access](templates/21-access-input-localization/) (21) checks the game across inputs, languages and accessibility settings.
- [Live Service](templates/22-live-service-trust/) (22) reviews saves, purchases and recovery when a service fails.
- [Support Desk](templates/23-support-moderation-desk/) (23) drafts support replies and moderation reviews from redacted local intake.
- [Ledger](templates/24-prize-refund-ledger/) (24) reconciles claim, refund and entitlement records against the owner's decisions.
- [Matchmaking](templates/25-matchmaking-lobby-fill/) (25) measures queue fill, wait times and how many seats bots take.
- [Balance Patch](templates/26-balance-patch-director/) (26) compares balance numbers with what happened in play, and drafts small reversible changes.
- [Retention](templates/27-retention-cohort-analytics/) (27) measures who comes back, by cohort, without exposing any player.
- [App Store](templates/28-mobile-store-submission/) (28) drafts a readiness checklist before a person submits a mobile build.

The 7 previews. They work and their tests pass, but they are not held to the release standard yet. Try an idea with them. Do not use their grade as a release gate.

- [Playtest](templates/02-playtest-performance/) (02) grades playtest journeys and frame time.
- [Netcode](templates/04-netcode-swarm/) (04) grades prediction, server authority, desync and load from a swarm of bots.
- [Shader](templates/07-shader-alchemist/) (07) grades shader compile, parity across backends and GPU budget.
- [World and Biome](templates/08-world-biome/) (08) grades seeded world generation, traversal and encounter placement.
- [Splat Cleaner](templates/16-gaussian-splat-cleaner/) (16) grades the cleanup of Gaussian splat captures (3D scans of real places).
- [Studio](templates/29-studio-director/) (29) plans a cinematic or a stills shoot, and checks continuity and coverage.
- [Clipmaker](templates/30-game-clipmaker/) (30) finds peak moments in gameplay recordings and drafts a clip list.

Each bot also has a longer official name inside its folder. Game Feel is "Game Feel Director". Use the short name when you talk about it. The [catalog](TEMPLATES.md) lists both names, when to use each bot, and the links. Honest status for every bot is in [READINESS.md](READINESS.md).

## How the starter five hand work to each other

Add them in order. Game Feel writes notes that Game Loop and the later bots can read. Game Loop writes a loop report. Every bot can write a local ticket draft. Producer reads grades and drafts when you want a plan.

```mermaid
flowchart LR
  GF[1 Game Feel] --> GL[2 Game Loop]
  GF --> HUD[3 HUD]
  GL --> HUD
  GF --> BD[4 Bug Desk]
  GL --> BD
  HUD --> BD
  GF --> PD[5 Producer]
  GL --> PD
  HUD --> PD
  BD --> PD
```

That is the starter path, not every file they exchange. The full map is in [docs/TEAM-MAP.md](docs/TEAM-MAP.md).

### Set up the whole starter team

Paste this into an AI coding tool that is open in this folder:

```
I have the Grok Bot AI Gaming Team repo on my computer. Help me set up my AI gaming team.

Start with five templates, in this order: Game Feel (templates/01-game-feel), Game Loop (templates/05-game-loop-alchemist), HUD (templates/09-hud-designer), Bug Desk (templates/18-bug-desk-triage), and Producer (templates/12-parallel-game-producer). Ask me one question at a time about my game.

For each template, read the skill whose name ends in -getting-started first, then the other skills in its skills/ folder and the facts in MEMORY.md. Each template's engine is already in its engine/ folder, so do not write it again: the -lens-engine skills are its source. Run each template's engine commands from that template's folder. Then run the getting-started skill named in that template's README, using the first prompt in the README.

Do not post, file, email, or send anything until I say so.
```

## How a bot works

1. It asks about your game, one question at a time.
2. You capture evidence from a real build. That can be a screenshot, a trace, a clip, or a JSON file called an evidence pack.
3. A small local program turns that pack into a grade out of 100. Anything you did not measure is marked unmeasured and scores zero. It is never guessed.
4. Findings become local drafts. You decide what to file or ship.

Several bots on one game can share files under `.grokbot-team/` in the game project. Ignore that until the first bot is grading. The map is [docs/TEAM-MAP.md](docs/TEAM-MAP.md).

## Works with any AI, not just Grok Bot

The templates are plain files: skill instructions, memory facts, prompts, and a rubric. There is no plug-in to wait for. Paste or upload the files, then use the first prompt in that template's README.

| Tool | How to start |
|---|---|
| Grok Bot | Paste each whole `SKILL.md` (with the `---` block at the top) into a chat and say "Save this as a skill." Each one is under 64 KB, so it fits one paste, and it goes to the skill library all your bots share. Then paste the facts in `MEMORY.md` in one message and ask it to remember each bullet as its own fact (each fits Grok Bot's 500-character limit), then the first prompt. Share links are coming soon. |
| Claude (Projects or Claude Code) | In a Project, upload the `SKILL.md` files (and `MEMORY.md` if you want). In Claude Code, put each skill at `.claude/skills/<name>/SKILL.md`, or point `CLAUDE.md` at the folder. Then paste the first prompt. |
| ChatGPT (Custom GPT or a Project) | Paste or upload the `SKILL.md` files as the GPT or Project instructions. Then start a chat with the first prompt. |
| Codex | Point `AGENTS.md`, or the skills folder your Codex setup reads, at the `SKILL.md` files. Copy `engine/` and `fixtures/` into your repo if you want the local grader. Then paste the first prompt. |
| Cursor | Put each skill at `.cursor/skills/<name>/SKILL.md`, or mention the folder in `AGENTS.md` or project rules. Then paste the first prompt. |
| Gemini (Gems or Gemini CLI) | For a Gem, paste the skills and the first prompt as the Gem instructions. For Gemini CLI, point `GEMINI.md` at the files, or paste them as context. |

The same paste steps work in any other chat that accepts a long file. More detail is in [INSTALL.md](INSTALL.md) and [guides/pairing-other-llms.md](guides/pairing-other-llms.md).

## Install paths

Grok Bot does not import this repo from GitHub. Details are in [INSTALL.md](INSTALL.md).

- **Manual, works today.** Paste each `SKILL.md` into a Grok Bot chat and ask it to save the skill. Then run the getting-started skill named in that bot's guide. If your editor can import `recipe.json`, you can use that file instead. If you do not see an import action, use the paste steps.
- **Share link, coming soon.** Each bot will get a `grokbot://` link after review. Until then the catalog says Share link coming soon, and there is no link to open.
- **Other agents.** The same `SKILL.md` files work in Claude, ChatGPT, Codex, Cursor, Gemini, or any other chat. See [Works with any AI, not just Grok Bot](#works-with-any-ai-not-just-grok-bot).

Already running a project and want the longer rollout? Read [ADOPTING.md](ADOPTING.md). Making your own bot template? Start at [starter/](starter/).

## What is in the box

| Path | What it is |
|---|---|
| [GETTING-STARTED.md](GETTING-STARTED.md) | The starter team, in order, with copy-paste prompts. |
| [TEMPLATES.md](TEMPLATES.md) | Every bot: purpose, when to use it, and links. |
| [FAQ.md](FAQ.md) | What to try when you get stuck. |
| [templates/](templates/) | All 30 bots: 23 shipping and 7 previews. Each README opens with what it does, setup, a first prompt, and a sample grade. Each bot has a 100-point rubric and a small local grader (`engine/lens.mjs`). |
| [READINESS.md](READINESS.md) | Honest status for every bot: what is shipping, and what each preview still needs. |
| [docs/](docs/) | The [team map](docs/TEAM-MAP.md) of how bots hand files to each other, shared memory under `.grokbot-team/` in your game project, versions, the skill format, and rubrics. |
| [guides/](guides/) | Pipelines, using other AI tools, rubrics, and polish. |
| [examples/pixel-pantry/](examples/pixel-pantry/) | A fictional cooking game, graded before and after fixes. Synthetic. |
| [starter/](starter/) | A small template to copy when you want to write your own. |

Checks: `npm run check` (Node 18 or newer, no install). The last recorded run is in [TEST-RESULTS.md](TEST-RESULTS.md).

## House rules

- Drafts stay local until a person sends, publishes, uploads, or files them.
- Work on a branch. Push only when a person asks, and never to main. A person merges.
- Missing evidence scores zero. It is not a made-up bug, and it is not a made-up pass.
- Thresholds live in your game profile, not in the grader. Examples are labeled synthetic.

## Credits and license

Created by [@meta_alchemist](https://x.com/meta_alchemist). Please keep that credit if you fork a template or a skill.

Released under the [MIT License](LICENSE).
