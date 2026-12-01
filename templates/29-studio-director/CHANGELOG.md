# Changelog

All notable changes to Studio Director (`gbf-29-studio-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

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
- The three evidence skills have real steps, named fields, outputs and stop conditions. A continuity break is defined by six things to compare.
- New steps write the work plan with the export plan inside it. A media export manifest is written only for files a person already exported.
- A real pack needs one reference file under `captures/`, because a receipt needs a capture or a trace. Documented in the skill, README and HOW-TO-USE.
- Hands to names the real readers, and the manifest format no longer claims the bot exports files.
- Ship blockers say that nothing looks at a picture and that no real pack has been graded yet.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [0.1.1] - 2026-12-01

### Fixed

- The copy of `fixtures/good-pack.json` inside the `studio-director-lens-engine` skill and `recipe.json` now matches the file on disk (it was missing the `art-reel` capture artifact), so a recipe-only install grades the same example as a folder install.

## [0.1.0] - 2026-11-26

### Added

- Preview release of Studio Director: Grade cinematic continuity, shot coverage, and a local export plan for any game, then write a work plan and ticket drafts. Trailer Director still covers trailer cuts; this bot plans the shoot or stills sequence. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-29-studio-director` 0.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Pack producer `engine/build-pack.mjs` that can write artifact bytes and a lens-kit 1.3.1 producer receipt from owner-supplied files.
