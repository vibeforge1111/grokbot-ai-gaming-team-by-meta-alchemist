# Changelog

All notable changes to Living AI NPC and Lore Architect (`gbf-14-living-npc-lore`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.1.0] - 2026-12-01

### Added

- Approved rubric profiles `no-cross-scene-memory` (`memory:1` and `memory:2` N/A, `retained-after-reset` not applicable, remaining lines reweighted to 12.5 each) and `no-reveal-gates` (`canon:2` N/A, `canon:1` takes 20 points, `early-reveal` not applicable) so stateless NPCs or games without reveal gates can reach PASS once owner-approved.
- Exact band-level fixtures (`#level0`, `#level1`, `#level2`, `#level3`, `#no-mincases`) for all 10 rubric lines in `engine/lens.spec.json`, covering every share threshold and confirming that missing `minCases` gives U.
- `handoffs` field in `template.json` matching `HOW-TO-USE.md`, and explicit stop conditions across all five domain skills.

### Changed

- Rubric `gbf-14-living-npc-lore` updated to v2.1.0: `profile.bands.minCases` is now required on every line (an omitted `minCases` yields U instead of letting one case earn level 4); `minCases` is documented directly in `RUBRIC.json` and `RUBRIC.md`.
- Upgraded the held-out panel method, `fixtures/good-pack.json` and `fixtures/scene-book.md` to require at least two independent anonymous reviewers per held-out turn with an explicit agreement rule.
- Split stacked onboarding questions in `living-npc-lore-getting-started`, pointed skills-only installs to the real-pack instructions in `living-npc-lore-lens-engine`, defined "P0" in `README.md`, and listed `engine/lens.spec.json` and the bundled pack producer in `README.md`.

## [1.0.1] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- Every line in the worked example has three distinct cases, each with its own locator in the scene book, in place of one case cloned three times.
- README and HOW-TO-USE open with what the bot does; the `minCases` note sits below.
- The note that one observed case can earn level 4 now says it applies only when `minCases` is not set.
- HOW-TO-USE points at the kit's pack writer, so nobody hashes a real pack by hand.

## [1.0.0] - 2026-11-26

### Added

- First shipping release. `profile.bands.minCases` is now in the engine and in the getting-started profile. A line with fewer observed cases than that number reads U.
- The synthetic worked example uses three cases per line and `minCases` 3. For generated dialogue, the getting-started skill asks for at least that many runs of each probe.
- Vendored lens-kit 1.3.1.

## [0.1.0] - 2026-11-25

### Added

- Preview release of Living AI NPC and Lore Architect: Design what an NPC can remember, how it responds and which version of a world fact it may reveal. Audit those decisions against scoped transcripts and traces. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rewritten from scratch as an NPC memory and lore workflow; replaces a held-back combat audit.
- Rubric `gbf-14-living-npc-lore` 2.0.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `dialogue-draft` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `access-report`.
- Shared memory: reads `decisions`, `releases`; writes `decisions`.
