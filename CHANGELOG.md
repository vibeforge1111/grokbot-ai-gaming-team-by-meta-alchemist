# Changelog

All notable changes to the kit are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Each template also keeps its own `CHANGELOG.md`; see [docs/VERSIONING.md](docs/VERSIONING.md).

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

### Added

- Live Grok Bot links. Every template is a published Grok Bot listing, and its `template.json` now carries the web link Grok Bot's "Copy link" gives (`https://x.ai/bot/<id>`) as `install.grokBotShareLink`, with `shareLinkStatus` "live". Option A in each `HOW-TO-USE.md`, the README Start here Setup line, the catalog's Grok Bot column, the README bot lists and the starter-five sections of GETTING-STARTED.md link it. The README, the catalog, INSTALL.md, GETTING-STARTED.md and the FAQ also link the [AI Gaming Team](https://x.ai/bot/tJRGYllknOOnY4nQ6oi87) listing, which picks bots for a game and installs them after the owner's yes. "Share link coming soon" is gone. The schema accepts the web link as well as the in-app `grokbot://` form; the validator checks that a live link is one of the two and that `HOW-TO-USE.md` links it, with two negative tests. Every template took a patch version.
- `firstSend` in every `template.json`: one line on what the owner sends to start the first real job, for example "a 20 to 30 second clip of your core action". Each getting-started skill says it in a new "Send this first" step right after the sample grade, so the first real job starts in the same conversation (Grok Bot's suggestion after staging the listings). The README Start here block shows it. The validator checks the skill says the line, with a negative test. Every template took a patch version.
- `spec/recipe.schema.json` lists the avatar shapes and colours Grok Bot accepts, so the validator fails on any other (with a negative test). Twenty recipes used a value Grok Bot refused when staging listings (circle, octagon, bolt, hexagon, bubble and diamond; purple, teal, amber and slate) and now use the nearest accepted one. Each took a patch version.
- Every memory fact in the kit is at most 500 characters, the most Grok Bot keeps in one fact (a Grok Bot install test had 5 of 9 Game Feel facts refused). `scripts/lib/memory-facts.mjs` splits a longer text at sentence ends, keeps the installed draft and branch rules whole, and starts each later fact with its label and "(continued)", or names the fact it continues when there is no label. The TEAM fact is built split. 96 of 266 facts were split, and the longest sentences of six onboarding facts were reworded as shorter ones. A validator gate checks the limit, with a negative test. A template may now carry up to 20 facts.
- Install steps (INSTALL.md, GETTING-STARTED.md, the FAQ, the README and every `HOW-TO-USE.md`) say Grok Bot keeps skills in the skill library that all your bots share, that you paste each `SKILL.md` whole with its `---` block, that a fact marked "continued" is saved as its own fact, and that all of a template's facts can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."). In a Grok Bot test both ways saved all 16 Game Feel facts word for word, so a starter bot is now 10 or 11 messages to set up instead of 15 to 19. Every template took a patch version.
- A first-time user test of the starter path (a coding tool, a plain chat, and Grok Bot on paper) led to these changes. Every template's getting-started skill now opens with "The first session": how many questions there are, that "I'm not sure" is a fine answer, what the session ends with (the answers and a capture list, then the first real grade), and what to do in a chat that cannot run programs (give the answers as JSON, record NOT_RUN, never estimate).
- GETTING-STARTED.md: how long a paste install takes, a check that the engine pastes were not cut off, and a short path for a chat that cannot run programs (leave out the `-lens-engine` skills). The FAQ answers the same question.
- Engine skills bigger than 64 KB are now split into parts (`<engine>-part-2`, `<engine>-part-3`) by the template builders (`scripts/lib/skill-parts.mjs`), so every `SKILL.md` in the kit fits one paste into a chat. A part carries whole files and never cuts one in two. The first part lists the others and stops the bot from grading when one is missing.
- Validator checks that every `SKILL.md` is at most 64,000 bytes, that engine parts follow their engine skill in order, and that no two templates ship a skill with the same name. Each check has a negative test.
- One source for the kit's counts (`scripts/lib/counts.mjs`, read from each `template.json` status) and `tests/counts.test.mjs`, which reads every public doc and fails when a count of templates, shipping bots or previews disagrees with it, when a "(preview)" label sits on a shipping template, or when a retired count comes back.
- Validator gates: the memory fact that names a pack's metric groups must match the worked example, files bundled inside an engine skill must match the files on disk, and a vendored pack producer must match the shared one. Each gate has a negative test.
- `docs/assets/ai-game-team-4x5.png`, a diagram of the 30 bots for posts.
- Preview templates for Multiplayer Netcode and Bot-Swarm (04), TSL and WebGPU Shader (07), Procedural World and Biome (08), Gaussian Splat Cleaner (16), Studio Director (29), and Game Clipmaker (30). Each has a shared lens-kit, a pack producer that can write a receipt, a synthetic worked example, and honest ship blockers in its README. Studio Director is 29 and Game Clipmaker is 30, so existing numbers stay stable.
- Support Desk (23), Ledger (24), Matchmaking (25), Balance Patch (26), Retention (27), and App Store (28) are now 1.0.0 shipping. They use shared lens-kit 1.3.1, write a pack with a producer receipt, and grade from owner-supplied intake or exports rather than the template's own source.
- Playtest and Performance (02) now has `engine/build-pack.mjs` to write a pack and a receipt. It stays preview until it has worked examples from at least two real games and a live capture grade.
- A five minute quickstart on the README, the starter team in GETTING-STARTED.md with copy-paste first prompts, and an FAQ.
- A Start here block on every template README: what it does, when to use it, setup, a first prompt, and the synthetic sample grade. `npm run catalog` refreshes that block and the catalog.
- README sections for what the kit helps with, how the same plain files work in Grok Bot, Claude, ChatGPT, Codex, Cursor, and Gemini, and what else is in the repo (rubrics, team map, shared memory, validator, versioning, MIT license).
- A single "set up my AI gaming team" prompt on the README, plus a small starter-team handoff diagram that points at the full team map.
- [READINESS.md](READINESS.md), an honest status line for every shipping, preview, and missing template.
- Pipeline pages for templates 23 to 28.
- Playtest and Performance Director (02) as a 0.1.0 preview: journeys, frame time, and a local evidence pack, with honest ship blockers in its README.
- lens-kit 1.3.1: optional `profile.bands.minCases`. A line with fewer observed cases than that number reads U.

### Changed

- Template names and summaries say they are for games, with the words people search for in Grok Bot's marketplace near the front. New names (23 in all): Playtest and Performance Director is now Game Playtest and Performance Director; Prop and Rig Director is now Game Prop and Rig Director; TSL and WebGPU Shader Alchemist is now WebGPU Game Shader Alchemist; Procedural World and Biome Architect is now Procedural Game World and Biome Architect; Trailer Director is now Game Trailer and Devlog Director; Environment Design Director is now Game Level and Environment Design Director; Parallel Game Producer and Pitch Architect is now Game Producer and Pitch Deck Architect; Sound Effects and Adaptive Music Director is now Game SFX and Adaptive Music Director; Living AI NPC and Lore Architect is now Living AI NPC and Game Lore Architect; Server Fairness & Anti-Cheat Guard is now Game Server Fairness & Anti-Cheat Guard; Gaussian Splat Cleaner is now Gaussian Splat Cleaner for Game Worlds; 2D Sprite Atlas & Hitbox Packer is now 2D Game Sprite Atlas & Hitbox Packer; Playtest Bug Desk and Repro Triage Director is now Game Bug Desk and Playtest Triage Director; Store Page & Presskit Director is now Game Store Page & Presskit Director; Access, Input and Localization QA is now Game Accessibility, Controls and Localization QA; Live Service, Payments and Trust is now Live-Service Game Saves, Payments and Trust; Community Support and Moderation Desk is now Game Community Support and Moderation Desk; Prize, Refund and Entitlement Ledger is now Game Prize, Refund and Entitlement Ledger; Matchmaking and Region Lobby Fill is now Multiplayer Matchmaking and Lobby Fill; Live-Ops Balance Patch Director is now Game Balance and Live-Ops Patch Director; Retention and Cohort Analytics is now Game Retention and Player Cohort Analytics; Mobile App Store Submission is now Mobile Game App Store Submission; Studio Director is now Game Cinematics Studio Director. Folders, skill names and rubrics are unchanged, so nothing a user saved breaks. 29 summaries and bot profile descriptions now speak to game makers in game terms.
- The README's Game Feel prompt and the whole-team prompt read the getting-started skill first, say the engine is already in each template's `engine/` folder (so a coding tool does not write it again), and name the folder to run commands from. The README says what the first session ends with.
- Engine skills, ENGINE memory facts and the TEAM fact no longer tell a full clone to rewrite engine files that are already on disk. The TEAM fact says the `.grokbot-team/` folders are absent on a first run and what to do until `GROKBOT_TEAM_SALT` is set. Every template took a patch version.
- Game Feel's full name is "Game Feel Director" everywhere (the README and GETTING-STARTED said "Game Vibes Director"). Game Feel and HUD ask for the build ids in plain words, with a label when there is no git.
- Renamed the skills that more than one template shipped under the same name, so saving one template's skills can no longer overwrite another's: `entry-scene-optional-interactions` (03 and 11) and `file-to-shared-ledger` (22 to 28) now start with each template's short name, for example `prop-rig-entry-scene-optional-interactions` and `support-desk-file-to-shared-ledger`. Those templates take a major version. The others take a minor version for their new engine parts.
- The README, INSTALL, GETTING-STARTED, the FAQ, the skill format and every template's install order name the engine parts and say to save them right after the engine skill.
- The README opens with one sentence on what the kit is, the counts (30 templates: 23 shipping, 7 previews), a quick start of three steps, and one plain line for each bot. A test keeps the counts and the bot list in step with the manifests.
- One shared pack producer for the seven preview templates (`shared/lens-kit/build-pack.mjs`). It reads its file list from each template's own lens (`node engine/build-pack.mjs --groups`), refuses a real pack whose evidence files are missing, and prints one readable line on bad input. Before this, six of the seven previews carried Playtest's file list, and a missing evidence file was replaced with a stand-in.
- lens-kit 1.3.2: a pack the engine refuses (INVALID) now exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0, as the FAQ already said.
- Every Start here block says what you need before you begin. Node is needed only to run the grader.
- The team map no longer draws evidence packs as handoffs between templates. A pack is built for one template's own lens.
- Public install and Start here blocks now lead with paste-into-any-chat steps. Founder-only TODO comments are gone from public docs. The pairing guide is written for any AI, not only Grok Bot.
- Human-facing counts now say 23 shipping templates and 7 previews, with none missing. Pipeline pages for Support Desk (23) through App Store (28) no longer describe them as previews.
- The template catalog now shows the short name, the full name, and when to use each bot, and it points newcomers at the starter team before the full table.
- Human-facing docs now say **Share link coming soon** when no live `grokbot://` id exists. Setup always leads with the paste steps. Importing `recipe.json` is mentioned only as an optional alternative if you see that action.
- Game Loop Alchemist (05) and Living AI NPC and Lore (14) are now 1.0.0 shipping. The engine honors `minCases`, the getting-started skills ask for it, and the synthetic examples use three cases per line.
- GETTING-STARTED.md is written for any chat, not only Grok Bot, and includes a filled first-prompt example.
- Shipping templates and the starter vendor lens-kit 1.3.1 as a patch release. Templates that do not set `minCases` grade as before.
- The starter team is now five bots: Game Feel, Game Loop, HUD, Bug Desk, and Producer. Game Loop joins the team. It does not replace Producer.

### Removed

- The README hero banner and the unused `docs/images/` files. The visuals were not a good fit. This pass focuses on content and readiness.

### Fixed

- The pipeline guide's per template table now lists all 30 pages, marks only the seven previews, and no longer splits off templates 23 to 28 or labels them previews.
- lens-kit 1.4.0 and the producer, from blind judging round 4:
  - Flashes are counted from peak to trough (WCAG 2.3.1), so a flash ramped over several frames counts once instead of zero times, and a fast hard flash is no longer counted once per frame.
  - A fired release blocker joins the line's ticket for the same field instead of drafting a second ticket.
  - A type error names the field that has the wrong type. A miss on a level 4 condition says "misses the level 4 bar", not "fails", since the line still passes.
  - A line bound to profile keys names the missing key when it reads U, and `--groups` lists the row bindings.
  - A template's own intake checks (`engine/check-intake.mjs`) travel in its lens-engine skill. The lens names them, so the producer refuses to build without the file instead of skipping the checks.
  - The producer never stamps a ready real pack past those checks, and scans a real pack's folder for secrets before stamping.
  - The validator checks that memory, skills and docs name the current template and rubric versions, and the builders read memory facts from memory.json so a version bump reaches MEMORY.md.
- lens-kit 1.3.9: a line that reads U because one field is missing still lists the failures the engine did measure on it, and drafts their ticket. Before, a measured failure (3 clipped captions) disappeared whenever a sibling field was absent. An impossible value or a wrong type still surfaces nothing.
- lens-kit 1.3.8: an impossible value on a release blocker's field (9 failures out of 5 tests) no longer fires the blocker while its line reads U. The blocker is unmeasured instead, which still keeps the verdict from PASS. A review flag that is not true or false reads U instead of a failure. RUBRIC.md now labels the rubric hash as the rubric hash, with no placeholder profile name.
- Memory facts in eight of the shipping templates named metric groups that the engine no longer reads, so a bot that followed them built packs whose lines read unmeasured.
- Text that did not apply was removed from installed skills and facts: a frame-time line in templates with no frame-time check, a test-harness sentence, a stale preview sentence in six of the shipping templates, and an internal block in fourteen manifests.
- Three producers could put personal data or an unearned pass into a pack. Retention (27) copied refused rows into its pack, Ledger (24) wrote full payout addresses into an artifact, and Support Desk (23) passed when safety answers were missing. All three are fixed, with tests.
- Producers for 23 to 28 no longer fill in a passing authority result when the input has none, and bundled synthetic samples can no longer be relabelled as real.
- The contract test in each template runs in a folder written from the lens-engine skill alone. Checks that need files the skill does not carry report NOT_RUN.
- FAQ: the preview list now includes Playtest (02), and a stale open question about pipeline pages is gone.

## [1.0.1] - 2026-11-25

### Changed

- 03 Prop and Rig and 11 Environment Design are now 2.0.0: their shared optional entry-scene skill is renamed `entry-scene-optional-interactions` (same method; the old name carried an internal codename). Re-save it under the new name if you installed it.

## [1.0.0] - 2026-11-25

First public release.

### Added

- 15 shipping templates: 01 Game Feel, 03 Prop and Rig, 06 Economy, 09 HUD and Game UI, 10 Trailer, 11 Environment, 12 Parallel Game Producer, 13 Sound Effects and Adaptive Music, 15 Server Fairness and Anti-Cheat, 17 Sprite Atlas and Hitbox, 18 Bug Desk, 19 Store Page and Presskit, 20 Streamer Scout and Patch Notes, 21 Access, Input and Localization, and 22 Live Service and Trust. The [catalog](TEMPLATES.md) lists them with versions. Template numbers stay stable across releases.
- 8 preview templates (they work and their tests pass, but are not yet held to the release standard): 05 Game Loop Alchemist, 14 Living AI NPC and Lore, 23 Support and Moderation Desk, 24 Prize, Refund and Entitlement Ledger, 25 Matchmaking and Region Lobby Fill, 26 Live-Ops Balance Patch, 27 Retention and Cohort Analytics, and 28 Mobile App Store Submission. Each README lists what it needs before it can ship.
- Team map ([docs/TEAM-MAP.md](docs/TEAM-MAP.md)): every template declares what it produces and consumes, with a schema per artifact in [spec/artifacts/](spec/artifacts/). Each getting-started skill says where to look for each input and to continue with a marked assumption, never invented data, when one is missing. Every template still works alone.
- Shared team memory ([docs/SHARED-MEMORY.md](docs/SHARED-MEMORY.md)): an append-only store in the game project's `.grokbot-team/` folder (committed in a private repository, kept out of a public one) with a schema, a no-dependency helper that every template carries, salted hashing of subject ids and a lint that rejects personal data and secrets.
- Versions ([docs/VERSIONING.md](docs/VERSIONING.md)): a semver `version`, `teamSpec` and `compat` in every template, a Keep a Changelog file per template, a test that rejects a breaking change without a major bump, and `npm run compat`, which reports OK, WARN or BREAK for every pair of templates that exchanges artifacts.
- Owner-selected not-applicable rubric profiles (for example no-aiming, no-store, no-spectator-mode, no-streamer-mode, single-input) that can be combined, so a game without a feature can still reach PASS ([docs/RUBRIC_GUIDE.md](docs/RUBRIC_GUIDE.md#applicability)).
- Kit: spec, JSON schemas, validator, scrub check, link check, artifact check, starter template and scaffolder, catalog generator, CI on Node 18, 20 and 22. Guides for game design pipelines, pairing with other LLM tools, bridging to your own computer, and rubrics and polish loops. Worked example: Pixel Pantry, two builds of a browser cooking game.

### Changed

- Engine (lens-kit) 1.3.0: case-row checks used by the rewritten templates, build-scope receipts, combinable profiles, and release blockers that stop applying when a profile marks their line not applicable. Every shipping template grades its worked example exactly as on 1.2.0.
- Shipping rubrics 1.2.0: genre-neutral line, pillar and anchor wording (ids, weights, conditions and pass marks unchanged). Rubric 19 is now `gbf-19-store-presskit-director`.
- Evidence pack names made genre-neutral before the first release (rubrics that name them are now 1.3.0): for example `heldFire` is `heldInput`, `aim` is `targeting`, `weaponSilhouette` is `attachedPropSilhouette`, `loot` is `randomRewards`, `framing916` is `cropFraming`, `matchLines` is `playFindings`, `spectate` is `spectatorPolicy` and the worked journey in 21 is title screen, core play, results and play again. Every worked example grades exactly as before; each template's changelog lists its renames. Two more thresholds moved into the game profile (18's P0 response hours) alongside 10's true peak and 13's spatial direction floor.
- Skills renamed where a name tied the template to one genre, tool or store (each template's changelog lists them), and every template reviewed end to end for plain wording, broken flows and examples from several genres.
- Rubrics carry case receipts bound to the build, empty evidence earns U, measured release blockers in 20, 21 and 22 set the grade to zero, and every send, post, ticket and submission is a local draft for the human.

### Not included yet

| Held back | Why |
|---|---|
| 02 Playtest and Performance Director | Held back after outside review |
| 04 Multiplayer Netcode and Bot-Swarm Director | Held back after outside review |
| 07 TSL and WebGPU Shader Alchemist | Held back after outside review |
| 08 Procedural World, Biome and Encounter Architect | Held back after outside review |
| 16 Gaussian Splat and 3D World Cleaner | Held back pending evidence from a working build |
| Game Clipmaker | Held back. Trailer Director covers clip selection in this release. |
