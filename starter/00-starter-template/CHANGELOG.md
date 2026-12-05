# Changelog

All notable changes to First Session Director (starter) (`kit-00-starter-template`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.1.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` says this starter has no Grok Bot listing (it is the template you copy), in place of "Share link coming soon".

## [1.1.4] - 2026-12-05

### Changed

- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a link to a playable build, or a 2 minute recording of a new player's first session, plus the platform it runs on). `template.json` carries that line as `firstSend`.

## [1.1.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "circle" is now "blob". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

## [1.1.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). The generated TEAM fact is split at sentence ends into facts that each start with their label and "(continued)". The words are unchanged.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It also says the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [1.1.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [1.1.0] - 2026-12-04

### Added

- `starter-template-lens-engine-part-2`: the files bundled with `starter-template-lens-engine` are now split across 2 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `starter-template-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of First Session Director (starter): Starter example: grades the first session of a game for time to fun, clarity, friction, stability and a reason to return.
- Rubric `kit-00-starter-template` 1.0.1 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads only the owner's game profile and evidence pack.
- Shared memory: reads `decisions`; writes `decisions`.
