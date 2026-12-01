# Changelog

All notable changes to Game Clipmaker (`gbf-30-game-clipmaker`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [0.2.0] - 2026-12-01

### Changed

- HOW-TO-USE names each intake file and its fields, says `node engine/build-pack.mjs --groups` lists them, and says a real pack with missing files is refused. The old route of copying the sample pack and setting synthetic to false is gone, because an unstamped real pack grades INVALID.
- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The pack producer is now the kit's shared one. It reads its file list from this template's own lens (`node engine/build-pack.mjs --groups`) and refuses a real pack whose evidence files are missing. The old producer wrote a stand-in file for a missing one, and read Playtest's file list in place of this template's.
- The getting-started skill asks one thing per question, covers every profile key the lens reads and names the key.
- Each evidence skill names every field the lens reads with its unit, its output and a stop condition.
- Other players' names, chat and voice are always hidden before a clip leaves the machine. Stated in the skills, README, HOW-TO-USE and a memory fact.
- A peak moment and a timecode are defined, with a ranking order and an overlap rule.
- A new step writes the clip list, with a synthetic example file.
- The worked example agrees with itself: five moments, five durations.
- Ship blockers say the lines count what is listed and do not prove the list holds the best moments.
- Docs say a person hides other players' names, chat and voice, and that the bot only lists what to hide and counts the misses. The allowed number of misses is written as 0.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [0.1.0] - 2026-11-26

### Added

- Preview release of Game Clipmaker: Grade peak-moment detection and a local clip list from gameplay recordings, then write ticket drafts. Trailer Director still covers trailer-shaped cuts; this bot finds in-match moments. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-30-game-clipmaker` 0.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Pack producer `engine/build-pack.mjs` that can write artifact bytes and a lens-kit 1.3.1 producer receipt from owner-supplied files.
