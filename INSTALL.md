# Install

Created by @meta_alchemist (https://x.com/meta_alchemist).

New here? Read [Get started with your AI gaming team](GETTING-STARTED.md) first. This page is the install reference those steps come from. If you get stuck, see [FAQ.md](FAQ.md).

In Grok Bot, every template is a published bot you add from its link (Option A). You can also set one up by hand (Option B) or use the files with another agent (Option C). Each template's `HOW-TO-USE.md` repeats the steps with its own skill names.

## Option A: Add to Grok Bot (one tap)

Every template is a published Grok Bot listing. Its link is in [TEMPLATES.md](TEMPLATES.md) and in the template's `HOW-TO-USE.md`, and looks like this:

```
https://x.ai/bot/<id>
```

1. Open the link and press **Add to Grok Bot**. Not sure which bots you need? Add the [AI Gaming Team](https://x.ai/bot/tJRGYllknOOnY4nQ6oi87) first. Tell it about your game, and it recommends bots and installs the ones you pick.
2. On its first run the bot says what it will install and waits for your yes. Then it copies its template from this repo at a fixed commit, saves the skills to your skill library (all your bots share it, so a skill with the same name is replaced), saves its working rules to memory, and runs the bundled sample grade.
3. It starts its getting-started skill and asks you one question at a time: your game, the build, where evidence packs come from, and a few owner decisions. Answer them.
4. Use the prompts in the template's `PROMPTS.md`: setup, routine, audit, polish loop and outside judge prompts. Routines are not added for you. Create the ones you want with Option B step 3.

Searching the Grok Bot marketplace by name may not find these bots, so use the links.

## Option B: Manual setup in Grok Bot

Works in any Grok Bot, no link needed.

1. **Skills.** Open the template's `skills/` folder. For each skill, paste the whole `SKILL.md` into a Grok Bot chat and say:
   > Save this as a skill.

   Save the `*-lens-engine` skill and its `*-lens-engine-part-*` skills first (together they carry the engine code), then the `*-getting-started` skill, then the rest. Every `SKILL.md` is under 64 KB, so each one fits one paste. Paste the whole file, including the `---` block at the top.

   Grok Bot keeps skills in your skill library, which all your bots share. Skill names are unique across the kit, so one template's skills never replace another's. Saving a skill again replaces the older copy, which is how you update it.
2. **Memory.** Open `MEMORY.md`. Paste all of its facts in one message and say:
   > Remember each bullet as its own fact for this project, word for word, without the word in brackets.

   Each fact is at most 500 characters, the most Grok Bot keeps in one fact. A long rule is split into several facts; a fact marked "continued" goes on from the one before it and is kept as its own fact. You can also paste one fact at a time and say "Remember this for this project."
3. **Routines.** Open `PROMPTS.md`, section 2. For each routine prompt say:
   > Create a weekly routine with this prompt: <paste>
4. **Start.** Say:
   > Run the <template>-getting-started skill.

## Option C: Other agents (Cursor, Claude Code, Codex, Gemini CLI)

The skills are plain markdown files with YAML frontmatter, so most agent tools can load them.

| Tool | Where skills go |
|---|---|
| Cursor | `.cursor/skills/<name>/SKILL.md` in your repo |
| Claude Code | `.claude/skills/<name>/SKILL.md` in your repo or your user skills folder |
| Codex | the skills or instructions folder your Codex setup reads, or reference the file from `AGENTS.md` |
| Gemini CLI | reference the file from `GEMINI.md`, or paste it as context |

Then copy the template's `engine/` and `fixtures/` folders into your repo so the agent can run:

```bash
node engine/lens.mjs fixtures/good-pack.json   # synthetic worked example
node engine/lens.mjs your-pack.json            # your build
```

Routines are a Grok Bot feature. In other tools, run the routine prompt on a schedule with your CI or a cron job, or just paste it when you want a grade. The README also has a one-line how-to for Claude Projects, ChatGPT Custom GPTs or Projects, and Gemini Gems: paste or upload the same `SKILL.md` files, then use the first prompt.

## More than one template on the same game

Install each template as its own bot (or its own skills folder). They do not talk to each other directly: they exchange files in your game project under `.grokbot-team/artifacts/` and share an append-only memory under `.grokbot-team/memory/`. Each template's `HOW-TO-USE.md` has a "Works with other templates" section listing what it reads and writes. The `engine/` folder you copy in Option C includes `team-memory.mjs`, the helper that reads, writes and lints that memory. Set `GROKBOT_TEAM_SALT` in your environment before any template records anything about a player or account. See the [team map](docs/TEAM-MAP.md).

## Check an install

```bash
cd templates/<slug>
node tests/test-lens-contract.mjs
node tests/lens-negative-fixtures.mjs
```

Both print `"status":"PASS"` when the engine, rubric and recipe agree.
