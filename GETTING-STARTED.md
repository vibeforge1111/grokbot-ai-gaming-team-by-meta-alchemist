# Get started with your AI gaming team

Created by [@meta_alchemist](https://x.com/meta_alchemist).

This is the page to read if you just found the kit and want a small AI game-dev team. The kit has 30 templates: 23 shipping and 7 previews. You do not need every bot. You do not need to understand the rubric yet. The same files work in Grok Bot, Claude, ChatGPT, Codex, Cursor, Gemini, or any other chat that can paste a long file.

Add five shipping bots, in order. Each one is a folder of skill files. Shipping means it is held to the release standard. A preview bot works, and its tests pass, but it is not held to that standard yet. Leave previews until you want them. Game Loop joins this team. It does not replace Producer.

## The starter team

| Order | Short name | Full name | Add it when | Folder |
|---|---|---|---|---|
| 1 | Game Feel | Game Feel Director | The game responds to a button, a key, or a tap | [01-game-feel](templates/01-game-feel/) |
| 2 | Game Loop | Game Loop Alchemist | The open question is why a player takes another turn | [05-game-loop-alchemist](templates/05-game-loop-alchemist/) |
| 3 | HUD | HUD and Game UI Designer | Players have to read a score, a timer, a button, or a line of dialogue | [09-hud-designer](templates/09-hud-designer/) |
| 4 | Bug Desk | Playtest Bug Desk & Repro Triage Director | You have notes from a play session, or something broke | [18-bug-desk-triage](templates/18-bug-desk-triage/) |
| 5 | Producer | Game Producer and Pitch Deck Architect | The task list is bigger than the week, or you need a go or hold call | [12-parallel-game-producer](templates/12-parallel-game-producer/) |

These five are the starter team because a first game usually needs them in that order, and they already know how to hand work to each other:

- Game Feel writes what it noticed about feedback. Game Loop, HUD, and Audio can read that later.
- Game Loop writes a loop map and a grade for the repeating turn. Set `minCases` in the profile so a thin sample reads U.
- HUD writes screen captures the other bots can use.
- Every bot can write a local ticket draft. Bug Desk and Producer read those drafts. They do not file them. You do.
- Producer reads the grades when you want a plan.

Finish bot 1 before you paste bot 2. A working grade teaches you the pattern. The next four are the same pattern with different files.

### Another bot, only if you need it

After the five are running, pick at most one of these if it matches your game.

| Your game | Add | Folder |
|---|---|---|
| 2D art, sprites, or hitboxes | Sprites | [17-sprite-hitbox-packer](templates/17-sprite-hitbox-packer/) |
| Rewards, currencies, or progression | Economy | [06-economy-director](templates/06-economy-director/) |
| Sound is how the player knows an action worked | Audio | [13-audio-director](templates/13-audio-director/) |

Wait on Server Fairness, store pages, trailers, matchmaking, retention, and app store submission. They are in the [catalog](TEMPLATES.md) for later.

## What you need

- A chat where you can paste a long file. Grok Bot is one option. Claude, ChatGPT, Codex, Cursor, Gemini, and other chats work with the same files. See the table in [README.md](README.md#works-with-any-ai-not-just-grok-bot) and [INSTALL.md](INSTALL.md) Option C.
- This repo on your computer (a download or a git clone).
- One game, even a rough one. A title, a genre, and one action the player repeats are enough.
- Node 18 or newer, only if you want to print a sample grade yourself. The bots do not require it for the first conversation.

In Grok Bot it is one tap. Each section below starts with the bot's **Add to Grok Bot** link: open it, press Add to Grok Bot, and say yes when the bot asks to install. Not sure which bots you need? Add the [AI Gaming Team](https://x.ai/bot/tJRGYllknOOnY4nQ6oi87) first. The paste steps are for every other chat, or for setting a bot up by hand.

How long it takes: in a chat app, one starter bot is 8 or 9 skill files, one message with its memory facts, then the first prompt. That is 10 or 11 messages and about 190 to 220 KB of text, most of it the engine skills. Do the pasting on a computer, not a phone. In a coding tool it is one prompt.

### If your chat cannot run programs

The grade comes from a small program, `engine/lens.mjs`, that needs Node 18 or newer. Some chats can run it (they can write files and run commands). A plain chat app cannot. In a chat that cannot run programs:

1. You can leave out the skills whose names end in `-lens-engine`, `-lens-engine-part-2` and `-lens-engine-part-3`. They carry the program's source code, which such a chat cannot use. Paste the getting-started skill and the others (5 or 6 files for a starter bot), and the memory facts.
2. The bot asks its questions, then gives you your answers as one block of text to save, and a list of what to capture from your build.
3. The grade waits until you run the engine on a computer: download this repo, put your captures in an intake folder, and run the commands in the template's README. The bot records the grade as NOT_RUN until then and never estimates one.

## 1. Game Feel

Folder: `templates/01-game-feel`.

**In Grok Bot, one tap:** open [Game Feel Director in Grok Bot](https://x.ai/bot/Re5_NQib2IjTGBGD6c30P) and press Add to Grok Bot. It asks before it installs anything, then starts its questions. The steps below are for other chats, or for setting it up by hand.

The getting-started skill is named `game-vibes-getting-started`. It is not named after the folder. Typing `game-feel-getting-started` will not find it.

### Paste the skills

If you are not using Grok Bot, put or paste the same `SKILL.md` files where your tool reads skills or instructions. The order below is the same. Grok Bot phrases such as "Save this as a skill." are the confirmed chat phrases for that app. In another tool, follow [INSTALL.md](INSTALL.md) Option C or the README table, then paste the first prompt.

If you are using Grok Bot, open `templates/01-game-feel/skills/`. For each skill, copy the whole `SKILL.md`, including the `---` block at the top, into a chat and say:

> Save this as a skill.

Save them in this order:

1. `game-vibes-lens-engine` (this one and its parts carry the grader; leave all three out if your chat cannot run programs)
2. `game-vibes-lens-engine-part-2`
3. `game-vibes-lens-engine-part-3`
4. `game-vibes-getting-started`
5. `game-feel-audit`
6. `ship-juice-module`
7. `before-after-feel-proof`
8. `assist-and-forgiveness-check` (only matters if your game has aim help, snap, or similar forgiveness)

After the three engine skills, ask: "List the files the game-vibes-lens-engine skills carry, with their sizes, and tell me if any looks cut off." A paste that was cut short shows up here, not at the first grade.

Grok Bot keeps skills in your skill library, which all your bots share, so the next bot you set up can use them too.

### Remember the project

Open `templates/01-game-feel/MEMORY.md`. Copy all of its facts into one message and say:

> Remember each bullet as its own fact for this project, word for word, without the word in brackets.

Each fact fits Grok Bot's limit of 500 characters. A long rule is split into several facts; a fact marked "continued" goes on from the one before it and is kept as its own fact.

Skip weekly routines for now. They are in `PROMPTS.md` when you want a grade on a schedule.

### First prompt

```
Run the game-vibes-getting-started skill. Ask me one question at a time. My game is <name, genre, engine, platforms>. The build to grade is <URL or path>, and evidence packs come from <CI run, test harness or manual capture>. Ask me which rubric profiles apply (`no-aiming`, `no-hazards`, `offline-only`) and tell me which other lines do not apply and will stay unmeasured.
```

Replace the angle brackets, or leave them and answer when the bot asks.

A rubric profile is a switch for a line that does not fit your game. Game Feel can set aside aiming, off-screen hazards, or online prediction. It asks you before it turns one on. If you do not have a number yet, say so. A missing measurement is marked unmeasured. It is not filled in with a guess.

### A filled example

You might paste this (Pixel Pantry is the kit's fictional cooking game; you can swap in your own title):

```
Run the game-vibes-getting-started skill. Ask me one question at a time. My game is Pixel Pantry, a browser cooking game. The build to grade is a local folder called builds/pixel-pantry-0.3, and evidence packs come from a manual capture. I do not have aiming, off-screen hazards, or online play.
```

The bot should ask one question, then wait. A first question might be which build testers actually play, or which rubric profiles apply. If you do not know a number, say so. The bot must not invent a measurement.

The sample grade below is from Game Feel's synthetic pack. It is not a grade of Pixel Pantry and it is not a grade of your game.

### Sample grade

From `templates/01-game-feel`:

```bash
node engine/lens.mjs fixtures/good-pack.json
```

The synthetic file prints verdict **PASS** and grade **100/100**, with every line measured. That is not your game. It only shows what a finished grade looks like.

More prompts (a weekly grade, an audit, a fix loop) are in [PROMPTS.md](templates/01-game-feel/PROMPTS.md).


## 2. Game Loop

Folder: `templates/05-game-loop-alchemist`.

**In Grok Bot, one tap:** open [Game Loop Alchemist in Grok Bot](https://x.ai/bot/H1Fn6ayB1j0lTHDPOQ6wJ) and press Add to Grok Bot. It asks before it installs anything, then starts its questions. The steps below are for other chats, or for setting it up by hand.

Add this when you want to know why a player takes another turn. Same paste pattern. Say "Save this as a skill." for each file, in this order:

1. `game-loop-alchemist-lens-engine`
2. `game-loop-alchemist-lens-engine-part-2`
3. `game-loop-alchemist-lens-engine-part-3`
4. `game-loop-alchemist-getting-started`
5. `opening-playtest`
6. `loop-consequence`
7. `decision-pacing`
8. `loop-agency`
9. `voluntary-replay`

Paste the facts from `MEMORY.md` in one message, the same way.

### First prompt

```
Run the game-loop-alchemist-getting-started skill. Ask me one question at a time. My game is <name or code name, genre, engine, platforms>. The build to grade is <commit and build id>. The loop change I want to check is <for example a new opening, a faster retry or a new invitation to play again>. Evidence comes from <playtest sessions, a CI run or a manual capture>.
```

The bot will also ask for time budgets, the stop point, the cohort, the bands, and how many observed cases a line needs (`minCases`). If a line has fewer cases than that number, it reads U.

Sample grade, from this folder: `node engine/lens.mjs fixtures/good-pack.json` prints verdict **PASS** and grade **100/100** on the synthetic example. The synthetic pack uses three cases per line and `minCases` 3.

## 3. HUD

Folder: `templates/09-hud-designer`.

**In Grok Bot, one tap:** open [HUD and Game UI Designer in Grok Bot](https://x.ai/bot/mnK9L6Tqeb0QEQ42eH-Kv) and press Add to Grok Bot. It asks before it installs anything, then starts its questions. The steps below are for other chats, or for setting it up by hand.

Add this when someone has to read the screen. Same paste pattern. Say "Save this as a skill." for each file, in this order:

1. `hud-designer-lens-engine`
2. `hud-designer-lens-engine-part-2`
3. `hud-designer-lens-engine-part-3`
4. `hud-designer-getting-started`
5. `live-hud-updates-and-cost`
6. `event-cues-and-recaps`
7. `wcag-luminance-and-ui-frame-gate`
8. `first-30s-onboarding-and-friction-killer`

Paste the facts from `MEMORY.md` in one message, the same way.

### First prompt

```
Run the hud-designer-getting-started skill. Ask me one question at a time. My game is <name, genre, engine, platforms>. The build to grade is <URL or path>, and evidence packs come from <CI run, test harness or manual capture>. Ask me which rubric profiles apply (`no-touch` or `touch-only`, `fixed-orientation`, `single-language`) and tell me which other lines do not apply and will stay unmeasured.
```

Those profiles cover no touch, touch only, one screen orientation, and one language.

Sample grade, from this folder: `node engine/lens.mjs fixtures/good-pack.json` prints verdict **PASS** and grade **100/100** on the synthetic example.

## 4. Bug Desk

Folder: `templates/18-bug-desk-triage`.

**In Grok Bot, one tap:** open [Game Bug Desk and Playtest Triage Director in Grok Bot](https://x.ai/bot/QoQH9RygcC3DrlwsRYwuz) and press Add to Grok Bot. It asks before it installs anything, then starts its questions. The steps below are for other chats, or for setting it up by hand.

Add this when you have notes or a broken moment. It writes local issue drafts and groups duplicates. It does not file them in your tracker.

Save skills in this order:

1. `bug-desk-triage-lens-engine`
2. `bug-desk-triage-lens-engine-part-2`
3. `bug-desk-triage-lens-engine-part-3`
4. `bug-desk-triage-getting-started`
5. `duplicate-report-grouping`
6. `minimal-repro-builder`
7. `severity-and-regression-bisect`
8. `issue-draft-and-fix-verification`

Paste `MEMORY.md` the same way as before.

### First prompt

```
Run the bug-desk-triage-getting-started skill. Ask me one question at a time. My game is <name, genre, engine, platforms>. The build to grade is <URL or path>, and evidence packs come from <CI run or manual playtest capture>.
```

The bot will also ask which bugs may block a release, and how many clean runs a flaky bug needs. Those are your decisions.

Sample grade: verdict **PASS**, grade **100/100**, on `fixtures/good-pack.json`. Synthetic.

## 5. Producer

Folder: `templates/12-parallel-game-producer`.

**In Grok Bot, one tap:** open [Game Producer and Pitch Deck Architect in Grok Bot](https://x.ai/bot/OfggwgLROtr8QF9RW2MSk) and press Add to Grok Bot. It asks before it installs anything, then starts its questions. The steps below are for other chats, or for setting it up by hand.

Add this when you want a plan, not another grade of the game itself. It reads tasks, ticket drafts, and grades, then drafts a work plan and a go or hold recommendation. Nothing is sent.

Save skills in this order. The lens skill is first. `parallel-handoffs` carries the planner.

1. `parallel-game-producer-lens-engine`
2. `parallel-game-producer-lens-engine-part-2`
3. `parallel-game-producer-lens-engine-part-3`
4. `parallel-game-producer-getting-started`
5. `decision-gates`
6. `evidence-pitch`
7. `ledger-reconciliation`
8. `milestone-scope`
9. `parallel-handoffs`

Paste `MEMORY.md` the same way.

### First prompt

```
Run the parallel-game-producer-getting-started skill. Ask me one question at a time. My game is <name or code name, genre, engine, platforms>. The milestone is <milestone>, the audience is <who decides> and the decision I need is <the ask>. The build to check is <commit and build id>. Tickets come from <tracker export file>.
```

If you have no tracker export yet, say so. The bot should keep going with a marked assumption, not a made-up ticket list.

Its routine is not weekly by default. When you want one, open section 2 of [PROMPTS.md](templates/12-parallel-game-producer/PROMPTS.md), pick a cadence, and say: "Create a routine with this prompt:" followed by the pasted text.

Sample grade: verdict **PASS**, grade **100/100**, on `fixtures/good-pack.json`. Synthetic. The folder can also print a sample plan with `node engine/plan.mjs fixtures/project.json --plan`.

## After the five are running

Each bot works alone. When you want them to share notes, the files live in the game project:

```
your-game/.grokbot-team/artifacts/<name>/
your-game/.grokbot-team/memory/
```

You do not have to create that folder on day one. When a file is missing, the reader continues and says so. It does not invent the missing data. The full map is [docs/TEAM-MAP.md](docs/TEAM-MAP.md).

A worked example of HUD and Bug Desk on a fictional cooking game is [examples/pixel-pantry/](examples/pixel-pantry/). The grades there are synthetic. They show a before and after, not a promise about your game.

## Words this kit uses

| Word | Plain meaning |
|---|---|
| Template, bot | The same thing: one folder of skills and prompts you add to your chat. |
| Skill | One `SKILL.md` file. You paste it and ask the bot to save it. |
| Short name | What the rest of the kit calls the bot (Game Feel, Game Loop, HUD, Bug Desk, Producer). |
| Full name | The title at the top of the folder (for example Game Feel Director). |
| Evidence pack | One JSON file of measurements for one build. |
| Grade | A score out of 100. |
| Verdict | PASS, CONDITIONAL, BLOCKED, or INVALID. See the [FAQ](FAQ.md). |
| Unmeasured (U) | You did not capture that line. It scores 0. It is not a defect you failed to notice. |
| Coverage | How much of the rubric was measured. `1` means every line. |
| Lens, engine | The program `engine/lens.mjs` that computes the grade. |
| Preview | Works, tests pass, not held to the release standard. |
| Shipping | Held to the release standard. The starter team is all shipping. |

## Where to go next

- What is ready, preview, or missing: [READINESS.md](READINESS.md)
- Every bot, with when to use it: [TEMPLATES.md](TEMPLATES.md)
- Paste steps written once, for any bot: [INSTALL.md](INSTALL.md)
- Stuck on a grade or a name: [FAQ.md](FAQ.md)
- Rolling the kit into a project that already has builds and a tracker: [ADOPTING.md](ADOPTING.md)
- Which bots hand which files: [docs/TEAM-MAP.md](docs/TEAM-MAP.md)
