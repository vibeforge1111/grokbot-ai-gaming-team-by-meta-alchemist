# Changelog

All notable changes to Game Loop Alchemist (`gbf-05-game-loop-alchemist`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.6.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/H1Fn6ayB1j0lTHDPOQ6wJ, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [1.6.4] - 2026-12-05

### Changed

- The one-line summary and the bot profile's description speak to game makers in game terms: "Map what the player chooses, what changes, and why the next turn is worth taking. Measure your game's core loop, its pace and the freedom to stop."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (one paragraph on what the player does every minute, or a 1 to 2 minute clip of one full loop). `template.json` carries that line as `firstSend`.

## [1.6.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "circle" is now "blob". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

## [1.6.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
- The audit contract fact is split in two; the skills still carry it whole.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [1.6.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [1.6.0] - 2026-12-04

### Added

- `game-loop-alchemist-lens-engine-part-2` and `game-loop-alchemist-lens-engine-part-3`: the files bundled with `game-loop-alchemist-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `game-loop-alchemist-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.
- `tests/test-lens-contract.mjs` reads the lens-engine skill together with its parts when it checks that the engine is embedded byte for byte.

## [1.5.0] - 2026-12-02

### Added

- `engine/check-intake.mjs` and `tests/check-intake.test.mjs` refusing stale `gitSha`, `liveSha` or `scope` entries in `artifacts.json` and missing row-binding profile keys (`goalKey`, `stateKey`, `consequenceKey`, `choiceKey`, `cohort`, `window`) before sealing a pack.
- Unit test in `tests/evidence.test.mjs` verifying that one failed deterministic state transition out of four drops `consequence:1` to level 0.

### Changed

- Rubric `gbf-05-game-loop-alchemist` updated to v2.5.0 (lens v2.4.0): made `consequence:1` (deterministic scripted state transitions) all or nothing (`equalShare == 1`, tier `zero`) instead of sharing comprehension bands (`profile.bands`) with unaided readbacks, and labelled unreachable level 1 to 3 anchors.
- Updated `game-loop-alchemist-getting-started` to reference all seven files embedded in `game-loop-alchemist-lens-engine` and note that `fixtures/example-intake/` and `fixtures/session-notes.md` live in the repo checkout.

### Fixed

- Aligned all ten capture and trace receipt files under `fixtures/example-intake/` verbatim with `fixtures/session-notes.md` (matching `p1`, `p2`, `p3` verbatims and removing undocumented pilot rows).

## [1.4.0] - 2026-12-02

### Added

- Profile-bound `rowBinding` keys (`goalKey`, `stateKey`, `consequenceKey`, `choiceKey`) and `baseline` comparison (`baseline != expected`) on `agency:1` in `RUBRIC.json` and `engine/lens.spec.json`, with negative fixtures (`#expected-mismatch` on all four lines and `#baseline-equals-expected` on `agency:1`).
- Populated all ten evidence files under `fixtures/example-intake/` with labelled synthetic playtest rows and trace timestamps.
- Contract tests in `tests/evidence.test.mjs` verifying that a single forced continuation (`honored: false`) below `minCases` still blocks release and drafts a ticket, and that `tests/lens-negative-fixtures.mjs --case opening:1#level3` checks exact numeric level expectations.
- `loop-report` item fields table (`kind`, `finding`, optional `lineId`, `packId`, `forTemplate`) in `game-loop-alchemist-getting-started` matching `spec/artifacts/loop-report.schema.json`.

### Changed

- Rubric `gbf-05-game-loop-alchemist` updated to v2.4.0 (lens v2.3.0): bound row `expected` fields to approved profile keys on `opening:1`, `consequence:1`, `consequence:2` and `agency:1`, and required a distinct `baseline` on `agency:1`.
- Split stacked onboarding questions in `game-loop-alchemist-getting-started` into single questions and added a skip rule for facts already supplied in the first prompt.
- Clarified in `README.md` that malformed `profile.bands` (or `minCases < 1`) makes the entire pack `INVALID`, and explained why `rhythm-pack.json` keeps `pacing:1` active (call-and-response phrase practice) while fixed-chart rhythm games approve `chart-driven-pacing`.

### Fixed

- Fixed `tests/lens-negative-fixtures.mjs --case` exact numeric expectation check so passing `--case <id>` evaluates `level === selected.expect` for numeric band expectations instead of comparing against `"U"`.

## [1.3.0] - 2026-12-02

### Added

- Synthetic intake folder `fixtures/example-intake/` (including `artifacts.json` line receipts and labelled evidence files) so newcomers can run `engine/build-pack.mjs` end to end.

### Changed

- Rubric `gbf-05-game-loop-alchemist` updated to v2.3.0: changed the `profile.bands.minCases` condition tier from `h` to `u` across all nine banded lines so `RUBRIC.json` matches `agency:2`, `RUBRIC.md` and engine behavior.
- Clarified sample-size guidance across `README.md`, `HOW-TO-USE.md` and `game-loop-alchemist-getting-started`: 5 testers suits qualitative usability discovery, while roughly 15 to 20 or more cases (or checking the 95% Wilson lower bound) is recommended before treating band shares as statistically firm.

### Fixed

- Fixed `fixtures/session-notes.md`: scripted a witnessed explicit stop decline on a separate stop check for `Exit` (instead of saying testers "could decline" the same replay offer they all accepted) and replaced the leading replay question with the neutral question from `voluntary-replay`.
- Named `pack.artifacts` entries "line receipts" to distinguish them from the pack-level `producerReceipt`, and named intake `profile.json` apart from `pack.profile`.
- Aligned the `grade-record` filename in `game-loop-alchemist-getting-started` to `<UTC date>-<pack id>.json` to match the team block and `HOW-TO-USE.md`.

## [1.2.0] - 2026-12-02

### Added

- Separate `profile.replayBands` (`floor`, `pass`, `target`) for `replay:1` and `replay:2` (with tier-u ordering guards and negative fixtures) so owners can set realistic voluntary-replay targets without lowering comprehension bands.
- Explicit `whenMissing` guidance for optional `feel-findings` and `cohort-report` in `template.json`.
- Suggested starting values (labelled as suggestions the owner confirms or changes) and local-build `liveSha` guidance in `game-loop-alchemist-getting-started` and `README.md`.
- Contract tests confirming that one forced continuation fails `agency:2` at level 0 with a ticket candidate and release blocker, and that `profile.replayBands` scores replay lines independently of `profile.bands`.

### Changed

- Rubric `gbf-05-game-loop-alchemist` updated to v2.2.0: `agency:2` is now all or nothing (tier zero on any `honored: false` row) so a single forced continuation drops the line to level 0 and drafts a ticket candidate alongside the `forced-continuation` release blocker; `replay:1` and `replay:2` read `profile.replayBands`; unreachable anchors on `agency:2` are labelled.

### Fixed

- `game-loop-alchemist-getting-started` now requires observed counts (`k` of `n` cases) in every report and makes the Node Wilson confidence interval command optional rather than mandatory for chat-only users, and directs portable installs to write all six files listed in `game-loop-alchemist-lens-engine`.
- Aligned `HOW-TO-USE.md`, `game-loop-alchemist-getting-started`, `README.md` and the pipeline guide with `template.json` so `feel-findings` (01), `cohort-report` (27) and `Playtest (02)` are listed consistently.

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
