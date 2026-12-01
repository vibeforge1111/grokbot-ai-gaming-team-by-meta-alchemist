# Changelog

All notable changes to Game Loop Alchemist (`gbf-05-game-loop-alchemist`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.1.0] - 2026-12-01

### Added

- Approved rubric profiles `no-setback` (`pacing:2` N/A, `pacing:1` takes 20 points) and `chart-driven-pacing` (`pacing:1` N/A, `pacing:2` takes 20 points) so games without setbacks or with chart-fixed input timing can reach PASS once owner-approved.
- Exact band-level fixtures (`#level0`, `#level1`, `#level2`, `#level3`, `#no-mincases`) for all 10 rubric lines in `engine/lens.spec.json`, covering every share threshold and confirming that missing `minCases` gives U.
- `handoffs` field in `template.json` matching `HOW-TO-USE.md`, second-coder blind check guidance in the readback skills, and explicit stop conditions across all five domain skills.

### Changed

- Rubric `gbf-05-game-loop-alchemist` updated to v2.1.0: `profile.bands.minCases` is now required on every line (an omitted `minCases` yields U instead of letting one case earn level 4); `minCases` is documented directly in `RUBRIC.json` and `RUBRIC.md`; replaced internal migration copy with plain wording.
- Removed the 490 lines of embedded secondary example fixtures from `skills/voluntary-replay/SKILL.md` so the skill stays concise when pasted into a chat.
- Added `minCases` to `PROMPTS.md`, split stacked onboarding questions, added sample-size and Wilson interval guidance (3 is the synthetic floor; 5 or more testers is the usual minimum for a real share), and pointed skills-only installs to the real-pack instructions in `game-loop-alchemist-lens-engine`.

## [1.0.1] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- Both example packs and the session notes show three distinct participants with their own timings, in place of one case cloned three times.
- README and HOW-TO-USE open with what the bot does; the `minCases` note sits below and says what happens when it is not set.
- The handoff table gained two missing inputs and two readers.

## [1.0.0] - 2026-11-26

### Added

- First shipping release. `profile.bands.minCases` is now in the engine and in the getting-started profile. A line with fewer observed cases than that number reads U.
- The synthetic worked example and the rhythm pack use three cases per line (four on the rhythm return line) and `minCases` 3.
- Vendored lens-kit 1.3.1.

## [0.1.0] - 2026-11-25

### Added

- Preview release of Game Loop Alchemist: Map what the player chooses, what changes, and why the next turn is worth taking. Measure the core loop, its pace and the freedom to stop. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rewritten from scratch for any game; replaces a held-back version that assumed one shooter.
- Rubric `gbf-05-game-loop-alchemist` 2.0.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `loop-report` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `feel-findings`, `cohort-report`.
- Shared memory: reads `decisions`, `releases`, `balance`; writes `decisions`.
